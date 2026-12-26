// Vertical shorts (TASK-038): the frame and its safe area, one place for both. YouTube Shorts and TikTok draw their buttons and texts over the rest:
// nothing important in the top 120, bottom 320, left 60 and right 120 px. The background may go to the edges.
export const TALL = { w: 1080, h: 1920 } as const;
export const SAFE_INSET = { top: 120, bottom: 320, left: 60, right: 120 } as const;
export const SAFE = { x0: SAFE_INSET.left, x1: TALL.w - SAFE_INSET.right, y0: SAFE_INSET.top, y1: TALL.h - SAFE_INSET.bottom } as const;
/** a picture around the middle of the frame may be this wide: the right inset counts on both sides */
export const SAFE_W = 2 * Math.min(TALL.w / 2 - SAFE.x0, SAFE.x1 - TALL.w / 2);
/** text sizes that can be read on a phone */
export const TALL_TEXT = { key: 64, name: 44 } as const;
/** is this box inside the safe area? */
export const inSafe = (b: { x0: number; x1: number; y0: number; y1: number }): boolean => b.x0 >= SAFE.x0 && b.x1 <= SAFE.x1 && b.y0 >= SAFE.y0 && b.y1 <= SAFE.y1;
