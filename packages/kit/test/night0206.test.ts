// Night run, lesson 2.6: the bakery door, two baskets, buckets under taps, the crowd, retries on a time line, the SDK as a courier, the monthly cap, the outage of the hook.
import { describe, expect, it } from 'vitest';
import { BUCKET, CODES, COURIER, DOOR, OUTAGE, TIMES, bucketLevel, chance, chipSpot, clockText, courierX, crowdLevel, knocksAt, levelAt, mayRetry, minuteAt, minuteX, noteLines, retryRun, secondX, type DoorCrowdProps, type ErrorBasketsProps, type LimitBucketsProps, type OutageDayProps, type SdkCourierProps } from '../src/custom/doorModel';
import { fitCode, isDoorPic, type CodePanelProps } from '../src/custom/codeModel';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_ONLY, WHITE_READY } from '../src/theme/palette';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-02-06-x', title: 'X', look: look as never, chapters: [{ no: '02', title: 'Messages API' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 1500, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`, name = (text: string, n: number) => ({ text, at: at(n) }), plain = (t: number) => t;
const make = (custom: string, base: Record<string, any>) => (x: Record<string, any> = {}, e?: any) => ({ custom, ...(e ? { expect: e } : {}), props: { ...base, ...x } });
const NAMES = ['BakeryDoor', 'ErrorBaskets', 'LimitBuckets', 'DoorCrowd', 'RetryTimes', 'SdkCourier', 'MonthlyCap', 'OutageDay'];

it('all eight are registered, with activity windows, for the course looks only', () => { for (const n of NAMES) { expect(CUSTOM_COMPONENTS[n]).toBeTruthy(); expect(CUSTOM_TIMELINES[n]).toBeTruthy(); expect(COURSE_ONLY.has(n)).toBe(true); expect(WHITE_READY.has(n)).toBe(true); } });

const says = [{ text: 'Wrong door', icon: 'door', at: at(60), basket: 'fix', drop_at: at(200) }, { text: 'Too full: 5 minutes', icon: 'clock', at: at(110), basket: 'wait', drop_at: at(220) }];
const door = make('BakeryDoor', { sign: 'Bakery', at: at(0), visitor: { at: at(10) }, knocks: [at(40)], says, baskets: { at: at(180), pulses: [] }, ask: { fix: name('My mistake?', 260), wait: name('A bad moment?', 280) } });
it('BakeryDoor: an answer falls only into a basket that is there, and the cards stay clear of the baskets', () => {
  expect(errorsOf(door())).toBe(''); expect(errorsOf(door({ baskets: { at: at(210), pulses: [] } }))).toContain('comes before the baskets'); expect(errorsOf(door({ ask: { fix: name('My mistake?', 205), wait: name('x', 280) } }))).toContain('is still there'); expect(errorsOf(door(), 'crisp')).toContain('course looks only');
  expect(DOOR.card.y + 2 * DOOR.card.step + DOOR.card.h).toBeLessThan(DOOR.basket.y - 100);
});

const row = (code: string, basket: string, n: number) => ({ code, text: 'your key is not valid', gist: 'key', basket, at: at(n), drop_at: at(n + 40) });
const codes = make('ErrorBaskets', { sign: 'API', at: at(0), baskets: { at: at(20), pulses: [] }, codes: [row('401', 'fix', 40), row('404', 'fix', 90), row('529', 'wait', 140)], ticket: { text: 'request_id: req_…', at: at(200), save_at: at(240), log: 'your log', line: '09:01 529 req_…' } });
it('ErrorBaskets: the documentation decides the basket', () => {
  expect(['400', '401', '403', '404', '413'].some(mayRetry)).toBe(false); expect(['408', '409', '429', '500', '504', '529'].every(mayRetry)).toBe(true);
  expect(errorsOf(codes())).toBe(''); expect(errorsOf(codes({ codes: [row('429', 'fix', 40)] }))).toContain('429 is in the wrong basket'); expect(errorsOf(codes({ codes: [row('401', 'fix', 40), row('404', 'fix', 60)] }))).toContain('404 comes before 401 has gone');
  const p = propsOf<ErrorBasketsProps>(codes()), a = chipSpot(p.codes, 0), b = chipSpot(p.codes, 1); expect(b.x - a.x).toBeGreaterThan(CODES.chip.w); expect(chipSpot(p.codes, 2).x).toBeGreaterThan(CODES.basket.x[1]);
});

