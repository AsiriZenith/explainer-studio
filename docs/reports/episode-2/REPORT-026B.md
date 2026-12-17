# REPORT-026B — EP02: burned-in captions removed → v2
Task: docs/tasks/episode-2/TASK-026B.md · Date: 2026-12-17 · Status: done

## Summary
v2 = v1 without on-screen captions. Same script, voice, timing, visuals, duration (7:04.5, 12 735 frames), chapters. Audio is bit-identical to v1.

## 1. Files changed
- Episodes folder `storyboard/`: `captions: on` → `captions: off` in S01, S03–S13 (12 files; S02 has none). `karaoke:` and `APPROVED` untouched. Diff (same in all 12): `-captions: on` / `+captions: off`.
- `renders\final\youtube\upload.md` (see §4), `docs/README.md`, `docs/claude-project/LESSONS-EP02.md`, this report. No engine code changed.

## 2. Build, cache, mixer
- `build` (non-draft): tsc 0 errors, story checks pass, same warning set as before (label S01 ×2, empty-stage ≈ 25); no check changed result.
- `render --explain-cache --dry-run`: all 13 scenes MISS (spec; S02 also fonts.ts code change) and audio MISS (loudness key).
- Mixer: v1 was made by TASK-026, before TASK-029 introduced the ffmpeg mixer, so it used the Remotion audio render. v2 was exported with `STUDIO_AUDIO_ENGINE=remotion` (also for `export`'s own render). Total ≈ 30 min.

## 3. Proof
- Audio stream md5 (`-map 0:a -c copy`) v1 = v2 = `6112f931f500f80cf135148f872daaa9`; 19 900 audio packets both.
- Duration 424.5 s, 12 735 video frames both; loudness v2 −14.1 LUFS.
- SRT: `captions-v2.en.srt` identical to `captions-v1.en.srt` (`cmp`, 128 cues). `chapters.txt`: the export overwrites the one file; it matches the list in v1's upload.md (0:00, 0:34, 1:16, 2:18, 3:24, 4:25, 5:06; Recap 6:08 is hand-added), so no change.
- Still pairs at 20, 80, 150, 230, 320, 400 s (`renders\review-task026b\`): outside y 880–1040, ≤ 48 px differ by > 24 (encoder noise); the caption band in v2 is flat (std 2–3, empty); at 400 s (outro) the frames are identical.

## 4. upload.md
v2 file names; "burned-in captions" sentence removed (now says CC is the only captions); schedule Wed 23 Dec 2026 10:00 AM ET = 8:30 PM SL, upload by Mon 21 Dec; description credits = one line, full list under "Credits archive (not in description)"; playlist System Design Explained; AI use No; end screen last 20 s (6:45–7:04), video "Best for viewer" upper right + Subscribe below, right side only. Checked on outro frames at 6:48 and 6:58: card and pills end at x ≈ 1155, nothing in x 1200–1860. Thumbnail stays `thumbnail-1.png`.

## For you to verify
1. `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\final\ep02-consistent-hashing-v2.mp4`
2. `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\review-task026b\` (v1-tNN.png / v2-tNN.png)
3. `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\final\youtube\upload.md`

## Cleanup (nothing deleted)
v1 `ep02-consistent-hashing-v1.mp4` 97.9 MB (+ manifest, 3 thumbnails, `captions-v1.en.srt`) · v2 87.9 MB. Delete v1 yourself if you want.

## Questions
None. Note: the unrelated uncommitted `tools/guide/publish.mjs` and `docs/tasks/episode-3/` stay out of the commit.
