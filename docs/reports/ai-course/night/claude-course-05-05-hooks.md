# Night report: claude-course-05-05-hooks (2026-12-26)

**Draft ready, 4:38** (8,348 frames, -14.1 LUFS). No `APPROVED`, no final, no push.
`explainer-episodes\ai\claude-course\claude-course-05-05-hooks\renders\claude-course-05-05-hooks-draft.mp4`

**New components** (tested): `SadLetter` (hook), `TwoCrossings`, `SignOrGate`, `StoryScale`, `HookCheck`, `HookHang`, `HookPosts`, `SideWay`, `GiftGate`. The build checks that no car is on the rails when a train comes, and that limit, "deny", tool name and `on_failure` in the picture match the code.
**Shared parts:** no existing drawing changed, so I did not compare a finished lesson.
**Checks:** kit 884 passed, 1 skipped; Python 47; node 5; type check clean. 12 frames of the draft looked at.
**Code on screen:** both blocks ran against the source package of `claude-agent-sdk` 0.2.205: $40 and $100 pass, $100.01 and $900 are denied. No agent was started, so the crash with `"block"` itself was not tried.

**Decisions**
- Script sections S06, S07 and S09 are two scenes each (12 in all). The spoken words are unchanged.
- The end is a little different from the script's screen note: the barrier opens and the car drives away with the gift. Waiting behind a closed barrier looked like a failure.
- Screen texts not in the script: "0 mistakes", "But I'm late!", "Let me explain …", "It's urgent!", "just words", "I'm so sorry!", "This works, too!", "another tool", the log lines.
- Fresh-eyes check: hook, crossing and three points understood. One round of fixes; table in `renders\review\fresh-eyes.md`.
- One new rule in `LESSONS-AI-COURSE.md`: the letter "A" as an answer.

**Not sure**
- You have not read this script yet.
- I cannot listen. Please check "A is a very large sign" (about 4:00) and the end of S04 (1:39): the checker heard an extra sentence there, alone it was correct.
- S04, S05, S08 and S11 are faster than 180 words a minute (197 to 207).
- The function (2:12) is small on a phone; larger needs shorter lines in the script.
- Exam option B, "and denies it", can sound as if every call is denied.

**Watch these five** (full list: `renders\review\watch.md`)
- 0:54 just before the train · 1:03 the barrier · 1:53 the scale tips · 2:45 the hook crashes · 4:33 the gift
