// Night run, lesson 1.4: VehicleStreet, VehicleFleet, PriceBars, ThreeCorners, RuleGate, TwoStarts, ModelTest. Prices, counts and places are computed, stories in the wrong order stop, everything fits.
import { describe, expect, it } from 'vitest';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import {
  CORNERS, FLEET, GATE, PRICE, STARTS, STREET, TEST, TRI, VEHICLES, barOf, dayCents, factorOf, fleetX, gistLines, gridOf, hookAt, isWrong, pileLeft, pinY, rightOf, ridesOf, stepTop, stepX, usd,
  type PriceProps, type StreetProps, type TestProps,
} from '../src/custom/vehicleModel';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_ONLY } from '../src/theme/palette';
import { interWidth } from '../src/theme/textWidth';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-01-04-x', title: 'X', look: look as never, chapters: [{ no: '01', title: 'Models and cost' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 900, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`;
const NAMES = ['VehicleStreet', 'VehicleFleet', 'PriceBars', 'ThreeCorners', 'RuleGate', 'TwoStarts', 'ModelTest'];

it('all seven are registered, with activity windows, for the course looks only', () => { for (const n of NAMES) { expect(CUSTOM_COMPONENTS[n]).toBeTruthy(); expect(CUSTOM_TIMELINES[n]).toBeTruthy(); expect(COURSE_ONLY.has(n)).toBe(true); } });

const doors = [{ name: 'Billing', icon: 'bill', at: at(10) }, { name: 'Shipping', icon: 'box', at: at(20) }, { name: 'Returns', icon: 'back', at: at(30) }];
const street = (x: Record<string, any> = {}, e?: any) => ({ custom: 'VehicleStreet', ...(e ? { expect: e } : {}), props: { pile_at: at(5), doors, crane_at: at(40), trips: [{ by: 'crane', door: 1, at: at(80), land: at(160) }, { by: 'bicycle', door: 3, at: at(260), land: at(290) }], ...x } });
describe('VehicleStreet', () => {
  it('the hook takes the letter from the pile to its door', () => {
    const p = propsOf<StreetProps>(street());
    expect(hookAt(p, 0)).toMatchObject({ x: STREET.pile, trip: -1 });
    expect(hookAt(p, 100).trip).toBe(0);
    expect(hookAt(p, 160).x).toBeCloseTo(STREET.doors[0], 3);
    expect(hookAt(p, 170).trip).toBe(-1);
    for (let f = 1; f < 300; f++) expect(Math.abs(hookAt(p, f).x - hookAt(p, f - 1).x)).toBeLessThan(60);
  });
  it('the beam lands on the roof, the bicycles empty the pile', () => {
    const p = propsOf<StreetProps>(street({ trips: [], beam: { at: at(100), land: at(200) }, stream: { at: at(300), every: 15, count: 6 } }));
    expect(hookAt(p, 150).beam).toBe(true);
    expect(hookAt(p, 200)).toMatchObject({ x: STREET.doors[1], h: STREET.door.h + 74, beam: false });
    expect(ridesOf(p).length).toBe(6);
    expect([299, 300, 330, 400].map((f) => pileLeft(p, f))).toEqual([5, 4, 2, 0]);
  });
  it('the same pile starts again for the bicycle', () => {
    const p = propsOf<StreetProps>(street({ away: { at: at(220), back: at(400) }, hang: { at: at(500) } }));
    expect([70, 120, 230, 270, 410, 490].map((f) => pileLeft(p, f))).toEqual([5, 4, 5, 4, 5, 4]);
  });
  it('everything stays in the frame', () => { expect(STREET.mast + STREET.reach).toBeLessThanOrEqual(1824); expect(STREET.doors[2] + STREET.door.w / 2).toBeLessThanOrEqual(1824); expect(STREET.card.y + STREET.card.h).toBeLessThan(900); expect(96 + 2 * STREET.card.w + STREET.card.gap).toBe(1824); });
  it('stops wrong stories', () => {
    expect(errorsOf(street({ trips: [{ by: 'crane', door: 1, at: at(41), land: at(160) }] }))).toContain('before everything is there');
    expect(errorsOf(street({ trips: [{ by: 'crane', door: 1, at: at(80), land: at(100) }] }))).toContain('too short');
    expect(errorsOf(street({ trips: [{ by: 'crane', door: 1, at: at(80), land: at(160) }, { by: 'crane', door: 2, at: at(170), land: at(260) }] }))).toContain('before the hook is back');
    const card = (title: string, cost: number) => ({ title, at: at(100), right: at(110), time: { value: 1, at: at(120) }, cost: { value: cost, at: at(130) } });
    expect(errorsOf(street({ cards: [card('a', 1), card('b', 0.1)] }, { cheaper: 2 }))).toBe('');
    expect(errorsOf(street({ cards: [card('a', 1), card('b', 0.1)] }, { cheaper: 1 }))).toContain('expect cheaper');
    expect(errorsOf(street({ cards: [card('the most powerful model of', 1)] }))).toContain('does not fit');
    expect(errorsOf(street(), 'crisp')).toContain('course looks only');
  });
});

