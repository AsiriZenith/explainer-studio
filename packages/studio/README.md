# packages/studio — the one Remotion project (any episode)

1920×1080 @ 30 fps, Remotion 4.0.484. Renders whichever episode `EPISODE=<id>` names (TASK-006; replaces the per-episode
project `productions/ep01-load-balancer`). Shared code is `../kit/src` (imported through `src/kit.ts`).

## How an episode gets in
- Episode content lives outside git: `<episodes dir>/system-design/<id>/` or `ai/claude-course/<id>/`, found by the id (`EXPLAINER_EPISODES_DIR`, default `../explainer-episodes`).
- `node ../../tools/studio/stage.mjs <id>` rebuilds `<episode>/build/`: `public/` (kit fonts + sfx/bgm + the episode's VO as
  `vo/<id>.wav` from `build/audio`). Remotion serves only its public dir, so renders pass
  `--public-dir=<episode>/build/public`; `remotion.config.ts` aliases `@episode` → `<episode>/build`.
- `src/Root.tsx` renders `build/scenes.json` (written by `studio build`) through `SceneRenderer`: compositions `Episode` and `Scene-SNN`.
  The hand-coded EP01 slice was deleted in TASK-009 (it is in git history).

## Commands (from the repo root)
```bash
node tools/studio/run.mjs ep01-load-balancer studio src/index.ts                                    # Remotion Studio
node tools/studio/run.mjs ep01-load-balancer still src/index.ts EP01-S08 out.png --frame=330        # a still
python tools/studio.py render ep01-load-balancer [--scenes S04,S08] [--draft]                       # → <episode>/renders/ (chunked + cached)
cd packages/studio && npm run typecheck
```

`run.mjs` stages, sets `EPISODE`, and appends `--public-dir`. Running `remotion` by hand needs `EPISODE` set and `--public-dir`.

## Render environment
Remotion's browser lives in this package: `node_modules/.remotion/chrome-headless-shell/` (Chrome Headless Shell 149.0.7790.0, win64).
`npm install` once (also needs ffmpeg + ffprobe on PATH); `npx remotion browser ensure` downloads it (≈113 MB, slow, does not resume).
If it stalls, pass `--browser-executable "C:\Program Files\Google\Chrome\Application\chrome.exe"`.
Use `--concurrency=4 --timeout=90000` on this machine (higher concurrency timed out on the font `delayRender`).

Two-pass render on purpose (REPORT-004): the full render's font `delayRender` retries can shift VO 13f; the audio-only
render is frame-exact. `tools/studio/render.mjs` renders video-only chunks per scene (`--muted`), one audio pass, then muxes;
`tools/studio/qa.py` measures the VO offset on the result (must be 0 ± 1 f).

## Audio
VO WAVs live in `<episode>/audio/` (converted by `intake` to `build/audio/`, staged as `vo/<id>.wav`). BGM beds (3 calm CC0 beds + the old
stop-gap) and 5 CC0 SFX are kit assets in `packages/kit/public/audio/` (credits alongside).
