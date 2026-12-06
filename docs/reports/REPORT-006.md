# REPORT-006 — Restructure: engine in git, episodes outside git
Task: docs/tasks/TASK-006.md · Date: 2026-12-06 · Status: done (all changes staged in the index, **not committed**)

## Summary
- Layout is now `packages/kit` + `packages/studio` + `tools/` (engine, git) and `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\` (content, not git).
- One studio project renders any episode via `EPISODE=<id>`. EP01's hand-coded slice lives in `packages/studio/src/legacy/ep01/`.
- Kit tests 43/43 (self-contained fixtures); `regen.py` output byte-identical; the 6 stills are hash-identical to the pre-move v2 project; slice audio decodes bit-identical (VO offset 0f).
- Episode content, WAVs and generated data are untracked (`git rm --cached`, history untouched); `.gitignore` guards them.

## Layout
```
explainer-studio/ (git)                         explainer-episodes/ep01-load-balancer/ (not git)
  CLAUDE.md README.md                             episode.yaml  BRIEF.md
  docs/ WORKFLOW tasks reports                    script/ (empty; TASK-007)
  packages/kit/    (+ test/fixtures)              audio/ S04.wav S08.wav, source/*.higgsfield.mp3
  packages/studio/ (src/legacy/ep01)              storyboard/ README, S01..S15, decisions.md
  tools/ lib/ studio/ legacy-ep01/                legacy/ script.md narration.txt frags.md vo.json timing*.json sim*.json *.out scenarios.json
  trials/ vendor/video-shotcraft                  build/ (generated)   renders/ ep01-slice-v1.mp4, -v2.mp4, -studio.mp4, qa/, scenes/, final/
```

## Moves
| From | To |
|---|---|
| `productions/_kit` | `packages/kit` (git mv; node_modules moved too) |
| `productions/ep01-load-balancer` | `packages/studio` (git mv; `src/scenes`, `src/data.ts`, `src/Root.tsx` → `src/legacy/ep01/`) |
| `productions/ep01-load-balancer/public/{fonts,audio}` | dropped (duplicates of `packages/kit/public`; staged into `<episode>/build/public`) |
| `…/public/vo/ep01-S0{4,8}.wav` + `source/*.mp3` | `<episode>/audio/S0{4,8}.wav`, `audio/source/` |
| `…/out/ep01-slice-v1.mp4`, `ep01-slice.mp4`, `out/qa/*` | `<episode>/renders/ep01-slice-v1.mp4`, `ep01-slice-v2.mp4`, `renders/qa/` |
| `render-slice.sh` | `tools/studio/render-slice.sh` (episode arg, outputs to `<episode>/renders/`) |
| `docs/tools/ep01/*.py`, `README.md` | `tools/legacy-ep01/` |
| `docs/tools/ep01/` data (narration, frags, vo.json, timing*, sim*, scenarios, `.out`) | `<episode>/legacy/` |
| `docs/episodes/ep01-load-balancer/*` | `<episode>/{BRIEF.md, storyboard/}`, `script.md` → `<episode>/legacy/script.md` |
| (new) | `episode.yaml`, `tools/lib/episodes_dir.py` + `episodes-dir.mjs`, `tools/studio/{stage,run}.mjs`, `packages/kit/test/fixtures/`, `packages/studio/src/{Root.tsx,episode-modules.d.ts}` |

Code changes (no behaviour change): `gen.py` writes `script.md` to `<episode>/legacy/`; scripts read their data via the resolver; `vo.json` maps scene → `{wav, serve}`
(`vo_timing.py` accepts `SCENE=path::served/name`, so `scenarios.json` keeps `vo.file = "vo/ep01-S04.wav"`); the legacy scene files import the kit through `src/kit.ts`;
`kit.ts` also re-exports `EpisodeScenarios`, `SceneScenario`, `CueOptions` types.

## Episodes dir resolver
`EXPLAINER_EPISODES_DIR`, else `<repo>/../explainer-episodes`; clear error if missing (`tools/lib/episodes_dir.py` for Python, `episodes-dir.mjs` for Node, kept in step).
Legacy scripts also honour `EXPLAINER_EPISODE_DIR` (one episode's path; `regen.py --episode-dir` sets it for its sub-scripts).
`packages/studio/remotion.config.ts` repeats the same rule inline, because Remotion bundles the config as CJS (no `import.meta`).
Staging: `node tools/studio/stage.mjs <id>` rebuilds `<episode>/build/public` (kit fonts + audio + the episode's VO at its `serve` path) and `build/scenarios.json`
(webpack alias `@episode`). `tools/studio/run.mjs <id> <remotion args>` stages, sets `EPISODE`, adds `--public-dir`.

## Git
- Staged only, no commit (your call; rule 8): 179 files changed, mostly renames; no push.
- `git rm --cached`: `docs/episodes/**`, `docs/tools/ep01` data files, studio VO WAVs/mp3 and the duplicated public assets.
- `.gitignore` += `episodes/`, `**/build/`, `**/renders/`, `*.wav`, `*.mp3`, `*.mp4`, with `!packages/kit/public/audio/**`. Checked with `git check-ignore`; no tracked audio/video exists outside `packages/kit/public/audio/`.
- Untracked-but-present now: nothing in the repo; content is in `explainer-episodes`. Existing history still contains the old files (not rewritten).
- Also staged by my `git add -A`: your uncommitted `docs/README.md`, `docs/reports/README.md` (the "For you to verify / Cleanup" template, not mine), `REPORT-004B-feedback.md`, `TASK-006…009`.

## Verification
| Check | Result |
|---|---|
| Kit tests (`packages/kit`, fixtures only) | **43/43** pass; `tsc --noEmit` clean for kit and studio |
| `regen.py --episode-dir …` vs pre-move snapshot | `timing.json`, `timing.scratch.json`, `sim*.json`, `scenarios.json`, `sim*.out`, `timing.out`, all 15 storyboard files, `script.md`: **byte-identical**. Only `timing.vo.out` differs, in one log line holding the absolute output path (`…\docs\tools\ep01\timing.json` → `…\explainer-episodes\…\legacy\timing.json`) |
| 6 stills via studio (S04 f560/700/880, S08 f330/420/700, PNG) vs old project | **md5 identical** (6/6) |
| Slice render via studio (`ep01-slice-studio.mp4`, 2140f, 71.33s) vs v2 | audio stream decodes to the **same md5** (VO offset 0f); video PSNR 50.7 dB avg (min 42), bytes differ because of jpeg→h264 encoding, not scene content |

`scenarios.json` still says `"_generated": "by docs/tools/ep01/scenarios.py …"`; I left it, since changing it would break byte-identity (TASK-007 can fix it).

## Follow-ups for TASK-007/008
- TASK-007: `episode.yaml` is a plain manifest with no schema yet. `script/` is empty and still needs the per-scene conversion of `legacy/script.md`. The alignment output should replace `legacy/vo.json` + `vo_timing.py`.
- TASK-008: `stage.mjs` copies `legacy/scenarios.json` → `build/scenarios.json`; specs should write `build/` directly. `src/Root.tsx` has a registry keyed by episode id, which SceneRenderer replaces. Apply the S04 push-release decision from REPORT-004B-feedback.
- TASK-009: BGM is still the stop-gap hip-hop track in `packages/kit/public/audio/bgm/`. Chunked render can reuse `run.mjs`/`stage.mjs` (the `--public-dir` pattern).
- `packages/studio` and `packages/kit` each keep their own `node_modules` (as before; the studio's react/remotion alias depends on it).
- `tools/legacy-ep01/README.md` body still describes data files as "this folder" (header note added).

## Decisions made (and why)
- **`script.md` → `<episode>/legacy/`** (the task's layout lists it under `legacy/`; `gen.py` was changed to write it there).
- **Fixtures are full copies** of `sim.json`, `sim2.json`, `scenarios.json` (60+24+12 KB), not subsets: the oracle needs the whole set to stay consistent. Frozen snapshot, documented in `test/fixtures/README.md`.
- **Staged `scenarios.json` rather than loading it at runtime**, to keep scenes synchronous and deterministic (alias at bundle time).
- **No commit**: the task didn't ask for one.

## Problems / risks found
- First `git mv` of the studio failed with "Permission denied" while my shell sat inside it; moved per-item after changing directory. No data lost.
- Remotion config is bundled as CJS, so it can't import the `.mjs` resolver (inlined instead).
- A hung step of mine (a stray `cat >` waiting on stdin) cost one background task; nothing was affected.

## Questions for the creative director
1. Commit the restructure now as one commit ("TASK-006: engine/content split") or review the staged diff first?
2. Okay to delete `D:\video-shotcraft` old copies after your v2 ear-check, as decided in REPORT-004B-feedback (you delete manually)?

## Effort log
Moves + path rewiring ≈ 40%, tools/regen byte-identity ≈ 20%, studio staging/config ≈ 25%, docs ≈ 15%. Reusable: resolver, `stage.mjs`/`run.mjs`, the `serve` path convention. One-off: the legacy path shims.

## For you to verify
1. Episode folder is complete: `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\` has `episode.yaml`, `BRIEF.md`, `audio\S04.wav`, `S08.wav`, `storyboard\` (S01–S15 + decisions.md), `legacy\`, `renders\`.
2. Compare the new render with v2: `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\ep01-slice-studio.mp4` vs `…\renders\ep01-slice-v2.mp4`. Good = no visible or audible difference.
3. Staged diff is as you expect: run `git status` in `D:\my-works\video-lab\explainer-studio` (renames dominate; no `.wav/.mp4` under `packages/studio`).
4. Read the new rules at the top of `D:\my-works\video-lab\explainer-studio\CLAUDE.md` and the folder map in `D:\my-works\video-lab\explainer-studio\docs\README.md`.

## Cleanup
- Deleted (created by earlier tasks, regenerable): `D:\my-works\video-lab\explainer-studio\productions\` (empty after the moves; contained the old Remotion `out\bundle` build output, ~tens of MB, and the `.gitkeep`) and `packages\studio\public\` (duplicate fonts/audio, now staged per episode).
- Nothing outside the repo and the episodes folder was touched. Proposed (your action, per REPORT-004B-feedback): old copies in `D:\video-shotcraft`, after your v2 ear-check.

## Proposed next step
Review and approve, then commit (your call), then run TASK-007.
