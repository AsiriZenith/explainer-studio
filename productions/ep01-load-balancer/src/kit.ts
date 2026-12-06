// Single import point for the shared kit (productions/_kit/src). Reuse and extend there; never fork here.
export * from '../../_kit/src/network';
export { loadSeriesFonts } from '../../_kit/src/theme/fonts';
export { COLORS, LAYOUT, BASE_LAYOUT, TYPE_ROLES } from '../../_kit/src/theme/tokens';
export { SeriesStage } from '../../_kit/src/stage/SeriesStage';
export { ChapterTitle, chapterDemoteAt, CHAPTER_CONTENT_DELAY, DEMOTE_FRAMES } from '../../_kit/src/chapter/ChapterTitle';
export { MarkerKeyText, markerDoneAt } from '../../_kit/src/emphasis/MarkerKeyText';
export { SentenceCaptions } from '../../_kit/src/captions/SentenceCaptions';
export { buildCues } from '../../_kit/src/captions/cues';
export { MaskWipe, MASK_WIPE_FRAMES } from '../../_kit/src/transitions/MaskWipe';
export { GlowOrbIntro, GLOW_ORB_INTRO_DURATION, type GlowOrbIntroProps } from '../../_kit/src/intro/GlowOrbIntro';
export { beatsOf, simInputOf } from '../../_kit/src/scenario/scenarios-json';
export { EASE, ramp } from '../../_kit/src/fixtures/Polish';
export { SfxLayer } from '../../_kit/src/audio/SfxLayer';
export { BgmBed } from '../../_kit/src/audio/BgmBed';
export { resolveSfx, type NarrationSpan } from '../../_kit/src/audio/sfx';
export { GraphCamera, cameraStateAt, MAX_ZOOM, type CameraKey, type GraphCameraProps } from '../../_kit/src/camera/GraphCamera';
export { chapterHue, CHAPTER_HUES, SERIES_HUE } from '../../_kit/src/theme/tokens';
