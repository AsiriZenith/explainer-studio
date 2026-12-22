// TASK-034 (EP03 v2): FridgeStory (the kitchen picture) and the CacheFlow additions (stops, flush, echo, cold, pulses, tags).
import { describe, expect, it } from 'vitest';
import { simulateCache } from '../src/cache';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { buildCache, cacheWindows, eventSpacingProblems, servedShown, staleAt, staleSinceAt, waitHide, warpTime, type CacheFlowEvent, type CacheFlowProps } from '../src/custom/cacheModel';
import {
  FIX_TRIP, checkShelves, fridgeWindows, rushLoad, rushProblems, rushStocked, shelfOrder, shelfProblems, stockedAt, tripAt, tripFrames, tripProblems,
  type FridgeRush, type FridgeShelves, type FridgeStoryProps, type FridgeTrip,
} from '../src/custom/fridgeModel';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { SceneSpecSchema } from '../src/spec/schema';

const trip = (trips: FridgeTrip['trips']): FridgeTrip => ({ homeAt: 0, fridgeAt: 10, storeAt: 20, trips, rename: {}, glow: [] });
const shelves: FridgeShelves = {
  at: 0, items: [{ name: 'milk', note: 'today', at: 5 }, { name: 'cheese', note: 'yesterday', at: 10 }, { name: 'jam', note: '3 weeks ago', at: 15 }],
  newcomer: { name: 'juice', at: 40 }, oldestAt: 60, leaveAt: 80, cache: { at: 140, items: ['shoe', 'hat', 'bag'], newcomer: 'cap', newcomerAt: 180, fullAt: 200, leaveAt: 220, evictedAt: 260 },
};
const rush: FridgeRush = { at: 0, emptyAt: 50, goAt: 100, rename: { fridge: { text: 'Cache', at: 200 } }, expireAt: 260, hitAt: 300, fixAt: 500, count: 6 };

describe('FridgeStory model', () => {
  it('is registered with a timeline hook', () => { expect(CUSTOM_COMPONENTS.FridgeStory).toBeTruthy(); expect(CUSTOM_TIMELINES.FridgeStory).toBeTruthy(); });
  it('the trip to the store is the long one; the dot carries something only on the way back', () => {
    expect(tripFrames('store')).toBeGreaterThan(2 * tripFrames('fridge'));
    expect(tripAt('store', 25)).toMatchObject({ a: 'home', b: 'store', carrying: false });
    expect(tripAt('store', 90)).toMatchObject({ a: 'store', b: 'home', carrying: true });
    expect(tripAt('stock', tripFrames('stock'))).toMatchObject({ b: 'fridge', u: 1 });
    expect(tripAt('fridge', tripFrames('fridge') + 1)).toBeNull();
  });
  it('rejects overlapping trips and taking milk from an empty fridge', () => {
    expect(tripProblems(trip([{ at: 0, kind: 'store' }, { at: 60, kind: 'stock' }]))[0]).toMatch(/before trip 1/);
    expect(tripProblems(trip([{ at: 0, kind: 'fridge' }]))[0]).toMatch(/fridge is empty/);
    const ok = trip([{ at: 0, kind: 'store' }, { at: 120, kind: 'stock' }, { at: 220, kind: 'fridge' }]);
    expect(tripProblems(ok)).toEqual([]);
    expect(stockedAt(ok)).toBe(120 + tripFrames('stock'));
  });
  it('shelves: the longest untouched item leaves, the new one comes in', () => {
    expect(shelfOrder(['shoe', 'hat', 'bag'], 'cap', true)).toEqual(['cap', 'shoe', 'hat']);
    expect(shelfProblems(shelves)).toEqual([]);
    expect(shelfProblems({ ...shelves, leaveAt: 120 })[0]).toMatch(/before the new item is in/);
    expect(checkShelves(shelves, { leaves: 'jam', evicted: 'bag' })).toEqual([]);
    expect(checkShelves(shelves, { leaves: 'milk' })[0]).toMatch(/"jam"/);
  });
  it('stampede: the database is loaded only during the rush, the copy is back after the one trip', () => {
    expect(rushLoad(rush, 299)).toBe(0);
    expect(rushLoad(rush, 450)).toBe(1);
    expect(rushLoad(rush, 560)).toBeLessThan(0.2);
    expect([10, 60, 210, 270, 500 + FIX_TRIP.back].map((f) => rushStocked(rush, f))).toEqual([true, false, true, false, true]);
    expect(rushProblems(rush)).toEqual([]);
    expect(rushProblems({ ...rush, hitAt: 240 })[0]).toMatch(/hit_at/);
  });
  it('the lint sees every beat', () => {
    const p: FridgeStoryProps = { trip: trip([{ at: 100, kind: 'store' }]), shelves, rush, pills: [], tags: [{ text: 'keep a copy close by', at: 700 }] };
    const w = fridgeWindows(p);
    for (const at of [100, 80, 300, 700]) expect(w.some((x) => x.from === at)).toBe(true);
  });
});

