#!/usr/bin/env node
// Direct audio mixer (TASK-029): the episode's audio timeline (build/scenes.json) → raw mix + vo/bgm/sfx stems WITHOUT a Remotion render.
//   node tools/studio/audio-mix.mjs <episode> [--out <dir>] [--no-stems]
// What it reproduces from the composition (packages/studio/src/SceneRenderer.tsx + kit/src/audio):
//   VO   build/audio/<id>.wav at scene.start + vo.at (frames), or per `vo.segments` (think-holds: file window [from, from+frames) at `at`); cut at the scene end
//   SFX  kit/public/audio/sfx/<file> at scene.start + cue.frame, volume × SFX_TRIM, playbackRate via ffmpeg atempo (what Remotion uses), length = ceil(SFX_FRAMES/rate)+2 frames
//   BGM  kit/public/audio/bgm/<track> looped by planBgmLoop (3 s equal-power crossfades), gain = bedVolume (ducking × fade in/out) × segmentGain, per frame,
//        interpolated linearly between frames (Remotion steps per frame and rounds to 1/97; this is the same curve without the steps)
// ffmpeg decodes (48 kHz stereo float); the sum is done here; loudnorm + limiter stay in render.mjs `normalise` (same two-pass as the Remotion path).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { episodeDir, REPO } from '../lib/episodes-dir.mjs';
import { useRepoTmp } from '../lib/tmp.mjs';

const SR = 48000;
let kitAudioMod = null;
let kitBundle = null;
async function kitAudio() {
  if (kitAudioMod) return kitAudioMod;
  const tmp = useRepoTmp();
  const require = createRequire(path.join(REPO, 'packages', 'kit', 'package.json'));
  const esbuild = require('esbuild');
  const out = path.join(tmp, `audio-mix-kit-${process.pid}.mjs`);
  await esbuild.build({ entryPoints: [path.join(REPO, 'tools', 'studio', 'audio-entry.ts')], bundle: true, platform: 'node', format: 'esm', outfile: out, logLevel: 'error', nodePaths: [path.join(REPO, 'packages', 'kit', 'node_modules')] });
  kitBundle = out;
  kitAudioMod = await import(pathToFileURL(out).href);
  return kitAudioMod;
}

/** decode any audio file → interleaved stereo Float32Array at 48 kHz (optional atempo for playbackRate) */
function decode(file, { atempo = null } = {}) {
  const args = ['-v', 'error', '-nostdin', '-i', file, '-vn'];
  if (atempo && Math.abs(atempo - 1) > 1e-9) args.push('-af', `atempo=${atempo.toFixed(5)}`);
  args.push('-ac', '2', '-ar', String(SR), '-f', 'f32le', '-');
  const r = spawnSync('ffmpeg', args, { maxBuffer: 2 ** 31 - 1 });
  if (r.status !== 0) throw new Error(`ffmpeg could not decode ${file}: ${String(r.stderr).slice(-300)}`);
  const b = r.stdout;
  return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength - (b.byteLength % 4)));
}

/** WAV writer: 'f32' (IEEE float) or 's16' */
function writeWav(file, data, kind) {
  const bytes = kind === 'f32' ? 4 : 2;
  const header = Buffer.alloc(44);
  const dataBytes = data.length * bytes;
  header.write('RIFF', 0); header.writeUInt32LE(36 + dataBytes, 4); header.write('WAVE', 8); header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); header.writeUInt16LE(kind === 'f32' ? 3 : 1, 20); header.writeUInt16LE(2, 22); header.writeUInt32LE(SR, 24);
  header.writeUInt32LE(SR * 2 * bytes, 28); header.writeUInt16LE(2 * bytes, 32); header.writeUInt16LE(bytes * 8, 34); header.write('data', 36); header.writeUInt32LE(dataBytes, 40);
  const fd = fs.openSync(file, 'w');
  fs.writeSync(fd, header);
  const CH = 1 << 20;
  for (let i = 0; i < data.length; i += CH) {
    const part = data.subarray(i, Math.min(data.length, i + CH));
    if (kind === 'f32') fs.writeSync(fd, Buffer.from(part.buffer, part.byteOffset, part.byteLength));
    else { const o = new Int16Array(part.length); for (let k = 0; k < part.length; k++) { const v = Math.max(-1, Math.min(1, part[k])); o[k] = Math.round(v < 0 ? v * 32768 : v * 32767); } fs.writeSync(fd, Buffer.from(o.buffer)); }
  }
  fs.closeSync(fd);
}

