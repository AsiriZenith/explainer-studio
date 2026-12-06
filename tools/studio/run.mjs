#!/usr/bin/env node
// Run a Remotion CLI command in packages/studio for one episode: stages <episode>/build first, then passes
// --public-dir=<episode>/build/public and env EPISODE.
// Usage: node tools/studio/run.mjs <episode id> <remotion args...>
//   node tools/studio/run.mjs ep01-load-balancer studio src/index.ts
//   node tools/studio/run.mjs ep01-load-balancer still src/index.ts EP01-S04 out.png --frame=560
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { REPO } from '../lib/episodes-dir.mjs';
import { stage } from './stage.mjs';
import { cleanRepoTmp, useRepoTmp } from '../lib/tmp.mjs';

useRepoTmp(); // TEMP/TMP on the repo's drive (REPORT-007-feedback); children inherit it

const [episode, ...args] = process.argv.slice(2);
if (!episode || !args.length) {
  console.error('Usage: node tools/studio/run.mjs <episode id> <remotion args...>');
  process.exit(2);
}
const { pub } = stage(episode);
const r = spawnSync('npx', ['remotion', ...args, `--public-dir=${pub}`], {
  cwd: path.join(REPO, 'packages', 'studio'),
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, EPISODE: episode },
});
cleanRepoTmp();
process.exit(r.status ?? 1);
