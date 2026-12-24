# Night report: claude-course-02-02-conversations-that-remember (2026-12-24)

**Draft ready, 5:07** (9,211 frames, -14.1 LUFS). No `APPROVED`, no final, no push.
`explainer-episodes\ai\claude-course\claude-course-02-02-conversations-that-remember\renders\claude-course-02-02-conversations-that-remember-draft.mp4`

**New components** (tested; no existing component changed, so no stills of a finished lesson compared): `HotelChat`, `FrontDesk` (clerk and folders), `TurnLoop`, `WholeReply`, `SharedFolder`, `PageStacks`, `PageTrain`, and the shared drawings in `hotelThings.tsx`.

**Checks:** kit 456 passed, 1 skipped; Python 47; node 5; type checks clean. The code ran against a fake local server (`anthropic` 2.25.0): 1, 1 and 3 messages sent, chats separate. 18 frames of the draft looked at.

**Decisions**
- Script section S04 is split into three scenes, S09 into two. The spoken words are unchanged.
- Screen texts that are not in the script: "I'm not Omar!", "written after exactly these pages", "a new conversation".
- Fresh-eyes check: 9 faults fixed, 1 left. Table in `renders\review\fresh-eyes.md`. No new rule in `LESSONS-AI-COURSE.md`.

**Not sure**
- **One fact to check, 3:10 to 3:17:** the voice says "summarize the old part, and keep the newest messages as they are". The docs add for newer models: when the kept messages hold thinking blocks, let the API write the summary or remove that thinking, or the request can be refused. The script does not say this.
- "By default it forgets" is right, but the docs now also have message threads (beta), which keep a conversation on the server.
- In real code `store.save` must turn the reply blocks into plain data first (`block.to_dict()`); not shown.
- I cannot listen. S06, S09 and S12 are fast (180 to 201 words a minute).
- The picture stands still for 3 to 4 s at eight places (longest 3:14), and about 17 s while the exam question is read.

**Watch these five** (full list: `renders\review\watch.md`)
- 0:13 Lena gets Omar's answer: is the mystery clear?
- 1:01 the clerk becomes Claude, the parts get their real names
- 2:13 two guests in one folder, then one folder each
- 2:47 the pages grow to 10,000 tokens
- 3:25 the changed pages and the thinking block: the hardest picture
