# Night report: claude-course-05-01-workflow-or-agent (2026-12-26)

**Draft ready, 4:56** (8,869 frames, -14.1 LUFS). No `APPROVED`, no final, no push.
`explainer-episodes\ai\claude-course\claude-course-05-01-workflow-or-agent\renders\claude-course-05-01-workflow-or-agent-draft.mp4`

**New components** (tested): `LongWalk` (hook), `MountainWays` (the mountain, three times), `RailsLaid`, `CodeRoute`, `RouteSigns`. The build checks the step counts, the arrival time, the five saved invoices, the limit in the code, and that nobody crosses a bridge that is gone.
**Shared parts:** no drawing changed, so I did not compare a finished lesson.
**Checks:** kit 709 passed, 1 skipped; Python 47; node 5; type checks clean. 16 frames of the draft looked at.
**Code on screen:** both blocks ran word for word with test versions of our own functions and a fake reply. The agent stopped by itself after 5 rounds, and at the limit after 20. Not run against the real Claude.

**Decisions**
- Script sections S06 and S09 are two scenes each (11 scenes in all). The spoken words are unchanged.
- Screen texts that are not in the script: "Norvik Ltd?", "go around", "another bridge", "same time, every day", "nobody knows how long", "no way to check", "Then go", "paid twice!".
- S04 shows Claude in all three stations ("Claude works at the stations"). From S05 on only in "read", because the code says "plain code checks".
- Fresh-eyes check: mystery, mountain and three points understood. One round of fixes; table in `renders\review\fresh-eyes.md`.

**Not sure**
- You have not read this script yet.
- I cannot listen. The speech check misheard two places: "the agent saw" (2:06), fixed with a small pause, and "a thousand" (3:40), which it only wrote as "1 ,000"; I told the check to accept that.
- The voice is fast in four scenes (words a minute; the check wants 120 to 180): S07 195, S08 187, S10 183, S03 181. I left it.
- The recap is only text, the weakest picture in the fresh-eyes check. Its grey text is small on a phone.
- I did not open the script's source page.

**Watch these five** (full list: `renders\review\watch.md`)
- 0:18 the long walk · 1:04 snow and bridge · 2:14 rails click in · 3:32 lost without a check · 4:50 paid twice
