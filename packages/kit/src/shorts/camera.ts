// Shorts motion kit (TASK-040): the camera of a one-take short. A slow push-in on every beat, and between two beats a short zoom or whip
// instead of a hard cut. Pure and continuous: the same frame always gives the same camera, and it never jumps.
import { EASE, ramp } from '../fixtures/Polish';

export type Camera = { scale: number; x: number; /** px of blur while whipping */ blur: number };
export const CAMERA = { push: 0.035, before: 6, after: 10, punch: 0.035, whip: 38, blur: 5 } as const;

/** `beats` = the first frame of every beat (the first is 0), `total` = the length of the video. Transitions take turns: zoom, whip, zoom … */
export const cameraAt = (beats: number[], total: number, f: number): Camera => {
  const { push, before, after, punch, whip, blur } = CAMERA;
  let i = 0;
  for (let k = 1; k < beats.length; k++) if (f >= beats[k] - before) i = k;
  const from = i ? beats[i] + after : 0, to = i + 1 < beats.length ? beats[i + 1] - before : total;
  if (!i || f >= from) return { scale: 1 + push * Math.min(1, Math.max(0, (f - from) / Math.max(1, to - from))), x: 0, blur: 0 };
  const u = ramp(f, beats[i] - before, before + after, EASE.linear), bump = Math.sin(Math.PI * u) ** 2, back = 1 + push * (1 - EASE.smooth(u));
  return i % 2 ? { scale: back + punch * bump, x: 0, blur: 0 } : { scale: back, x: (i % 4 ? 1 : -1) * whip * bump, blur: blur * bump };
};
/** the frames on which a transition is heard */
export const transitionFrames = (beats: number[]): number[] => beats.slice(1).map((b) => b - CAMERA.before);
