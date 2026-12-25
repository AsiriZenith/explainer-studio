# Night report: claude-course-03-06-full-context-or-retrieval (2026-12-25)

**Draft ready, 5:21** (9,636 frames, -14.1 LUFS). No `APPROVED`, no final, no push.
`explainer-episodes\ai\claude-course\claude-course-03-06-full-context-or-retrieval\renders\claude-course-03-06-full-context-or-retrieval-draft.mp4`

**New components** (tested): `WasherHelp`, `ThinCookbook`, `LibraryTrip`, `TwoWays`, `PageLine`, `WhenSearch`, `MeaningMap`, `CutPiece`. The build checks that page 2,006 names E18, that only the second search finds it, and that the cut piece alone does not say what is meant.
**Shared parts changed:** `CodePanel` has three new small pictures, `BarList` an option `large`. 4 stills of lessons 0.1 and 3.5 compared, old engine against new: all identical.
**Checks:** kit 626 passed, 1 skipped; Python 47; node 5; type checks clean. The code ran with a fake reply only (not the real `anthropic` package): the block stays the same, only the question changes. 16 frames of the draft looked at.

**Decisions**
- Script sections S03, S04, S06, S07 and S09 are two scenes each, S05 is three. The spoken words are unchanged.
- Screen texts that are not in the script: "300 pages", "0:45" on the display, the dishes, "4,000 pages in pieces", "the door won't open", "water on the floor", "model OK", "if it's there", "if it isn't", "plus sorting again", "See what the search found."
- "RAG" is spoken as one word; the voice's spelling "R-A-G" was wrong. "Best few" has a small pause, because the check heard "best view".
- Fresh-eyes check: hook, picture and three points understood. One round of fixes. Table in `renders\review\fresh-eyes.md`.

**Not sure**
- I cannot listen. In the speech check only numbers were written differently ("two thousand and six" for 2,006).
- The voice is fast in six scenes (words a minute; the check wants 120 to 180): S03 224, S13 204, S09 197, S08 184, S04 182, S05 181. I left it: S03 (0:41) is the one to listen to.
- The numbers 5.7, 2.9 and 1.9 % and the 200,000 tokens come from the script; I did not open its sources.
- For the first 3 seconds there is only a washing machine. The code is small on a phone. The picture stands still for about 12 s at the exam question.

**Watch these five** (full list: `renders\review\watch.md`)
- 0:18 page 2,006 comes out of the pile · 1:01 the librarian brings five books · 1:47 the wall · 2:58 E18 has no meaning · 3:17 the second search finds the page
