// Looping a bed that is shorter than the episode (TASK-009): copies of the track overlap by a crossfade so 10-12 min episodes
// never hard-restart a 60-90 s bed. Pure; BgmBed renders one <Audio> per plan entry. Equal-power (sin/cos) fades.

export const BGM_CROSSFADE_FRAMES = 90; // 3 s @ 30 fps

export type BgmSegment = { from: number; frames: number; fadeIn: number; fadeOut: number; /** frames skipped at the start of the track for this copy */ offset: number };

/**
 * Segments covering [0, total). Single segment when the track is long enough or its length is unknown (durationFrames <= 0).
 * `loopStart` (frames): copies after the first start there instead of at 0, so a quiet intro plays once and the loop runs the body.
 * `start` (frames, TASK-038): the first copy begins here, so a short does not spend half its time in the quiet intro.
 */
export const planBgmLoop = (durationFrames: number, total: number, crossfade = BGM_CROSSFADE_FRAMES, loopStart = 0, start = 0): BgmSegment[] => {
  const first = Math.max(0, Math.min(start, Math.floor(durationFrames / 2)));
  if (durationFrames <= 0 || durationFrames - first >= total) return [{ from: 0, frames: Math.max(1, total), fadeIn: 0, fadeOut: 0, offset: first }];
  const ls = Math.max(0, Math.min(loopStart, Math.floor(durationFrames / 2)));
  const x = Math.min(crossfade, Math.floor((durationFrames - ls) / 3));
  const out: BgmSegment[] = [];
  let from = 0;
  for (let i = 0; from < total; i++) {
    const offset = i === 0 ? first : ls;
    const frames = durationFrames - offset;
    out.push({ from, frames, fadeIn: i === 0 ? 0 : x, fadeOut: from + frames >= total ? 0 : x, offset });
    from += frames - x;
  }
  return out;
};

/** Gain of a segment at a local frame (equal-power fades at the overlaps). */
export const segmentGain = (seg: BgmSegment, local: number): number => {
  let g = 1;
  if (seg.fadeIn > 0 && local < seg.fadeIn) g *= Math.sin((Math.max(0, local) / seg.fadeIn) * Math.PI / 2);
  const left = seg.frames - local;
  if (seg.fadeOut > 0 && left < seg.fadeOut) g *= Math.sin((Math.max(0, left) / seg.fadeOut) * Math.PI / 2);
  return g;
};
