// Series background (dark "abyss" look): teal-black gradient + key light + grain + vignette.
// Draw ONE per frame (shared base): stacking two doubles the grain and vignette (Look.tsx Stage note).
// `hue` = chapter tint (WORKFLOW "Chapter tint"): recolours ONLY the background glow (key light + a slight bg wash).
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { LOOKS, Stage } from '../fixtures/Look';
import { FONT } from '../fixtures/Polish';
import { COLORS, SERIES_HUE, VIVID } from '../theme/tokens';
import { SceneHueProvider, useCrisp, useVivid } from '../theme/look';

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

/** Haze settings per look (TASK-024). classic = EP01 (unchanged); crisp = darker, cleaner base: a smaller, weaker key light kept at the top edge,
 *  less grain and vignette, and a lighter background wash, so the blacks stay black and the accent colours pop. */
export const STAGE_LOOK = {
  classic: { intensity: 0.55, keyScale: 1, vignette: 0.5, grain: 0.07, wash: 0.3 },
  crisp: { intensity: 0.38, keyScale: 0.72, vignette: 0.35, grain: 0.03, wash: 0.12 },
} as const;

/** `look: vivid` (TASK-031): a clean deep navy → indigo gradient, one sharp-edged brand-violet corner glow (no key-light haze, no grain, vignette ≤ 0.2).
 *  The chapter hue does NOT wash the background (it colours the header label and the parts instead). */
export const VIVID_STAGE = { vignette: 0.16, grain: 0 } as const;
const VividBase: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${VIVID.bgTop} 0%, #0c1448 48%, ${VIVID.bgBottom} 100%)` }} />
    <AbsoluteFill style={{ background: `radial-gradient(circle 520px at 100% 0%, ${alphaHex(VIVID.glowViolet, 0.62)} 0%, ${alphaHex(VIVID.glowViolet, 0.22)} 55%, ${alphaHex(VIVID.glowViolet, 0)} 100%)` }} />
    <AbsoluteFill style={{ background: `radial-gradient(circle 420px at 0% 100%, ${alphaHex('#1b8cff', 0.28)} 0%, ${alphaHex('#1b8cff', 0)} 100%)` }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 80% at 50% 50%, rgba(2,4,20,0) 62%, rgba(2,4,20,${VIVID_STAGE.vignette}) 100%)` }} />
  </AbsoluteFill>
);
const alphaHex = (h: string, a: number) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a})`; };

export const SeriesStage: React.FC<{ hue?: string; children?: React.ReactNode }> = ({ hue = SERIES_HUE, children }) => {
  const vivid = useVivid();
  const crisp = useCrisp();
  if (vivid) return <AbsoluteFill style={{ background: VIVID.bgBottom, fontFamily: FONT.sans, overflow: 'hidden' }}><VividBase /><SceneHueProvider hue={hue}>{children}</SceneHueProvider></AbsoluteFill>;
  const st = STAGE_LOOK[crisp ? 'crisp' : 'classic'];
  const look = hue === SERIES_HUE
    ? LOOKS.abyss
    : { ...LOOKS.abyss, light: hue, bg: LOOKS.abyss.bg.map((c) => wash(c, hue, st.wash)) as [string, string, string] };
  return (
    <AbsoluteFill style={{ background: COLORS.bg[1], fontFamily: FONT.sans, overflow: 'hidden' }}>
      <Stage look={look} keyLight={{ x: 0.5, y: 0.0 }} fill={{ x: 0.85, y: 0.95 }} intensity={st.intensity} keyScale={st.keyScale} vignette={st.vignette} grain={st.grain} />
      {children}
    </AbsoluteFill>
  );
};
