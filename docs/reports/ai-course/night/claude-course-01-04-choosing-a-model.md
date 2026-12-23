# Night report: claude-course-01-04-choosing-a-model (2026-12-24)

**Draft ready, 5:13** (9,395 frames, -14.1 LUFS). No `APPROVED`, no final, no push.
`explainer-episodes\ai\claude-course\claude-course-01-04-choosing-a-model\renders\claude-course-01-04-choosing-a-model-draft.mp4`

**New components** (tested; no existing component changed, so no stills of a finished lesson compared): `VehicleStreet` (crane and bicycle carry letters), `VehicleFleet` (four vehicles, then the model names), `PriceBars`, `ThreeCorners`, `RuleGate`, `TwoStarts`, `ModelTest` (100 examples, two models), and the shared drawings in `vehicles.tsx`.

**Checks:** kit 418 passed, 1 skipped; Python 47; node 5; type check clean. Models, prices and the advice compared with the official docs today: all as in the script. No code block in this lesson. 15 frames of the draft looked at: no fault found.

**Decisions**
- Script sections S05, S07 and S09 are split into two scenes each. The spoken words are unchanged.
- Fresh-eyes check: 2 "must" points, both in S09, fixed. Table in `renders\review\fresh-eyes.md`.
- Two screen texts differ from the script: "same test first, then switch" (was "new model → same test → switch") and "store no data" (was "no data stored").
- S06 shows neutral wagons A, B, C, because the voice names no model there.
- No new rule in `LESSONS-AI-COURSE.md`.

**Not sure**
- I cannot listen. The speech checker heard "Claude" as "clawed" and "C" as "see" (same sound), so I wrote `asr:` lines. I added two short pauses in the lexicon ("jobs, in huge numbers", "Sonnet, costs").
- The cost of a million questions a day is my example: 1,000 input tokens each, no output. It is labelled.
- The Haiku price is for prompts up to 100,000 tokens. The screen only says "from".
- S09: the newer model's result by department is invented, labelled "example numbers".

**Watch these five** (full list: `renders\review\watch.md`)
- 0:09 the crane carries one letter
- 0:57 the four names
- 1:42 × 80, then a million questions a day
- 2:31 the gate: is it too quick?
- 5:02 the crane gets its beam, the pile gets empty
