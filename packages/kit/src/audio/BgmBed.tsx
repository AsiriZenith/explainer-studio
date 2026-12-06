// BgmBed — one looped-free BGM track under the whole composition, ducked under the VO spans (episode-level, absolute frames).
import React from 'react';
import { Audio, staticFile } from 'remotion';
import { BED, bedVolume, buildDuckingKeyframes, type NarrationSpan } from './sfx';

export const BgmBed: React.FC<{ src: string; total: number; spans: NarrationSpan[] }> = ({ src, total, spans }) => {
  const kf = buildDuckingKeyframes(spans);
  return <Audio src={staticFile(src)} volume={(f) => bedVolume(f, total, kf, BED)} />;
};
