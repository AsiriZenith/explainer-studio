import { describe, expect, it } from 'vitest';
import { resolveSfx } from '../src/audio/sfx';
import { BED, BED_V2, DUCK_PREROLL, bedVolume, buildDuckingKeyframes, gainToLufs, mergeVoSpans } from '../src/audio/ducking';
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
  it('is ducked under VO, rests in gaps ≥ 2 s, fades at both ends', () => {
    expect(bedVolume(300, 2000, kf)).toBeCloseTo(BED.duckedVolume, 6);
    expect(bedVolume(600, 2000, kf)).toBeCloseTo(BED.restVolume, 6);
    expect(bedVolume(0, 2000, kf)).toBe(0);
    expect(bedVolume(1999, 2000, kf)).toBeLessThan(0.01);
    expect(BED.duckedVolume).toBeLessThan(BED.restVolume);
  });
  it('v3 levels: bed ≈ −31 LUFS, under VO ≈ −45…−46 LUFS (−5 dB vs v2), VO (−21.7) stays ≥ 22 dB above the duck', () => {
    expect(gainToLufs(BED.restVolume)).toBeCloseTo(-31, 0);
    expect(gainToLufs(BED.duckedVolume)).toBeLessThanOrEqual(-45);
    expect(gainToLufs(BED.duckedVolume)).toBeGreaterThan(-47);
    expect(-21.7 - gainToLufs(BED.duckedVolume)).toBeGreaterThanOrEqual(22);
    expect(gainToLufs(BED.restVolume) - gainToLufs(BED_V2.restVolume)).toBeCloseTo(-5, 0);
  });
  it('the duck is complete BEFORE the first word (pre-roll)', () => {
    expect(bedVolume(200 - DUCK_PREROLL, 2000, kf)).toBeCloseTo(BED.duckedVolume, 6);
    expect(bedVolume(200 - DUCK_PREROLL - BED.attackFrames, 2000, kf)).toBeCloseTo(BED.restVolume, 6);
    expect(bedVolume(200, 2000, kf)).toBeCloseTo(BED.duckedVolume, 6);
  });
});

describe('duck hold / release rule (gap < 2 s holds, ≥ 2 s releases)', () => {
  const span = (a: number, b: number) => ({ startFrame: a, endFrame: b });
  it('merges spans whose gap is under 60 frames', () => {
    expect(mergeVoSpans([span(0, 100), span(159, 300)])).toEqual([span(0, 300)]);     // gap 59 → held
    expect(mergeVoSpans([span(0, 100), span(160, 300)])).toEqual([span(0, 100), span(160, 300)]); // gap 60 → released
    expect(mergeVoSpans([span(400, 500), span(0, 100), span(120, 300)])).toEqual([span(0, 300), span(400, 500)]);
  });
  it('envelope: stays ducked through a 1 s pause, comes back up during a 3 s gap', () => {
    const kf = buildDuckingKeyframes([span(300, 600), span(630, 900), span(990, 1200)]); // gaps: 30f (hold), 90f (release)
    expect(bedVolume(615, 3000, kf)).toBeCloseTo(BED.duckedVolume, 6);   // inside the 1 s pause: still ducked
    const mid = bedVolume(900 + BED.releaseFrames + 5, 3000, kf);
    expect(mid).toBeGreaterThan(BED.duckedVolume);                        // 90f gap: it has released …
    expect(bedVolume(990 - DUCK_PREROLL, 3000, kf)).toBeCloseTo(BED.duckedVolume, 6); // … and is down again before the next word
  });
});
