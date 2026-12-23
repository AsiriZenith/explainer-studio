#!/usr/bin/env node
// Look regression (TASK-A01): do the finished episodes still look EXACTLY the same after a kit change? Full-size PNG stills of already built
// episodes, rendered by two engine folders from the same build/scenes.json, compared pixel by pixel.
//   node tools/studio/look-regression.mjs render  --engine <repo folder> --tag <name> [--episodes ep01-…,ep02-…] [--jobs 3] [--gl angle] [--only ep01-S12-f30,…]
//   node tools/studio/look-regression.mjs compare <old tags> <new tags>     comma lists; exit 1 when a still has no exact match or is missing
// Chrome does not draw blurred or moving things the same way every time: ONE engine differs from itself by a few levels in a few stills of a run. So one run
// against one run cannot prove anything about those stills. Render them again (--only, new tags) with both engines and give all tags to compare: a still counts
// as equal only when a picture of the new engine is EXACTLY (every pixel) a picture the old engine also made. No tolerance is applied.
// Big chapter titles in motion (frame 30) may never match exactly: the old engine drew 3 to 5 different pictures of them in five tries (REPORT-A01).
// Both engine folders must know the category folders (TASK-037 or later).
// Reads the episode folders, never writes there: the built data is copied to .cache/look-regression/episodes/ and everything else goes to .cache/look-regression/.
// Frames: every scene at 60 % of its length, plus frame 30 of a chapter's first scene (the big chapter title), so each component used so far is covered.
import { spawn, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { episodeHome } from '../lib/episode-place.mjs';
import { episodeDir, REPO } from '../lib/episodes-dir.mjs';

const ROOT = path.join(REPO, '.cache', 'look-regression');
const EPS = path.join(ROOT, 'episodes');
const DEFAULT = ['ep01-load-balancer', 'ep02-consistent-hashing', 'ep03-caching', 'ep04-database-replication', 'ep05-database-sharding'];
const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf(`--${n}`); return i < 0 ? d : argv[i + 1]; };

/** `angle` = the graphics card, as in the real renders. `swangle` (no card) was tried and varies MORE from run to run (23 of 111 stills against 3 or 4). */
const GL = opt('gl', 'angle');
const ONLY = opt('only')?.split(',');

export const framesOf = (s) => [...(s.chapter?.intro ? [30] : []), Math.floor(s.frames * 0.6)];

const sh = (cmd, args, o) => new Promise((ok, no) => {
  const p = spawn(cmd, args, { shell: true, stdio: ['ignore', 'pipe', 'pipe'], ...o });
  let log = ''; p.stdout.on('data', (d) => (log += d)); p.stderr.on('data', (d) => (log += d));
  p.on('close', (c) => (c === 0 ? ok(log) : no(new Error(`${cmd} ${args[0]} ${args[1]} failed (${c})\n${log.slice(-1500)}`))));
});

