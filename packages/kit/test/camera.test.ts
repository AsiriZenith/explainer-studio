// GraphCamera: pure framing / dim math (the rules from TASK-004B: eases only, zoom <= 1.35, identity when idle).
import { describe, expect, it } from 'vitest';
import { cameraStateAt, validateCameraKeys, MAX_ZOOM, type CameraKey } from '../src/camera/GraphCamera';
import { BASE_LAYOUT } from '../src/theme/tokens';
import type { GraphNode } from '../src/network/graph';

const nodes: GraphNode[] = [
  ...['c1', 'c2', 'c3'].map((id) => ({ id, kind: 'client' as const, label: 'Client', pos: BASE_LAYOUT[id] })),
  { id: 'lb', kind: 'loadBalancer', label: 'LB', pos: BASE_LAYOUT.lb },
  ...['s1', 's2', 's3'].map((id) => ({ id, kind: 'server' as const, label: id, pos: BASE_LAYOUT[id] })),
];
const keys: CameraKey[] = [
  { at: 100, focus: ['s1'], zoom: 1.3, dimOthers: 0.35, dur: 26 },
  { at: 200, focus: 'all', dur: 26 },
];

describe('GraphCamera state', () => {
  it('is the identity before the first key and after returning to all', () => {
    for (const f of [0, 99, 100, 230, 400]) {
      const s = cameraStateAt(keys, nodes, f);
      if (f === 99 || f === 0 || f >= 226) {
        expect(s.zoom).toBeCloseTo(1, 6);
        expect(s.cx).toBeCloseTo(960, 6);
        expect(s.cy).toBeCloseTo(540, 6);
        expect(Object.values(s.dim).every((v) => Math.abs(v - 1) < 1e-9)).toBe(true);
      }
    }
  });
  it('eases in (no snap) to the focus framing and dims the others', () => {
    const mid = cameraStateAt(keys, nodes, 113);
    const end = cameraStateAt(keys, nodes, 126);
    expect(mid.zoom).toBeGreaterThan(1);
    expect(mid.zoom).toBeLessThan(1.3);
    expect(end.zoom).toBeCloseTo(1920 / 1640, 6); // TASK-015: the asked 1.3 is capped so no node leaves the frame (graph 1600px + 2x20 margin)
    expect(end.dim.s1).toBe(1);
    expect(end.dim.s2).toBeCloseTo(0.35, 6);
    expect(end.dim.lb).toBeCloseTo(0.35, 6);
    // frame-to-frame zoom step is small everywhere (no snap): max 0.06 per frame for a 0.3 move over 26f
    let prev = 1;
    for (let f = 100; f <= 126; f++) {
      const z = cameraStateAt(keys, nodes, f).zoom;
      expect(Math.abs(z - prev)).toBeLessThan(0.06);
      prev = z;
    }
  });
  it('keeps the view inside the canvas (centre is clamped)', () => {
    const e = cameraStateAt(keys, nodes, 150);
    expect(e.cx).toBeLessThanOrEqual(1920 - 960 / e.zoom + 1e-9);
    expect(e.cy).toBeGreaterThanOrEqual(540 / e.zoom - 1e-9);
  });
  it('frames the centroid of several nodes (s2 + s3)', () => {
    const s = cameraStateAt([{ at: 0, focus: ['s2', 's3'], zoom: 1.25, dur: 26 }], nodes, 40);
    expect(s.cy).toBeGreaterThan(540); // (s2.y 500 − 62 … s3.y 700 + 62) / 2 = 600
    expect(s.dim.s1).toBeCloseTo(0.35, 6);
    expect(s.dim.s3).toBe(1);
  });
});

describe('GraphCamera rules', () => {
  it('rejects zoom > 1.35, snaps (< 12f) and unordered keys', () => {
    expect(MAX_ZOOM).toBe(1.35);
    expect(() => validateCameraKeys([{ at: 0, focus: ['s1'], zoom: 1.5 }])).toThrow(/zoom/);
    expect(() => validateCameraKeys([{ at: 0, focus: ['s1'], zoom: 1.2, dur: 6 }])).toThrow(/snaps|dur/);
    expect(() => validateCameraKeys([{ at: 50, focus: 'all' }, { at: 50, focus: 'all' }])).toThrow(/increasing/);
  });
});
