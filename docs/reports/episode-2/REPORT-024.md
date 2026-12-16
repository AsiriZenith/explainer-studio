# REPORT-024 — EP02: "crisp" look, legibility pass, review fixes, pacing → draft v2 at full size
Task: docs/tasks/episode-2/TASK-024.md · Date: 2026-12-16 · Status: done (awaiting your review; `storyboard/APPROVED` not written)

## Summary
- New `episode.yaml look: crisp | classic` (default classic). EP02 is `crisp`. Full-size **draft v2**: `renders\ep02-consistent-hashing-draft-v2.mp4`, 1920×1080, **6:59** (was 6:44), −14.1 LUFS / −1.6 dBTP.
- Legibility pass, neutral miss / LEFT markers, S09 vnode labels, real sentence pauses, S10 label fix, look-here beats for the long gaps.
- `tsc` 0 errors; kit tests 170 → **174** (+4 `look.test.ts`).

## 1. Look
A/B stills (classic left, crisp right, 3840×1080) in `renders\qa-look\ab-S03|S06|S09|S10|S11|S12.png` (+ single stills `classic-*`, `crisp-*`, `s09-vnode-names-crisp.png`, `s10-table-last-row-crisp.png`).

| Setting | classic | crisp |
|---|---|---|
| key-light intensity / ellipse | 0.55 / 100 % | 0.38 / 72 % |
| grain | 0.07 | 0.03 |
| vignette | 0.5 | 0.35 |
| chapter wash on bg stops | 0.30 | 0.12 |
| non-focus table row | 0.45 | 0.65 |
| waiting FlipCard | 0.5 | 0.7 |
| row labels | grey mono 36 | white sans 36 semi-bold |
| key dots / rim points | translucent pattern r 14 / 19 | solid tone per server, r 21 / 24 |
| pie base fill | hue at 0.62 alpha | hue solid; pattern ground 0.12 → 0.3, marks → 1.0 |
| Ch.05 hue | `#cfae4a` | **`#e2c43c`** (same yellow-gold family, no orange) |

Coral / teal / blue / brand-violet meanings unchanged. **EP01 cache proof: not "all HIT".** The baseline was already 9 MISS (earlier NetworkGraph changes); now every scene is MISS because the *content hashes of shared files* changed (`Look.tsx`, `SeriesStage.tsx`, new `look.tsx`, `SceneRenderer.tsx`). The spec, hue and look parts are unchanged for EP01 (`look` is written to `scenes.json` / cache keys only when `crisp`), all new behaviour is behind `useCrisp()`, and a test pins the classic values. I did not re-render EP01 to compare pixels; if you want that proof, it costs one EP01 render.

## 2. Sharpness / bitrate
Draft v2 is full size. Final CRF 18 kept: file 93 MB, 1.77 Mb/s average. Checked a contrast-boosted frame in ch.04 and in the recap: no banding with grain at 0.03, so no dither added.

## 3. Legibility (crisp; classic unchanged)
Key dots 14 → 21 px r (stroke 5); rim points 19/12 → 24/16; wedge percentages ≥ 36 px (was 32); names move outside the slice when < 34 px (was 30); bar labels / percentages ×1.12 (≈ 43 / 45 px, mono bold); table cells 42 px, row labels 36 px sans bright, label column 270 px; S10 label now "Moved when N changes" (2 lines; no label wraps beyond 2); FlipCards answer lines 40 → 44 px, cards 520 → 560 px. Checked at 640×360 by the reviewer: still small = cart/✗ chips (50 px mono, but crowded), mono pills in S03, chapter header (40 px, unchanged).

## 4. Neutral markers (S01, S03) and S09 labels
- Missed / lost cart chips: grey outline + white ✗ (no coral). Server that left the pool: neutral **LEFT** pill, card fades (no coral outline, no DOWN). Coral only for real failure. See `ab-S03.png`.
- S09: `point_names` (new `HashZones` prop): "Server 1.1 … 1.4" on Server 1's points from "with a counter" for 3 s, then shapes only (`s09-vnode-names-crisp.png`).

