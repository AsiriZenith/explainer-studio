// TASK-036 (EP05): the sharding simulation, ShardFlow and DrawerStory.
import { describe, expect, it } from 'vitest';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { DROP_F, FULL, checkDrawers, dealTo, drawerProblems, drawerWindows, filledAt, monthsAt, type DrawerStoryProps } from '../src/custom/drawerModel';
import { buildShards, cellsAt, jobAt, movedAt, shardCountAt, shardProblems, shardWindows, type ShardFlowProps } from '../src/custom/shardModel';
import { SLOT, slotRect } from '../src/custom/shardShared';
import { HOP, checkShards, countOff, folderOf, itemsOn, monthShard, simulateShards, stateAt, type ShardEvent } from '../src/sharding';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { SceneSpecSchema } from '../src/spec/schema';

const TWELVE = [7, 2, 9, 4, 11, 6, 1, 5, 12, 10, 8, 3];
const sim = (events: ShardEvent[], x: Partial<Parameters<typeof simulateShards>[0]> = {}) => simulateShards({ shards: 3, kind: 'customer', items: 12, events, ...x });

describe('sharding simulation', () => {
  it('keys: count off, months, folders', () => {
    expect([1, 2, 3, 4, 5, 6].map((n) => countOff(n, 3))).toEqual([1, 2, 3, 1, 2, 3]);
    expect([1, 4, 5, 8, 9, 12].map((m) => monthShard(m, 3))).toEqual([1, 1, 2, 2, 3, 3]);
    expect([1, 12, 13, 25].map(folderOf)).toEqual([1, 12, 1, 1]);
  });
  it('orders go to the shard of their customer, equal loads for twelve customers', () => {
    const s = sim([{ id: 'r', at: 0, kind: 'run', ns: TWELVE, every: 5 }]);
    expect(stateAt(s, HOP.write - 1).orders).toEqual([0, 0, 0]);
    expect(stateAt(s, 999).orders).toEqual([4, 4, 4]);
  });
  it('"my orders" touches one shard; "sales today" touches all and the total waits for the slowest', () => {
    const s = sim([{ id: 'my', at: 0, kind: 'ask', n: 4 }, { id: 'all', at: 100, kind: 'ask_all', sums: [400, 350, 250], land: [160, 300, 200] }]);
    expect(s.asks.my.shards).toEqual([1]);
    expect(s.asks.all).toMatchObject({ shards: [1, 2, 3], doneAt: 300, total: 1000 });
    expect(checkShards(s, { touched: [{ event: 'my', shards: [1] }], total: [{ event: 'all', sum: 1000 }] })).toEqual([]);
    expect(checkShards(s, { touched: [{ event: 'my', shards: [2] }] })[0]).toMatch(/STORY CHECK/);
    expect(checkShards(s, { total: [{ event: 'all', sum: 999 }] })[0]).toMatch(/STORY CHECK/);
  });
  it('an answer cannot come back before the question got there', () => {
    expect(sim([{ id: 'all', at: 100, kind: 'ask_all', sums: [1, 2, 3], land: [110, 300, 300] }]).problems[0]).toMatch(/earliest/);
  });
  it('counting off again moves 9 of 12; folders move only 10, 11, 12', () => {
    const a = sim([{ id: 'g', at: 0, kind: 'grow', how: 'recount' }]);
    expect(a.growth.g.move).toEqual([4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(checkShards(a, { moved: [{ event: 'g', items: [4, 5, 6, 7, 8, 9, 10, 11, 12], each: 3 }] })).toEqual([]);
    const b = sim([{ id: 'c', at: 0, kind: 'clear' }, { id: 'f', at: 10, kind: 'fold' }, { id: 'p', at: 60, kind: 'file' }, { id: 'g', at: 300, kind: 'grow', how: 'folders' }]);
    expect(Object.keys(stateAt(b, 5).map)).toEqual([]);
    expect(stateAt(b, 250).loose).toBe(false);
    expect(b.growth.g.move).toEqual([10, 11, 12]);
    expect([1, 2, 3, 4].map((x) => itemsOn(stateAt(b, 999), x))).toEqual([[1, 4, 7], [2, 5, 8], [3, 6, 9], [10, 11, 12]]);
    expect(checkShards(b, { moved: [{ event: 'g', items: [10, 11, 12], each: 3 }], keeps_folder: { customers: 24 } })).toEqual([]);
    expect(checkShards(b, { moved: [{ event: 'g', items: [10, 11], each: 3 }] })[0]).toMatch(/STORY CHECK/);
  });
  it('two shards: the crash leaves half a job; one database: both or neither', () => {
    const ev: ShardEvent[] = [
      { id: 't', at: 0, kind: 'take', n: 4, amount: 10 }, { id: 'x', at: 30, kind: 'crash', shard: 2 }, { id: 'g', at: 40, kind: 'give', n: 5, amount: 10 },
      { id: 'z', at: 200, kind: 'reset' }, { id: 'm', at: 210, kind: 'merge' }, { id: 'b', at: 300, kind: 'transfer', from: 4, to: 5, amount: 10 },
    ];
    const s = sim(ev, { items: 0, credit: { 4: 30, 5: 5 } });
    expect(stateAt(s, 150)).toMatchObject({ credit: { 4: 20, 5: 5 }, dark: [2] });
    expect(s.moves.find((m) => m.kind === 'give')).toMatchObject({ ok: false, end: 200 });
    expect(stateAt(s, 299).credit).toEqual({ 4: 30, 5: 5 });
    expect(stateAt(s, 300).credit).toEqual({ 4: 20, 5: 15 });
    expect(checkShards(s, { atomic: [{ event: 'b' }], dark: [{ at: 150, shards: [2] }, { at: 250, shards: [] }] })).toEqual([]);
    expect(sim([{ id: 'b', at: 0, kind: 'transfer', from: 4, to: 5, amount: 1 }], { credit: { 4: 30, 5: 5 } }).problems[0]).toMatch(/merge first/);
  });
  it('a dark shard takes no orders, the others keep working', () => {
    const s = sim([{ id: 'x', at: 0, kind: 'crash', shard: 2 }, { id: 'r', at: 10, kind: 'run', ns: TWELVE, every: 5 }]);
    expect(stateAt(s, 999).orders).toEqual([4, 0, 4]);
  });
});

const flow = (x: Partial<ShardFlowProps>): ShardFlowProps => ({ shards: 3, kind: 'customer', items: 12, events: [], names: [], counters: [], traffic: [], labels: [], focus: [], pulses: [], pills: [], tags: [], chips: [], ...x });
describe('ShardFlow model', () => {
  it('drawers and shards share their places; four slots stay inside the same column', () => {
    expect(slotRect(0).x).toBe(SLOT.x);
    for (const n of [3, 4]) for (let i = 0; i < n; i++) { const r = slotRect(i, n), last = slotRect(n - 1, n); expect(r.y).toBeGreaterThanOrEqual(140); expect(last.y + last.h).toBeLessThanOrEqual(832); if (i) expect(r.y).toBeGreaterThan(slotRect(i - 1, n).y + slotRect(i - 1, n).h); }
  });
  it('an item in flight is not drawn twice, and the counter counts landings', () => {
    const m = buildShards(flow({ events: [{ id: 'g', at: 0, kind: 'grow', how: 'recount', moveAt: 40, every: 10 }] })), first = m.sim.moves.find((x) => x.kind === 'item')!;
    expect(cellsAt(m.sim, first.t0 + 5).some((c) => c.n === first.n)).toBe(false);
    expect(cellsAt(m.sim, 999)).toHaveLength(12);
    expect(movedAt(m.sim, 39)).toEqual({ n: 0, of: 12 });
    expect(movedAt(m.sim, 999)).toEqual({ n: 9, of: 12 });
    expect(shardCountAt(m.sim, -5)).toBe(3); expect(shardCountAt(m.sim, 60)).toBe(4);
  });
  it('the job box follows the two halves and a reset', () => {
    const m = buildShards(flow({ items: 0, credit: { 4: 30, 5: 5 }, events: [{ id: 't', at: 0, kind: 'take', n: 4, amount: 10 }, { id: 'x', at: 30, kind: 'crash', shard: 2 }, { id: 'g', at: 40, kind: 'give', n: 5, amount: 10 }, { id: 'z', at: 200, kind: 'reset' }] }));
    expect(jobAt(m, 100)).toEqual({ take: 'done', give: 'hangs' });
    expect(jobAt(m, 210)).toEqual({ take: 'no', give: 'no' });
  });
  it('problems: unknown question, counter without a new shard, overlapping labels, a reset in the middle of a move', () => {
    const bad = (x: Partial<ShardFlowProps>) => shardProblems(buildShards(flow(x))).join('|');
    expect(bad({})).toBe('');
    expect(bad({ page: { title: 'x', at: 0, ask: 'nope', unit: '' } })).toMatch(/not a question/);
    expect(bad({ counters: [{ event: 'nope', at: 0 }] })).toMatch(/does not add a shard/);
    expect(bad({ labels: [{ text: 'a', at: 0, until: 50 }, { text: 'b', at: 40, until: 90 }] })).toMatch(/before "a" has gone/);
    expect(bad({ events: [{ id: 'g', at: 0, kind: 'grow', how: 'recount' }, { id: 'z', at: 45, kind: 'reset' }] })).toMatch(/still moves/);
  });
  it('windows cover the moves, and both components are registered with a timeline', () => {
    expect(shardWindows(flow({ events: [{ id: 'my', at: 70, kind: 'ask', n: 4 }] })).some((w) => w.from === 70)).toBe(true);
    for (const n of ['ShardFlow', 'DrawerStory'] as const) { expect(CUSTOM_COMPONENTS[n]).toBeTypeOf('function'); expect(CUSTOM_TIMELINES[n]).toBeTypeOf('function'); }
  });
});

const months = { at: 0, ruleAt: 10, ranges: [20, 30, 40] as [number, number, number], fairAt: 50, decAt: 60, newAt: 70, every: 10, count: 8, lineAt: 170, hotAt: 200, oldAt: 220 };
const story = (x: Partial<DrawerStoryProps>): DrawerStoryProps => ({ pulses: [], pills: [], tags: [], chips: [], ...x });
describe('DrawerStory model', () => {
  it('the drawer is full exactly on the word, and the deal gives four receipts per drawer', () => {
    const o = { at: 0, early: 3, growAt: 100, fullAt: 200, lineAt: 210, copiesAt: 300, note: { text: 'x', at: 310 }, everyAt: 400, facts: [] };
    expect([50, 199, 200].map((f) => filledAt(o, f))).toEqual([3, 11, FULL]);
    expect([1, 2, 3].map((d) => Array.from({ length: 12 }, (_, i) => dealTo(i + 1)).filter((x) => x === d).length)).toEqual([4, 4, 4]);
  });
  it('by month: even before December, then every new receipt goes to drawer 3', () => {
    expect(monthsAt(months, 69)).toEqual({ old: [4, 4, 4], fresh: [0, 0, 0] });
    expect(monthsAt(months, 70 + DROP_F)).toMatchObject({ fresh: [0, 0, 1] });
    expect(monthsAt(months, 999).fresh).toEqual([0, 0, 8]);
    expect(checkDrawers(story({ months }), { old: [4, 4, 4], fresh: [{ at: 999, drawers: [0, 0, 8] }] })).toEqual([]);
    expect(checkDrawers(story({ months }), { old: [4, 4, 5] })[0]).toMatch(/STORY CHECK/);
    expect(checkDrawers(story({ months }), { fresh: [{ at: 999, drawers: [1, 0, 7] }] })[0]).toMatch(/STORY CHECK/);
    expect(drawerProblems(story({ months: { ...months, count: 9 } }))[0]).toMatch(/do not fit/);
    expect(drawerProblems(story({ months: { ...months, decAt: 45 } }))[0]).toMatch(/comes before/);
  });
  it('the grid keeps 480 pieces', () => {
    const grid = { name: 'N', at: 0, piecesAt: 10, from: { databases: 32, each: 15, at: 20, eachAt: 30, year: '2021' }, to: { databases: 96, each: 5, at: 50, eachAt: 60, year: '2023', yearAt: 40 }, sameAt: 70 };
    expect(drawerProblems(story({ grid }))).toEqual([]);
    expect(checkDrawers(story({ grid }), { pieces: 480 })).toEqual([]);
    expect(checkDrawers(story({ grid }), { pieces: 481 })[0]).toMatch(/STORY CHECK/);
    expect(drawerProblems(story({ grid: { ...grid, to: { ...grid.to, databases: 95 } } })).join()).toMatch(/must not change/);
    expect(drawerWindows(story({ grid })).some((w) => w.from === 50)).toBe(true);
  });
});

describe('build: ShardFlow / DrawerStory specs', () => {
  const words = 'We add a fourth drawer and then we count off again so almost everyone moves and that is a lot of work for one shop'.split(' ').map((w, i) => ({ w, start: 0.2 + i * 0.6, end: 0.6 + i * 0.6 }));
  const input = (custom: string, props: Record<string, unknown>, ex?: Record<string, unknown>): BuildInput => ({
    episode: { id: 'ep99-test', title: 'T', series: 'S', chapters: [] }, script: [{ id: 'S01', title: 'Grow', chapter: null, audioNone: false, words: words.length }],
    specs: { S01: { id: 'S01', type: 'custom', custom, props, ...(ex ? { expect: ex } : {}) } }, alignment: { scenes: [{ id: 'S01', duration: 17, words }] }, options: { draft: true },
  } as unknown as BuildInput);
  const events = [{ id: 'g', at: 'We add a fourth', kind: 'grow', how: 'recount', move_at: 'count off again' }];
  it('resolves anchors and runs the story checks', () => {
    expect(buildEpisode(input('ShardFlow', { events }, { moved: [{ event: 'g', items: [4, 5, 6, 7, 8, 9, 10, 11, 12], each: 3 }], on: [{ item: 4, shard: 1, at: 'count off again' }, { item: 4, shard: 4, at: 'scene_end' }] })).errors).toEqual([]);
    expect(buildEpisode(input('ShardFlow', { events }, { moved: [{ event: 'g', items: [10, 11, 12] }] })).errors.join()).toMatch(/STORY CHECK failed/);
  });
  it('typos and empty scenes are rejected; tags may be 46 characters long', () => {
    const ok = (custom: string, props: unknown) => SceneSpecSchema.safeParse({ id: 'S01', type: 'custom', custom, props }).success;
    expect(ok('ShardFlow', {})).toBe(true);
    expect(ok('ShardFlow', { events: [{ id: 'g', at: 'x', kind: 'grow', how: 'folder' }] })).toBe(false);
    expect(ok('ShardFlow', { evnts: [] })).toBe(false);
    expect(ok('DrawerStory', {})).toBe(false);
    expect(ok('ShardFlow', { tags: [{ text: 'copies = same data, shards = different data', at: 'x' }] })).toBe(true);
    expect(ok('ReplicaFlow', { init: { p: 9, r1: 9, r2: 9 }, tags: [{ text: 'copies = same data, shards = different data', at: 'x' }] })).toBe(false);
  });
});
