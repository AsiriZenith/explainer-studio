#!/usr/bin/env node
// `studio render` (TASK-009): chunked, cached render of a built episode (build/scenes.json).
//   node tools/studio/render.mjs <episode> [--scenes S03,S07] [--draft | --quick] [--force] [--no-qa] [--explain-cache] [--dry-run] [--audio-engine ffmpeg|remotion] [--concurrency N]
//   --draft  full size (1920x1080), cheaper encode (CRF 24, x264 veryfast): judgeable for layout AND sharpness (TASK-029). Chunks in renders/scenes-draft/
//   --quick  the old half-size preview (960x540, CRF 30). Chunks in renders/scenes-quick/ (its own cache)
//
// Pipeline
//   1. stage → bundle (only when something has to be rendered)
//   2. VIDEO per scene → renders/scenes/SNN.mp4 (video only, `--muted`; draft: renders/scenes-draft/, half size)
//      Transition overlap rule: NO frame ever belongs to two chunks. A mask-wipe is rendered inside the OUTGOING scene's chunk
//      (SceneRenderer draws the incoming scene's frame 0 inside the wipe mask, so the outgoing chunk is self-contained and
//      the incoming chunk starts on its own frame 0); a crossfade-in fades in from the scene stage inside the INCOMING chunk.
//      Hence chunk length == scene.frames and chunks concatenate with stream copy.
//   3. cache (TASK-017, tools/studio/cache-keys.mjs): per-scene key = resolved spec + (mask-wipe) the next scene's frame 0 + the kit modules the
//      scene actually imports (TS import graph) + the theme tokens it reads + its assets + studio glue + render settings. Unchanged → skipped.
//      renders/<scenes dir>/cache.json keeps the named parts, so `--explain-cache` can say which input changed.
//   4. AUDIO (TASK-029: default engine `ffmpeg` = tools/studio/audio-mix.mjs, ~4 s; `remotion` = the old full-episode Remotion audio render, ~15 min, kept as --audio-engine remotion):
//      one full-episode pass (VO + SFX + BGM ducking) → loudnorm two-pass to −14 LUFS / TP ≤ −1.5 (constant gain + peak limiter, see normalise) → renders/audio/master.wav
//      (+ vo/bgm/sfx stems for the margin report; not in --draft). Cached on the audio timeline + audio files + audio modules only (a visual change never re-runs it).
//   5. concat chunks (ffmpeg -c copy) + master audio → renders/<id>.mp4 (draft: <id>-draft.mp4; --scenes: <id>-S03+S07.mp4)
//   6. QA (tools/studio/qa.py): key-beat stills, contact sheet per chapter, VO offset, VO-vs-BGM margins → renders/qa/
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { episodeDir, REPO } from '../lib/episodes-dir.mjs';
import { cleanRepoTmp, useRepoTmp } from '../lib/tmp.mjs';
import { stage } from './stage.mjs';
import os from 'node:os';
import { audioKey, coverageWarnings, diffParts, sceneKey } from './cache-keys.mjs';

export const TARGET_LUFS = -14;
export const TARGET_TP = -1.5;
/** the AAC encode adds about 0.2 dB to the true peak: the master stays this much below the target */
const AAC_MARGIN = 0.25;
/** TASK-029: draft = FULL size (judge layout and sharpness) with a cheaper encode; quick = the old half-size preview. */
export const SETTINGS = {
  final: { scale: 1, crf: 18, label: 'final' },
  draft: { scale: 1, crf: 24, preset: 'veryfast', label: 'draft' },
  quick: { scale: 0.5, crf: 30, label: 'draft' },
};
/** Remotion --concurrency for chunk renders: see REPORT-029 (measured on 8 cores). */
export const DEFAULT_CONCURRENCY = 4; // the brief says ≤ −1 dBTP; the extra 0.5 dB covers inter-sample overs after the AAC encode