export async function mixEpisode(episode, { outDir, stems = true } = {}) {
  const ep = episodeDir(episode);
  const build = path.join(ep, 'build');
  const data = JSON.parse(fs.readFileSync(path.join(build, 'scenes.json'), 'utf8'));
  const fps = data.episode.fps;
  const total = data.totalFrames;
  const N = Math.round((total / fps) * SR); // samples per channel
  const spf = SR / fps; // samples per frame
  const A = await kitAudio();
  const kitPublic = path.join(REPO, 'packages', 'kit', 'public');
  const fr = (f) => Math.round(f * spf); // frame → sample index
  fs.mkdirSync(outDir, { recursive: true });

  /** add `src` (stereo interleaved) into `dst` at sample `at` (per channel), from src sample `from`, for at most `len` samples, × gain; never beyond `end` */
  const addClip = (dst, src, { at, from = 0, len = Infinity, gain = 1, end = N }) => {
    const n = Math.max(0, Math.min(len, Math.floor(src.length / 2) - from, Math.min(end, N) - at));
    if (at < 0) throw new Error('negative placement');
    for (let i = 0; i < n; i++) { const s = (from + i) * 2, d = (at + i) * 2; dst[d] += src[s] * gain; dst[d + 1] += src[s + 1] * gain; }
  };

  // ---- VO
  const vo = new Float32Array(N * 2);
  for (const s of data.scenes) {
    if (!s.vo) continue;
    const wav = decode(path.join(build, 'audio', `${s.id}.wav`));
    const end = fr(s.start + s.frames);
    if (s.vo.segments) for (const g of s.vo.segments) addClip(vo, wav, { at: fr(s.start + g.at), from: fr(g.from), len: fr(g.frames), end });
    else addClip(vo, wav, { at: fr(s.start + s.vo.at), end });
  }
  // ---- SFX
  const sfx = new Float32Array(N * 2);
  const cache = new Map();
  for (const s of data.scenes) {
    const end = fr(s.start + s.frames);
    for (const c of s.sfx ?? []) {
      const key = `${c.sound}@${c.rate}`;
      if (!cache.has(key)) cache.set(key, decode(path.join(kitPublic, A.SFX_FILE[c.sound]), { atempo: c.rate }));
      const frames = Math.ceil(A.SFX_FRAMES[c.sound] / c.rate) + 2;
      addClip(sfx, cache.get(key), { at: fr(s.start + c.frame), len: fr(frames), gain: c.volume * (A.SFX_TRIM[c.sound] ?? 1), end });
    }
  }
  // ---- BGM
  const bgm = new Float32Array(N * 2);
  const track = decode(path.join(kitPublic, data.bgm.src));
  const kf = A.buildDuckingKeyframes(data.voSpans);
  for (const seg of A.planBgmLoop(data.bgm.durationFrames ?? 0, total, undefined, data.bgm.loopStartFrames ?? 0, data.bgm.startFrames ?? 0)) {
    const last = Math.min(seg.from + seg.frames, total);
    const g = new Float64Array(last - seg.from + 2); // per-frame gain, one extra for the interpolation
    for (let k = 0; k < g.length; k++) g[k] = A.bedVolume(seg.from + k, total, kf, A.BED) * A.segmentGain(seg, k);
    const at = fr(seg.from), from = fr(seg.offset);
    const n = Math.max(0, Math.min(fr(last) - at, Math.floor(track.length / 2) - from, N - at));
    for (let i = 0; i < n; i++) {
      const pos = i / spf, k = Math.floor(pos), a = pos - k;
      const gain = g[k] + (g[k + 1] - g[k]) * a;
      const s = (from + i) * 2, d = (at + i) * 2;
      bgm[d] += track[s] * gain; bgm[d + 1] += track[s + 1] * gain;
    }
  }
  // ---- sum + write
  const mix = new Float32Array(N * 2);
  for (let i = 0; i < mix.length; i++) mix[i] = vo[i] + bgm[i] + sfx[i];
  const raw = path.join(outDir, '_audio-raw.wav');
  writeWav(raw, mix, 'f32');
  const stemFiles = {};
  if (stems) for (const [k, arr] of Object.entries({ vo, bgm, sfx })) { const f = path.join(outDir, `stem-${k}.wav`); writeWav(f, arr, 's16'); stemFiles[k] = path.basename(f); }
  return { raw, stems: stemFiles, samples: N };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2);
  const outI = a.indexOf('--out');
  try {
    const t = Date.now();
    const outDir = outI >= 0 ? path.resolve(a[outI + 1]) : path.join(episodeDir(a[0]), 'renders', 'audio-mix-test');
    const r = await mixEpisode(a[0], { outDir, stems: !a.includes('--no-stems') });
    console.log(`mixed ${r.samples} samples/ch in ${((Date.now() - t) / 1000).toFixed(1)} s → ${outDir}`);
    if (a.includes('--master')) { // loudness master exactly as render.mjs does it (two-pass loudnorm, constant gain, limiter) → <out>/master.wav + master.json
      const { normalise } = await import('./render.mjs');
      const t2 = Date.now();
      const n = normalise(r.raw, path.join(outDir, 'master.wav'));
      fs.rmSync(r.raw, { force: true });
      fs.writeFileSync(path.join(outDir, 'master.json'), JSON.stringify({ engine: 'ffmpeg', ...n, stems: r.stems }, null, 1));
      console.log(`master: ${n.out.I.toFixed(2)} LUFS / ${n.out.TP.toFixed(2)} dBTP (${n.type}, gain ${n.gainDb.toFixed(2)} dB) in ${((Date.now() - t2) / 1000).toFixed(1)} s`);
    }
  } catch (e) { console.error(String(e.stack ?? e)); process.exitCode = 1; } finally { if (kitBundle) fs.rmSync(kitBundle, { force: true }); } // only our own bundle: render.mjs may be using the repo tmp folder as well
}
