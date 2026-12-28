// TASK-039 (EP06): the services simulation and its story checks, the clocks, ServiceMap, PizzaCall, ServerGrid, and `stage: navy`.
import { describe, expect, it } from 'vitest';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { cameraAt } from '../src/custom/ServiceMap';
import { gridProblems, gridReach, waveOrder, type ServerGridProps } from '../src/custom/ServerGrid';
import { pizzaProblems, type PizzaView } from '../src/custom/pizzaModel';
import { clockAt, rowSim, serviceProblems, type ServiceMapProps } from '../src/custom/serviceModel';
import { PLACE, SVC, curveOf, onCurve } from '../src/custom/serviceShared';
import { checkServices, hms, loadsOf, readLog, secs, simulateServices, stateAt, totalOf, type LogLine, type ServiceEvent } from '../src/services';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { SceneSpecSchema } from '../src/spec/schema';
import { CHAPTER_HUES, NAVY, chapterHue, navyChapterHue } from '../src/theme/tokens';

const sim = (events: ServiceEvent[]) => simulateServices(events);
const pay = (id: string, at: number, key: string, x: object = {}): ServiceEvent => ({ id, at, kind: 'send', from: 'order', to: 'payment', text: 'pay $20', key, pay: 20, ...x });

describe('services simulation', () => {
  it('a request that is lost never arrives; a lost answer leaves the work done', () => {
    const a = stateAt(rowSim(0, 'request_lost'), 400), b = stateAt(rowSim(0, 'down'), 400), c = stateAt(rowSim(0, 'answer_lost'), 400);
    expect([a, b, c].map((s) => [s.got.payment, totalOf(s), s.answer.order])).toEqual([[0, 0, undefined], [0, 0, undefined], [1, 20, undefined]]);
  });
  it('the three stories pass their check, and a wrong claim fails the build', () => {
    const rows = (['request_lost', 'down', 'answer_lost'] as const).map((fate) => ({ fate, sim: rowSim(0, fate), end: 300 })), ok = { stories: [{ fate: 'request_lost' as const, paymentKnows: false, workDone: false }, { fate: 'down' as const, paymentKnows: false, workDone: false }, { fate: 'answer_lost' as const, paymentKnows: true, workDone: true }] };
    expect(checkServices(sim([]), ok, { rows })).toEqual([]);
    expect(checkServices(sim([]), { stories: ok.stories.map((s) => ({ ...s, workDone: false })) }, { rows })[0]).toMatch(/STORY CHECK.*did the work/);
    expect(checkServices(sim([]), ok, { rows: rows.slice(1) })[0]).toMatch(/3 stories expected/);
  });
  it('an answer ends the wait; without one it becomes a timeout', () => {
    const ev = [pay('q', 0, 'k'), { id: 'w', at: 0, kind: 'wait', service: 'order', until: 100 }] as ServiceEvent[], back = (x: object = {}): ServiceEvent => ({ id: 'r', at: 50, kind: 'send', from: 'payment', to: 'order', as: 'answer', text: 'success', ...x });
    expect(stateAt(sim([...ev, back()]), 120)).toMatchObject({ waiting: [], timedOut: [], answer: { order: 'success' } });
    expect(stateAt(sim([...ev, back({ lost: true })]), 120)).toMatchObject({ waiting: ['order'], timedOut: ['order'], answer: {} });
  });
  it('same key twice = one record; two keys = two records', () => {
    const one = sim([pay('a', 0, 'pay-42'), pay('b', 100, 'pay-42')]), two = sim([pay('a', 0, 'a1'), pay('b', 100, 'b2')]);
    expect(stateAt(one, 300)).toMatchObject({ records: [{ key: 'pay-42' }], again: { key: 'pay-42' }, got: { payment: 2 } });
    expect(checkServices(one, { charged: [{ at: 300, total: 20, records: 1 }] })).toEqual([]);
    expect(checkServices(two, { charged: [{ at: 300, total: 40, records: 2 }] })).toEqual([]);
    expect(checkServices(two, { charged: [{ at: 300, total: 20, records: 1 }] })[0]).toMatch(/2 records and \$40/);
  });
  it('an order stops in front of a service that is down, and goes through when all are up', () => {
    const down = sim([{ id: 'x', at: 0, kind: 'crash', service: 'payment' }, { id: 'o', at: 10, kind: 'order', n: 42 }]), up = sim([{ id: 'o', at: 10, kind: 'order', n: 42 }]);
    expect(down.packets.at(-1)).toMatchObject({ b: 'payment', fate: 'stuck' });
    expect(stateAt(down, 999)).toMatchObject({ passed: 0, got: { order: 1, payment: 0, delivery: 0 } });
    expect(stateAt(up, 999)).toMatchObject({ passed: 1, got: { delivery: 1 } });
    expect(checkServices(down, { running: [{ at: 50, services: ['order', 'restaurant', 'delivery'] }], passed: [{ at: 999, orders: 0 }] })).toEqual([]);
  });
  it('fewer servers share the same thousand', () => {
    const s = sim([{ id: 't', at: 0, kind: 'traffic', rps: 1000, servers: 5, safe: 200 }, { id: 'a', at: 10, kind: 'server_down', server: 4 }, { id: 'b', at: 20, kind: 'server_down', server: 2 }]);
    expect([5, 15, 25].map((f) => loadsOf(stateAt(s, f)).map(Math.round))).toEqual([[200, 200, 200, 200, 200], [250, 250, 250, 0, 250], [333, 0, 333, 0, 333]]);
    expect(checkServices(s, { loads: [{ at: 5, each: 200, servers: 5, sum: 1000 }, { at: 15, each: 250, servers: 4, sum: 1000 }, { at: 25, each: 333, servers: 3, sum: 1000 }] })).toEqual([]);
    expect(sim([{ id: 't', at: 0, kind: 'traffic', rps: 1, servers: 2, safe: 1 }, { id: 'a', at: 1, kind: 'server_down', server: 3 }]).problems[0]).toMatch(/not running/);
  });
  it('slots fill only while Payment is slow; the overflow is turned away; a timeout frees slots', () => {
    const s = sim([{ id: 's', at: 0, kind: 'slow', service: 'payment' }, { id: 'p', at: 5, kind: 'pile', every: 5, count: 12, slots: 10 }, { id: 'r', at: 200, kind: 'release', count: 5 }]);
    expect(stateAt(s, 199)).toMatchObject({ held: 10, turnedAway: 2 });
    expect(stateAt(s, 300).held).toBe(5);
    expect(sim([{ id: 'p', at: 5, kind: 'pile', every: 5, count: 3, slots: 10 }]).problems[0]).toMatch(/slow/);
  });
  it('news brings a service to the sender\'s version; a reset wipes what is still travelling', () => {
    const s = sim([{ id: 'o', at: 0, kind: 'learn', service: 'order', version: 1 }, { id: 'p', at: 0, kind: 'learn', service: 'payment', version: 1 }, { id: 'n', at: 50, kind: 'send', from: 'order', to: 'restaurant', as: 'news', text: 'paid', landAt: 100 }]);
    expect(checkServices(s, { versions: [{ at: 99, old: ['restaurant'] }, { at: 100, old: [] }] })).toEqual([]);
    const r = sim([pay('a', 0, 'k'), { id: 'z', at: 10, kind: 'reset' }]);
    expect([totalOf(stateAt(r, 300)), r.packets[0].end]).toEqual([0, 10]);
    expect(sim([{ id: 'z', at: 10, kind: 'reset', to: 'nope' }]).problems[0]).toMatch(/no earlier event/);
  });
  it('the two clocks stay exactly 3 s apart, and 0.3 s apart after the time server', () => {
    const p = { clocks: { at: 0, lines: [{ id: 'a', service: 'order', at: 100, true: secs('10:00:05'), text: 'a' }, { id: 'b', service: 'payment', at: 200, true: secs('10:00:06'), text: 'b' }], skew: { payment: -3 }, logAt: 50, logGoneAt: 300, ntp: { at: 400, until: 600, gapAt: 500, gap: 'x' } } } as unknown as ServiceMapProps;
    const gap = (f: number) => clockAt(p, 'order', f) - clockAt(p, 'payment', f);
    for (let f = 0; f < 500; f += 7) expect(gap(f)).toBeCloseTo(3, 6);
    expect(gap(500)).toBeCloseTo(2.7, 6);   // + the 3 s of the correction: 0.3 s is left
    expect([hms(clockAt(p, 'order', 100)), hms(clockAt(p, 'payment', 200))]).toEqual(['10:00:05', '10:00:03']);
    for (let f = 1; f < 700; f++) expect(clockAt(p, 'order', f)).toBeGreaterThanOrEqual(clockAt(p, 'order', f - 1));
  });
  it('the log is sorted by what the clocks say; +3 s puts it right', () => {
    const lines: LogLine[] = [{ id: 'c', service: 'order', text: 'created', true: secs('10:00:05') }, { id: 'p', service: 'payment', text: 'paid', true: secs('10:00:06') }];
    expect(readLog(lines, { payment: -3 }).map((l) => [l.id, hms(l.shown)])).toEqual([['p', '10:00:03'], ['c', '10:00:05']]);
    expect(readLog(lines, {}).map((l) => [l.id, hms(l.shown)])).toEqual([['c', '10:00:05'], ['p', '10:00:06']]);
  });
});

