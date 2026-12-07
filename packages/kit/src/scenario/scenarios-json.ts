// Types + helpers for an episode's generated scenarios.json (tools/legacy-ep01/scenarios.py).
// The JSON is the ONLY source of beat frames, caption word frames and NetworkGraph sim inputs for an
// episode — nothing frame-keyed is hand-typed in TypeScript (REPORT-003-feedback, TASK-004 step 0).
import type { SimInput, SimNode, SimRequest, StateEvent, HealthCheckConfig, Algorithm } from '../network/types';
import type { Pt } from '../theme/tokens';
import type { CameraKey } from '../camera/GraphCamera';

export type ScenarioWord = { w: string; f: number };

export type SfxId = 'pop' | 'tick' | 'whoosh' | 'pen' | 'swell' | 'thud';
export type SfxCue = { sound: SfxId; at: number | 'demote' | 'landings' | 'failures'; vol: number; first?: number };

export type SceneVo = {
  /** file under public/, e.g. "vo/ep01-S04.wav" */
  file: string;
  durationS: number;
  /** frame (scene-relative) the audio starts */
  at: number;
  /** how beats/words were placed on the VO: 'uniform' | 'pauses' */
  mode: string;
};

export type SceneScenario = {
  id: string;
  title: string;
  /** episode start frame */
  start: number;
  frames: number;
  lead: number;
  tail: number;
  beats: Record<string, number>;
  words: ScenarioWord[];
  vo: SceneVo | null;
  /** GraphCamera keyframes (frags.md `cam:` lines), frames scene-relative and already resolved from beats / words / sim facts. */
  camera?: CameraKey[];
  /** Sound cues (frags.md `sfx:` lines). `at` is a frame, or a symbol the scene resolves: 'demote' (chapter demote start) | 'landings' (first N requests landing on a server). */
  sfx?: SfxCue[];
  sim?: {
    nodes: SimNode[];
    algorithm: Algorithm;
    requests: SimRequest[];
    stateEvents?: Array<StateEvent | { frame: number; nodeId: string; type: string }>;
    healthChecks?: HealthCheckConfig;
  };
};

export type EpisodeScenarios = {
  fps: number;
  layout: Record<string, Pt>;
  scenes: Record<string, SceneScenario>;
  totalFrames: number;
};

/** Beat frame accessor that fails loudly on a typo (a missing beat must never silently become NaN). */
export const beatsOf = (scene: SceneScenario) => (id: string, offset = 0): number => {
  const f = scene.beats[id];
  if (f === undefined) throw new Error(`${scene.id}: no beat ${id}`);
  return f + offset;
};

/** SimInput for the TS simulate(). State events the TS sim does not know yet (e.g. removeFromPool, ext. b) are dropped. */
export const simInputOf = (scene: SceneScenario, known: string[] = ['crash', 'recover', 'slow']): SimInput => {
  if (!scene.sim) throw new Error(`${scene.id}: no sim input in scenarios.json`);
  const { nodes, algorithm, requests, stateEvents, healthChecks } = scene.sim;
  return {
    nodes,
    algorithm,
    requests,
    ...(stateEvents ? { stateEvents: stateEvents.filter((e) => known.includes(e.type)) as StateEvent[] } : {}),
    ...(healthChecks ? { healthChecks } : {}),
  };
};
