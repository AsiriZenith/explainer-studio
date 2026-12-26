#!/usr/bin/env node
// `studio export` (TASK-009): YouTube deliverables → <episode>/renders/final/
//   <id>-vN.mp4 (H.264 High, 1080p30, AAC 192k; N auto-increments, nothing is overwritten) · youtube/captions-vN.en.srt (NOT next to the mp4) · chapters.txt ·
//   thumbnail-*.png (3 candidates) · manifest.json
// Runs the (cached) render first, then refuses when the build was a --draft build (unless --allow-draft, recorded in the manifest),
// when QA failed, or when the encode is not what YouTube wants. The size must be the one in episode.yaml: 1920x1080, or 1080x1920 for a short.
// A short (short-NN-slug, TASK-038) has no outro card, no chapters and no end screen: those steps are skipped and the log says so.
//   node tools/studio/export.mjs <episode> [--allow-draft]
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isShort } from '../lib/episode-place.mjs';
import { REPO } from '../lib/episodes-dir.mjs';
import { cleanRepoTmp, useRepoTmp } from '../lib/tmp.mjs';
import { sizeProblem } from '../lib/video-size.mjs';
import { render, run } from './render.mjs';
import { checkOutroFrame } from './outro-check.mjs';

const sha = (p) => crypto.createHash('sha1').update(fs.readFileSync(p)).digest('hex');
const ts = (sec, sep = ',') => {
  const ms = Math.round(sec * 1000);
  const p = (n, w = 2) => String(n).padStart(w, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}${sep}${p(ms % 1000, 3)}`;
};
const ytTime = (sec) => {
  const s = Math.floor(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor(s / 60) % 60;
  const x = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`;
};
const wrap2 = (t, max = 42) => {
  if (t.length <= max) return t;
  const mid = t.length / 2;
  let best = -1;
  for (let i = 0; i < t.length; i++) if (t[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  return best < 0 ? t : `${t.slice(0, best)}\n${t.slice(best + 1)}`;
};

async function loadKit() {
  const tmp = useRepoTmp();
  const require = createRequire(path.join(REPO, 'packages', 'kit', 'package.json'));
  const esbuild = require('esbuild');
  const out = path.join(tmp, `export-kit-${process.pid}.mjs`);
  await esbuild.build({ entryPoints: [path.join(REPO, 'tools', 'studio', 'build-entry.ts')], bundle: true, platform: 'node', format: 'esm', outfile: out, jsx: 'automatic', logLevel: 'error', nodePaths: [path.join(REPO, 'packages', 'kit', 'node_modules')], banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" } });
  return import(pathToFileURL(out).href);
}

const git = (args) => run('git', args, { cwd: REPO, allowFail: true }).stdout.trim();

export async function exportEpisode(episode, { allowDraft = false } = {}) {
  const r = render({ episode, scenes: null, draft: false, force: false, qa: true });
  const { ep, id, data, ver } = r;
  const fps = data.episode.fps;
  const meta = JSON.parse(fs.readFileSync(path.join(ep, 'build', 'build-meta.json'), 'utf8'));
  if (meta.draft && !allowDraft) throw new Error('build/scenes.json comes from a --draft build: export needs a real build (every scene listed in storyboard/APPROVED). Run `studio build` without --draft.');
  const qaSummary = JSON.parse(fs.readFileSync(path.join(ep, 'renders', 'qa', 'summary.json'), 'utf8'));
  if (qaSummary.failures.length) throw new Error(`QA failed, not exporting:\n  ${qaSummary.failures.join('\n  ')}`);

  const finalDir = path.join(ep, 'renders', 'final');
  fs.mkdirSync(finalDir, { recursive: true });
  const used = fs.readdirSync(finalDir).map((f) => f.match(new RegExp(`^${id}-v(\\d+)\\.`))?.[1]).filter(Boolean).map(Number);
  const n = (used.length ? Math.max(...used) : 0) + 1;
  const base = `${id}-v${n}`;

  // encode check (the render already muxes H.264 High + AAC 192k; assert it instead of re-encoding the picture)
  const probe = JSON.parse(run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', r.out]).stdout);
  const v = probe.streams.find((s) => s.codec_type === 'video');
  const au = probe.streams.find((s) => s.codec_type === 'audio');
  const problems = [];
  if (v.codec_name !== 'h264' || v.profile !== 'High') problems.push(`video is ${v.codec_name}/${v.profile}, need h264/High`);
  const wrongSize = sizeProblem(v, data.episode);
  if (wrongSize) problems.push(wrongSize);
  if (v.r_frame_rate !== `${fps}/1`) problems.push(`frame rate ${v.r_frame_rate}`);
  if (au.codec_name !== 'aac' || Math.abs(+au.bit_rate - 192000) > 12000) problems.push(`audio ${au.codec_name} ${au.bit_rate}`);
  if (problems.length) throw new Error(`encode check failed: ${problems.join('; ')}`);
  // TASK-031: the last frame must still show Like · Share · Subscribe (the pill row was clipped once; saved to renders/review/ for the user)
  let outroCheck = null;
  const short = isShort(id);
  if (short) console.log('short: outro last-frame check, chapters and end screen skipped (a short has none of them)');
  else if (data.scenes.some((s) => s.custom?.component === 'Outro')) {
    const reviewDir = path.join(ep, 'renders', 'review');
    fs.mkdirSync(reviewDir, { recursive: true });
    outroCheck = checkOutroFrame(r.out, { save: path.join(reviewDir, `${base}-lastframe.png`) });
    if (outroCheck.problems.length) throw new Error(`outro check failed, not exporting: ${outroCheck.problems.join('; ')} (frame: renders/review/${base}-lastframe.png)`);
    console.log(`outro check: ${outroCheck.pills} pills visible at the end (renders/review/${base}-lastframe.png)`);
  }
  const mp4 = path.join(finalDir, `${base}.mp4`);
  fs.copyFileSync(r.out, mp4);

  // SRT from the caption cues (same buildCues call as SentenceCaptions)
  const kit = await loadKit();
  const cues = [];
  for (const s of data.scenes) {
    if (!s.words.length) continue; // SRT comes from the words even when captions are not burned in (TASK-027B)
    const until = s.transitionOut?.type === 'mask-wipe' ? s.transitionOut.at : s.frames;
    for (const c of kit.buildCues(s.words, { karaoke: s.karaoke, until })) cues.push({ a: (s.start + c.start) / fps, b: (s.start + c.end) / fps, text: c.text });
  }
  cues.forEach((c, i) => { if (cues[i + 1] && c.b > cues[i + 1].a) c.b = cues[i + 1].a; });
  const srt = cues.map((c, i) => `${i + 1}\n${ts(c.a)} --> ${ts(c.b)}\n${wrap2(c.text)}\n`).join('\n');
  // the SRT must NOT share the MP4's base name (players like PotPlayer auto-load it on top of the burned-in captions)
  const ytDir = path.join(finalDir, 'youtube');
  fs.mkdirSync(ytDir, { recursive: true });
  const srtName = `captions-v${n}.en.srt`;
  fs.writeFileSync(path.join(ytDir, srtName), srt);

  // chapters.txt (YouTube: first 0:00, ≥3 chapters, each ≥10 s)
  const chap = [];
  if (!short) for (const s of data.scenes) {
    const key = s.chapter ? s.chapter.no : null;
    if (key !== null && !chap.find((c) => c.no === key)) chap.push({ no: key, title: s.chapter.title, at: s.start / fps });
  }
  if (!short && (!chap.length || chap[0].at > 0)) chap.unshift({ no: '00', title: 'Intro', at: 0 });
  const total = data.totalFrames / fps;
  const warnings = [];
  chap.forEach((c, i) => { c.len = (chap[i + 1]?.at ?? total) - c.at; if (c.len < 10) warnings.push(`chapter "${c.title}" is ${c.len.toFixed(1)} s (< 10 s)`); });
  if (!short && chap.length < 3 && !id.startsWith('claude-course-')) warnings.push( // a course lesson is one chapter of the joined course
    `only ${chap.length} chapter(s): YouTube needs at least 3`);
  if (!short) fs.writeFileSync(path.join(finalDir, 'chapters.txt'), chap.map((c) => `${ytTime(c.at)} ${c.title}`).join('\n') + '\n');

  // thumbnails: intro card + two key-text moments, cut from the full-res chunks
  const picks = [];
  const intro = data.scenes.find((s) => s.type === 'intro');
  if (intro) picks.push({ s: intro, f: Math.min(intro.frames - 1, 90), tag: 'intro' });
  for (const s of data.scenes) if (s.graph?.keyText && picks.length < 3) picks.push({ s, f: Math.min(s.frames - 1, s.graph.keyText.start + 45), tag: `${s.id}-keytext` });
  for (const s of data.scenes) if (picks.length < 3 && !picks.find((p) => p.s === s)) picks.push({ s, f: Math.floor(s.frames / 2), tag: `${s.id}-mid` });
  const thumbs = picks.map((p, i) => {
    const dst = path.join(finalDir, `thumbnail-${base}-${i + 1}-${p.tag}.png`);
    run('ffmpeg', ['-v', 'error', '-nostdin', '-y', '-i', r.chunkFile(p.s), '-vf', `select=eq(n\\,${p.f})`, '-vframes', '1', dst]);
    return path.basename(dst);
  });

  // manifest
  const inputs = {};
  const hashDir = (rel, filter = () => true) => {
    const d = path.join(ep, rel);
    if (!fs.existsSync(d)) return;
    for (const f of fs.readdirSync(d).sort()) if (filter(f) && fs.statSync(path.join(d, f)).isFile()) inputs[`${rel}/${f}`] = sha(path.join(d, f));
  };
  inputs['episode.yaml'] = sha(path.join(ep, 'episode.yaml'));
  hashDir('script'); hashDir('storyboard', (f) => /^S\d\d/.test(f) || f === 'APPROVED'); hashDir('build/audio'); inputs['build/alignment.json'] = fs.existsSync(path.join(ep, 'build', 'alignment.json')) ? sha(path.join(ep, 'build', 'alignment.json')) : null;
  inputs['build/scenes.json'] = sha(path.join(ep, 'build', 'scenes.json'));
  const bgmFile = path.join(REPO, 'packages', 'kit', 'public', data.bgm.src);
  inputs[`kit:${data.bgm.src}`] = sha(bgmFile);
  const dirty = git(['status', '--porcelain', '--', 'packages', 'tools']).length > 0;
  const am = r.audioMeta;
  const manifest = {
    episode: id, version: n, files: { video: `${base}.mp4`, srt: `youtube/${srtName}`, chapters: short ? null : 'chapters.txt', thumbnails: thumbs },
    createdBy: 'tools/studio/export.mjs', draftBuild: !!meta.draft, scenes: data.scenes.map((s) => s.id), totalFrames: data.totalFrames, durationS: +(data.totalFrames / fps).toFixed(3),
    engine: { gitCommit: git(['rev-parse', 'HEAD']), workingTreeDirty: dirty, kitHash: ver.kit, studioHash: ver.studio, remotion: JSON.parse(fs.readFileSync(path.join(REPO, 'packages', 'studio', 'package.json'), 'utf8')).dependencies?.remotion },
    renderSettings: { fps, size: `${data.episode.width}x${data.episode.height}`, video: 'h264 High, crf 18, yuv420p (per-scene chunks, stream-copy concat)', audio: 'aac 192k, 48 kHz', loudnorm: { targetLufs: am.targetLufs, targetTp: am.targetTp, measured: { in: am.in, out: am.out, gainDb: am.gainDb, type: am.type } }, bgm: data.bgm.src },
    qa: { offsetsFrames: qaSummary.offsets, marginsDb: qaSummary.margins.map(([sid, , , m]) => [sid, +m.toFixed(1)]) },
    /** `studio course` joins this master, not the AAC sound of the mp4 */
    audioMasterSha1: sha(path.join(ep, 'renders', 'audio', 'master.wav')),
    outroCheck: outroCheck && { pills: outroCheck.pills }, chapterWarnings: warnings, inputHashes: inputs,
    outputHashes: { [`${base}.mp4`]: sha(mp4), [`youtube/${srtName}`]: sha(path.join(ytDir, srtName)) },
  };
  fs.writeFileSync(path.join(finalDir, `manifest-${base}.json`), JSON.stringify(manifest, null, 1) + '\n');
  fs.copyFileSync(path.join(finalDir, `manifest-${base}.json`), path.join(finalDir, 'manifest.json'));
  console.log(`exported ${base}: ${thumbs.length} thumbnails, ${cues.length} cues, ${chap.length} chapters${warnings.length ? '\n  WARN ' + warnings.join('\n  WARN ') : ''}`);
  return manifest;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  useRepoTmp();
  try {
    const [episode, ...rest] = process.argv.slice(2);
    await exportEpisode(episode, { allowDraft: rest.includes('--allow-draft') });
  } catch (e) {
    console.error(String(e.message ?? e));
    process.exitCode = 1;
  } finally {
    cleanRepoTmp();
  }
}
