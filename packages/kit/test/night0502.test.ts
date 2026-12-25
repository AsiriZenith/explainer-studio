// Night run, lesson 5.2: a bump in a carpet, a newspaper office, a chain with a gate, a front desk with three doors, three desks at once, a chief in a storm, a strict editor, a prompt cut into five, code over its desks, midnight.
import { describe, expect, it } from 'vitest';
import { brokenAt, bumpAt, clockAt, doorOf, editorPage, notesAt, secondPage, sortedAt, timeText, yesOf, CHAIN, type CarpetBumpProps, type DeskChainProps, type EditorLoopProps, type LetterSortProps, type SameTimeProps } from '../src/custom/newsModel';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_ONLY, WHITE_READY } from '../src/theme/palette';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-05-02-x', title: 'X', look: look as never, chapters: [{ no: '05', title: 'Agents and workflows' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 1500, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`, name = (n: string, f: number, then?: [string, number]) => ({ name: n, at: at(f), ...(then ? { then: { name: then[0], at: at(then[1]) } } : {}) }), text = (t: string, f: number) => ({ text: t, at: at(f) }), move = (a: number, b: number, to: unknown) => ({ at: at(a), until: at(b), to });
const make = (custom: string, base: Record<string, any>) => (x: Record<string, any> = {}, e?: any) => ({ custom, ...(e ? { expect: e } : {}), props: { ...base, ...x } });
const SIGNS = ['read', 'write', 'headline', 'check', 'translate'];
const LONG = 'W'.repeat(14);

