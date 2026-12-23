# Night report: claude-course-01-03-thinking-and-effort (2026-12-24)

**Draft ready, 5:01** (9,053 frames, −14.1 LUFS). No `APPROVED`, no final, no push.
`explainer-episodes\ai\claude-course\claude-course-01-03-thinking-and-effort\renders\claude-course-01-03-thinking-and-effort-draft.mp4`

**New components** (tested; no existing component's drawing changed, so no stills of a finished lesson compared): `RoutePlan` (town map, vans, two plans), `ScratchPaper` (friend, language model, Claude with paper), `PaperPiles` (how much thinking), `EffortDial`, `BudgetBar` (`max_tokens`), `EffortStairs` (test one step lower).

**Checks:** kit 398 passed, 1 skipped; Python 47; node 5; type check clean. The code block ran against a local fake server (`anthropic` 2.25.0): effort `high` and 16,000 were sent. Facts about effort and thinking compared with the official docs. 14 frames of the draft looked at.

**Decisions**
- Four script sections are split into more scenes (S04 into three; S06, S07, S09 into two). The spoken words are unchanged.
- Fresh-eyes check: 3 "must" points, all fixed. Table in `renders\review\fresh-eyes.md`.
- No new rule in `LESSONS-AI-COURSE.md`.

**Not sure**
- I cannot listen. 0:53 "Four hundred eight" was missed by the speech checker, but the cut-out piece was heard as "408"; I wrote an `asr:` line. The recap has an extra pause before "in max tokens" (lexicon).
- Seconds, sheets, token numbers and "22 of 30" are invented and labelled "example" or "toy numbers".
- 3:28: the stairs start at "high: recommended". On some models the default is `medium`; the scene is labelled "example".
- S04 shows one sheet for the vans, S05 shows 14 for the same question.
- To run the code block I installed `anthropic` in `.cache\n0103\venv`; pip may have left copies in its own cache, outside the two folders.

**Watch these five** (full list: `renders\review\watch.md`)
- 0:11 the quick plan fails: van 2 in two places
- 0:46 scratch paper, then 0:59 the same without paper
- 1:50 the empty thinking block
- 3:28 one step down, one too far, back up
- 4:53 the dial turns, the plan works
