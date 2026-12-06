// SFX + BGM mixing data (TASK-004B). Cues come from the storyboard (frags.md `sfx:` lines → scenarios.json `sfx`) and from
// the simulation (request landings) — never typed per scene. Files: public/audio/sfx/*.wav (CC0, Freesound; see
// FREESOUND-CREDITS.md), gain-normalised to a −12 dBFS sample peak so `vol` is a plain level relative to that.
import type { SceneScenario, SfxCue, SfxId } from '../scenario/scenarios-json';
import type { Schedule } from '../network/types';

export const SFX_FILE: Record<SfxId, string> = {
  pop: 'audio/sfx/pop.wav',
  tick: 'audio/sfx/tick.wav',
  whoosh: 'audio/sfx/whoosh.wav',
  pen: 'audio/sfx/pen.wav',
  swell: 'audio/sfx/swell.wav',
};

/** Sample length in frames at 30 fps (from audio-manifest.json); caps the <Sequence> so nothing hangs past its file. */
export const SFX_FRAMES: Record<SfxId, number> = { pop: 15, tick: 3, whoosh: 19, pen: 25, swell: 92 };

export type SfxPlacement = { frame: number; sound: SfxId; volume: number; rate: number };

const DB3 = Math.pow(10, -3 / 20);

/** Server-arrival frames of the first n successful requests, in order (the "request lands" moments). */
export const landingFrames = (schedule: Schedule, n: number): number[] =>
  schedule.requests.filter((r) => !r.failed).map((r) => r.arrival).sort((a, b) => a - b).slice(0, n);

/**
 * Resolve a scene's storyboard cues to frames. 'demote' = the chapter-demote start (kit function, passed in);
 * 'landings' = the first `first` request landings of the scene's schedule: same tick sample, −3 dB per hit, rate 1 / 0.92 / 1.08
 * (the storyboard's "2 alternating samples", with one sample).
 */
export const resolveSfx = (sc: SceneScenario, ctx: { demoteAt?: number; schedule?: Schedule }): SfxPlacement[] => {
  const out: SfxPlacement[] = [];
  for (const c of sc.sfx ?? []) out.push(...expand(c, ctx));
  return out.sort((a, b) => a.frame - b.frame);
};

const expand = (c: SfxCue, ctx: { demoteAt?: number; schedule?: Schedule }): SfxPlacement[] => {
  if (c.at === 'landings') {
    if (!ctx.schedule) throw new Error('sfx: landings cue needs the scene schedule');
    return landingFrames(ctx.schedule, c.first ?? 3).map((frame, i) => ({
      frame, sound: c.sound, volume: c.vol * Math.pow(DB3, i), rate: [1, 0.92, 1.08][i % 3],
    }));
  }
  if (c.at === 'demote') {
    if (ctx.demoteAt === undefined) throw new Error('sfx: demote cue needs demoteAt');
    return [{ frame: ctx.demoteAt, sound: c.sound, volume: c.vol, rate: 1 }];
  }
  return [{ frame: c.at, sound: c.sound, volume: c.vol, rate: 1 }];
};

// ── BGM bed with ducking (idea ported from technical-story-engine src/shared/audio/music-ducking.ts) ──────────────
// Levels are Remotion volume multipliers on the file (g-eazy-nba-type.mp3 measures −16.4 LUFS integrated):
// rest 0.33 ≈ −26 LUFS, ducked 0.15 ≈ −33 LUFS under VO (VO measures ≈ −21.7 LUFS integrated, peaks −4…−5 dBFS).
export type DuckingConfig = {
  restVolume: number; duckedVolume: number; attackFrames: number; releaseFrames: number; fadeInFrames: number; fadeOutFrames: number;
};
export const BED: DuckingConfig = { restVolume: 0.33, duckedVolume: 0.15, attackFrames: 9, releaseFrames: 24, fadeInFrames: 60, fadeOutFrames: 90 };

export type NarrationSpan = { startFrame: number; endFrame: number };
type Keyframes = { inputRange: number[]; outputRange: number[] };

export const buildDuckingKeyframes = (spans: readonly NarrationSpan[], cfg: DuckingConfig = BED): Keyframes => {
  const inputRange: number[] = [];
  const outputRange: number[] = [];
  const push = (f: number, v: number) => { inputRange.push(f); outputRange.push(v); };
  const last = () => inputRange[inputRange.length - 1] ?? -Infinity;
  spans.forEach((s, i) => {
    const attackStart = s.startFrame - cfg.attackFrames;
    if (attackStart > last()) push(attackStart, cfg.restVolume);
    push(Math.max(s.startFrame, last() + 1), cfg.duckedVolume);
    push(Math.max(s.endFrame, last() + 1), cfg.duckedVolume);
    const nextAttack = spans[i + 1] ? spans[i + 1].startFrame - cfg.attackFrames : Infinity;
    const releaseEnd = s.endFrame + cfg.releaseFrames;
    if (releaseEnd < nextAttack) push(releaseEnd, cfg.restVolume);
  });
  return { inputRange, outputRange };
};

/** BGM volume at an absolute episode/slice frame: ducking envelope × overall fade in/out. Pure. */
export const bedVolume = (frame: number, total: number, kf: Keyframes, cfg: DuckingConfig = BED): number => {
  const clampTo = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
  const lerp = (x: number, xs: number[], ys: number[]) => {
    if (xs.length === 0) return cfg.restVolume;
    if (x <= xs[0]) return ys[0];
    for (let i = 1; i < xs.length; i++) if (x <= xs[i]) return ys[i - 1] + ((ys[i] - ys[i - 1]) * (x - xs[i - 1])) / (xs[i] - xs[i - 1]);
    return ys[ys.length - 1];
  };
  const duck = lerp(frame, kf.inputRange, kf.outputRange);
  const fin = clampTo(frame / cfg.fadeInFrames, 0, 1);
  const fout = clampTo((total - frame) / cfg.fadeOutFrames, 0, 1);
  return duck * Math.min(fin, fout);
};
