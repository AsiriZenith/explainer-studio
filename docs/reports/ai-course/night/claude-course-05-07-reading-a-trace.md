# Night report: claude-course-05-07-reading-a-trace (2026-12-26)

**Draft ready, 4:59** (8,966 frames, -14.0 LUFS). No `APPROVED`, no final, no push.
`explainer-episodes\ai\claude-course\claude-course-05-07-reading-a-trace\renders\claude-course-05-07-reading-a-trace-draft.mp4`

**New components** (tested): `RoomsFree` (hook), `ParcelMap`, `TraceNames`, `TraceLens`, `TraceCode`, `TraceLock`, `TraceClimb`, `TraceSigns`, `LastWindow`.
**Shared parts:** no existing drawing changed, so I did not compare a finished lesson.
**Checks:** kit 972 passed, 1 skipped; Python 47; node 5; type check clean. 18 frames of the draft looked at.
**Code on screen:** `show_step` ran with the message types of `claude-agent-sdk` 0.2.205 and made-up messages; it printed CALL, RESULT and END as shown. Nothing was sent to the real Claude.

**Decisions**
- The job was stopped once and continued. The first version of the components is already in your commit `3e435f3`; the commit of this lesson has the corrections, the test and the documents.
- Script sections S06, S07 and S09 are two scenes each (12 in all). The spoken words are unchanged.
- Screen texts not in the script, for example: "Please be very helpful!", "Your fault!", "Nothing? So: full.", "Where did it go wrong?", "The price is an estimate.", the days Wed and Fri, and the toy times and prices.
- Fresh-eyes check: problem, tracking page and all three points understood. One round of fixes; table in `renders\review\fresh-eyes.md`.

**Not sure**
- You have not read this script yet.
- I cannot listen. Please check "May tenth" (about 0:05). The checker also heard words that are not in the script at the end of S04 and in a pause of S05; I judged them invented.
- S06, S08, S09 and S12 are faster than 180 words a minute (182 to 200; S08 is the fastest).
- The code (2:26) is small on a phone, and nothing moves there from 2:27 to 2:31.

**Watch these five** (full list: `renders\review\watch.md`)
- 0:28 the paper on the floor · 1:04 the wrong turn · 2:22 the date goes into the prompt · 3:20 the first "no" is repaired · 4:52 one window lights up
