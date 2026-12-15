// TraceCallout — draw-svg-trace in overlay mode: an ink line with a visible pen head runs once around an
// existing element (node, ✗ mark) and closes; nothing is revealed (no content handoff).
// Ported from demos/ui-entrance/draw-svg-trace/DrawSvgTrace.tsx. Kept (pitfall / tuned) parameters:
//   - pathLength=1 dash trick, 40f trace with Easing.inOut(cubic) (<28f does not read as drawing)
//   - main line 6px; pen = 3 tapering dashes (0.04/6.4 → 0.024/8 → 0.011/9.6px) + nib r7.5 placed by arc length
//   - trace rx = target rx (+ padding, concentric) — outline must match the element's corner radius
//   - crop-mark preview 0–12f (2f stagger), pop out 22px + fade on close
//   - closing flash 2f up + 6f back, stroke 6→11px. Dark-scene mirror of the card's "darken, no glow on white":
//     here the flash goes to pure white (brighter), still no glow.
// Timeline (relative to `start`): 0–12 crop marks · 10–50 trace · 50–58 close flash · then the ring stays.
// Without crop marks (default, REPORT-003-feedback Q2) the 10f preview is skipped: trace 0–40, flash 40–48 (TASK-004).
import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { COLORS } from '../theme/tokens';

export const TRACE_CALLOUT_FRAMES = 58; // until the close flash is over (with crop marks)
/** Frames from `start` until the close flash is over. */
export const traceCalloutFrames = (cropMarks = false) => (cropMarks ? 58 : 48);

/** Activity window (TASK-018, lint): from `start` until the close flash is over (+ the fade if there is one). */
export const timeline = (p: { start: number; fadeAt?: number; cropMarks?: boolean }): Array<{ from: number; to: number }> => [
  { from: p.start, to: p.start + traceCalloutFrames(p.cropMarks) },
  ...(p.fadeAt !== undefined ? [{ from: p.fadeAt, to: p.fadeAt + 10 }] : []),
];

export type TraceTarget = { x: number; y: number; w: number; h: number; r: number };

export type TraceCalloutProps = {
  target: TraceTarget;
  start: number;
  /** gap between the element and the trace; rx grows by the same amount (concentric). */
  pad?: number;
  /** frame the ring fades out (10f). Omit to keep it. */
  fadeAt?: number;
  /** Corner crop marks (card grammar). Off by default: ring only on graphs (REPORT-003-feedback Q2). */
  cropMarks?: boolean;
  color?: string;
};

const PEN = 0.04;

// Point at arc-length fraction u on a rounded rect, same start/direction as SVG <rect> (top edge at x+r, clockwise).
const rrPoint = (u: number, x: number, y: number, w: number, h: number, r: number): [number, number] => {
  const sx = w - 2 * r, sy = h - 2 * r, arc = (Math.PI * r) / 2;
  const Ltot = 2 * sx + 2 * sy + 4 * arc;
  let s = (((u % 1) + 1) % 1) * Ltot;
  const segs: Array<[number, (k: number) => [number, number]]> = [
    [sx, (k) => [x + r + k * sx, y]],
    [arc, (k) => [x + w - r + r * Math.sin((k * Math.PI) / 2), y + r - r * Math.cos((k * Math.PI) / 2)]],
    [sy, (k) => [x + w, y + r + k * sy]],
    [arc, (k) => [x + w - r + r * Math.cos((k * Math.PI) / 2), y + h - r + r * Math.sin((k * Math.PI) / 2)]],
    [sx, (k) => [x + w - r - k * sx, y + h]],
    [arc, (k) => [x + r - r * Math.sin((k * Math.PI) / 2), y + h - r + r * Math.cos((k * Math.PI) / 2)]],
    [sy, (k) => [x, y + h - r - k * sy]],
    [arc, (k) => [x + r - r * Math.cos((k * Math.PI) / 2), y + r - r * Math.sin((k * Math.PI) / 2)]],
  ];
  for (const [len, fn] of segs) {
    if (s <= len) return fn(len > 0 ? s / len : 0);
    s -= len;
  }
  return [x + r, y];
};

export const TraceCallout: React.FC<TraceCalloutProps> = ({ target, start, pad = 18, fadeAt, cropMarks = false, color = COLORS.ink }) => {
  const frame = useCurrentFrame();
  if (frame < start) return null;
  // the 10f crop-mark preview only exists with crop marks; without them the pen starts on `start`
  const f = frame - start + (cropMarks ? 0 : 10);
  const x = target.x - pad, y = target.y - pad, w = target.w + 2 * pad, h = target.h + 2 * pad;
  const rx = Math.min(target.r + pad, Math.min(w, h) / 2);

  const p = interpolate(f, [10, 50], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  const flash = f < 52 ? ramp(f, 50, 2, EASE.linear) : 1 - ramp(f, 52, 6, EASE.out);
  const strokeW = 6 + flash * 5;
  const strokeColor = flash > 0.5 ? '#ffffff' : color;
  // linear 10f (card): EASE.out dropped ~60% on the first frame, which read as a pop (TASK-004 review F4)
  const fade = fadeAt !== undefined ? 1 - ramp(frame, fadeAt, 10, EASE.linear) : 1;
  if (fade <= 0) return null;

  const penOp = interpolate(p, [0, 0.02, 0.97, 0.995], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const [nx, ny] = rrPoint(p, x, y, w, h, rx);

  const marksIn = (k: number) => ramp(f, k * 2, 12, EASE.snappy);
  const marksPop = ramp(f, 50, 10, EASE.out);
  const marksOp = 1 - ramp(f, 52, 12, EASE.out);

  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: fade, pointerEvents: 'none' }}>
      {cropMarks && marksOp > 0.001 &&
        [[x, y, -1, -1], [x + w, y, 1, -1], [x + w, y + h, 1, 1], [x, y + h, -1, 1]].map(([cx, cy, sx, sy], k) => {
          const t = marksIn(k);
          const off = 20 + 22 * marksPop;
          const len = 40 * t;
          const ox = cx + sx * off, oy = cy + sy * off;
          return (
            <g key={k} stroke={COLORS.ink2} strokeWidth={3} strokeLinecap="round" opacity={t * marksOp}>
              <line x1={ox} y1={oy} x2={ox - sx * len} y2={oy} />
              <line x1={ox} y1={oy} x2={ox} y2={oy - sy * len} />
              <circle cx={ox} cy={oy} r={3.5} fill={COLORS.teal} stroke="none" />
            </g>
          );
        })}
      <rect x={x} y={y} width={w} height={h} rx={rx} fill="none" stroke={strokeColor} strokeWidth={strokeW}
        pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} strokeLinecap="round" />
      {penOp > 0 &&
        [
          { len: PEN, w: 6.4 },
          { len: PEN * 0.6, w: 8 },
          { len: PEN * 0.28, w: 9.6 },
        ].map(({ len, w: sw }, k) => (
          <rect key={k} x={x} y={y} width={w} height={h} rx={rx} fill="none" stroke={color} strokeWidth={sw} opacity={penOp}
            pathLength={1} strokeDasharray={`${len} ${1 - len}`} strokeDashoffset={len - p} strokeLinecap="round" />
        ))}
      {penOp > 0 && (
        <g opacity={penOp}>
          <circle cx={nx + 1.5} cy={ny + 4} r={10} fill={alpha(COLORS.shadow, 0.5)} />
          <circle cx={nx} cy={ny} r={7.5} fill={color} />
          <circle cx={nx - 2.2} cy={ny - 2.4} r={2} fill="rgba(255,255,255,0.6)" />
        </g>
      )}
    </svg>
  );
};
