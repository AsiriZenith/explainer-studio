// EP01 generated data: beat frames, caption word frames, VO placement and sim inputs per scene.
// Source of truth: docs/tools/ep01/regen.py → scenarios.json. Never type an EP01 frame in a scene file.
import json from '../../../docs/tools/ep01/scenarios.json';
import type { EpisodeScenarios } from '../../_kit/src/scenario/scenarios-json';

export const EP01 = json as unknown as EpisodeScenarios;
export const scene = (id: string) => {
  const s = EP01.scenes[id];
  if (!s) throw new Error(`scenarios.json: no scene ${id}`);
  return s;
};
