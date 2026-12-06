// Series background (dark "abyss" look): teal-black gradient + key light + grain + vignette.
// Draw ONE per frame (shared base): stacking two doubles the grain and vignette (Look.tsx Stage note).
// `hue` = chapter tint (WORKFLOW "Chapter tint"): recolours ONLY the background glow (key light + a slight bg wash).
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { LOOKS, Stage } from '../fixtures/Look';
import { FONT } from '../fixtures/Polish';
import { COLORS, SERIES_HUE } from '../theme/tokens';

const hex = (h: string) => {
  const n = parseInt(h.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
/** Pull a dark bg stop a little toward the hue (keeps luminance low, so contrast is unchanged). */
const wash = (base: string, hue: string, k: number) => {
  const a = hex(base);
  const b = hex(hue);
  return `#${a.map((v, i) => Math.round(v + (b[i] * 0.22 - v) * k).toString(16).padStart(2, '0')).join('')}`;
};

export const SeriesStage: React.FC<{ hue?: string; children?: React.ReactNode }> = ({ hue = SERIES_HUE, children }) => {
  const look = hue === SERIES_HUE
    ? LOOKS.abyss
    : { ...LOOKS.abyss, light: hue, bg: LOOKS.abyss.bg.map((c) => wash(c, hue, 0.3)) as [string, string, string] };
  return (
    <AbsoluteFill style={{ background: COLORS.bg[1], fontFamily: FONT.sans, overflow: 'hidden' }}>
      <Stage look={look} keyLight={{ x: 0.5, y: 0.0 }} fill={{ x: 0.85, y: 0.95 }} intensity={0.55} vignette={0.5} grain={0.07} />
      {children}
    </AbsoluteFill>
  );
};
