# Night report: claude-course-02-07-where-claude-ends (2026-12-25)

**Draft ready, 4:59** (8,983 frames, -14.1 LUFS). No `APPROVED`, no final, no push.
`explainer-episodes\ai\claude-course\claude-course-02-07-where-claude-ends\renders\claude-course-02-07-where-claude-ends-draft.mp4`

**New components** (tested): `ShopRefund`, `BankCounter`, `WhoDoes`, `OneInThousand`, `ResultLoop`, `ReceiptProof`. The build refuses a note over the limit that passes the gate.
**Shared part changed:** `CodePanel` has eight new small pictures. 16 stills of lessons 2.4 and 2.6 compared: 13 identical. 3 differ only in the size of "×4": the old stills were older than the last fix of 2.6, and today's picture matches the 2.6 draft.
**Checks:** kit 522 passed, 1 skipped; Python 47; node 5; type checks clean. The code ran with 6 cases against fakes: only the two right refunds are paid. 23 frames of the draft looked at.

**Decisions**
- Script sections S04, S07 and S09 are two scenes each. The spoken words are unchanged.
- Screen texts that are not in the script, for example: "from: the manager?", "no result came back", "Claude got the key", "for understanding", "for certainty", "R-4821", "$30.00", "Dec 28", "stranger's form".
- The long message is only grey lines. The number 1 in 1,000 has "imagine" beside it.
- The end shows more than the voice says: Claude writes the $900 note and the gate stops it. With a half-written note nobody could see why $0 was paid.
- Fresh-eyes check: the mystery, the bank and the three points were understood. 9 faults fixed in one round, 2 left. Table in `renders\review\fresh-eyes.md`. No new rule in `LESSONS-AI-COURSE.md`.

**Not sure**
- I cannot listen. The speech check agrees except for "$" formats and one "please" heard as "pleas"; accepted with `asr:` lines in 4 scenes.
- The voice is fast at 1:39 (185 words a minute; the check wants 120 to 180).
- I did not open the two documentation pages named in the script.
- The picture stands still for about 10 s while the exam question is read, and for 3 to 5 s at 0:04, 2:47, 3:00, 4:19 and 4:38.

**Watch these five** (full list: `renders\review\watch.md`)
- 0:20 the long message and the $900 · 1:07 the bank gets its real names
- 2:05 the mystery solved, then the gate · 3:10 no result came back · 4:48 a week later
