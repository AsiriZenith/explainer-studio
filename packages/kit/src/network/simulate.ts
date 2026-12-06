// simulate() — pure, deterministic network simulation → event Schedule.
// Reference oracle: tools/legacy-ep01/sim.py (conventions below are identical; see test/oracle.test.ts).
//
// Conventions (frames @30fps, storyboard README "Hop timing"):
//   decision d = start + hop          (the LB decides when the request reaches it)
//   arrival  a = start + 2 × hop      (landing frame = node pulse = counter change)
//   LB books a connection as active from d until end (= a + service, or the failure frame).
//   Health checks: alive-ness is sampled at the send frame; result known at sent + rtt; the LB view
//   flips after `unhealthyAfter` consecutive timeouts / `healthyAfter` consecutive passes.
//   The LB only skips servers it has MARKED down — a crashed-but-undetected server still gets traffic.
import { ALGORITHMS } from './algorithms';
import type {
  HealthChange,
  HealthCheckRecord,
  Hop,
  RequestOutcome,
  Schedule,
  SimInput,
  SimNode,
  SimTiming,
  StateEvent,
} from './types';

export const DEFAULT_TIMING: SimTiming = { hopFrames: 18, defaultServiceFrames: 30 };

const eventsFor = (events: StateEvent[], nodeId: string) =>
  events.filter((e) => e.nodeId === nodeId).sort((a, b) => a.frame - b.frame);

/** Is the server process actually alive at frame f? (crash/recover events, last one ≤ f wins) */
export const isAliveAt = (events: StateEvent[], nodeId: string, f: number): boolean => {
  let alive = true;
  for (const e of eventsFor(events, nodeId)) {
    if (e.frame > f) break;
    if (e.type === 'crash') alive = false;
    if (e.type === 'recover') alive = true;
  }
  return alive;
};

/** Service-time factor for a request arriving at frame f. */
export const slowFactorAt = (events: StateEvent[], nodeId: string, f: number): number => {
  let k = 1;
  for (const e of eventsFor(events, nodeId)) {
    if (e.frame > f) break;
    if (e.type === 'slow') k = e.factor;
  }
  return k;
};

const runHealthChecks = (input: SimInput, servers: SimNode[], events: StateEvent[]) => {
  const checks: HealthCheckRecord[] = [];
  const changes: HealthChange[] = [];
  const hc = input.healthChecks;
  if (!hc) return { checks, changes };
  for (const s of servers) {
    let state: 'up' | 'down' = 'up';
    let fails = 0;
    let passes = 0;
    let round = 0;
    for (let sent = hc.start; sent < hc.until; sent += hc.every, round++) {
      const ok = isAliveAt(events, s.id, sent);
      const resultAt = sent + hc.rtt;
      if (ok) {
        passes++;
        fails = 0;
        if (state === 'down' && passes >= hc.healthyAfter) {
          state = 'up';
          changes.push({ server: s.id, frame: resultAt, state });
        }
      } else {
        fails++;
        passes = 0;
        if (state === 'up' && fails >= hc.unhealthyAfter) {
          state = 'down';
          changes.push({ server: s.id, frame: resultAt, state });
        }
      }
      checks.push({ server: s.id, sent, resultAt, ok, lbStateAfter: state, round });
    }
  }
  changes.sort((a, b) => a.frame - b.frame);
  return { checks, changes };
};

/** LB view of a server at frame f (from health changes; no health checks → always up). */
export const lbViewAt = (changes: HealthChange[], serverId: string, f: number): 'up' | 'down' => {
  let st: 'up' | 'down' = 'up';
  for (const c of changes) {
    if (c.frame > f) break;
    if (c.server === serverId) st = c.state;
  }
  return st;
};

