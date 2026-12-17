import { describe, expect, it } from 'vitest';
import { checkCache, simulateCache, type CacheEventInput } from '../src/cache';

const keys = (s: { order: Array<{ key: string }> }) => s.order.map((e) => e.key);
const rd = (id: string, key: string): CacheEventInput => ({ id, kind: 'read', key });

describe('cache simulation (EP03 numbers the scripts speak)', () => {
  it('S04: shoe miss, shoe hit, hat miss, shoe hit → hits 2 / 4', () => {
    const sim = simulateCache({ slots: 3, evict: 'lru', db: { shoe: '$40', hat: '$12' }, events: [rd('r1', 'shoe'), rd('r2', 'shoe'), rd('r3', 'hat'), rd('r4', 'shoe')] });
    expect(sim.states.slice(1).map((s) => s.hit)).toEqual([false, true, false, true]);
    const last = sim.states[4];
    expect([last.hits, last.reads]).toEqual([2, 4]);
    expect(keys(last)).toEqual(['shoe', 'hat']); // the last hit moved shoe to the front
    expect(sim.states[1].served).toBe('$40');
  });

  it('S09: cap 3, read shoe, hat, bag, shoe, cap → hat is evicted', () => {
    const sim = simulateCache({ slots: 3, evict: 'lru', db: { shoe: '$40', hat: '$12', bag: '$25', cap: '$9' }, events: ['shoe', 'hat', 'bag', 'shoe', 'cap'].map((k, i) => rd(`r${i}`, k)) });
    expect(sim.states.map((s) => s.evicted)).toEqual([null, null, null, null, null, 'hat']);
    expect(keys(sim.states[3])).toEqual(['bag', 'hat', 'shoe']);
    expect(keys(sim.states[4])).toEqual(['shoe', 'bag', 'hat']);
    expect(keys(sim.states[5])).toEqual(['cap', 'shoe', 'bag']);
  });

  it('S09 as voiced: cache_init in read order (bag newest), then shoe, cap → hat is evicted', () => {
    const sim = simulateCache({ slots: 3, evict: 'lru', db: { shoe: '$40', hat: '$12', bag: '$25', cap: '$9' }, cacheInit: [{ key: 'bag' }, { key: 'hat' }, { key: 'shoe' }], events: [rd('r1', 'shoe'), rd('r2', 'cap')] });
    expect(keys(sim.states[1])).toEqual(['shoe', 'bag', 'hat']);
    expect(sim.states[2].evicted).toBe('hat');
    expect(keys(sim.states[2])).toEqual(['cap', 'shoe', 'bag']);
  });

  it('S11: cap 3, reads A, B, C, B, D → A is evicted', () => {
    const sim = simulateCache({ slots: 3, evict: 'lru', db: { A: '1', B: '2', C: '3', D: '4' }, events: ['A', 'B', 'C', 'B', 'D'].map((k, i) => rd(`r${i}`, k)) });
    expect(sim.states[5].evicted).toBe('A');
    expect(keys(sim.states[5])).toEqual(['D', 'B', 'C']);
  });

  it('fifo does not reorder on a hit: the same S09 trace evicts shoe', () => {
    const sim = simulateCache({ slots: 3, evict: 'fifo', db: { shoe: '$40', hat: '$12', bag: '$25', cap: '$9' }, events: ['shoe', 'hat', 'bag', 'shoe', 'cap'].map((k, i) => rd(`r${i}`, k)) });
    expect(sim.states[5].evicted).toBe('shoe');
  });

  it('S06: db 40 → 35 with no invalidation: the next read serves $40 (stale); after delete the next read misses and serves $35', () => {
    const base = { slots: 3, evict: 'lru' as const, db: { shoe: '$40' }, cacheInit: [{ key: 'shoe' }] };
    const a = simulateCache({ ...base, events: [{ id: 'w', kind: 'write', key: 'shoe', value: '$35', mode: 'db_only' }, rd('r', 'shoe')] });
    expect(a.states[1].stale).toEqual(['shoe']);
    expect(a.states[2].hit).toBe(true);
    expect(a.states[2].served).toBe('$40');
    expect(a.states[2].servedStale).toBe(true);
    const b = simulateCache({ ...base, events: [{ id: 'w', kind: 'write', key: 'shoe', value: '$35', mode: 'cache_aside_delete' }, rd('r', 'shoe')] });
    expect(b.states[1].removed).toBe('shoe');
    expect(b.states[1].stale).toEqual([]);
    expect(b.states[2].hit).toBe(false);
    expect(b.states[2].served).toBe('$35');
    expect(b.states[2].order).toEqual([{ key: 'shoe', value: '$35' }]);
  });

  it('TTL expire removes the entry; the next read misses and loads the new price', () => {
    const sim = simulateCache({ slots: 3, evict: 'lru', db: { shoe: '$40' }, cacheInit: [{ key: 'shoe' }], events: [{ id: 'w', kind: 'write', key: 'shoe', value: '$35', mode: 'db_only' }, { id: 'x', kind: 'expire', key: 'shoe' }, rd('r', 'shoe')] });
    expect(sim.states[2].removed).toBe('shoe');
    expect(sim.states[3].served).toBe('$35');
    expect(sim.states[3].stale).toEqual([]);
  });

  it('write-through keeps cache and database equal (2 writes); write-back leaves the database behind but is not stale', () => {
    const wt = simulateCache({ slots: 3, evict: 'lru', db: { shoe: '$40' }, cacheInit: [{ key: 'shoe' }], events: [{ id: 'w', kind: 'write', key: 'shoe', value: '$35', mode: 'write_through' }] }).states[1];
    expect(wt.order[0]).toEqual({ key: 'shoe', value: '$35' });
    expect(wt.db.shoe).toBe('$35');
    expect([wt.cacheWrites, wt.dbWrites]).toEqual([1, 1]);
    expect(wt.stale).toEqual([]);
    const wb = simulateCache({ slots: 3, evict: 'lru', db: { shoe: '$40' }, cacheInit: [{ key: 'shoe' }], events: [{ id: 'w', kind: 'write', key: 'shoe', value: '$35', mode: 'write_back' }] }).states[1];
    expect(wb.db.shoe).toBe('$40');
    expect(wb.pending).toEqual({ shoe: '$35' });
    expect(wb.stale).toEqual([]);
  });

  it('reset restores the start (replay beat)', () => {
    const sim = simulateCache({ slots: 3, evict: 'lru', db: { shoe: '$40' }, cacheInit: [{ key: 'shoe' }], events: [{ id: 'w', kind: 'write', key: 'shoe', value: '$35', mode: 'db_only' }, { id: 'z', kind: 'reset' }] });
    expect(sim.states[2].db.shoe).toBe('$40');
    expect(sim.states[2].stale).toEqual([]);
  });

  it('a read of a key that is nowhere serves nothing and caches nothing', () => {
    const s = simulateCache({ slots: 2, evict: 'lru', db: {}, events: [rd('r', 'ghost')] }).states[1];
    expect([s.hit, s.served, s.order.length]).toEqual([false, null, 0]);
  });
});