const sha = (s) => crypto.createHash('sha1').update(s).digest('hex');
const fileSha = (p) => crypto.createHash('sha1').update(fs.readFileSync(p)).digest('hex');
const walk = (dir, out = []) => {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (['node_modules', 'out', 'bundle', '.remotion'].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (!/\.(md|txt)$/i.test(e.name)) out.push(p); // credits/readmes do not change pixels or sound
  }
  return out;
};
const treeHash = (dirs) => {
  const h = crypto.createHash('sha1');
  for (const d of dirs) for (const f of walk(d)) { h.update(path.relative(REPO, f).replace(/\\/g, '/')); h.update(fs.readFileSync(f)); }
  return h.digest('hex').slice(0, 12);
};
/** Content hashes (not git commits: they change only when the code that affects pixels/audio changes). */
export const versions = () => ({
  kit: treeHash([path.join(REPO, 'packages', 'kit', 'src'), path.join(REPO, 'packages', 'kit', 'public')]),
  studio: treeHash([path.join(REPO, 'packages', 'studio', 'src')]) + '-' + sha(fs.readFileSync(path.join(REPO, 'packages', 'studio', 'package.json'), 'utf8') + fs.readFileSync(path.join(REPO, 'packages', 'studio', 'remotion.config.ts'), 'utf8')).slice(0, 6),
});

/** The pre-TASK-017 keys (whole-kit hash). Used ONLY to adopt old cache entries whose code has not changed since they were rendered. */
const legacyFrameZero = (s) => {
  const g = s.graph;
  return { type: s.type, chapter: s.chapter, hue: s.hue, intro: s.intro, chapterCard: s.chapterCard, custom: s.custom,
    graph: g && { nodes: g.nodes, edges: g.edges, sim: g.sim, show: g.show, badges: g.badges, settleAt: g.settleAt, camera: g.camera.filter((k) => k.at < 30),
      keyText: g.keyText && g.keyText.start < 5 ? g.keyText : null, trace: g.trace && g.trace.start < 5 ? g.trace : null, sub: g.sub && g.sub.at < 5 ? g.sub : null } };
};
const legacySceneHash = (data, all, s, ver, settingsKey) => {
  const i = all.indexOf(s);
  const wipesIntoNext = s.transitionOut?.type === 'mask-wipe' && all[i + 1];
  const bug = data.channel?.branding?.bug?.enabled ? [data.channel.branding.bug, s.start, all.map((x) => [x.type, x.start, x.frames, x.chapter?.intro, x.chapter?.demoteAt, x.custom?.component])] : null;
  const { start, ...rest } = s; void start;
  return sha(JSON.stringify([rest, wipesIntoNext ? legacyFrameZero(all[i + 1]) : null, ver.kit, ver.studio, settingsKey, bug]));
};
const legacyAudioHash = (data, voHashes, ver, draft) => sha(JSON.stringify([data, voHashes, ver.kit, ver.studio, TARGET_LUFS, TARGET_TP, draft]));

export const run = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 28, ...opts });
  if (r.status !== 0 && !opts.allowFail) {
    throw new Error(`${cmd} ${args.slice(0, 6).join(' ')} … failed (${r.status})\n${(r.stderr || '').slice(-1500)}${(r.stdout || '').slice(-500)}`);
  }
  return r;
};
const remotion = (episode, pub, args) => {
  const r = spawnSync('npx', ['remotion', ...args, `--public-dir=${pub}`], {
    cwd: path.join(REPO, 'packages', 'studio'), stdio: ['ignore', 'inherit', 'inherit'], shell: true, env: { ...process.env, EPISODE: episode },
  });
  if (r.status !== 0) throw new Error(`remotion ${args[0]} ${args[2] ?? ''} failed (${r.status})`);
};

