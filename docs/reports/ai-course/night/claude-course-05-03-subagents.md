# Night report: claude-course-05-03-subagents (2026-12-26)

**Draft ready, 4:43** (8,480 frames, -14.1 LUFS). No `APPROVED`, no final, no push.
`explainer-episodes\ai\claude-course\claude-course-05-03-subagents\renders\claude-course-05-03-subagents-draft.mp4`

**New components** (tested): `HelperHotels` (hook), `ShoppingNote`, `OwnDesk`, `BetterNote`, `CleanDesk`, `ThreeErrands`, `HelperCode`, `SaltTrip`, `WhenToSend`, `SeaHotel`. The build checks the pages, the minutes, the dog and the price limit in the better note, and that badge and tools match the code.
**Shared parts:** no existing drawing changed, so I did not compare a finished lesson.
**Checks:** kit 801 passed, 1 skipped; Python 47; node 5; type checks clean. 16 frames of the draft looked at.
**Code on screen:** the 13 lines ran against the real `claude-agent-sdk` 0.2.205 and both objects were built. No agent was started, so nothing went to the real Claude.

**Decisions**
- Some script sections are two scenes (13 in all). The spoken words are unchanged.
- Screen texts not in the script: hotel prices and stars, "7:00 to 7:30", "a fork is different: it copies the chat", "Book it now!", "plan.md", "step 2 needs every detail".
- Fresh-eyes check: hook, kitchen and three points understood. One round of fixes; table in `renders\review\fresh-eyes.md`.
- One new rule in `LESSONS-AI-COURSE.md`: an anchor takes the first place where its words are spoken.

**Not sure**
- You have not read this script yet.
- I cannot listen. The speech check misheard three places: S05 and S08 (accepted in the scene's script), S06 "read" (voice told to say "red"). Please listen at 1:35, 1:57 and 2:57.
- Six scenes are faster than 180 words a minute; S13 is the fastest (201), then S09 (194).
- The code (2:28) is small on a phone. Its lines already fill the panel; larger needs shorter lines in the script.
- The right side of the hook stays empty until the helper comes (0:14).
- 0:01: the chapter title "Agents and workflows" almost touches both edges of the picture, the same in lesson 5.2. It is a shared card, so I left it.

**Watch these five** (full list: `renders\review\watch.md`)
- 0:27 no dogs · 0:55 the wrong milk · 1:20 two desks and a wall · 2:04 sixty pages on the wishes · 4:36 the sea hotel
