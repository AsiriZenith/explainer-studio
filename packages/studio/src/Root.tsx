// Single studio Root: renders ONE episode, chosen at bundle time by env EPISODE (→ REMOTION_EPISODE, set in remotion.config.ts).
// Episode data comes from <episodes dir>/<episode>/build (webpack alias @episode): scenes.json (TASK-008, built by `studio build`). Audio comes from build/public (--public-dir).
//   Episode          the whole built episode / slice (what `studio build` wrote)
//   Scene-SNN        one scene on its own (stills, QA)
// props: { stem: 'all' | 'vo' | 'bgm' | 'sfx' } selects the audio for the level measurements.
import React from 'react';
import { Composition } from 'remotion';
import scenesJson from '@episode/scenes.json';
import { EpisodeView, SceneView, type EpisodeViewProps } from './SceneRenderer';
import type { ScenesJson } from './kit';

const data = scenesJson as unknown as ScenesJson;
const V = (d: ScenesJson) => ({ fps: d.episode?.fps ?? 30, width: d.episode?.width ?? 1920, height: d.episode?.height ?? 1080 });

const Episode: React.FC<EpisodeViewProps> = (p) => <EpisodeView data={data} {...p} />;

export const Root: React.FC = () => {
  const id = process.env.REMOTION_EPISODE;
  if (!data.scenes?.length) throw new Error(`No scenes in build/scenes.json for "${id ?? ''}": run \`python tools/studio.py build ${id ?? '<episode>'}\` first.`);
  const v = V(data);
  return (
    <>
      <Composition id="Episode" component={Episode} durationInFrames={data.totalFrames} defaultProps={{ stem: 'all' } as EpisodeViewProps} {...v} />
      {data.scenes.map((s) => (
        <Composition key={s.id} id={`Scene-${s.id}`} component={(p: EpisodeViewProps) => <SceneView data={data} id={s.id} stem={p.stem} />}
          durationInFrames={s.frames} defaultProps={{ stem: 'all' } as EpisodeViewProps} {...v} />
      ))}
    </>
  );
};
