// Shared scene plumbing for EP01: base graph from scenarios.json, the scene's VO track and its captions.
import React from 'react';
import { Audio, Sequence, staticFile } from 'remotion';
import type { SceneScenario } from '../../../_kit/src/scenario/scenarios-json';
import type { CueOptions } from '../../../_kit/src/captions/cues';
import { SentenceCaptions, type GraphEdge, type GraphNode } from '../kit';
import { EP01 } from '../data';

/** BASE graph (3 clients → LB → 3 servers) at the generated BASE_LAYOUT. */
export const baseNodes = (sc: SceneScenario): GraphNode[] =>
  sc.sim!.nodes.map((n) => ({ id: n.id, kind: n.kind, label: n.label, pos: EP01.layout[n.id] }));

export const baseEdges = (): GraphEdge[] => [
  ...['c1', 'c2', 'c3'].map((c) => ({ id: `${c}-lb`, from: c, to: 'lb' })),
  ...['s1', 's2', 's3'].map((s) => ({ id: `lb-${s}`, from: 'lb', to: s })),
];

/** The scene's scratch VO (if any), placed at its generated frame. */
export const SceneVo: React.FC<{ sc: SceneScenario; volume?: number }> = ({ sc, volume = 1 }) =>
  sc.vo ? (
    <Sequence from={sc.vo.at} layout="none" name={`VO ${sc.id}`}>
      <Audio src={staticFile(sc.vo.file)} volume={volume} />
    </Sequence>
  ) : null;

export const SceneCaptions: React.FC<{ sc: SceneScenario; options?: CueOptions }> = ({ sc, options }) => (
  <SentenceCaptions words={sc.words} options={{ until: sc.frames, ...options }} />
);
