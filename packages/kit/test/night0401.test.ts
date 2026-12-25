// Night run, lesson 4.1: an expert on the phone, hands that are tools, a reply in two parts, a line that bends into a ring, a chat that waits. And the pictures beside the loop code.
import { describe, expect, it } from 'vitest';
import { isSearchPic, isToolPic } from '../src/custom/codeModel';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { HELP, RING, SHOES, bubbleBoxes, countAt, pressureAt, ringPoint, walkAt, type HelpLineProps, type LoopRingProps, type ShoeWaitProps } from '../src/custom/toolModel';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_ONLY, WHITE_READY } from '../src/theme/palette';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-04-01-x', title: 'X', look: look as never, chapters: [{ no: '04', title: 'Tools and MCP' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 1500, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`, name = (n: string, f: number) => ({ name: n, at: at(f) }), text = (t: string, f: number) => ({ text: t, at: at(f) });
const make = (custom: string, base: Record<string, any>) => (x: Record<string, any> = {}, e?: any) => ({ custom, ...(e ? { expect: e } : {}), props: { ...base, ...x } });
const NAMES = ['HelpLine', 'ToolBelt', 'ReplySplit', 'LoopRing', 'ShoeWait'];

it('all five are registered, with activity windows, for the course looks only', () => { for (const n of NAMES) { expect(CUSTOM_COMPONENTS[n]).toBeTruthy(); expect(CUSTOM_TIMELINES[n]).toBeTruthy(); expect(COURSE_ONLY.has(n)).toBe(true); expect(WHITE_READY.has(n)).toBe(true); } });

const help = make('HelpLine', {
  expert: name('Expert', 0), hands: name('You', 0), place: name('Your cellar', 0),
  cards: [{ from: 'hands', ...text('0.5', 60) }, { from: 'expert', ...text('Open the valve.', 100) }, { from: 'hands', ...text('1.5', 230) }],
  walks: [{ at: at(10), back_at: at(50) }, { at: at(120), back_at: at(220) }], valve: [{ at: at(150), to: 'open' }], warm_at: at(260),
});
describe('HelpLine', () => {
  it('the gauge rises only after the valve was opened, and stays when it is shut', () => {
    const p = propsOf<HelpLineProps>(help({}, { end: 1.5 })); expect(pressureAt(p, 149)).toBe(0.5); expect(pressureAt(p, 150 + HELP.riseAfter + HELP.rise)).toBeCloseTo(1.5);
    const half = { ...p, valve: [...p.valve, { at: 150 + HELP.riseAfter + HELP.rise / 2, to: 'shut' as const }] }; expect(pressureAt(half, 900)).toBeCloseTo(1);
  });
  it('a spoken number must be what the gauge shows on that word', () => { expect(errorsOf(help())).toBe(''); expect(errorsOf(help({ cards: [{ from: 'hands', ...text('1.5', 60) }] }))).toContain('while the gauge shows 0.5'); expect(errorsOf(help({}, { end: 2 }))).toContain('ends at 1.5'); });
  it('nobody turns the valve from the phone, nobody turns back before arriving, no heat without pressure', () => {
    expect(errorsOf(help({ walks: [{ at: at(10), back_at: at(50) }] }))).toContain('nobody stands at the valve'); expect(errorsOf(help({ walks: [{ at: at(120), back_at: at(130) }] }))).toContain('before it arrives'); expect(errorsOf(help({ warm_at: at(152) }))).toContain('without pressure');
    const p = propsOf<HelpLineProps>(help()); expect(walkAt(p, 0)).toBe(0); expect(walkAt(p, 40)).toBe(1); expect(walkAt(p, 90)).toBe(0);
  });
  it('the result that travels back is what the database said', () => {
    const db = { turn: { expert_at: at(0), place_at: at(0) }, warm_at: undefined, valve: [], walks: [{ at: at(100), back_at: at(140) }], found: { ask: 'order 17', text: 'shipped today', at: at(130) } }, back = (t: string) => ({ ...db, cards: [{ from: 'expert', head: 'tool_use', code: true, ...text('find_order(17)', 20) }, { from: 'hands', head: 'tool_result', ...text(t, 150) }] });
    expect(errorsOf(help(back('shipped today')))).toBe(''); expect(errorsOf(help(back('no idea')))).toContain('not what the database said'); expect(errorsOf(help({ ...back('shipped today'), walks: [] }))).toContain('nobody stands at the database');
  });
  it('course looks only; a card that is too long', () => { expect(errorsOf(help(), 'crisp')).toContain('course looks only'); expect(errorsOf(help({ cards: [{ from: 'expert', ...text('WWWWWWWWWWWWWWWWWW', 20) }] }))).toContain('too long'); });
});

const rows = [{ label: 'name', code: true, ...text('find_order', 100) }, { label: 'description', ...text('Finds one order by its number.', 120) }, { label: 'input_schema', code: true, ...text('order_id: integer', 140) }];
const belt = make('ToolBelt', { claude: name('Claude', 0), app: name('Your app', 5), board: { at: at(20), name: 'tools', name_at: at(70) }, tools: [{ ...name('find_order', 30), sign: 'find' }, { ...name('send_email', 40), sign: 'mail' }, { ...name('track_parcel', 50), sign: 'truck' }], open: { tool: 1, at: at(90), rows } });
it('ToolBelt: the open card is the tool on the board', () => { expect(errorsOf(belt())).toBe(''); expect(errorsOf(belt({ open: { tool: 2, at: at(90), rows } }))).toContain('the tool is "send_email"'); expect(errorsOf(belt({ open: { tool: 1, at: at(10), rows } }))).toContain('comes before'); });