describe('CacheFlow additions', () => {
  const base: CacheFlowProps = { slots: 3, evict: 'lru', db: { shoe: '$40', hat: '$12' }, cacheInit: [], events: [], steps: [], focus: [], notes: [], hue: '#1fd1b2' };
  const ev: CacheFlowEvent = { id: 'r', at: 100, kind: 'read', key: 'shoe', stops: { onward: 200, back: 300, answer: 400 } };
  it('a read with stops rests until its words, then goes on; without stops nothing changes', () => {
    expect(warpTime(ev, 24)).toBe(24);
    expect(warpTime(ev, 99)).toBe(24);
    expect(warpTime(ev, 199)).toBe(50);
    expect(warpTime(ev, 299)).toBe(77);
    expect(warpTime(ev, 300 + 33)).toBe(110);
    expect([0, 30, 110].map((t) => warpTime({ ...ev, stops: undefined }, t))).toEqual([0, 30, 110]);
  });
  it('the cache fills when the copy arrives, and the next event waits for the whole trip', () => {
    const m = buildCache({ ...base, events: [ev, { id: 'r2', at: 420, kind: 'read', key: 'hat' }] });
    expect(m.cacheFrames[0]).toBeGreaterThan(300);
    expect(m.cacheFrames[0]).toBeLessThan(400);
    expect(eventSpacingProblems(m)[0]).toMatch(/event r2/);
    expect(waitHide(ev, 150).back).toBe(1);
    expect(waitHide(ev, 250).answer).toBe(1);
    expect(waitHide(ev, 60)).toEqual({ back: 0, answer: 0 });
  });
  it('write_back with flush: the late write reaches the database; without it the database stays old', () => {
    const run = (flush: boolean) => simulateCache({ slots: 3, evict: 'lru', db: { shoe: '$40' }, events: [{ id: 'w', kind: 'write', key: 'shoe', value: '$35', mode: 'write_back', ...(flush ? { flush } : {}) }] }).states[1].db.shoe;
    expect(run(true)).toBe('$35');
    expect(run(false)).toBe('$40');
  });
  it('the OLD mark does not restart while the old price is being served', () => {
    const m = buildCache({ ...base, cacheInit: [{ key: 'shoe' }], events: [{ id: 'w', at: 50, kind: 'write', key: 'shoe', value: '$35', mode: 'db_only' }, { id: 'r', at: 300, kind: 'read', key: 'shoe' }] });
    const t = m.cacheFrames[1] + 5;
    expect(staleSinceAt(m, t)).toEqual([{ key: 'shoe', since: m.dbFrames[0] }]);
    expect(staleAt(m, t)[0].since).toBeGreaterThan(300);
  });
  it('the App box shows the price of the last finished read, grey when it was old, and a reset clears it', () => {
    const m = buildCache({ ...base, cacheInit: [{ key: 'shoe' }], events: [{ id: 'w', at: 50, kind: 'write', key: 'shoe', value: '$35', mode: 'db_only' }, { id: 'r', at: 200, kind: 'read', key: 'shoe' }, { id: 'z', at: 400, kind: 'reset' }] });
    expect(servedShown(m, 199)).toBeNull();
    expect(servedShown(m, 260)).toMatchObject({ value: '$40', stale: true });
    expect(servedShown(m, 410)).toBeNull();
  });
  it('the lint sees echo, cold tag, pulses and tags', () => {
    const w = cacheWindows({ ...base, echo: { items: [{ text: 'fridge', at: 10 }, { text: 'store', at: 40 }], until: 90 }, cold: { at: 120, until: 200 }, pulses: [{ at: 230, part: 'cache' }], tags: [{ text: 'check the fridge first', at: 260 }] });
    for (const at of [10, 40, 120, 230, 260]) expect(w.some((x) => x.from === at)).toBe(true);
  });
});

