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
  thud: 'audio/sfx/thud.wav',
};

/** Sample length in frames at 30 fps (from audio-manifest.json); caps the <Sequence> so nothing hangs past its file. */
export const SFX_FRAMES: Record<SfxId, number> = { pop: 15, tick: 3, whoosh: 19, pen: 25, swell: 92, thud: 6 };

/** Per-sound trim on top of the cue's `vol` (TASK-012: the swell riser was −11.7 LUFS momentary on the final mix, louder than the VO → −11 dB; the S04 wipe whoosh reached −19 with no VO → −5 dB). */
export const SFX_TRIM: Partial<Record<SfxId, number>> = { swell: Math.pow(10, -11 / 20), whoosh: Math.pow(10, -5 / 20) };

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
  if (c.at === 'failures') {
    // the first n failures of the scene (a failed request lands its ✗ at failedAt); hits closer than 20f collapse into one
    if (!ctx.schedule) throw new Error('sfx: failures cue needs the scene schedule');
    const fr = ctx.schedule.requests.filter((r) => r.failed).map((r) => r.failedAt ?? r.end).sort((a, b) => a - b);
    const picked: number[] = [];
    for (const f of fr) if (!picked.length || f - picked[picked.length - 1] >= 20) picked.push(f);
    return picked.slice(0, c.first ?? 1).map((frame) => ({ frame, sound: c.sound, volume: c.vol, rate: 1 }));
  }
  if (c.at === 'demote') {
    if (ctx.demoteAt === undefined) throw new Error('sfx: demote cue needs demoteAt');
    return [{ frame: ctx.demoteAt, sound: c.sound, volume: c.vol, rate: 1 }];
  }
  return [{ frame: c.at, sound: c.sound, volume: c.vol, rate: 1 }];
};

// BGM bed + ducking live in ./ducking (pure, unit-tested); re-exported here so existing imports keep working.
export { BED, BED_V2, bedVolume, buildDuckingKeyframes, mergeVoSpans, VO_HOLD_GAP, DUCK_PREROLL, type DuckingConfig, type NarrationSpan } from './ducking';
