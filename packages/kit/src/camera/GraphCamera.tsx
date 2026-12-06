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

export const MAX_ZOOM = 1.35;
export const DEFAULT_CAMERA_FRAMES = 26;
export const DEFAULT_DIM = 0.35;
/** lowest on-screen y any graph node may reach while the camera is zoomed (captions start at 880) */
export const SAFE_BOTTOM = 860;
const W = 1920;
const H = 1080;

export type CameraKey = {
  /** frame the move STARTS (scene-relative) */
  at: number;
  /** node ids to frame, or 'all' for the full graph */
  focus: string[] | 'all';
  /** 1 = full frame. ≤ 1.35. Ignored (= 1) for 'all'. */
  zoom?: number;
  /** opacity of non-focused nodes / edges / requests while focused (default 0.35). 'all' always restores 1. */
  dimOthers?: number;
  /** move length in frames (default 26, min 12) */
  dur?: number;
};

export type CameraState = { cx: number; cy: number; zoom: number; dim: Record<string, number> };

const clampCentre = (cx: number, cy: number, z: number) => ({
  cx: Math.min(W - W / 2 / z, Math.max(W / 2 / z, cx)),
  cy: Math.min(H - H / 2 / z, Math.max(H / 2 / z, cy)),
});

export const validateCameraKeys = (keys: CameraKey[]) => {
  keys.forEach((k, i) => {
    if ((k.zoom ?? 1) > MAX_ZOOM) throw new Error(`camera key ${i}: zoom ${k.zoom} > ${MAX_ZOOM}`);
    if ((k.dur ?? DEFAULT_CAMERA_FRAMES) < 12) throw new Error(`camera key ${i}: dur ${k.dur} < 12f (eases only, no snaps)`);
    if (i > 0 && k.at <= keys[i - 1].at) throw new Error(`camera keys must be strictly increasing in time (key ${i})`);
  });
};

/** Camera framing + per-node dim level at frame f. Pure: unit-tested. */
export const cameraStateAt = (keys: CameraKey[], nodes: GraphNode[], f: number): CameraState => {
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
      const zoom = k.zoom ?? 1.25;
      // caption safe band: no node may end up below SAFE_BOTTOM on screen (captions live at y ≥ 880), so the view centre
      // is pushed down (content up) until the lowest node clears it
      const allBottom = Math.max(...nodes.map((n) => { const r = nodeRectAt(n, f); return r.y + r.h; }));
      const cyMin = allBottom - (SAFE_BOTTOM - H / 2) / zoom;
      const c = clampCentre((x0 + x1) / 2, Math.max((y0 + y1) / 2, cyMin), zoom);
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

export type GraphCameraProps = NetworkGraphProps & { camera: CameraKey[] };

export const GraphCamera: React.FC<GraphCameraProps> = ({ camera, ...graph }) => {
  const f = useCurrentFrame();
  const st = cameraStateAt(camera, graph.nodes, f);
  const identity = Math.abs(st.zoom - 1) < 1e-4 && Math.abs(st.cx - W / 2) < 0.01 && Math.abs(st.cy - H / 2) < 0.01;
  const graphEl = <NetworkGraph {...graph} dim={(id) => st.dim[id] ?? 1} />;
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