export const simulate = (input: SimInput): Schedule => {
  const timing: SimTiming = { ...DEFAULT_TIMING, ...input.timing };
  const HOP = timing.hopFrames;
  const byId = new Map(input.nodes.map((n) => [n.id, n]));
  const lb = input.lbId ? byId.get(input.lbId) : input.nodes.find((n) => n.kind === 'loadBalancer');
  if (!lb) throw new Error('simulate: no load balancer node');
  const servers = input.nodes.filter((n) => n.kind === 'server');
  const clients = input.nodes.filter((n) => n.kind === 'client');
  const events = [...(input.stateEvents ?? [])].sort((a, b) => a.frame - b.frame);

  const { checks, changes } = runHealthChecks(input, servers, events);
  const picker = ALGORITHMS[input.algorithm](servers);

  // Process in decision order (stable for equal frames → input order).
  const ordered = input.requests
    .map((r, i) => ({ r, i }))
    .sort((a, b) => a.r.startFrame - b.r.startFrame || a.i - b.i)
    .map((x) => x.r);

  const outcomes: RequestOutcome[] = [];
  const hops: Hop[] = [];

  for (const r of ordered) {
    const client = byId.get(r.clientId);
    if (!client) throw new Error(`simulate: unknown client ${r.clientId}`);
    const d = r.startFrame + HOP;
    const a = r.startFrame + 2 * HOP;
    const eligible = servers.map((s) => lbViewAt(changes, s.id, d) === 'up');
    const active = servers.map((s) =>
      outcomes.filter((o) => o.server === s.id && o.decision <= d && o.end > d).length,
    );
    const idx = picker.pick({ eligible, active, client });
    const pointerAfter = picker.pointer ? picker.pointer() : undefined;

    hops.push({ kind: 'toLb', ref: r.id, from: r.clientId, to: lb.id, start: r.startFrame, end: d });

    if (idx === null) {
      outcomes.push({
        id: r.id, clientId: r.clientId, tag: r.tag, start: r.startFrame, decision: d, server: null,
        arrival: d, serviceFrames: 0, end: d, failed: true, failedAt: d, failReason: 'noHealthyServer',
        activeAtDecision: active, pointerAfter,
      });
      continue;
    }

    const server = servers[idx];
    hops.push({ kind: 'toServer', ref: r.id, from: lb.id, to: server.id, start: d, end: a });
    const base: RequestOutcome = {
      id: r.id, clientId: r.clientId, tag: r.tag, start: r.startFrame, decision: d, server: server.id,
      arrival: a, serviceFrames: 0, end: a, failed: false, activeAtDecision: active, pointerAfter,
    };

    if (!isAliveAt(events, server.id, a)) {
      outcomes.push({ ...base, failed: true, failedAt: a, failReason: 'serverDown' });
      continue;
    }
    const service = Math.round((r.serviceFrames ?? timing.defaultServiceFrames) * slowFactorAt(events, server.id, a));
    const crash = events.find((e) => e.nodeId === server.id && e.type === 'crash' && e.frame > a && e.frame < a + service);
    if (crash) {
      outcomes.push({ ...base, serviceFrames: service, end: crash.frame, failed: true, failedAt: crash.frame, failReason: 'serverCrashed' });
      continue;
    }
    outcomes.push({ ...base, serviceFrames: service, end: a + service });
  }

  // Health-check hops: LB → server (rtt/2), reply server → LB (rtt/2) only if ok.
  for (const c of checks) {
    const half = Math.round((input.healthChecks!.rtt) / 2);
    const ref = `check:${c.server}@${c.sent}`;
    hops.push({ kind: 'check', ref, from: lb.id, to: c.server, start: c.sent, end: c.sent + half });
    if (c.ok) hops.push({ kind: 'checkReply', ref, from: c.server, to: lb.id, start: c.sent + half, end: c.resultAt });
  }
  hops.sort((x, y) => x.start - y.start);

  return {
    algorithm: input.algorithm,
    timing,
    lbId: lb.id,
    servers: servers.map((s) => s.id),
    clients: clients.map((c) => c.id),
    nodes: input.nodes,
    requests: outcomes,
    hops,
    healthChecks: checks,
    healthChanges: changes,
    healthConfig: input.healthChecks,
    stateEvents: events,
  };
};
