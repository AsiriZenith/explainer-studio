// Unit tests: each algorithm picks the right server for a known sequence; down servers get no traffic.
import { describe, expect, it } from 'vitest';
import { simulate } from '../src/network/simulate';
import { handledAt, healthAt, inServiceAt, lbActiveAt, rrPointerAt } from '../src/network/queries';
import type { SimInput, SimNode } from '../src/network/types';
import { BASE_NODES, DEV_HC, DEV_LC, DEV_RR } from '../src/dev/scenarios';
import { toyIpHash } from '../src/network/algorithms';

const servers = (s: ReturnType<typeof simulate>) => s.requests.map((r) => r.server);
const req = (n: number, every = 20, from = 0) =>
  Array.from({ length: n }, (_, i) => ({ id: `r${i + 1}`, clientId: `c${(i % 3) + 1}`, startFrame: from + every * i }));

describe('roundRobin', () => {
  it('cycles s1 → s2 → s3 → wrap', () => {
    const s = simulate({ nodes: BASE_NODES, algorithm: 'roundRobin', requests: req(7) });
    expect(servers(s)).toEqual(['s1', 's2', 's3', 's1', 's2', 's3', 's1']);
  });
  it('decision = start + 18, arrival = start + 36', () => {
    const s = simulate({ nodes: BASE_NODES, algorithm: 'roundRobin', requests: req(1, 0, 100) });
    expect(s.requests[0]).toMatchObject({ decision: 118, arrival: 136, end: 166 });
  });
  it('pointer shows the next candidate after each decision', () => {
    const s = simulate({ nodes: BASE_NODES, algorithm: 'roundRobin', requests: req(3, 50) });
    expect(rrPointerAt(s, 0)).toBe(0);
    expect(rrPointerAt(s, 18)).toBe(1);
    expect(rrPointerAt(s, 118)).toBe(0); // wrapped
  });
  it('Dev-RoundRobin ends 3 / 3 / 3', () => {
    const s = simulate(DEV_RR);
    expect(['s1', 's2', 's3'].map((id) => handledAt(s, id, 10_000))).toEqual([3, 3, 3]);
  });
});

describe('weightedRoundRobin (smooth)', () => {
  it('weights 1,1,2 → s3, s1, s2, s3 repeating', () => {
    const nodes: SimNode[] = BASE_NODES.map((n) => (n.id === 's3' ? { ...n, weight: 2 } : n));
    const s = simulate({ nodes, algorithm: 'weightedRoundRobin', requests: req(8) });
    expect(servers(s)).toEqual(['s3', 's1', 's2', 's3', 's3', 's1', 's2', 's3']);
  });
  it('weights 5,1,1 → nginx smooth sequence (a a b a c a a)', () => {
    const nodes: SimNode[] = BASE_NODES.map((n) => (n.id === 's1' ? { ...n, weight: 5 } : n));
    const s = simulate({ nodes, algorithm: 'weightedRoundRobin', requests: req(7) });
    expect(servers(s)).toEqual(['s1', 's1', 's2', 's1', 's3', 's1', 's1']);
  });
});

describe('leastConnections', () => {
  it('picks the fewest active; tie → lowest index', () => {
    const s = simulate({
      nodes: BASE_NODES,
      algorithm: 'leastConnections',
      requests: [
        { id: 'a', clientId: 'c1', startFrame: 0, serviceFrames: 500 },
        { id: 'b', clientId: 'c2', startFrame: 10, serviceFrames: 500 },
        { id: 'c', clientId: 'c3', startFrame: 20, serviceFrames: 10 },
        { id: 'd', clientId: 'c1', startFrame: 100, serviceFrames: 10 },
      ],
    });
    expect(servers(s)).toEqual(['s1', 's2', 's3', 's3']);
    expect(s.requests[3].activeAtDecision).toEqual([1, 1, 0]);
  });
  it('counts a connection from the decision frame until the server finishes', () => {
    const s = simulate({ nodes: BASE_NODES, algorithm: 'leastConnections', requests: [{ id: 'a', clientId: 'c1', startFrame: 0, serviceFrames: 60 }] });
    expect(lbActiveAt(s, 's1', 17)).toBe(0);
    expect(lbActiveAt(s, 's1', 18)).toBe(1);
    expect(lbActiveAt(s, 's1', 95)).toBe(1);
    expect(lbActiveAt(s, 's1', 96)).toBe(0);
    expect(inServiceAt(s, 's1', 35)).toHaveLength(0); // server-side starts at landing (36)
    expect(inServiceAt(s, 's1', 36)).toHaveLength(1);
  });
  it('slow server (state event) is avoided while busy; RR would not avoid it', () => {
    const lc = simulate(DEV_LC);
    const rr = simulate({ ...DEV_LC, algorithm: 'roundRobin' });
    const busyUntil = lc.requests.find((r) => r.server === 's1')!.end;
    const newWhileBusy = lc.requests.filter((r) => r.decision < busyUntil && r.id !== 'r1');
    expect(newWhileBusy.length).toBeGreaterThan(5);
    expect(newWhileBusy.every((r) => r.server !== 's1')).toBe(true);
    expect(rr.requests.filter((r) => r.decision < busyUntil && r.server === 's1').length).toBeGreaterThan(1);
    expect(lc.requests.find((r) => r.server === 's1')!.serviceFrames).toBe(480);
  });
});

