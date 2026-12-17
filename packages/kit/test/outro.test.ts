import { describe, expect, it } from 'vitest';
import { OutroPropsSchema } from '../src/spec/schema';

const actions = (pulses: boolean[]) => pulses.map((pulse, i) => ({ icon: (['like', 'share', 'bell'] as const)[i], label: `p${i}`, at: `w${i}`, pulse }));

describe('Outro (call to action)', () => {
  it('takes three pills with at most one pulse', () => {
    expect(OutroPropsSchema.safeParse({ title: 'Thanks for watching', actions: actions([false, false, true]) }).success).toBe(true);
    expect(OutroPropsSchema.safeParse({ title: 'Thanks for watching', actions: actions([true, false, true]) }).success).toBe(false);
    expect(OutroPropsSchema.safeParse({ title: 'Thanks for watching', actions: actions([false, false]) }).success).toBe(false);
  });

  it('takes an optional fourth, timed pill (free PDF guide) with `until`', () => {
    const four = [{ icon: 'doc', label: 'Free PDF guide', at: 'w', until: 'x' }, ...actions([false, false, true])];
    expect(OutroPropsSchema.safeParse({ title: 'Thanks for watching', actions: four }).success).toBe(true);
    expect(OutroPropsSchema.safeParse({ title: 'Thanks for watching', actions: [...four, ...four] }).success).toBe(false);
  });
});

import { OUTRO_CARD, OUTRO_PILL_GAP, OUTRO_PILL_ROW_W, outroPillK, type OutroAction } from '../src/intro/GlowOrbIntro';

describe('Outro pill layout (TASK-031: Subscribe was clipped)', () => {
  const acts: OutroAction[] = [
    { icon: 'doc', label: 'Free PDF guide ↓', at: 100, until: 300 },
    { icon: 'like', label: 'Like', at: 330 },
    { icon: 'share', label: 'Share', at: 380 },
    { icon: 'bell', label: 'Subscribe', at: 430, pulse: true },
  ];
  // rough pill width at 48px Inter 600: padding 80 + icon 52 + gap 18 + ~0.56 em per char
  const pillW = (a: OutroAction) => 80 + 52 + 18 + a.label.length * 48 * 0.56;
  it('rows are as wide as the card, not wider', () => expect(OUTRO_PILL_ROW_W).toBe(OUTRO_CARD.w));
  it('Like, Share and Subscribe fit inside the card together', () => {
    const rest = acts.filter((a) => a.until === undefined);
    const total = rest.reduce((s, a) => s + pillW(a), 0) + OUTRO_PILL_GAP * (rest.length - 1);
    expect(total).toBeLessThan(OUTRO_PILL_ROW_W - 40);
  });
  it('after `until` exactly Like, Share, Subscribe are visible, and Subscribe stays to the end', () => {
    for (const f of [500, 600, 699]) {
      const vis = acts.filter((a) => outroPillK(a, f) > 0.99).map((a) => a.label);
      expect(vis).toEqual(['Like', 'Share', 'Subscribe']);
    }
    expect(outroPillK(acts[0], 400)).toBe(0);
  });
});

// @ts-expect-error plain .mjs tool
import { pillClusters } from '../../../tools/studio/outro-check.mjs';

describe('outro last-frame check (tools/studio/outro-check.mjs)', () => {
  const band = (spans: [number, number][]) => { const g = new Uint8Array(1180 * 130); for (const [a, b] of spans) for (let x = a; x <= b; x++) g[60 * 1180 + x] = 255; return g; };
  it('counts one bright cluster per pill label', () => {
    expect(pillClusters(band([[232, 320], [512, 641], [833, 1061]]), 1180, 130)).toHaveLength(3);
    expect(pillClusters(band([[675, 763], [954, 1084]]), 1180, 130)).toHaveLength(2);
  });
  it('keeps the letters of one word together', () => {
    expect(pillClusters(band([[100, 120], [135, 160], [170, 230]]), 1180, 130)).toHaveLength(1);
  });
});
