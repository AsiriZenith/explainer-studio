// Pure transition timing (no React): shared by MaskWipe (render) and the spec build (default wipe start).
export const MASK_WIPE_LIFT = 12;
export const MASK_WIPE_GROW = 40;
/** frames from `start` until the window fills the frame */
export const MASK_WIPE_FRAMES = MASK_WIPE_LIFT + MASK_WIPE_GROW;
/** v2 parity: the wipe starts this many frames before the scene's last frame (window fills 16f before the cut). */
export const MASK_WIPE_HOLD_AFTER = 16;
