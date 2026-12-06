#!/usr/bin/env node
// Staging step (TASK-006): build <episodes>/<episode>/build/ so the studio can render that episode.
//   build/public/   Remotion --public-dir: kit fonts + audio (sfx, bgm) + the episode's own audio (served paths from legacy/vo.json)
//   build/scenes.json      written by `studio build` (webpack alias @episode); VO copied from build/audio to public/vo/
//   build/scenarios.json   legacy EP01 slice data only (stub `{}` otherwise)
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
  // note: the previous (legacy) vo.json copy below stays for the v2 slice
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
  // legacy hand-coded EP01 slice data (deleted once v3 is approved); a stub keeps the webpack alias resolvable for every episode
  const scenarios = path.join(ep, 'legacy', 'scenarios.json');
  if (fs.existsSync(scenarios)) fs.copyFileSync(scenarios, path.join(build, 'scenarios.json'));
  else fs.writeFileSync(path.join(build, 'scenarios.json'), '{}');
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
