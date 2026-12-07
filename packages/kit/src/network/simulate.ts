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
import { ALGORITHMS, toyIpHash } from './algorithms';
import type {
  HashInfo,
  HeartbeatRecord,
  FailoverTimeline,
  PoolEvent,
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

/** Is `nodeId` in the hash pool at frame f? (leave / join events, last one ≤ f wins; default: in the pool) */
export const inPoolAt = (events: PoolEvent[], nodeId: string, f: number): boolean => {
  let inPool = true;
  for (const e of [...events].sort((a, b) => a.frame - b.frame)) {
    if (e.frame > f) break;
    if (e.nodeId === nodeId) inPool = e.action === 'join';
  }
  return inPool;
};

/** Frames a heartbeat takes from the active LB to the standby. */
export const BEAT_FRAMES = 12;

/** The heartbeat timeline: beat k is sent at start + k·every; a beat sent after the active LB died never lands; `missLimit` misses in a row → the standby decides. */
export const failoverTimeline = (cfg: NonNullable<SimInput['failover']>): FailoverTimeline => {
  const hb = cfg.heartbeat;
  const beats: HeartbeatRecord[] = [];
  for (let sent = hb.start; sent < cfg.until; sent += hb.every) beats.push({ sent, landAt: sent + BEAT_FRAMES, ok: sent < cfg.failAt });
  const firstMiss = beats.findIndex((b) => !b.ok);
  const last = firstMiss >= 0 ? beats[firstMiss + hb.missLimit - 1] : undefined;
  // beyond the scene the standby never decides: keep the frames finite but far away
  const detectAt = last ? last.landAt : cfg.until + 10_000;
  return { active: cfg.active, standby: cfg.standby, failAt: cfg.failAt, beats, detectAt, claimAt: detectAt + hb.claimDelay, missLimit: hb.missLimit };
};

export const simulate = (input: SimInput): Schedule => {
  if ((input.routing ?? 'lb') === 'direct') return simulateDirect(input);
  const timing: SimTiming = { ...DEFAULT_TIMING, ...input.timing };
  const HOP = timing.hopFrames;
  const byId = new Map(input.nodes.map((n) => [n.id, n]));
  const lbNodes = input.nodes.filter((n) => n.kind === 'loadBalancer');
  const lb = input.lbId ? byId.get(input.lbId) : lbNodes[0];
  if (!lb) throw new Error('simulate: no load balancer node');
  const servers = input.nodes.filter((n) => n.kind === 'server');
  const clients = input.nodes.filter((n) => n.kind === 'client');
  const events = [...(input.stateEvents ?? [])].sort((a, b) => a.frame - b.frame);
  const poolEvents = [...(input.poolEvents ?? [])].sort((a, b) => a.frame - b.frame);
  const fo = input.failover ? failoverTimeline(input.failover) : undefined;
  if (fo) for (const id of [fo.active, fo.standby]) if (!byId.has(id)) throw new Error(`simulate: failover node ${id} is not a node`);

  const { checks, changes } = runHealthChecks(input, servers, events);
  // one picker per load balancer (each LB keeps its own round-robin pointer)
  const pickers = new Map(lbNodes.map((n) => [n.id, ALGORITHMS[input.algorithm](servers)]));
  if (!pickers.has(lb.id)) pickers.set(lb.id, ALGORITHMS[input.algorithm](servers));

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
    // failover: the client talks to whoever holds the virtual IP when it SENDS; a dead LB answers nobody
    const holder = fo ? (r.startFrame < fo.claimAt ? fo.active : fo.standby) : lb.id;
    const picker = pickers.get(holder)!;
    const eligible = servers.map((s) => lbViewAt(changes, s.id, d) === 'up' && inPoolAt(poolEvents, s.id, d));
    const active = servers.map((s) =>
      outcomes.filter((o) => o.server === s.id && o.decision <= d && o.end > d).length,
    );

    hops.push({ kind: 'toLb', ref: r.id, from: r.clientId, to: holder, start: r.startFrame, end: d });

    if (fo && holder === fo.active && d >= fo.failAt) {
      outcomes.push({
        id: r.id, clientId: r.clientId, tag: r.tag, start: r.startFrame, decision: d, server: null,
        arrival: d, serviceFrames: 0, end: d, failed: true, failedAt: d, failReason: 'lbDown',
        activeAtDecision: active, lb: holder,
      });
      continue;
    }

    let hash: HashInfo | undefined;
    if (input.algorithm === 'ipHash' && client.ip) {
      const poolSize = eligible.filter(Boolean).length;
      const sum = toyIpHash(client.ip);
      if (poolSize > 0) hash = { ip: client.ip, sum, poolSize, index: sum % poolSize };
    }
    const idx = picker.pick({ eligible, active, client });
    const pointerAfter = picker.pointer ? picker.pointer() : undefined;

    if (idx === null) {
      outcomes.push({
        id: r.id, clientId: r.clientId, tag: r.tag, start: r.startFrame, decision: d, server: null,
        arrival: d, serviceFrames: 0, end: d, failed: true, failedAt: d, failReason: 'noHealthyServer',
        activeAtDecision: active, pointerAfter, lb: holder, ...(hash ? { hash } : {}),
      });
      continue;
    }

    const server = servers[idx];
    hops.push({ kind: 'toServer', ref: r.id, from: holder, to: server.id, start: d, end: a });
    const base: RequestOutcome = {
      id: r.id, clientId: r.clientId, tag: r.tag, start: r.startFrame, decision: d, server: server.id,
      arrival: a, serviceFrames: 0, end: a, failed: false, activeAtDecision: active, pointerAfter, lb: holder, ...(hash ? { hash } : {}),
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
  // Heartbeats: active LB → standby (only the ones the dead LB never sends are absent)
  if (fo) for (const b of fo.beats) if (b.ok) hops.push({ kind: 'beat', ref: `beat@${b.sent}`, from: fo.active, to: fo.standby, start: b.sent, end: b.landAt });
  hops.sort((x, y) => x.start - y.start);

  return {
    routing: 'lb',
    algorithm: input.algorithm,
    timing,
    lbId: lb.id,
    lbIds: lbNodes.map((n) => n.id),
    servers: servers.map((s) => s.id),
    clients: clients.map((c) => c.id),
    nodes: input.nodes,
    requests: outcomes,
    hops,
    healthChecks: checks,
    healthChanges: changes,
    healthConfig: input.healthChecks,
    stateEvents: events,
    poolEvents,
    ...(fo ? { failover: fo } : {}),
  };
};

/**
 * Direct mode (S01 flood, S03 single server): client → server in one hop. The server has `capacity` workers and a FIFO queue of
 * `queueLimit`; an arrival that finds every worker busy and the queue full is rejected (503, `failReason: overloaded`).
 * A crash kills everything in service or queued at that frame; requests arriving while it is down fail on arrival.
 */
const simulateDirect = (input: SimInput): Schedule => {
  const timing: SimTiming = { ...DEFAULT_TIMING, ...input.timing };
  const HOP = timing.hopFrames;
  const cfg = input.server;
  if (!cfg) throw new Error('simulate: routing direct needs `server` (capacity, queueLimit)');
  const servers = input.nodes.filter((n) => n.kind === 'server');
  if (servers.length !== 1) throw new Error(`simulate: routing direct needs exactly one server node (got ${servers.length})`);
  const server = servers[0];
  const clients = input.nodes.filter((n) => n.kind === 'client');
  const byId = new Map(input.nodes.map((n) => [n.id, n]));
  const events = [...(input.stateEvents ?? [])].sort((a, b) => a.frame - b.frame);
  const defaultService = cfg.service ?? timing.defaultServiceFrames;

  const ordered = input.requests
    .map((r, i) => ({ r, i }))
    .sort((a, b) => a.r.startFrame - b.r.startFrame || a.i - b.i)
    .map((x) => x.r);

  const outcomes: RequestOutcome[] = [];
  const hops: Hop[] = [];
  // time each worker is free again (Infinity while the server is dead)
  const free: number[] = Array.from({ length: cfg.capacity }, () => 0);
  const crashes = events.filter((e) => e.nodeId === server.id && (e.type === 'crash' || e.type === 'recover'));
  let applied = 0;
  const applyEventsUpTo = (f: number) => {
    while (applied < crashes.length && crashes[applied].frame <= f) {
      const e = crashes[applied++];
      if (e.type === 'crash') {
        for (const o of outcomes) if (o.server === server.id && !o.failed && o.end > e.frame) { o.failed = true; o.failedAt = e.frame; o.failReason = 'serverCrashed'; o.end = e.frame; }
        free.fill(Infinity);
      } else free.fill(e.frame);
    }
  };

  for (const r of ordered) {
    if (!byId.has(r.clientId)) throw new Error(`simulate: unknown client ${r.clientId}`);
    const a = r.startFrame + HOP;
    applyEventsUpTo(a);
    hops.push({ kind: 'toServer', ref: r.id, from: r.clientId, to: server.id, start: r.startFrame, end: a });
    const base: RequestOutcome = {
      id: r.id, clientId: r.clientId, tag: r.tag, start: r.startFrame, decision: a, server: server.id, arrival: a, serviceFrames: 0,
      end: a, failed: false, activeAtDecision: [], startedAt: a,
    };
    if (!isAliveAt(events, server.id, a)) { outcomes.push({ ...base, failed: true, failedAt: a, failReason: 'serverDown' }); continue; }
    const queued = outcomes.filter((o) => o.server === server.id && !o.failed && o.queued && (o.startedAt ?? 0) > a).length;
    let w = free.findIndex((t) => t <= a);
    let startedAt = a;
    let wasQueued = false;
    if (w < 0) {
      if (queued >= cfg.queueLimit) { outcomes.push({ ...base, failed: true, failedAt: a, failReason: 'overloaded' }); continue; }
      startedAt = Math.min(...free);
      w = free.indexOf(startedAt);
      wasQueued = true;
    }
    const service = Math.round((r.serviceFrames ?? defaultService) * slowFactorAt(events, server.id, a));
    free[w] = startedAt + service;
    outcomes.push({ ...base, startedAt, serviceFrames: service, end: startedAt + service, ...(wasQueued ? { queued: true } : {}) });
  }
  applyEventsUpTo(Infinity);
  hops.sort((x, y) => x.start - y.start);

  return {
    routing: 'direct', algorithm: input.algorithm, timing, lbId: '', lbIds: [], servers: [server.id], clients: clients.map((c) => c.id),
    nodes: input.nodes, requests: outcomes, hops, healthChecks: [], healthChanges: [], stateEvents: events, direct: cfg, poolEvents: [],
  };
};
