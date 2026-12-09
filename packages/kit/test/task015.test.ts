// TASK-015: the camera never crops a node; DNS spread schedule.
import { describe, expect, it } from 'vitest';
import { cameraStateAt, type CameraKey } from '../src/camera/GraphCamera';
import { dnsSchedule, validateDnsPhase } from '../src/network/dnsPhase';
import { nodeRectAt, type GraphNode } from '../src/network/graph';
import { BASE_LAYOUT } from '../src/theme/tokens';

const nodes: GraphNode[] = [
  ...['c1', 'c2', 'c3'].map((id) => ({ id, kind: 'client' as const, label: 'Client', pos: BASE_LAYOUT[id] })),
  { id: 'lb', kind: 'loadBalancer', label: 'LB', pos: BASE_LAYOUT.lb },
  ...['s1', 's2', 's3'].map((id) => ({ id, kind: 'server' as const, label: id, pos: BASE_LAYOUT[id] })),
];

describe('GraphCamera never crops a node', () => {
  it('holds at every frame of pushes onto every node, between pushes and on the way back', () => {
    const keys: CameraKey[] = [
      ...nodes.map((n, i): CameraKey => ({ at: i * 40, focus: [n.id], zoom: 1.35, dur: 26 })),
      { at: 300, focus: ['s2', 's3'], zoom: 1.3 }, { at: 340, focus: 'all' },
    ];
    for (let f = 0; f <= 380; f++) {
      const s = cameraStateAt(keys, nodes, f);
      for (const n of nodes) {
        const r = nodeRectAt(n, f);
        expect((r.x - s.cx) * s.zoom + 960).toBeGreaterThanOrEqual(0);
        expect((r.x + r.w - s.cx) * s.zoom + 960).toBeLessThanOrEqual(1920);
        expect((r.y - s.cy) * s.zoom + 540).toBeGreaterThanOrEqual(0);
        expect((r.y + r.h - s.cy) * s.zoom + 540).toBeLessThanOrEqual(1080);
      }
    }
  });
  it('still pushes in', () => {
    expect(cameraStateAt([{ at: 0, focus: ['lb'], zoom: 1.2 }], nodes, 40).zoom).toBeGreaterThan(1.1);
  });
});

describe('DNS spread', () => {
  const spec = { at: 100, lbsAt: 150, dnsAt: 170, lookupsAt: 200 };
  it('sends the users to different load balancers, asking before connecting', () => {
    const s = dnsSchedule(spec);
    expect(new Set(s.map((l) => l.lb)).size).toBe(3);
    for (const l of s) expect(l.ask < l.answer && l.answer < l.connect && l.connect < l.done).toBe(true);
  });
  it('rejects a phase that does not fit the scene', () => {
    expect(() => validateDnsPhase(spec, 400)).not.toThrow();
    expect(() => validateDnsPhase(spec, 260)).toThrow(/rest/);
    expect(() => validateDnsPhase({ ...spec, dnsAt: 120 }, 400)).toThrow(/order/);
  });
});
