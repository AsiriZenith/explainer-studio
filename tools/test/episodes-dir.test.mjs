// node --test tools/test/episodes-dir.test.mjs   (TASK-037: the folder rule; tools/test/test_episodes_dir.py runs this file too)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { episodeHome, findEpisode, isShort } from '../lib/episode-place.mjs';
import { episodeDir } from '../lib/episodes-dir.mjs';
import { sizeProblem } from '../lib/video-size.mjs';

const EP = 'ep07-queues', LESSON = 'claude-course-02-01-one-request', SHORT = 'short-01-one-waiter';
const withRoot = (fn) => () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'eps-'));
  try { fn(root, (...p) => fs.mkdirSync(path.join(root, ...p), { recursive: true })); } finally { fs.rmSync(root, { recursive: true, force: true }); }
};

test('every id has one home', withRoot((root) => {
  assert.equal(episodeHome(root, EP), path.join(root, 'system-design', EP));
  assert.equal(episodeHome(root, LESSON), path.join(root, 'ai', 'claude-course', LESSON));
  assert.equal(episodeHome(root, SHORT), path.join(root, 'shorts', SHORT));
  assert.deepEqual([EP, LESSON, SHORT].map(isShort), [false, false, true]);
}));

test('other names are refused', withRoot((root) => {
  for (const id of ['ai-m02-l01-one-request', 'claude-course-2-1-x', 'claude-course-02-01', 'claude-course-02-01-One', 'ep7', 'short-1-x', 'short-01', 'short-01-One', 'shorts', '_channel', '_full-course', `../${EP}`])
    assert.throws(() => episodeHome(root, id), /No folder rule for/, id);
}));

test('found in the right place', withRoot((root, mk) => {
  mk('system-design', EP); mk('ai', 'claude-course', LESSON);
  assert.equal(findEpisode(root, EP), path.join(root, 'system-design', EP));
  assert.equal(findEpisode(root, LESSON), path.join(root, 'ai', 'claude-course', LESSON));
}));

test('missing, at the old top level, in another category, or there twice: a clear stop', withRoot((root, mk) => {
  assert.throws(() => findEpisode(root, EP), /Episode folder not found: .*system-design/);
  mk(EP);
  assert.throws(() => findEpisode(root, EP), /is in the wrong place[^]*Move it to .*system-design/);
  mk('system-design', EP);
  assert.throws(() => findEpisode(root, EP), /exists in 2 places/);
  mk('ai', LESSON);
  assert.throws(() => findEpisode(root, LESSON), /is in the wrong place/);
  mk('system-design', SHORT);
  assert.throws(() => findEpisode(root, SHORT), /is in the wrong place[^]*Move it to .*shorts/);
  mk('shorts', SHORT);
  assert.throws(() => findEpisode(root, SHORT), /exists in 2 places/);
}));

test('episodeDir uses the rule below EXPLAINER_EPISODES_DIR', withRoot((root, mk) => {
  const old = process.env.EXPLAINER_EPISODES_DIR;
  process.env.EXPLAINER_EPISODES_DIR = root;
  try { mk('system-design', EP); assert.equal(episodeDir(EP), path.join(root, 'system-design', EP)); }
  finally { if (old === undefined) delete process.env.EXPLAINER_EPISODES_DIR; else process.env.EXPLAINER_EPISODES_DIR = old; }
}));

test('export: the video has the size of episode.yaml, and only two sizes exist (TASK-038)', () => {
  const wide = { width: 1920, height: 1080 }, tall = { width: 1080, height: 1920 };
  assert.equal(sizeProblem(wide, wide), '');
  assert.equal(sizeProblem(tall, tall), '');
  assert.equal(sizeProblem(wide, undefined), '');
  assert.match(sizeProblem(wide, tall), /size 1920x1080, need 1080x1920/);
  assert.match(sizeProblem(tall, wide), /size 1080x1920, need 1920x1080/);
  assert.match(sizeProblem({ width: 1080, height: 1080 }, { width: 1080, height: 1080 }), /is not 1920x1080 or 1080x1920/);
});
