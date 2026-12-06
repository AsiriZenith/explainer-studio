// BgmBed — one BGM track under the whole composition, ducked under the narration spans (episode-level, absolute frames).
// Spans closer than 2 s are merged (hold through short pauses) and the duck is complete before the first word (see ducking.ts).
import React from 'react';
import { Audio, staticFile } from 'remotion';
import { BED, bedVolume, buildDuckingKeyframes, type NarrationSpan } from './ducking';

export const BgmBed: React.FC<{ src: string; total: number; spans: NarrationSpan[] }> = ({ src, total, spans }) => {
  const kf = buildDuckingKeyframes(spans);
  return <Audio src={staticFile(src)} volume={(f) => bedVolume(f, total, kf, BED)} />;
};
