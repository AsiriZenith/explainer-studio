// TASK-003 dev compositions (1920×1080 @30fps). Every visual state comes from simulate(<scenario>);
// the same scenario objects are asserted by test/*.test.ts.
import React from 'react';
import { NetworkGraph, TraceCallout, nodeMap, nodeRectAt, simulate, type GraphEdge, type GraphNode } from '../network';
import { failMarkPoint, FAIL_MARK_RADIUS } from '../network/NetworkGraph';
import { BASE_LAYOUT } from '../theme/tokens';
import { DevStage } from './DevStage';
import { BASE_NODES, DEV_HC, DEV_LC, DEV_RR, EP01, EP01_S04, EP01_S08 } from './scenarios';
import { beatsOf } from '../scenario/scenarios-json';

// ── base graph (3 clients → LB → 3 servers) ─────────────────────────────────────
export const baseGraphNodes = (): GraphNode[] =>
  BASE_NODES.map((n) => ({ id: n.id, kind: n.kind, label: n.label, pos: BASE_LAYOUT[n.id] }));

export const baseGraphEdges = (): GraphEdge[] => [
  ...['c1', 'c2', 'c3'].map((c) => ({ id: `${c}-lb`, from: c, to: 'lb' })),
  ...['s1', 's2', 's3'].map((s) => ({ id: `lb-${s}`, from: 'lb', to: s })),
];

// ── Dev-RoundRobin ──────────────────────────────────────────────────────────────
export const DEV_RR_FRAMES = 390;
const rrSched = simulate(DEV_RR);
export const DevRoundRobin: React.FC = () => (
  <DevStage label={{ no: 'Dev', title: 'NetworkGraph', sub: 'Round robin' }} note="roundRobin · 9 requests · expect handled 3 / 3 / 3">
    <NetworkGraph nodes={baseGraphNodes()} edges={baseGraphEdges()} schedule={rrSched}
      show={{ counters: 'handled', rrPointer: true, orbs: true }} />
  </DevStage>
);

// ── Dev-LeastConnections ────────────────────────────────────────────────────────
export const DEV_LC_FRAMES = 600;
const lcSched = simulate(DEV_LC);
export const DevLeastConnections: React.FC = () => (
  <DevStage label={{ no: 'Dev', title: 'NetworkGraph', sub: 'Least connections' }} note="leastConnections · Server 1 is slow (service ×8) · new requests avoid it">
    <NetworkGraph nodes={baseGraphNodes()} edges={baseGraphEdges()} schedule={lcSched}
      show={{ counters: 'active', serviceRings: true, loadBars: true, orbs: true }}
      badges={[{ id: 'slow', nodeId: 's1', text: 'slow ×8', at: 0, placement: 'top', tone: 'ink' }]} />
  </DevStage>
);

// ── Dev-HealthCheck ─────────────────────────────────────────────────────────────
export const DEV_HC_FRAMES = 600;
const hcSched = simulate(DEV_HC);
export const DevHealthCheck: React.FC = () => (
  <DevStage label={{ no: 'Dev', title: 'NetworkGraph', sub: 'Health checks' }} note="roundRobin + health checks · Server 2 crashes f200, recovers f410">
    <NetworkGraph nodes={baseGraphNodes()} edges={baseGraphEdges()} schedule={hcSched}
      show={{ counters: 'handled', health: true, healthPathLabel: 'GET /health', orbs: true }} />
  </DevStage>
);

// ── Dev-EP01-S08 (slice scene: least connections) ───────────────────────────────
export const DEV_S08_FRAMES = EP01.scenes.S08.frames;
const s08Sched = simulate(EP01_S08);
export const DevEp01S08: React.FC = () => (
  <DevStage label={{ no: '03', title: 'Algorithms', sub: '3 · Least connections' }}>
    <NetworkGraph nodes={baseGraphNodes()} edges={baseGraphEdges()} schedule={s08Sched}
      show={{ counters: 'active', serviceRings: true, requestTags: true, orbs: true, counterHighlight: { at: EP01.scenes.S08.beats.B3, dur: 30 } }} />
  </DevStage>
);

// ── Dev-EP01-S04 (slice scene: topology build + LB + 6 requests + trace) ────────
// Storyboard S04 "NetworkGraph schedule": s1 glides 500→300 at B2 (12f ease-out); s2 / s3 pop in at
// B2 / B2+12 with no edges (REPORT-003-feedback Q1); LB materialises at B4; client edges re-route c→lb and
// lb→s1..s3 fan out B4..B4+32; requests from B6; chip at B5; trace on the LB at B7. Frames: scenarios.json.
export const DEV_S04_FRAMES = EP01.scenes.S04.frames;
const b04 = beatsOf(EP01.scenes.S04);
const S04_B2 = b04('B2');
const S04_B4 = b04('B4');
const S04_B5 = b04('B5');
const S04_B7 = b04('B7');
const s04Nodes: GraphNode[] = [
  ...['c1', 'c2', 'c3'].map((id) => ({ id, kind: 'client' as const, label: 'Client', pos: BASE_LAYOUT[id] })),
  { id: 's1', kind: 'server', label: 'Server 1', pos: { x: 1620, y: 500 }, moves: [{ at: S04_B2, to: BASE_LAYOUT.s1, dur: 12 }] },
  { id: 's2', kind: 'server', label: 'Server 2', pos: BASE_LAYOUT.s2, enter: { at: S04_B2, style: 'cascade', from: 'left' } },
  { id: 's3', kind: 'server', label: 'Server 3', pos: BASE_LAYOUT.s3, enter: { at: S04_B2 + 12, style: 'cascade', from: 'left' } },
  { id: 'lb', kind: 'loadBalancer', label: 'Load balancer', pos: BASE_LAYOUT.lb, enter: { at: S04_B4, style: 'materialize' } },
];
const s04Edges: GraphEdge[] = [
  // before the LB: every client talks to the one server
  ...['c1', 'c2', 'c3'].map((c) => ({ id: `${c}-s1`, from: c, to: 's1', remove: { at: S04_B4, dur: 12, mode: 'retract' as const } })),
  // s2 / s3 hang off s1's column (draw starts after s1 has mostly left its old spot)
  // (REPORT-003 R4: no s1→s2→s3 column edges — they read as servers in series)
  // re-route through the LB; siblings staggered 5f (diagram-cascade)
  ...['c1', 'c2', 'c3'].map((c, i) => ({ id: `${c}-lb`, from: c, to: 'lb', draw: { at: S04_B4 + 4 + 5 * i } })),
  ...['s1', 's2', 's3'].map((s, i) => ({ id: `lb-${s}`, from: 'lb', to: s, draw: { at: S04_B4 + 16 + 5 * i } })),
];
const s04Sched = simulate(EP01_S04);
export const DevEp01S04: React.FC = () => {
  const lbRect = nodeRectAt(nodeMap(s04Nodes).get('lb')!, DEV_S04_FRAMES);
  return (
    <DevStage label={{ no: '02', title: 'The fix' }}>
      <NetworkGraph nodes={s04Nodes} edges={s04Edges} schedule={s04Sched} show={{ counters: false, orbs: true }}
        badges={[{ id: 'addr', nodeId: 'lb', text: 'one address', at: S04_B5, placement: 'top', tone: 'blue', gap: 46 }]} />
      <TraceCallout target={lbRect} start={S04_B7} pad={22} />
    </DevStage>
  );
};

// exported for QA tooling
export const DEV_SCHEDULES = { rrSched, lcSched, hcSched, s08Sched, s04Sched };
export { failMarkPoint, FAIL_MARK_RADIUS };
