// Episodes-dir resolver for Node (TASK-006). Mirror of tools/lib/episodes_dir.py - keep the two in step.
//   episodes root : env EXPLAINER_EPISODES_DIR, else <repo>/../explainer-episodes
//   one episode   : found by its id, tools/lib/episode-place.mjs (system-design/epNN-…, ai/claude-course/claude-course-MM-LL-…)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findEpisode } from './episode-place.mjs';

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

export function episodesRoot() {
  const root = path.resolve(process.env.EXPLAINER_EPISODES_DIR || path.join(REPO, '..', 'explainer-episodes'));
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
    throw new Error(`Episodes folder not found: ${root}\nCreate it, or point EXPLAINER_EPISODES_DIR at it (default: <repo>/../explainer-episodes).`);
  }
  return root;
}

export function episodeDir(id) {
  if (!id) throw new Error('No episode given: set env EPISODE=<id> (e.g. ep01-load-balancer) or pass it as the first argument.');
  return findEpisode(episodesRoot(), id);
}
