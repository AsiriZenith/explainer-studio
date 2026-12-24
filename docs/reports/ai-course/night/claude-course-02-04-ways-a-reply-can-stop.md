# Night report: claude-course-02-04-ways-a-reply-can-stop (2026-12-24)

**Draft ready, 5:16** (9,484 frames, -14.1 LUFS). No `APPROVED`, no final, no push.
`explainer-episodes\ai\claude-course\claude-course-02-04-ways-a-reply-can-stop\renders\claude-course-02-04-ways-a-reply-can-stop-draft.mp4`

**New components** (tested): `TaxiRide`, `ContractStory`, `TwoLimits`, and the drawings in `taxiThings.tsx`.
**Shared component changed:** `CodePanel` has a new option `pics` (a picture beside the code), and `match` / `case` are now coloured as keywords. 15 stills of lesson 2.1, before and after, are identical.
**Checks:** kit 481 passed, 1 skipped; Python 47; node 5; type checks clean. The code ran against a fake local server (`anthropic` 2.25.0): 8 stop reasons, each reached the right branch. The script agrees with the docs page about stop reasons (read 2026-12-24). 21 frames of the draft looked at.

**Decisions**
- Script sections S03, S05, S07 and S09 are each split into two scenes. The spoken words are unchanged.
- The code scene has a pause of 2.5 s after "its own path", so every case can be seen.
- Screen texts that are not in the script, for example: "two months later, she wants to leave", "seen without a check", "rare: schema_enforcement_failed". The token numbers are marked "toy numbers".
- Fresh-eyes check: faults fixed in one round, 2 left (small code, recap is only text). Table in `renders\review\fresh-eyes.md`. No new rule in `LESSONS-AI-COURSE.md`.

**Not sure**
- I cannot listen. The speech check heard small differences in 5 scenes. I took them for sound-alikes and accepted them with `asr:` lines. Please listen at 0:48 ("You'd look up"), 1:18 ("the good one") and 2:39 ("They're breaks").
- The code scene is fast (211 words a minute; the check wants 120 to 180).
- The docs also list `server_timeout` (beta) and suggest a fallback model after a refusal. The lesson says neither.
- The red bridge is close to our failure colour, but it carries a ✓.
- The picture stands still for about 16 s while the exam question is read, and twice more for 3 to 5 s.

**Watch these five** (full list: `renders\review\watch.md`)
- 0:17 the bill and the missing fee: is the mystery clear? · 1:08 the taxi becomes a reply
- 2:02 the mystery, solved · 3:22 a refusal is not an error · 3:40 the code with pictures, fast