## 5. Pacing
**Deviation:** `sentence_pause` 0.25 → 0.4 changed nothing (+0.9 s in total): kokoro-onnx inserts it only at phoneme-batch joins, and Kokoro already leaves ≈ 0.4 s after a full stop. I added `pause_per_sentence: true` (each sentence synthesized alone, joined with real silence; one/two-word sentences stay attached to the next) and set `sentence_pause: 0.55` → narration **353.7 → 368.1 s (+14.4 s)**, total runtime **+15 s**. Speed stays 1.0. Cache keys of episodes without the key are unchanged (EP01).
wpm: S01 167 · S03 177 · S04 182 · S05 189 · S06 174 · S07 196 · S08 188 · S09 196 · S10 169 · S11 174 · S12 171 · S13 189. Fix-ups: `asr:` for S11 ("mod N", "pints") and S12 (tail removed); episode `lexicon.yaml` `toy → "toy,"` (Whisper heard "tie" in S06). **Please listen**: S06 "In this toy ring" (2:40) and S11 "More points means more weight" (5:25): the check passes only because I told it what Whisper hears; I cannot listen.

## 6. Story checks, lints, review
- Story checks all pass. Empty stage: none > 4.5 s except **S13 4.8 s** (outro card before "like", same as EP01). Added: StepList `pulses` (new prop; recap row flashes on three words), one S10 underline. Remaining 3.0–4.5 s findings listed in the build output.
- Independent review (fresh subagent, 60 frames, 640×360 copies): look = crisp, no haze, no banding. Open findings (not fixed, no re-render):
  1. (high?) Reviewer reads the S01/S03 LEFT/grey chips as errors; narration says nothing failed. Neutral now, but the S03 edge to the left server stays solid. 
  2. (high) S09 closing bars 26/27/47 % right after "more even" (honest weighted result; unchanged since REPORT-023).
  3. "moved 3 / 4" counter sits faintly behind the S03 badge pills (pre-existing, visible in classic too, S03 ≈ 0:44–1:10).
  4. S10 "only one arc" vs vnodes (many small arcs); blank Complexity cell for a while; ch.05 glow still olive to the reviewer.
  5. S11 last answer line may touch the card bottom (A2/A3, 5:35–6:05) — check by eye. S04/S09 label touching hatching; ch.03 pie dull; S04 empty-ish ring.

## 7. For you to verify
- `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\qa-look\ab-S03.png … ab-S12.png` (A/B), `s09-vnode-names-crisp.png`
- Draft v2: `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\ep02-consistent-hashing-draft-v2.mp4` — 0:20–1:10 (S01/S03 neutral chips, LEFT), ≈ 3:55 (S09 vnode names), 4:35–5:00 (S10 table), 5:10–6:05 (S11 cards), 2:40 and 5:25 (voice words), pauses overall.
- QA stills `renders\qa\`.

## 8. Cleanup
Deleted: `renders\ep02-consistent-hashing-draft.mp4` (16 MB, half-size v1), `renders\dev\compare-A-B.png` (0.9 MB), `renders\dev\task022\` (17 MB), `renders\dev\old-scripts-task023\` (47 KB), my review frames. Kept (not asked): `scenes-draft` 5.8 MB, `audio-draft` 75 MB, `qa-draft` 8.7 MB (v1 leftovers: say if I may delete), `renders\dev\old-asr-task024\` (20 KB, old `asr:` lines).
Project files to re-upload: `ENGINE-CAPABILITIES.md`, `LESSONS-EP01.md`, `VOICE.md`.

## 9. Questions
1. Accept `pause_per_sentence` at 0.55 (needs your ear on the two words above)?
2. S09 closing bars: keep 26/27/47 or drop the last bar set?
3. Should crisp become the default look for future episodes (EP01 stays classic)?
