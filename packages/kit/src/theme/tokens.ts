// Series design tokens — dark "abyss" look (REPORT-001-feedback Q2, WORKFLOW "Look, fonts, captions").
// Colour semantics are strict: teal = active / request in flight / healthy, blue = structure,
// coral = failure / overload ONLY. Shape, icon and text must carry meaning too (never colour alone).
import { FONT } from '../fixtures/Polish';

export const COLORS = {
  bg: ['#071a1e', '#041114', '#02090b'] as [string, string, string],
  ink: '#eefaf7', // off-white, never pure white for text
  ink2: '#a3c2bd',
  ink3: '#5f807b',
  teal: '#1fd1b2',
  tealHi: '#8ff5e2',
  blue: '#2f6bff',
  blueSoft: '#5f8cff', // structure strokes on the dark bg (edges, outlines) — 3px+ stays visible
  coral: '#ff7059',
  surface: '#0b2126',
  surface2: '#10292f',
  shadow: '#010506',
} as const;

/** UncodeDev brand (TASK-016). violet = sampled from "Dev" in the logo; white = the "Uncode" half. NOT a chapter hue: it is
 *  deeper and more saturated than ch.03 violet (#8f7cf2) and only appears in brand moments (intro, outro, logo). */
export const BRAND = { violet: '#563bfe', violetHi: '#8d7bff', white: '#f4f6ff' } as const;

/** Background orb palette of the intro / outro (GlowOrbIntro) — TASK-017. Brand/teal family only: teal, deep blue, brand violet.
 *  No coral / orange: coral = failure/overload only (WORKFLOW), and an orange orb clashed with the brand violet. */
export const ORB_PALETTE = { primary: COLORS.teal, secondary: '#2a4fd6', tertiary: BRAND.violet } as const;

export type ColorToken = keyof typeof COLORS;

export const FONTS = FONT; // Inter / JetBrains Mono (see theme/fonts.ts)

// Type roles at 1080p (px). Readable text ≥32px; captions 56px (storyboard README).
export const TYPE_ROLES = {
  sectionLabel: { size: 40, weight: 600, caps: true, tracking: '0.08em' },
  subLabel: { size: 40, weight: 600 },
  nodeLabel: { size: 40, weight: 600 },
  nodeLabelSmall: { size: 34, weight: 600 },
  counter: { size: 34, weight: 500, mono: true },
  badge: { size: 32, weight: 600, mono: true },
  keyText: { size: 56, weight: 650 },
  caption: { size: 56, weight: 500 },
} as const;

export const CANVAS = { width: 1920, height: 1080, fps: 30 } as const;

export const LAYOUT = {
  sideMargin: 96,
  sectionLabel: { x: 96, y: 64 },
  graphArea: { top: 150, bottom: 840 },
  captionBand: { top: 880, bottom: 1040, maxWidth: 1500 },
} as const;

export type Pt = { x: number; y: number };

// Node centres shared by all EP01 graph scenes (storyboard README "BASE_LAYOUT").
export const BASE_LAYOUT: Record<string, Pt> = {
  c1: { x: 300, y: 300 },
  c2: { x: 300, y: 500 },
  c3: { x: 300, y: 700 },
  lb: { x: 960, y: 500 },
  s1: { x: 1620, y: 300 },
  s2: { x: 1620, y: 500 },
  s3: { x: 1620, y: 700 },
};

export const STROKE = { min: 3, edge: 3, node: 3 } as const;