const buckets = make('LimitBuckets', { buckets: ['requests', 'tokens in', 'tokens out'].map((n, i) => ({ name: n, at: at(10 + 30 * i) })), close: { at: at(110), bucket: 2, name: 'tokens in, per minute' }, rate: 0.06, start: 0.85, takes: [{ at: at(160), amount: 0.3 }, { at: at(300), amount: 0.22 }], tap: at(220), burst: { at: at(400), cups: 5, empty_at: at(450) }, retry: { seconds: 12, at: at(500), until: at(720) }, cached: { at: at(740), label: 'cache', note: "doesn't count here", note_at: at(780) }, notes: [{ text: 'the tap refills it, all the time', side: 'left', at: at(220) }] });
describe('LimitBuckets', () => {
  it('the tap fills all the time and never over the rim; a scoop takes its part once', () => { expect(levelAt(0.5, 0.06, [], 150)).toBeCloseTo(0.8, 5); expect(levelAt(0.9, 0.06, [], 900)).toBe(1); expect(levelAt(0.5, 0, [{ at: 0, amount: 0.3 }], 200)).toBeCloseTo(0.2, 5); });
  it('small scoops never empty it, everything at once does, and the cached scoop takes nothing', () => {
    expect(errorsOf(buckets())).toBe(''); const p = propsOf<LimitBucketsProps>(buckets()); for (let f = 0; f < 400; f += 5) expect(bucketLevel(p, f)).toBeGreaterThan(0.25); expect(bucketLevel(p, 450)).toBeLessThan(0.08); expect(bucketLevel(p, 800)).toBeGreaterThan(bucketLevel(p, 740));
    expect(errorsOf(buckets({ takes: [160, 210].map((n) => ({ at: at(n), amount: 0.6 })) }))).toContain('must never run dry'); expect(errorsOf(buckets({ rate: 0.01 }))).toContain('raise `rate`');
  });
  it('a note breaks into even lines beside the bucket', () => { expect(noteLines('the tap refills it, all the time')).toEqual(['the tap refills', 'it, all the time']); expect(BUCKET.big.x + (BUCKET.w / 2) * BUCKET.big.s).toBeLessThan(1824 - BUCKET.note.w + 200); });
});

const crowd = make('DoorCrowd', { sign: { name: 'Bakery' }, people: 1000, label: { name: '1,000 people' }, at: at(0), rounds: [at(60), at(90)], stop_at: at(160), bucket: { at: at(200), name: 'your limit', from: 0.5, takes: [at(230), at(270)], dry_at: at(310) } });
it('DoorCrowd: every round is one knock per person, and the retries drink the bucket dry', () => { expect(errorsOf(crowd())).toBe(''); const p = propsOf<DoorCrowdProps>(crowd()); expect([0, 60, 90].map((f) => knocksAt(p, f))).toEqual([0, 1000, 2000]); expect(crowdLevel(p, 220)).toBe(0.5); expect(crowdLevel(p, 260)).toBeCloseTo(0.25, 5); expect(crowdLevel(p, 310)).toBeLessThan(0.06); expect(errorsOf(crowd({ rounds: [at(60), at(65)] }))).toContain('comes too fast'); });

const waits = [1, 2, 4, 8].map((seconds, i) => ({ seconds, at: at(40 + 30 * i) }));
const times = make('RetryTimes', { dots: 50, per: 20, unit: '1 dot = 20 people', room: 6, first: name('still waiting', 6), line: name('room at the door', 20), waits, spread: { at: at(200) }, stop: { at: at(300) }, tell: name('Busy right now.', 340) });
describe('RetryTimes', () => {
  it('together, only `room` people get in at each try; spread out, all of them do', () => { const a = retryRun({ dots: 50, room: 6, waits }, false), b = retryRun({ dots: 50, room: 6, waits }, true); expect(a.left).toEqual([50, 44, 38, 32, 26]); expect(b.left.at(-1)).toBe(0); expect(errorsOf(times({}, { left: 0, left_together: 520 }))).toBe(''); expect(errorsOf(times({}, { left: 20 }))).toContain('it is 0'); });
  it('nobody shares a place, no pile serves more than the door has room for, and nobody comes back after getting in', () => { const { spots } = retryRun({ dots: 50, room: 6, waits }, true), seen = new Set<string>(), served = new Map<number, number>(); spots.forEach((r) => r.forEach((s) => { if (!s) return; const key = `${s.bin}/${s.n}`; expect(seen.has(key)).toBe(false); seen.add(key); if (s.ok) served.set(s.bin, (served.get(s.bin) ?? 0) + 1); })); for (const n of served.values()) expect(n).toBeLessThanOrEqual(6); for (let i = 0; i < 50; i++) expect(spots.filter((r) => r[i]?.ok)).toHaveLength(1); });
  it('chance is the same every time and stays in 0..1; the waits double; the piles have their own ground', () => { for (let i = 0; i < 50; i++) { const c = chance(i, 1); expect(c).toBe(chance(i, 1)); expect(c).toBeGreaterThanOrEqual(0); expect(c).toBeLessThan(1); } expect(errorsOf(times({ waits: [waits[0], { seconds: 3, at: at(80) }] }))).toContain('doubles'); expect(secondX({ waits: waits as never }, 0.5) - secondX({ waits: waits as never }, 0)).toBeGreaterThanOrEqual((TIMES.cols - 0.5) * TIMES.dot); });
});

