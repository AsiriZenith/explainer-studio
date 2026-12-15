// Frame queries over a Schedule. The renderer reads ONLY these (and the schedule itself), so the
// picture at frame f is a pure function of the simulation output.
import { isAliveAt, lbViewAt } from './simulate';
import type { HealthCheckRecord, RequestOutcome, Schedule } from './types';

/** Requests served (landed, not failed) by a server up to and including frame f. */
export const handledAt = (s: Schedule, serverId: string, f: number): number =>
  s.requests.filter((r) => r.server === serverId && !r.failed && r.arrival <= f).length;

/** Requests the server is processing right now (server-side: landed, not finished/failed). */
export const inServiceAt = (s: Schedule, serverId: string, f: number): RequestOutcome[] =>
  s.requests.filter((r) => r.server === serverId && !r.failed && (r.startedAt ?? r.arrival) <= f && f < r.end);

/** Direct mode: requests waiting in the server's queue at frame f (landed, no worker yet). */
export const queuedAt = (s: Schedule, serverId: string, f: number): RequestOutcome[] =>
  s.requests.filter((r) => r.server === serverId && r.queued && r.arrival <= f && f < (r.startedAt ?? r.arrival) && !(r.failed && (r.failedAt ?? Infinity) <= f));

/** Direct mode: rejected (503) requests up to frame f, newest first. */
export const rejectedBy = (s: Schedule, f: number): RequestOutcome[] =>
  s.requests.filter((r) => r.failReason === 'overloaded' && (r.failedAt ?? Infinity) <= f).sort((a, b) => b.failedAt! - a.failedAt!);

/** Is the server in the hash pool at f (S09)? */
export const poolMemberAt = (s: Schedule, serverId: string, f: number): boolean => {
  let inPool = true;
  for (const e of s.poolEvents) { if (e.frame > f) break; if (e.nodeId === serverId) inPool = e.action === 'join'; }
  return inPool;
};

/** Who holds the virtual IP at frame f (S12). */
export const vipHolderAt = (s: Schedule, f: number): string | undefined => (s.failover ? (f < s.failover.claimAt ? s.failover.active : s.failover.standby) : undefined);

export type CartEvent =
  | { type: 'create'; client: string; server: string; at: number }
  | { type: 'hit'; client: string; server: string; at: number }
  | { type: 'miss'; client: string; server: string; from: string; at: number }
  | { type: 'lost'; client: string; server: string; at: number };

/**
 * Session / cart story (S09, ipHash): a user's cart lives on the server that first served them.
 * Landing on that server again = hit; landing elsewhere = miss (✗, a fresh empty cart there); the server leaving the pool = the cart is lost.
 */
export const cartEvents = (s: Schedule): CartEvent[] => {
  const out: CartEvent[] = [];
  const cart = new Map<string, { server: string; lost: boolean }>(); // client → server holding the cart
  const timeline = [
    ...s.requests.filter((r) => r.server && !r.failed).map((r) => ({ at: r.arrival, r })),
    ...s.poolEvents.filter((e) => e.action === 'leave').map((e) => ({ at: e.frame, e })),
  ].sort((a, b) => a.at - b.at);
  for (const t of timeline) {
    if ('e' in t) {
      for (const [client, c] of [...cart]) if (c.server === t.e.nodeId && !c.lost) { out.push({ type: 'lost', client, server: c.server, at: t.at }); cart.set(client, { ...c, lost: true }); }
    } else {
      const { clientId: client, server } = t.r;
      const held = cart.get(client);
      if (held === undefined) out.push({ type: 'create', client, server: server!, at: t.at });
      else if (held.server === server && !held.lost) out.push({ type: 'hit', client, server: server!, at: t.at });
      else out.push({ type: 'miss', client, server: server!, from: held.server, at: t.at });
      cart.set(client, { server: server!, lost: false });
    }
  }
  return out;
};

