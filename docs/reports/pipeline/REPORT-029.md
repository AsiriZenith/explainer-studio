# REPORT-029 — Pipeline: fewer steps, faster renders, one review page
Task: docs/tasks/pipeline/TASK-029.md · Date: 2026-12-16 · Status: done (local commit, no push)

## Summary
- **Audio master 880 s → 44 s** (direct ffmpeg mixer, now the default). It matches the Remotion master on EP01 and EP02 within every tolerance (Step 3). Stems come from the same pass, also in drafts.
- **`studio make <ep> --until voice|align|build|draft|final`** chains everything with caches and HIT/MISS per step, stops with one line on failure, resumes, writes `build/make-log.md`, ends with `studio review`.
- **`studio review`** writes `renders/review/index.html` (+ `NOTES.md` once). First page for EP02: `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\review\index.html`.
- **Draft is full size** (1920×1080, CRF 24, veryfast); `--quick` keeps the old half size. `align --scenes` now merges. 3-gate workflow is in `WORKFLOW.md`/`README.md` with `TEMPLATE-gate-A/B/C.md`.
- **Nothing changed in the picture or sound:** EP02 final re-render with the new defaults = 12 735 frames, 424.5 s, all 13 chunks cache HIT, 5 stills pixel-identical (mean difference 0.0000).
- **Biggest remaining cost (not fixed, needs your OK): font-load hangs** (see Problems).

## Timings (same machine, 8 cores)
| | Before | After |
|---|---|---|
| Audio master, whole episode (EP01 v9 / EP02) | 880 s / ≈ 25 min (REPORT-027/025) | mix 4 s + loudnorm 36 s = **44 s** (EP02), 39 s (EP01) |
| Stems (vo/bgm/sfx) | 3 more Remotion renders | free, same pass |
| EP02 final re-render, nothing changed | chunks HIT, audio ≈ 25 min | **98 s** total (audio 44 s, QA 44 s) |
| Draft per scene, S05 / S07 (900 f) | half size: 28.6 s / 25.1 s (measured `--quick`) | full size c4: 49.7 s / 53.3 s (+ font hangs, see below) |
| Full-episode draft, 13 scenes (11 MISS) | — | `make --until draft`: **15m10s** (render 14m40s; voice+intake+align HIT 7 s; build 21 s) |
| One scene changed (one word in an S07 label), `make --until draft --scenes S07` | whole draft or manual steps | **5m47s** (typecheck+build 1m01, render 4m11 of which ~2 min font hangs, review 3 s). Only S07 re-rendered. A calmer repeat of the S07 chunk alone: 52 s |
| Concurrency (S05+S07, video seconds, two passes) | 4 | c4: 124 / 103 · c6: 109 / 177 · c8: 120 / 124 → **kept 4** (more tabs = more font hangs, no gain) |
| Video final EP01 v9 (all MISS) | 2107 s | unchanged (final path untouched) |