const tries = [{ go: at(60), knock: at(80), is: 'fail', code: '529', wait: { seconds: 1, at: at(100), until: at(120) } }, { go: at(125), knock: at(145), is: 'fail', code: '429', wait: { text: 'retry-after', seconds: 3, at: at(165), until: at(200) } }, { go: at(205), knock: at(225), is: 'ok' }];
const courier = make('SdkCourier', { app: { at: at(0) }, sign: 'API', courier: { at: at(10) }, call: name('1 call', 20), tries_label: name('1 try + 2 retries', 30), tries, back_at: at(245), more: { code: 'Anthropic(max_retries=4)', at: at(290), retries: 4, count_at: at(310) } });
it('SdkCourier: two retries by default = three tries; the courier goes, waits and comes home', () => {
  expect(errorsOf(courier())).toBe(''); expect(errorsOf(courier({ tries: tries.slice(1) }))).toContain('3 tries, not 2'); expect(errorsOf(courier({ tries: [tries[0], { ...tries[1], go: at(90), knock: at(145) }, tries[2]] }))).toContain('before try 1 is over');
  const p = propsOf<SdkCourierProps>(courier()); expect([0, 80, 120, 145, 200, 225, 300].map((f) => Math.round(courierX(p, f, plain)))).toEqual([COURIER.home, COURIER.door, COURIER.wait, COURIER.door, COURIER.wait, COURIER.door, COURIER.home]);
});

const cap = make('MonthlyCap', { code: { text: '429', gist: 'the monthly cap', at: at(10), gist_at: at(40) }, tap_at: at(60), tries: [at(100), at(140)], raise: name('raise the cap', 200), month: { text: 'a new month', at: at(240), from: 24 } });
it('MonthlyCap: the note takes the place of a tag, and the way out comes after the tries', () => { expect(errorsOf(cap({ note: name('newest SDKs: except EnforcedSpendLimitReachedError', 250) }))).toBe(''); expect(errorsOf(cap({ note: name('x', 250), tags: [name('y', 260)] }))).toContain('where a tag would be'); const line = (n: number, text = 'no retry will help') => ({ code: { text: '429', gist: 'the monthly cap', at: at(10), gist_at: at(40), verdict: name(text, n) } }); expect(errorsOf(cap(line(100)))).toBe(''); expect(errorsOf(cap(line(20)))).toContain('comes before'); expect(errorsOf(cap(line(100, 'WWWWWWWWWWWWWWWWWWWWWWWW')))).toContain('does not fit'); expect(errorsOf(cap({ raise: name('raise the cap', 50) }))).toContain('comes before'); });

const outage = make('OutageDay', { title: 'Learning app', people: { count: 1000, at: at(5) }, lanes_at: at(0), clock: [{ at: at(0), min: -3 }, { at: at(100), min: 0 }, { at: at(200), min: 1 }, { at: at(300), min: 20 }], api: { name: 'the API', from: 0, to: 1, label: name('1 minute', 220) }, app: { name: 'the app', from: 0, to: 23, is: 'down', label: name('20 minutes', 320) }, pulses: [] });
it('OutageDay: one minute against twenty, read from its own clock', () => {
  expect(errorsOf(outage({}, { api_minutes: 1, app_minutes: 20 }))).toBe(''); expect(errorsOf(outage({}, { app_minutes: 23 }))).toContain('it is 20'); expect(errorsOf(outage({ clock: [{ at: at(0), min: 5 }, { at: at(50), min: 0 }] }))).toContain('runs back');
  const p = propsOf<OutageDayProps>(outage()); expect([0, 99, 200, 1000].map((f) => clockText(minuteAt(p, f, plain)))).toEqual(['8:57', '8:57', '9:00', '9:20']); expect(minuteX(23)).toBe(OUTAGE.axis.x + OUTAGE.axis.w);
});

it('CodePanel: four small pictures for what is left after the retries; the older places keep their size', () => { expect(['retries', 'busy', 'offline', 'log', 'photo', 'house'].map(isDoorPic)).toEqual([true, true, true, true, false, false]); const base = { lines: ['x = 1'], lang: 'python', side: 'full', show: [], highlight: [], note: [], tags: [], chips: [] } as CodePanelProps; expect(fitCode({ ...base, pics: [{ at: 0, place: 'busy' }] }).fit).toEqual(fitCode({ ...base, pics: [{ at: 0, place: 'house' }] }).fit); expect(errorsOf({ custom: 'CodePanel', props: { lines: ['x = 1'], pics: [{ at: at(0), place: 'log', text: 'your log' }] } })).toBe(''); });
