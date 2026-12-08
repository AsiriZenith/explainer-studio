// TASK-011 unit + story tests: direct mode (capacity / queue / 503 / crash), ipHash pool change + carts, LB failover, new components' pure functions.
import { describe, expect, it } from 'vitest';
import { simulate } from '../src/network/simulate';
import { cartEvents, cartsAt, queuedAt, rejectedBy, vipHolderAt } from '../src/network/queries';
import { failoverTimeline, inPoolAt, BEAT_FRAMES } from '../src/network';
import type { SimInput, SimNode } from '../src/network/types';
import { BASE_NODES } from '../src/dev/scenarios';
import { rowFocusAt } from '../src/custom/CompareTable';
import { flipAngleAt } from '../src/custom/FlipCards';
import { parkAt, parkStartFor, PARK_FRAMES, PARK_LEFT_MARGIN } from '../src/pills/PillDeal';
import { stampLandedAt } from '../src/stamp/TitleStamp';

const clients: SimNode[] = [{ id: 'c1', kind: 'client', label: 'C1' }, { id: 'c2', kind: 'client', label: 'C2' }];
const direct = (n: number, every: number, extra: Partial<SimInput> = {}): SimInput => ({
  nodes: [...clients, { id: 's1', kind: 'server', label: 'Server' }], algorithm: 'roundRobin', routing: 'direct',
  server: { capacity: 4, queueLimit: 4, service: 60 },
  requests: Array.from({ length: n }, (_, i) => ({ id: `r${i + 1}`, clientId: `c${(i % 2) + 1}`, startFrame: every * i })), ...extra,
});

describe('direct mode (S01, S03)', () => {
  it('a slow trickle is served with no queue and no failures', () => {
    const s = simulate(direct(6, 40));
    expect(s.requests.every((r) => !r.failed)).toBe(true);
    expect(queuedAt(s, 's1', 100)).toEqual([]);
  });
  it('a flood fills capacity, then the queue, then 503s ("overloaded") — and the queue is never deeper than its limit', () => {
    const s = simulate(direct(40, 6));
    const rej = rejectedBy(s, 10_000);
    expect(rej.length).toBeGreaterThan(0);
    expect(rej.every((r) => r.failReason === 'overloaded')).toBe(true);
    for (let f = 0; f < 600; f += 10) expect(queuedAt(s, 's1', f).length).toBeLessThanOrEqual(4);
  });
  it('rejected list is newest first', () => {
    const rej = rejectedBy(simulate(direct(40, 6)), 10_000);
    for (let i = 1; i < rej.length; i++) expect(rej[i - 1].failedAt!).toBeGreaterThanOrEqual(rej[i].failedAt!);
  });
  it('a crash fails the in-flight requests, and later arrivals get serverDown', () => {
    const s = simulate(direct(12, 20, { stateEvents: [{ frame: 100, nodeId: 's1', type: 'crash' }] }));
    expect(s.requests.some((r) => r.failed && r.failReason === 'serverCrashed')).toBe(true);
    expect(s.requests.filter((r) => r.arrival > 100).every((r) => r.failed)).toBe(true);
  });
  it('is deterministic', () => {
    expect(JSON.stringify(simulate(direct(40, 6)))).toBe(JSON.stringify(simulate(direct(40, 6))));
  });
});

const hashNodes: SimNode[] = BASE_NODES.map((n, i) => (n.kind === 'client' ? { ...n, ip: ['203.0.113.10', '203.0.113.21', '203.0.113.35'][i % 3] } : n));
describe('ipHash pool change + carts (S09)', () => {
  const clientsOnly = hashNodes.filter((n) => n.kind === 'client');
  const reqs = (from: number) => clientsOnly.map((c, i) => ({ id: `q${from}-${i}`, clientId: c.id, startFrame: from + i * 30 }));
  const input: SimInput = {
    nodes: hashNodes, algorithm: 'ipHash', requests: [...reqs(0), ...reqs(400)],
    poolEvents: [{ frame: 300, nodeId: 's3', action: 'leave' }],
  };
  it('pool membership follows the events', () => {
    expect(inPoolAt(input.poolEvents!, 's3', 299)).toBe(true);
    expect(inPoolAt(input.poolEvents!, 's3', 300)).toBe(false);
  });
  it('the toy hash is the IPv4 octet sum mod the pool size (326 mod 3 = 2, then mod 2)', () => {
    const s = simulate(input);
    const a = s.requests.find((r) => r.hash?.ip === '203.0.113.10')!;
    expect(a.hash).toMatchObject({ sum: 326, poolSize: 3, index: 2 });
    const after = s.requests.filter((r) => r.hash?.poolSize === 2).map((r) => r.hash!.index);
    expect(after.length).toBe(3);
    expect(after).toEqual([326 % 2, 337 % 2, 351 % 2]);
  });
  it('a removed server receives nothing after it leaves', () => {
    const s = simulate(input);
    expect(s.requests.filter((r) => r.decision >= 300).every((r) => r.server !== 's3')).toBe(true);
  });
  it('a user who lands on a different server than their cart is reported as a miss; carts are only created on first serve', () => {
    const s = simulate(input);
    const ev = cartEvents(s);
    expect(ev.filter((e) => e.type === 'create').length).toBeGreaterThanOrEqual(3);
    expect(ev.some((e) => e.type === 'miss' || e.type === 'lost')).toBe(true);
    expect(cartsAt(s, 100).length).toBeGreaterThan(0);
  });
});

