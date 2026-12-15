#!/usr/bin/env node
// `studio render` (TASK-009): chunked, cached render of a built episode (build/scenes.json).
//   node tools/studio/render.mjs <episode> [--scenes S03,S07] [--draft] [--force] [--no-qa]
//
// Pipeline
//   1. stage → bundle (only when something has to be rendered)
//   2. VIDEO per scene → renders/scenes/SNN.mp4 (video only, `--muted`; draft: renders/scenes-draft/, half size)
//      Transition overlap rule: NO frame ever belongs to two chunks. A mask-wipe is rendered inside the OUTGOING scene's chunk
//      (SceneRenderer draws the incoming scene's frame 0 inside the wipe mask, so the outgoing chunk is self-contained and
//      the incoming chunk starts on its own frame 0); a crossfade-in fades in from the scene stage inside the INCOMING chunk.
//      Hence chunk length == scene.frames and chunks concatenate with stream copy.
//   3. cache: hash(built scene JSON (spec + alignment resolved, without its `start`) + the NEXT scene's when this one wipes into it
//      + kit version + studio version + render settings). Unchanged → skipped. renders/<scenes dir>/cache.json.
//   4. AUDIO: one full-episode pass (VO + SFX + BGM ducking) → loudnorm two-pass to −14 LUFS / TP ≤ −1.5 (constant gain + peak limiter, see normalise) → renders/audio/master.wav
//      (+ vo/bgm/sfx stems for the margin report; not in --draft). Cached on the audio inputs.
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

