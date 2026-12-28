// Night run, lesson 6.1: a sheet of rules that grows, a house sitter, the real names, the cut, three lists, deny first, four shelves, two modes, seven o'clock.
import { describe, expect, it } from 'vitest';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { GATES, SHEET, clockAt, countAt, fallAt, minutesOf, monthAt, readLists, ruleHits, sheetLength, sheetParts, stopOf, verdictOf } from '../src/custom/sitterModel';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_ONLY, WHITE_READY } from '../src/theme/palette';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-06-01-x', title: 'X', look: look as never, chapters: [{ no: '06', title: 'Claude Code' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 1500, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`, text = (t: string, f: number) => ({ text: t, at: at(f) }), name = (n: string, f: number, then?: [string, number]) => ({ name: n, at: at(f), ...(then ? { then: { name: then[0], at: at(then[1]) } } : {}) });
const make = (custom: string, base: Record<string, any>) => (x: Record<string, any> = {}) => ({ custom, props: { ...base, ...x } });

const CHECKS = [['runs the tests', 318, 649], ['right folder', 324, 662], ['right dates', 329, 683]].map(([t, a, b]) => ({ text: t, ok_at: at(a as number), lost_at: at(b as number) }));
const COUNT = { from: 10, to: 600, at: at(513), until: at(587) };
const scroll = make('RulesScroll', { at: at(0), title: 'Rules', read_at: at(81), change_at: at(114), sheet: { at: at(189), lines_at: at(284) }, count: COUNT, months: { from: 'January', to: 'June' }, checks: CHECKS, mistakes: [{ at: at(377), add_at: at(417) }, { at: at(458), add_at: at(488) }], shout: { ...text('READ ALL THE RULES.', 797), fail_at: at(866) }, more_at: at(899) });
const LINES = [['Cat eats at 7', 272, 'cat'], ['Trash: Tuesday', 329, 'bin'], ['Heater noise: normal', 394, 'heater']].map(([t, a, what]) => ({ ...text(t as string, a as number), what }));
const CLOCK = { from: '5:00', to: '7:00', at: at(799), until: at(875) };
const kitchen = make('SitterKitchen', { at: at(0), leave_at: at(21), sitter_at: at(65), new_at: at(138), note_at: at(201), lines: LINES, half: text('half a page', 473), keys_at: at(519), keys: [text('front door', 594), text('kitchen', 630)], study: { name: 'Study', at: at(674), lock_at: at(682), gone_at: at(710) }, pages: { n: 40, at: at(767), until: at(819), word: 'pages' }, clock: CLOCK, hungry_at: at(883), reading: { page: 23, at: at(935) } });
const PLACES = [{ name: 'In your project', who: 'for the whole team', at: at(516), who_at: at(557) }, { name: 'In your home folder', who: 'just for you', at: at(600), who_at: at(656) }];
const names = make('SitterNames', { at: at(0), note: name('Note', 0, ['CLAUDE.md', 79]), sitter: name('Sitter', 0, ['New session', 137]), fresh_at: at(223), read_at: at(279), lines: [text('Tests: npm test', 394), text('old/ is not used', 425), text('Dates: YYYY-MM-DD', 465)], places: PLACES, every_at: at(694), command: { ...text('/init', 792), done_at: at(807) }, write_at: at(831) });
const cut = make('ScrollCut', { at: at(0), title: 'Rules', land_at: at(93), session: text('New session', 127), all_at: at(169), push_at: at(222), doubles: [text('Use npm test.', 311), text('Run npm test!', 321), text('Tests: npm test', 343)], same_at: at(380), count: { from: 600, to: 80, at: at(438), until: at(481) }, limit: { n: 200, text: 'under 200 lines', at: at(515), ok_at: at(530) }, parts: { at: at(597), land_at: at(651), names: ['web/', 'api/'], work_at: at(732), rule: 'API: in English' }, odd: { at: at(783), text: 'Never touch the passwords file.', text_at: at(841), no_at: at(926), key_at: at(947) } });
const SETTINGS = '{\n  "permissions": {\n    "allow": ["Bash(npm test)"],\n    "ask": ["Bash(git push *)"],\n    "deny": ["Read(./.env)", "Edit(./.env)"]\n  }\n}';
const ROWS = [['allow', 'npm test', 'just runs', 319, 347, 366], ['ask', 'git push', 'calls you', 402, 412, 433], ['deny', '.env', 'locked', 461, 477, 494]].map(([list, t, word, a, g, e]) => ({ list, text: t, word, at: at(a as number), go_at: at(g as number), end_at: at(e as number) }));
const lists = make('KeyLists', { code: SETTINGS, at: at(0), sign: text('Please stay out.', 82), take_at: at(134), file: name('.claude/settings.json', 220), focus: [{ at: at(275), lines: [3, 4, 5] }, { at: at(319), lines: [3] }], rows: ROWS });
const LISTS = { deny: ['Read(./.env)', 'Edit(./.env)'], ask: ['Bash(git push *)'], allow: ['Bash(npm test)'] };
const deny = make('DenyFirst', { at: at(0), checker: text('Claude Code checks this', 33), think: { ...text('It looks safe.', 135), until: at(183) }, numbers_at: at(183), lists: LISTS, cards: [{ text: '.env', at: at(199), arrive_at: at(231) }, { text: 'git push', at: at(235), arrive_at: at(258) }, { text: 'npm test', at: at(264), arrive_at: at(311) }], yes: text('yes', 340), no: text('no', 376), win_at: at(402), note: text('For a real wall, add a sandbox.', 426) });
const SHELF = [['company', 'Company', 'above all of them', 372, 411], ['local', 'Your local file', 'just you, in this project', 187, 220], ['project', 'Project', 'everyone', 120, 141], ['home', 'Home folder', 'you, in all your projects', 288, 323]].map(([kind, n, who, a, w]) => ({ kind, name: n, who, at: at(a as number), who_at: at(w as number) }));
const shelves = make('RuleShelves', { at: at(0), note: name('CLAUDE.md', 17), several_at: at(63), shelves: SHELF, no: { ...text('no', 421), until: at(455) }, yes: 'yes', switch_at: at(459), back_at: at(493) });
const modes = make('SitterModes', { at: at(0), plan: text('plan mode', 71), walk: { at: at(77), until: at(143) }, steps: [text('Run the tests', 138), text('Rename old/', 158), text('Fix the dates', 168)], still_at: at(181), still: 'nothing changed yet', strange_at: at(243), skip: text('skip questions', 310), questions_at: [at(324), at(336), at(350)], fence_at: at(394), fall_at: at(430), lock_at: at(477), only: 'only in a locked-off container' });
const seven = make('CatSeven', { at: at(0), lines: LINES.map((l) => l.text), note_at: at(48), study: { name: 'Study', at: at(99), lock_at: at(117) }, clock: { from: '6:40', to: '7:00', at: at(127), until: at(170) }, ring_at: at(180), food_at: at(192), sound_at: at(217), close_at: at(218), happy_at: at(269) });
const ALL = { RulesScroll: scroll, SitterKitchen: kitchen, SitterNames: names, ScrollCut: cut, KeyLists: lists, DenyFirst: deny, RuleShelves: shelves, SitterModes: modes, CatSeven: seven };

