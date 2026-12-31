Run `git switch master` before the next episode or course run.

# REPORT-041-final: `short-03-pay-twice` v1
Task: docs/tasks/shorts/TASK-041.md, section 5 · Date: 2026-12-31 · Status: done, ready to upload Sun 3 Jan 2027, 8:30 PM Sri Lanka time (after EP06 is public)

## Summary
- v1 is exported from the approved draft with your two changes. The voice and the length are the same.
- **"Remember this" (1:10):** "Same attempt", "Same key", "One charge", each when its sentence is spoken.
- **"What if…" label:** 12 px lower, now fully inside the safe area.
- Captions and the upload guide are beside the video. Nothing is uploaded or pushed.

## Measured values (exported file)
| What | Target | v1 |
|---|---|---|
| Size, frame rate | 1080 × 1920, 30 fps | 1080 × 1920, 30 fps |
| Length | keep 78.0 s | 77.97 s, 2339 frames |
| Codecs | H.264, AAC | H.264 High, AAC-LC 192 kbit/s, 48 kHz stereo |
| Loudness | -14 LUFS | -14.0 LUFS |
| True peak | at most -1.5 dBTP | -1.5 dBTP |
| Picture against the draft, all frames | only the two changes | differs only in the "What if…" part and the "Remember this" lines |
| Captions | words of the script | 29 lines, 195 words, all the same |
| Kit tests, Python tests, Node tests, type check | pass | 972 (1 skipped), 51, 6: all pass |
| File size | | 35.4 MB |

## Decisions
- The small arrows between the three lines stay as in the draft. You named only the words.
- New story check `expect: rule`: the build fails if a line does not come with its sentence. The script file is updated.
- The dashed "What if…" frame moved down with its label. Its sides still run outside the safe area, as in the draft; it is only decoration.
- TikTok cover in the guide: the frame with "Paid twice!" (about 0:16). That is my suggestion.

## Problems
- None in the video. I cannot listen to it: everything about the sound is measured, not heard.
- "Related video" works only when EP06 is public. EP06 is planned for Fri 1 Jan 2027, 8:30 PM, two days before.

## Watch these
1. Video (YouTube and TikTok): `D:\my-works\video-lab\explainer-episodes\shorts\short-03-pay-twice\renders\final\short-03-pay-twice-v1.mp4` (look at 0:49 to 0:59 and 1:09 to 1:14)
2. Upload guide with the texts: `D:\my-works\video-lab\explainer-episodes\shorts\short-03-pay-twice\renders\final\youtube\upload.md`
3. Captions: `D:\my-works\video-lab\explainer-episodes\shorts\short-03-pay-twice\renders\final\youtube\captions-v1.en.srt`

## Cleanup
Nothing deleted.
- Short folder: 634 MB (`build` 363 MB, `renders` 268 MB).
- `.cache\look-regression` 875 MB and `.cache\t041` about 180 MB: test pictures and an old copy of the code, not in git. They can go with your OK.