export const fmt = (frames, fps) => `${frames} f (${(frames / fps).toFixed(2)} s)`;
const ffprobeJson = (p) => JSON.parse(run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', p]).stdout);

/** ebur128 summary of a file: { I, TP } (TP = true peak dBTP). */
export const measureLoudness = (p) => {
  const r = run('ffmpeg', ['-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'], { allowFail: true });
  const sum = r.stderr.split('Summary:').pop();
  const num = (re) => { const m = sum.match(re); return m ? parseFloat(m[1]) : null; };
  return { I: num(/I:\s+(-?[\d.]+) LUFS/), LRA: num(/LRA:\s+(-?[\d.]+) LU/), TP: num(/Peak:\s+(-?[\d.]+) dBFS/) };
};

/**
 * Loudness master → { in, out, gainDb, type, limiterReductionDb }; writes `dst` (48 kHz WAV).
 * Two passes with ffmpeg loudnorm (measure, then apply with linear=true = ONE constant gain, so VO/BGM/SFX keep their relative levels).
 * When the needed gain would push the true peak over the ceiling (speech has a high peak-to-loudness ratio, so +8 dB is typical),
 * loudnorm itself would switch to its dynamic mode and squash the mix. Then we use the same constant gain and catch only the
 * overshooting peaks with a limiter, iterating while the loudness is off or the measured true peak is above the target. TASK-039: the limiter runs at 4× the
 * sample rate, because at 48 kHz it does not see the peaks between two samples (EP06 came out at −1.1 dBTP, with a ceiling of −2 dBFS).
 */
export const normalise = (src, dst) => {
  const base = `I=${TARGET_LUFS}:TP=${TARGET_TP}:LRA=50`;
  const p1 = run('ffmpeg', ['-hide_banner', '-nostats', '-i', src, '-af', `loudnorm=${base}:print_format=json`, '-f', 'null', '-'], { allowFail: true });
  const m1 = JSON.parse(p1.stderr.slice(p1.stderr.lastIndexOf('{'), p1.stderr.lastIndexOf('}') + 1));
  const inI = +m1.input_i, inTP = +m1.input_tp;
  const f2 = `loudnorm=${base}:measured_I=${m1.input_i}:measured_TP=${m1.input_tp}:measured_LRA=${m1.input_lra}:measured_thresh=${m1.input_thresh}:offset=${m1.target_offset}:linear=true:print_format=json`;
  const p2 = run('ffmpeg', ['-hide_banner', '-nostats', '-y', '-i', src, '-af', f2, '-ar', '48000', '-c:a', 'pcm_s16le', dst]);
  const m2 = JSON.parse(p2.stderr.slice(p2.stderr.lastIndexOf('{'), p2.stderr.lastIndexOf('}') + 1));
  let type = m2.normalization_type;
  let gain = TARGET_LUFS - inI;
  if (type !== 'linear') {
    let ceilingDb = TARGET_TP - AAC_MARGIN - 0.1;
    for (let i = 0; i < 4; i++) {
      const ceiling = Math.pow(10, ceilingDb / 20);
      run('ffmpeg', ['-hide_banner', '-nostats', '-y', '-i', src, '-af', `volume=${gain.toFixed(3)}dB,aresample=192000,alimiter=limit=${ceiling.toFixed(4)}:attack=5:release=60:level=disabled,aresample=48000`, '-ar', '48000', '-c:a', 'pcm_s16le', dst]);
      const m = measureLoudness(dst);
      const miss = TARGET_LUFS - m.I, over = m.TP - (TARGET_TP - AAC_MARGIN);
      if (Math.abs(miss) <= 0.15 && over <= 0.001) break;
      if (Math.abs(miss) > 0.15) gain += miss;
      if (over > 0.001) ceilingDb -= over + 0.05;
    }
    type = 'gain+limiter';
  }
  const out = measureLoudness(dst);
  return { in: { I: inI, TP: inTP, LRA: +m1.input_lra }, out, gainDb: gain, type, limiterReductionDb: Math.max(0, inTP + gain - out.TP) };
};

export function parseArgs(argv) {
  const a = { episode: argv[0], scenes: null, draft: false, quick: false, force: false, qa: true, explain: false, dryRun: false, audioEngine: null, concurrency: null, tag: null };
  for (let i = 1; i < argv.length; i++) {
    if (argv[i] === '--draft') a.draft = true;
    else if (argv[i] === '--quick') { a.quick = true; a.draft = true; }
    else if (argv[i] === '--audio-engine') { a.audioEngine = argv[++i]; if (!['ffmpeg', 'remotion'].includes(a.audioEngine)) throw new Error('--audio-engine must be ffmpeg or remotion'); }
    else if (argv[i] === '--concurrency') a.concurrency = argv[++i];
    else if (argv[i] === '--tag') a.tag = argv[++i]; // output name <id>-<tag>.mp4 (verification renders that must not replace the working file)
    else if (argv[i] === '--force') a.force = true;
    else if (argv[i] === '--no-qa') a.qa = false;
    else if (argv[i] === '--explain-cache') a.explain = true;
    else if (argv[i] === '--dry-run') { a.dryRun = true; a.explain = true; }
    else if (argv[i] === '--scenes') a.scenes = argv[++i].split(',').map((s) => s.trim()).filter(Boolean);
    else throw new Error(`unknown option ${argv[i]}`);
  }
  if (!a.episode) throw new Error('Usage: render.mjs <episode> [--scenes S03,S07] [--draft | --quick] [--force] [--no-qa] [--explain-cache] [--dry-run] [--audio-engine ffmpeg|remotion] [--concurrency N]');
  return a;
}

export function render(a) {
  const ep = episodeDir(a.episode);
  const id = path.basename(ep);
  const t0 = Date.now();
  const timings = {};
  const lap = (k, t) => { timings[k] = +((Date.now() - t) / 1000).toFixed(1); };
  const build = path.join(ep, 'build');
  const scenesPath = path.join(build, 'scenes.json');
  if (!fs.existsSync(scenesPath)) throw new Error(`no build/scenes.json: run \`python tools/studio.py build ${id}\` first`);
  const data = JSON.parse(fs.readFileSync(scenesPath, 'utf8'));
  const fps = data.episode.fps;
  const all = data.scenes;
  const subset = a.scenes ? a.scenes.map((s) => { const x = all.find((c) => c.id === s); if (!x) throw new Error(`scene ${s} is not in build/scenes.json (${all.map((c) => c.id).join(', ')})`); return x; }) : all;
  const meta = fs.existsSync(path.join(build, 'build-meta.json')) ? JSON.parse(fs.readFileSync(path.join(build, 'build-meta.json'), 'utf8')) : { draft: true };

  const ver = versions();
  const renders = path.join(ep, 'renders');
  const mode = a.quick ? 'quick' : a.draft ? 'draft' : 'final';
  const sfxMode = mode === 'final' ? '' : `-${mode}`; // renders/scenes-draft, qa-quick, <id>-draft.mp4 …
  const engine = a.audioEngine ?? process.env.STUDIO_AUDIO_ENGINE ?? 'ffmpeg';
  const concurrency = String(a.concurrency ?? process.env.STUDIO_CONCURRENCY ?? DEFAULT_CONCURRENCY);
  const chunkDir = path.join(renders, `scenes${sfxMode}`);
  fs.mkdirSync(chunkDir, { recursive: true });
  const cachePath = path.join(chunkDir, 'cache.json');
  const cache = fs.existsSync(cachePath) ? JSON.parse(fs.readFileSync(cachePath, 'utf8')) : {};
  const settings = SETTINGS[mode];
  const settingsKey = JSON.stringify({ ...settings, fps, w: data.episode.width, h: data.episode.height });

  // keys (cache-keys.mjs); entries from before TASK-017 (no `parts`) are adopted once if the OLD formula still matches the current code
  const keys = Object.fromEntries(all.map((s) => [s.id, sceneKey(data, s, settingsKey)]));
  const chunkFile = (s) => path.join(chunkDir, `${s.id}.mp4`);
  const legacy = (s) => legacySceneHash(data, all, s, ver, settingsKey);
  const why = {}; // scene id → ['spec', 'code: …'] | ['no chunk'] | …
  for (const s of subset) {
    const old = cache[s.id];
    if (a.force) why[s.id] = ['--force'];
    else if (!fs.existsSync(chunkFile(s))) why[s.id] = ['no chunk on disk'];
    else if (!old) why[s.id] = ['not in cache.json'];
    else if (!old.parts) {
      if (old.hash === legacy(s)) { cache[s.id] = { v: 2, hash: keys[s.id].hash, parts: keys[s.id].parts, frames: s.frames, adopted: 'pre-TASK-017 entry, code unchanged since it was rendered' }; }
      else why[s.id] = ['pre-TASK-017 cache entry, and the code changed since (no per-input record to compare)'];
    } else if (old.hash !== keys[s.id].hash) why[s.id] = diffParts(old.parts, keys[s.id].parts);
  }
  const stale = subset.filter((s) => why[s.id]);
  if (subset.some((s) => cache[s.id]?.adopted)) fs.writeFileSync(cachePath, JSON.stringify(cache, null, 1));

  // audio inputs: the audio timeline + the audio files it plays + the audio modules (cache-keys.mjs audioKey); not the visuals
  const voHashes = all.filter((s) => s.vo).map((s) => fileSha(path.join(build, 'audio', `${s.id}.wav`)));
  const sfxMap = Object.fromEntries([...fs.readFileSync(path.join(REPO, 'packages', 'kit', 'src', 'audio', 'sfx.ts'), 'utf8').matchAll(/(\w+):\s*'audio\/sfx\/([^']+)'/g)].map((m) => [m[1], m[2]]));
  const sfxFiles = all.flatMap((s) => s.sfx.map((c) => sfxMap[c.sound]).filter(Boolean));
  const ak = audioKey(data, voHashes, sfxFiles, path.join(REPO, 'packages', 'kit', 'public', data.bgm.src), { TARGET_LUFS, TARGET_TP, draft: a.draft, ...(engine === 'ffmpeg' ? { engine: 'ffmpeg', mixer: sha(fs.readFileSync(path.join(REPO, 'tools', 'studio', 'audio-mix.mjs'), 'utf8') + fs.readFileSync(path.join(REPO, 'tools', 'studio', 'audio-entry.ts'), 'utf8')).slice(0, 12) } : {}) });
  const audioDir = path.join(renders, a.draft ? 'audio-draft' : 'audio'); // draft and quick share the audio (it does not depend on picture size)
  fs.mkdirSync(audioDir, { recursive: true });
  const masterPath = path.join(audioDir, 'master.wav');
  const audioMetaPath = path.join(audioDir, 'master.json');
  const audioMeta = fs.existsSync(audioMetaPath) ? JSON.parse(fs.readFileSync(audioMetaPath, 'utf8')) : null;
  let audioWhy = null;
  if (a.force) audioWhy = ['--force'];
  else if (!audioMeta || !fs.existsSync(masterPath)) audioWhy = ['no master on disk'];
  else if (!audioMeta.parts) {
    if (engine === 'remotion' && audioMeta.hash === legacyAudioHash(data, voHashes, ver, a.draft)) { audioMeta.hash = ak.hash; audioMeta.parts = ak.parts; audioMeta.adopted = 'pre-TASK-017 entry, code unchanged since it was rendered'; fs.writeFileSync(audioMetaPath, JSON.stringify(audioMeta, null, 1)); }
    else audioWhy = ['pre-TASK-017 audio entry, and the code changed since'];
  } else if (audioMeta.hash !== ak.hash) audioWhy = diffParts(audioMeta.parts, ak.parts);
  const audioStale = !!audioWhy;

  if (a.explain) {
    console.log(`cache (${mode}), engine v${keys[all[0].id].parts.glue.ENGINE_CACHE_VERSION}:`);
    for (const s of subset) {
      const w = why[s.id];
      console.log(`  ${s.id.padEnd(4)} ${w ? 'MISS' : 'HIT '}  ${s.type}${s.custom ? '/' + s.custom.component : ''}${w ? '  ← ' + w.slice(0, 6).join('; ') + (w.length > 6 ? `; … (+${w.length - 6})` : '') : cache[s.id]?.adopted ? '  (adopted from the pre-TASK-017 cache)' : ''}`);
    }
    console.log(`  audio ${audioWhy ? 'MISS  ← ' + audioWhy.slice(0, 6).join('; ') : 'HIT ' + (audioMeta?.adopted ? ' (adopted from the pre-TASK-017 cache)' : '')}`);
    for (const w of coverageWarnings()) console.log(`  warning: ${w}`);
    if (a.dryRun) return null;
  }

  const needRemotion = stale.length > 0 || (audioStale && engine === 'remotion');
  const staged = needRemotion ? stage(id) : null;
  const bundleDir = path.join(build, 'bundle');
  console.log(`render ${id}${mode === 'final' ? '' : ` (${mode})`}: ${subset.length}/${all.length} scene(s); kit ${ver.kit} studio ${ver.studio}; audio engine ${engine}; concurrency ${concurrency}`);
  console.log(`  video chunks: ${subset.length - stale.length} cached, ${stale.length} to render${stale.length ? ' (' + stale.map((s) => s.id).join(', ') + ')' : ''}; audio: ${audioStale ? 'render' : 'cached'}`);
  if (!a.explain) for (const s of stale) console.log(`    ${s.id}: ${why[s.id].slice(0, 4).join('; ')}`);

  if (needRemotion) {
    // the bundle holds the code + build/scenes.json: it is reused while neither changed (stamp), a bundle takes ~1 min
    const stamp = sha(JSON.stringify([ver, fileSha(scenesPath), id]));
    const stampPath = path.join(bundleDir, '.stamp');
    if (fs.existsSync(stampPath) && fs.readFileSync(stampPath, 'utf8') === stamp) { console.log('  bundle: reused (code and scenes.json unchanged)'); timings.bundle = 0; }
    else {
      const t = Date.now();
      fs.rmSync(stampPath, { force: true });
      remotion(id, staged.pub, ['bundle', 'src/index.ts', `--out-dir=${bundleDir}`]);
      fs.writeFileSync(stampPath, stamp);
      lap('bundle', t);
    }
  }

  // 2. video chunks
  timings.scenes = {};
  for (const s of stale) {
    const t = Date.now();
    const tmp = path.join(chunkDir, `${s.id}.partial.mp4`);
    const args = ['render', bundleDir, `Scene-${s.id}`, tmp, '--codec=h264', `--crf=${settings.crf}`, '--pixel-format=yuv420p', '--muted', `--concurrency=${concurrency}`, '--timeout=90000', '--overwrite'];
    if (settings.scale !== 1) args.push(`--scale=${settings.scale}`);
    if (settings.preset) args.push(`--x264-preset=${settings.preset}`);
    // A font delayRender retry can leave one extra/missing frame in a chunk (seen: +1). The frame count is checked and the chunk
    // re-rendered (up to 3 tries) rather than shipping a chunk that would shift every later scene.
    for (let attempt = 1; ; attempt++) {
      remotion(id, staged.pub, args);
      const v = ffprobeJson(tmp).streams.find((x) => x.codec_type === 'video');
      if (+v.nb_frames === s.frames) break;
      if (attempt >= 3) throw new Error(`${s.id}: chunk has ${v.nb_frames} frames, expected ${s.frames} (after ${attempt} renders)`);
      console.warn(`  ${s.id}: chunk has ${v.nb_frames} frames, expected ${s.frames}; re-rendering (${attempt}/3)`);
    }
    fs.renameSync(tmp, chunkFile(s));
    cache[s.id] = { v: 2, hash: keys[s.id].hash, parts: keys[s.id].parts, frames: s.frames };
    fs.writeFileSync(cachePath, JSON.stringify(cache, null, 1));
    timings.scenes[s.id] = +((Date.now() - t) / 1000).toFixed(1);
  }

  // 4. audio master. Remotion's audio-only pass is usually frame-exact, but when a font delayRender retries (see remotion render
  // output) a scene's VO can start a few frames late. So every audio render is checked (cross-correlation with the source VO) and
  // retried up to 3 times. (The VO stem, used only for the margin report, is checked informationally.)
  const checkOffset = (wav) => {
    const r = run('python', [path.join(REPO, 'tools', 'studio', 'qa.py'), id, '--offset-only', wav], { allowFail: true });
    return { ok: r.status === 0, rows: r.stdout.trim().split(/\r?\n/).pop() };
  };
  const renderChecked = (label, dst, extra = []) => {
    for (let attempt = 1; attempt <= 3; attempt++) {
      remotion(id, staged.pub, ['render', bundleDir, 'Episode', dst, '--codec=wav', ...extra, '--timeout=90000', '--overwrite']);
      const c = checkOffset(dst);
      if (c.ok) return attempt;
      console.warn(`  ${label}: VO offset out of tolerance (attempt ${attempt}/3): ${c.rows}`);
    }
    throw new Error(`${label}: VO offset still out of tolerance after 3 audio renders`);
  };
  if (audioStale) {
    const t = Date.now();
    const stems = {};
    const attempts = {};
    let n;
    if (engine === 'ffmpeg') {
      // direct mixer: master + the three stems from ONE pass of audio-mix.mjs (a few seconds); loudnorm/limiter are the same `normalise`
      const r = run('node', [path.join(REPO, 'tools', 'studio', 'audio-mix.mjs'), id, '--out', audioDir, '--master']);
      process.stdout.write(r.stdout.split(/\r?\n/).filter((l) => l.startsWith('master:')).map((l) => `  audio ${l}\n`).join(''));
      const m = JSON.parse(fs.readFileSync(path.join(audioDir, 'master.json'), 'utf8'));
      n = { in: m.in, out: m.out, gainDb: m.gainDb, type: m.type, limiterReductionDb: m.limiterReductionDb };
      Object.assign(stems, m.stems);
      const c = checkOffset(masterPath);
      attempts.voOffsets = c.rows;
      if (!c.ok) throw new Error(`master: VO offset out of tolerance: ${c.rows}`);
    } else {
      const raw = path.join(build, '_audio-raw.wav');
      const mprops = path.join(build, '_stem-all.json');
      fs.writeFileSync(mprops, JSON.stringify({ stem: 'all', audioOnly: true }));
      attempts.master = renderChecked('master', raw, [`--props=${mprops}`]);
      fs.rmSync(mprops, { force: true });
      n = normalise(raw, masterPath);
      fs.rmSync(raw, { force: true });
      if (!a.draft) {
        for (const stem of ['vo', 'bgm', 'sfx']) {
          const props = path.join(build, `_stem-${stem}.json`);
          fs.writeFileSync(props, JSON.stringify({ stem, audioOnly: true }));
          const dst = path.join(audioDir, `stem-${stem}.wav`);
          remotion(id, staged.pub, ['render', bundleDir, 'Episode', dst, '--codec=wav', `--props=${props}`, '--timeout=90000', '--overwrite']);
          if (stem === 'vo') { // informational: stems only feed the margin report (±0.1 s of window shift does not change a dB margin); the master is what ships
            const c = checkOffset(dst);
            attempts.voStemOffsets = c.rows;
            if (!c.ok) console.warn(`  note: VO stem offsets ${c.rows} (stem renders can lag a few frames after font retries; the shipped master was checked separately)`);
          }
          fs.rmSync(props, { force: true });
          stems[stem] = path.basename(dst);
        }
      }
    }
    fs.writeFileSync(audioMetaPath, JSON.stringify({ v: 2, hash: ak.hash, parts: ak.parts, engine, ...n, stems, attempts, targetLufs: TARGET_LUFS, targetTp: TARGET_TP }, null, 1));
    lap('audio', t);
  }
  const am = JSON.parse(fs.readFileSync(audioMetaPath, 'utf8'));

  // 5. concat + mux
  const t5 = Date.now();
  const name = (a.scenes ? `${id}-${a.scenes.join('+')}` : id) + (a.tag ? `-${a.tag}` : '');
  const outMp4 = path.join(renders, `${name}${sfxMode}.mp4`);
  const list = path.join(build, '_concat.txt');
  fs.writeFileSync(list, subset.map((s) => `file '${chunkFile(s).replace(/\\/g, '/')}'`).join('\n') + '\n');
  const videoOnly = path.join(build, '_video.mp4');
  run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', videoOnly]);
  // audio: whole master, or the subset's frame ranges cut out of it (the master is loudness-normalised once for the whole episode)
  let audioIn = masterPath;
  if (a.scenes) {
    const parts = subset.map((s, i) => `[0:a]atrim=start=${(s.start / fps).toFixed(6)}:end=${((s.start + s.frames) / fps).toFixed(6)},asetpts=PTS-STARTPTS[a${i}]`);
    audioIn = path.join(build, '_audio-subset.wav');
    run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', masterPath, '-filter_complex', `${parts.join(';')};${subset.map((_, i) => `[a${i}]`).join('')}concat=n=${subset.length}:v=0:a=1`, audioIn]);
  }
  const frames = subset.reduce((n, s) => n + s.frames, 0);
  run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', videoOnly, '-i', audioIn, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', (frames / fps).toFixed(6), '-movflags', '+faststart', outMp4]);
  for (const f of [list, videoOnly, path.join(build, '_audio-subset.wav')]) fs.rmSync(f, { force: true });
  lap('mux', t5);

  // 6. QA
  let qa = null;
  if (a.qa) {
    const t = Date.now();
    const r = run('python', [path.join(REPO, 'tools', 'studio', 'qa.py'), id, ...(a.quick ? ['--quick'] : a.draft ? ['--draft'] : []), ...(a.scenes ? ['--scenes', a.scenes.join(',')] : []), ...(a.tag ? ['--tag', a.tag] : [])], { allowFail: true });
    process.stdout.write(r.stdout ?? '');
    if (r.status !== 0) process.stderr.write(r.stderr ?? '');
    qa = r.status === 0 ? 'ok' : 'FAILED';
    lap('qa', t);
  }
  timings.total = +((Date.now() - t0) / 1000).toFixed(1);
  // change log for `studio review` ("what changed since the last review"): one entry per render that had a cache MISS
  if (stale.length || audioStale) {
    const logPath = path.join(renders, 'change-log.json');
    const log = fs.existsSync(logPath) ? JSON.parse(fs.readFileSync(logPath, 'utf8')) : [];
    log.push({ date: new Date().toISOString(), mode, scenes: Object.fromEntries(stale.map((s) => [s.id, why[s.id]])), audio: audioWhy });
    fs.writeFileSync(logPath, JSON.stringify(log.slice(-60), null, 1));
  }
  fs.writeFileSync(path.join(renders, `last-render${sfxMode}.json`), JSON.stringify({ mode, date: new Date().toISOString(), audioEngine: engine, concurrency, video: path.basename(outMp4), scenes: subset.map((s) => s.id), frames, versions: ver, cacheMisses: Object.fromEntries(stale.map((s) => [s.id, why[s.id]])), audioMiss: audioWhy, rendered: stale.map((s) => s.id), audioRendered: audioStale, audio: { in: am.in, out: am.out, gainDb: am.gainDb, type: am.type, limiterReductionDb: am.limiterReductionDb }, timings, qa, buildDraft: meta.draft }, null, 1));
  console.log(`done: ${path.relative(process.cwd(), outMp4) || outMp4}  ${fmt(frames, fps)}  audio ${am.out.I?.toFixed(1)} LUFS / ${am.out.TP?.toFixed(1)} dBTP (${am.type})  timings ${JSON.stringify(timings)}`);
  return { out: outMp4, ep, id, data, subset, ver, timings, audioMeta: am, draft: a.draft, chunkFile };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  useRepoTmp();
  try {
    render(parseArgs(process.argv.slice(2)));
  } catch (e) {
    console.error(String(e.message ?? e));
    process.exitCode = 1;
  } finally {
    cleanRepoTmp();
  }
}