describe('LB failover (S12)', () => {
  const cfg = { active: 'lb1', standby: 'lb2', failAt: 478, heartbeat: { start: 360, every: 24, missLimit: 2, claimDelay: 30 }, until: 880 };
  it('beats before failAt are ok, later ones miss; the standby claims the VIP after missLimit misses + claimDelay', () => {
    const t = failoverTimeline(cfg);
    expect(t.beats.filter((b) => b.ok).every((b) => b.sent < 478)).toBe(true);
    const misses = t.beats.filter((b) => !b.ok);
    expect(t.detectAt).toBe(misses[1].landAt);
    expect(t.claimAt).toBe(t.detectAt + 30);
    expect(t.beats[0].landAt - t.beats[0].sent).toBe(BEAT_FRAMES);
  });
  it('the VIP holder flips exactly at claimAt', () => {
    const lbNodes: SimNode[] = [...clients, { id: 'lb1', kind: 'loadBalancer', label: 'LB 1' }, { id: 'lb2', kind: 'loadBalancer', label: 'LB 2' }, ...BASE_NODES.filter((n) => n.kind === 'server')];
    const s = simulate({ nodes: lbNodes, algorithm: 'roundRobin', failover: cfg, requests: Array.from({ length: 30 }, (_, i) => ({ id: `r${i}`, clientId: `c${(i % 2) + 1}`, startFrame: i * 28 })) });
    const claim = s.failover!.claimAt;
    expect(vipHolderAt(s, claim - 1)).toBe('lb1');
    expect(vipHolderAt(s, claim)).toBe('lb2');
    // requests sent to the dead LB before the claim fail with lbDown; after the claim they are served by lb2
    expect(s.requests.some((r) => r.failReason === 'lbDown')).toBe(true);
    expect(s.requests.filter((r) => r.start >= claim).every((r) => !r.failed && r.lb === 'lb2')).toBe(true);
  });
});

describe('new components: pure timing', () => {
  const rows = [
    { label: 'a', cells: [{ text: 'x', at: 100 }, { text: 'y', at: 200 }] },
    { label: 'b', cells: [{ text: 'x', at: 300 }, { text: 'y', at: 400 }] },
  ] as unknown as Parameters<typeof rowFocusAt>[0];
  it('CompareTable focus row: narrated row bright, others dim, all bright at the footer', () => {
    expect(rowFocusAt(rows, 500, 0, 150)).toBe(1);
    expect(rowFocusAt(rows, 500, 1, 150)).toBe(0);
    expect(rowFocusAt(rows, 500, 0, 350)).toBe(0);
    expect(rowFocusAt(rows, 500, 1, 350)).toBe(1);
    expect(rowFocusAt(rows, 500, 0, 520)).toBe(1);
  });
  it('FlipCards: 0 before, anticipation dips negative, ends settled at 180°', () => {
    expect(flipAngleAt(0, 100)).toBe(0);
    expect(flipAngleAt(103, 100)).toBeLessThan(0);
    expect(flipAngleAt(400, 100)).toBeCloseTo(180, 0);
  });
  it('PillDeal park: starts before the first pill; scale eases from 1 to the target', () => {
    expect(parkStartFor(200)).toBe(200 - PARK_FRAMES - 6);
    expect(parkAt({ scale: 0.5, widthPct: 45 }, 100, 100).scale).toBe(1);
    expect(parkAt({ scale: 0.5, widthPct: 45 }, 100, 100 + PARK_FRAMES).scale).toBeCloseTo(0.5, 3);
  });
  it('TitleStamp lands later for more words', () => {
    expect(stampLandedAt('a b c', 10)).toBeGreaterThan(stampLandedAt('a', 10));
  });
});

describe('TASK-012: parked graph keeps its leftmost node on screen', () => {
  it('without a left edge the anchor rule decides (v2 behaviour); with one the graph never goes left of the margin', () => {
    const park = { scale: 0.7, widthPct: 52 };
    const end = 100 + PARK_FRAMES;
    const plain = parkAt(park, 100, end);
    const fit = parkAt(park, 100, end, 1620, 590);
    expect(plain.tx + 0.7 * 590).toBeLessThan(PARK_LEFT_MARGIN); // cropped without the rule
    expect(fit.tx + 0.7 * 590).toBeGreaterThanOrEqual(PARK_LEFT_MARGIN - 1e-6);
    expect(parkAt(park, 100, 100, 1620, 590).tx).toBe(0); // not parked yet
  });
});
