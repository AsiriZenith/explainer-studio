# Night report: claude-course-02-05-images-pdfs-files (2026-12-24)

**Draft ready, 5:23** (9,682 frames, -14.1 LUFS). No `APPROVED`, no final, no push.
`explainer-episodes\ai\claude-course\claude-course-02-05-images-pdfs-files\renders\claude-course-02-05-images-pdfs-files-draft.mp4`

**New components** (tested): `PhotoApp`, `MosaicFloor`, `PictureTiles`, `ShrinkPicture`, `ReadTogether`, `ThreeRoads`, `PageLayers`, `CoatCheck`. The mosaic and the blurred receipt are calculated from the drawings (`pictureArt.ts`), not painted.
**Shared parts changed:** `CodePanel` pictures can be a photo or a question; `Clerk` can look worried. 41 stills of lessons 2.1, 2.2 and 2.4, before and after, are identical.
**Checks:** kit 496 passed, 1 skipped; Python 47; node 5; type checks clean. Both code blocks ran against a fake local server (`anthropic` 2.25.0): `client.files` exists, no beta header. 23 frames of the draft looked at.

**Decisions**
- Script sections S03, S04, S05, S07 and S09 are each split into two scenes. The spoken words are unchanged.
- Screen texts that are not in the script, for example: the test receipt "TEA $12.40", `make_smaller()`, "about 60", "4,000 × 4,000 pixels", "cached reading: much cheaper", `file_24` and `file_7` (real file IDs are longer).
- Fresh-eyes check: the mystery, both pictures and the three points were understood. 9 faults fixed in one round, 4 left. Table in `renders\review\fresh-eyes.md`. No new rule in `LESSONS-AI-COURSE.md`.

**Not sure**
- I cannot listen. The speech check hears "coat check" as "code check" and "coat" as "code". I accepted this and small number differences with `asr:` lines in 6 scenes. Please listen at 3:35 and 4:01.
- "10 MB" for one image (small text at 2:02) comes from the script. I did not find it on the docs pages I saved. Please check it before the final.
- The voice is fast in S03, S06, S07 and S10 (186 to 201 words a minute; the check wants 120 to 180).
- The picture stands still for about 17 s while the exam question is read, and four more times for 3 to 4 s.
- The small receipt at 1:40 can still be read a little, although the voice says nobody could.

**Watch these five** (full list: `renders\review\watch.md`)
- 0:20 $8.80 becomes $3.80: is the mystery clear? · 0:42 the mosaic floor
- 1:25 the photo is pressed small · 3:29 the coat check · 3:57 the stranger with ticket 7
