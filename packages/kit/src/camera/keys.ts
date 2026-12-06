// Pure camera-key rules (no React): shared by GraphCamera (render) and the spec build (fails the build on a bad key).
export const MAX_ZOOM = 1.35;
export const DEFAULT_CAMERA_FRAMES = 26;
export const DEFAULT_DIM = 0.35;

export type CameraKey = {
  /** frame the move STARTS (scene-relative) */
  at: number;
  /** node ids to frame, or 'all' for the full graph */
  focus: string[] | 'all';
  /** 1 = full frame. ≤ 1.35. Ignored (= 1) for 'all'. */
  zoom?: number;
  /** opacity of non-focused nodes / edges / requests while focused (default 0.35). 'all' always restores 1. */
  dimOthers?: number;
  /** move length in frames (default 26, min 12) */
  dur?: number;
};

export const validateCameraKeys = (keys: CameraKey[]) => {
  keys.forEach((k, i) => {
    if ((k.zoom ?? 1) > MAX_ZOOM) throw new Error(`camera key ${i}: zoom ${k.zoom} > ${MAX_ZOOM}`);
    if ((k.dur ?? DEFAULT_CAMERA_FRAMES) < 12) throw new Error(`camera key ${i}: dur ${k.dur} < 12f (eases only, no snaps)`);
    if (i > 0 && k.at <= keys[i - 1].at) throw new Error(`camera keys must be strictly increasing in time (key ${i})`);
  });
};