describe('build: FridgeStory / CacheFlow specs', () => {
  const TEXT = 'You want milk so you buy a carton once and the next glass takes seconds now an old copy leaves and it is gone for good today my friend';
  const words = TEXT.split(' ').map((w, i) => ({ w, start: 0.2 + i * 0.6, end: 0.6 + i * 0.6 }));
  const input = (custom: string, props: Record<string, unknown>, expect?: Record<string, unknown>): BuildInput => ({
    episode: { id: 'ep99-test', title: 'T', series: 'S', chapters: [] },
    script: [{ id: 'S01', title: 'Kitchen', chapter: null, audioNone: false, words: words.length }],
    specs: { S01: { id: 'S01', type: 'custom', custom, props, ...(expect ? { expect } : {}) } },
    alignment: { scenes: [{ id: 'S01', duration: 17, words }] },
    options: { draft: true },
  } as unknown as BuildInput);
  const shelf = { at: 'scene_start', items: [{ name: 'milk', note: 'today', at: 'You want' }, { name: 'cheese', note: 'yesterday', at: 'You want' }, { name: 'jam', note: '3 weeks ago', at: 'You want' }], newcomer: { name: 'juice', at: 'so you buy' }, oldest_at: 'an old copy', leave_at: 'leaves' };
  it('resolves anchors and runs the shelves check', () => {
    const r = buildEpisode(input('FridgeStory', { shelves: shelf }, { leaves: 'jam' }));
    expect(r.errors).toEqual([]);
    expect((r.scenes!.scenes[0].custom!.props as unknown as FridgeStoryProps).shelves!.leaveAt).toBeGreaterThan(0);
    expect(buildEpisode(input('FridgeStory', { shelves: shelf }, { leaves: 'milk' })).errors.join()).toMatch(/should leave the fridge/);
  });
  it('tags must not overlap; an empty scene and a typo are rejected', () => {
    const tags = [{ text: 'one', at: 'You want' }, { text: 'two', at: 'leaves' }];
    expect(buildEpisode(input('FridgeStory', { shelves: shelf, tags })).errors.join()).toMatch(/starts before tag "one" has gone/);
    const spec = (props: unknown) => ({ id: 'S01', type: 'custom', custom: 'FridgeStory', props });
    expect(SceneSpecSchema.safeParse(spec({})).success).toBe(false);
    expect(SceneSpecSchema.safeParse(spec({ shelves: { ...shelf, shelfs: 3 } })).success).toBe(false);
  });
  it('CacheFlow: stops only on reads, flush only on write_back, a note never meets a tag', () => {
    const cf = (events: unknown[], extra = {}) => buildEpisode(input('CacheFlow', { db: { shoe: '$40' }, cache_init: [{ key: 'shoe' }], events, ...extra })).errors.join();
    expect(cf([{ id: 'w', at: 'You want', kind: 'write', key: 'shoe', value: '$35', mode: 'db_only', flush: true }])).toMatch(/flush is only for write_back/);
    expect(cf([{ id: 'w', at: 'You want', kind: 'write', key: 'shoe', value: '$35', mode: 'db_only', stops: { back: 'leaves' } }])).toMatch(/stops are only for a read/);
    const wb = { id: 'w', at: 'You want', kind: 'write', key: 'shoe', value: '$35', mode: 'write_back' };
    expect(cf([wb], { crash_at: 'so you buy' })).toBe('');
    expect(cf([{ ...wb, flush: true }], { crash_at: 'so you buy' })).toMatch(/cannot also be lost/);
    expect(cf([{ id: 'r', at: 'leaves', kind: 'read', key: 'shoe' }], { crash_at: 'so you buy' })).toMatch(/after the cache has crashed/);
    expect(cf([], { notes: [{ at: 'You want', text: 'n' }], tags: [{ text: 't', at: 'milk' }] })).toMatch(/on screen together/);
  });
});
