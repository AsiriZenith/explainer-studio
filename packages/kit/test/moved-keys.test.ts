// TASK-022: NetworkGraph "moved N / total" for ipHash pool changes (S01, S03) - counted from the simulation.
import { describe, expect, it } from 'vitest';
import { simulate } from '../src/network/simulate';
import { movedKeysAt, poolMoves } from '../src/network/queries';
import type { SimInput, SimNode } from '../src/network/types';
import { BASE_NODES } from '../src/dev/scenarios';

// EP02 S03: four users (EP01's toy hash = IPv4 octet sum), three servers, s3 leaves: mod 3 -> mod 2.
const IPS = ['203.0.113.10', '203.0.113.21', '203.0.113.35', '203.0.113.12'];
const servers = BASE_NODES.filter((n) => n.kind !== 'client');
const users: SimNode[] = IPS.map((ip, i) => ({ id: `u${i + 1}`, kind: 'client', label: `User ${'ABCD'[i]}`, ip } as SimNode));
const nodes = [...users, ...servers];
const reqs = (from: number) => users.map((c, i) => ({ id: `q${from}-${i}`, clientId: c.id, startFrame: from + i * 30 }));
const input = (leave = true): SimInput => ({ nodes, algorithm: 'ipHash', requests: [...reqs(0), ...reqs(400)], poolEvents: leave ? [{ frame: 300, nodeId: 's3', action: 'leave' }] : [] });

describe('moved keys from the ipHash simulation', () => {
  it('S03: three of the four users point at a different server when s3 leaves (toy hash sums 326, 337, 351, 328)', () => {
    const s = simulate(input());
    const m = poolMoves(s);
    expect(m).toHaveLength(4);
    expect(m.filter((x) => x.moved).map((x) => x.client).sort()).toEqual(['u1', 'u3', 'u4']);
    expect(m.find((x) => x.client === 'u2')!.moved).toBe(false);
    for (const x of m) expect(x.to).not.toBe('s3');
  });
  it('the counter ticks as each user re-resolves and ends at 3 / 4', () => {
    const s = simulate(input());
    expect(movedKeysAt(s, 299)).toEqual({ n: 0, total: 4 });
    expect(movedKeysAt(s, 100000)).toEqual({ n: 3, total: 4 });
    const seen = [0, 1, 2, 3].map((k) => movedKeysAt(s, 400 + k * 30 + 200).n);
    expect(seen[seen.length - 1]).toBe(3);
    expect(seen).toEqual([...seen].sort((a, b) => a - b));
  });
  it('no pool event, no counter', () => {
    expect(poolMoves(simulate(input(false)))).toEqual([]);
    expect(movedKeysAt(simulate(input(false)), 999)).toEqual({ n: 0, total: 0 });
  });
});

// the spec layer: show.moved_counter + expect.keys_moved (S03)
import { buildEpisode } from '../src/spec/build';
const T3 = 'Take a hash. Now one server leaves. Look at the keys now. Three of the four point elsewhere.';
const al3 = { scenes: [{ id: 'S03', duration: 14, words: T3.split(' ').map((w, i) => ({ w, start: 0.4 + i * 0.5, end: 0.4 + i * 0.5 + 0.4 })) }] };
const g3 = (expectOver: any = {}) => ({
  id: 'S03', type: 'graph', chapter: 1, algorithm: 'ipHash', lead: 15, tail: 30,
  nodes: [{ id: 'c1', ip: '203.0.113.10' }, { id: 'c2', ip: '203.0.113.21' }, { id: 'c3', ip: '203.0.113.35' }, { id: 'c4', kind: 'client', label: 'User D', ip: '203.0.113.12', pos: { x: 300, y: 860 } }, { id: 'lb' }, { id: 's1' }, { id: 's2' }, { id: 's3' }],
  traffic: [
    { id: 'a1', client: 'c1', at: 'Take a hash' }, { id: 'a2', client: 'c2', at: 'Take a hash @+8' }, { id: 'a3', client: 'c3', at: 'Take a hash @+16' }, { id: 'a4', client: 'c4', at: 'Take a hash @+24' },
    { id: 'b1', client: 'c1', at: 'Look at the keys' }, { id: 'b2', client: 'c2', at: 'Look at the keys @+20' }, { id: 'b3', client: 'c3', at: 'Look at the keys @+40' }, { id: 'b4', client: 'c4', at: 'Look at the keys @+60' },
  ],
  pool_events: [{ at: 'one server leaves', node: 's3', action: 'leave' }],
  show: { hash_chip: true, client_ips: true, orbs: true, moved_counter: { at: 'Look at the keys' } },
  expect: { keys_moved: [{ min: 3, max: 3 }], ...expectOver },
});
const mk3 = (spec: any) => buildEpisode({
  episode: { id: 'ep99-test', title: 'Test', series: 'S', chapters: [{ no: '01', title: 'One' }] },
  script: [{ id: 'S03', title: 'T', chapter: 1, audioNone: false, words: T3.split(' ').length }], specs: { S03: spec }, alignment: al3, options: { draft: true },
});
describe('S03 spec: moved counter + keys_moved check', () => {
  it('builds and the check passes for the true story (3 of 4)', () => {
    const r = mk3(g3());
    expect(r.errors).toEqual([]);
    expect((r.scenes!.scenes[0].graph as any).show.movedCounter).toMatchObject({ at: expect.any(Number) });
  });
  it('the build fails when the narration would claim a different number', () => {
    expect(mk3(g3({ keys_moved: [{ min: 4 }] })).errors.join()).toMatch(/3 of 4 user\(s\) move on pool event 0.*at least 4/);
  });
});
