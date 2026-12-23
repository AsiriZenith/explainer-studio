#!/usr/bin/env node
// Look regression (TASK-A01): do the finished episodes still look EXACTLY the same after a kit change? Full-size PNG stills of already built
// episodes, rendered by two engine folders from the same build/scenes.json, compared pixel by pixel.
//   node tools/studio/look-regression.mjs render  --engine <repo folder> --tag <name> [--episodes ep01-…,ep02-…] [--jobs 3] [--gl swangle]
//   node tools/studio/look-regression.mjs compare <tag A> <tag B>          exit 1 when one pixel differs or a still is missing
// Reads the episode folders, never writes there: the built data is copied to .cache/look-regression/episodes/ and everything else goes to .cache/look-regression/.
// Frames: every scene at 60 % of its length, plus frame 30 of a chapter's first scene (the big chapter title), so each component used so far is covered.
import { spawn, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { episodesRoot, REPO } from '../lib/episodes-dir.mjs';

const ROOT = path.join(REPO, '.cache', 'look-regression');
const EPS = path.join(ROOT, 'episodes');
const DEFAULT = ['ep01-load-balancer', 'ep02-consistent-hashing', 'ep03-caching', 'ep04-database-replication', 'ep05-database-sharding'];
const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf(`--${n}`); return i < 0 ? d : argv[i + 1]; };

/** `swangle` draws without the graphics card: the same input gives the same pixels every time. `angle` (what the real renders use) does not: moving, blurred text
 *  differs by 1–2 levels in a few pixels from run to run, also with one and the same engine. */
const GL = opt('gl', 'swangle');

export const framesOf = (s) => [...(s.chapter?.intro ? [30] : []), Math.floor(s.frames * 0.6)];

const sh = (cmd, args, o) => new Promise((ok, no) => {
  const p = spawn(cmd, args, { shell: true, stdio: ['ignore', 'pipe', 'pipe'], ...o });
  let log = ''; p.stdout.on('data', (d) => (log += d)); p.stderr.on('data', (d) => (log += d));
  p.on('close', (c) => (c === 0 ? ok(log) : no(new Error(`${cmd} ${args[0]} ${args[1]} failed (${c})\n${log.slice(-1500)}`))));
});

async function renderEpisode(engine, tag, ep, renderer) {
  const build = path.join(EPS, ep, 'build'), work = path.join(ROOT, tag, ep), pub = path.join(work, 'public'), bundle = path.join(work, 'bundle'), out = path.join(ROOT, tag, 'stills');
  fs.mkdirSync(build, { recursive: true }); fs.mkdirSync(out, { recursive: true });
  const src = path.join(episodesRoot(), ep, 'build', 'scenes.json'), copy = path.join(build, 'scenes.json');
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
      const composition = comps.find((c) => c.id === `Scene-${s.id}`);
      await renderer.renderStill({ composition, serveUrl: bundle, frame, output: path.join(out, `${ep.slice(0, 4)}-${s.id}-f${frame}-${s.custom?.component ?? s.type}.png`), imageFormat: 'png', puppeteerInstance: browser, chromiumOptions: { gl: GL }, timeoutInMilliseconds: 90000, inputProps: {} });
    }
  } finally { await browser.close({ silent: true }); }
  fs.rmSync(work, { recursive: true, force: true });
  console.log(`${tag}: ${ep} done`);
}

if (argv[0] === 'render') {
  const engine = path.resolve(opt('engine', REPO)), tag = opt('tag', 'new'), eps = (opt('episodes') ?? DEFAULT.join(',')).split(','), jobs = +opt('jobs', 3);
  const renderer = createRequire(path.join(REPO, 'packages', 'studio', 'package.json'))('@remotion/renderer');
  process.chdir(path.join(REPO, 'packages', 'studio')); // Remotion looks for its browser in the node_modules of the current folder (else it downloads one)
  const t0 = Date.now(), todo = [...eps], errors = [];
  await Promise.all(Array.from({ length: jobs }, async () => { while (todo.length) { const ep = todo.shift(); try { await renderEpisode(engine, tag, ep, renderer); } catch (e) { errors.push(`${ep}: ${e.message}`); } } }));
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  console.log(`rendered with ${engine} in ${((Date.now() - t0) / 1000).toFixed(0)} s → ${path.join(ROOT, tag, 'stills')}`);
} else if (argv[0] === 'compare') {
  const [a, b] = [argv[1], argv[2]].map((t) => path.join(ROOT, t, 'stills'));
  const md5 = (p) => crypto.createHash('md5').update(spawnSync('ffmpeg', ['-v', 'error', '-i', p, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 26 }).stdout).digest('hex');
  const names = [...new Set([...fs.readdirSync(a), ...fs.readdirSync(b)])].sort();
  const bad = [];
  for (const n of names) {
    if (!fs.existsSync(path.join(a, n)) || !fs.existsSync(path.join(b, n))) { bad.push(`${n}: only in one of the two`); continue; }
    if (fs.readFileSync(path.join(a, n)).equals(fs.readFileSync(path.join(b, n)))) continue;
    if (md5(path.join(a, n)) !== md5(path.join(b, n))) bad.push(`${n}: pixels differ`);
  }
  console.log(`${names.length} stills compared, ${names.length - bad.length} identical, ${bad.length} different${bad.length ? '\n  ' + bad.join('\n  ') : ''}`);
  process.exit(bad.length || !names.length ? 1 : 0);
} else { console.error('usage: look-regression.mjs render --engine <repo> --tag <name> | compare <tag A> <tag B>'); process.exit(2); }
