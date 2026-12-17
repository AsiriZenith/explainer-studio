// Outro pills check (TASK-031): grab a frame ~1 s before the end of an export (the last 0.5 s fades to black) and count the call-to-action pills.
// The pill labels are near-white text in the band y 700–830, x 0–1180 (left of the end-screen zone); icons are teal, outlines dim, so each pill = one
// bright text cluster. Fewer than `min` (3) clusters, or a cluster touching the card's right edge, fails — this is the bug that clipped Subscribe
// in EP01 v9/v10 and EP02 v1/v2.
//   node tools/studio/outro-check.mjs <video.mp4> [--save frame.png]
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const BAND = { x: 0, y: 700, w: 1180, h: 130 };
const CARD_RIGHT = 80 + 1060; // OUTRO_CARD.x + w

/** pure: gray band (w*h bytes) → x-ranges of bright text clusters */
export function pillClusters(gray, w, h, { bright = 200, gap = 60 } = {}) {
  const col = new Uint8Array(w);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (gray[y * w + x] >= bright) col[x] = 1;
  const out = [];
  let a = -1, last = -1;
  for (let x = 0; x < w; x++) {
    if (!col[x]) continue;
    if (a < 0) a = x;
    else if (x - last > gap) { out.push([a, last]); a = x; }
    last = x;
  }
  if (a >= 0) out.push([a, last]);
  return out.filter(([s, e]) => e - s >= 20);
}

export function checkOutroFrame(mp4, { min = 3, save = null, tmpDir = null } = {}) {
  const png = save ?? path.join(tmpDir ?? process.env.TEMP ?? '.', `outro-check-${process.pid}.png`);
  const r = spawnSync('ffmpeg', ['-v', 'error', '-nostdin', '-y', '-sseof', '-1.0', '-i', mp4, '-frames:v', '1', '-update', '1', png], { encoding: 'utf8' });
  if (r.status !== 0 || !fs.existsSync(png)) throw new Error(`outro check: cannot grab the last frame of ${mp4}: ${r.stderr}`);
  const g = spawnSync('ffmpeg', ['-v', 'error', '-nostdin', '-i', png, '-vf', `crop=${BAND.w}:${BAND.h}:${BAND.x}:${BAND.y},format=gray`, '-f', 'rawvideo', '-'], { maxBuffer: 1 << 26 });
  if (!save) fs.rmSync(png, { force: true });
  const clusters = pillClusters(g.stdout, BAND.w, BAND.h);
  const problems = [];
  if (clusters.length < min) problems.push(`only ${clusters.length} outro pill label(s) visible at the end (need ${min}: Like, Share, Subscribe)`);
  if (clusters.some(([, e]) => e > CARD_RIGHT - 30)) problems.push(`a pill touches or crosses the card's right edge (x ≥ ${CARD_RIGHT - 30})`);
  return { pills: clusters.length, clusters, problems, frame: save };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [mp4, ...rest] = process.argv.slice(2);
  const i = rest.indexOf('--save');
  const r = checkOutroFrame(mp4, { save: i >= 0 ? rest[i + 1] : null });
  console.log(JSON.stringify(r));
  process.exitCode = r.problems.length ? 1 : 0;
}
