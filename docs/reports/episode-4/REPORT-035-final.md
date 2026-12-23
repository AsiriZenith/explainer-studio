# REPORT-035-final — EP04 Database Replication: Gate C (final)
Task: docs/tasks/episode-4/TASK-035.md, section "Gate B passed: run Gate C now" · Date: 2026-12-23 · Status: **done**, except the thumbnails (no pictures yet)

> **Before upload: push `uncodedev-guides`.** https://uncodedev-org.github.io/ep04/ gives **HTTP 404**. The page and the approved PDF are ready in `D:\my-works\video-lab\uncodedev-guides`, but not committed or pushed. The video and the description both point to this link.

## Summary
- **Final:** `renders\final\ep04-database-replication-v1.mp4`, **9:34** (573.9 s, 17,218 f), 1080p30, 86 MB.
- **Outro shortened:** S15 `tail` 570 → 240. The scene is 30.1 s, and the voice ends 8 s before the end. The music fades to silence over the last 3 s.
- **Outro check passed:** Like · Share · Subscribe complete.
- **Final against draft:** 35 frames compared, from every scene. Same picture (42–55 dB PSNR, compression difference only).
- **Audio:** −14.1 LUFS. True peak **−1.4 dBTP** in the exported file, −1.3 in the master (target −1.5). The approved mix settings were kept.
- **End screen:** 9:13.9 to 9:33.9. The right side is free on stills taken every 2 s through all 20 seconds.
- **Chapters:** 10, starting at 0:00, shortest 26 s. Hook, Quick check and Recap added by hand.
- Kit tests: 276 passed, 1 skipped. Captions: `captions-v1.en.srt`, 174 cues.

## Decisions
- `storyboard\APPROVED` written (`all` + your approval line).
- The four sources are in the description. The Amazon link is the standard address of the same page.
- `thumbnails.json` is ready with your overlay settings, so only the pictures are missing.
- The draft watch list is kept as `watch-draft.md`.

## Problems
- **No thumbnails:** the episode's `youtube\` folder is empty. Steps are in `upload.md`. The sizes (150) are untested until the pictures exist.
- **The MySQL source link answers 403 to my check**, probably because the site blocks scripts. Please open it once in a browser. The other three open.
- I cannot listen to the audio. The listening spots are in the watch list.

## Questions
1. Commit the TASK-035 engine changes locally now? They are not in git yet.

## For you to verify
- Video: `D:\my-works\video-lab\explainer-episodes\ep04-database-replication\renders\final\ep04-database-replication-v1.mp4`
- Upload steps: `D:\my-works\video-lab\explainer-episodes\ep04-database-replication\renders\final\youtube\upload.md`
- Last frame: `D:\my-works\video-lab\explainer-episodes\ep04-database-replication\renders\review\ep04-database-replication-v1-lastframe.png`

## Watch these
Open `D:\my-works\video-lab\explainer-episodes\ep04-database-replication\renders\review\index.html` (Gate C). Only the outro changed: 09:04 to the end.

## Cleanup (sizes, nothing deleted)
| Path | Size | Note |
|---|---|---|
| `ep04-database-replication\renders\audio-draft` | 429 MB | draft, can go |
| `ep04-database-replication\renders\scenes-draft` · `qa-draft` · draft mp4 | 27 · 18 · 41 MB | draft, can go |
| `ep04-database-replication\renders\review\fresh-eyes-frames` | 13 MB | can go |
| `ep04-database-replication\renders\audio` · `scenes` · `qa`, `build` | 421 · 69 · 20 · 479 MB | final cache, keep |
| `explainer-studio\.cache\v1check` · `bundle-e3` · `s1`–`s5` | 1.3 GB · 223 MB · 183 MB | old test files, can go |
| `C:\Users\Dell\AppData\Local\Temp\claude\s\194736100877\scratchpad` | 1.9 GB | Gate B stills and test bundles, can go |

Nothing was committed, pushed or uploaded.

## Project files to re-upload
`LESSONS-EP04.md` (new), `ENGINE-CAPABILITIES.md`.
