# REPORT-030 — EP03 Caching Strategies, Gate A (scripts + CacheFlow preview)
Task: docs/tasks/episode-3/TASK-030.md · Date: 2026-12-17 · Status: done (local commit, no push). **Gate A: stop.**

## Summary
- EP03 scaffolded (`ep03-caching`, `look: crisp`), BRIEF, `episode.yaml` (8 chapters incl. Recap, `guide_title` placeholder), 13 scripts. Total **1,138 words**.
- New kit piece **`CacheFlow`**: pure simulation (`cache/simulate.ts`, 13 tests), model, view, strict schema, `expect:` checks (`hits`, `served`, `evicted`, `cache_has`, `stale`), `timeline()` hook for the lint. Kit tests 195 passed (1 skipped), `tsc` clean, python tests 17 OK.
- Voiced **full-size** preview of S04, S06, S09 (1920×1080, `captions: off`, 3402 f = 1:53, −14.1 LUFS): `D:\my-works\video-lab\explainer-episodes\ep03-caching\renders\preview\ep03-cacheflow-preview.mp4`. All story checks pass (S04 3, S06 4, S09 4).
- Fresh-eyes: two rounds (one fix round). After the fixes the viewer explained hit/miss, the stale price, both fixes and the evicted item (`renders\review\fresh-eyes.md`).

## Words per scene (plan → actual) and time
S01 72 (75) · S02 silent · S03 85 (100) · S04 90→97 after one added sentence (100) · S05 105 (120) · S06 107 (120) · S07 95 (110) · S08 79 (90) · S09 114 (120) · S10 121 (120) · S11 143 (170, −16 %) · S12 75 (70) · S13 54 (50).
Measured Kokoro speed in the preview: ≈ 0.33 s/word incl. pauses → narration ≈ 6.3 min + intro 6 s + 3 holds 9 s ≈ **6:45–7:00, below the 8 min target.** Gate B can add words (S03, S08, S11 are the shortest) if you want 8 min. S04 (183 wpm) and S06 (185 wpm) are above 180 at speed 1.0: the review page flags them (same as EP02).

## Decisions / differences from the plan
- **S04:** added "The shopper gets an answer either way." and "The cache doesn't have it, so that's another miss." (the second miss takes 3.7 s on screen; the build rejects events closer than the previous animation).
- **S06:** last sentence now "Deleting is simpler and safer than updating the entry." Fix 2 is shown as a **replay** (`reset` event: database and cache back to $40) so the delete can be shown from the stale state.
- **S09:** the three reads "shoe, hat, bag" are narrated as the **starting cache** ("they were read in this order…") via `cache_init`, not as three slow misses (a miss takes 110 f; the sentence lasts 2.5 s). Trace unchanged: hat is evicted.
- S11 uses "A, B, C, B, D" as planned; **risk:** Kokoro may read a lone "A" as the article. Not voiced yet; listen in Gate B and use `say:` if needed.
- Extras beyond the plan in `CacheFlow`: `reset` event (replay), `notes` (one caption chip per sentence), `cache_init[].at`, `full_at`, `lru_pointer`. Leaving cards stay 44 f (was 20) after the fix round.
- Speech check flagged "cache → cash", "shoe → shue", numerals: correct speech, so `asr:` lines were added to S04, S06, S09. **I cannot listen**: please listen once to "shoe" and "cache" in the preview.
- Lexicon candidates for Gate B: Redis, Memcached ("red-iss", "mem-cashed"), "C D N", "L R U", "T T L" (as written), lone "A" in S11.
- **Pipeline (needed for a partial gate), `tools/studio.py`:** `make --scenes …` now passes `--allow-missing-audio` to intake/align and builds only those scenes (`build --scenes`); a full `make` is unchanged. `tools/templates/episode.yaml` and `TEMPLATE-gate-A.md` now say every scene spec sets `captions: off` (it is a per-scene key; the kit default is still on).

## Problems
- The review page header says "Gate B — draft" (it decides from the render mode). Cosmetic.
- Empty-stage lint: 10 warnings in the three preview scenes (S04 3, S06 1–2, S09 4: stretches of 3–7 s where only captions-chips or nothing changes). Accepted for the preview; Gate B should add beats (focus, steps) where the voice runs on.
- Remaining fresh-eyes confusions (not fixed, one round): counter label crowds the counter; mid-animation overlaps when frames fall inside a card move; the stale answer is only a small grey `OLD` tag on the returning token; the eviction itself falls between two 3 s samples; chapter numbers jump 01 → 03 → 05 because the preview has three scenes.
- `tools/guide/publish.mjs` still has an uncommitted change from before; left out of the commit.

## Questions
1. **Title** (`guide_title` = YouTube title): (a) "The Speed Trick Every Big App Uses (and Its Catch)" (Claude chat's pick), (b) "Why Fast Apps Sometimes Show You Old Data", (c) "Your Database Is Too Slow. Here's the Fix."
2. Length: the script runs ≈ 6:50, target 8:00. Add words in Gate B, or accept ≈ 7 min?
3. BGM: keep EP02's bed (`calm-lofi-ambient`)?
4. Is the CacheFlow look OK (boxes, grey `OLD`/`MISS`, caption chips below), or do you want the simpler variant as in EP02 TASK-021?

## Watch these
`D:\my-works\video-lab\explainer-episodes\ep03-caching\renders\review\index.html` · timestamps in `renders\review\watch.md` · your notes go in `renders\review\NOTES.md` · scripts `…\ep03-caching\script\` · `…\ep03-caching\episode.yaml`.

## Cleanup
Episode folder `renders\` ≈ 100 MB: `audio-draft` 84 MB (stems), `preview` 6.5 MB, duplicate `ep03-caching-S04+S06+S09-draft.mp4` 6.5 MB, `scenes-draft` 3.9 MB, `review` 3.2 MB (incl. two frame sets for the fresh-eyes check), `qa-draft` 2.7 MB. Nothing deleted yet (needed by the review page); say the word and I remove the duplicate mp4 and the frame sets. Scratch frames in the session scratchpad only.

## Project files to re-upload
`ENGINE-CAPABILITIES.md` (CacheFlow row), `README.md`.