const base = (x: Partial<ServiceMapProps> = {}): ServiceMapProps => ({ pills: [], tags: [], chips: [], at: 0, boxes: ['order', 'payment', 'restaurant', 'delivery'], events: [], status: { mode: 'run', at: 0, old: 'pending', new: 'confirmed', paid: 'paid' }, says: [], shops: [], insets: [], labels: [], rings: [], camera: [], ...x });
const view = (x: Partial<PizzaView> = {}): PizzaView => ({ at: 0, noticesLookAt: [], notices: [], oks: [], maybes: [], ...x });
describe('the pictures', () => {
  it('four colours, four places, lines from Order to every box', () => {
    expect([SVC.order.color, SVC.payment.color, SVC.restaurant.color, SVC.delivery.color]).toEqual(['#3b9dff', '#9b7bff', '#2fd08a', '#22d3ee']);
    for (const q of ['payment', 'restaurant', 'delivery'] as const) { const c = curveOf('order', q); expect(onCurve(c, 0).x).toBe(PLACE.order.x + PLACE.order.w); expect(onCurve(c, 1)).toEqual({ x: PLACE[q].x, y: PLACE[q].y + PLACE[q].h / 2 }); }
    expect(curveOf('payment', 'order')[0]).toEqual(curveOf('order', 'payment')[3]);
  });
  it('the camera keeps what is in focus inside the picture and never goes past 1.35', () => {
    const c = cameraAt({ camera: [{ at: 0, focus: ['order', 'payment'], zoom: 1.35 }] }, 100);
    expect(c.z).toBeLessThanOrEqual(1.35);
    for (const q of ['order', 'payment'] as const) { const r = PLACE[q]; expect((r.x - c.cx) * c.z + 960).toBeGreaterThan(0); expect((r.x + r.w - c.cx) * c.z + 960).toBeLessThan(1920); }
    expect(cameraAt({ camera: [{ at: 0, focus: ['order'], zoom: 1.2 }, { at: 100, focus: 'all', zoom: 1 }] }, 300)).toMatchObject({ z: 1, cx: 960, cy: 540 });
    expect(serviceProblems(base({ camera: [{ at: 0, focus: 'all', zoom: 1.5 }] })).join()).toMatch(/zoom/);
  });
  it('coral and amber words need a reason; text has to fit', () => {
    expect(serviceProblems(base())).toEqual([]);
    expect(serviceProblems(base({ says: [{ service: 'payment', at: 5, text: 'down', tone: 'fail' }] })).join()).toMatch(/has not failed/);
    expect(serviceProblems(base({ says: [{ service: 'payment', at: 5, text: 'slow', tone: 'wait' }] })).join()).toMatch(/not slow or waiting/);
    expect(serviceProblems(base({ says: [{ service: 'payment', at: 5, text: 'a much too long status line', tone: 'ok' }] })).join()).toMatch(/room for/);
    expect(serviceProblems(base({ boxes: ['order'], rings: [{ at: 1, service: 'delivery' }] })).join()).toMatch(/not on screen/);
    expect(serviceProblems(base({ rows: { at: 0, sameAt: 60, items: [{ at: 0, fate: 'request_lost', title: 'a' }, { at: 10, fate: 'down', title: 'b' }, { at: 20, fate: 'answer_lost', title: 'c' }] } })).join()).toMatch(/not finished/);
  });
  it('PizzaCall: nothing travels on a dead line', () => {
    expect(pizzaProblems(view({ call: { at: 0, says: [{ at: 10, text: 'one pizza' }], breaksAt: 80 } }))).toEqual([]);
    expect(pizzaProblems(view({ call: { at: 0, says: [{ at: 60, text: 'one pizza' }], breaksAt: 80 } }))[0]).toMatch(/goes dead/);
    expect(pizzaProblems(view({ maybes: [{ at: 50, text: 'x', knows: true, out: { at: 20, text: 'y', pizzas: 1 } }] })).join()).toMatch(/before the card/);
  });
  it('ServerGrid: the wave reaches all, the better way goes 1 → a few → all', () => {
    const g = { pills: [], tags: [], chips: [], at: 0, cols: 8, rows: 5, name: 'X', nameAt: 0, rule: { at: 0, text: 'rule', hiddenAt: 0, hidden: 'y' }, notes: [], wave: { at: 100, frames: 40 }, busy: { at: 120, label: '≈100%' }, errorsAt: 150, facts: [], steps: { at: 300, items: [{ at: 310, count: 1, text: 'a' }, { at: 340, count: 6, text: 'b' }, { at: 380, count: 40, text: 'c' }], checksAt: [330, 370] } } as ServerGridProps;
    expect([99, 120, 140, 305, 311, 341, 400].map((f) => gridReach(g, f))).toEqual([0, 20, 40, 0, 1, 6, 40]);
    expect([...waveOrder(8, 5)].sort((a, b) => a - b)).toEqual(Array.from({ length: 40 }, (_, i) => i));
    expect(gridProblems(g)).toEqual([]);
    expect(gridProblems({ ...g, steps: { ...g.steps!, items: g.steps!.items.map((x) => ({ ...x, count: 5 })) } }).join()).toMatch(/1 → a few/);
  });
});

