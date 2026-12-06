# REPORT-004 — Creative director feedback & decisions
Date: 2026-12-06 · Status: **GO, with adjustments** (vertical slice S02 → S04 → S08)

Reviewed: `out/ep01-slice.mp4` (15-frame contact sheet + stills at 20s / 55s). Clean, legible,
teaching-correct, VO in sync. Main weakness: **visual monotony** — same 3 → LB → 3 layout, same
camera and same background for 65s; motion is mostly small packets (review F12).

| # | Question | Decision |
|---|---|---|
| 1 | VO placement | **`pauses` is the default** for scratch VO. |
| 2 | S08 report 12f before "When" | **Approved.** |
| 3 | S04 graph entrance | Slice-only concern; in the full episode the graph carries over from S03. Keep as is. |
| 4 | Section label size | **40px** (mobile readability). |
| 5 | SFX / room tone | **Now, not Phase 5** (TASK-004B): low BGM bed from `vendor/video-shotcraft/assets/audio/bgm/` + a small SFX set via `assets/scripts/sfx-source.py` (Freesound, CC0, no API key). Silent picture can't be judged fairly. |
| 6 | Mask-wipe inner world | **Keep.** In the full episode it opens onto S05 (the algorithm list = "inside the LB: how it chooses"), which is semantically right. |
| 7 | Quiet stretches | **Adjust:** add a **graph camera focus system** (TASK-004B). |
| 8 | Go / adjust / stop | **GO + adjust:** TASK-004C (repo) → TASK-004B (polish) → TASK-004A (extensions) → TASK-005. |

## Carried over
- **Chapter tint (option A)** from TASK-004 step 4a was not implemented (task started before it was added) → TASK-004B.

## Process decisions
- Work moves to its own git repo **`explainer-studio`** (TASK-004C). video-shotcraft becomes a pinned,
  read-only git submodule at `vendor/video-shotcraft`.
- Realistic cadence until the kit matures: **~1 episode/week**; revisit after EP02.
