# Night report: claude-course-04-02-good-tool (2026-12-25)

**Draft ready, 5:03** (9,087 frames, -14.1 LUFS). No `APPROVED`, no final, no push.
`explainer-episodes\ai\claude-course\claude-course-04-02-good-tool\renders\claude-course-04-02-good-tool-draft.mp4`

**New components** (tested): `HotelMixup` (hook and ending), `SwitchHouse`, `ToolWall`, `LabelMaker`, `FrontNames`, `OneTrip`, `AnswerDesk`, `TenQuestions`. The build checks what the pressed tool really cancels, the counts (3 → 1 rounds, 40 and 4 fields, 8 → 10 right) and that the tool names are allowed.
**Shared part changed:** `CodePanel` has 8 new small pictures. 7 stills of its scene in lesson 2.2 (made on a copy): all identical.
**Checks:** kit 658 passed, 1 skipped; Python 47; node 5; type checks clean. The tool definition on screen is the script's. It ran with a fake reply only, not with the real API. 16 frames of the draft looked at.

**Decisions**
- Script sections S04, S05, S07 and S09 are two scenes each, S06 is three (15 scenes in all). The spoken words are unchanged.
- Screen texts and values that are not in the script: "Room 12", `hotel.py`, "hot water", the codes in the 40 fields, the coins, 8 of 10 and 10 of 10, "In a real app: ask before big steps".
- Fresh-eyes check: hook, picture and three points understood. One round of fixes; table in `renders\review\fresh-eyes.md`.
- One new rule in `LESSONS-AI-COURSE.md` (text inside an outlined group).

**Not sure**
- 2:56: the voice says "a date is a date, and a number is a number", but the code has only a text field (`reservation_id`). The small picture follows the voice. You may want another example in the script.
- I cannot listen. The speech check wrote "Clod" for the first "Claude" in S04 (1:13), "halls" in S03, and 7:30 and T-204 in another form. I noted these as right (`asr:`).
- The voice is fast in five scenes (words a minute; the check wants 120 to 180): S10 218, S04 192, S06 189, S14 189, S12 186. I left it.
- The code (2:04 and 2:56) is small on a phone. The question stands alone for about 15 s. I did not open the script's sources.
- A copy of lesson 2.2 for the comparison is in `.cache\tmp0402`; you can delete that folder.

**Watch these five** (full list: `renders\review\watch.md`)
- 0:13 `cancel` takes the room · 0:58 the cold shower and the line back · 2:29 the name flies down · 2:56 strict · 3:33 forty fields and the coins
