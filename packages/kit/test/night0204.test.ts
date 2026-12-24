// Night run, lesson 2.4: TaxiRide, ContractStory, TwoLimits, and pictures beside the code.
import { describe, expect, it } from 'vitest';
import { CODE, PICS, fitCode, tokenizeLine, type CodePanelProps } from '../src/custom/codeModel';
import { CONTRACT, PLACES, PLACE_W, RIDE, billAt, carAt, drive, meterAt, money, rideAt, rideScale, roundAt, thingAt, worryAt, type ContractStoryProps, type Place, type TaxiRideProps, type TwoLimitsProps } from '../src/custom/taxiModel';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_ONLY, WHITE_READY } from '../src/theme/palette';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-02-04-x', title: 'X', look: look as never, chapters: [{ no: '02', title: 'Messages API' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 1500, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`;
const make = (custom: string, base: Record<string, any>) => (x: Record<string, any> = {}, e?: any) => ({ custom, ...(e ? { expect: e } : {}), props: { ...base, ...x } });

it('all three are registered, with activity windows, for the course looks only', () => { for (const n of ['TaxiRide', 'ContractStory', 'TwoLimits']) { expect(CUSTOM_COMPONENTS[n]).toBeTruthy(); expect(CUSTOM_TIMELINES[n]).toBeTruthy(); expect(COURSE_ONLY.has(n)).toBe(true); expect(WHITE_READY.has(n)).toBe(true); } });

const sign = (text: string, x: Record<string, any> = {}) => ({ place: 'sign', text, ...x });
const signs = [sign('Rent'), sign('Deposit'), sign('Repairs'), sign('Cancellation fee', { sub: '$4,000', is: { is: 'fail', at: at(250) }, ok_at: at(480) })];
const ride = make('TaxiRide', { stops: signs, moves: [{ at: at(0), until: at(40), to: 1 }, { at: at(50), until: at(200), to: 3.4, spend: 600 }, { at: at(400), until: at(500), from: 0, to: 4.3, spend: 800 }], meter: { label: 'tokens left', limit: 600, at: at(10), raise: { to: 1000, at: at(360) } } });
const two = (x: Record<string, any> = {}) => ({ custom: 'TaxiRide', props: { stops: [{ place: 'gate', open_at: at(100) }, { place: 'coffee' }], moves: [{ at: at(0), until: at(50), to: 1 }, { at: at(110), until: at(160), to: 2 }], ...x } });
describe('TaxiRide', () => {
  it('the meter falls to 0 before the fee; with the higher limit 200 are left', () => {
    const p = propsOf<TaxiRideProps>(ride({}, { left: [0, 200] })); expect([0, 45, 200, 350, 380, 400, 500].map((f) => meterAt(p, f))).toEqual([600, 600, 0, 0, 1000, 1000, 200]);
    const x = carAt(p, 3.4); expect(x + (RIDE.car.w * rideScale(p)) / 2).toBeLessThan(RIDE.x0 + 3 * 432 + 216); expect(carAt(p, 4.3) + (RIDE.car.w * rideScale(p)) / 2).toBeLessThan(1900); // the fee is ahead; the second ride passes it
    expect(rideAt(p, 399).seen).toBeLessThan(0.1); expect(rideAt(p, 400).x).toBeLessThan(0);
  });
  it('the car pulls away and brakes, never backwards, and stands exactly at its stop', () => {
    expect(drive(0, 60)).toBe(0); expect(drive(1, 60)).toBeCloseTo(1, 9); for (let i = 1; i <= 60; i++) expect(drive(i / 60, 60)).toBeGreaterThanOrEqual(drive((i - 1) / 60, 60));
    const p = propsOf<TaxiRideProps>(two()); expect(rideAt(p, 80).x).toBe(carAt(p, 1)); expect(rideAt(p, 300).x).toBe(carAt(p, 2)); expect(rideAt(p, 300).way).toBeCloseTo(carAt(p, 2) - carAt(p, 0), 6);
  });
  it('every thing stays inside its place, also with one, two and four stops', () => {
    for (const n of [1, 2, 4]) for (const place of PLACES.filter((q): q is Exclude<Place, 'sign'> => q !== 'sign')) { const p = { stops: Array.from({ length: n }, () => ({ place, at: 0, pulses: [] })) }; for (let i = 0; i < n; i++) expect(thingAt(p, i) + PLACE_W[place] * rideScale(p)).toBeLessThanOrEqual(RIDE.x1 + 0.5); }
  });
  it('the passenger is worried only while the car stands at a stop that failed', () => { const p = propsOf<TaxiRideProps>(ride()); expect(worryAt(p, 240)).toBe(0); expect(worryAt(p, 280)).toBe(1); expect(worryAt(p, 499)).toBe(0); });
  it('a new ride in the middle of the road fades in', () => { const p = propsOf<TaxiRideProps>(two({ moves: [{ at: at(0), until: at(50), to: 1 }, { at: at(110), until: at(160), from: 1.5, to: 2 }] })); expect([90, 109, 110, 124].map((f) => +rideAt(p, f).seen.toFixed(2))).toEqual([1, 0.07, 0, 1]); });
  it('rounds are counted and stop at the last one', () => { const s = { by: 'driver' as const, text: 'web search, round', at: 10, until: 300, rounds: { count: 10, every: 12 } }; expect([10, 21, 22, 118, 290].map((f) => roundAt(s, f))).toEqual([1, 1, 2, 10, 10]); });
  it('stops wrong stories', () => {
    expect(errorsOf(ride({}, { left: [0, 100] }))).toContain('it is 0,200'); expect(errorsOf(ride({ meter: { label: 'tokens left', limit: 500, at: at(0) } }))).toContain('needs 600 tokens, the limit is 500');
    expect(errorsOf(two({ stops: [{ place: 'gate' }, { place: 'coffee' }] }))).toContain('closed gate'); expect(errorsOf(two({ moves: [{ at: at(0), until: at(10), to: 1 }] }))).toContain('too fast');
    expect(errorsOf(two({ moves: [{ at: at(0), until: at(50), to: 1 }, { at: at(110), until: at(160), to: 1 }] }))).toContain('drives forward'); expect(errorsOf(two({ stops: [{ place: 'noway' }], moves: [], says: [{ by: 'driver', text: 'A long sentence that needs two lines here', at: at(60), until: at(90) }] }))).toContain('one line');
    expect(errorsOf(two({ stops: [{ place: 'gate', open_at: at(100), text: 'hello' }, { place: 'coffee' }] }))).toContain('only a road sign'); expect(errorsOf(two({ panel: { title: 'your app', at: at(0) } }))).toContain('only one stop'); expect(errorsOf(two(), 'crisp')).toContain('course looks only');
  });
});

