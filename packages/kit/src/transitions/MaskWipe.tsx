// MaskWipe — kit #18, transition · shot-transitions · mask-wipe (C, portal-wipe depth variant), ported from
// demos/transition/shot-transitions/PortalWipeV2.tsx. A real element of the scene (here: a graph card)
// lifts, grows into a full-frame window, and the next scene's world grows inside it.
//
// KEPT (card parameters / pitfalls):
//   - prep: the target lifts (−10px, 1.03×, 12f snappy, bigger softer shadow) while the rest dims 18%
//   - window growth 40f with bezier(0.7, 0, 0.3, 1) (slow → fast → soft landing)
//   - the inner world grows 0.42 → 1 on the SAME t as the window geometry (async reads as a glitch)
//   - the card face fades within the first ~28% of travel: opacity 1 − 3.6t (slower = giant-text smear)
//   - the old scene darkens 26% over 34f under the window; it stops rendering once t = 1
//   - after the window fills the picture is truly still (the inner world is frozen, no drifting parallax)
// ADAPTED: no inner parallax layers (card allows ≤ 2; 0 is the calm end of that) because the inner world
//   is the next scene's first frame, which must match the cut frame-exactly.
import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { EASE, mix, ramp, softShadow } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { COLORS } from '../theme/tokens';

export const MASK_WIPE_LIFT = 12;
export const MASK_WIPE_GROW = 40;
/** frames from `start` until the window fills the frame */
export const MASK_WIPE_FRAMES = MASK_WIPE_LIFT + MASK_WIPE_GROW;

export type WipeRect = { x: number; y: number; w: number; h: number; r: number };

export type MaskWipeProps = {
  start: number;
  /** the element's rect (frame coordinates) at `start` */
  rect: WipeRect;
  /** renders the element's face in frame coordinates (it is cropped to `rect` and stretched with the window) */
  face: React.ReactNode;
  /** the next scene's world, a full 1920×1080 frame (e.g. <Freeze frame={0}><NextScene/></Freeze>) */
  inner: React.ReactNode;
};

export const MaskWipe: React.FC<MaskWipeProps> = ({ start, rect, face, inner }) => {
  const frame = useCurrentFrame();
  if (frame < start) return null;
  const hover = ramp(frame, start, MASK_WIPE_LIFT, EASE.snappy);
  const s0 = 1 + 0.03 * hover;
  const c0 = { x: rect.x - (rect.w * (s0 - 1)) / 2, y: rect.y - 10 * hover - (rect.h * (s0 - 1)) / 2, w: rect.w * s0, h: rect.h * s0, r: rect.r };
  const g0 = start + MASK_WIPE_LIFT;
  const t = interpolate(frame, [g0, g0 + MASK_WIPE_GROW], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.7, 0, 0.3, 1),
  });
  const x = mix(c0.x, 0, t);
  const y = mix(c0.y, 0, t);
  const w = mix(c0.w, 1920, t);
  const h = mix(c0.h, 1080, t);
  const r = mix(c0.r, 0, t);
  const innerScale = mix(0.42, 1, t);
  const elev = (4 + 18 * hover) * (1 - t) + 56 * Math.sin(Math.PI * Math.min(1, t * 1.1)) * (1 - t);
  const oldDim = 0.26 * ramp(frame, g0, 34, EASE.out);
  const neighbours = 0.18 * hover;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {t < 1 && <AbsoluteFill style={{ background: alpha(COLORS.shadow, Math.min(1, neighbours + oldDim)) }} />}
      <div style={{
        position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, overflow: 'hidden',
        boxShadow: t < 1 ? softShadow(elev, { color: COLORS.shadow, strength: 1.6 }) : 'none',
        background: COLORS.bg[1],
      }}>
        {t > 0 && (
          <div style={{
            position: 'absolute', width: 1920, height: 1080, left: '50%', top: '50%',
            transform: `translate(-50%, -50%) scale(${innerScale.toFixed(4)})`, overflow: 'hidden',
          }}>
            {inner}
          </div>
        )}
        {t < 0.3 && (
          <div style={{ position: 'absolute', inset: 0, opacity: Math.max(0, 1 - t * 3.6) }}>
            <div style={{
              position: 'absolute', left: 0, top: 0, width: rect.w, height: rect.h, overflow: 'hidden',
              transform: `scale(${(w / rect.w).toFixed(4)}, ${(h / rect.h).toFixed(4)})`, transformOrigin: '0 0',
            }}>
              <div style={{ position: 'absolute', left: -rect.x, top: -rect.y, width: 1920, height: 1080 }}>{face}</div>
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
