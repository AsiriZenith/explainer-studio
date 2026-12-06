// Looping a bed that is shorter than the episode (TASK-009): copies of the track overlap by a crossfade so 10-12 min episodes
// never hard-restart a 60-90 s bed. Pure; BgmBed renders one <Audio> per plan entry. Equal-power (sin/cos) fades.

export const BGM_CROSSFADE_FRAMES = 90; // 3 s @ 30 fps

export type BgmSegment = { from: number; frames: number; fadeIn: number; fadeOut: number };

/** Segments covering [0, total). Single segment when the track is long enough or its length is unknown (durationFrames <= 0). */
export const planBgmLoop = (durationFrames: number, total: number, crossfade = BGM_CROSSFADE_FRAMES): BgmSegment[] => {
  if (durationFrames <= 0 || durationFrames >= total) return [{ from: 0, frames: Math.max(1, total), fadeIn: 0, fadeOut: 0 }];
  const x = Math.min(crossfade, Math.floor(durationFrames / 3));
  const step = durationFrames - x;
  const out: BgmSegment[] = [];
  for (let from = 0; from < total; from += step) {
    out.push({ from, frames: durationFrames, fadeIn: from === 0 ? 0 : x, fadeOut: from + durationFrames >= total ? 0 : x });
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
