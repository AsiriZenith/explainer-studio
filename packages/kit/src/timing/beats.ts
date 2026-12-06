// Explainer timing helpers (new; extends the copied scene-timing / audio-duration).
// Scratch rule (WORKFLOW.md): 150 wpm @30fps = 12 frames per narration word.

export const FPS = 30;
export const FRAMES_PER_WORD = 12;

export const secondsToFrames = (seconds: number, fps = FPS): number => Math.round(seconds * fps);
export const framesToSeconds = (frames: number, fps = FPS): number => frames / fps;

/** Scratch scene length: lead + words × 12 + think-holds + tail (storyboard README rule). */
export const scratchSceneFrames = (o: { lead: number; words: number; holds?: number; tail: number }): number =>
  o.lead + o.words * FRAMES_PER_WORD + (o.holds ?? 0) + o.tail;

/** Scratch beat frame: lead + 12 × words before the trigger word + holds before it. */
export const scratchBeatFrame = (o: { lead: number; wordsBefore: number; holdsBefore?: number }): number =>
  o.lead + o.wordsBefore * FRAMES_PER_WORD + (o.holdsBefore ?? 0);