describe.each(Object.entries(ALL))('%s', (n, spec) => {
  it('is registered for the course looks, with activity windows', () => { expect(CUSTOM_COMPONENTS[n]).toBeTruthy(); expect(CUSTOM_TIMELINES[n]).toBeTruthy(); expect(COURSE_ONLY.has(n)).toBe(true); expect(WHITE_READY.has(n)).toBe(true); });
  it('builds, and its windows are real frames', () => { expect(errorsOf(spec())).toBe(''); const w = CUSTOM_TIMELINES[n](propsOf(spec()), 1500); expect(w.length).toBeGreaterThan(3); for (const x of w) { expect(Number.isFinite(x.from)).toBe(true); expect(x.to).toBeGreaterThanOrEqual(x.from); } });
  it('course looks only', () => { expect(errorsOf(spec(), 'crisp')).toContain('course looks only'); });
});

describe('the sheet of rules', () => {
  it('gets longer with every line, and only a long one reaches the floor', () => { let last = -1; for (let n = 0; n <= 600; n += 10) { const l = sheetLength(n); expect(l).toBeGreaterThan(last); last = l; } expect(sheetParts(10).floor).toBe(0); expect(sheetParts(200).floor).toBe(0); expect(sheetParts(600).wall).toBe(SHEET.floor - SHEET.y); expect(sheetParts(600).floor).toBeGreaterThan(1000); });
  it('counts and turns the calendar in the same time', () => { const q = { from: 10, to: 600, at: 100, until: 200 }; expect([0, 100, 150, 200, 900].map((f) => countAt(q, f))).toEqual([10, 10, 305, 600, 600]); const m = { from: 'January', to: 'June', at: 100, until: 200 }; expect([0, 100, 200, 900].map((f) => monthAt(m, f))).toEqual(['January', 'January', 'June', 'June']); });
  it('the build refuses a sheet that does not grow, and a wrong month', () => { expect(errorsOf(scroll({ count: { ...COUNT, to: 10 } }))).toContain('must grow'); expect(errorsOf(scroll({ months: { from: 'January', to: 'Juni' } }))).toContain('is not a month'); expect(errorsOf(scroll({ more_at: at(700) }))).toContain('RulesScroll'); });
  it('after the cut it is under the limit', () => { expect(errorsOf(cut({ count: { from: 600, to: 240, at: at(438), until: at(481) } }))).toContain('240 lines are not under 200'); expect(errorsOf(cut({ odd: { at: at(783), text: 'W'.repeat(38), text_at: at(841), no_at: at(926), key_at: at(947) } }))).toContain('on the big card'); });
});

