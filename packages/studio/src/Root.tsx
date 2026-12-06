// Single studio Root: renders ONE episode, chosen at bundle time by env EPISODE (→ REMOTION_EPISODE, set in remotion.config.ts).
// Episode data comes from <episodes dir>/<episode>/build (webpack alias @episode); episode audio from build/public (--public-dir).
// Episodes still on the legacy hand-coded slice register here; TASK-008 replaces them with scene specs + SceneRenderer.
import React from 'react';
import { Ep01LegacyRoot } from './legacy/ep01/Root';

const ROOTS: Record<string, React.FC> = {
  'ep01-load-balancer': Ep01LegacyRoot,
};

export const Root: React.FC = () => {
  const id = process.env.REMOTION_EPISODE;
  const Episode = id ? ROOTS[id] : undefined;
  if (!Episode) {
    throw new Error(`Unknown or missing episode "${id ?? ''}". Set EPISODE=<id> (one of: ${Object.keys(ROOTS).join(', ')}).`);
  }
  return <Episode />;
};
