// Bundled by tools/studio/audio-mix.mjs (esbuild): the ffmpeg audio engine reads the SAME pure functions the Remotion composition uses
// (ducking curve, bed loop plan, SFX tables), so the two engines cannot drift apart.
export { BED, bedVolume, buildDuckingKeyframes } from '../../packages/kit/src/audio/ducking';
export { planBgmLoop, segmentGain } from '../../packages/kit/src/audio/bgmLoop';
export { SFX_FILE, SFX_FRAMES, SFX_TRIM } from '../../packages/kit/src/audio/sfx';