export const TARGET_LUFS = -14;
export const TARGET_TP = -1.5; // the brief says ≤ −1 dBTP; the extra 0.5 dB covers inter-sample overs after the AAC encode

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
  const r = run('ffmpeg', ['-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { allowFail: true });
  const sum = r.stderr.split('Summary:').pop();
  const num = (re) => { const m = sum.match(re); return m ? parseFloat(m[1]) : null; };
  return { I: num(/I:\s+(-?[\d.]+) LUFS/), LRA: num(/LRA:\s+(-?[\d.]+) LU/), TP: num(/Peak:\s+(-?[\d.]+) dBFS/) };
};

/**
 * Loudness master → { in, out, gainDb, type, limiterReductionDb }; writes `dst` (48 kHz WAV).
 * Two passes with ffmpeg loudnorm (measure, then apply with linear=true = ONE constant gain, so VO/BGM/SFX keep their relative levels).
 * When the needed gain would push the true peak over the ceiling (speech has a high peak-to-loudness ratio, so +8 dB is typical),
 * loudnorm itself would switch to its dynamic mode and squash the mix. Then we use the same constant gain and catch only the
 * overshooting peaks with a limiter (ceiling −2 dBFS sample peak ⇒ ≤ −1.5 dBTP), iterating once if the limiter cost loudness.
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
    const ceiling = Math.pow(10, (TARGET_TP - 0.5) / 20);
    for (let i = 0; i < 4; i++) {
      run('ffmpeg', ['-hide_banner', '-nostats', '-y', '-i', src, '-af', `volume=${gain.toFixed(3)}dB,alimiter=limit=${ceiling.toFixed(4)}:attack=5:release=60:level=disabled`, '-ar', '48000', '-c:a', 'pcm_s16le', dst]);
      const m = measureLoudness(dst);
      const miss = TARGET_LUFS - m.I;
      if (Math.abs(miss) <= 0.15) break;
      gain += miss;
    }
    type = 'gain+limiter';
  }
  const out = measureLoudness(dst);
  return { in: { I: inI, TP: inTP, LRA: +m1.input_lra }, out, gainDb: gain, type, limiterReductionDb: Math.max(0, inTP + gain - out.TP) };
};

export function parseArgs(argv) {
  const a = { episode: argv[0], scenes: null, draft: false, force: false, qa: true };
  for (let i = 1; i < argv.length; i++) {
    if (argv[i] === '--draft') a.draft = true;
    else if (argv[i] === '--force') a.force = true;
    else if (argv[i] === '--no-qa') a.qa = false;
    else if (argv[i] === '--scenes') a.scenes = argv[++i].split(',').map((s) => s.trim()).filter(Boolean);
    else throw new Error(`unknown option ${argv[i]}`);
  }
  if (!a.episode) throw new Error('Usage: render.mjs <episode> [--scenes S03,S07] [--draft] [--force] [--no-qa]');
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
  const chunkDir = path.join(renders, a.draft ? 'scenes-draft' : 'scenes');
  fs.mkdirSync(chunkDir, { recursive: true });
  const cachePath = path.join(chunkDir, 'cache.json');
  const cache = fs.existsSync(cachePath) ? JSON.parse(fs.readFileSync(cachePath, 'utf8')) : {};
  const settings = a.draft ? { scale: 0.5, crf: 30, label: 'draft' } : { scale: 1, crf: 18, label: 'final' };
  const settingsKey = JSON.stringify({ ...settings, fps, w: data.episode.width, h: data.episode.height });

  const strip = (s) => { const { start, ...rest } = s; void start; return rest; };
  // A mask-wipe shows the NEXT scene's frame 0 inside the outgoing chunk, so that chunk depends on the next scene, but only on what
  // is visible at its frame 0 (frozen: no captions/sound): type, chapter, hue, nodes/edges/sim/show/badges, camera keys that move
  // within the first 30 frames. Editing a later beat of the next scene (a camera key, key text, a word, an SFX cue) must not
  // re-render the outgoing scene.
  const frameZero = (s) => {
    const g = s.graph;
    return {
      type: s.type, chapter: s.chapter, hue: s.hue, intro: s.intro, chapterCard: s.chapterCard, custom: s.custom,
      graph: g && {
        nodes: g.nodes, edges: g.edges, sim: g.sim, show: g.show, badges: g.badges, settleAt: g.settleAt,
        camera: g.camera.filter((k) => k.at < 30), keyText: g.keyText && g.keyText.start < 5 ? g.keyText : null,
        trace: g.trace && g.trace.start < 5 ? g.trace : null, sub: g.sub && g.sub.at < 5 ? g.sub : null,
      },
    };
  };
  const sceneHash = (s) => {
    const i = all.indexOf(s);
    const wipesIntoNext = s.transitionOut?.type === 'mask-wipe' && all[i + 1];
    // TASK-016: the optional burned-in bug depends on the scene's absolute start and the other scenes' types; when it is off nothing changes
    const bug = data.channel?.branding?.bug?.enabled ? [data.channel.branding.bug, s.start, all.map((x) => [x.type, x.start, x.frames, x.chapter?.intro, x.chapter?.demoteAt, x.custom?.component])] : null;
    return sha(JSON.stringify([strip(s), wipesIntoNext ? frameZero(all[i + 1]) : null, ver.kit, ver.studio, settingsKey, bug]));
  };
  const chunkFile = (s) => path.join(chunkDir, `${s.id}.mp4`);
  const stale = subset.filter((s) => a.force || !fs.existsSync(chunkFile(s)) || cache[s.id]?.hash !== sceneHash(s));

  // audio inputs: everything that sounds (whole scenes.json + the audio files it plays + kit audio assets via the kit hash)
  const voHashes = all.filter((s) => s.vo).map((s) => fileSha(path.join(build, 'audio', `${s.id}.wav`)));
  const audioHash = sha(JSON.stringify([data, voHashes, ver.kit, ver.studio, TARGET_LUFS, TARGET_TP, a.draft]));
  const audioDir = path.join(renders, a.draft ? 'audio-draft' : 'audio');
  fs.mkdirSync(audioDir, { recursive: true });
  const masterPath = path.join(audioDir, 'master.wav');
  const audioMetaPath = path.join(audioDir, 'master.json');
  const audioMeta = fs.existsSync(audioMetaPath) ? JSON.parse(fs.readFileSync(audioMetaPath, 'utf8')) : null;
  const audioStale = a.force || !audioMeta || audioMeta.hash !== audioHash || !fs.existsSync(masterPath);

  const staged = stage(id);
  const bundleDir = path.join(build, 'bundle');
  console.log(`render ${id}${a.draft ? ' (draft)' : ''}: ${subset.length}/${all.length} scene(s); kit ${ver.kit} studio ${ver.studio}`);
  console.log(`  video chunks: ${subset.length - stale.length} cached, ${stale.length} to render${stale.length ? ' (' + stale.map((s) => s.id).join(', ') + ')' : ''}; audio: ${audioStale ? 'render' : 'cached'}`);

  if (stale.length || audioStale) {
    const t = Date.now();
    remotion(id, staged.pub, ['bundle', 'src/index.ts', `--out-dir=${bundleDir}`]);
    lap('bundle', t);
  }

  // 2. video chunks
  timings.scenes = {};
  for (const s of stale) {
    const t = Date.now();
    const tmp = path.join(chunkDir, `${s.id}.partial.mp4`);
    const args = ['render', bundleDir, `Scene-${s.id}`, tmp, '--codec=h264', `--crf=${settings.crf}`, '--pixel-format=yuv420p', '--muted', '--concurrency=4', '--timeout=90000', '--overwrite'];
    if (a.draft) args.push('--scale=0.5');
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
    cache[s.id] = { hash: sceneHash(s), frames: s.frames, kit: ver.kit, studio: ver.studio, at: 'see file mtime' };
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
    const raw = path.join(build, '_audio-raw.wav');
    const mprops = path.join(build, '_stem-all.json');
    fs.writeFileSync(mprops, JSON.stringify({ stem: 'all', audioOnly: true }));
    const attempts = { master: renderChecked('master', raw, [`--props=${mprops}`]) };
    fs.rmSync(mprops, { force: true });
    const n = normalise(raw, masterPath);
    fs.rmSync(raw, { force: true });
    const stems = {};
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
    fs.writeFileSync(audioMetaPath, JSON.stringify({ hash: audioHash, ...n, stems, attempts, targetLufs: TARGET_LUFS, targetTp: TARGET_TP }, null, 1));
    lap('audio', t);
  }
  const am = JSON.parse(fs.readFileSync(audioMetaPath, 'utf8'));

  // 5. concat + mux
  const t5 = Date.now();
  const name = a.scenes ? `${id}-${a.scenes.join('+')}` : id;
  const outMp4 = path.join(renders, `${name}${a.draft ? '-draft' : ''}.mp4`);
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
    const r = run('python', [path.join(REPO, 'tools', 'studio', 'qa.py'), id, ...(a.draft ? ['--draft'] : []), ...(a.scenes ? ['--scenes', a.scenes.join(',')] : [])], { allowFail: true });
    process.stdout.write(r.stdout ?? '');
    if (r.status !== 0) process.stderr.write(r.stderr ?? '');
    qa = r.status === 0 ? 'ok' : 'FAILED';
    lap('qa', t);
  }
  timings.total = +((Date.now() - t0) / 1000).toFixed(1);
  fs.writeFileSync(path.join(renders, a.draft ? 'last-render-draft.json' : 'last-render.json'), JSON.stringify({ video: path.basename(outMp4), scenes: subset.map((s) => s.id), frames, versions: ver, rendered: stale.map((s) => s.id), audioRendered: audioStale, audio: { in: am.in, out: am.out, gainDb: am.gainDb, type: am.type, limiterReductionDb: am.limiterReductionDb }, timings, qa, buildDraft: meta.draft }, null, 1));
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
