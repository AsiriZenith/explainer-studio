// BrandMark / Wordmark (TASK-016) — the UncodeDev logo as layered transparent PNGs (packages/kit/scripts/brand-extract.py).
//   ring.png (the thin glowing circle) · u.png (the U) · code.png (the </> inside it) — same canvas, stack exactly onto mark.png.
// The intro sting draws the ring (conic sweep), fades the U in and pops the </>; everywhere else the mark is static.
import React from 'react';
import { Img, staticFile, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';

export const WORDMARK_ASPECT = 886 / 136; // wordmark.png

export type BrandMarkProps = {
  /** px (square). The raster is 825 px: keep size ≤ ~1030 (1.25× rule) */
  size: number;
  /** frame at which each layer starts; undefined = fully shown (static mark) */
  ringAt?: number;
  uAt?: number;
  codeAt?: number;
  /** sweep / fade durations (frames) */
  ringFrames?: number;
  uFrames?: number;
  codeFrames?: number;
  style?: React.CSSProperties;
};

const layer: React.CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%' };

export const BrandMark: React.FC<BrandMarkProps> = ({ size, ringAt, uAt, codeAt, ringFrames = 12, uFrames = 14, codeFrames = 9, style }) => {
  const f = useCurrentFrame();
  const ring = ringAt === undefined ? 1 : ramp(f, ringAt, ringFrames, EASE.smooth);
  const u = uAt === undefined ? 1 : ramp(f, uAt, uFrames, EASE.out);
  const c = codeAt === undefined ? 1 : ramp(f, codeAt, codeFrames, EASE.out);
  // pop: scale 0.55 → 1.14 → 1 over the code window (a soft overshoot, not a slam)
  const pop = codeAt === undefined ? 1 : c < 0.7 ? 0.55 + (0.59 * c) / 0.7 : 1.14 - 0.14 * ((c - 0.7) / 0.3);
  const sweep = ring * 360;
  const mask = ring >= 1 ? undefined : `conic-gradient(from -100deg at 50% 50%, #000 0deg, #000 ${Math.max(0, sweep - 14).toFixed(1)}deg, transparent ${sweep.toFixed(1)}deg)`;
  return (
    <div style={{ position: 'relative', width: size, height: size, ...style }}>
      {ring > 0 && <Img src={staticFile('brand/ring.png')} style={{ ...layer, WebkitMaskImage: mask, maskImage: mask, opacity: Math.min(1, ring * 3) }} />}
      {u > 0 && <Img src={staticFile('brand/u.png')} style={{ ...layer, opacity: u, transform: `scale(${(0.92 + 0.08 * u).toFixed(4)})`, transformOrigin: '50% 52%' }} />}
      {c > 0 && <Img src={staticFile('brand/code.png')} style={{ ...layer, opacity: Math.min(1, c * 2), transform: `scale(${pop.toFixed(4)})`, transformOrigin: '50% 50%' }} />}
    </div>
  );
};

/** "UncodeDev" wordmark image at a given width */
export const Wordmark: React.FC<{ width: number; style?: React.CSSProperties }> = ({ width, style }) => (
  <Img src={staticFile('brand/wordmark.png')} style={{ width, height: width / WORDMARK_ASPECT, display: 'block', ...style }} />
);