describe('the house', () => {
  it('the clock goes to seven', () => { expect(minutesOf('7:00')).toBe(420); expect(minutesOf('12:30')).toBe(30); const q = { from: 300, to: 420, at: 100, until: 200 }; expect([0, 150, 200, 500].map((f) => clockAt(q, f))).toEqual([300, 360, 420, 420]); expect(errorsOf(kitchen({ clock: { ...CLOCK, to: '4:00' } }))).toContain('the clock goes forward'); });
  it('it is seven before the cat is hungry, and the sitter has not finished', () => { expect(errorsOf(kitchen({ clock: { ...CLOCK, until: at(930) } }))).toContain('first it is time to eat'); expect(errorsOf(kitchen({ reading: { page: 40, at: at(935) } }))).toContain('still reading'); });
  it('names: both need their real name, the lines fit', () => { expect(errorsOf(names({ note: name('Note', 0) }))).toContain('props.note.then'); expect(errorsOf(names({ lines: [text('W'.repeat(24), 394), text('b', 425), text('c', 465)] }))).toContain('on the note'); });
  it('plan first, then the box; the end in order', () => { expect(errorsOf(modes({ lock_at: at(400) }))).toContain('SitterModes'); expect(errorsOf(seven({ food_at: at(100) }))).toContain('CatSeven'); });
});

describe('the three lists', () => {
  it('reads a settings file', () => { expect(readLists(SETTINGS)).toEqual(LISTS); expect(readLists('{ "permissions": ')).toBeUndefined(); expect(errorsOf(lists({ code: SETTINGS.replace('}\n}', '}') }))).toContain('must be a settings file'); });
  it('a rule speaks about a command or a file', () => { expect(ruleHits('Bash(git push *)', 'git push')).toBe(true); expect(ruleHits('Bash(git push *)', 'git push origin main')).toBe(true); expect(ruleHits('Bash(git push *)', 'git pushy')).toBe(false); expect(ruleHits('Bash(npm test)', 'npm test')).toBe(true); expect(ruleHits('Bash(npm test)', 'npm test api')).toBe(false); expect(ruleHits('Read(./.env)', '.env')).toBe(true); });
  it('deny before ask before allow: the no wins', () => { const both = { deny: ['Read(./.env)'], ask: ['Read(./.env)'], allow: ['Read(./.env)', 'Bash(git push *)'] }; expect(verdictOf(both, '.env')).toBe('deny'); expect(verdictOf({ ...both, deny: [] }, '.env')).toBe('ask'); expect(verdictOf(both, 'git push')).toBe('allow'); expect(verdictOf(both, 'rm')).toBeUndefined(); });
  it('a card stops in front of its gate, or runs', () => { expect(stopOf(LISTS, '.env').x).toBeLessThan(GATES.x.deny); expect(stopOf(LISTS, 'git push').x).toBeGreaterThan(GATES.x.deny); expect(stopOf(LISTS, 'git push').x).toBeLessThan(GATES.x.ask); expect(stopOf(LISTS, 'npm test').x).toBe(GATES.end); });
  it('the build asks the code what happens to every row and card', () => { expect(errorsOf(lists({ code: SETTINGS.replace('git push *', 'git pull *') }))).toContain('"git push" is decided by no list, not by ask'); expect(errorsOf(lists({ code: SETTINGS.replace('"Bash(npm test)"', '"Bash(npm test)", "Bash(git push *)"').replace('["Bash(git push *)"]', '[]') }))).toContain('is decided by allow, not by ask'); expect(errorsOf(deny({ lists: { ...LISTS, deny: [...LISTS.deny, 'Bash(npm test)'] } }))).toContain('the cards must show deny, ask and allow'); });
  it('the shelves are in their order, and the no reaches the last one', () => { expect(errorsOf(shelves({ shelves: [SHELF[1], SHELF[0], SHELF[2], SHELF[3]] }))).toContain('company, local, project, home'); const p = { no: { text: 'no', at: 100, until: 160 } }; expect(fallAt(p, 90)).toBe(0); expect(fallAt(p, 160)).toBe(3); expect(fallAt(p, 130)).toBeGreaterThan(0.5); });
});
