// SfxLayer — plays resolved SFX placements (scene-relative frames). One <Audio> per cue, capped at its sample length.
import React from 'react';
import { Audio, Sequence, staticFile } from 'remotion';
import { SFX_FILE, SFX_FRAMES, SFX_TRIM, type SfxPlacement } from './sfx';

export const SfxLayer: React.FC<{ cues: SfxPlacement[] }> = ({ cues }) => (
  <>
    {cues.map((c, i) => (
      <Sequence key={`${c.sound}-${c.frame}-${i}`} from={c.frame} durationInFrames={Math.ceil(SFX_FRAMES[c.sound] / c.rate) + 2} layout="none" name={`SFX ${c.sound}`}>
        <Audio src={staticFile(SFX_FILE[c.sound])} volume={c.volume * (SFX_TRIM[c.sound] ?? 1)} playbackRate={c.rate} />
      </Sequence>
    ))}
  </>
);
