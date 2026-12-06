# packages/studio — the one Remotion project (any episode)

1920×1080 @ 30 fps, Remotion 4.0.484. Renders whichever episode `EPISODE=<id>` names (TASK-006; replaces the per-episode
project `productions/ep01-load-balancer`). Shared code is `../kit/src` (imported through `src/kit.ts`).

## How an episode gets in
- Episode content lives outside git: `<episodes dir>/<id>/` (`EXPLAINER_EPISODES_DIR`, default `../explainer-episodes`).
- `node ../../tools/studio/stage.mjs <id>` rebuilds `<episode>/build/`: `public/` (kit fonts + sfx/bgm + the episode's audio at
  the paths in `legacy/vo.json`) and `scenarios.json`. Remotion serves only its public dir, so renders pass
  `--public-dir=<episode>/build/public`; `remotion.config.ts` aliases `@episode` → `<episode>/build`.
- `src/Root.tsx` picks the episode's Root by `REMOTION_EPISODE`. EP01 is still the hand-coded slice in `src/legacy/ep01/`
  (S02 + S04 + S08; code stays in git; replaced by scene specs in TASK-008). Never type an EP01 frame in a scene.

## Commands (from the repo root)
```bash
node tools/studio/run.mjs ep01-load-balancer studio src/index.ts                                    # Remotion Studio
node tools/studio/run.mjs ep01-load-balancer still src/index.ts EP01-S08 out.png --frame=330        # a still
bash tools/studio/render-slice.sh ep01-load-balancer Ep01Slice ep01-slice-studio.mp4                # → <episode>/renders/
cd packages/studio && npm run typecheck
```

`run.mjs` stages, sets `EPISODE`, and appends `--public-dir`. Running `remotion` by hand needs `EPISODE` set and `--public-dir`.

## Render environment
Remotion's browser lives in this package: `node_modules/.remotion/chrome-headless-shell/` (Chrome Headless Shell 149.0.7790.0, win64).
`npm install` once (also needs ffmpeg + ffprobe on PATH); `npx remotion browser ensure` downloads it (≈113 MB, slow, does not resume).
If it stalls, pass `--browser-executable "C:\Program Files\Google\Chrome\Application\chrome.exe"`.
Use `--concurrency=4 --timeout=90000` on this machine (higher concurrency timed out on the font `delayRender`).

Two-pass render on purpose (REPORT-004): the full render's font `delayRender` retries can shift VO 13f; the audio-only
render is frame-exact. `render-slice.sh` does video pass → audio-only pass → mux.

## Audio
VO WAVs live in `<episode>/audio/` and are staged to the `serve` paths in `legacy/vo.json`. BGM bed (stop-gap, wrong genre —
calm bed comes in TASK-009) and 5 CC0 SFX are kit assets in `packages/kit/public/audio/` (credits alongside).
