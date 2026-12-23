// usePalette() (TASK-A01): the colours of the episode's look, named by ROLE. The old looks get exactly today's values (COLORS), `white` gets the WHITE table.
// A component that should work in the white look reads its colours here and never from COLORS; it is then listed in WHITE_READY below.
import { useLook, type Look } from './look';
import { COLORS, WHITE } from './tokens';

export type Palette = {
  white: boolean;
  /** stage colours, lightest to darkest */
  bg: readonly [string, string, string];
  ink: string; ink2: string; ink3: string;
  /** what is active now (fills, lines, underlines) */
  active: string;
  /** the same as text */
  activeText: string; activeHi: string;
  /** soft fill of an active thing */
  activeSoft: string;
  /** outlines of things that are just there */
  structure: string;
  ok: string; fail: string;
  surface: string; surface2: string; shadow: string;
  /** neutral chip fill */
  soft: string;
};

const DARK: Palette = {
  white: false, bg: COLORS.bg, ink: COLORS.ink, ink2: COLORS.ink2, ink3: COLORS.ink3, active: COLORS.teal, activeText: COLORS.teal, activeHi: COLORS.tealHi, activeSoft: '#0f4a47',
  structure: COLORS.blueSoft, ok: COLORS.tealHi, fail: COLORS.coral, surface: COLORS.surface, surface2: COLORS.surface2, shadow: COLORS.shadow, soft: COLORS.surface2,
};
const LIGHT: Palette = {
  white: true, bg: [WHITE.bg, WHITE.bg, WHITE.bg], ink: WHITE.ink, ink2: WHITE.ink2, ink3: WHITE.ink2, active: WHITE.orange, activeText: WHITE.orangeText, activeHi: WHITE.orangeText, activeSoft: WHITE.orangeSoft,
  structure: WHITE.line, ok: WHITE.ok, fail: WHITE.fail, surface: WHITE.bg, surface2: WHITE.bg, shadow: WHITE.ink, soft: WHITE.soft,
};
export const paletteOf = (look: Look): Palette => (look === 'white' ? LIGHT : DARK);
export const usePalette = (): Palette => paletteOf(useLook());

/** custom components that have a white look. The build stops a `look: white` episode that uses anything else: it must never render teal on white. */
export const WHITE_READY: ReadonlySet<string> = new Set(['StepList', 'FlipCards', 'CompareTable', 'CodePanel', 'FolderStory', 'ReplyCards', 'ExamCard', 'LessonCard', 'ChatWindow']);
/** made for the course and drawn for white only */
export const WHITE_ONLY: ReadonlySet<string> = new Set(['CodePanel', 'FolderStory', 'ReplyCards', 'ExamCard', 'LessonCard', 'ChatWindow']);
