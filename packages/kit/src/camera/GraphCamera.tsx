// GraphCamera — kit #19. A 2.5D focus camera for NetworkGraph: keyframes {at, focus, zoom, dimOthers} → eased push-in /
// pull-back on the focused node(s) while the rest of the graph dims.
//
// Ported grammar:
//   - tension-camera-moves · pull-back-isolation (demos/camera/tension-camera-moves/PullBackIsolation.tsx): the camera is a
//     container whose scale eases between framings; non-focused things are "turned down" with eased opacity, in distance
//     order there (here all at once: with one focus the whole graph must read as one move); settle = true stillness.
//   - PageCam (template/src/aifl/live/PageCam.tsx): LAYOUT-level zoom. Magnification goes through the CSS `zoom` property,
//     NOT transform: scale(), so Chromium rasterises text/edges at the enlarged device size (aesthetic rule Q2: text stays
//     sharp). Coordinates: a point p lands at (p + T) · zoom, so framing (cx, cy) at the screen centre needs
//     T = (960 / zoom − cx, 540 / zoom − cy) (PageCam.tsx:100-114).
// Rules enforced here (throws): zoom ≤ 1.35, move duration ≥ 12f (eases only, no snaps), keyframes strictly in time order.
// Captions, the chapter label and overlays live OUTSIDE this layer. Identity (no focus) renders with no zoom/transform at all.
// Keyframes come from the storyboard (frags.md "Camera" → scenarios.json), never typed in a scene.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, mix, ramp } from '../fixtures/Polish';
import { nodeMap, nodeRectAt, type GraphNode } from '../network/graph';
import { NetworkGraph, type NetworkGraphProps } from '../network/NetworkGraph';
import { DEFAULT_CAMERA_FRAMES, DEFAULT_DIM, MAX_ZOOM, validateCameraKeys, type CameraKey } from './keys';

export { MAX_ZOOM, DEFAULT_CAMERA_FRAMES, DEFAULT_DIM, validateCameraKeys, type CameraKey };

/** lowest on-screen y any graph node may reach while the camera is zoomed (captions start at 880) */
export const SAFE_BOTTOM = 860;
const W = 1920;
const H = 1080;
/** a node is never closer than this to a frame edge while the camera is zoomed (TASK-015) */
export const NODE_MARGIN = 20;

export type CameraState = { cx: number; cy: number; zoom: number; dim: Record<string, number> };

const clampCentre = (cx: number, cy: number, z: number) => ({
  cx: Math.min(W - W / 2 / z, Math.max(W / 2 / z, cx)),
  cy: Math.min(H - H / 2 / z, Math.max(H / 2 / z, cy)),
});

/** Camera framing + per-node dim level at frame f. Pure: unit-tested. */
export const cameraStateAt = (keys: CameraKey[], nodes: GraphNode[], f: number, bottomExtra = 0, sideExtra = 0): CameraState => {
  validateCameraKeys(keys);
  const map = nodeMap(nodes);
  let s: CameraState = { cx: W / 2, cy: H / 2, zoom: 1, dim: Object.fromEntries(nodes.map((n) => [n.id, 1])) };
  for (const k of keys) {
    if (f < k.at) break;
    const p = ramp(f, k.at, k.dur ?? DEFAULT_CAMERA_FRAMES, EASE.smooth);
    let target: CameraState;
    if (k.focus === 'all') {
      target = { cx: W / 2, cy: H / 2, zoom: 1, dim: Object.fromEntries(nodes.map((n) => [n.id, 1])) };
    } else {
      const ids = new Set(k.focus);
      const rects = k.focus.map((id) => {
        const n = map.get(id);
        if (!n) throw new Error(`camera: unknown focus node ${id}`);
        return nodeRectAt(n, f);
      });
      const x0 = Math.min(...rects.map((r) => r.x));
      const x1 = Math.max(...rects.map((r) => r.x + r.w));
      const y0 = Math.min(...rects.map((r) => r.y));
      const y1 = Math.max(...rects.map((r) => r.y + r.h));
      // TASK-015: NO node may be cropped by the frame, dimmed or not (a dimmed card cut in half still reads as a mistake):
      // the zoom is capped so the whole graph fits, then the centre is kept inside the range that shows every node
      const all = nodes.map((n) => nodeRectAt(n, f));
      const m = NODE_MARGIN;
      const left = Math.min(...all.map((r) => r.x)) - m - sideExtra;
      const right = Math.max(...all.map((r) => r.x + r.w)) + m + sideExtra;
      const top = Math.min(...all.map((r) => r.y)) - m;
      const bottom = Math.max(...all.map((r) => r.y + r.h)) + m;
      const zoom = Math.max(1, Math.min(k.zoom ?? 1.25, W / (right - left), H / (bottom - top)));
      // caption safe band: no node may end up below SAFE_BOTTOM on screen (captions live at y ≥ 880), so the view centre
      // is pushed down (content up) until the lowest node clears it
      const allBottom = Math.max(...nodes.map((n) => { const r = nodeRectAt(n, f); return r.y + r.h; })) + bottomExtra;
      const cyMin = allBottom - (SAFE_BOTTOM - H / 2) / zoom;
      const framed = clampCentre((x0 + x1) / 2, Math.max((y0 + y1) / 2, cyMin), zoom);
      const within = (v: number, lo: number, hi: number) => (lo > hi ? v : Math.min(hi, Math.max(lo, v)));
      const c = { cx: within(framed.cx, right - W / 2 / zoom, left + W / 2 / zoom), cy: within(framed.cy, bottom - H / 2 / zoom, top + H / 2 / zoom) };
      const lo = k.dimOthers ?? DEFAULT_DIM;
      target = { ...c, zoom, dim: Object.fromEntries(nodes.map((n) => [n.id, ids.has(n.id) ? 1 : lo])) };
    }
    s = {
      cx: mix(s.cx, target.cx, p),
      cy: mix(s.cy, target.cy, p),
      zoom: mix(s.zoom, target.zoom, p),
      dim: Object.fromEntries(nodes.map((n) => [n.id, mix(s.dim[n.id], target.dim[n.id], p)])),
    };
  }
  return s;
};

export type GraphCameraProps = NetworkGraphProps & {
  camera: CameraKey[];
  /** drawn in the SAME camera space as the graph (a trace ring around a node must follow a push-in) */
  overlay?: React.ReactNode;
};

export const GraphCamera: React.FC<GraphCameraProps> = ({ camera, overlay, ...graph }) => {
  const f = useCurrentFrame();
  // readouts under the cards (queue n/4, cart chips) must clear the caption band too
  const st = cameraStateAt(camera, graph.nodes, f, graph.show?.queue || graph.show?.sessions ? 66 : 0, graph.show?.clientIps ? 50 : 0);
  const identity = Math.abs(st.zoom - 1) < 1e-4 && Math.abs(st.cx - W / 2) < 0.01 && Math.abs(st.cy - H / 2) < 0.01;
  const graphEl = <><NetworkGraph {...graph} dim={(id) => st.dim[id] ?? 1} />{overlay}</>;
  if (identity) return graphEl;
  return (
    <AbsoluteFill style={{ overflow: 'visible' }}>
      <div style={{
        position: 'absolute', left: 0, top: 0, width: W, height: H, zoom: st.zoom,
        transform: `translate(${(W / 2 / st.zoom - st.cx).toFixed(3)}px, ${(H / 2 / st.zoom - st.cy).toFixed(3)}px)`,
        transformOrigin: '0 0',
      }}>
        {graphEl}
      </div>
    </AbsoluteFill>
  );
};
