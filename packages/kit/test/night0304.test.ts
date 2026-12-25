// Night run, lesson 3.4: the kitchen plan, the hotel desk with two shifts, the chat that folds, what to keep, the board, two boards, old pages, a fresh start. And the three pictures beside code.
import { describe, expect, it } from 'vitest';
import { FOLD, clearAtOf, columnEnd, hoursAt, messagesAt, pagesFull, partSpots, saysRule, shiftsAt, wallStands, type ChatFoldProps, type ClearAwayProps, type KitchenPlanProps } from '../src/custom/sessionModel';
import { isFormPic, isSessionPic } from '../src/custom/codeModel';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_ONLY, WHITE_READY } from '../src/theme/palette';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-03-04-x', title: 'X', look: look as never, chapters: [{ no: '03', title: 'Prompts and context' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 1500, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`, name = (n: string, f: number) => ({ name: n, at: at(f) }), text = (t: string, f: number) => ({ text: t, at: at(f) });
const make = (custom: string, base: Record<string, any>) => (x: Record<string, any> = {}, e?: any) => ({ custom, ...(e ? { expect: e } : {}), props: { ...base, ...x } });
const NAMES = ['KitchenPlan', 'ShiftNote', 'ChatFold', 'KeepList', 'WallBoard', 'TwoBoards', 'ClearAway', 'FreshStart'];

it('all eight are registered, with activity windows, for the course looks only', () => { for (const n of NAMES) { expect(CUSTOM_COMPONENTS[n]).toBeTruthy(); expect(CUSTOM_TIMELINES[n]).toBeTruthy(); expect(COURSE_ONLY.has(n)).toBe(true); expect(WHITE_READY.has(n)).toBe(true); } });
it('a rule is said only when all its words stand in one line', () => { expect(saysRule(['The wall must stay.'], 'the wall must stay')).toBe(true); expect(saysRule(['The user is planning a modern kitchen with light tiles.'], 'The wall must stay')).toBe(false); expect(saysRule(['the wall', 'must stay'], 'The wall must stay')).toBe(false); });

const wall = { at: at(0), hot_at: at(20), pipe: text('gas pipe', 40), gone_at: at(400) };
const kitchen = make('KitchenPlan', { title: { name: 'New kitchen', at: at(0), then: { name: 'Final plan', at: at(300) } }, wall, rule: text('must stay', 30), claude: { at: at(10), agree: text('Got it', 60), ask_at: at(450) }, clock: { at: at(50), run_at: at(80), until: at(260), hours: 3 }, things: [{ kind: 'cupboards', at: at(120) }, { kind: 'lamps', at: at(160) }, { kind: 'tiles', at: at(200) }], words: [text('open', 330), text('bright', 345)] });
describe('KitchenPlan', () => {
  it('the wall is there until the final plan, and the clock runs three hours', () => { expect(errorsOf(kitchen({}, { wall: false }))).toBe(''); const p = propsOf<KitchenPlanProps>(kitchen()); expect([wallStands(p, 399), wallStands(p, 400)]).toEqual([true, false]); expect([80, 170, 260, 900].map((f) => hoursAt(p.clock!, f))).toEqual([0, 1.5, 3, 3]); });
  it('gone and standing, a question without a loss, a board on the clock, a wrong expectation', () => { expect(errorsOf(kitchen({ wall: { ...wall, stands_at: at(500) } }))).toContain('not both'); expect(errorsOf(kitchen({ wall: { at: at(0) } }))).toContain('the wall is still there'); expect(errorsOf(kitchen({ board: { title: 'Saved rules', at: at(0) } }))).toContain('one of them'); expect(errorsOf(kitchen({}, { wall: true }))).toContain('it is false'); expect(errorsOf(kitchen(), 'crisp')).toContain('course looks only'); });
});

const lines = [text('Room 4: new lamp', 100), text('2 guests arrive late', 130), text('Coffee machine: OK', 160)], forgot = { lines: ['Room 12:', 'wake-up call'], at: at(400), knew_at: at(420), empty_at: at(440), gone_at: at(520) };
const shift = make('ShiftNote', { sign: 'Hotel', day: { name: 'Ben', at: at(0), leave_at: at(220) }, late: name('Ana', 60), evening: text('10 pm', 40), morning: text('6 am', 260), note: { at: at(80), lines, good_at: at(200), read_at: at(480) }, guest: { at: at(290), miss_at: at(320) }, forgot });
it('ShiftNote: the forgotten call is not on the note, and the build checks it', () => { expect(errorsOf(shift({}, { on_note: false }))).toBe(''); expect(errorsOf(shift({ forgot: { ...forgot, lines: ['Room 4:', 'new lamp'] } }))).toContain('nothing was forgotten'); expect(errorsOf(shift({ morning: text('6 am', 30) }))).toContain('comes before'); expect(errorsOf(shift({ late: name('Ana Maria S', 60) }))).not.toBe(''); });

