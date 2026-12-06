// EP01 generated data: beat frames, caption word frames, VO placement and sim inputs per scene.
// Source of truth: tools/legacy-ep01/regen.py → <episode>/legacy/scenarios.json, staged to <episode>/build/scenarios.json
// by tools/studio/stage.mjs and imported through the webpack alias @episode (see remotion.config.ts).
// Never type an EP01 frame in a scene file.
import json from '@episode/scenarios.json';
import type { EpisodeScenarios } from '../../kit';

export const EP01 = json as unknown as EpisodeScenarios;
export const scene = (id: string) => {
  const s = EP01.scenes[id];
  if (!s) throw new Error(`scenarios.json: no scene ${id}`);
  return s;
};
