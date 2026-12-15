// dev helper (TASK-021): props JSON (scene starts + aligned words) and the preview audio for Dev-EP02-Preview.
// Usage: node scripts/ep02-preview-prep.mjs <episodeDir> <outDir>   → <outDir>/preview-props.json, <outDir>/preview-audio.wav
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const [ep, out] = process.argv.slice(2);
const FPS = 30, SCENES = ['S04', 'S05', 'S06', 'S07', 'S08', 'S09'], TAIL = 45;
const al = JSON.parse(fs.readFileSync(path.join(ep, 'build', 'alignment.json'), 'utf8'));
let start = 0;
const scenes = SCENES.map((id) => {
  const s = al.scenes.find((x) => x.id === id);
  const frames = Math.ceil(s.duration * FPS) + TAIL;
  const sc = { id, start, frames, words: s.words.map((w) => ({ w: w.w, f: Math.round(w.start * FPS) })), audio: path.join(ep, 'audio', `${id}.wav`) };
  start += frames;
  return sc;
});
fs.mkdirSync(out, { recursive: true });
const args = ['-y'];
scenes.forEach((s) => args.push('-i', s.audio));
const filt = scenes.map((s, i) => `[${i}:a]aresample=48000,pan=stereo|c0=c0|c1=c0,adelay=${Math.round((s.start / FPS) * 1000)}|${Math.round((s.start / FPS) * 1000)}[a${i}]`).join(';') + ';' + scenes.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${scenes.length}:normalize=0,apad=whole_dur=${(start / FPS).toFixed(3)}[o]`;
args.push('-filter_complex', filt, '-map', '[o]', '-t', (start / FPS).toFixed(3), path.join(out, 'preview-audio.wav'));
execFileSync('ffmpeg', args, { stdio: 'ignore' });
fs.writeFileSync(path.join(out, 'preview-props.json'), JSON.stringify({ scenes: scenes.map(({ audio, ...s }) => s), total: start }, null, 1));
console.log('scenes', scenes.map((s) => `${s.id}@${s.start}+${s.frames}`).join(' '), 'total', start, `(${(start / FPS).toFixed(1)} s)`);
