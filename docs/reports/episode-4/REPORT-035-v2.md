# REPORT-035-v2 — EP04 Database Replication: final v2, S03 only
Task: docs/tasks/episode-4/TASK-035.md, section "Gate C follow-up: final v2, S03 only" · Date: 2026-12-23 · Status: **done**, except the thumbnails (no pictures yet)

> **Before upload: push `uncodedev-guides`.** https://uncodedev-org.github.io/ep04/ still gives **HTTP 404**. The page and the PDF are ready in `D:\my-works\video-lab\uncodedev-guides`, but not committed or pushed there.

## Summary
- **Final v2:** `renders\final\ep04-database-replication-v2.mp4`, **9:30** (569.9 s, 17,096 f), 1080p30, 85 MB. That is 4.1 s shorter than v1, all of it in S03. v1 is kept.
- **S03 (now 0:33–1:14):** narration copied verbatim from the updated script, one new voice take (37 s, 162 wpm). No PDF pill and no pop. The badge and the notebook carry the welcome. App servers has no note, Cache says "fast store". The other 13 takes are byte-identical to the approved ones.
- **Episode references:** none left in the narration or on screen. The PDF is named only in the outro (S15, unchanged).
- **v2 against v1:** 56 frames from the 14 other scenes compared. 48 are pixel-identical. The 8 from S04 and S12 differ only by compression (49–63 dB PSNR); these scenes were rendered again because they use the changed component.
- **Audio:** −14.1 LUFS, true peak **−1.4 dBTP** (target −1.5; v1 had the same).
- **Outro check passed:** Like · Share · Subscribe complete. End screen **9:09.9 to 9:29.9**. The outro picture is identical to v1, so the right side is free there too.
- **Chapters:** 10, from 0:00, shortest 25 s. Captions: `captions-v2.en.srt`, 173 cues.
- Kit tests: 293 passed, 1 skipped. Typecheck clean.

## Decisions
- `asr:` for S03 added again: Whisper merges "UncodeDev's system" into "Uncode Dev System", as in the approved take. The rest of the text matches.
- `upload.md` has the v2 names, length, chapters and end-screen window. Title, description text, pinned comment and schedule (Sun Dec 27 2026, 8:30 PM Sri Lanka time) are unchanged; only the chapter times inside the description moved.
- v1 texts are kept as `upload-v1.md`, `chapters-v1.txt` and `watch-v1.md`.

## Problems
- **No thumbnails:** the episode's `youtube\` folder is empty. `thumbnails.json` and the steps in `upload.md` are ready.
- I cannot listen to the audio. Please listen to S03 once.

## Questions
1. Commit the small kit change (`NotebookStory.tsx`), the README row and this report locally?

## For you to verify
- Video: `D:\my-works\video-lab\explainer-episodes\ep04-database-replication\renders\final\ep04-database-replication-v2.mp4`
- Upload steps: `D:\my-works\video-lab\explainer-episodes\ep04-database-replication\renders\final\youtube\upload.md`

## Watch these
**0:33–1:14** is the only changed part. 0:35 badge · 0:59 "As they grow", App servers · 1:02 "fast store" · 1:07 the database, then the ring · 1:14 cut to "Copy every line".
Review page: `D:\my-works\video-lab\explainer-episodes\ep04-database-replication\renders\review\index.html`

## Cleanup (sizes, nothing deleted)
| Path | Size | Note |
|---|---|---|
| `ep04-database-replication\renders\final\ep04-database-replication-v1.mp4` | 86 MB | replaced by v2, kept as asked |
| `ep04-database-replication\renders\audio-draft` | 429 MB | draft, can go |
| `ep04-database-replication\renders\audio` · `scenes` | 418 · 69 MB | final cache, keep |
| `C:\Users\Dell\AppData\Local\Temp\claude\s\551654832172\scratchpad` | 1.9 GB | EP04 and EP05 stills and test bundles, can go |

Nothing was committed, pushed or uploaded.
