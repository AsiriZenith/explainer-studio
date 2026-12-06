// Frame queries over a Schedule. The renderer reads ONLY these (and the schedule itself), so the
// picture at frame f is a pure function of the simulation output.
import { isAliveAt, lbViewAt } from './simulate';
import type { HealthCheckRecord, RequestOutcome, Schedule } from './types';

/** Requests served (landed, not failed) by a server up to and including frame f. */
export const handledAt = (s: Schedule, serverId: string, f: number): number =>
  s.requests.filter((r) => r.server === serverId && !r.failed && r.arrival <= f).length;

/** Requests the server is processing right now (server-side: landed, not finished/failed). */
export const inServiceAt = (s: Schedule, serverId: string, f: number): RequestOutcome[] =>
  s.requests.filter((r) => r.server === serverId && !r.failed && r.arrival <= f && f < r.end);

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
