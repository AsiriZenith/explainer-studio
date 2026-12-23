// REPORT-007-feedback engine rule: tools and renders keep TEMP/TMP on the repo's drive (<repo>/.cache/tmp), never on C:.
// useRepoTmp() points this process (and every child that inherits process.env) there. TASK-A03: every run has its own folder in it: the one of the studio.py
// that started this program (env STUDIO_TMP), else a new one, and cleanRepoTmp() removes only that new one. A finishing run never empties the folder of another.
import fs from 'node:fs';
import path from 'node:path';
import { REPO } from './episodes-dir.mjs';

const OWNER = !process.env.STUDIO_TMP;
export const REPO_TMP = process.env.STUDIO_TMP ?? path.join(REPO, '.cache', 'tmp', `node-${process.pid}`);

export function useRepoTmp() {
  fs.mkdirSync(REPO_TMP, { recursive: true });
  process.env.STUDIO_TMP = REPO_TMP;
  process.env.TEMP = REPO_TMP;
  process.env.TMP = REPO_TMP;
  process.env.TMPDIR = REPO_TMP;
  return REPO_TMP;
}

export function cleanRepoTmp() {
  if (OWNER) fs.rmSync(REPO_TMP, { recursive: true, force: true });
}
