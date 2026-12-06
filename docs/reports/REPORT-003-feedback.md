# REPORT-003 — Creative director feedback & decisions
Date: 2026-12-05 · Status: **approved** (NetworkGraph spike + `_kit` foundation)

Reviewed: QA stills S04 f160/f840, S08 f420, HealthCheck f300. Legible at 1080p, calm, on-look.

| # | Question | Decision |
|---|---|---|
| 1 | S04 B2 server entrance (R4) | **Keep current: no edges** until the LB connects them. Idle servers with all clients still wired to Server 1 visually asks the narration's question "which server should a client talk to?". Update the storyboard source (frags/narration) to match. |
| 2 | TraceCallout crop marks | **Ring only on graphs** (`cropMarks` default **false**). Crop marks allowed only on a standalone card. The S04 f840 frame (chip + crop marks + trace) is too busy. |
| 3 | Load bar under counter | **Hide in EP01 slice scenes** (show.loadBars = false). Re-enable for S01/S03 overload with extension (a). |
| 4 | Card sizes 300×130 LB / 280×124 server | **Approved.** Propagate to the storyboard via the generator sources (frags.md BASE sizes), not by hand. |
| 5 | Ambient orbs + landing surge | **Keep**, subtle as rendered. Part of the series look. |

Other:
- R8 (head jumps across LB) and R10 (re-route erase/redraw): judge on the slice at real speed;
  fix only if visible without frame-stepping.
- Render speed (~15 min per episode) and the `--concurrency=4 --timeout=90000` rule are fine.
- **EP01 scenario inputs in `src/dev/scenarios.ts` must not be hand-typed** for production use:
  TASK-004 generates them from the tools (see TASK-004 step 0).