async function renderEpisode(engine, tag, ep, renderer) {
  const build = path.join(episodeHome(EPS, ep), 'build'), work = path.join(ROOT, tag, ep), pub = path.join(work, 'public'), bundle = path.join(work, 'bundle'), out = path.join(ROOT, tag, 'stills');
  fs.mkdirSync(build, { recursive: true }); fs.mkdirSync(out, { recursive: true });
  const src = path.join(episodeDir(ep), 'build', 'scenes.json'), copy = path.join(build, 'scenes.json');
  if (!fs.existsSync(copy)) fs.copyFileSync(src, copy);                   // the first run keeps the data: both engines get the same file
  const kitPublic = path.join(engine, 'packages', 'kit', 'public');
  fs.rmSync(pub, { recursive: true, force: true });
  fs.cpSync(path.join(kitPublic, 'fonts'), path.join(pub, 'fonts'), { recursive: true });
  fs.cpSync(path.join(kitPublic, 'brand'), path.join(pub, 'brand'), { recursive: true, filter: (s) => !/[\\/]source([\\/]|$)|\.webm$/.test(s) });
  await sh('npx', ['remotion', 'bundle', 'src/index.ts', `--out-dir=${bundle}`, `--public-dir=${pub}`], { cwd: path.join(engine, 'packages', 'studio'), env: { ...process.env, EPISODE: ep, EXPLAINER_EPISODES_DIR: EPS } });
  const data = JSON.parse(fs.readFileSync(copy, 'utf8'));
  const browser = await renderer.openBrowser('chrome', { chromiumOptions: { gl: GL } });
  try {
    const comps = await renderer.getCompositions(bundle, { puppeteerInstance: browser, inputProps: {} });
    for (const s of data.scenes) for (const frame of framesOf(s)) {
      if (ONLY && !ONLY.includes(`${ep.slice(0, 4)}-${s.id}-f${frame}`)) continue;
      const composition = comps.find((c) => c.id === `Scene-${s.id}`);
      await renderer.renderStill({ composition, serveUrl: bundle, frame, output: path.join(out, `${ep.slice(0, 4)}-${s.id}-f${frame}-${s.custom?.component ?? s.type}.png`), imageFormat: 'png', puppeteerInstance: browser, chromiumOptions: { gl: GL }, timeoutInMilliseconds: 90000, inputProps: {} });
    }
  } finally { await browser.close({ silent: true }); }
  fs.rmSync(work, { recursive: true, force: true });
  console.log(`${tag}: ${ep} done`);
}

if (argv[0] === 'render') {
  const engine = path.resolve(opt('engine', REPO)), tag = opt('tag', 'new'), eps = (opt('episodes') ?? DEFAULT.join(',')).split(',').filter((e) => !ONLY || ONLY.some((o) => o.startsWith(e.slice(0, 4)))), jobs = +opt('jobs', 3);
  const renderer = createRequire(path.join(REPO, 'packages', 'studio', 'package.json'))('@remotion/renderer');
  process.chdir(path.join(REPO, 'packages', 'studio')); // Remotion looks for its browser in the node_modules of the current folder (else it downloads one)
  const t0 = Date.now(), todo = [...eps], errors = [];
  await Promise.all(Array.from({ length: jobs }, async () => { while (todo.length) { const ep = todo.shift(); try { await renderEpisode(engine, tag, ep, renderer); } catch (e) { errors.push(`${ep}: ${e.message}`); } } }));
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  console.log(`rendered with ${engine} in ${((Date.now() - t0) / 1000).toFixed(0)} s → ${path.join(ROOT, tag, 'stills')}`);
} else if (argv[0] === 'compare') {
  const dirs = (t) => t.split(',').map((x) => path.join(ROOT, x, 'stills'));
  const [A, B] = [dirs(argv[1]), dirs(argv[2])];
  const md5 = (p) => crypto.createHash('md5').update(spawnSync('ffmpeg', ['-v', 'error', '-i', p, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 26 }).stdout).digest('hex');
  const names = [...new Set([...A, ...B].flatMap((d) => fs.readdirSync(d)))].sort();
  const bad = [];
  for (const n of names) {
    const [x, y] = [A, B].map((ds) => ds.map((d) => path.join(d, n)).filter((f) => fs.existsSync(f)));
    if (!x.length || !y.length) { bad.push(`${n}: only in one of the two`); continue; }
    const raw = y.map((f) => fs.readFileSync(f));
    if (x.some((f) => { const b = fs.readFileSync(f); return raw.some((r) => r.equals(b)); })) continue;
    const seen = new Set(x.map(md5));
    if (!y.some((f) => seen.has(md5(f)))) bad.push(`${n}: no exact match (${x.length} old, ${y.length} new)`);
  }
  console.log(`${names.length} stills compared, ${names.length - bad.length} with an exact match, ${bad.length} without${bad.length ? '\n  ' + bad.join('\n  ') : ''}`);
  process.exit(bad.length || !names.length ? 1 : 0);
} else { console.error('usage: look-regression.mjs render --engine <repo> --tag <name> | compare <old tags> <new tags>'); process.exit(2); }