const split = make('ReplySplit', { claude: name('Claude', 0), code: name("The shop's code", 0), user: name('Nora', 0), tool: name('Database', 0), chat: 'Shoe shop', text: { head: 'text', ...text('Let me check your order.', 20) }, ask: { head: 'tool_use', ...text('find_order(17)', 40) }, take_at: at(80), show_at: at(120), hang_at: at(170), fall_at: at(180), nobody_at: at(220) });
it('ReplySplit: the text reaches the code before the user sees it, the request falls after the code hung up', () => { expect(errorsOf(split())).toBe(''); expect(errorsOf(split({ show_at: at(90) }))).toContain('34 frames'); expect(errorsOf(split({ fall_at: at(150) }))).toContain('comes before'); });

const ends = { claude: name('Claude', 0), code: name('Your code', 0) }, ring = make('LoopRing', { ...ends, rounds: [text('customer', 40), text('order', 90), text('delivery', 140)], open_at: at(220) });
const limit = { n: 10, code: 'for turn in range(10):', at: at(0), run_at: at(20), stop_at: at(120), bill: 'Bill', endless_at: at(180) }, limited = make('LoopRing', { ...ends, spin: { at: at(0) }, limit });
describe('LoopRing', () => {
  it('a closed ring is a line there and back, an open one is a ring', () => { const g = RING.wide; expect(ringPoint(g, 0.25, 0).y).toBe(RING.cy); expect(ringPoint(g, 0.25, 1).y).toBeCloseTo(RING.cy - RING.ry); expect(ringPoint(g, 0, 1).x).toBeCloseTo(g.cx - g.rx); expect(ringPoint(g, 0.5, 1).x).toBeCloseTo(g.cx + g.rx); });
  it('rounds in order, time enough for each, and a wrong line must bend', () => { expect(errorsOf(ring())).toBe(''); expect(errorsOf(ring({ rounds: [text('customer', 40), text('order', 50)] }))).toContain('10 frames after'); expect(errorsOf(ring({ open_at: at(100) }))).toContain('comes before'); expect(errorsOf(ring({ wrong_at: at(200) }))).toBe(''); expect(errorsOf(ring({ wrong_at: at(200), open_at: undefined }))).toContain('must bend'); });
  it('the counter counts to the number in the code and stops; without an end it goes on', () => {
    expect(errorsOf(limited({}, { stops_at: 10 }))).toBe(''); const L = propsOf<LoopRingProps>(limited()).limit!; expect(countAt(L, 0)).toBe(1); expect(countAt(L, 119)).toBe(10); expect(countAt(L, 170)).toBe(10); expect(countAt(L, 230)).toBe(20);
    expect(errorsOf(limited({ limit: { ...limit, n: 8 } }))).toContain('the code says 10 rounds'); expect(errorsOf(limited({}, { stops_at: 5 }))).toContain('it is 10');
  });
  it('the box runs before its wall becomes glass', () => { const runner = { name: 'SDK: tool runner', at: at(20), run_at: at(60), glass_at: at(120) }; expect(errorsOf(make('LoopRing', { ...ends, runner })())).toBe(''); expect(errorsOf(make('LoopRing', { ...ends, runner: { ...runner, glass_at: at(40) } })())).toContain('comes before'); });
});

const said = [{ from: 'user', lines: ['Where are my shoes?'], at: at(20) }, { from: 'claude', lines: ['Let me check', 'your order.'], at: at(50) }], asked = { text: 'Please look it up.', at: at(200), none: 'nobody answered', none_at: at(240) }, loop = { at: at(60), until: at(120), turns: 2 };
const shoes = make('ShoeWait', { person: name('Nora', 0), chat: { title: 'Shoe shop', at: at(10) }, claude: { at: at(40) }, messages: said });
describe('ShoeWait', () => {
  it('either nobody answers or the loop runs', () => { expect(errorsOf(shoes({ asked }, { turns: 0 }))).toBe(''); expect(errorsOf(shoes({ loop }, { turns: 2 }))).toBe(''); expect(errorsOf(shoes({ asked, loop }))).toContain('one of them'); expect(errorsOf(shoes({ truck: { at: at(130) } }))).toContain('without a round to the database'); expect(errorsOf(shoes({ loop }, { turns: 1 }))).toContain('it is 2'); });
  it('the messages stay in the chat and do not overlap', () => { const b = bubbleBoxes(propsOf<ShoeWaitProps>(shoes())); expect(b[1].y).toBeGreaterThan(b[0].y + b[0].h); expect(b[0].x + b[0].w).toBeLessThan(SHOES.chat.x + SHOES.chat.w); expect(errorsOf(shoes({ messages: [{ from: 'user', lines: ['WWWWWWWWWWWWWWWWWW'], at: at(20) }] }))).toContain('too wide'); });
});

it('CodePanel: the pictures of the loop and of an error', () => { for (const q of ['ringask', 'ringstop', 'ringrun', 'ringback', 'ringagain', 'keepreply', 'manytools', 'idtoid', 'toolfail', 'toolhint', 'errorflag', 'otherway']) { expect(isToolPic(q)).toBe(true); expect(isSearchPic(q)).toBe(false); expect(errorsOf({ custom: 'CodePanel', props: { code: 'x = 1', pics: [{ at: at(0), place: q, text: 'one message' }] } })).toBe(''); } });
