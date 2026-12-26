import { describe, expect, it } from 'vitest';
import { BGM_CROSSFADE_FRAMES, planBgmLoop, segmentGain } from '../src/audio/bgmLoop';

describe('planBgmLoop', () => {
  it('plays once when the track is long enough or its length is unknown', () => {
    expect(planBgmLoop(5000, 4000)).toEqual([{ from: 0, frames: 4000, fadeIn: 0, fadeOut: 0, offset: 0 }]);
    expect(planBgmLoop(0, 4000)).toHaveLength(1);
  });
  it('overlaps copies by the crossfade and covers the whole episode', () => {
    const dur = 2600; // ~87 s
    const total = 12 * 60 * 30; // 12 min
    const plan = planBgmLoop(dur, total);
    const x = BGM_CROSSFADE_FRAMES;
    plan.forEach((s, i) => {
      expect(s.from).toBe(i * (dur - x));
      expect(s.fadeIn).toBe(i === 0 ? 0 : x);
    });
    const last = plan[plan.length - 1];
    expect(last.from + last.frames).toBeGreaterThanOrEqual(total);
    expect(plan[plan.length - 2].from + plan[plan.length - 2].frames).toBeLessThan(total);
    expect(last.fadeOut).toBe(0);
  });
  it('start: a short begins in the body of the track (TASK-038)', () => {
    expect(planBgmLoop(1560, 994, undefined, 375, 480)).toEqual([{ from: 0, frames: 994, fadeIn: 0, fadeOut: 0, offset: 480 }]);
    const two = planBgmLoop(1560, 1300, undefined, 375, 480);
    expect(two[0]).toMatchObject({ from: 0, frames: 1080, offset: 480 });
    expect(two[1]).toMatchObject({ from: 1080 - BGM_CROSSFADE_FRAMES, offset: 375 });
  });
  it('loopStart: the intro plays once, later copies start in the body and still cover the episode', () => {
    const dur = 2600, ls = 300, total = 9000;
    const plan = planBgmLoop(dur, total, BGM_CROSSFADE_FRAMES, ls);
    expect(plan[0].offset).toBe(0);
    plan.slice(1).forEach((s) => { expect(s.offset).toBe(ls); expect(s.frames).toBe(dur - ls); });
    plan.slice(1).forEach((s, i) => expect(s.from).toBe(plan[i].from + plan[i].frames - BGM_CROSSFADE_FRAMES));
    const last = plan[plan.length - 1];
    expect(last.from + last.frames).toBeGreaterThanOrEqual(total);
  });
  it('equal-power crossfade: in² + out² = 1 across the overlap', () => {
    const [a, b] = planBgmLoop(2600, 6000);
    for (const t of [0, 10, 45, 80, 89]) {
      const abs = b.from + t;
      const ga = segmentGain(a, abs - a.from);
      const gb = segmentGain(b, abs - b.from);
      expect(ga * ga + gb * gb).toBeCloseTo(1, 1);
    }
  });
});
