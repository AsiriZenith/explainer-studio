// BGM bed levels + ducking (idea ported from technical-story-engine src/shared/audio/music-ducking.ts). Pure.
//
// Levels are Remotion volume multipliers on the file. The upstream track (g-eazy-nba-type.mp3) measures −16.4 LUFS integrated, so
//   gain g  ↔  −16.4 + 20·log10(g) LUFS.
// v2 (TASK-004B):  rest 0.33 ≈ −26 LUFS, ducked 0.15 ≈ −33 LUFS  (user: "still too loud overall, could be tiring").
// v3 (TASK-008, REPORT-004B-feedback "BGM level — second ear-check"):
//   bed without VO  ≈ −31 LUFS  → 0.186   (−5 dB vs v2)
//   bed under VO    ≈ −45 LUFS  → 0.033   (nominal −46; VO ≈ −21.7 LUFS ⇒ ≥ 22 dB of margin while speaking — verified on rendered stems,
//                                          first try with 0.037 measured 21.9 dB on S04, so the duck got 1 dB deeper)
// NB the nominal figures use the track's INTEGRATED loudness; its first bars are quieter, so windows measure a few dB lower (see REPORT-008).
// Timing rules (same feedback):
//   • the duck is fully down BEFORE the first word: attack finishes `DUCK_PREROLL` frames before the span starts
//   • the duck is HELD through gaps in the narration shorter than `VO_HOLD_GAP` (2 s): no pumping between sentences;
//     it releases only on gaps ≥ 2 s (intro, transitions, think-holds)
// SFX levels are untouched by this file.

export type DuckingConfig = {
  restVolume: number; duckedVolume: number; attackFrames: number; releaseFrames: number; fadeInFrames: number; fadeOutFrames: number;
};

// v4 (TASK-012, REPORT-011-feedback P0.3): targets are now on the FINAL mix (after the ~+8.6 dB loudness master gain, VO ≈ −14 LUFS):
//   bed without VO ≈ −30 LUFS → 0.0825 (v3 rested at −22 in the shipped file)   ·   bed under VO → 0.01804 (≈ −43.3 LUFS: 1.3 dB under the −42 target so the
//   ≥ 28 dB margin also holds in the quietest-voiced scene, S13)
export const BED: DuckingConfig = { restVolume: 0.0825, duckedVolume: 0.01804, attackFrames: 12, releaseFrames: 24, fadeInFrames: 60, fadeOutFrames: 90 };
// Remotion rounds a per-frame volume to steps of 1/97 (≈ 6 dB apart at this level). So the staged bed file (`bedSrc`, written by
// tools/studio/stage.mjs) is attenuated by 1/BED_PREGAIN and the playback volume multiplied by it: the steps become BED_PREGAIN× finer.
export const BED_PREGAIN = 8;
export const bedSrc = (src: string): string => src.replace(/\.[a-z0-9]+$/i, '.bed.wav');
/** The v3 bed (rested at −22 LUFS in the final file), kept for the v2-vs-v3 comparison. */
export const BED_V3: DuckingConfig = { restVolume: 0.186, duckedVolume: 0.033, attackFrames: 12, releaseFrames: 24, fadeInFrames: 60, fadeOutFrames: 90 };
/** The v2 bed, kept only so the report can compare v2 vs v3 numerically. */
export const BED_V2: DuckingConfig = { restVolume: 0.33, duckedVolume: 0.15, attackFrames: 9, releaseFrames: 24, fadeInFrames: 60, fadeOutFrames: 90 };

/** Narration gaps shorter than this keep the duck down (2 s @ 30 fps). */
export const VO_HOLD_GAP = 60;
/** The duck is complete this many frames before the first word of a span. */
export const DUCK_PREROLL = 6;

export type NarrationSpan = { startFrame: number; endFrame: number };
type Keyframes = { inputRange: number[]; outputRange: number[] };

/** Merge spans (any order) whose gap is < holdGap frames: that is the "hold the duck through short pauses" rule. */
export const mergeVoSpans = (spans: readonly NarrationSpan[], holdGap = VO_HOLD_GAP): NarrationSpan[] => {
  const sorted = [...spans].sort((a, b) => a.startFrame - b.startFrame);
  const out: NarrationSpan[] = [];
  for (const s of sorted) {
    const last = out[out.length - 1];
    if (last && s.startFrame - last.endFrame < holdGap) last.endFrame = Math.max(last.endFrame, s.endFrame);
    else out.push({ ...s });
  }
  return out;
};

export const buildDuckingKeyframes = (spans: readonly NarrationSpan[], cfg: DuckingConfig = BED, preroll = DUCK_PREROLL): Keyframes => {
  const inputRange: number[] = [];
  const outputRange: number[] = [];
  const push = (f: number, v: number) => { inputRange.push(f); outputRange.push(v); };
  const last = () => inputRange[inputRange.length - 1] ?? -Infinity;
  const merged = mergeVoSpans(spans);
  merged.forEach((s, i) => {
    const downAt = s.startFrame - preroll;                 // fully ducked here, before the first word
    const attackStart = downAt - cfg.attackFrames;
    if (attackStart > last()) push(attackStart, cfg.restVolume);
    push(Math.max(downAt, last() + 1), cfg.duckedVolume);
    push(Math.max(s.endFrame, last() + 1), cfg.duckedVolume);
    const nextAttack = merged[i + 1] ? merged[i + 1].startFrame - preroll - cfg.attackFrames : Infinity;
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

/** gain → LUFS of the upstream track at that gain */
export const TRACK_LUFS = -16.4;
export const gainToLufs = (g: number) => TRACK_LUFS + 20 * Math.log10(g);
