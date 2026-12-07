// NetworkGraph — shared types for the pure simulation (simulate.ts) and the renderer (NetworkGraph.tsx).
// The renderer never decides anything: every visual state is read from a Schedule.

export type NodeKind = 'client' | 'loadBalancer' | 'server' | 'database' | 'cache';

export type SimNode = {
  id: string;
  kind: NodeKind;
  label: string;
  /** weightedRoundRobin weight (servers). Default 1. */
  weight?: number;
  /** Client IP (ipHash). */
  ip?: string;
};

export type Algorithm = 'roundRobin' | 'weightedRoundRobin' | 'leastConnections' | 'ipHash';

export type SimRequest = {
  id: string;
  clientId: string;
  startFrame: number;
  /** Service time at the server (frames). Default timing.defaultServiceFrames. */
  serviceFrames?: number;
  /** Optional on-screen tag (e.g. "report"). Pure label, no behaviour. */
  tag?: string;
};

/**
 * State events (an open union — later tasks add e.g. 'removeFromPool' for (b), 'lbFail' for (c)).
 * crash / recover: the server process actually dies / comes back (what health checks observe).
 * slow: service time × factor for requests ARRIVING at or after `frame` (factor 1 resets).
 */
export type StateEvent =
  | { frame: number; nodeId: string; type: 'crash' }
  | { frame: number; nodeId: string; type: 'recover' }
  | { frame: number; nodeId: string; type: 'slow'; factor: number };

export type HealthCheckConfig = {
  /** First check round (frame the LB sends to every server). */
  start: number;
  every: number;
  /** Round trip; the result (reply or timeout) is known at sent + rtt. */
  rtt: number;
  unhealthyAfter: number;
  healthyAfter: number;
  /** Checks are sent while sent < until (usually the scene length). */
  until: number;
};

export type SimTiming = {
  /** client→LB and LB→server, each (storyboard: 18f). Decision at LB arrival. */
  hopFrames: number;
  defaultServiceFrames: number;
};

/** Direct mode (S01, S03): no load balancer; the server has `capacity` workers and a FIFO queue of `queueLimit`; a request that finds both full is rejected (503). */
export type DirectServerConfig = { capacity: number; queueLimit: number; service?: number };

/** ipHash pool change (S09): a server leaves / joins the pool the hash is computed over. */
export type PoolEvent = { frame: number; nodeId: string; action: 'leave' | 'join' };

/**
 * Active-passive load balancers (S12). Clients always talk to the holder of the virtual IP. The active LB sends a heartbeat to the
 * standby every `every` frames (from `start`); after it dies the standby misses `missLimit` in a row, then claims the VIP `claimDelay` later.
 */
export type FailoverConfig = {
  active: string;
  standby: string;
  failAt: number;
  heartbeat: { start: number; every: number; missLimit: number; claimDelay: number };
  /** heartbeats are sent while sent < until (usually the scene length) */
  until: number;
};

export type SimInput = {
  nodes: SimNode[];
  algorithm: Algorithm;
  requests: SimRequest[];
  stateEvents?: StateEvent[];
  healthChecks?: HealthCheckConfig;
  timing?: Partial<SimTiming>;
  /** Defaults to the first node of kind loadBalancer. */
  lbId?: string;
  /** `direct` = clients talk straight to the (single) server; needs `server`. Default `lb`. */
  routing?: 'lb' | 'direct';
  server?: DirectServerConfig;
  poolEvents?: PoolEvent[];
  failover?: FailoverConfig;
};

export type FailReason = 'noHealthyServer' | 'serverDown' | 'serverCrashed' | 'overloaded' | 'lbDown';

/** One ipHash decision: toy hash (sum of the IPv4 octets) mod the pool size → index into the pool. */
export type HashInfo = { ip: string; sum: number; poolSize: number; index: number };

export type RequestOutcome = {
  id: string;
  clientId: string;
  tag?: string;
  start: number;
  /** LB arrival = decision frame (start + hop). */
  decision: number;
  /** Chosen server id, or null if the LB had no eligible server. */
  server: string | null;
  /** Server arrival = landing frame = pulse = counter change (start + 2 × hop). */
  arrival: number;
  serviceFrames: number;
  /** Frame the server finishes (arrival + service) — or the failure frame. */
  end: number;
  failed: boolean;
  failedAt?: number;
  failReason?: FailReason;
  /** LB-side active connections per server (server order) at the decision frame. */
  activeAtDecision: number[];
  /** roundRobin: index of the server the pointer points at AFTER this decision (next candidate). */
  pointerAfter?: number;
  /** the load balancer that decided (failover scenes have two; direct mode has none) */
  lb?: string;
  /** direct mode: frame a worker started it (> arrival when it waited in the queue) */
  startedAt?: number;
  /** direct mode: it found every worker busy and waited in the queue */
  queued?: boolean;
  /** ipHash: how the server was chosen */
  hash?: HashInfo;
};

export type HopKind = 'toLb' | 'toServer' | 'check' | 'checkReply' | 'beat';

export type Hop = {
  kind: HopKind;
  /** request id, or `check:<server>@<sent>` for health checks */
  ref: string;
  from: string;
  to: string;
  start: number;
  /** landing frame */
  end: number;
};

export type HealthCheckRecord = {
  server: string;
  sent: number;
  resultAt: number;
  ok: boolean;
  /** LB view of the server after this result. */
  lbStateAfter: 'up' | 'down';
  /** index of the check round (0 = first round) */
  round: number;
};

export type HealthChange = { server: string; frame: number; state: 'up' | 'down' };

export type HeartbeatRecord = { sent: number; landAt: number; ok: boolean };

/** Failover timeline (S12): when the active LB died, when the standby noticed, when it owns the virtual IP. */
export type FailoverTimeline = {
  active: string;
  standby: string;
  failAt: number;
  beats: HeartbeatRecord[];
  /** the miss that made the standby decide */
  detectAt: number;
  /** the standby holds the virtual IP from here */
  claimAt: number;
  missLimit: number;
};

export type Schedule = {
  routing: 'lb' | 'direct';
  algorithm: Algorithm;
  timing: SimTiming;
  lbId: string;
  servers: string[];
  clients: string[];
  nodes: SimNode[];
  requests: RequestOutcome[];
  hops: Hop[];
  healthChecks: HealthCheckRecord[];
  healthChanges: HealthChange[];
  healthConfig?: HealthCheckConfig;
  stateEvents: StateEvent[];
  direct?: DirectServerConfig;
  poolEvents: PoolEvent[];
  failover?: FailoverTimeline;
  lbIds: string[];
};
