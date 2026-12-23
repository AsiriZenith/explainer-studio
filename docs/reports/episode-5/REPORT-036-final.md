# REPORT-036-final — EP05 Database Sharding: Gate C (final)
Task: docs/tasks/episode-5/TASK-036.md, section "Gate B passed: run Gate C now" · Date: 2026-12-23 · Status: **done**, except the thumbnails (no pictures yet)

> **Before upload: push `uncodedev-guides`.** https://uncodedev-org.github.io/ep05/ gives **HTTP 404** (ep04 too). The page and the approved PDF are ready in `D:\my-works\video-lab\uncodedev-guides`, but not committed or pushed. The video and the description both point to this link.

## Summary
- **Final:** `renders\final\ep05-database-sharding-v1.mp4`, **9:46** (586.2 s, 17,587 f), 1080p30, 91 MB. Nine frames longer than the draft.
- **Four scenes changed** (S03, S06, S09, S11): narration copied verbatim from the updated script, new voice takes for these four only. The other ten takes are byte-identical to the approved ones.
- **S03:** no PDF pill and no pop. The badge, the drawer and the first receipts carry the welcome. "replicas" appears on its own word.
- **S11:** "fast store" and "full copies" both fit.
- **Episode references:** no "EP01" to "EP04", "episode one" to "episode four" or "last episode" left in the narration or on screen. The PDF is named only in the outro.
- **Final against draft:** 44 frames from the 11 unchanged scenes compared, same picture (36–48 dB PSNR, compression difference only).
- **Audio:** −14.1 LUFS, true peak **−1.5 dBTP** in the exported file (−1.4 in the master).
- **Outro check passed:** Like · Share · Subscribe complete. End screen 9:26.2 to 9:46.2; the right side is free on frames taken every 2 s.
- **Chapters:** 10, from 0:00, shortest 22 s. Hook, Quick check and Recap added by hand. Captions: `captions-v1.en.srt`, 171 cues.
- **PDF guide:** the older copy on the site is replaced. The new one is byte-identical to `docs\tasks\episode-5\guide\`. The status line says "guide approved".
- Kit tests: 293 passed, 1 skipped. Typecheck clean, all story checks pass.

## Decisions
- **Two small kit fixes in `DrawerStory`:** the S03 note now appears at its own word (before, it came in with the copies), and the ring lights only the two replicas, not the original drawer.
- **S09, one anchor moved:** Whisper placed "When" 0.8 s too early, so Drawer 4 arrived before the folders were filed. The story check stopped the build. It is now tied to "drawer four arrives".
- **New `asr:` lines** for S03, S06 and S09. Whisper writes "Meyer" for "Maya" and added "All right" after the end of S09; short clips show neither problem in the speech.
- **Description:** no "Previous episode" line. It says no background is needed.
- **Defaults from EP05 on** are in `LESSONS-EP05.md`. The gate templates did not ask for an early PDF pill. I added `LESSONS-EP05.md` to the reading list in `TEMPLATE-gate-A.md`, and a "replaced" note at the old welcome-line rule in `LESSONS-EP01.md`.

## Problems
- **No thumbnails:** there are no pictures in the episode's `youtube\` folder (I created the folder). `thumbnails.json` holds your overlay settings; the sizes are untested until the pictures exist.
- I cannot listen to the audio. Please listen to the four new takes once.

## Questions
1. Commit the TASK-036 engine changes locally now? They are not in git yet.

## For you to verify
- Video: `D:\my-works\video-lab\explainer-episodes\ep05-database-sharding\renders\final\ep05-database-sharding-v1.mp4`
- Upload steps: `D:\my-works\video-lab\explainer-episodes\ep05-database-sharding\renders\final\youtube\upload.md`
- Last frame: `D:\my-works\video-lab\explainer-episodes\ep05-database-sharding\renders\review\ep05-database-sharding-v1-lastframe.png`

## Watch these
Open `D:\my-works\video-lab\explainer-episodes\ep05-database-sharding\renders\review\index.html` (Gate C).

| Scene | Time in the final | Look and listen |
|---|---|---|
| S03 One full drawer | **0:37–1:25** | short welcome without the PDF line; 1:00 two copies, 1:05 "replicas" |
| S06 A better key | **2:47–3:40** | 2:52 "the way a gym teacher splits a class into teams" |
| S09 Adding a drawer | **4:44–5:43** | 4:52 "a nasty surprise"; 5:14 Drawer 4; the end of the scene |
| S11 Do this last | **6:27–7:10** | 6:34 "fast store", 6:42 "full copies" |

## Cleanup (sizes, nothing deleted)
| Path | Size | Note |
|---|---|---|
| `ep05-database-sharding\renders\audio-draft` | 430 MB | draft, can go |
| `ep05-database-sharding\renders\scenes-draft` · `qa-draft` · draft mp4 | 28 · 19 · 41 MB | draft, can go |
| `ep05-database-sharding\renders\audio` · `scenes` · `qa`, `build` | 430 · 74 · 21 · 483 MB | final cache, keep |
| `explainer-studio\.cache\v1check` · `bundle-e3` · `s1`–`s5` | 1.3 GB · 223 MB · 183 MB | old test files, can go |
| `C:\Users\Dell\AppData\Local\Temp\claude\s\551654832172\scratchpad` | 1.6 GB | stills, test bundles, copy of the approved draft and of the old guide PDF; can go |

Nothing was committed, pushed or uploaded. EP04's follow-up (S03 only, in `TASK-035.md`) can start now: this task no longer touches the kit.

## Project files to re-upload
`LESSONS-EP05.md` (new), `ENGINE-CAPABILITIES.md`, `LESSONS-EP01.md`.