## Step 3 — audio engine comparison (`docs/reports/pipeline/audio-compare-ep01.md`, `-ep02.md`)
EP02 / EP01, Remotion master (A) vs ffmpeg master (B):
- Integrated LUFS −14.10 / −14.10 (both), true peak −1.60 / −1.80 (both), master gain 8.42 / 8.27 dB (equal). Pre-master LUFS identical.
- VO offsets: +0.15 frames in both engines, every scene (limit ±1).
- BGM-only windows and BGM-under-VO levels, VO–BGM margins: differences ≤ 0.1 dB (limit 0.5).
- Null test: Remotion places each asset on a ~⅓ ms grid (±16 samples jitter, different per VO segment), so a plain subtraction is meaningless; B is aligned per 1 s block. VO stem residual **−67 dB / −66 dB** re signal; the 100 ms envelopes agree: mean ±0.00–0.03 dB, 95th percentile ≤ 0.46 dB (BGM), ≤ 0.12 dB (VO), ≤ 0.12 dB (SFX). BGM waveform residual −27 dB (Remotion rounds bed volume to 1/97 steps; mine is the same curve interpolated per frame). SFX block residual is dominated by overlapping cues with different jitter; cue-by-cue level difference 0.0 dB.
- **Listening: I cannot listen.** Instead A/B clips are ready (3 per episode, Remotion vs ffmpeg): `…\ep02-consistent-hashing\renders\audio-compare\` and `…\ep01-load-balancer\renders\audio-compare\` (`intro-*`, `ducked-*`, `outro-*` `-remotion.wav` / `-ffmpeg.wav`). Please listen to one pair.
- Decision: all checks pass → **ffmpeg is the default**; `--audio-engine remotion` stays as fallback. Honest caveat: it is the same curve, not the same 1/97-stepped bytes, so the master is not bit-identical.

## Decisions
- `make` builds the **whole episode** even with `--scenes` (a slice build rewrites `scenes.json` and shifts every offset = whole cache MISS); `--scenes` goes to voice, align, render.
- Audio cache key gets `engine` + mixer hash only for ffmpeg; first run per episode re-mixes once (expected MISS "loudness").
- Remotion bundle reused while code and `scenes.json` are unchanged (stamp).
- New: `--tag` on render (verification renders), `build/build-warnings.json` (lint + story-check counts), `renders/change-log.json` (cache MISS reasons for "changed since last review").
- Run studio commands with `.venv\Scripts\python` (system Python has no kokoro; `make` stops at voice there).

## Problems / risks
1. **Font hangs.** `Loading font Inter 400` `delayRender` stalls ~28 s per occurrence, 8–18 per two-scene render; quick (half size) had none. They cost 1–2 min per scene and sometimes a +1 frame chunk (the existing check re-renders it). Cause is in `kit/src/theme/fonts.ts` (timeout 30 000 ms). Lowering it to ~8 s would save most of that time but changes every scene's cache key (full re-render of EP01/EP02 if ever redone). **Not done; proposal below.**
2. Draft is slower than the old half-size one; that is the price of judging sharpness without a second render.
3. EP02 intake still flags 5 scenes above 180 wpm (S04, S05, S07, S08, S09): known, the review page shows them.
4. `tools/guide/publish.mjs` had uncommitted changes before this task; left out of the commit.

## Questions
1. OK to lower the font `delayRender` timeout in `fonts.ts` at the start of EP03 (one-time cache invalidation)?
2. Please listen to one A/B pair and say whether the ffmpeg master sounds the same.

## Watch these
`D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\review\index.html` (Watch block: intro, S04 ducked passage, outro; open the clips in `renders\audio-compare\`).

## Commands
`make ep --until draft [--scenes S07]` · `make ep --until final` · `review ep` · `render ep --draft|--quick [--audio-engine remotion] [--concurrency N] [--tag x]` · `tools/studio/audio-compare.py`, `video-compare.py`. Tests: python 17 OK, kit 175 passed (1 skipped), studio `tsc` clean.

## Project files to re-upload
`WORKFLOW.md`, `HANDOVER.md`, `ENGINE-CAPABILITIES.md`, `PROJECT-CONTEXT.md`.

## Cleanup
Deleted (mine): `renders\ep02-consistent-hashing-verify.mp4` (98 MB), the S05+S07 / S07 test clips. Scratch in `explainer-studio\.cache\scratch` (~700 MB of test mixes): proposed, delete when you want. Kept: `renders\audio-compare\` (A/B clips).

## Follow-up (fonts, cleanup)
User answers 2026-12-16: fix the font hangs, keep ffmpeg audio, delete the A/B clips and the scratch folder.

**Root cause found (it was not the font load).** Fonts load in ~80 ms. Remotion clears a `delayRender` timeout in `continueRender()` only while the handle is still in `window.remotion_delayRenderHandles`, and that list is reset after the module-level `delayRender()` in `kit/src/theme/fonts.ts` has run. So the 30 s timer stayed armed after the fonts were ready and fired in any render tab that lived longer than it. Remotion reloads a tab about every 100 frames (66 page loads in one S05 render), so some tabs outlived the timer: random-looking stalls of 28 s with the label "Loading font Inter 400". Half-size chunks were short-lived, which is why `--quick` never showed them. Things I tried first that did **not** help: embedding the fonts as base64 (12 hangs, removed again), a capped `face.load()` wait (still hung), and a shorter timeout alone (24–60 hang lines and failed renders, because the stale timer then fires sooner).
**Fix** (`packages/kit/src/theme/fonts.ts`, +18 lines): after `continueRender` the leftover timer is cleared by hand (`dropLeftoverTimer`); the `delayRender` timeout is now 8 s and only a safety net for a real load failure.

| S05 + S07 draft, `--force`, concurrency 4 | font-hang lines | video s (S05 / S07) |
|---|---|---|
| REPORT-029 (before) | 8 | 49.7 / 53.3 |
| after, run 1 | **0** | 57.0 / 65.5 |
| after, run 2 | **0** | 63.5 / 68.4 |

- **Hangs: 8–18 → 0 in both runs (target met).**
- **Speed: not faster.** The times are 7–15 s slower than the 49.7/53.3 reference, and the audio step was also slower in some runs (44–61 s, same code), so the machine was noisier today. The stalls were being absorbed by the other three tabs; removing them removes the +1-frame chunk retries and the random 2 min outliers, not the steady render cost. I will not claim a speed-up.
- **Pixels:** 3 stills per scene (frames 150, 450, 750) of the new S05/S07 draft chunks vs the previous draft chunks: mean absolute difference 0.0000, max 0 for all six.
- **Cache:** `fonts.ts` is imported by every scene, so the final-mode chunk caches of EP01 (15 scenes) and EP02 (13) are now MISS (expected, accepted; exported mp4s untouched). The next EP03 render starts on the new code.
- Tests: kit 175 passed (1 skipped), `tsc` clean (kit, studio).
- **Audio:** the A/B pair sounds the same (user listened) → ffmpeg stays the default.
- **Cleanup (done):** `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\audio-compare\` (12 MB) and `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\audio-compare\` (12 MB); `explainer-studio\.cache\scratch` (592 MB; listed before deleting); temporary logs, a verbose render log and a baseline copy of two draft chunks in `.cache` (a few MB).
- LESSONS-EP02 and ENGINE-CAPABILITIES updated (see below).
