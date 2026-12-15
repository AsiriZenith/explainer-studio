import { describe, expect, it } from 'vitest';
import { RING_SIZE, checkRing, lookupWalk, pointFor, ringArcs, ringPoints, simulateRing, stateIndexAt, toyHash } from '../src/ring';
import { EP02_KEYS, EP02_S05, EP02_S06, EP02_S07, EP02_S08, EP02_S09, ep02Servers } from '../src/dev/ringScenarios';

const pct = (s: Record<string, number>, id: string) => Math.round(s[id] * 100);

describe('toy hash and ring geometry', () => {
  it('is deterministic and in 0..99', () => {
    expect(toyHash('Server: 1')).toBe(toyHash('Server: 1'));
    for (const k of EP02_KEYS) expect(toyHash(k)).toBeGreaterThanOrEqual(0), expect(toyHash(k)).toBeLessThan(RING_SIZE);
  });
  it('wraps 99 → 0: a key past the last point belongs to the first point', () => {
    const pts = ringPoints([{ id: 'a', label: 'A', count: 1 }]);
    expect(pointFor([{ hash: 10, name: 'p', server: 'a', n: 1 }, { hash: 50, name: 'q', server: 'b', n: 1 }], 99).server).toBe('a');
    expect(pointFor([{ hash: 10, name: 'p', server: 'a', n: 1 }, { hash: 50, name: 'q', server: 'b', n: 1 }], 50).server).toBe('b'); // a key ON a point belongs to it
    expect(pts).toHaveLength(1);
    const walk = lookupWalk({ points: [{ hash: 10, name: 'p', server: 'a', n: 1 }, { hash: 50, name: 'q', server: 'b', n: 1 }] } as never, 90);
    expect(walk.point.hash).toBe(10);
    expect(walk.distance).toBe(20);
  });
  it('arcs: lengths sum to 100, one point owns the whole ring, ties give the later point an empty arc', () => {
    const s = EP02_S05; const st = simulateRing(s).states[0];
    expect(st.arcs.reduce((a, x) => a + x.length, 0)).toBe(100);
    expect(ringArcs([{ hash: 7, name: 'x', server: 'a', n: 1 }])[0].length).toBe(100);
    const tie = ringArcs([{ hash: 7, name: 'a', server: 'a', n: 1 }, { hash: 7, name: 'b', server: 'b', n: 1 }, { hash: 40, name: 'c', server: 'c', n: 1 }]);
    expect(tie.map((a) => a.length)).toEqual([67, 0, 33]);
  });
});

describe('ring events', () => {
  it('crash moves only the dead server’s keys, all to the next server clockwise; the others stay', () => {
    const sim = simulateRing(EP02_S06);
    const [s0, s1] = sim.states;
    const dead = EP02_KEYS.filter((k) => s0.owner[k] === 's3');
    expect(s1.moved.map((m) => m.key).sort()).toEqual(dead.sort());
    for (const m of s1.moved) expect(m.to).toBe('s1'); // Server 3 (21) → next clockwise point is Server 1 (69)
    for (const k of EP02_KEYS.filter((k) => s0.owner[k] !== 's3')) expect(s1.owner[k]).toBe(s0.owner[k]);
    expect(s1.crashed).toEqual(['s3']);
  });
  it('join moves only one slice (all keys that move go to the new server, from one old owner)', () => {
    const [s0, s1] = simulateRing(EP02_S07).states;
    expect(new Set(s1.moved.map((m) => m.to))).toEqual(new Set(['s4']));
    expect(new Set(s1.moved.map((m) => m.from)).size).toBe(1);
    for (const k of EP02_KEYS) if (!s1.moved.some((m) => m.key === k)) expect(s1.owner[k]).toBe(s0.owner[k]);
    expect(Object.keys(s1.handoff)).toEqual(['s4']);
  });
  it('vnodes even out the shares; weight 2 doubles the points and about doubles the share', () => {
    const sim = simulateRing(EP02_S09);
    const spread = (s: Record<string, number>) => Math.max(...['s1', 's2', 's3'].map((i) => s[i])) - Math.min(...['s1', 's2', 's3'].map((i) => s[i]));
    expect(spread(sim.states[1].share)).toBeLessThan(spread(sim.states[0].share) / 2);
    expect(sim.states[1].points).toHaveLength(24);
    expect(sim.states[2].points).toHaveLength(32);
    expect(pct(sim.states[2].share, 's3')).toBe(50);
    expect(pct(sim.states[2].share, 's1')).toBe(25);
  });
  it('a failed weighted server hands its arcs to more than one neighbour', () => {
    const st = simulateRing(EP02_S09).states[3];
    expect(Object.keys(st.handoff).sort()).toEqual(['s1', 's2']);
  });
  it('unknown / invalid events throw', () => {
    expect(() => simulateRing({ servers: ep02Servers(), keys: [], events: [{ id: 'x', kind: 'crash', server: 'nope' }] })).toThrow();
    expect(() => simulateRing({ servers: ep02Servers(), keys: [], events: [{ id: 'x', kind: 'join', server: 's1' }] })).toThrow();
  });
  it('stateIndexAt maps frames to states', () => { expect(stateIndexAt([30, 90], 29)).toBe(0); expect(stateIndexAt([30, 90], 30)).toBe(1); expect(stateIndexAt([30, 90], 500)).toBe(2); });
});

