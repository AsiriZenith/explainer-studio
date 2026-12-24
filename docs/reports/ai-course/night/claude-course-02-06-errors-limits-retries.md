# Night report: claude-course-02-06-errors-limits-retries (2026-12-25)

**Draft ready, 5:30** (9,906 frames, -14.1 LUFS). No `APPROVED`, no final, no push.
`explainer-episodes\ai\claude-course\claude-course-02-06-errors-limits-retries\renders\claude-course-02-06-errors-limits-retries-draft.mp4`

**New components** (tested): `BakeryDoor`, `ErrorBaskets`, `LimitBuckets`, `DoorCrowd`, `RetryTimes`, `SdkCourier`, `MonthlyCap`, `OutageDay`. The water levels and the retry piles are calculated (`doorModel.ts`), not painted.
**Shared part changed:** `CodePanel` has four new small pictures. 28 stills of lessons 2.1 and 2.4, before and after, are identical.
**Checks:** kit 511 passed, 1 skipped; Python 47; node 5; type checks clean. The code ran against a fake local server (`anthropic` 2.25.0): every branch and the default of 2 retries do what the lesson says. 21 frames of the draft looked at.

**Decisions**
- Script section S06 is two scenes, S07 is three, S09 is two. The spoken words are unchanged.
- Screen texts that are not in the script, for example: "1,000 people", "9,000 knocks", "room at the door", "jitter = a little random", "1 try + 2 retries", "your code calls only once", "no retry will help", `retry-after: 12`.
- Small note at 4:10: the newest SDKs have `EnforcedSpendLimitReachedError`. I checked that it exists in 2.25.0.
- Fresh-eyes check: the mystery, both pictures and the three points were understood. 10 faults fixed in one round, 4 left. Table in `renders\review\fresh-eyes.md`. No new rule in `LESSONS-AI-COURSE.md`.

**Not sure**
- I cannot listen. The speech check agrees except for number formats ("400") and one "will" heard as "we'll"; accepted with `asr:` lines in 4 scenes. Please listen to the numbers at 1:18 to 1:45.
- The voice is fast in S09 and S13 (194 and 184 words a minute; the check wants 120 to 180).
- S07 (3:05) uses toy numbers, and the screen says so. The dots are small on a phone. 1, 2, 4, 8 s is an example, not the SDK's exact waiting time.
- The picture stands still for about 13 s while the exam question is read, and for 3 to 4 s at 1:28 and 3:16.

**Watch these five** (full list: `renders\review\watch.md`)
- 0:20 one minute against twenty: is the mystery clear? · 0:38 the bakery door
- 2:23 everything at once empties the bucket · 2:44 the crowd · 3:07 the retries spread out
