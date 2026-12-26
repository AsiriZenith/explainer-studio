Run `git switch master` before the next episode or course run.

# REPORT-038-final: `short-01-one-waiter` v1
Task: docs/tasks/shorts/TASK-038-final.md · Date: 2026-12-26 · Status: done, ready to upload

## Summary
- v1 is exported from the approved draft. No new voice, no new pictures.
- It has the same 994 frames as the draft; only the encoding is sharper.
- Captions and the upload guide are beside the video. The file names in the guide were right, so it is an exact copy.
- New: `docs/claude-project/LESSONS-SHORTS.md` and the part "Vertical shorts" in `ENGINE-CAPABILITIES.md`.
- Nothing is uploaded or pushed.

## Measured values
| What | Target | v1 |
|---|---|---|
| Size, frame rate | 1080 × 1920, 30 fps | 1080 × 1920, 30 fps |
| Length | as the draft | 33.13 s, 994 frames (draft: the same) |
| Codecs | H.264, AAC | H.264 High, AAC-LC 192 kbit/s, 48 kHz stereo |
| Loudness | -14 LUFS | -14.0 LUFS |
| True peak | at most -1.5 dBTP | -1.8 dBTP |
| Picture against the draft, all frames (SSIM, 1 = identical) | only sharpness differs | average 0.993, lowest 0.987; I also compared one frame per scene by eye |
| Voice offset | | 0.15 frames |
| Captions | | 13 lines, the words of the script |
| File size | | 18.1 MB |

## Problems
- None in the video. I cannot listen to it: everything about the sound is measured, not heard.
- The export also made three thumbnail pictures. A Short does not need them.
- `UPLOAD-LIST.md` (files for the claude.ai Project) does not name `LESSONS-SHORTS.md` yet; it was not in the task.

## Files for the upload
- Video (YouTube and TikTok): `D:\my-works\video-lab\explainer-episodes\shorts\short-01-one-waiter\renders\final\short-01-one-waiter-v1.mp4`
- Captions: `D:\my-works\video-lab\explainer-episodes\shorts\short-01-one-waiter\renders\final\youtube\captions-v1.en.srt`
- Guide with the texts: `D:\my-works\video-lab\explainer-episodes\shorts\short-01-one-waiter\renders\final\youtube\upload.md`
- First and last frame: `D:\my-works\video-lab\explainer-episodes\shorts\short-01-one-waiter\renders\review\final-first-frame.png` and `final-last-frame.png`

## Cleanup
Nothing deleted. Sizes:
- the whole short folder: 547 MB
- of it `build` (can be made again): 350 MB
- of it `renders\review`: 56 MB
- of it `renders\final`: 20 MB
- `.cache\look-regression` in the repo (not in git): 314 MB
