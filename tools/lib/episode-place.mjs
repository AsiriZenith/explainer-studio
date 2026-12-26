// Where an episode lives inside the episodes folder (TASK-037). The ONE rule for Node; tools/lib/episodes_dir.py is its Python mirror: keep the two in step.
//   epNN-slug                  →  <root>/system-design/epNN-slug
//   claude-course-MM-LL-slug   →  <root>/ai/claude-course/claude-course-MM-LL-slug
//   short-NN-slug              →  <root>/shorts/short-NN-slug   (TASK-038: vertical shorts, 1080 x 1920)
// No import.meta in this file: packages/studio/remotion.config.ts imports it too, and Remotion runs that file as CommonJS.
import fs from 'node:fs';
import path from 'node:path';

export const PLACES = [
  { dir: ['system-design'], id: /^ep\d{2,}-[a-z0-9]+(?:-[a-z0-9]+)*$/ },
  { dir: ['ai', 'claude-course'], id: /^claude-course-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/ },
  { dir: ['shorts'], id: /^short-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/ },
];
/** folders in which an episode must NOT be, unless the rule above says so ('' = the old top level) */
const LOOK = [[], ['system-design'], ['ai'], ['ai', 'claude-course'], ['shorts']];
/** a vertical short: no chapters, no outro, no end screen */
export const isShort = (id) => /^short-\d{2}-/.test(id);

const isDir = (p) => fs.existsSync(p) && fs.statSync(p).isDirectory();

/** the folder where this id belongs (it may not exist yet) */
export function episodeHome(root, id) {
  const place = PLACES.find((p) => p.id.test(id));
  if (!place) throw new Error(`No folder rule for "${id}": an id looks like ep02-caching (epNN-slug), claude-course-02-01-life-of-one-request (claude-course-MM-LL-slug) or short-01-one-waiter (short-NN-slug), lowercase, hyphens.`);
  return path.join(root, ...place.dir, id);
}

/** the existing folder of this id; stops when it is missing, in the wrong place, or there twice */
export function findEpisode(root, id) {
  const home = episodeHome(root, id);
  const found = LOOK.map((d) => path.join(root, ...d, id)).filter(isDir);
  if (found.length > 1) throw new Error(`Episode ${id} exists in ${found.length} places, keep only ${home}:\n  ${found.join('\n  ')}`);
  if (!found.length) throw new Error(`Episode folder not found: ${home}`);
  if (found[0] !== home) throw new Error(`Episode ${id} is in the wrong place: ${found[0]}\nMove it to ${home}`);
  return home;
}
