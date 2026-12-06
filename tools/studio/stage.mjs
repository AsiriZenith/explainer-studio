#!/usr/bin/env node
// Staging step (TASK-006): build <episodes>/<episode>/build/ so the studio can render that episode.
//   build/public/   Remotion --public-dir: kit fonts + audio (sfx, bgm) + the episode's own audio (served paths from legacy/vo.json)
//   build/scenarios.json   the episode's generated scenario data (webpack alias @episode)
// Deterministic and idempotent: the folder is rebuilt from scratch every run.
// Usage: node tools/studio/stage.mjs <episode id>      (or env EPISODE)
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

  // Episode audio. Legacy episodes list their scenes in legacy/vo.json: { scenes: { S04: { wav, serve } } }.
  const voJson = path.join(ep, 'legacy', 'vo.json');
  const voFiles = [];
  if (fs.existsSync(voJson)) {
    for (const [sid, v] of Object.entries(JSON.parse(fs.readFileSync(voJson, 'utf8')).scenes ?? {})) {
      const from = path.join(ep, v.wav);
      if (!fs.existsSync(from)) throw new Error(`${sid}: audio file missing: ${from}`);
      const to = path.join(pub, v.serve);
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.copyFileSync(from, to);
      voFiles.push(v.serve);
    }
  }

  const scenarios = path.join(ep, 'legacy', 'scenarios.json');
  if (!fs.existsSync(scenarios)) throw new Error(`No scenarios.json for ${episode}: run tools/legacy-ep01/regen.py first (${scenarios})`);
  fs.copyFileSync(scenarios, path.join(build, 'scenarios.json'));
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