const item = (kind: string, n: number, x: Record<string, any> = {}) => ({ kind, load: 'a load', load_at: at(n), name: kind, at: at(n + 20), model: 'Haiku 5.5', model_at: at(n + 300), gist: 'simple jobs, in huge numbers', gist_at: at(n + 320), ...x });
const fleet = (items: any[]) => ({ custom: 'VehicleFleet', props: { items } });
describe('VehicleFleet', () => {
  it('four columns fill the width without touching', () => { expect(fleetX(0) - FLEET.plate.w / 2).toBeGreaterThanOrEqual(96); expect(fleetX(3) + FLEET.plate.w / 2).toBeLessThanOrEqual(1824); expect(FLEET.step).toBeGreaterThan(FLEET.plate.w); });
  it('the short line breaks evenly', () => {
    const l = gistLines('simple jobs, in huge numbers'); expect(l).toEqual(['simple jobs, in', 'huge numbers']);
    for (const t of ['fast, and still very capable', 'long and difficult work', 'the hardest problems']) for (const x of gistLines(t)) expect(interWidth(x, FLEET.gist.size, 600)).toBeLessThanOrEqual(FLEET.plate.w);
  });
  it('stops wrong orders and long names', () => {
    expect(errorsOf(fleet(VEHICLES.map((v, i) => item(v, i * 40))))).toBe('');
    expect(errorsOf(fleet([item('bicycle', 0, { load_at: at(50) }), item('van', 40)]))).toContain('before its load');
    expect(errorsOf(fleet([item('bicycle', 0, { model_at: at(30) }), item('van', 40)]))).toContain('before the bicycle is there');
    expect(errorsOf(fleet([item('bicycle', 0, { model: 'A very long name 5.5' }), item('van', 40)]))).toContain('does not fit');
    expect(errorsOf(fleet([item('bicycle', 0, { model_at: undefined }), item('van', 40)]))).toContain('belong together');
  });
});

