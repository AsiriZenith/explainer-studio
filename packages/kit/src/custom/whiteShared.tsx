// Drawing helpers of the course components (TASK-A01). They exist in the course looks (night, white) only and read every colour from usePalette().
import React from 'react';
import { FONT } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { Check, Cross, MemoryTags, NameChips, type MemoryTag, type NameChip } from './flowShared';

export const Abs: React.FC<{ x: number; y: number; w?: number; h?: number; opacity?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, opacity = 1, style, children }) =>
  opacity <= 0.01 ? null : <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', opacity, ...style }}>{children}</div>;

/** ✓ (`ok`) or ✗ (`fail`, or grey for "not this one"), drawn, centred on (x, y) */
export const Mark: React.FC<{ is: 'ok' | 'fail'; x: number; y: number; s?: number; k?: number; color?: string; w?: number }> = ({ is, x, y, s = 1, k = 1, color, w = 7 }) => k <= 0.01 ? null : (
  <svg width={80} height={80} viewBox="-40 -40 80 80" style={{ position: 'absolute', left: x - 40, top: y - 40, opacity: k, transform: `scale(${(0.7 + 0.3 * k).toFixed(3)})`, overflow: 'visible' }}>
    {is === 'ok' ? <Check x={0} y={0} s={s} color={color} w={w} /> : <Cross x={0} y={0} s={s} color={color} w={w} />}
  </svg>
);

/** the bottom band: one memory tag or one name chip at a time */
export const Band: React.FC<{ tags: MemoryTag[]; chips: NameChip[]; f: number }> = ({ tags, chips, f }) => (
  <>
    <MemoryTags tags={tags} f={f} />
    {chips.length > 0 && <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}><NameChips chips={chips} f={f} /></svg>}
  </>
);

export const Mono: React.FC<{ size: number; color?: string; weight?: number; children: React.ReactNode }> = ({ size, color, weight = 600, children }) => {
  const c = usePalette();
  return <span style={{ fontFamily: FONT.mono, fontSize: size, fontWeight: weight, color: color ?? c.ink, whiteSpace: 'pre', fontVariantLigatures: 'none' }}>{children}</span>;
};
