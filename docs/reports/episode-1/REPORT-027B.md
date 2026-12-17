# REPORT-027B — EP01: burned-in captions removed → v10
Task: docs/tasks/episode-1/TASK-027B.md · Date: 2026-12-17 · Status: done

## Summary
- v10 = v9 without the on-screen captions. Same script, voice, timing, visuals, look (`classic`), duration (6:19.4, 11 381 frames) and chapters.
- **Audio is bit-identical to v9** (compressed audio stream md5 `0afb76300b45bdc1721ece1ebe3036e1` in both; decoded samples differ by 0.0).
- `captions-v10.en.srt` is identical to `captions-v9.en.srt` (110 cues); `chapters.txt` identical to v9.
- One engine change was needed (see Decisions): `export` built the SRT only from scenes with `captions: on`.

## 1. Files changed
- Storyboard (episodes folder): `captions: on` → `captions: off` in S01, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12, S13, S14, S15 (S02 has no narration and no `captions:` line). `karaoke:` lists untouched (the build accepts them). `storyboard/APPROVED` unchanged (`all`).
- Diff of `S09-ip-hash.md` (same one-line change in all 14): `-captions: on` / `+captions: off`
- `tools/studio/export.mjs`: the SRT loop no longer skips scenes with `captions: off` (`if (!s.words.length) continue;`).
- `docs/README.md` (task row, "Series defaults" section), `docs/claude-project/LESSONS-EP01.md`, this report.
- `renders\final\youtube\upload.md`: v10 names, no "burned-in captions" sentence, thumbnail 4 recommended, one-line credits + "Credits archive", playlist, "Re-upload (v9 → v10)".
- Kit default (`captions: OnOff.default('on')`) not touched. No other place draws the narration: only `HoldAwareCaptions` in `SceneRenderer` (gated by `s.captions`). Titles, pills, pause cue, question cards and the outro card are untouched.

## 2. Build, cache
- `build` (non-draft): tsc 0 errors, story checks pass. Warnings are the existing set (S04, S06, S08, S11, S13, S15 empty stage; S11 alignment note); no check changed result.
- `render --explain-cache --dry-run`: all 15 scenes MISS (spec changed; also `packages/kit/src/theme/fonts.ts` changed in the TASK-029 follow-up, which is why S02 missed too) and **audio MISS (loudness key)**, not HIT as expected.
- Audio problem found and fixed: v9 was mixed by the old Remotion audio render; the new default is the ffmpeg mixer (TASK-029), same loudness (−14.1 LUFS) but **not** the same samples (rms diff 0.094 vs rms 0.127). To keep "nothing else changes" I rendered/exported with `STUDIO_AUDIO_ENGINE=remotion` (≈ 14 min extra), after deleting the first v10 export. Result: identical audio. Note: `export` runs its own render with the default engine, so exporting an old episode with the old mixer needs that env var.

## 3. Proof
- Duration 379.367 s, 11 381 video frames, 17 784 audio packets in both v9 and v10. Loudness −14.1 LUFS both.
- Stills v9 vs v10 at 0:37, 1:40, 2:45, 4:28, 5:45, 6:11 (`renders\review-task027b\`, taken from the first v10 cut with the same picture): outside y 880–1040 mean difference 0.13–0.70 / 255 (encoder noise; ≤ 1 107 pixels differ by > 24, at the 6:11 pill that is mid-animation); the caption band is now empty.
- SRT diff v9 vs v10: none. chapters diff: none.

## For you to verify
1. v10: `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\final\ep01-load-balancer-v10.mp4` (start, S09 ≈ 2:45, outro 5:54+)
2. Still pairs: `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\review-task027b\` (v9-tNN.png / v10-tNN.png)
3. `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\final\youtube\upload.md`

## Cleanup (nothing deleted)
v8 `ep01-load-balancer-v8.mp4` 155.2 MB · v9 `…-v9.mp4` 159.5 MB (+ their manifests, thumbnails, `captions-v8/v9.en.srt`) · v10 148.9 MB. You delete v8/v9 after the YouTube re-upload.

## Questions
1. EP02 v1 still has burned-in captions: keep them or re-render without (series default is now off)?
2. `tools/guide/publish.mjs` (modified) and `docs/tasks/episode-3/` were already uncommitted; I left them out of the commit.
