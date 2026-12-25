# Night report: claude-course-03-03-structured-output (2026-12-25)

**Draft ready, 5:10** (9,305 frames, -14.1 LUFS). No `APPROVED`, no final, no push. The job stopped once at the usage limit and was continued.
`explainer-episodes\ai\claude-course\claude-course-03-03-structured-output\renders\claude-course-03-03-structured-output-draft.mp4`

**New components** (tested): `InvoiceBelt`, `LetterOrForm`, `PoliteRuns`, `SchemaForm`, `EmptyBox`, `ShapeTruth`, `TotalCheck`. The build really tries to read the last answer as JSON, and it calculates the counter and the sum.
**Shared part changed:** `CodePanel` has six new small pictures. 14 stills of lesson 3.2 compared: 11 identical, 3 differ. Those 3 are older than that lesson's last storyboard change, so I do not count them as a change by this job.
**Checks:** kit 582 passed, 1 skipped; Python 47; node 5; type checks clean. The code ran with the real pydantic and a fake client: good answer saved; cut off, half-finished and greeted answers go to a person. 20 frames of the draft looked at.

**Decisions**
- Script sections S04, S05, S07 and S09 are two scenes each. The spoken words are unchanged.
- "Form" becomes "Schema" in S05, on the word, not already in S03 as in the script's screen note.
- S06 shows two lines that are not in the script's code: `invoice = reply.parsed_output` and `invoice.total`. The voice speaks about them. The imports are not shown.
- The schema says "date (text)", because the code says `str | None`.
- Screen texts that are not in the script: the companies Hill Paper and Blue Lamp and their numbers, "imagine: 30 nights", "1 / 1", "1 to check". The rule label is shorter: "our own rule: ask a person".
- Fresh-eyes check: hook, picture and three points understood. One round of fixes. Table in `renders\review\fresh-eyes.md`.

**Not sure**
- I cannot listen. I accepted two differences of the speech check: "cloud" for "Claude" (1:29) and ".total" for "dot total" (2:05).
- The voice is fast in S03, S04, S08 and S10 (183 to 189 words a minute; the check wants 120 to 180).
- I did not open the two documentation pages named in the script.
- S07 has 14 lines of code, small on a phone. The picture stands still for about 17 s at the exam question.

**Watch these five** (full list: `renders\review\watch.md`)
- 0:24 the card hits the slot · 1:42 three things bounce off · 2:56 "March 14" · 3:39 the sum finds $100 · 5:01 99 saved, 1 to check
