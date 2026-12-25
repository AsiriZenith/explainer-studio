// Night run, lesson 5.3: three hotels without a dog, a note for the store, two desks, a better note, sixty pages, three doors, the code of a helper, a trip for salt, when to send one, the sea.
import { describe, expect, it } from 'vitest';
import { flyAt, mainPages, pagesAt, walkAt, type CleanDeskProps, type ShoppingNoteProps } from '../src/custom/errandModel';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_ONLY, WHITE_READY } from '../src/theme/palette';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-05-03-x', title: 'X', look: look as never, chapters: [{ no: '05', title: 'Agents and workflows' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 1500, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`, name = (n: string, f: number, then?: [string, number]) => ({ name: n, at: at(f), ...(then ? { then: { name: then[0], at: at(then[1]) } } : {}) }), text = (t: string, f: number) => ({ text: t, at: at(f) }), price = (p: string, f: number) => ({ price: p, at: at(f) });
const make = (custom: string, base: Record<string, any>) => (x: Record<string, any> = {}, e?: any) => ({ custom, ...(e ? { expect: e } : {}), props: { ...base, ...x } });
const LONG = 'W'.repeat(12); // short enough for the schema, too wide for its place

const hotels = make('HelperHotels', {
  chat: { name: 'Vacation chat', at: at(0), who: 'Leo', first: { lines: ['4 people,', 'and our dog'], at: at(20), dog_at: at(40), pulses: [at(500)] }, topics: [{ icon: 'sea', at: at(60) }, { icon: 'sun', at: at(70) }, { icon: 'money', at: at(80) }], reply: text("I'll send a helper.", 100) },
  helper: { at: at(120), there_at: at(150) }, pages: { count: 60, at: at(160), until: at(230) }, hotels: [price('$240', 240), price('$310', 250), price('$280', 260)], prices_at: at(290), dog: { at: at(320) }, signs_at: [360, 380, 400].map(at), wonder_at: at(450),
});
const NOTE = { you: name('you', 0), neighbor: name('neighbor', 60), store: name('STORE', 90), empty: { at: at(30) }, note: { name: 'note', word: 'milk', at: at(120), word_at: at(140) }, walk: { go_at: at(180), there_at: at(220), back_at: at(240), home_at: at(290) }, clock: { start: '7:00', to: '7:30', at: at(230), until: at(280), gone_at: at(320) }, good_at: at(330), friend: { at: at(360), fail_at: at(400) }, thought: { text: 'lactose-free!', at: at(430), pulses: [at(600)] }, missing: { at: at(480) }, wonder_at: at(520), fine_at: at(560), only_at: at(620), read_at: at(660) };
const note = make('ShoppingNote', NOTE);
const own = make('OwnDesk', {
  store: 'STORE', you: name('you', 0, ['main agent', 60]), neighbor: name('neighbor', 0, ['subagent', 30]), note: { ...name('note', 0, ['task', 90]), word: 'milk' }, give_at: at(120), desks_at: at(170), empty_at: at(200), chat: { name: 'chat with Leo', at: at(170), blind_at: at(240) }, dog: { at: at(180), blind_at: at(290) },
  sees: { own: text('own instructions', 330), task: { ...text('task', 380), lines: ['3 nice hotels', 'by the sea'] } }, work_at: at(430), report: { at: at(520), home_at: at(560) }, fork: text('a fork is different: it copies the chat', 250),
});
const LINES = [text('3 nice hotels by the sea', 20), { ...text('for 4 people + a dog', 120), added: true }, { ...text('under $200 a night', 170), added: true }];
const better = make('BetterNote', { note: { name: 'task', at: at(0), lines: LINES }, old: ['$240', '$310', '$280'], old_at: at(5), pencil_at: at(90), hotels: [price('$150', 230), price('$180', 240), price('$190', 250)], limit: 200, dog_at: at(280) });
const CLEANP = { main: name('main agent', 0), helper: name('subagent', 70), wishes_at: at(20), mess_at: at(50), pages: { count: 60, at: at(100), until: at(160) }, whatif: { at: at(200), until: at(260), over_at: at(290) }, sweep_at: at(330), report: { at: at(370), home_at: at(400) }, clean_at: at(430) };
const clean = make('CleanDesk', CLEANP);
const door = (kind: string, n: string, f: number, ...tools: string[][]) => ({ ...name(n, f), kind, tools: tools.map(([tool, t]) => ({ tool, name: t })) });
const DOORS = [door('hotel', 'hotels', 100, ['search', 'search'], ['read', 'read']), door('train', 'trains', 130, ['times', 'timetable']), door('weather', 'weather', 160, ['forecast', 'forecast'])];
const errands = make('ThreeErrands', { main: name('main agent', 0), doors: DOORS, go_at: at(40), there_at: at(80), own_at: at(200), tools_at: [240, 250, 260].map(at) });
const CODE = 'finder = AgentDefinition(\n    description="Finds hotels.",\n    tools=["WebSearch", "WebFetch"],\n)\noptions = ClaudeAgentOptions(\n    agents={"hotel-finder": finder},\n)';
const code = make('HelperCode', {
  code: CODE, code_at: at(0), focus: [{ at: at(60), lines: [6] }, { at: at(90), lines: [2] }], helper: { ...name('hotel-finder', 30), name_at: at(60) }, when: text('when?', 90), how: text('how?', 130), tools: [{ ...name('search', 170), tool: 'search' }, { ...name('read', 190), tool: 'read' }], away: { ...name('book', 220), tool: 'book' }, trick: { ...text('Book it now!', 250), until: at(300) }, main: name('main agent', 310), send_at: at(340), note: text('task', 370),
});
const salt = make('SaltTrip', { store: 'STORE', you: name('you', 0, ['main desk', 330]), neighbor: name('neighbor', 0), costs: [{ ...text('read its rules', 30), icon: 'read' }, { ...text('start from zero', 60), icon: 'zero' }, { ...text('pay for its work', 90), icon: 'pay' }], costs_out_at: at(140), coat: { at: at(160), go_at: at(190) }, salt: { at: at(230), fail_at: at(250) }, small_at: at(280), take_at: at(300), ok_at: at(340) });
const when = make('WhenToSend', { steps: { names: ['step 1', 'step 2'], both: 'steps 1 + 2', at: at(0), threads_at: at(20), together_at: at(80), ok_at: at(110), until: at(130) }, page: { name: 'plan.md', at: at(145), pull_at: at(170), tear_at: at(210), until: at(250) }, signs: [{ ...text('a lot to read', 290), icon: 'pages' }, { ...text('stands alone', 330), icon: 'alone' }, { ...text('only the result counts', 370), icon: 'result' }], signs_at: at(265) });
const sea = make('SeaHotel', { name: 'SEA HOTEL', at: at(0), small: text('small', 60), view: text('so-so', 90), dog: { at: at(120), ok_at: at(150) } });
const ALL = { HelperHotels: hotels, ShoppingNote: note, OwnDesk: own, BetterNote: better, CleanDesk: clean, ThreeErrands: errands, HelperCode: code, SaltTrip: salt, WhenToSend: when, SeaHotel: sea };