describe('ipHash (basic)', () => {
  it('toy hash = sum of octets; mod pool size picks index', () => {
    expect(toyIpHash('203.0.113.10')).toBe(326);
    const s = simulate({ nodes: BASE_NODES, algorithm: 'ipHash', requests: req(6) });
    // 326 mod 3 = 2 → s3; 337 mod 3 = 1 → s2; 351 mod 3 = 0 → s1 — and the same again
    expect(servers(s)).toEqual(['s3', 's2', 's1', 's3', 's2', 's1']);
  });
  it('throws if a client has no ip', () => {
    const nodes = BASE_NODES.map((n) => (n.id === 'c1' ? { ...n, ip: undefined } : n));
    expect(() => simulate({ nodes, algorithm: 'ipHash', requests: req(1) })).toThrow(/no ip/);
  });
});

describe('health checks', () => {
  const input: SimInput = {
    nodes: BASE_NODES,
    algorithm: 'roundRobin',
    requests: req(40, 25, 0),
    stateEvents: [{ frame: 300, nodeId: 's2', type: 'crash' }],
    healthChecks: { start: 0, every: 50, rtt: 20, unhealthyAfter: 2, healthyAfter: 2, until: 1000 },
  };
  it('marks the server down after N consecutive timeouts', () => {
    const s = simulate(input);
    // checks at 300 and 350 fail → down at 350 + 20
    expect(s.healthChanges).toEqual([{ server: 's2', frame: 370, state: 'down' }]);
    expect(healthAt(s, 's2', 330).status).toBe('crashed');
    expect(healthAt(s, 's2', 370).status).toBe('down');
  });
  it('a down server receives no traffic after detection', () => {
    const s = simulate(input);
    const after = s.requests.filter((r) => r.decision >= 370);
    expect(after.length).toBeGreaterThan(10);
    expect(after.every((r) => r.server !== 's2')).toBe(true);
  });
  it('requests that reach a crashed-but-undetected server fail', () => {
    const s = simulate(input);
    const failed = s.requests.filter((r) => r.failed);
    expect(failed.length).toBeGreaterThan(0);
    // landed after the crash → serverDown; was mid-service when it crashed → serverCrashed (at f300)
    expect(failed.every((r) => r.server === 's2' && r.decision < 370 && (
      (r.arrival >= 300 && r.failReason === 'serverDown') || (r.arrival < 300 && r.failedAt === 300 && r.failReason === 'serverCrashed')
    ))).toBe(true);
    expect(failed.some((r) => r.failReason === 'serverCrashed')).toBe(true);
  });
  it('no eligible server → request fails at the LB', () => {
    const s = simulate({
      nodes: BASE_NODES.filter((n) => n.id !== 's2' && n.id !== 's3'),
      algorithm: 'roundRobin',
      requests: req(6, 60),
      stateEvents: [{ frame: 0, nodeId: 's1', type: 'crash' }],
      healthChecks: { start: 0, every: 30, rtt: 10, unhealthyAfter: 1, healthyAfter: 1, until: 400 },
    });
    expect(s.requests.filter((r) => r.failReason === 'noHealthyServer').length).toBe(6);
  });
  it('Dev-HealthCheck: s2 skipped while down, rejoins after passes', () => {
    const s = simulate(DEV_HC);
    const down = s.healthChanges.find((c) => c.state === 'down')!.frame;
    const up = s.healthChanges.find((c) => c.state === 'up')!.frame;
    expect(s.requests.filter((r) => r.decision >= down && r.decision < up && r.server === 's2')).toHaveLength(0);
    expect(s.requests.some((r) => r.decision >= up && r.server === 's2')).toBe(true);
  });
});

describe('determinism', () => {
  it('same input → identical schedule', () => {
    expect(JSON.stringify(simulate(DEV_HC))).toBe(JSON.stringify(simulate(DEV_HC)));
  });
});
