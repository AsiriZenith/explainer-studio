// Episodes-dir resolver for Node (TASK-006). Mirror of tools/lib/episodes_dir.py - keep the two in step.
//   episodes root : env EXPLAINER_EPISODES_DIR, else <repo>/../explainer-episodes
//   one episode   : <root>/<episode id>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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
  const d = path.join(episodesRoot(), id);
  if (!fs.existsSync(d)) throw new Error(`Episode folder not found: ${d}`);
  return d;
}
