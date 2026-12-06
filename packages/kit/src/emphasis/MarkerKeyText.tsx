// MarkerKeyText — kit #4, typography · marker-underline-title, ported from
// demos/typography/marker-underline-title/MarkerUnderlineTitle.tsx.
// A short key line lands (blur-slide, 22f snappy: y 36→0, blur 8→0), then ONE word gets a marker stroke.
//
// KEPT (card "命门": fast, close, follows the type):
//   - stroke starts 8f after the line has landed (card: +4–8f) and draws left→right in 10f, ease-out
//     1 − (1 − t)^2.2 (fast start, slightly slower finish = hand pressure); >14f reads as a progress bar
//   - variable-width marker shape (thin start, full middle, tapered end), seeded wobble (deterministic mulberry32)
//   - sits on the baseline (≈ −0.1em), never floating like a separator
//   - dry-brush texture: low-frequency feTurbulence displacement (rough edge) + high-frequency threshold holes
//   - the type here is upright, so the axis is horizontal with a micro-wobble (card: slant only for italics)
// ADAPTED: dark look → stroke in `teal` at 0.92 with normal blending (multiply is invisible on a dark bg);
//   geometry scaled from the demo's 118px title to the line's font size.
import React, { useId } from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { COLORS, TYPE_ROLES } from '../theme/tokens';

export const MARKER_LAND_FRAMES = 22;
export const MARKER_DELAY = 8;
export const MARKER_DRAW_FRAMES = 10;

const mulberry32 = (a: number) => () => {
  let t = (a += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Marker outline (demo buildStroke), scaled by k = fontSize / 118, with a horizontal axis for upright type. */
const buildStroke = (len: number, k: number, seed: number) => {
  const rand = mulberry32(seed);
  const N = 40;
  const top: string[] = [];
  const bot: string[] = [];
  const wob = Array.from({ length: N + 1 }, () => rand() - 0.5);
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = t * len;
    const mid = (14 + Math.sin(t * Math.PI * 1.6 + 0.4) * 2.2 + wob[i] * 1.6) * k;
    const wBase = 14 + Math.sin(t * Math.PI) * 6 - Math.max(0, t - 0.86) * 46 - Math.max(0, 0.06 - t) * 70;
    const w = Math.max(2.2, wBase + wob[i] * 3) * k;
    top.push(`${x.toFixed(1)},${(mid - w / 2).toFixed(1)}`);
    bot.push(`${x.toFixed(1)},${(mid + w / 2).toFixed(1)}`);
  }
  return `M${top.join('L')}L${bot.reverse().join('L')}Z`;
};

export type MarkerKeyTextProps = {
  text: string;
  /** index of the word (split on spaces) that gets the marker */
  wordIndex: number;
  /** frame the line starts landing */
  start: number;
  fontSize?: number;
  /** position (top-left of the line box) */
  x?: number;
  y?: number;
  /** anchor: 'right' → x is the right edge */
  align?: 'left' | 'right';
  seed?: number;
};

export const markerDoneAt = (start: number) => start + MARKER_LAND_FRAMES + MARKER_DELAY + MARKER_DRAW_FRAMES;

export const MarkerKeyText: React.FC<MarkerKeyTextProps> = ({
  text, wordIndex, start, fontSize = TYPE_ROLES.keyText.size, x = 1824, y = 160, align = 'right', seed = 77,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  if (frame < start) return null;
  const e = ramp(frame, start, MARKER_LAND_FRAMES, EASE.snappy);
  const drawT = Math.min(1, Math.max(0, (frame - start - MARKER_LAND_FRAMES - MARKER_DELAY) / MARKER_DRAW_FRAMES));
  const drawE = 1 - Math.pow(1 - drawT, 2.2);
  const k = fontSize / 118;
  const words = text.split(' ');
  // stroke length: the marked word's width + overhang (Inter 650 ≈ 0.56em per char)
  const len = Math.round(words[wordIndex].replace(/[^\w]/g, '').length * fontSize * 0.58 + 26 * k * 2);
  const path = buildStroke(len, k, seed);
  const h = 44 * k;

  return (
    <div style={{
      position: 'absolute', top: y, ...(align === 'right' ? { right: 1920 - x } : { left: x }),
      fontFamily: FONT.sans, fontSize, fontWeight: TYPE_ROLES.keyText.weight, letterSpacing: '-0.02em', color: COLORS.ink,
      whiteSpace: 'nowrap', lineHeight: 1.15,
      opacity: Math.min(1, e * 1.4), transform: `translateY(${((1 - e) * 36).toFixed(2)}px)`,
      filter: e < 0.999 ? `blur(${((1 - e) * 8).toFixed(2)}px)` : undefined,
      textShadow: `0 2px 24px ${alpha(COLORS.shadow, 0.7)}`,
    }}>
      {words.map((w, i) => (
        <React.Fragment key={i}>
          {i > 0 && ' '}
          {i === wordIndex ? (
            <span style={{ position: 'relative', display: 'inline-block' }}>
              <svg width={len} height={h} viewBox={`0 0 ${len} ${h}`}
                style={{ position: 'absolute', left: -26 * k, bottom: -0.1 * fontSize - h * 0.42, overflow: 'visible' }}>
                <defs>
                  <clipPath id={`mk-reveal-${uid}`}><rect x={0} y={-20} width={drawE * (len + 6)} height={h + 40} /></clipPath>
                  <filter id={`mk-dry-${uid}`} x="-5%" y="-40%" width="110%" height="180%" colorInterpolationFilters="sRGB">
                    <feTurbulence type="fractalNoise" baseFrequency="0.09 0.5" numOctaves={2} seed={7} result="warp" />
                    <feDisplacementMap in="SourceGraphic" in2="warp" scale={1.8} xChannelSelector="R" yChannelSelector="G" result="rough" />
                    <feTurbulence type="fractalNoise" baseFrequency="0.035 0.9" numOctaves={2} seed={19} result="grain" />
                    <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -16 11.4" result="holes" />
                    <feComposite in="rough" in2="holes" operator="in" />
                  </filter>
                </defs>
                {drawT > 0 && (
                  <g clipPath={`url(#mk-reveal-${uid})`}>
                    <path d={path} fill={COLORS.teal} fillOpacity={0.92} filter={`url(#mk-dry-${uid})`} />
                  </g>
                )}
              </svg>
              <span style={{ position: 'relative' }}>{w}</span>
            </span>
          ) : (
            w
          )}
        </React.Fragment>
      ))}
    </div>
  );
};