const bump = make('CarpetBump', {
  prompt: { name: 'one big prompt', at: at(10), second_at: at(200) }, jobs: SIGNS.map((s, i) => ({ text: `job ${s}`, at: at(20 + 20 * i), sign: s })),
  cards: [{ job: 2, name: 'headline', good: 'The dog is back!', bad: 'Something happened', at: at(130) }, { job: 3, name: 'facts', good: '3 years old', bad: '30 years old', at: at(140) }, { job: 4, name: 'Spanish', good: '¡El perro!', bad: 'El perro', gloss: '= the dog', at: at(150) }],
  events: [{ at: at(220), card: 0, is: 'bad' }, { at: at(260), card: 0, is: 'good' }, { at: at(300), card: 2, is: 'bad' }], carpet: { at: at(400), moves: [{ at: at(440), to: 1 }, { at: at(480), to: 2 }] },
});
const office = make('NewsOffice', {
  clock: { at: at(10), start: '9:00', moves: [move(300, 340, '11:00')] }, lamps_at: at(30), goal: text('print at 12:00', 60),
  solo: { at: at(90), jobs: ['open mail', 'write', 'check', 'headline', 'translate', 'print'].map((t, i) => text(t, 110 + 20 * i)), page: { name: 'Sports', words: ['The team', 'ganó', 'again!'], wrong: 1, at: at(350), fail_at: at(370) }, away_at: at(420) },
  desks: { at: at(450), names: SIGNS.map((s, i) => ({ name: s, sign: s, at: at(480 + 10 * i) })) }, paths_at: at(560), patterns_at: [600, 610, 620, 630, 640].map(at), walk_at: at(700),
});
const chain = make('DeskChain', { desks: [name('write', 10), name('translate', 60)], page: { title: ['The lost dog'], then: ['¡El perro'], at: at(20), go_at: at(60), translate_at: at(110) }, gate: { text: 'complete?', at: at(150), ask_at: at(170) }, second: { at: at(180), fail_at: at(220), back_at: at(250), fix_at: at(280), pass_at: at(320) }, claude_at: at(330) });
const sort = make('LetterSort', {
  desk: name('front desk', 10), doors: [{ kind: 'sports', ...name('sports', 60) }, { kind: 'weather', ...name('weather', 70), small: true }, { kind: 'complaint', ...name('complaint', 80) }],
  letters: [{ kind: 'complaint', at: at(30), go_at: at(120) }, { kind: 'weather', at: at(140), go_at: at(170) }, { kind: 'weather', at: at(190), go_at: at(220) }], silent: { at: at(90), until: at(110) }, claude_at: at(200), small: { text: 'smaller model', at: at(260), coins_at: at(280) },
});
const same = make('SameTime', {
  desks: [name('the game', 30, ['opinion 1', 260]), name('the players', 60), name('the fans', 90)], run: { at: at(10), until: at(140) }, page: { title: "Sunday's match", at: at(150), until: at(220) }, question: { headline: 'The dog is back!', text: 'Is it fair?', at: at(230), copies_at: at(260) },
  votes: [{ at: at(300), yes: true }, { at: at(310), yes: true }, { at: at(320), yes: false }], result: text('2 of 3 say yes', 340), claude_at: at(360),
});
const task = (t: string, a: number, b: number) => ({ task: t, at: at(a), back_at: at(b), then: { name: 'worker', at: at(460) } });
const chief = make('ChiefDesk', { chief: name('chief', 10, ['orchestrator', 450]), clock: { at: at(20), start: '9:40', moves: [move(30, 60, '10:00')] }, storm: { at: at(70), flashes_at: [at(80), at(110)] }, wonder: { at: at(100), until: at(150) }, workers: [task('harbor', 180, 340), task('trains', 220, 350), task('write', 260, 360)], answer: { at: at(380), ok_at: at(400) }, news: { at: at(520) }, claude_at: at(440) });
const ROUNDS = [{ go_at: at(60), read_at: at(90), notes: 3, back_at: at(150) }, { go_at: at(190), read_at: at(220), notes: 1, back_at: at(250) }, { go_at: at(290), read_at: at(320), notes: 0 }];
const editor = make('EditorLoop', { writer: name('writer', 20, ['optimizer', 330]), editor: name('editor', 10), write_at: at(25), title: ['The lost', 'dog is back!'], rounds: ROUNDS, says: [{ ...text('Too long.', 90), until: at(120) }], good: { name: 'good means', at: at(400), lines: [text('under 300 words', 420)] }, claude_at: at(320) });
const cut = make('PromptCut', { sheet: name('one big prompt', 10), jobs: SIGNS.map((s) => ({ text: `job ${s}`, short: s, sign: s })), count_at: at(40), threads_at: at(100), fix: { job: 2, at: at(160) }, breaks: { job: 4, at: at(200) }, cut_at: at(260), land_at: at(300), prompts_at: at(340) });
const CODE = 'topic = ask(SORT, letter)  # routing\narticle = ask(WRITERS[topic], letter)\nif len(article.split()) > 300:\n    article = ask(SHORTEN, article)';
const code = make('DeskCode', { code: CODE, note: 'ask() = our own helper', aside: { ...text('check the topic first', 60), line: 2 }, code_at: at(0), focus: [{ at: at(30), lines: [1, 2] }, { at: at(90), lines: [3] }], desks: [{ name: 'sort', sign: 'sort', at: at(5), work_at: at(40), line: 1 }, { name: 'check', sign: 'check', plain: true, at: at(8), work_at: at(90), line: 3 }, { name: 'headline', sign: 'headline', at: at(150), work_at: at(160) }], plain_at: at(100), fix: { desk: 2, at: at(180), ok_at: at(200) }, rest_at: at(240) });
const press = make('PressRoom', { clock: { time: '12:00', at: at(10) }, press: { at: at(50) }, pages: [{ title: ['The lost dog', 'is back!'], ...name('headline', 90) }, { title: ['¡El perro', 'ha vuelto!'], ...name('Spanish', 130) }], chief: { at: at(0), asleep_at: at(180) } });
const ALL = { CarpetBump: bump, NewsOffice: office, DeskChain: chain, LetterSort: sort, SameTime: same, ChiefDesk: chief, EditorLoop: editor, PromptCut: cut, DeskCode: code, PressRoom: press };

describe.each(Object.entries(ALL))('%s', (n, spec) => {
  it('is registered for the course looks, with activity windows', () => { expect(CUSTOM_COMPONENTS[n]).toBeTruthy(); expect(CUSTOM_TIMELINES[n]).toBeTruthy(); expect(COURSE_ONLY.has(n)).toBe(true); expect(WHITE_READY.has(n)).toBe(true); });
  it('builds, and its windows are real frames', () => { expect(errorsOf(spec())).toBe(''); const w = CUSTOM_TIMELINES[n](propsOf(spec()), 1500); expect(w.length).toBeGreaterThan(3); for (const x of w) { expect(Number.isFinite(x.from)).toBe(true); expect(x.to).toBeGreaterThanOrEqual(x.from); } });
  it('course looks only', () => { expect(errorsOf(spec(), 'crisp')).toContain('course looks only'); });
});

