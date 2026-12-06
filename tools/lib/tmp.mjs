// REPORT-007-feedback engine rule: tools and renders keep TEMP/TMP on the repo's drive (<repo>/.cache/tmp), never on C:.
// useRepoTmp() points this process (and every child that inherits process.env) there; cleanRepoTmp() empties it.
import fs from 'node:fs';
import path from 'node:path';
import { REPO } from './episodes-dir.mjs';

export const REPO_TMP = path.join(REPO, '.cache', 'tmp');

export function useRepoTmp() {
  fs.mkdirSync(REPO_TMP, { recursive: true });
  process.env.TEMP = REPO_TMP;
  process.env.TMP = REPO_TMP;
  process.env.TMPDIR = REPO_TMP;
  return REPO_TMP;
}

export function cleanRepoTmp() {
  for (const e of fs.existsSync(REPO_TMP) ? fs.readdirSync(REPO_TMP) : []) fs.rmSync(path.join(REPO_TMP, e), { recursive: true, force: true });
}