const note = { at: at(400), name: 'Summary', then: name('Handover note', 430), text: 'The user is planning a modern kitchen with light tiles.', text_at: at(460), true_at: at(560), miss_at: at(600) };
const fold = make('ChatFold', { rule: 'The wall must stay', grow: { at: at(20), until: at(120) }, sends: [at(60)], full_at: at(130), fold: { at: at(160), until: at(200) }, name: { name: 'Shift change', at: at(30), then: name('Compaction', 220) }, ok_at: at(240), more: [{ at: at(260) }, { at: at(280) }], clean_at: at(300), note });
it('ChatFold: the chat really outgrows its frame, and the summary really lacks the rule', () => {
  expect(errorsOf(fold({}, { rule_in_summary: false }))).toBe(''); const p = propsOf<ChatFoldProps>(fold()); expect([0, 120, 159, 260, 280].map((f) => messagesAt(p, f))).toEqual([FOLD.start, FOLD.full, FOLD.full, FOLD.full + 1, FOLD.full + 2]); expect(columnEnd(FOLD.full)).toBeGreaterThan(FOLD.frame.y + FOLD.frame.h); expect(columnEnd(FOLD.start)).toBeLessThan(FOLD.frame.y + FOLD.frame.h);
  expect(errorsOf(fold({ note: { ...note, text: 'A modern kitchen. The wall must stay.' } }))).toContain('the wall is not lost'); expect(errorsOf(fold({ fold: { at: at(110), until: at(150) } }))).toContain('comes before');
});

const code = ['KEEP = """Summarize this conversation. Keep every rule', 'the user gave, every decision with its reason,', 'exact numbers, and all open questions."""'], keep = [['every rule the user gave', 'rule', 'The wall must stay'], ['every decision with its reason', 'why', 'Light tiles: easy to clean'], ['open questions', 'ask', 'Which lamps?'], ['exact numbers', 'number', 'Kitchen: 12 feet wide']].map(([part, icon, t], i) => ({ part, icon, text: t, at: at(100 + 40 * i) }));
const list = make('KeepList', { api: { at: at(20) }, code: { at: at(60), lines: code }, keep, note: { title: 'Summary', at: at(10) }, go: { title: 'may go', at: at(280), items: [text('small talk', 300), text('dropped ideas', 340)] } });
it('KeepList: every spoken part stands in the instructions, also over a line end', () => { expect(errorsOf(list())).toBe(''); expect(partSpots(code, 'every rule the user gave')).toEqual([{ line: 0, from: 44, len: 10 }, { line: 1, from: 0, len: 13 }]); expect(partSpots(code, 'every wall')).toEqual([]); expect(errorsOf(list({ keep: [{ ...keep[0], part: 'every wall' }, ...keep.slice(1)] }))).toContain('is not in the instructions'); });

const board = make('WallBoard', { sign: 'Hotel', day: 'Ben', late: 'Ana', at: at(0), miss_at: at(20), board: { title: 'House rules', rules: [text('Fire door stays shut', 80)], at: at(60) }, sends: [at(100), at(150), at(200)], stay_at: at(210) });
it('WallBoard: one note after the other, day and dark in turns', () => { expect(errorsOf(board())).toBe(''); expect([90, 130, 180, 300].map((f) => shiftsAt({ sends: [100, 150, 200] }, f))).toEqual([0, 1, 2, 3]); expect(errorsOf(board({ sends: [at(100), at(120)] }))).toContain('has arrived'); expect(errorsOf(board({ sends: [at(50)] }))).toContain('before the board hangs'); });

const second = { name: 'A saved file', at: at(250), or: text('or a database', 280), who: 'Mia', says: text('The wall must stay', 300), save_at: at(330), back_at: at(400), back: 'The wall must stay', same_at: at(440) };
const two = make('TwoBoards', { both_at: at(5), claude: { at: at(10) }, first: { name: 'System prompt', at: at(20), rule: text('Ask before moving walls', 200), sends: [at(60), at(110)], fold_at: at(150), ok_at: at(180) }, second });
it('TwoBoards: what comes back is the same, word for word', () => { expect(errorsOf(two())).toBe(''); expect(errorsOf(two({ second: { ...second, back: 'The wall may stay' } }))).toContain('word for word'); });

const clear = make('ClearAway', { count: 20, keep: 3, unit: 'pages', pages: { at: at(10), until: at(200) }, bar: name('space used', 20), old_at: at(220), clear: { at: at(260), until: at(320) }, sign: text('This was here.', 360) });
it('ClearAway: 17 oldest go one by one, the newest 3 stay', () => { expect(errorsOf(clear({}, { cleared: 17, left: 3 }))).toBe(''); const p = propsOf<ClearAwayProps>(clear()); expect([0, 10, 200, 260, 320, 900].map((f) => pagesFull(p, f))).toEqual([0, 1, 20, 19, 3, 3]); expect(clearAtOf(p, 16)).toBe(320); expect(clearAtOf(p, 17)).toBeUndefined(); expect(errorsOf(clear({}, { left: 5 }))).toContain('it is 3'); expect(errorsOf(clear({ count: 5, keep: 5 }))).toContain('nothing is cleared'); });

const fresh = make('FreshStart', { old: { name: 'Old chat', at: at(0), done_at: at(40), bye_at: at(100) }, next: name('New chat', 70), file: { name: 'progress.md', at: at(130), lines: [text('Done: the floor plan', 140), text('Rule: the wall must stay', 160), text('Next: order the tiles', 180)], read_at: at(260) }, open_at: at(210), best: { short_at: at(320), long_at: at(360) } });
it('FreshStart: the file is read after the new chat opens', () => { expect(errorsOf(fresh())).toBe(''); expect(errorsOf(fresh({ open_at: at(300) }))).toContain('comes before'); });

it('CodePanel: the three pictures of a summary', () => { for (const q of ['asksummary', 'gotsummary', 'swaphistory']) { expect(isSessionPic(q)).toBe(true); expect(isFormPic(q)).toBe(false); expect(errorsOf({ custom: 'CodePanel', props: { code: 'x = 1', pics: [{ at: at(0), place: q, text: 'summary' }] } })).toBe(''); } });