describe('the bump', () => {
  it('counts what broke, one thing at a time', () => { expect(errorsOf(bump({}, { broken: ['headline', 'Spanish'] }))).toBe(''); expect(errorsOf(bump({}, { broken: ['headline', 'facts'] }))).toContain('it is headline, Spanish'); expect(errorsOf(bump({ events: [{ at: at(220), card: 0, is: 'bad' }, { at: at(300), card: 2, is: 'bad' }] }))).toContain('two things are broken at once'); expect(errorsOf(bump({ events: [{ at: at(220), card: 0, is: 'bad' }, { at: at(300), card: 0, is: 'good' }] }))).toContain('one thing must be broken'); });
  it('comes up somewhere else', () => { expect(errorsOf(bump({ carpet: { at: at(400), moves: [{ at: at(440), to: 0 }] } }))).toContain('same place'); const p = propsOf<CarpetBumpProps>(bump()); expect([430, 450, 490].map((f) => bumpAt(p.carpet, f))).toEqual([0, 1, 2]); expect(brokenAt(p, 230)).toEqual([0]); expect(brokenAt(p, 270)).toEqual([]); });
  it('a text that does not fit its card is an error', () => { const cards = (bump().props.cards as any[]).map((c, i) => (i ? c : { ...c, bad: 'W'.repeat(30) })); expect(errorsOf(bump({ cards }))).toContain('on its card'); });
});
describe('the clock', () => {
  it('turns evenly and only forward', () => { const k = { at: 0, start: '9:40', moves: [{ at: 10, until: 30, to: '10:00' }] }; expect([0, 20, 30, 99].map((f) => timeText(clockAt(k, f)))).toEqual(['9:40', '9:50', '10:00', '10:00']); const clock = { at: at(10), start: '9:00', moves: [move(300, 340, '8:00')] }; expect(errorsOf(office({ clock }))).toContain('runs back'); });
  it('the office wants its five desks', () => { expect(errorsOf(office({ patterns_at: [600, 610].map(at) }))).not.toBe(''); expect(errorsOf(office({ walk_at: at(100) }))).not.toBe(''); });
});
describe('the chain and the doors', () => {
  it('half a page goes back, a whole one passes', () => { const s = propsOf<DeskChainProps>(chain()).second; expect(secondPage(s, 215).x).toBeCloseTo(CHAIN.spots.gate); expect(secondPage(s, 215).written).toBeCloseTo(0.45); expect(secondPage(s, 278).x).toBeCloseTo(CHAIN.spots.a); expect(secondPage(s, 319).written).toBe(1); expect(secondPage(s, 400)).toEqual({ x: CHAIN.spots.b, written: 1, done: 1 }); expect(errorsOf(chain({ second: { at: at(180), fail_at: at(220), back_at: at(250), fix_at: at(310), pass_at: at(320) } }))).toContain('not complete'); });
  it('nothing is translated before it is there', () => { expect(errorsOf(chain({ page: { title: ['A'], then: ['B'], at: at(20), go_at: at(60), translate_at: at(70) } }))).toContain('before it is there'); });
  it('every letter goes through the door of its kind', () => { const p = propsOf<LetterSortProps>(sort()); expect(doorOf(p, 'complaint')).toBe(2); expect(sortedAt(p, 160)).toEqual([0, 0, 1]); expect(sortedAt(p, 999)).toEqual([0, 2, 1]); expect(errorsOf(sort({}, { sorted: [0, 2, 1] }))).toBe(''); expect(errorsOf(sort({}, { sorted: [1, 1, 1] }))).toContain('it is 0, 2, 1'); });
  it('letters wait for each other; a smaller model needs a model first', () => { expect(errorsOf(sort({ letters: [{ kind: 'sports', at: at(30), go_at: at(120) }, { kind: 'sports', at: at(100), go_at: at(140) }] }))).toContain('lies on letter'); expect(errorsOf(sort({ claude_at: at(270) }))).toContain('before anybody is a model'); });
});
describe('the vote, the chief, the editor', () => {
  it('the result is counted', () => { expect(yesOf(propsOf<SameTimeProps>(same()), 305)).toBe(1); expect(errorsOf(same({}, { vote: [2, 3] }))).toBe(''); expect(errorsOf(same({ result: text('3 of 3 say yes', 340) }))).toContain('the vote is 2 of 3'); expect(errorsOf(same({ page: { title: 'Page', at: at(150), until: at(250) } }))).toContain('still stands'); });
  it('the parts can come back for a moment, after the result', () => { const page = { title: 'Page', at: at(150), until: at(220) }; expect(errorsOf(same({ page: { ...page, again: { at: at(420), until: at(480) } } }))).toBe(''); expect(propsOf<SameTimeProps>(same({ page: { ...page, again: { at: at(420), until: at(480) } } })).page.again).toEqual({ at: 420, until: 480 }); expect(errorsOf(same({ page: { ...page, again: { at: at(280), until: at(330) } } }))).toContain('only after the result'); expect(errorsOf(same({ page: { ...page, again: { at: at(420), until: at(420) } } }))).toContain('only after the result'); });
  it('this chief plans nothing before the news', () => { expect(errorsOf(chief({ storm: { at: at(200), flashes_at: [at(210)] }, wonder: { at: at(205), until: at(215) } }))).not.toBe(''); expect(errorsOf(chief({ workers: [task('harbor', 180, 340), task('trains', 220, 350)] }))).not.toBe(''); });
  it('the notes get fewer and end at none', () => { const p = propsOf<EditorLoopProps>(editor()); expect([80, 100, 230, 330].map((f) => notesAt(p, f))).toEqual([0, 3, 1, 0]); expect([80, 180, 215, 400].map((f) => editorPage(p, f).v)).toEqual([1, 0, 1, 1]); expect(errorsOf(editor({}, { notes: [3, 1, 0] }))).toBe(''); expect(errorsOf(editor({}, { notes: [2, 1, 0] }))).toContain('it is 3, 1, 0'); expect(errorsOf(editor({ rounds: [ROUNDS[0], { ...ROUNDS[1], notes: 3 }, ROUNDS[2]] }))).toContain('not fewer'); expect(errorsOf(editor({ rounds: [ROUNDS[0], { ...ROUNDS[2], notes: 1 }] }))).toContain('no note is left'); });
});
describe('the cut and the code', () => {
  it('a repair breaks something else', () => { expect(errorsOf(cut({ breaks: { job: 2, at: at(200) } }))).toContain('breaks another job'); expect(errorsOf(cut({ land_at: at(250) }))).not.toBe(''); });
  it('desks, aside and focus point at lines that exist', () => { expect(errorsOf(code({ focus: [{ at: at(30), lines: [9] }] }))).toContain('no line 9'); expect(errorsOf(code({ aside: { ...text('x', 60), line: 8 } }))).toContain('no line 8'); expect(errorsOf(code({ aside: { ...text('W'.repeat(30), 60), line: 2 } }))).toContain('beside its line'); });
  it('at most five lines, and none too long; the plain check has no prompt to repair', () => { expect(errorsOf(code({ code: 'a\nb\nc\nd\ne\nf' }))).toContain('at most five lines'); expect(errorsOf(code({ code: `${CODE}\n${'x'.repeat(90)}` }))).toContain('too long'); expect(errorsOf(code({ fix: { desk: 1, at: at(180), ok_at: at(200) } }))).toContain('must have a prompt'); });
  it('a name that is too long for its desk is an error', () => { expect(errorsOf(chain({ desks: [name(LONG, 10), name('b', 60)] }))).toContain('on the desk'); expect(errorsOf(chief({ chief: name(LONG, 10) }))).toContain('on the desk'); });
  it('two front pages at midnight', () => { expect(errorsOf(press({ pages: [{ title: ['A'], ...name('one', 90) }] }))).not.toBe(''); });
});
