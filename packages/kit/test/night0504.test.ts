// Night run, lesson 5.4: a pile of code beside a small loop, an empty van and a camper, their real names, the camper cut open, the pile that turns into the camper, the code of one agent, three rides, the ocean.
import { describe, expect, it } from 'vitest';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { PILE, ROAD, STREET, VAN, leftAt, linesAt, partX, pileLinesAt, pileY, readOptions, vanWidth, withComma, type LoopPileProps, type PileToCamperProps } from '../src/custom/vanModel';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_ONLY, WHITE_READY } from '../src/theme/palette';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-05-04-x', title: 'X', look: look as never, chapters: [{ no: '05', title: 'Agents and workflows' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 1500, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`, text = (t: string, f: number) => ({ text: t, at: at(f) }), name = (n: string, f: number, then?: [string, number]) => ({ name: n, at: at(f), ...(then ? { then: { name: then[0], at: at(then[1]) } } : {}) });
const make = (custom: string, base: Record<string, any>) => (x: Record<string, any> = {}, e?: any) => ({ custom, ...(e ? { expect: e } : {}), props: { ...base, ...x } });
const LONG = 'W'.repeat(14); // short enough for the schema, too wide for its place

const BLOCKS = [{ icon: 'loop', name: 'loop', lines: 40, at: at(60) }, { icon: 'files', name: 'read files', lines: 1300, at: at(200) }, { icon: 'own', name: 'how we fix bugs', lines: 300, at: at(260) }];
const pile = make('LoopPile', { dev: { at: at(0) }, agent: { at: at(20) }, bug: { at: at(40), ok_at: at(90) }, unit: 'lines of code', blocks: BLOCKS, boss: { at: at(110), text: 'Next week?', text_at: at(130), until: at(170) }, days: [text('day 1', 5), text('week 2', 180)], again: { at: at(300), ok_at: at(340) }, wonder_at: at(380) });
const PARTS = ['bed', 'tank', 'stove', 'lamp', 'lock'].map((kind, i) => ({ kind, at: at(150 + 40 * i) }));
const summer = make('VanSummer', { you: { at: at(0), wish_at: at(20) }, van: { at: at(40), ok_at: at(80) }, sleep_at: at(110), parts: PARTS, fun_at: at(350), autumn: { at: at(360), until: at(420) }, lost_at: at(440), next: { at: at(470), in_at: at(490), checks: [520, 540, 560].map(at) }, food_at: at(590), road: { sign: 'OCEAN', at: at(650) }, go_at: at(690), morning_at: at(700) });
const names = make('VanNames', { van: name('empty van', 0, ['Claude API + your own loop', 60]), camper: name('camper', 0, ['Claude Agent SDK', 200]), screws_at: at(120), engine: text('the engine of Claude Code', 260), library: { at: at(320), langs: [text('Python', 340), text('TypeScript', 370)] } });
const TOOLS = [{ ...text('files', 40), tool: 'files' }, { ...text('commands', 70), tool: 'run' }, { ...text('web', 100), tool: 'web' }];
const inside = make('CamperInside', { at: at(0), open_at: at(10), tools: TOOLS, loop: text('loop', 130), permissions: text('permissions', 160), hooks: text('hooks', 190), subagents: text('subagents', 220), sessions: { ...text('sessions', 250), next_at: at(280) }, you: text('you', 320), bring: [text('the job', 340), text('your tools', 360), text('the rules', 380)] });
const SOLVED = [{ icon: 'loop', name: 'loop', lines: 40 }, { icon: 'files', name: 'read files', lines: 1300, part: 'tank', see_at: at(40), link_at: at(120) }, { icon: 'ask', name: 'permissions', lines: 1500, part: 'lock', see_at: at(60), link_at: at(150) }, { icon: 'own', name: 'how we fix bugs', lines: 300 }];
const solve = make('PileToCamper', { at: at(0), unit: 'lines of code', blocks: SOLVED, useful_at: at(190), same: text('still fixed like on day 1', 230), camper: name('Claude Agent SDK', 280), go: { at: at(320), until: at(410) }, stay: { at: at(430), grow_at: at(460), lines: ['how we fix', 'bugs here'] } });
const CODE = 'options = ClaudeAgentOptions(\n    tools=["Read", "Grep", "Edit"],\n    allowed_tools=["Read", "Grep", "Edit"],\n    permission_mode="dontAsk",\n    max_turns=30,\n    max_budget_usd=2,\n)\nasync for message in query(prompt="Fix it.", options=options):\n    print(message)';
const code = make('CamperCode', { code: CODE, split: 8, code_at: at(0), job: text('a job', 40), opts: text('options', 70), options_at: at(110), tools: [{ name: 'read', tool: 'read', code: 'Read', at: at(130) }, { name: 'search', tool: 'search', code: 'Grep', at: at(140) }, { name: 'edit', tool: 'edit', code: 'Edit', at: at(150) }], away: { name: 'command', tool: 'run', at: at(180) }, allowed: text('allowed: no need to ask', 220), ask: { at: at(260), text: 'run a command', no_at: at(310) }, dark: { at: at(340) }, fences: [text('30 rounds', 400), text('about $2', 430)], call: { at: at(480) }, ends: { done: 'finished', done_at: at(540), stop: 'stopped', stop_at: at(570) }, note: text('plus try / except', 610), focus: [{ at: at(20), lines: [8] }, { at: at(120), lines: [2] }] });
const ride = (kind: string, sign: string, f: number, n: string, nf: number, ask: string[], af: number, pf: number) => ({ kind, sign, at: at(f), name: n, name_at: at(nf), ask: { lines: ask, at: at(af) }, pick_at: at(pf) });
const RIDES = [ride('van', 'you build', 0, 'Claude API', 10, ['full control?'], 300, 330), ride('camper', 'you drive', 5, 'Agent SDK', 20, ['a finished agent?'], 360, 390), ride('bus', 'they drive', 60, 'Managed Agents', 120, ['rather not run it?'], 420, 450)];
const rides = make('ThreeRides', { rides: RIDES, relax_at: at(90), runs: [text('the loop', 160), text('the workspace', 180)], api: text('over the API', 210), ask_at: at(250), home: text('your computer', 500), safe: text('sandbox', 560) });
const sea = make('CamperSea', { at: at(0), count: { n: 40, text: 'bugs a week', at: at(30), until: at(90) }, you: { at: at(100) }, ok_at: at(170) });
const ALL = { LoopPile: pile, VanSummer: summer, VanNames: names, CamperInside: inside, PileToCamper: solve, CamperCode: code, ThreeRides: rides, CamperSea: sea };

