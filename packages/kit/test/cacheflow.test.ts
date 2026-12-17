import { describe, expect, it } from 'vitest';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { buildCache, cacheWindows, counterAt, eventSpacingProblems, layoutAt, staleAt, type CacheFlowProps } from '../src/custom/cacheModel';
import { SceneSpecSchema } from '../src/spec/schema';

const base: CacheFlowProps = { slots: 3, evict: 'lru', db: { shoe: '$40', hat: '$12', cap: '$9' }, cacheInit: [], events: [], steps: [], focus: [], notes: [], hue: '#1fd1b2' };
const S04: CacheFlowProps = { ...base, counter: { at: 0, pulses: [] }, events: [
  { id: 'r1', at: 30, kind: 'read', key: 'shoe' }, { id: 'r2', at: 200, kind: 'read', key: 'shoe' }, { id: 'r3', at: 300, kind: 'read', key: 'hat' }, { id: 'r4', at: 470, kind: 'read', key: 'shoe' }] };

describe('CacheFlow model', () => {
  it('is registered with a timeline hook', () => {
    expect(CUSTOM_COMPONENTS.CacheFlow).toBeTruthy();
    expect(CUSTOM_TIMELINES.CacheFlow).toBeTruthy();
  });
  it('S04 counter reads hits 2 / 4 at the end and counts live', () => {
    const m = buildCache(S04);
    expect(counterAt(m, 100)).toEqual({ hits: 0, reads: 1 });
    expect(counterAt(m, 230)).toEqual({ hits: 1, reads: 2 });
    expect(counterAt(m, 600)).toEqual({ hits: 2, reads: 4 });
    expect(eventSpacingProblems(m)).toEqual([]);
  });
  it('rejects events closer than the previous animation', () => {
    const m = buildCache({ ...S04, events: [{ id: 'a', at: 30, kind: 'read', key: 'shoe' }, { id: 'b', at: 60, kind: 'read', key: 'hat' }] });
    expect(eventSpacingProblems(m)[0]).toMatch(/event b/);
  });
  it('layout: a miss drops a card in; a full cache slides the oldest out', () => {
    const m = buildCache({ ...base, cacheInit: [{ key: 'shoe' }, { key: 'hat' }, { key: 'cap' }], db: { shoe: '$40', hat: '$12', cap: '$9', bag: '$25' }, events: [{ id: 'r', at: 0, kind: 'read', key: 'bag' }] });
    const mid = layoutAt(m, m.cacheFrames[0] + 10);
    expect(mid.cards.find((c) => c.key === 'cap')).toMatchObject({ to: null, evicted: true });
    expect(mid.cards.find((c) => c.key === 'bag')).toMatchObject({ from: null, to: 0 });
    expect(layoutAt(m, m.cacheFrames[0] + 50).cards.map((c) => c.key)).toEqual(['bag', 'shoe', 'hat']);
  });
  it('stale: the OLD copy shows after the database changes, and ends after a TTL expiry', () => {
    const m = buildCache({ ...base, db: { shoe: '$40' }, cacheInit: [{ key: 'shoe' }], ttl: { key: 'shoe', at: 200, until: 320 }, events: [{ id: 'w', at: 20, kind: 'write', key: 'shoe', value: '$35', mode: 'db_only' }] });
    expect(staleAt(m, 10)).toEqual([]);
    expect(staleAt(m, 100).map((s) => s.key)).toEqual(['shoe']);
    expect(staleAt(m, 400)).toEqual([]);
    expect(m.events.map((e) => e.id)).toEqual(['w', 'ttl_shoe']);
  });
  it('timeline lists a window per event', () => {
    expect(cacheWindows(S04).length).toBeGreaterThanOrEqual(5);
  });
  it('spec schema accepts a CacheFlow scene and rejects a typo', () => {
    const ok = { id: 'S04', type: 'custom', custom: 'CacheFlow', captions: 'off', props: { db: { shoe: '$40' }, events: [{ id: 'r1', at: 'x', kind: 'read', key: 'shoe' }] } };
    expect(SceneSpecSchema.safeParse(ok).success).toBe(true);
    expect(SceneSpecSchema.safeParse({ ...ok, props: { ...ok.props, slotz: 3 } }).success).toBe(false);
  });
});

import { loadAt, LOAD_FRAMES, LOAD_START } from '../src/custom/cacheModel';
import { simulateCache } from '../src/cache';

describe('hook scene (TASK-031): direct reads + database load bar', () => {
  it('a direct read does not touch the cache and counts no read', () => {
    const sim = simulateCache({ slots: 3, evict: 'lru', db: { shoe: '$40' }, events: [{ id: 'd1', kind: 'direct', key: 'shoe' }, { id: 'r1', kind: 'read', key: 'shoe' }] });
    expect(sim.states[1].order).toEqual([]);
    expect(sim.states[1].served).toBe('$40');
    expect(sim.states[1].reads).toBe(0);
    expect(sim.states[2].hit).toBe(false);
  });
  it('the load bar eases between steps and holds', () => {
    const load = [{ at: 100, to: 0.9 }, { at: 400, to: 0.2 }];
    expect(loadAt(load, 0)).toBe(LOAD_START);
    expect(loadAt(load, 100 + LOAD_FRAMES / 2)).toBeCloseTo((LOAD_START + 0.9) / 2, 5);
    expect(loadAt(load, 100 + LOAD_FRAMES)).toBeCloseTo(0.9, 5);
    expect(loadAt(load, 399)).toBeCloseTo(0.9, 5);
    expect(loadAt(load, 400 + LOAD_FRAMES + 5)).toBeCloseTo(0.2, 5);
    expect(loadAt(undefined, 50)).toBe(LOAD_START);
  });
  it('model: a direct event animates for 92 frames', () => {
    const p = { slots: 3, evict: 'lru', db: { shoe: '$40' }, cacheInit: [], events: [{ id: 'd1', at: 10, kind: 'direct', key: 'shoe' }], steps: [], focus: [], notes: [], hue: '' } as CacheFlowProps;
    expect(buildCache(p).times[0].dur).toBe(92);
  });
});
