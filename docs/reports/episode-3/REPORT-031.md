# REPORT-031 — EP03 Gate B (draft) + outro Subscribe fix
Task: docs/tasks/episode-3/TASK-031.md (Part 1–2) · Date: 2026-12-17 · Status: done, **Gate B: stop** (Part 3 waits for `storyboard/APPROVED`). Not committed yet (Part 3 commits).

## Summary
- **Part 1 (urgent): fixed.** Cause: the outro pill rows live inside the 1060 px card but were sized 1920 / 1200 px since TASK-025, so the third pill (Subscribe) fell outside the card and was clipped (EP01 v9/v10, EP02 v1/v2). Now `OUTRO_PILL_ROW_W = card width`. Tests added (layout fits, after `until` exactly Like · Share · Subscribe). New check `tools/studio/outro-check.mjs`, run inside `export` (hard fail if < 3 pill labels or one touches the card edge; frame saved to `renders\review\`).
- **Re-exports (outro scene only re-rendered, audio unchanged: compressed audio md5 identical to the previous version, SRT identical):** `ep01-load-balancer-v11.mp4` and `ep02-consistent-hashing-v3.mp4`. Last frames with three pills: `ep01-…\renders\review\ep01-load-balancer-v11-lastframe.png`, `ep02-…\renders\review\ep02-consistent-hashing-v3-lastframe.png`. Both `youtube\upload.md` updated (file and SRT names). The old v10 frame showing the bug is saved as `v10-lastframe.png`. S02 re-rendered too (same code file; picture unchanged). I used `STUDIO_AUDIO_ENGINE=remotion` so the audio stays bit-identical (the ffmpeg mixer would change samples).
- **Part 2: EP03 full draft** `renders\ep03-caching-draft.mp4`, **8:12.6**, 1920×1080, −14.1 LUFS, look `vivid`, all 13 scenes, `captions: off`. Review page: `renders\review\index.html`. Last frame: 3 pills (check passed).
- **`vivid` look** (EP01 classic / EP02 crisp unchanged): clean navy→indigo gradient, one sharp violet corner glow, no haze, no grain, vignette 0.16; App violet / Cache teal / Database sky, gradient-filled boxes + 3.5 px border + glow; icons (3 shoppers, bolt, cylinder); values yellow; hit = teal flash + sparks, glowing tokens with a trail, new card pops; boxes ≈ 20 % bigger and centred; chapter hues 01–08 brightened, all neighbours differ, "NN / TITLE" in the chapter hue; applied to CacheFlow, CompareTable, FlipCards, StepList, Outro pills, intro orbs, chapter label. Side-by-side (crisp left, vivid right, S01/S06/S09/S11): `renders\review\look-compare.png`. One iteration (S11 card overflow fixed, stage brightened).
- **Script:** 1,138 → **1,299 spoken words** (below the 1,350–1,400 I first reached: I cut ≈ 55 words after the first build came to 8:36, over the 8:15 limit). S03 episode-three welcome + PDF sentence ("EP 03" badge and "Free PDF guide ↓" pill on them), S05 +cold-cache sentences, S07 +lazy/eager, S08 +why memory is small / not a failure, S10 +shoe-page example, S11 ≈ 146, S12 +picture line. S02 intro shows "Episode 03". `guide_title` = "The Speed Trick Every Big App Uses (and Its Catch)".
- **Kit additions (all tested; kit tests 203 passed, tsc clean):** `look: vivid`; CacheFlow `direct` reads, `cache_at`, `load` bar, `pills`; CompareTable `then` + `swap_at` (two tables in one scene, S10); `SceneHue` context.

## Decisions
- S01 is a CacheFlow scene (direct reads → load bar → cache slides in → stale `OLD`), not a NetworkGraph.
- S10 = one CompareTable with a second table at "Now compare our two patterns".
- Lone letter A in S11: `say:` with "eigh, bee, see, bee, dee" (tested with Whisper: heard A, B, C, B, D; "ay" was read "eye").
- Lexicon (`ep03-caching\lexicon.yaml`): UncodeDev → "Un-code Dev", Redis, Memcached. S12 "C D Ns" rewritten "on a C D N" (the plural was misread).
- `asr:` lines added to S01, S03, S07, S10, S11, S12 (Whisper hears "$40", "tie" for toy, "cash", "right").

## Problems
- **I cannot listen.** Please listen to: "toy numbers" (Whisper hears "tie"), "cache", "shoe", "Un-code Dev", the letters in S11 Q3, Redis / Memcached.
- Empty-stage lint: 35 warnings remain (from ≈ 45); worst: S10 last 10 s (footer only), S11 Q3 intro 8 s, S08 start. Accepted for the draft.
- Fresh-eyes (`renders\review\fresh-eyes.md`, one round, frames only): topic and all patterns understood; named: counter label crowds its counter, dimmed non-focus cards/rows look dull with empty lower halves (S10/S11), eviction between samples. Not fixed; your call.
- Pace: the review page flags S04, S05, S06, S12 over 180 wpm (speech time, speed 1.0 as in EP02).
- `tools/guide/publish.mjs` still carries an old uncommitted change (not mine).

## Questions
1. Is `vivid` colourful enough, or push further (brighter stage, bigger glow)?
2. Dimmed cards/rows in S10/S11: keep, or raise brightness?
3. Length 8:12 OK?

## Watch these
`D:\my-works\video-lab\explainer-episodes\ep03-caching\renders\review\index.html` · `watch.md` (timestamps) · notes in `renders\review\NOTES.md` · approve with `storyboard\APPROVED`.

## Cleanup (nothing deleted; say the word)
- EP01 `renders\final`: v8 148 MB, v9 153 MB, v10 143 MB (+ their SRT/thumbnails/manifests); keep v11.
- EP02 `renders\final`: v1 94 MB, v2 84 MB; keep v3.
- EP03 `renders`: `audio-draft` 361 MB, duplicate preview mp4 6.5 MB, `qa-draft` 16 MB, fresh-eyes frame sets.

## Project files to re-upload
`ENGINE-CAPABILITIES.md` and `README.md` (updated at Gate C with LESSONS-EP03).
