#!/usr/bin/env node
// YouTube thumbnail candidates (TASK-015): <episode>/thumbnails.json (a list of kit Thumbnail props) →
// renders/final/youtube/thumbnail-N.png (1280×720) + thumbnails-preview.png (all of them at 320 and 160 px wide).
//   node tools/studio/thumbnails.mjs <episode>
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { episodeDir, REPO } from '../lib/episodes-dir.mjs';

const ep = episodeDir(process.argv[2]);
const list = JSON.parse(fs.readFileSync(path.join(ep, 'thumbnails.json'), 'utf8'));
const out = path.join(ep, 'renders', 'final', 'youtube');
fs.mkdirSync(out, { recursive: true });
const run = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { encoding: 'utf8', ...opts });
  if (r.status !== 0) throw new Error(`${cmd} failed: ${r.stderr}${r.stdout}`);
};
// TASK-025: `background: <path>` (relative to the episode folder or absolute) = text-overlay mode on a supplied picture; embedded as a data URL
const withBackground = (props) => {
  if (!props.background || /^(data:|https?:)/.test(props.background)) return props;
  const file = path.resolve(ep, props.background);
  if (!fs.existsSync(file)) throw new Error(`thumbnail background not found: ${file}`);
  const mime = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' }[path.extname(file).toLowerCase()];
  if (!mime) throw new Error(`thumbnail background must be png, jpg or webp: ${file}`);
  return { ...props, background: `data:${mime};base64,${fs.readFileSync(file).toString('base64')}` };
};
const files = list.map((rawProps, i) => {
  const props = withBackground(rawProps);
  const file = path.join(out, `thumbnail-${i + 1}.png`);
  const propsFile = path.join(out, `.props-${i + 1}.json`);
  fs.writeFileSync(propsFile, JSON.stringify(props));
  run('npx', ['remotion', 'still', 'src/index.ts', 'Thumbnail', `"${file}"`, `--props="${propsFile}"`, '--scale=0.6666667', '--image-format=png', '--timeout=90000'], { cwd: path.join(REPO, 'packages', 'kit'), shell: true });
  fs.rmSync(propsFile);
  const kb = Math.round(fs.statSync(file).size / 1024);
  if (kb >= 2048) throw new Error(`${file}: ${kb} KB, YouTube allows < 2 MB`);
  console.log(`thumbnail-${i + 1}.png ${kb} KB`);
  return file;
});
const n = files.length;
const inputs = files.flatMap((f) => ['-i', f]);
const filter = files.map((_, i) => `[${i}]split[a${i}][b${i}];[a${i}]scale=320:180,pad=336:196:8:8:color=white[l${i}];[b${i}]scale=160:90,pad=336:106:88:8:color=white[s${i}];[l${i}][s${i}]vstack[c${i}]`).join(';')
  + `;${files.map((_, i) => `[c${i}]`).join('')}hstack=inputs=${n}`;
run('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', filter, '-frames:v', '1', path.join(out, 'thumbnails-preview.png')]);
console.log('thumbnails-preview.png');