const story = make('ContractStory', { person: { name: 'Nora', hair: 'long', tone: 'b' }, contract: { at: at(0), fee: { text: 'Cancellation fee', value: 4000, at: at(300) } }, app: { title: 'Contract helper', at: at(50) }, rows: [{ text: 'Rent', at: at(80) }, { text: 'Deposit', at: at(100) }], warn: { text: "This summary isn't complete.", at: at(400) }, bill: { title: 'Cancellation fee', at: at(200), title_at: at(230), zero_at: at(500) } });
describe('ContractStory', () => {
  it('the bill counts up to the fee and later down to nothing', () => { const p = propsOf<ContractStoryProps>(story()); expect([200, 224, 499, 545].map((f) => money(billAt(p, f)))).toEqual(['$0', '$4,000', '$4,000', '$0']); expect(CONTRACT.sheet.x + CONTRACT.sheet.w + 40).toBeLessThan(CONTRACT.panel.x); expect(CONTRACT.bill.x + CONTRACT.bill.w).toBeLessThan(CONTRACT.sheet.x); });
  it('stops a summary that has the fee, and a bill that goes away for no reason', () => { expect(errorsOf(story({ rows: [{ text: 'Cancellation fee', at: at(80) }] }))).toContain('that is the mystery'); expect(errorsOf(story({ warn: undefined }))).toContain('only go away with the warning'); expect(errorsOf(story({ empty: { text: 'nothing', at: at(300) } }))).toContain('give `empty` an until'); });
});

const papers = ['rules', 'book', 'tools', 'chat', 'question'].map((text, i) => ({ text, at: at(60 + 10 * i) }));
const limits = make('TwoLimits', { left: { name: '"max_tokens"', name_at: at(0), whose: 'the limit you set', whose_at: at(0), at: at(0) }, right: { name: '"model_context_window_exceeded"', name_at: at(40), whose: "the model's own limit", whose_at: at(50), at: at(20), papers, full_at: at(150) }, both: at(200), cut: { text: 'cut off', at: at(230) } });
it('TwoLimits: five papers fill the desk, then it is full', () => { expect(propsOf<TwoLimitsProps>(limits()).right.papers).toHaveLength(5); expect(errorsOf(limits({ right: { name: '"x"', name_at: at(0), whose: 'x', whose_at: at(0), at: at(0), papers: papers.slice(1), full_at: at(150) } }))).toContain('5 papers'); });

describe('CodePanel with pictures', () => {
  const lines = ['match reply.stop_reason:', '    case "max_tokens" | "model_context_window_exceeded":', '        warn("x")'], base = { lines, lang: 'python', side: 'full', show: [], highlight: [], note: [], tags: [], chips: [] } as CodePanelProps;
  it('makes room for the picture; without pictures nothing changes', () => { const a = fitCode({ ...base, pics: [{ at: 0, place: 'house' }] }).fit!, b = fitCode(base).fit!; expect(a.x + a.w).toBeLessThan(PICS.x); expect(a.size).toBeGreaterThanOrEqual(CODE.minSize); expect(b.x + b.w / 2).toBe(960); });
  it('match and case are keywords only when they open a block', () => { expect(tokenizeLine('match x:', 'python')[0]).toEqual({ t: 'match', k: 'keyword' }); expect(tokenizeLine('    case other:', 'python')[1]).toEqual({ t: 'case', k: 'keyword' }); expect(tokenizeLine('match = 1', 'python')).toEqual([{ t: 'match = 1', k: 'rest' }]); expect(tokenizeLine('case(x)', 'python')[0].k).toBe('rest'); });
  it('stops pictures in the wrong order and beside reply cards', () => { const code = make('CodePanel', { lines }); expect(errorsOf(code({ pics: [{ at: at(50), place: 'house' }, { at: at(20), place: 'gate' }] }))).toContain('is not after picture 1'); expect(errorsOf(code({ side: 'left', lines: ['x = 1'], pics: [{ at: at(0), place: 'house' }] }))).toContain('need side: full'); });
});
