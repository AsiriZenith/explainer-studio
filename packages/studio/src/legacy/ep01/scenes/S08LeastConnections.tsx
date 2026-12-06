// S08 — Algorithm 3: Least connections (storyboard S08-least-connections.md). ARCH walk-through · NetworkGraph.
// Every request, ring, counter and tag comes from simulate(scenarios.json S08) — the same input the oracle tests check.
import React from 'react';
import { ChapterTitle, GraphCamera, SeriesStage, SfxLayer, beatsOf, chapterHue, resolveSfx, simInputOf, simulate, type GraphShow } from '../../../kit';
import { scene } from '../data';
import { SceneCaptions, SceneVo, baseEdges, baseNodes } from './common';

const SC = scene('S08');
const B = beatsOf(SC);
const schedule = simulate(simInputOf(SC));

export type S08Props = {
  chapterNo: string;
  chapter: string;
  sub: string;
  show: GraphShow;
  /** false: render the picture only (used as the frozen inner world of S04's mask-wipe) */
  withSound: boolean;
  withCaptions: boolean;
  /** QA override of the chapter hue (hue-strip stills); production derives it from `chapterNo`. */
  hue?: string;
};

export const S08_DEFAULTS: S08Props = {
  chapterNo: '03',
  chapter: 'Algorithms',
  sub: '3 · Least connections',
  show: { counters: 'active', serviceRings: true, requestTags: true, loadBars: false, orbs: true, counterHighlight: { at: B('B3'), dur: 30 } },
  withSound: true,
  withCaptions: true,
};

export const s08Duration = () => SC.frames;

export const S08LeastConnections: React.FC<Partial<S08Props>> = (props) => {
  const p = { ...S08_DEFAULTS, ...props };
  const hue = p.hue ?? chapterHue(p.chapterNo); // chapter tint comes from the chapter number, not from the scene
  return (
    <SeriesStage hue={hue}>
      <GraphCamera camera={SC.camera ?? []} nodes={baseNodes(SC)} edges={baseEdges()} schedule={schedule} show={p.show} settleAt={SC.frames - 45} hue={hue} />
      {/* chapter carried over from S05 (labels are replaced, never re-demoted); sub-label lands on B1 */}
      <ChapterTitle no={p.chapterNo} title={p.chapter} settled sub={p.sub} subAt={B('B1')} />
      {p.withCaptions && <SceneCaptions sc={SC} />}
      {p.withSound && <SceneVo sc={SC} />}
      {p.withSound && <SfxLayer cues={resolveSfx(SC, { schedule })} />}
    </SeriesStage>
  );
};
