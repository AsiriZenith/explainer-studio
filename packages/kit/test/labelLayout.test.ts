import { describe, expect, it } from 'vitest';
import { LABEL_GAP, placeLabels, type LabelReq } from '../src/network/labelLayout';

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
