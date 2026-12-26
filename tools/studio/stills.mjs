#!/usr/bin/env node
// `studio stills <lesson>` (TASK-A03): full-size stills of every scene at its settled beats, and contact sheets, WITHOUT a render. Look at these before the first render.
//   node tools/studio/stills.mjs <episode> [--scenes S03,S09:120,S09:400]      S09:120 = exactly this frame of S09
// Reads build/scenes.json (the command `studio stills` builds it first). Works for `custom` scenes with word-timed props (all lesson scenes); other scenes get three frames.
// Output, in renders/review/: all-scenes/SNN-ffff.png · sheet-NN.jpg (6 stills, half size) · phone-NN.jpg (12 stills, 400 px wide = a phone).
// A run replaces the stills of the scenes it draws and all sheets; it touches nothing else.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { episodeDir, REPO } from '../lib/episodes-dir.mjs';

/** every frame number in the props that is called at / …At / until is a beat */
export const beatsOf = (v, key = '') => typeof v === 'number' ? (/(^at$|At$)/.test(key) ? [v] : [])
  : Array.isArray(v) ? v.flatMap((x) => beatsOf(x, key)) : v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => beatsOf(x, k)) : [];
/** a still SETTLE frames after each group of beats (beats closer than GAP frames are one group), plus the last frame but one */
export const SETTLE = 28, GAP = 30;
export const framesOf = (scene) => {
  // a one-take component (TASK-038) counts its frames from the start of the video: `take.start` = where this scene begins
  const last = scene.frames - 2, from = scene.custom?.props.take?.start ?? 0, beats = scene.custom ? [...new Set(beatsOf(scene.custom.props).map((x) => x - from))].filter((x) => x >= 0 && x < scene.frames).sort((a, b) => a - b) : [];
  const out = beats.length ? beats.filter((x, i) => i === beats.length - 1 || beats[i + 1] - x > GAP).map((x) => Math.min(last, x + SETTLE)) : [0.25, 0.6].map((k) => Math.floor(last * k));
  for (const h of scene.holds ?? []) out.push(Math.min(last, h.at + Math.floor(h.frames / 2)));
  return [...new Set([...out, last])].sort((a, b) => a - b);
};
/** "S03,S09:120" → Map(scene id → frames | null) */
export const parseScenes = (arg, ids) => {
  const want = new Map();
  for (const part of arg ? arg.split(',').map((x) => x.trim()).filter(Boolean) : ids) {
    const [id, fr] = part.split(':');
    if (!ids.includes(id)) throw new Error(`there is no scene ${id} (scenes: ${ids.join(', ')})`);
    if (fr !== undefined && !/^\d+$/.test(fr)) throw new Error(`${part}: write a frame number after the colon, like S09:120`);
    want.set(id, fr === undefined ? want.get(id) ?? null : [...(want.get(id) ?? []), Number(fr)]);
  }
  return want;
};

async function main(argv) {
  const i = argv.indexOf('--scenes'), ep = argv[0], only = i < 0 ? undefined : argv[i + 1];
  if (!ep) throw new Error('usage: stills.mjs <episode> [--scenes S03,S09:120]');
  const ed = episodeDir(ep), id = path.basename(ed), file = path.join(ed, 'build', 'scenes.json');
  if (!fs.existsSync(file)) throw new Error(`no build/scenes.json for ${id}`);
  const data = JSON.parse(fs.readFileSync(file, 'utf8')), want = parseScenes(only, data.scenes.map((s) => s.id));
  const review = path.join(ed, 'renders', 'review'), out = path.join(review, 'all-scenes'), work = path.join(REPO, '.cache', 'stills', id), pub = path.join(work, 'public'), bundle = path.join(work, 'bundle');
  fs.mkdirSync(out, { recursive: true });
  // pictures only: fonts and logo, no sound
  fs.rmSync(work, { recursive: true, force: true });
  const kitPublic = path.join(REPO, 'packages', 'kit', 'public');
  fs.cpSync(path.join(kitPublic, 'fonts'), path.join(pub, 'fonts'), { recursive: true });
  fs.cpSync(path.join(kitPublic, 'brand'), path.join(pub, 'brand'), { recursive: true, filter: (s) => !/[\\/]source([\\/]|$)|-v\d+\.[a-z0-9]+$|\.webm$/i.test(s) });
  const studio = path.join(REPO, 'packages', 'studio');
  process.chdir(studio); // Remotion looks for its browser in the node_modules of the current folder
  const t0 = Date.now();
  const b = spawnSync('npx', ['remotion', 'bundle', 'src/index.ts', `--out-dir=${bundle}`, `--public-dir=${pub}`], { cwd: studio, shell: true, encoding: 'utf8', env: { ...process.env, EPISODE: id } });
  if (b.status !== 0) throw new Error(`bundle failed\n${`${b.stdout}${b.stderr}`.slice(-1500)}`);
  const R = createRequire(path.join(studio, 'package.json'))('@remotion/renderer');
  const browser = await R.openBrowser('chrome', { chromiumOptions: { gl: 'angle' } });
  let n = 0;
  try {
    const comps = await R.getCompositions(bundle, { puppeteerInstance: browser, inputProps: {} });
    for (const [sid, exact] of want) {
      const scene = data.scenes.find((s) => s.id === sid), composition = comps.find((c) => c.id === `Scene-${sid}`), frames = exact ?? framesOf(scene);
      const bad = frames.find((f) => f >= scene.frames);
      if (bad !== undefined) throw new Error(`${sid} has ${scene.frames} frames, there is no frame ${bad}`);
      if (!exact) for (const f of fs.readdirSync(out)) if (new RegExp(`^${sid}-\\d{4,}\\.png$`).test(f)) fs.rmSync(path.join(out, f));
      const todo = [...frames];
      await Promise.all([1, 2, 3].map(async () => { for (let frame = todo.shift(); frame !== undefined; frame = todo.shift()) {   // three pages of one browser
        await R.renderStill({ composition, serveUrl: bundle, frame, output: path.join(out, `${sid}-${String(frame).padStart(4, '0')}.png`), imageFormat: 'png', puppeteerInstance: browser, chromiumOptions: { gl: 'angle' }, timeoutInMilliseconds: 90000, inputProps: {} });
        n++;
      } }));
      console.log(`${sid}: ${frames.join(' ')}`);
    }
  } finally { await browser.close({ silent: true }); fs.rmSync(work, { recursive: true, force: true }); }
  console.log(`${n} stills in ${((Date.now() - t0) / 1000).toFixed(0)} s → ${out}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2)).catch((e) => { console.error(String(e.message ?? e)); process.exit(1); });
