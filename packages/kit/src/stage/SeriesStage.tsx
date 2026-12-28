// Series background (dark "abyss" look): teal-black gradient + key light + grain + vignette.
// Draw ONE per frame (shared base): stacking two doubles the grain and vignette (Look.tsx Stage note).
// `hue` = chapter tint (WORKFLOW "Chapter tint"): recolours ONLY the background glow (key light + a slight bg wash).
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { LOOKS, Stage } from '../fixtures/Look';
import { FONT } from '../fixtures/Polish';
import { COLORS, NAVY, NIGHT, SERIES_HUE, VIVID, WHITE } from '../theme/tokens';
import { StagePaletteProvider, navyPalette } from '../theme/palette';
import { SceneHueProvider, useCrisp, useLook, useVivid, type StageVariant } from '../theme/look';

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

/** `look: white` (TASK-A01). clean = pure white, nothing else. glow = two soft orange corners (title cards only); the corner colours are the ones of the approved
 *  picture `docs/tasks/ai-course/look/white-c-glow.png`. */
export const WHITE_GLOW = { topRight: { r: 770, rgb: '255,197,166' }, bottomLeft: { r: 620, rgb: '255,225,204' } } as const;
/** At CRF 18 the soft glow comes out in ~40 px wide rings (measured, REPORT-A01). A fixed noise of 0–7 levels (of 255), the same in every frame and only where the glow is,
 *  softens their edges; it cannot be seen itself and pure white stays pure white. */
const GlowDither: React.FC = () => {
  const mask = `radial-gradient(circle ${WHITE_GLOW.topRight.r}px at 100% 0%, #000 0%, #000 80%, transparent 100%), radial-gradient(circle ${WHITE_GLOW.bottomLeft.r}px at 0% 100%, #000 0%, #000 80%, transparent 100%)`;
  return (
    <AbsoluteFill style={{ maskImage: mask, WebkitMaskImage: mask }}>
      <svg width="100%" height="100%">
        <filter id="glow-dither" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={7} />
          <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.04 0 0 0 -0.01" />
        </filter>
        <rect width="100%" height="100%" filter="url(#glow-dither)" />
      </svg>
    </AbsoluteFill>
  );
};
const WhiteStage: React.FC<{ variant: StageVariant; children?: React.ReactNode }> = ({ variant, children }) => (
  <AbsoluteFill style={{ background: WHITE.bg, fontFamily: FONT.sans, overflow: 'hidden' }}>
    {variant === 'glow' && (
      <>
        <AbsoluteFill style={{ background: `radial-gradient(circle ${WHITE_GLOW.topRight.r}px at 100% 0%, rgba(${WHITE_GLOW.topRight.rgb},1) 0%, rgba(${WHITE_GLOW.topRight.rgb},0) 100%)` }} />
        <AbsoluteFill style={{ background: `radial-gradient(circle ${WHITE_GLOW.bottomLeft.r}px at 0% 100%, rgba(${WHITE_GLOW.bottomLeft.rgb},1) 0%, rgba(${WHITE_GLOW.bottomLeft.rgb},0) 100%)` }} />
        <GlowDither />
      </>
    )}
    <SceneHueProvider hue={WHITE.orange}>{children}</SceneHueProvider>
  </AbsoluteFill>
);

/** `look: night` (TASK-A03): one soft orange light in the top right corner, on the title card only, over the crisp stage */
const NIGHT_GLOW = `radial-gradient(circle 760px at 100% 0%, rgba(${NIGHT.glow},0.30) 0%, rgba(${NIGHT.glow},0.10) 50%, rgba(${NIGHT.glow},0) 100%)`;

/** `stage: navy` (TASK-039, EP06): near-black navy, one weak purple light top right, one weak green light bottom left; both drift very slowly. The fixed dither lies UNDER the
 *  picture (no grain on text) and only keeps the dark gradient from breaking into rings after compression. */
const NavyStage: React.FC<{ hue: string; children?: React.ReactNode }> = ({ hue, children }) => {
  const f = useCurrentFrame(), a = Math.sin(f / 260), b = Math.cos(f / 310), palette = React.useMemo(() => navyPalette(hue), [hue]);
  return (
    <AbsoluteFill style={{ background: NAVY.bg[2], fontFamily: FONT.sans, overflow: 'hidden' }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 80% at 50% 42%, ${NAVY.bg[0]} 0%, ${NAVY.bg[1]} 48%, ${NAVY.bg[2]} 100%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 720px 500px at ${1500 + 46 * a}px ${250 + 26 * b}px, ${alphaHex('#6a3dff', 0.24)} 0%, ${alphaHex('#6a3dff', 0)} 100%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 720px 440px at ${350 - 40 * b}px ${900 - 24 * a}px, ${alphaHex('#1fb89a', 0.18)} 0%, ${alphaHex('#1fb89a', 0)} 100%)` }} />
      <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
        <filter id="navy-dither" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={11} /><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.05 0 0 0 -0.014" /></filter>
        <rect width="100%" height="100%" filter="url(#navy-dither)" />
      </svg>
      <StagePaletteProvider value={palette}>{children}</StagePaletteProvider>
    </AbsoluteFill>
  );
};

export const SeriesStage: React.FC<{ hue?: string; /** course looks: clean | glow; crisp: navy */ variant?: StageVariant; children?: React.ReactNode }> = ({ hue = SERIES_HUE, variant = 'clean', children }) => {
  const episodeLook = useLook(), white = episodeLook === 'white', night = episodeLook === 'night';
  const vivid = useVivid();
  const crisp = useCrisp();
  if (variant === 'navy') return <NavyStage hue={hue}>{children}</NavyStage>;
  if (white) return <WhiteStage variant={variant}>{children}</WhiteStage>;
  if (vivid) return <AbsoluteFill style={{ background: VIVID.bgBottom, fontFamily: FONT.sans, overflow: 'hidden' }}><VividBase /><SceneHueProvider hue={hue}>{children}</SceneHueProvider></AbsoluteFill>;
  const st = STAGE_LOOK[crisp ? 'crisp' : 'classic'];
  const look = hue === SERIES_HUE
    ? LOOKS.abyss
    : { ...LOOKS.abyss, light: hue, bg: LOOKS.abyss.bg.map((c) => wash(c, hue, st.wash)) as [string, string, string] };
  return (
    <AbsoluteFill style={{ background: COLORS.bg[1], fontFamily: FONT.sans, overflow: 'hidden' }}>
      <Stage look={look} keyLight={{ x: 0.5, y: 0.0 }} fill={{ x: 0.85, y: 0.95 }} intensity={st.intensity} keyScale={st.keyScale} vignette={st.vignette} grain={st.grain} />
      {night && variant === 'glow' && <AbsoluteFill style={{ background: NIGHT_GLOW }} />}
      {children}
    </AbsoluteFill>
  );
};