describe('cache story checks', () => {
  const sim = simulateCache({ slots: 3, evict: 'lru', db: { shoe: '$40' }, cacheInit: [{ key: 'shoe' }], events: [{ id: 'w', kind: 'write', key: 'shoe', value: '$35', mode: 'db_only' }, rd('r', 'shoe')] });
  const frames = [100, 200];
  it('passes a true story', () => {
    expect(checkCache(sim, frames, frames, 400, { hits: [{ min: 1, max: 1 }], served: [{ event: 'r', value: '$40' }], stale: [{ key: 'shoe', window: [210, 300] }], cache_has: [{ key: 'shoe', value: '$40' }], evicted: [{ event: 'r', key: null }] }, { stale: [[210, 300]] })).toEqual([]);
  });
  it('fails a wrong story with a readable message', () => {
    const m = checkCache(sim, frames, frames, 400, { served: [{ event: 'r', value: '$35' }], hits: [{ max: 0 }], stale: [{ key: 'shoe', is: false, window: [210, 300] }], evicted: [{ event: 'r', key: 'hat' }] }, { stale: [[210, 300]] });
    expect(m).toHaveLength(4);
    expect(m.join('\n')).toMatch(/served "\$40", expected "\$35"|is served "\$40"/);
  });
  it('unknown event is reported', () => {
    expect(checkCache(sim, frames, frames, 400, { served: [{ event: 'nope', value: 'x' }] })[0]).toMatch(/no cache event "nope"/);
  });
});
