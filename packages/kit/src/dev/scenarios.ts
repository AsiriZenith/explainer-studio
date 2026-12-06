// Simulation inputs for the dev compositions AND the tests (one source → the rendered video and the
// tested schedule cannot diverge).
// EP01 inputs are NOT typed here: they come from test/fixtures/scenarios.json, a frozen snapshot of the file
// tools/legacy-ep01/regen.py generates from timing.json (scratch or VO) and the Python reference sims.
import ep01Json from '../../test/fixtures/scenarios.json';
import type { EpisodeScenarios } from '../scenario/scenarios-json';
import { simInputOf } from '../scenario/scenarios-json';
import type { SimInput, SimNode, SimRequest } from '../network/types';

export const EP01 = ep01Json as unknown as EpisodeScenarios;

/** Base graph nodes (3 clients → LB → 3 servers), as generated for EP01. */
export const BASE_NODES: SimNode[] = EP01.scenes.S04.sim!.nodes;

const rot = (starts: number[], extra: Partial<SimRequest> = {}): SimRequest[] =>
  starts.map((startFrame, i) => ({ id: `r${i + 1}`, clientId: `c${(i % 3) + 1}`, startFrame, ...extra }));

// ── EP01 (generated) ──────────────────────────────────────────────────────────
export const EP01_S04: SimInput = simInputOf(EP01.scenes.S04);
export const EP01_S06: SimInput = simInputOf(EP01.scenes.S06);
export const EP01_S07: SimInput = simInputOf(EP01.scenes.S07);
export const EP01_S08: SimInput = simInputOf(EP01.scenes.S08);
/** S09 without the pool change (removeFromPool = extension (b), TASK-004A). */
export const EP01_S09: SimInput = simInputOf(EP01.scenes.S09);
export const EP01_S10: SimInput = simInputOf(EP01.scenes.S10);
export const EP01_S10_FRAMES = EP01.scenes.S10.frames;

// ── Generic dev scenarios (not episode content; literal frames are fine here) ─────
/** 9 requests, round robin → counters end 3 / 3 / 3. */
export const DEV_RR: SimInput = {
  nodes: BASE_NODES,
  algorithm: 'roundRobin',
  requests: rot([30, 72, 114, 156, 180, 204, 228, 252, 276]),
};

/** Server 1 is slow (×8 service time). Least connections steers new requests to 2 and 3. */
export const DEV_LC: SimInput = {
  nodes: BASE_NODES,
  algorithm: 'leastConnections',
  requests: rot(Array.from({ length: 12 }, (_, k) => 30 + 40 * k), { serviceFrames: 60 }),
  stateEvents: [{ frame: 0, nodeId: 's1', type: 'slow', factor: 8 }],
};

export const DEV_HC_FRAMES = 600;
/** Server 2 crashes mid-stream, is marked down after 2 failed checks, LB re-routes; later rejoins. */
export const DEV_HC: SimInput = {
  nodes: BASE_NODES,
  algorithm: 'roundRobin',
  requests: rot(Array.from({ length: 17 }, (_, k) => 30 + 30 * k)),
  stateEvents: [
    { frame: 200, nodeId: 's2', type: 'crash' },
    { frame: 410, nodeId: 's2', type: 'recover' },
  ],
  healthChecks: { start: 40, every: 45, rtt: 24, unhealthyAfter: 2, healthyAfter: 2, until: DEV_HC_FRAMES },
};
