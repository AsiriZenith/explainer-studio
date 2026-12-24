# Night report: claude-course-02-03-streaming (2026-12-24)

**Draft ready, 5:17** (9,501 frames, -14.1 LUFS). No `APPROVED`, no final, no push.
`explainer-episodes\ai\claude-course\claude-course-02-03-streaming\renders\claude-course-02-03-streaming-draft.mp4`

**New components** (tested): `StreamChat`, `MatchRadio` (newspaper and radio), `TwoScreens`, `EventLine`, and the drawings in `radioThings.tsx`.
**Shared component changed:** `ReplyCards` has a new option `over` (words come in one by one). The default is the same: 15 stills of lesson 2.1, before and after, are identical.

**Checks:** kit 467 passed, 1 skipped; Python 47; node 5; type checks clean. The code ran against a fake local server (`anthropic` 2.25.0): a stream that breaks after the 200 raises an error after 1 request, a plain 529 is tried 3 times. 18 frames of the draft looked at.

**Decisions**
- Script section S07 is split into two scenes, S09 into two. The spoken words are unchanged.
- The first code line is broken in two on screen, so it fits beside the reply.
- Screen texts that are not in the script: "one day ...", "unknown events? skip them", "catch · mark · try again".
- Fresh-eyes check: 7 faults fixed, 2 left (small labels in the code scene, exam scene is only text). Table in `renders\review\fresh-eyes.md`. No new rule in `LESSONS-AI-COURSE.md`.

**Not sure**
- I cannot listen. The last scene is fast (207 words a minute; the check wants 120 to 180).
- 1:50 to 1:59: the "thinking" case plays twice in 9 seconds. Maybe too quick.
- The picture stands still for about 3 to 4 s at 2:12 and 2:33 and three times in the exam scene, and for about 18 s while the exam question is read.

**Watch these five** (full list: `renders\review\watch.md`)
- 0:22 half an answer, but the log says 200: is the mystery clear?
- 0:42 the match: newspaper and radio
- 1:50 the case with thinking
- 2:36 six events travel to the radio
- 3:15 the mystery, solved
