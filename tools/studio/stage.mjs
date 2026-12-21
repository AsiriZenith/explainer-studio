#!/usr/bin/env node
// Staging step (TASK-006): build <episodes>/<episode>/build/ so the studio can render that episode.
//   build/public/   Remotion --public-dir: kit fonts + audio (sfx, bgm) + the episode's VO (vo/<id>.wav from build/audio)
//   build/scenes.json      written by `studio build` (webpack alias @episode); VO copied from build/audio to public/vo/
// Deterministic and idempotent: the folder is rebuilt from scratch every run.
// Usage: node tools/studio/stage.mjs <episode id>      (or env EPISODE)
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { episodeDir, REPO } from '../lib/episodes-dir.mjs';

export function stage(episode) {
  const ep = episodeDir(episode);
  const build = path.join(ep, 'build');
  const pub = path.join(build, 'public');
  fs.rmSync(pub, { recursive: true, force: true });
  fs.mkdirSync(pub, { recursive: true });

  const kitPublic = path.join(REPO, 'packages', 'kit', 'public');
  for (const d of ['fonts', 'audio']) fs.cpSync(path.join(kitPublic, d), path.join(pub, d), { recursive: true });
  // logo layers (TASK-016); the 1254 px source stays in git only
  // TASK-032: brand/intro + brand/outro clips; their backups (-v1, -v2, …) and the .webm masters are not staged
  fs.cpSync(path.join(kitPublic, 'brand'), path.join(pub, 'brand'), { recursive: true, filter: (s) => !/[\\/]source([\\/]|$)/.test(s) && !/-v\d+\.[a-z0-9]+$|\.webm$/i.test(s) });

  // BGM beds at 1/8 level (kit BED_PREGAIN, see audio/ducking.ts: Remotion's 1/97 volume steps)
  const bgmDir = path.join(pub, 'audio', 'bgm');
  for (const f of fs.readdirSync(bgmDir).filter((n) => /\.(mp3|wav)$/i.test(n))) {
    const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(bgmDir, f), '-af', 'volume=0.125', '-c:a', 'pcm_s24le', path.join(bgmDir, f.replace(/\.[a-z0-9]+$/i, '.bed.wav'))], { encoding: 'utf8' });
    if (r.status !== 0) throw new Error(`staging bed ${f} failed: ${r.stderr}`);
  }

  const voFiles = [];

  // TASK-008: scenes.json (written by `studio build`) lists each scene's VO as vo/<id>.wav ← build/audio/<id>.wav (converted by `intake`).
  const scenesJson = path.join(build, 'scenes.json');
  if (fs.existsSync(scenesJson)) {
    for (const sc of JSON.parse(fs.readFileSync(scenesJson, 'utf8')).scenes ?? []) {
      if (!sc.vo) continue;
      const from = path.join(build, 'audio', `${sc.id}.wav`);
      if (!fs.existsSync(from)) throw new Error(`${sc.id}: ${from} missing (run studio intake)`);
      const to = path.join(pub, sc.vo.file);
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.copyFileSync(from, to);
      voFiles.push(sc.vo.file);
    }
  } else {
    fs.writeFileSync(scenesJson, JSON.stringify({ scenes: [] }));
  }
  return { ep, build, pub, voFiles };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const id = process.argv[2] || process.env.EPISODE;
  try {
    const r = stage(id);
    console.log(`staged ${id}: ${path.relative(process.cwd(), r.build) || r.build}\n  public: fonts, audio (kit) + ${r.voFiles.join(', ') || 'no episode audio'}\n  scenarios.json`);
  } catch (e) {
    console.error(String(e.message ?? e));
    process.exit(1);
  }
}
