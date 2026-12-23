// node --test tools/test/episodes-dir.test.mjs   (TASK-037: the folder rule; tools/test/test_episodes_dir.py runs this file too)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { episodeHome, findEpisode } from '../lib/episode-place.mjs';
import { episodeDir } from '../lib/episodes-dir.mjs';

const EP = 'ep07-queues', LESSON = 'claude-course-02-01-one-request';
const withRoot = (fn) => () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'eps-'));
  try { fn(root, (...p) => fs.mkdirSync(path.join(root, ...p), { recursive: true })); } finally { fs.rmSync(root, { recursive: true, force: true }); }
};

test('every id has one home', withRoot((root) => {
  assert.equal(episodeHome(root, EP), path.join(root, 'system-design', EP));
  assert.equal(episodeHome(root, LESSON), path.join(root, 'ai', 'claude-course', LESSON));
}));

test('other names are refused', withRoot((root) => {
  for (const id of ['ai-m02-l01-one-request', 'claude-course-2-1-x', 'claude-course-02-01', 'claude-course-02-01-One', 'ep7', '_channel', '_full-course', `../${EP}`])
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
}));

test('episodeDir uses the rule below EXPLAINER_EPISODES_DIR', withRoot((root, mk) => {
  const old = process.env.EXPLAINER_EPISODES_DIR;
  process.env.EXPLAINER_EPISODES_DIR = root;
  try { mk('system-design', EP); assert.equal(episodeDir(EP), path.join(root, 'system-design', EP)); }
  finally { if (old === undefined) delete process.env.EXPLAINER_EPISODES_DIR; else process.env.EXPLAINER_EPISODES_DIR = old; }
}));