const ROWS = [['bicycle', 'Haiku 5.5', 10], ['van', 'Sonnet 5.6', 200], ['truck', 'Opus 5.6', 400], ['crane', 'Fable 5.2', 800]].map(([kind, name, input], i) => ({ kind, name, input, output: (input as number) * 5, at: at(20 + i * 30) }));
const price = (x: Record<string, any> = {}, e?: any) => ({ custom: 'PriceBars', ...(e ? { expect: e } : {}), props: { rows: ROWS, date: { text: 'December 2026', at: at(5) }, output_at: at(150), factor: { at: at(220) }, day: { one_at: at(300), many_at: at(350), until: at(450), questions: 1000000, tokens: 1000, label: 'example' }, ...x } });
describe('PriceBars', () => {
  it('bars at true scale, factor and a day of questions are calculated', () => {
    const p = propsOf<PriceProps>(price({}, { factor: 80, out_times: 5, day: [100, 2000, 4000, 8000] }));
    expect(factorOf(p)).toBe(80);
    expect(barOf(p, 800)).toBe(PRICE.bar.w);
    expect(barOf(p, 10) * 80).toBeCloseTo(PRICE.bar.w, 6);
    expect(dayCents(p, p.rows[3], 1)).toBeCloseTo(0.8, 6);
    expect([10, 50, 200, 4000, 800000].map(usd)).toEqual(['$0.10', '$0.50', '$2', '$40', '$8,000']);
  });
  it('stops wrong numbers and orders', () => {
    expect(errorsOf(price({}, { factor: 40 }))).toContain('expect factor: 40, it is 80');
    expect(errorsOf(price({}, { out_times: 4 }))).toContain('expect out_times');
    expect(errorsOf(price({}, { day: [100, 1] }))).toContain('expect day: row 2');
    expect(errorsOf(price({ rows: [...ROWS].reverse() }))).toContain('from the cheapest');
    expect(errorsOf(price({ output_at: at(50) }))).toContain('first the prices');
    expect(errorsOf(price({ day: { one_at: at(300), many_at: at(350), until: at(450), questions: 10, tokens: 5000, label: 'x' } }))).toContain('a cent or more');
  });
  it('rows end above the band', () => expect(PRICE.y + 3 * PRICE.step + 100).toBeLessThan(900));
});

const corner = (name: string, n: number, q = 'how hard?') => ({ name, q, at: at(n), q_at: at(n + 10) });
const corners = (x: Record<string, any> = {}) => ({ custom: 'ThreeCorners', props: { ask_at: at(20), quality: corner('Quality', 60), speed: corner('Speed', 100), cost: corner('Cost', 140), decide_at: at(200), jobs: [{ text: 'live chat', corner: 'speed', at: at(280), land: at(300) }], ...x } });
describe('ThreeCorners', () => {
  it('cards and examples do not cover each other', () => {
    expect(TRI.speed.x + TRI.card.w / 2).toBeLessThan(TRI.cost.x - TRI.card.w / 2);
    for (const id of CORNERS) { const s = TRI.seat[id]; expect(s.x - TRI.job.w / 2).toBeGreaterThanOrEqual(96); expect(s.x + TRI.job.w / 2).toBeLessThanOrEqual(1824); }
    expect(TRI.seat.quality.x - TRI.job.w / 2).toBeGreaterThan(TRI.quality.x + TRI.card.w / 2);
    expect(TRI.seat.speed.y + TRI.job.h / 2).toBeLessThan(TRI.speed.y - TRI.card.h / 2);
  });
  it('stops wrong orders', () => {
    expect(errorsOf(corners())).toBe('');
    expect(errorsOf(corners({ quality: corner('Quality', 25) }))).toContain('comes too early');
    expect(errorsOf(corners({ quality: corner('Quality', 60, 'a question that is much too long for a card') }))).toContain('does not fit');
    expect(errorsOf(corners({ jobs: [{ text: 'a', corner: 'speed', at: at(280), land: at(300) }, { text: 'b', corner: 'speed', at: at(330), land: at(350) }] }))).toContain('two jobs at');
  });
});

const gate = (x: Record<string, any> = {}) => ({ custom: 'RuleGate', props: { gate_at: at(20), sign: 'hard rules', sign_at: at(30), rule: 'no data stored', rule_at: at(90), names: ['model A', 'model B', 'model C'], arrive_at: at(60), stops: [at(140), at(160)], pass_at: at(220), later: { text: 'compare later', at: at(260) }, ...x } });
describe('RuleGate', () => {
  it('two vans wait before the gate, inside the frame', () => { const half = 196 * GATE.s; expect(GATE.wait[1] - half).toBeGreaterThan(90); expect(GATE.wait[1] + half).toBeLessThan(GATE.wait[0] - half + 8); expect(GATE.wait[0] + half).toBeLessThan(GATE.post - GATE.arm); expect(GATE.end + half).toBeLessThan(1824); });
  it('stops wrong orders', () => { expect(errorsOf(gate())).toBe(''); expect(errorsOf(gate({ pass_at: at(165) }))).toContain('first the gate'); expect(errorsOf(gate({ names: ['WWWWWWWWWWWW', 'b', 'c'] }))).toContain('does not fit on a wagon'); });
});

