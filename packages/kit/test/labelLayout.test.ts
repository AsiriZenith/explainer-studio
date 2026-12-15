import { describe, expect, it } from 'vitest';
import { LABEL_GAP, labelObstacles, layoutTags, placeLabels, type LabelContext, type LabelReq } from '../src/network/labelLayout';
import { simulate } from '../src/network/simulate';

const tag = (key: string, x: number, y: number): LabelReq => ({ key, text: key, w: 120, h: 62, anchor: { x, y, w: 0, h: 0 }, gap: 34, align: 'center' });

describe('placeLabels (TASK-017)', () => {
  it('keeps the preferred spot (above) when it is free', () => {
    const [p] = placeLabels([tag('a', 600, 600)], []);
    expect(p).toMatchObject({ side: 'above', free: true });
  });
  it('moves to another side when above is blocked, keeping the 12 px gap', () => {
    const card = { id: 'LB', box: { x: 500, y: 450, w: 300, h: 130 } };
    const [p] = placeLabels([tag('a', 470, 500)], [card]);
    expect(p.free).toBe(true);
    expect(p.side).not.toBe('above');
    const overlap = p.x < card.box.x + card.box.w + LABEL_GAP && p.x + p.w + LABEL_GAP > card.box.x && p.y < card.box.y + card.box.h + LABEL_GAP && p.y + p.h + LABEL_GAP > card.box.y;
    expect(overlap).toBe(false);
  });
  it('reports free=false (and keeps above) when every side is blocked', () => {
    const wall = { id: 'wall', box: { x: 0, y: 0, w: 1920, h: 1080 } };
    const [p] = placeLabels([tag('a', 600, 600)], [wall]);
    expect(p).toMatchObject({ free: false, side: 'above', blockedBy: 'wall' });
  });
  it('is deterministic and order-independent', () => {
    const a = placeLabels([tag('b', 700, 500), tag('a', 700, 500)], []);
    const b = placeLabels([tag('a', 700, 500), tag('b', 700, 500)], []);
    expect(a).toEqual(b);
  });
});

// TASK-018: hash chip + cart chips as obstacles; a tag landing on a server must not cover its cart chip
const gnodes: any[] = [
  { id: 'c1', kind: 'client', label: 'User A', ip: '203.0.113.10', pos: { x: 300, y: 300 } },
  { id: 'lb', kind: 'loadBalancer', label: 'Load balancer', pos: { x: 960, y: 500 } },
  { id: 's1', kind: 'server', label: 'Server 1', pos: { x: 1620, y: 300 } },
  { id: 's2', kind: 'server', label: 'Server 2', pos: { x: 1620, y: 500 } },
  { id: 's3', kind: 'server', label: 'Server 3', pos: { x: 1620, y: 700 } },
];
const overlap = (a: any, b: any) => a.x < b.x + b.w + LABEL_GAP && a.x + a.w + LABEL_GAP > b.x && a.y < b.y + b.h + LABEL_GAP && a.y + a.h + LABEL_GAP > b.y;

describe('label obstacles (TASK-018)', () => {
  const sim = simulate({ nodes: gnodes.map(({ pos, ...n }) => n), algorithm: 'ipHash', requests: [{ id: 'r1', clientId: 'c1', startFrame: 0, tag: 'A' }] });
  const ctx: LabelContext = { nodes: gnodes, schedule: sim, show: { requestTags: true, sessions: true, hashChip: true } };
  const r = sim.requests[0];
  it('the ipHash chip under the LB is an obstacle while it is visible, gone afterwards', () => {
    expect(labelObstacles(ctx, r.decision + 4).map((o) => o.id)).toContain('hash chip');
    expect(labelObstacles(ctx, r.decision - 1).map((o) => o.id)).not.toContain('hash chip');
    expect(labelObstacles(ctx, r.decision + 200).map((o) => o.id)).not.toContain('hash chip');
    expect(labelObstacles({ ...ctx, show: { ...ctx.show, hashChip: false } }, r.decision + 4).map((o) => o.id)).not.toContain('hash chip');
  });
  it('the cart chip of the server that served the user is an obstacle', () => {
    expect(labelObstacles(ctx, r.arrival + 20).map((o) => o.id)).toContain('cart c1');
  });
  it('a tag landing on a server never covers the cart chip or the hash chip (every frame of the flight)', () => {
    for (let f = r.arrival - 40; f <= r.arrival + 2; f++) {
      const obs = labelObstacles(ctx, f);
      for (const p of layoutTags(ctx, f)) for (const o of obs) expect(overlap({ x: Math.round(p.x), y: Math.round(p.y), w: p.w, h: p.h }, o.box) && o.id !== 'Server 1' && o.id !== 'Server 2' && o.id !== 'Server 3' ? o.id : null).toBeNull();
    }
  });
  it('a tag anchored in the cart column takes a free shifted corner instead of landing on the chip', () => {
    const chip = { id: 'cart c1', box: { x: 1316, y: 666, w: 120, h: 68 } };
    const above = { id: 'Server 2', box: { x: 1450, y: 432, w: 340, h: 136 } };
    const below = { id: 'Server 3', box: { x: 1450, y: 632, w: 340, h: 136 } };
    const [p] = placeLabels([{ key: 'fly', text: 'A', w: 68, h: 62, anchor: { x: 1419, y: 698, w: 0, h: 0 }, gap: 58, sideGap: 30, align: 'center' }], [chip, above, below]);
    expect(p.free).toBe(true);
    for (const o of [chip, above, below]) expect(overlap(p, o.box)).toBe(false);
  });
});