describe.each(Object.entries(ALL))('%s', (n, spec) => {
  it('is registered for the course looks, with activity windows', () => { expect(CUSTOM_COMPONENTS[n]).toBeTruthy(); expect(CUSTOM_TIMELINES[n]).toBeTruthy(); expect(COURSE_ONLY.has(n)).toBe(true); expect(WHITE_READY.has(n)).toBe(true); });
  it('builds, and its windows are real frames', () => { expect(errorsOf(spec())).toBe(''); const w = CUSTOM_TIMELINES[n](propsOf(spec()), 1500); expect(w.length).toBeGreaterThan(3); for (const x of w) { expect(Number.isFinite(x.from)).toBe(true); expect(x.to).toBeGreaterThanOrEqual(x.from); } });
  it('course looks only', () => { expect(errorsOf(spec(), 'crisp')).toContain('course looks only'); });
});

describe('the pile of code', () => {
  it('starts small, and the counter is the sum of what has landed', () => { expect(errorsOf(pile({}, { start: 40, lines: 1640 }))).toBe(''); expect(errorsOf(pile({}, { lines: 6000 }))).toContain('it is 1640'); expect(errorsOf(pile({}, { start: 50 }))).toContain('it is 40'); const b = propsOf<LoopPileProps>(pile()).blocks; expect([0, 90, 212, 230, 400].map((f) => linesAt(b, f))).toEqual([0, 40, 690, 1340, 1640]); expect([40, 6000, 1234567].map(withComma)).toEqual(['40', '6,000', '1,234,567']); });
  it('the loop is at the bottom; blocks do not overlap; six of them stay under the counter', () => { expect(errorsOf(pile({ blocks: [...BLOCKS].reverse() }))).not.toBe(''); const six = [BLOCKS[0], ...Array(5).fill(BLOCKS[1])] as any; for (let i = 1; i < 6; i++) expect(pileY(six, i - 1) - pileY(six, i)).toBeGreaterThanOrEqual(i === 1 ? (PILE.small + PILE.big) / 2 : PILE.big); expect(pileY(six, 5) - PILE.big / 2).toBeGreaterThan(230); });
  it('order and fit', () => { expect(errorsOf(pile({ wonder_at: at(100) }))).not.toBe(''); expect(errorsOf(pile({ days: [text('W'.repeat(9), 5), text('week 2', 180)] }))).toContain('on the calendar'); });
});
describe('two vans', () => {
  it('five different parts, all inside the van, and both vehicles fit into the street', () => { expect(errorsOf(summer({ parts: [PARTS[0], PARTS[0], ...PARTS.slice(2)] }))).toContain('five different parts'); for (const k of ['bed', 'tank', 'stove', 'lamp', 'lock'] as const) { expect(partX(k)).toBeGreaterThan(0); expect(partX(k)).toBeLessThan(VAN.L); } expect(STREET.van + vanWidth(VAN.L, STREET.s)).toBeLessThan(STREET.camper); expect(STREET.camper + vanWidth(VAN.L, STREET.s)).toBeLessThan(1920); });
  it('the order of the summer', () => { expect(errorsOf(summer({ lost_at: at(300) }))).toContain('VanSummer'); expect(errorsOf(summer({ road: { sign: LONG, at: at(650) } }))).not.toBe(''); });
  it('both get a real name; names fit', () => { expect(errorsOf(names({ van: name('empty van', 0) }))).toContain('needs its real name'); expect(errorsOf(names({ library: { at: at(320), langs: [text(LONG, 340), text('TypeScript', 370)] } }))).toContain('on the book'); });
  it('what is in the camper lights up in order', () => { expect(errorsOf(inside({ hooks: text('hooks', 140) }))).toContain('CamperInside'); expect(errorsOf(inside({ permissions: text(LONG, 160) }))).toContain('in the camper'); expect(errorsOf(inside({ tools: TOOLS.slice(1) }))).not.toBe(''); });
});
describe('the pile turns into the camper', () => {
  it('runs down from all lines to your own ones, from the top', () => { expect(errorsOf(solve({}, { lines: 3140, left: 300 }))).toBe(''); expect(errorsOf(solve({}, { left: 0 }))).toContain('it is 300'); const p = propsOf<PileToCamperProps>(solve()); expect([0, 320, 350, 380, 410, 900].map((f) => pileLinesAt(p, f))).toEqual([3140, 3140, 1640, 340, 300, 300]); expect([0, 1, 2, 3].map((i) => leftAt(p, i, 365))).toEqual([1, 0.5, 0, 1]); });
  it('one block is your own, and no two blocks are the same part', () => { expect(errorsOf(solve({ blocks: SOLVED.slice(0, 3) }))).toContain('exactly one block'); expect(errorsOf(solve({ blocks: SOLVED.map((b) => (b.part ? { ...b, part: 'tank' } : b)) }))).toContain('the same part'); });
  it('nothing overlaps: a standing block ends where the next one starts', () => { const p = propsOf<PileToCamperProps>(solve()); expect(pileY(p.blocks, 3, (j) => leftAt(p, j, 900))).toBe(ROAD - 6 - PILE.big / 2); });
});
describe('the code of one agent', () => {
  it('reads tools, permissions and limits out of the code', () => { expect(readOptions(CODE.split('\n'))).toEqual({ tools: ['Read', 'Grep', 'Edit'], allowed: ['Read', 'Grep', 'Edit'], turns: 30, dollars: 2 }); });
  it('picture and code say the same', () => { expect(errorsOf(code({ code: CODE.replace('    tools=["Read", "Grep", "Edit"]', '    tools=["Read"]') }))).toContain('the code has Read'); expect(errorsOf(code({ code: CODE.replace('allowed_tools=["Read", "Grep", "Edit"]', 'allowed_tools=["Read", "Grep"]') }))).toContain('is not in allowed_tools'); expect(errorsOf(code({ code: CODE.replace('dontAsk', 'default') }))).toContain('nothing is refused'); expect(errorsOf(code({ code: CODE.replace('=30', '=20') }))).toContain('the fences must say 20'); });
  it('the light moves over lines that exist, and the lines fit', () => { expect(errorsOf(code({ focus: [{ at: at(20), lines: [15] }] }))).toContain('no line 15'); expect(errorsOf(code({ code: `${CODE}\n${'x'.repeat(90)}` }))).toContain('too long'); });
});
describe('three rides and the ocean', () => {
  it('van, camper, bus, each with its question', () => { expect(errorsOf(rides({ rides: [...RIDES].reverse() }))).toContain('van, camper, bus'); expect(errorsOf(rides({ ask_at: at(420) }))).toContain('ThreeRides'); expect(errorsOf(rides({ runs: [text('W'.repeat(12), 160), text('the workspace', 180)] }))).toContain('over the bus'); });
  it('the developer comes after the count, and the card fits', () => { expect(errorsOf(sea({ you: { at: at(20) } }))).toContain('CamperSea'); expect(errorsOf(sea({ count: { n: 40, text: 'W'.repeat(14), at: at(30), until: at(90) } }))).toContain('does not fit on the card'); });
});
