# REPORT-039-final — EP06 Distributed Systems: Gate C (final)
Task: docs/tasks/episode-6/TASK-039.md, section "Gate B passed: run Gate C now" · Date: 2026-12-29 · Status: **done**, except the thumbnails (no pictures yet)

> **Before upload: push `uncodedev-guides`.** https://uncodedev-org.github.io/ep06/ gives **HTTP 404**. The page and the approved PDF are ready in `D:\my-works\video-lab\uncodedev-guides`, but not committed or pushed. The video, the description and the pinned comment all point to this link.

## Summary
- **Final:** `renders\final\ep06-distributed-systems-v1.mp4`, **11:45** (704.7 s, 21,142 f), 1080p30, 112 MB. Same length as the draft.
- **S06 tag** is now "healthy ≠ working". It fits, and the underline is under "working". The voice did not change. The `> screen:` line is updated in both script files.
- **Final against draft:** 64 frames, 4 per scene. All show the same picture (41–55 dB PSNR, compression only), except the S06 frame with the new tag.
- **Audio:** −14.1 LUFS, true peak **−1.8 dBTP** in the exported file (target −1.5 or lower). The S08 and S09 voice files are untouched.
- **Outro check passed:** Like · Share · Subscribe complete. End screen 11:24.7 to 11:44.7; the right side is free on frames taken every 2 s.
- **Chapters:** 13, from 0:00, shortest 28 s. Hook, Quick check and Recap added by hand. Captions: `captions-v1.en.srt`, 224 cues.
- **PDF guide:** copied to the episode and to the local guides site. The PDF is byte-identical to the approved one. The status line says "guide approved".
- **Upload slot** in `upload.md`: Fri Jan 1 2027, 8:30 PM Sri Lanka time (10:00 AM ET). All five source links open.
- Kit tests: 1,032 passed, 1 skipped. Tools tests: 53 passed. Typecheck: 0 errors. All story checks pass.

## Decisions
- **`storyboard\APPROVED` was written by me** from your message, as the task asks.
- **One engine change, in the sound master** (`normalise` in `tools/studio/render.mjs`): the first export peaked at −1.1 dBTP, because the limiter does not see peaks between two samples. It now works at 4× the sample rate, and a new test covers it. I exported again; the picture is bit-identical to the first export. Episodes that are already mixed do not change. One that is mixed again later gets slightly lower peaks.
- **Description:** written by me after EP05's model, with the source links from the script. The pinned question about a hotel booking is new.

## Problems
- **No thumbnails:** there are no pictures yet. I created the episode's `youtube\` folder and `thumbnails.json` with your overlay settings; the text sizes are untested until the pictures exist.
- I cannot listen to the audio. Please listen once to S08 and S09.

## Questions
None. When the thumbnail pictures are in the `youtube\` folder, tell me and I add the text.

## For you to verify
- Video: `D:\my-works\video-lab\explainer-episodes\system-design\ep06-distributed-systems\renders\final\ep06-distributed-systems-v1.mp4`
- Upload steps: `D:\my-works\video-lab\explainer-episodes\system-design\ep06-distributed-systems\renders\final\youtube\upload.md`. Good = title, description and date are as you want them.
- Last frame: `D:\my-works\video-lab\explainer-episodes\system-design\ep06-distributed-systems\renders\review\ep06-distributed-systems-v1-lastframe.png`. Good = three complete pills.

## Watch these
Open `D:\my-works\video-lab\explainer-episodes\system-design\ep06-distributed-systems\renders\review\index.html` (Gate C).

| Scene | Time in the final | Look and listen |
|---|---|---|
| S06 Half broken | **3:18–4:06** | 3:56 the new tag "healthy ≠ working" |
| S08 What a timeout really says | **5:09–5:44** | loudest voice file: clean, no crackle? 5:38 "timeout = I don't know" |
| S09 Try again, safely | **5:44–6:42** | loudest voice file: clean, no crackle? 6:32 the wrong way, $40 |

## Cleanup (sizes, nothing deleted)
| Path | Size | Note |
|---|---|---|
| `ep06-distributed-systems\renders\audio-draft` | 517 MB | draft, can go |
| `ep06-distributed-systems\renders\scenes-draft` · `qa-draft` · draft mp4 | 34 · 27 · 50 MB | draft, can go |
| `ep06-distributed-systems\renders\review` | 515 MB | stills and contact sheets; keep `index.html`, `watch.md`, `NOTES.md` |
| `ep06-distributed-systems\renders\audio` · `scenes` · `qa`, `build` | 775 · 91 · 29 · 522 MB | final cache, keep |
| `explainer-studio\.cache\look-regression` | 709 MB | old test stills, can go |
| `C:\Users\Dell\AppData\Local\Temp\claude\s\757200949133\scratchpad` | about 1 GB | my scripts, sound tests, the first export (−1.1 dBTP, do not upload); can go |

One local commit holds the EP06 work in `explainer-studio`. Nothing was pushed or uploaded.

## Project files to re-upload
`LESSONS-EP06.md` (new), `ENGINE-CAPABILITIES.md`.