// Chapter tint (WORKFLOW "Chapter tint", option A): the dark base never changes; only the BACKGROUND glow / orb hue does.
// Cool / neutral range only — no coral / red / orange (reserved for failure). Node, edge, request, text and status
// colours ignore the chapter. The hue is looked up from the chapter number carried in props / scenarios.
export const SERIES_HUE = '#1fd1b2'; // series default (intro, recap/outro) = the abyss teal
export const CHAPTER_HUES: Record<string, string> = {
  '01': '#6272e0', // The problem — indigo
  '02': '#2fb8e6', // The fix — sky cyan
  '03': '#8f7cf2', // Algorithms — violet
  '04': '#2fd08a', // Health checks — emerald
  '05': '#cfae4a', // L4 vs L7 — muted gold
  '06': '#cf6bd6', // Redundancy — orchid (TASK-012: was cyan #25c2cf, too close to 02's sky #2fb8e6)
  '07': '#5a8cff', // Interview — blue
  '08': '#2cc4d6', // TASK-039 (EP06 has ten chapters) — aqua
  '09': '#a884f5', // lavender
  '10': '#4aa8ff', // azure
};
/** `look: crisp` (TASK-024): ch.05's muted gold looked muddy on the darker base; a clearer hue of the same (yellow-gold) family. Others unchanged. */
export const CRISP_CHAPTER_HUES: Record<string, string> = { '05': '#e2c43c' };
/** `look: vivid` (TASK-031): every chapter hue brightened; 01–08 all differ from their neighbours; no coral / orange / red. */
export const VIVID_CHAPTER_HUES: Record<string, string> = {
  '01': '#7f8fff', // periwinkle
  '02': '#38c8ff', // sky
  '03': '#ad8bff', // violet
  '04': '#3df0a6', // mint
  '05': '#ffd23f', // gold
  '06': '#e47cff', // orchid
  '07': '#4f9dff', // azure
  '08': '#2ee6c8', // teal
};
/** the vivid colour of each part of the cache picture (TASK-031): App = brand violet family, Cache = teal, Database = sky blue */
export const VIVID = { app: '#8a73ff', cache: '#2ee6c8', db: '#46b6ff', value: '#ffe36e', hit: '#5ff5da', bgTop: '#0f1a58', bgBottom: '#060b2c', glowViolet: '#563bfe' } as const;
/** `stage: navy` (TASK-039, EP06): near-black navy with one soft purple and one soft green light. Service colours: blue, purple, green, cyan; meaning colours: mint = OK,
 *  amber = slow or waiting, coral = a real failure. ch.05's yellow would look like amber here, so it is a blue-violet on this stage. */
export const NAVY = {
  bg: ['#0d1c3c', '#08101f', '#04070d'] as [string, string, string], ink: '#f2f6ff', ink2: '#aebbd6', ink3: '#5f7096', surface: '#0a1526', surface2: '#101f38',
  blue: '#3b9dff', purple: '#9b7bff', green: '#2fd08a', cyan: '#22d3ee', yellow: '#ffd166', ok: '#5ff0b4', okLine: '#1fb89a', wait: '#ffc247', fail: '#ff6b5e', failSoft: '#ffa198', failFill: '#2a0f16',
} as const;
export const NAVY_CHAPTER_HUES: Record<string, string> = { '01': '#7f8ff0', '05': '#8a93ff' };
export const navyChapterHue = (no?: string): string => (no !== undefined ? NAVY_CHAPTER_HUES[no] ?? CHAPTER_HUES[no] : undefined) ?? NAVY.blue;
export const chapterHue = (no?: string, look: 'classic' | 'crisp' | 'vivid' | 'white' | 'night' = 'classic'): string => look === 'white' ? WHITE.orange : look === 'night' ? (no !== undefined ? NIGHT.hue : SERIES_HUE) : (no !== undefined ? (look === 'vivid' ? VIVID_CHAPTER_HUES[no] : look === 'crisp' ? CRISP_CHAPTER_HUES[no] : undefined) ?? CHAPTER_HUES[no] : undefined) ?? SERIES_HUE;
/** `look: white` (TASK-A01, the AI course): white stage, ink text, ONE accent. Orange = Claude and whatever is active now, never a failure.
 *  Crimson = failure only (always with ✗ and a dashed edge). Green = correct / finished (always with ✓). No chapter hues: every module is orange.
 *  Orange under white text is 3.65 : 1, so only from 34 px / weight 600 up; smaller orange text on white uses `orangeText` (4.9 : 1). */
export const WHITE = {
  bg: '#ffffff', ink: '#1b1a18', ink2: '#66625c', line: '#dcd9d4', soft: '#f3f2f0',
  orange: '#dd5f2b', orangeText: '#c24a18', orangeSoft: '#fdeee6', ok: '#1d7a58', fail: '#b3173b',
} as const;
/** syntax colours of the code panel (white look): quiet and outside the meaning colours above, so orange / green / crimson keep their one meaning */
export const WHITE_CODE = { keyword: '#4a3f9f', string: '#2b5f78', comment: '#66625c', rest: '#1b1a18' } as const;

/** `look: night` (TASK-A03, the AI course): the crisp stage, teal = active now, blue = structure, as in the system design videos. Orange = Claude and nothing else.
 *  Failure is rose (always with ✗ and a dashed edge), because the usual coral is too close to the orange. One sky hue for every module. */
export const NIGHT = { hue: '#2fb8e6', claude: '#e8825a', claudeText: '#ffab86', claudeSoft: '#4c2618', fail: '#ff4d7a', surface: '#0c1c2b', soft: '#13293a', activeSoft: '#0d3f3f', glow: '232,130,90' } as const;
/** syntax colours on the dark code panel: violet, light blue, grey-green and ink; no orange, no teal, no rose */
export const NIGHT_CODE = { keyword: '#b9a5ff', string: '#8fcbff', comment: '#a3c2bd', rest: '#eefaf7' } as const;