/** Carts that exist at frame f: client → server (a cart ends when it is lost or the user moves to another server). */
export const cartsAt = (s: Schedule, f: number): Array<{ client: string; server: string; since: number }> => {
  const m = new Map<string, { client: string; server: string; since: number }>();
  for (const e of cartEvents(s)) {
    if (e.at > f) break;
    if (e.type === 'create' || e.type === 'miss') m.set(e.client, { client: e.client, server: e.server, since: e.at });
    else if (e.type === 'lost') m.delete(e.client);
  }
  return [...m.values()];
};

export const activeAt = (s: Schedule, serverId: string, f: number): number => inServiceAt(s, serverId, f).length;

/** LB-side books (what leastConnections reads): from decision until end. */
export const lbActiveAt = (s: Schedule, serverId: string, f: number): number =>
  s.requests.filter((r) => r.server === serverId && r.decision <= f && f < r.end).length;

export type ServerHealth = {
  alive: boolean;
  lb: 'up' | 'down';
  /** healthy | crashed (dead, LB unaware) | down (LB marked it down; may already be alive again) */
  status: 'healthy' | 'crashed' | 'down';
};

export const healthAt = (s: Schedule, serverId: string, f: number): ServerHealth => {
  const alive = isAliveAt(s.stateEvents, serverId, f);
  const lb = lbViewAt(s.healthChanges, serverId, f);
  return { alive, lb, status: lb === 'down' ? 'down' : alive ? 'healthy' : 'crashed' };
};

/** Frame of the most recent health change for a server at or before f (for transitions). */
export const lastHealthChange = (s: Schedule, serverId: string, f: number) =>
  [...s.healthChanges].reverse().find((c) => c.server === serverId && c.frame <= f);

/** Frame of the most recent crash/recover event (actual health) at or before f. */
export const lastAliveChange = (s: Schedule, serverId: string, f: number) =>
  [...s.stateEvents].reverse().find((e) => e.nodeId === serverId && (e.type === 'crash' || e.type === 'recover') && e.frame <= f);

/** All landing frames on a node (request arrivals at LB/servers). One constant per hop. */
export const landingsOn = (s: Schedule, nodeId: string): number[] =>
  s.hops.filter((h) => h.to === nodeId && (h.kind === 'toLb' || h.kind === 'toServer')).map((h) => h.end);

/** roundRobin pointer (index of next candidate) at frame f. Before any decision: 0. */
export const rrPointerAt = (s: Schedule, f: number): number => {
  let p = 0;
  for (const r of s.requests) if (r.decision <= f && r.pointerAfter !== undefined) p = r.pointerAfter;
  return p;
};

export const checksResolvedBy = (s: Schedule, serverId: string, f: number): HealthCheckRecord[] =>
  s.healthChecks.filter((c) => c.server === serverId && c.resultAt <= f);

export const failedRequests = (s: Schedule): RequestOutcome[] => s.requests.filter((r) => r.failed);

// ── moved keys (TASK-022): which users land on a different server once the ipHash pool changes ─────────────────
export type PoolMove = { client: string; from: string; to: string; moved: boolean; /** decision frame of the first request after the change */ at: number };
/** For pool event `eventIndex` (frame order): every client with a request before AND after it; `moved` = the server changed. Computed from the simulation, never typed in. */
export const poolMoves = (s: Schedule, eventIndex = 0): PoolMove[] => {
  const ev = s.poolEvents[eventIndex];
  if (!ev) return [];
  const out: PoolMove[] = [];
  for (const client of [...new Set(s.requests.map((r) => r.clientId))]) {
    const mine = s.requests.filter((r) => r.clientId === client && r.server && !r.failed);
    const before = mine.filter((r) => r.decision < ev.frame).pop();
    const after = mine.filter((r) => r.decision >= ev.frame)[0];
    if (before && after) out.push({ client, from: before.server!, to: after.server!, moved: before.server !== after.server, at: after.decision });
  }
  return out.sort((a, b) => a.at - b.at);
};
/** "moved N / total" at frame f: a user counts once its first request after the change has landed elsewhere. */
export const movedKeysAt = (s: Schedule, f: number, eventIndex = 0): { n: number; total: number } => {
  const m = poolMoves(s, eventIndex);
  return { n: m.filter((x) => x.moved && x.at <= f).length, total: m.length };
};