const starts = (x: Record<string, any> = {}) => ({ custom: 'TwoStarts', props: { paths: [{ when: 'simple?', when_at: at(20), then: 'start small', then_at: at(40), until: at(200) }], moves: [{ to: 1, at: at(60) }, { to: 2, at: at(120) }, { to: 4, at: at(260), fresh: true }, { to: 3, at: at(320) }], dial: { at: at(380), from: 'high', to: 'low', turn_at: at(420) }, ...x } });
describe('TwoStarts', () => {
  it('four steps fill the width; every marker stays under the module label', () => { expect(stepX(3) + STARTS.w / 2).toBeLessThanOrEqual(1824); for (let i = 0; i < 4; i++) { expect(pinY(i) - 110).toBeGreaterThan(120); if (i) expect(stepTop(i)).toBeLessThan(stepTop(i - 1)); } });
  it('stops jumps and overlaps', () => {
    expect(errorsOf(starts())).toBe('');
    expect(errorsOf(starts({ moves: [{ to: 1, at: at(60) }, { to: 3, at: at(120) }] }))).toContain('one step at a time');
    expect(errorsOf(starts({ moves: [{ to: 1, at: at(60) }, { to: 2, at: at(70) }] }))).toContain('before its last move has ended');
    expect(errorsOf(starts({ dial: { at: at(100), from: 'high', to: 'low', turn_at: at(120) } }))).toContain('the dial comes before');
  });
});

const side = (name: string, wrong: number[], cost: number) => ({ name, kind: 'bicycle', at: at(100), run_at: at(120), over: 40, wrong, time: cost, cost });
const mt = (x: Record<string, any> = {}, e?: any) => ({ custom: 'ModelTest', ...(e ? { expect: e } : {}), props: { sides: [side('big model', [1, 0, 0, 1, 0], 1), side('small model', [0, 1, 0, 0, 1], 0.1)], count_at: at(170), meters: { time_at: at(200), cost_at: at(230) }, winner: { side: 2, at: at(280), text: 'cheaper' }, ...x } });
describe('ModelTest', () => {
  it('right answers are counted from the sheets', () => {
    const p = propsOf<TestProps>(mt({}, { right: [98, 98] }));
    for (const s of p.sides) { let n = 0; for (let r = 0; r < TEST.rows; r++) for (let c = 0; c < TEST.cols; c++) if (!isWrong(s, r, c)) n++; expect(n).toBe(rightOf(s)); }
    const g = gridOf(p); expect(g.x + TEST.cols * g.cell).toBeLessThanOrEqual(TEST.panel.w - 36);
    const r = gridOf({ ...p, rows: ['a', 'b', 'c', 'd', 'e'] }); expect(r.x + TEST.cols * r.cell).toBeLessThanOrEqual(TEST.panel.w - 24);
  });
  it('stops a wrong winner, a wrong count and a flag that is not true', () => {
    expect(errorsOf(mt({}, { right: [99, 98] }))).toContain('expect right');
    expect(errorsOf(mt({ winner: { side: 1, at: at(280), text: 'x' } }))).toContain('as good and cheaper');
    expect(errorsOf(mt({ count_at: at(130) }))).toContain('the count comes before');
    expect(errorsOf(mt({ flag: { row: 1, at: at(250), text: 'worse' } }))).toContain('did not get worse');
    expect(errorsOf(mt({ rows: ['a', 'b'] }))).toContain('give 5 names');
  });
});
