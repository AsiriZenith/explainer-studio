import { describe, expect, it } from 'vitest';
import { BED, bedVolume, buildDuckingKeyframes, resolveSfx } from '../src/audio/sfx';
import { simulate } from '../src/network/simulate';
import { BASE_NODES, DEV_RR } from '../src/dev/scenarios';

describe('resolveSfx', () => {
  const sched = simulate(DEV_RR);
  const sc: any = { sfx: [
    { sound: 'whoosh', at: 'demote', vol: 0.5 },
    { sound: 'pop', at: 140, vol: 0.8 },
    { sound: 'tick', at: 'landings', vol: 0.7, first: 3 },
  ] };
  it('resolves symbols, takes the first 3 landings only, steps −3 dB', () => {
    const c = resolveSfx(sc, { demoteAt: 48, schedule: sched });
    const ticks = c.filter((x) => x.sound === 'tick');
    expect(ticks).toHaveLength(3);
    expect(ticks[1].volume / ticks[0].volume).toBeCloseTo(Math.pow(10, -3 / 20), 6);
    expect(c.find((x) => x.sound === 'whoosh')!.frame).toBe(48);
    expect(c.map((x) => x.frame)).toEqual([...c.map((x) => x.frame)].sort((a, b) => a - b));
  });
});

describe('BGM ducking', () => {
  const kf = buildDuckingKeyframes([{ startFrame: 200, endFrame: 500 }, { startFrame: 700, endFrame: 900 }]);
  it('is ducked under VO, rests in gaps, fades at both ends', () => {
    expect(bedVolume(300, 2000, kf)).toBeCloseTo(BED.duckedVolume, 6);
    expect(bedVolume(600, 2000, kf)).toBeCloseTo(BED.restVolume, 6);
    expect(bedVolume(0, 2000, kf)).toBe(0);
    expect(bedVolume(1999, 2000, kf)).toBeLessThan(0.01);
    expect(BED.duckedVolume).toBeLessThan(BED.restVolume);
  });
});
