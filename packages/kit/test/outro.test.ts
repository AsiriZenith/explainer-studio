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
