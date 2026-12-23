// TASK-A03: the dark course look `night` (colours, guard, hue), and room for the mark on a letter.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { FOLDER, BOX, LETTER, SAYS, buildFolder, folderProblems, letterPlace, letterW, type FolderStoryProps } from '../src/custom/folderModel';
import { CUSTOM_NAMES } from '../src/spec/schema';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { CORAL_FAILURE, COURSE_ONLY, paletteOf } from '../src/theme/palette';
import { COLORS, NIGHT, NIGHT_CODE, SERIES_HUE, chapterHue } from '../src/theme/tokens';
import { interWidth } from '../src/theme/textWidth';

const SRC = path.resolve(__dirname, '../src');
const rgb = (h: string) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const lum = (h: string) => { const c = rgb(h).map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const hueDeg = (h: string) => { const [r, g, b] = rgb(h), m = Math.max(r, g, b), d = m - Math.min(r, g, b); return ((m === r ? (g - b) / d : m === g ? 2 + (b - r) / d : 4 + (r - g) / d) * 60 + 360) % 360; };

describe('night: colours', () => {
  const p = paletteOf('night');
  it('teal, blue and ink are the ones of crisp; only Claude, failure and surfaces differ', () => {
    const c = paletteOf('crisp');
    for (const k of ['bg', 'ink', 'ink2', 'active', 'activeText', 'activeHi', 'structure', 'ok'] as const) expect(p[k]).toEqual(c[k]);
    expect(p).toMatchObject({ white: false, fail: '#ff4d7a', ok: COLORS.tealHi, tick: COLORS.tealHi, claude: NIGHT.claude });
  });
  it('every text is readable on every ground it can lie on (4.5 : 1)', () => {
    const grounds = [...p.bg, p.surface, p.soft];
    const pairs: Array<[string, string[]]> = [
      [p.ink, [...grounds, p.activeSoft, p.user, p.claudeSoft, p.claudeFill]], [p.ink2, grounds], [p.activeText, [...grounds, p.activeSoft]], [p.activeHi, [...grounds, p.activeSoft]],
      [p.claudeText, [...grounds, p.claudeSoft]], [p.onClaude, [p.claudeFill]], [p.fail, grounds], [p.bg[0], [p.ok]],
      ...Object.values(NIGHT_CODE).map((c): [string, string[]] => [c, [p.surface, p.activeSoft]]),
    ];
    for (const [ink, on] of pairs) for (const g of on) expect(contrast(ink, g), `${ink} on ${g}`).toBeGreaterThanOrEqual(4.5);
  });
  it('orange means Claude: no other role has it, and failure is further from it than coral was', () => {
    const { claude, claudeText, claudeSoft, claudeFill, onClaude, code, white, plainTag, centredList, bg, ...rest } = p;
    void [onClaude, white, plainTag, centredList];
    const away = (h: string) => { const d = Math.abs(hueDeg(h) - hueDeg(claude)); return Math.min(d, 360 - d); };
    for (const h of [claudeText, claudeSoft, claudeFill]) expect(away(h)).toBeLessThan(12);
    for (const [k, h] of Object.entries({ ...rest, ...code, bg0: bg[0] })) expect(away(h), k).toBeGreaterThan(30);
    expect(away(COLORS.coral)).toBeLessThan(12);
  });
  it('one sky hue for every module, the series teal without a chapter; the old looks keep theirs', () => {
    expect(['01', '02', '05', '09'].map((n) => chapterHue(n, 'night'))).toEqual(Array(4).fill('#2fb8e6'));
    expect(chapterHue(undefined, 'night')).toBe(SERIES_HUE);
    expect([chapterHue('05', 'crisp'), chapterHue('05', 'vivid'), chapterHue('01')]).toEqual(['#e2c43c', '#ffd23f', '#6272e0']);
  });
  it('components do not ask which look it is', () => {
    for (const n of [...COURSE_ONLY, 'whiteShared', 'StepList', 'flowShared', 'PauseCue']) expect(fs.readFileSync(path.join(SRC, 'custom', `${n}.tsx`), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ''), n).not.toMatch(/night|useLook\(/i);
  });
});

const input = (specs: Record<string, any>, look: string): BuildInput => ({
  episode: { id: 'claude-course-02-01-x', title: 'X', look: look as never, chapters: [{ no: '02', title: 'Messages API' }] },
  script: Object.keys(specs).map((id) => ({ id, title: id, chapter: specs[id].chapter ?? null, audioNone: true, words: 0 })), specs, alignment: null as never, options: { draft: true },
});
const errorsOf = (s: Record<string, any>, look = 'night') => { const r = buildEpisode(input(s, look)); return r.ok ? '' : r.errors.join('\n'); };
const card = { id: 'S01', type: 'custom', custom: 'LessonCard', duration: 120, chapter: 2, props: { title: 'The life of one request', module: { no: 2, name: 'Messages API' } } };
const list = { id: 'S02', type: 'custom', custom: 'StepList', duration: 200, captions: 'off', props: { items: [{ title: 'One', at: 'scene_start @+10' }, { title: 'Two', at: 'scene_start @+60' }] } };

describe('night: build guard', () => {
  it('a lesson builds: glow on the title card, sky in a module, teal outside', () => {
    const r = buildEpisode(input({ S01: card, S02: list }, 'night'));
    expect(r.errors).toEqual([]);
    expect(r.scenes!.look).toBe('night');
    expect(r.scenes!.scenes[0]).toMatchObject({ stage: 'glow', hue: NIGHT.hue, chapter: null });
    expect(r.scenes!.scenes[1]).toMatchObject({ hue: SERIES_HUE });
    expect(r.scenes!.scenes[1]).not.toHaveProperty('stage');
  });
  it('what works in crisp works in night (Outro), coral failures stop the build', () => {
    const outro = { id: 'S01', type: 'custom', custom: 'Outro', duration: 200, props: { title: 'Bye', actions: [1, 2, 3].map((i) => ({ icon: 'like', label: `L${i}`, at: `scene_start @+${i * 20}` })) } };
    expect(errorsOf({ S01: outro })).toBe('');
    const graph = { id: 'S01', type: 'graph', duration: 100, captions: 'off', algorithm: 'roundRobin' };
    expect(errorsOf({ S01: graph })).toMatch(/NetworkGraph draws failures in coral/);
    expect(errorsOf({ S01: graph }, 'crisp')).not.toMatch(/coral/);
  });
  it('glow and row width are checked as in white', () => {
    expect(errorsOf({ S02: { ...list, stage: 'glow' } })).toContain('stage: glow is only for title cards');
    const wide = { ...list, props: { items: [{ title: 'A request needs three things', gist: 'a model, a token limit, and the messages', at: 'scene_start @+10' }, { title: 'Two', at: 'scene_start @+60' }] } };
    expect(errorsOf({ S02: wide })).toMatch(/px wide, the row has/);
  });
  it('the coral list is the truth: exactly the components whose source draws with COLORS.coral', () => {
    const read = (f: string) => fs.readFileSync(path.join(SRC, 'custom', f), 'utf8');
    // exports of the shared files that use coral
    const shared = fs.readdirSync(path.join(SRC, 'custom')).filter((f) => /Shared\.tsx$/.test(f)).flatMap((f) => read(f).split(/^export const /m).slice(1).filter((b) => b.includes('COLORS.coral')).map((b) => b.match(/^\w+/)![0]));
    expect(shared).toContain('LoadBar');
    const uses = (src: string) => src.includes('COLORS.coral') || shared.some((n) => new RegExp(`<${n}\\b|\\b${n}\\(`).test(src));
    const found = CUSTOM_NAMES.filter((n) => uses(read(`${n}.tsx`)));
    expect([...CORAL_FAILURE].filter((n) => n !== 'NetworkGraph').sort()).toEqual([...found].sort());
    expect(fs.readFileSync(path.join(SRC, 'network/NetworkGraph.tsx'), 'utf8')).toContain('COLORS.coral');
  });
});

describe('FolderStory: 36 px letters with room for the mark', () => {
  const p = (text: string, role: 'user' | 'assistant', marked: boolean): FolderStoryProps => ({ letters: [{ id: 'x', role, text, tokens: 20 }], start: role === 'user' ? ['x'] : [], names: { left: 'Your app', right: 'Claude', folder: 'Request' }, events: [], marks: marked ? [{ letter: 'x', at: 0, is: 'ok' }] : [], tags: [], chips: [] });
  it('the longest letters of the pilot fit with a mark, and the text never reaches it', () => {
    expect(LETTER.size).toBe(36);
    for (const [t, r] of [['How about a lemon sorbet?', 'assistant'], ['How about an almond cake?', 'assistant'], ['What should I bake tonight?', 'user']] as const) {
      expect(folderProblems(buildFolder(p(t, r, true)))).toEqual([]);
      const at = letterPlace(r, true);
      expect(at.mark - LETTER.mark / 2 - (at.text + interWidth(t, LETTER.size, 500))).toBeGreaterThanOrEqual(LETTER.markGap);
      expect(at.mark + LETTER.mark / 2).toBeLessThanOrEqual(letterW - LETTER.end);
    }
  });
  it('the mark is part of the measured text: what fits without it can be too long with it', () => {
    const t = 'How about an almond cakes?';
    expect(folderProblems(buildFolder(p(t, 'assistant', false)))).toEqual([]);
    expect(folderProblems(buildFolder(p(t, 'assistant', true)))[0]).toMatch(/beside its mark: shorten it/);
  });
  it('the line in the box of Claude: "remembers" fits, "reads 1 letter" always breaks after "reads"', () => {
    const w = (t: string) => interWidth(t, SAYS.size, 600);
    expect(w('remembers')).toBeLessThanOrEqual(SAYS.w);
    for (const n of ['1 letter', '2 letters', '5 letters']) { expect(w(n)).toBeLessThanOrEqual(SAYS.w); expect(w(`reads ${n}`)).toBeGreaterThan(SAYS.w); }
  });
  it('boxes and folders are symmetric and do not overlap', () => {
    expect(BOX.right + BOX.w).toBe(1920 - BOX.left);
    expect(FOLDER.home - (BOX.left + BOX.w)).toBe(BOX.right - (FOLDER.dest + FOLDER.w));
    expect(FOLDER.dest).toBeGreaterThan(FOLDER.home + FOLDER.w);
  });
});
