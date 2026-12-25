# Night report: claude-course-03-04-long-sessions (2026-12-25)

**Draft ready, 5:02** (9,050 frames, -14.1 LUFS). No `APPROVED`, no final, no push.
`explainer-episodes\ai\claude-course\claude-course-03-04-long-sessions\renders\claude-course-03-04-long-sessions-draft.mp4`

**New components** (tested): `KitchenPlan`, `ShiftNote`, `ChatFold`, `KeepList`, `WallBoard`, `TwoBoards`, `ClearAway`, `FreshStart`. The build checks that the summary and the hotel note really miss the rule, and it calculates the pages and the hours.
**Shared part changed:** `CodePanel` has three new small pictures. 15 stills of lesson 3.3 compared: all identical.
**Checks:** kit 594 passed, 1 skipped; Python 47; node 5; type checks clean. The code ran with a fake client only (the real `anthropic` package is not installed here): the summary replaces the history; with another stop reason the history stays. 18 frames of the draft looked at.

**Decisions**
- Script sections S05, S06, S07 and S09 are two scenes each. The spoken words are unchanged.
- S06 has a note that is not in the script: the beta header is needed "also in later requests" (from the docs page "Compaction on demand").
- "17 cleared, 3 stay" uses the default of the API (keep 3).
- "Summary" becomes "Handover note" in S04; the script's screen note has it the other way round.
- Screen texts that are not in the script: "Got it", "Coffee machine OK", "Light tiles: easy to clean", "Which lamps?", "Kitchen: 12 feet wide", the two house rules, "Ask before moving walls", the lines in `progress.md`, "space used", "Saved rules".
- Fresh-eyes check: hook, picture and three points understood. One round of fixes. Table in `renders\review\fresh-eyes.md`.

**Not sure**
- I cannot listen. I accepted one difference of the speech check: "Anna" for "Ana" (0:43).
- The voice is fast in S06, S07, S08, S10 and S13 (187 to 191 words a minute; the check wants 120 to 180).
- S08 has two similar rules in two places; only the voice says why. S06 has 11 lines of code, small on a phone.
- The picture stands still for about 18 s at the exam question. I did not open the best-practices page named in the script.

**Watch these five** (full list: `renders\review\watch.md`)
- 0:24 the wall goes · 1:02 the plane leaves · 1:24 the chat folds · 3:16 the old pages go · 4:56 the wall stands
