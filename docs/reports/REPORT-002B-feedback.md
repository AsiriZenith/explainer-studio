# REPORT-002B — Creative director feedback & decisions
Date: 2026-12-05 · Status: **approved**

| # | Question | Decision |
|---|---|---|
| 1 | Remove stale S01/S12 from sim.py | **Yes.** `sim2.py` is the only oracle for S01/S12. |
| 2 | S08 report service tied to B5−24 | **Yes** — narration truth ("stuck… when it frees up") beats a fixed number. |
| 3 | VO-based timing lines + beat descriptions from narration.txt | **Yes, in TASK-004** as part of the scratch-VO re-fit. |

Note: TASK-003 ran in parallel and its oracle tests parse `sim.out` text, which 002B regenerated
(sections removed/added, LF endings). TASK-004 step 0 re-runs the tests and moves the oracle to `sim.json` / `sim2.json`.
