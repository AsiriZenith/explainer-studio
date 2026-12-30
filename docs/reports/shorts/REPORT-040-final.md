Run `git switch master` before the next episode or course run.

# REPORT-040-final: `short-02-pizza` v1
Task: docs/tasks/shorts/TASK-040-final.md · Date: 2026-12-30 · Status: done, ready to upload Fri 1 Jan 2027, 8:30 PM Sri Lanka time

## Summary
- v1 is exported from the approved draft (approved without changes). No new voice, no new pictures.
- Same 1192 frames as the draft. Captions and the upload guide are beside the video.
- `LESSONS-SHORTS.md` has the motion-quality rules; `ENGINE-CAPABILITIES.md` ("Vertical shorts") has `PizzaShare` and the shorts motion kit.
- Nothing is uploaded or pushed.

## Measured values
| What | Target | v1 |
|---|---|---|
| Size, frame rate | 1080 × 1920, 30 fps | 1080 × 1920, 30 fps |
| Length | keep 39.7 s | 39.73 s, 1192 frames |
| Codecs | H.264, AAC | H.264 High, AAC-LC about 192 kbit/s, 48 kHz stereo |
| Loudness | -14 LUFS | -14.0 LUFS |
| True peak | at most -1.5 dBTP | -1.6 dBTP |
| Picture against the draft, all frames (SSIM, 1 = identical) | only sharpness differs | 0.992 |
| One frame per scene, by eye | only sharpness differs | no difference seen |
| Captions | | 20 lines, the words of the script |
| File size | | 33.6 MB |

## Decisions
- Your answers: 39.7 s stays, no extra big words, upload Friday 1 January 2027.
- `storyboard\APPROVED` reads `all` plus the dated line from the task.
- The task asks to mark the upload slot "confirm with Asiri". You confirmed the date in your message, so the guide says confirmed, and keeps the note that a full episode may share that day.
- I read `TASK-040-final.md` only after the export (it was committed while I was working) and then closed the gaps: approval wording, "playlist: none", two lessons, the `HashClock` note and the frame comparison by eye.

## Problems
- None in the video. I cannot listen to it: everything about the sound is measured, not heard.
- The export also made three thumbnail pictures. A Short does not need them. The cover ("10 SLICES VS 1") is still to be made.
- "Related video" needs the EP02 full video to be public. I have not checked that it is.

## Watch these
1. Video (YouTube and TikTok): `D:\my-works\video-lab\explainer-episodes\shorts\short-02-pizza\renders\final\short-02-pizza-v1.mp4`
2. Upload guide with the texts: `D:\my-works\video-lab\explainer-episodes\shorts\short-02-pizza\renders\final\youtube\upload.md`
3. Captions: `D:\my-works\video-lab\explainer-episodes\shorts\short-02-pizza\renders\final\youtube\captions-v1.en.srt`
4. First and last frame: `renders\review\final-first-frame.png` and `final-last-frame.png` in the same short folder.

## Cleanup
Nothing deleted, as you asked. The `.cache` folders are still there (`look-regression` 825 MB, `t040-ref` 59 MB).
- Short folder: 631 MB (`build` 352 MB, `renders` 278 MB).
