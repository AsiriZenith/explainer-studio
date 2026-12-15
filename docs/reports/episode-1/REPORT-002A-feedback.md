# REPORT-002A — Creative director feedback & decisions
Date: 2026-12-05 · Applies to: docs/reports/REPORT-002A.md · Status: **approved**

| # | Question | Decision |
|---|---|---|
| 1 | S09 hash chip in B3/B4 | **(a) stacked list** under the LB: one line per user, each line appears when that user's first request is decided and then **holds**; B4 replaces the list with the mod-2 results (same layout, changed values highlighted coral where the cart is lost). Implemented with extension (b) in TASK-004A — not in TASK-003. |
| 2 | S13 card size | **520×600** (layout section wins); fix the B1 description in the source. |
| 3 | Placeholder rollout | **Before TASK-004**, as its own small task (TASK-002B). Reason: the scratch VO re-fit in TASK-004 changes beat frames, so every beat-linked number must come from `timing.json` first. Not part of TASK-003 (keep the spike focused on code). |

## Also in TASK-002B (risk 2)
Sim request start frames must be derived from beat frames (`timing.json`) instead of being pasted
by hand, and the request tables in `frags.md` must be filled from `sim.out` / `sim2.out` by the
generator. Goal: after a VO re-time, one command regenerates timings → schedules → storyboard.
