# REPORT-027 — EP01: "free PDF guide" line + pill in the outro (S15) → v9
Task: docs/tasks/episode-1/TASK-027.md · Date: 2026-12-16 · Status: done

## Summary
- S15 has the new sentence (same wording as EP02) and the pill "Free PDF guide ↓" on "Want to go deeper"; EP01 stays `classic`, voice settings unchanged.
- Full EP01 re-render (all 14 video chunks + audio master missed the cache because kit files changed since v8). S01–S14 look the same as v8.
- v9 exported: 6:19.4, −14.1 LUFS / −1.8 dBTP. Chapter times unchanged.
- `upload.md` updated (v9 names, PDF link, pinned comment, schedule, en-US, "do not upload before the guide is live").

## 1. S15 script, voice, alignment
Script diff: inserted after the first sentence: **"Want to go deeper? Grab the free PDF guide, linked in the description."**
Voice regenerated for S15 only: 18.2 s, **172 wpm**. Speech check said DIFF ("want to" heard as "wanna"); the audio is fine, so I added an `asr:` line to `script\S15-next.md` (check OK). Alignment: 50/52 words matched (the 2 "changed" are "Want to" ↔ "Wanna", an ASR artifact; times exist), confidence 0.95.
Slip: I ran `align --scenes S15` first, which overwrote `build/alignment.json` with S15 only and made the build fail; a full `align` (cached transcripts) restored it with identical results for S01–S14. Note for later: `align --scenes` replaces the whole file.

## 2. Storyboard
Pill added as first action, exactly as EP02 S13; Like/Share/Subscribe, sfx and `tail: 180` kept; nothing at x ≥ 1200. Empty-stage lint for S15: **3.7 s** (limit 4.5). On the classic outro the pill reads well (see still below; label ≈ 48 px tall text, teal-on-glass, clear contrast). `storyboard/APPROVED` stays `all`; the build did not need a change.

## 3. Build, cache, render
Build non-draft: tsc 0 errors, story checks pass; 15 scenes, 11 381 frames, 6:19.4 (was ≈ 6:15). Other lint warnings are the existing empty-stage set (S04, S06, S08, S11, S13) plus the S11 alignment note, nothing new.
`render --explain-cache --dry-run`: **all MISS** (S01–S15 and audio). S01–S14: shared kit files changed since v8 (`Look.tsx`, `look.tsx`, `NetworkGraph`, `queries`, `SeriesStage`, `StepList`, `CompareTable`, `FlipCards`; TASK-024/025). S02/S15 also spec/Outro changes; audio: timeline + VO. Full render done (2107 s; audio master 880 s). Remotion logged font-load `delayRender` timeouts on a few frames; they were retried and succeeded.
v8 vs v9 stills (S03 0:37, S06 1:40, S09 2:45, S12 4:28, S14 5:45): mean pixel difference 0.12–0.38 / 255, 0–39 pixels differ by > 24 levels. I looked at S09 side by side (identical layout/colours) and the numbers say the others match; classic look unchanged.

## 4. Audio QA and chapters
Final −14.1 LUFS / −1.8 dBTP; VO −13.9 LUFS; BGM-only −29.3…−29.9; BGM under VO −43.3; margins 28.4–36.0 dB (S01 36.0); no-VO momentary max −22.5 @ 76.4 s; VO offsets +0.14…+0.16 f.
Chapters (v9) = v8: 0:00 Intro · 0:24 The problem · 0:50 The fix · 1:18 Algorithms · 2:58 Health checks · 3:34 L4 vs L7 · 4:14 Redundancy · 4:41 Interview corner. Only the outro changed. Old issue from REPORT-018 fixed: `youtube\chapters.txt` was stale (0:23/1:17/3:33/4:13); replaced with the `final\chapters.txt` copy, equal to the description's list.

## Deliverables
`renders\final\ep01-load-balancer-v9.mp4`, `manifest-…-v9.json`, `thumbnail-…-v9-1/2/3`, `youtube\captions-v9.en.srt` (110 cues), `youtube\chapters.txt`, `youtube\upload.md`; `script\S15-next.md`, `storyboard\S15-next.md` (episodes folder); `docs/README.md`, this report.

## Decisions made (and why)
- `asr:` for "wanna" rather than changing the wording (same wording as EP02).
- Pill on "Want to go deeper" (like EP02): the empty-stage gap stays 3.7 s.
- End-screen window set to 6:00–6:19 (outro is 24.8 s; all pills landed by ≈ 6:11).

## Problems / risks found
- The guide page `https://uncodedev-org.github.io/ep01/` does not exist yet: do not upload before it works (stated in `upload.md`).
- `docs/tasks/episode-1/TASK-028.md` appeared untracked in the repo during this task; I did not touch it or commit it.

## Questions for the creative director
1. Is the pill timing OK (appears ≈ 6:00.5, leaves before "give it a like")?
2. Keep v8 until EP01 is uploaded, then delete it (I will do it on request)?

## Effort log
Script/voice/storyboard ≈ 15 min; full render + export ≈ 40 min (mostly waiting; the audio master dominates). All reusable.

## For you to verify
1. v9: `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\final\ep01-load-balancer-v9.mp4` — outro from 5:54; pill "Free PDF guide ↓" at ≈ 6:00.5 (on "Want to go deeper"), gone at "give it a like"; nothing at x ≥ 1200.
2. Comparison stills (v8-/v9- S03, S06, S09, S12, S14, plus v9-S15a/b/c outro): `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\review-task027\`
3. `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\final\youtube\upload.md`

## Cleanup
Deleted after v9 existed (sizes first): `ep01-load-balancer-v6.mp4` 155.9 MB, `…-v7.mp4` 155.3 MB, their manifests (7 KB each), 6 thumbnails (≈ 3.3 MB total), `captions-v6/v7.en.srt` (8.7 KB each). Kept: v8 (until upload), `renders\review-task027\` (small stills).

## Next
Gate: you watch the v9 outro. Then in Claude chat: write the EP01 guide, then `publish-guide ep01-load-balancer`.