describe('build and stage: navy', () => {
  const words = 'Order asks Payment for twenty dollars and Payment charges your card but the answer gets lost so Order waits and the timeout runs out now what'.split(' ').map((w, i) => ({ w, start: 0.2 + i * 0.6, end: 0.6 + i * 0.6 }));
  const input = (spec: object, look = 'crisp'): BuildInput => ({ episode: { id: 'ep99-test', title: 'T', series: 'S', look, chapters: [] }, script: [{ id: 'S01', title: 'x', chapter: null, audioNone: false, words: words.length }], specs: { S01: { id: 'S01', type: 'custom', ...spec } }, alignment: { scenes: [{ id: 'S01', duration: 17, words }] }, options: { draft: true } } as unknown as BuildInput);
  const props = { boxes: ['order', 'payment'], events: [{ id: 'q', at: 'Order asks', kind: 'send', from: 'order', to: 'payment', text: 'pay $20', pay: 20, land_at: 'Payment charges' }, { id: 'r', at: 'charges your card', kind: 'send', from: 'payment', to: 'order', as: 'answer', text: 'success', lost: true, land_at: 'Order waits' }] };
  it('resolves anchors, runs the story checks, writes the stage', () => {
    const r = buildEpisode(input({ custom: 'ServiceMap', stage: 'navy', props, expect: { charged: [{ at: 'the timeout runs', total: 20, records: 1 }], answered: [{ place: 'order', at: 'scene_end', is: false }] } }));
    expect(r.errors).toEqual([]);
    expect(JSON.stringify(r)).toMatch(/"stage":"navy"/);
    expect(buildEpisode(input({ custom: 'ServiceMap', props, expect: { charged: [{ at: 'scene_end', total: 40, records: 2 }] } })).errors.join()).toMatch(/STORY CHECK failed/);
  });
  it('navy is for the crisp look only; typos are rejected', () => {
    expect(buildEpisode(input({ custom: 'ServiceMap', stage: 'navy', props }, 'vivid')).errors.join()).toMatch(/only for `look: crisp`/);
    const ok = (custom: string, p: unknown) => SceneSpecSchema.safeParse({ id: 'S01', type: 'custom', custom, props: p }).success;
    expect(ok('ServiceMap', {})).toBe(true);
    expect(ok('ServiceMap', { evnts: [] })).toBe(false);
    expect(ok('ServiceMap', { events: [{ id: 'a', at: 'x', kind: 'crash', service: 'kitchen' }] })).toBe(false);
    expect(ok('PizzaCall', { phone: { screens: [] } })).toBe(false);
  });
  it('hues 08 to 10 are new, 01 to 07 are as they were; no warm hue on navy', () => {
    expect(['01', '02', '03', '04', '05', '06', '07'].map((n) => CHAPTER_HUES[n])).toEqual(['#6272e0', '#2fb8e6', '#8f7cf2', '#2fd08a', '#cfae4a', '#cf6bd6', '#5a8cff']);
    expect(chapterHue('05', 'crisp')).toBe('#e2c43c');
    for (let n = 1; n <= 10; n++) { const h = navyChapterHue(String(n).padStart(2, '0')), v = parseInt(h.slice(1), 16); expect((v & 255) >= (v >> 16), h).toBe(true); expect([NAVY.fail, NAVY.wait]).not.toContain(h); }
  });
  it('is registered with a timeline', () => { for (const n of ['ServiceMap', 'PizzaCall', 'ServerGrid']) { expect(CUSTOM_COMPONENTS[n]).toBeTypeOf('function'); expect(CUSTOM_TIMELINES[n]).toBeTypeOf('function'); } });
});