describe('EP02 toy scenario numbers (the scripts speak these)', () => {
  it('S05: all three servers own keys', () => { const s = simulateRing(EP02_S05).states[0]; expect(s.keyCount).toMatchObject({ s1: 6, s2: 2, s3: 4 }); });
  it('S06: ring moves 4 of 12; mod N (3 → 2 servers) would move 8', () => {
    const s = simulateRing(EP02_S06).states[1];
    expect([s.moved.length, s.modN.moved.length]).toEqual([4, 8]);
  });
  it('S07: ring moves 3 of 12; mod N (3 → 4 servers) would move 8', () => {
    const s = simulateRing(EP02_S07).states[1];
    expect([s.moved.length, s.modN.moved.length]).toEqual([3, 8]);
  });
  it('S08: Server 1 owns 48 %, Server 2 19 %, Server 3 33 %', () => {
    const s = simulateRing(EP02_S08).states[0];
    expect(['s1', 's2', 's3'].map((i) => pct(s.share, i))).toEqual([48, 19, 33]);
  });
  it('S09: shares 41/30/29 with 8 points each, 25/25/50 with Server 3 at weight 2', () => {
    const sim = simulateRing(EP02_S09);
    expect(['s1', 's2', 's3'].map((i) => pct(sim.states[1].share, i))).toEqual([41, 30, 29]);
    expect(['s1', 's2', 's3'].map((i) => pct(sim.states[2].share, i))).toEqual([25, 25, 50]);
  });
});

describe('HashRing story checks', () => {
  const sim = simulateRing(EP02_S06);
  it('keys_moved / mod_n_moved pass and fail', () => {
    expect(checkRing(sim, [60], 300, { keys_moved: [{ event: 'crash', min: 3, max: 5 }], mod_n_moved: [{ event: 'crash', min: 7 }] })).toEqual([]);
    expect(checkRing(sim, [60], 300, { keys_moved: [{ event: 'crash', max: 2 }] })[0]).toMatch(/4 key\(s\) move on "crash".*at most 2/);
    expect(checkRing(sim, [60], 300, { mod_n_moved: [{ event: 'crash', max: 3 }] })[0]).toMatch(/mod N would move 8/);
    expect(checkRing(sim, [60], 300, { keys_moved: [{ event: 'nope' }] })[0]).toMatch(/no ring event/);
  });
  it('owner_of looks at every state on screen in the window', () => {
    // a9 is Server 3's before the crash (f60) and Server 1's after
    expect(checkRing(sim, [60], 300, { owner_of: [{ key: 'a9', server: 's3', window: [0, 50] }] }, { owner_of: [[0, 50]] })).toEqual([]);
    expect(checkRing(sim, [60], 300, { owner_of: [{ key: 'a9', server: 's1' }] }, { owner_of: [[100, 200]] })).toEqual([]);
    expect(checkRing(sim, [60], 300, { owner_of: [{ key: 'a9', server: 's1' }] }, { owner_of: [[0, 200]] })[0]).toMatch(/a9 is owned by s3 in ring state 0/);
  });
  it('arc_share is in percent', () => {
    const s8 = simulateRing(EP02_S08);
    expect(checkRing(s8, [], 300, { arc_share: [{ server: 's1', min: 45, max: 50 }] })).toEqual([]);
    expect(checkRing(s8, [], 300, { arc_share: [{ server: 's1', max: 40 }] })[0]).toMatch(/s1 owns 48% of the ring.*at most 40/);
    expect(checkRing(s8, [], 300, { arc_share: [{ server: 'zz', min: 1 }] })[0]).toMatch(/no server "zz"/);
  });
});
