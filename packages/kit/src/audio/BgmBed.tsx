// BgmBed — one BGM track under the whole composition, ducked under the narration spans (episode-level, absolute frames).
// Spans closer than 2 s are merged (hold through short pauses) and the duck is complete before the first word (see ducking.ts).
// A bed shorter than the episode is looped with a 3 s equal-power crossfade (bgmLoop.ts).
import React from 'react';
import { Audio, Sequence, staticFile } from 'remotion';
import { BED, bedVolume, buildDuckingKeyframes, type NarrationSpan } from './ducking';
import { planBgmLoop, segmentGain } from './bgmLoop';

export const BgmBed: React.FC<{ src: string; total: number; spans: NarrationSpan[]; durationFrames?: number }> = ({ src, total, spans, durationFrames = 0 }) => {
  const kf = buildDuckingKeyframes(spans);
  return (
    <>
      {planBgmLoop(durationFrames, total).map((seg) => (
        <Sequence key={seg.from} from={seg.from} durationInFrames={seg.frames} layout="none" name={`BGM ${seg.from}`}>
          <Audio src={staticFile(src)} volume={(f) => bedVolume(f + seg.from, total, kf, BED) * segmentGain(seg, f)} />
        </Sequence>
      ))}
    </>
  );
};