describe.each(Object.entries(ALL))('%s', (n, spec) => {
  it('is registered for the course looks, with activity windows', () => { expect(CUSTOM_COMPONENTS[n]).toBeTruthy(); expect(CUSTOM_TIMELINES[n]).toBeTruthy(); expect(COURSE_ONLY.has(n)).toBe(true); expect(WHITE_READY.has(n)).toBe(true); });
  it('builds, and its windows are real frames', () => { expect(errorsOf(spec())).toBe(''); const w = CUSTOM_TIMELINES[n](propsOf(spec()), 1500); expect(w.length).toBeGreaterThan(3); for (const x of w) { expect(Number.isFinite(x.from)).toBe(true); expect(x.to).toBeGreaterThanOrEqual(x.from); } });
  it('course looks only', () => { expect(errorsOf(spec(), 'crisp')).toContain('course looks only'); });
});

describe('the hotels', () => {
  it('sixty pages, read before the hotels come', () => { expect(errorsOf(hotels({}, { pages: 60 }))).toBe(''); expect(errorsOf(hotels({}, { pages: 50 }))).toContain('it is 60'); expect(errorsOf(hotels({ pages: { count: 60, at: at(160), until: at(245) } }))).toContain('before the pages are read'); expect([100, 195, 230, 400].map((f) => pagesAt({ count: 60, at: 160, until: 230 }, f))).toEqual([0, 30, 60, 60]); });
  it('a price is a dollar sign and two or three digits', () => { expect(errorsOf(hotels({ hotels: [price('$24000', 240), price('$310', 250), price('$280', 260)] }))).toContain('hotels.0.price'); });
  it('the better note names the dog and a limit that the prices keep', () => {
    expect(errorsOf(better({}, { under: 200 }))).toBe(''); expect(errorsOf(better({}, { under: 300 }))).toContain('it is 200'); expect(errorsOf(better({ hotels: [price('$150', 230), price('$200', 240), price('$190', 250)] }))).toContain('$200 is not under $200');
    expect(errorsOf(better({ note: { name: 'task', at: at(0), lines: [LINES[0], { ...text('for 4 people', 120), added: true }, LINES[2]] } }))).toContain('must name the dog'); expect(errorsOf(better({ limit: 250 }))).toContain('must name the limit $250'); expect(errorsOf(better({ pencil_at: at(140) }))).toContain('before the pencil');
  });
});
describe('the note and the two desks', () => {
  it('the neighbor goes, is inside, and comes back with the milk', () => { const w = propsOf<ShoppingNoteProps>(note()).walk; expect(walkAt(w, 100)).toEqual({ v: 0, moving: false, side: -1, inside: false, has: false }); expect(walkAt(w, 200)).toMatchObject({ moving: true, side: 1 }); expect(walkAt(w, 230)).toMatchObject({ v: 1, inside: true, has: false }); expect(walkAt(w, 265)).toMatchObject({ moving: true, side: -1, has: true }); expect(walkAt(w, 300)).toMatchObject({ v: 0, moving: false, inside: false }); });
  it('counts the minutes; the clock runs only forward', () => { expect(errorsOf(note({}, { minutes: 30 }))).toBe(''); expect(errorsOf(note({}, { minutes: 20 }))).toContain('it is 30'); expect(errorsOf(note({ clock: { ...NOTE.clock, to: '6:30' } }))).toContain('runs back'); });
  it('what is on the note is not missing', () => { expect(errorsOf(note({ thought: { ...NOTE.thought, text: 'milk!' } }))).toContain('nothing is missing'); expect(errorsOf(note({ note: { ...NOTE.note, word: LONG } }))).toContain('on the note'); });
  it('the first task does not name the dog, and both desks get their real names', () => { expect(errorsOf(own({ sees: { own: text('own instructions', 330), task: { ...text('task', 380), lines: ['and a dog'] } } }))).toContain('must be missing'); expect(errorsOf(own({ you: name('you', 0) }))).not.toBe(''); expect(errorsOf(own({ work_at: at(540) }))).not.toBe(''); });
});
describe('sixty pages, three doors', () => {
  it('no page stays on the main desk', () => { const p = propsOf<CleanDeskProps>(clean()); expect([150, 230, 300, 360, 900].map((f) => mainPages(p, f))).toEqual([0, 30, 60, 0, 0]); expect(errorsOf(clean({}, { pages: 60, main: 0 }))).toBe(''); expect(errorsOf(clean({}, { main: 60 }))).toContain('it is 0'); expect(errorsOf(clean({ clean_at: at(405), sweep_at: at(340) }))).toBe(''); expect(errorsOf(clean({ pages: { count: 60, at: at(100), until: at(210) } }))).toContain('before they fall'); });
  it('three different doors, and tools that fit under them', () => { expect(errorsOf(errands({ doors: [DOORS[0], DOORS[0], DOORS[2]] }))).toContain('three different doors'); expect(errorsOf(errands({ doors: [door('hotel', 'hotels', 100, ['search', 'search a lot'], ['read', 'read a lot']), DOORS[1], DOORS[2]] }))).toContain('do not fit under its door'); });
});
describe('the code', () => {
  it('badge and belt are the ones of the code', () => { expect(errorsOf(code({ helper: { ...name('finder', 30), name_at: at(60) } }))).toContain('is not the name in the code'); expect(errorsOf(code({ code: CODE.replace('"WebFetch"', '"BookRoom"') }))).toContain('is in the tools of the helper'); expect(errorsOf(code({ code: CODE.replace(', "WebFetch"', '') }))).toContain('does not have the tools'); });
  it('the light moves in order, over lines that exist', () => { expect(errorsOf(code({ focus: [{ at: at(60), lines: [40] }] }))).toContain('no line 40'); expect(errorsOf(code({ focus: [{ at: at(90), lines: [2] }, { at: at(60), lines: [6] }] }))).toContain('focus 2'); expect(errorsOf(code({ code: `${CODE}\n${'x'.repeat(90)}` }))).toContain('too long'); });
});
describe('when to send one', () => {
  it('three costs, three signs, in order', () => { expect(errorsOf(salt({ costs: [] }))).not.toBe(''); expect(errorsOf(salt({ take_at: at(200) }))).not.toBe(''); expect(errorsOf(when({ signs: [] }))).not.toBe(''); expect(errorsOf(when({ steps: { names: [LONG, 'step 2'], both: 'both', at: at(0), threads_at: at(20), together_at: at(80), ok_at: at(110), until: at(130) } }))).toContain('on the desk'); });
  it('the sea hotel: the dog comes last', () => { expect(errorsOf(sea({ dog: { at: at(70), ok_at: at(80) } }))).not.toBe(''); expect(errorsOf(sea({ view: text(LONG, 90) }))).toContain('beside the window'); });
  it('what flies starts and lands where it should', () => { const a = { x: 0, y: 10 }, b = { x: 100, y: 30 }; expect(flyAt(a, b, 50, 0)).toEqual({ x: 0, y: 10 }); expect(flyAt(a, b, 50, 1).y).toBeCloseTo(30); expect(flyAt(a, b, 50, 0.5)).toEqual({ x: 50, y: -30 }); });
});
