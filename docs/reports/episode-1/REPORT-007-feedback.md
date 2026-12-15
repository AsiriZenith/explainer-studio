# REPORT-007 — Creative director feedback & decisions
Date: 2026-12-06 · Status: **approved**

Checked by Claude (chat): intake.md (S04/S08 measured, S02 none, rest missing), alignment.md (71/71, 67/67),
script/S04 verbatim with chapter 2.

| # | Question | Decision |
|---|---|---|
| 1 | Commit | **Yes**, as "TASK-007: handover contract, studio CLI, alignment" (together with the pending docs changes: TASK-008/009, REPORT-004B-feedback, this file). No push. |
| 2 | Timing source | **`build/alignment.json` is the timing source from TASK-008 on.** Retire `vo_timing.py` / pause mode for new work (S04 B5 moves 7f earlier — accepted). |
| 3 | Whisper model | **Keep `small.en`.** Try `medium.en` only if an episode shows real ASR mismatches. |
| 4 | C: drive full | User frees space. **Additionally**, tools must not depend on C: — see below. |

## Engine rule added (TASK-008 onward)
All studio tools and renders set `TEMP`/`TMP` (and Remotion's temp/cache, npm/pip caches where we control them)
to `<repo>/.cache/tmp` on D:, so a full C: drive can't break alignment or long renders.
`.cache/pip` may be deleted when not installing; `.cache/tmp` is cleaned by the tools after each run.
