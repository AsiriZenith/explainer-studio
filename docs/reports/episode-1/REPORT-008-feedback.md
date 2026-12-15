# REPORT-008 — Creative director feedback & decisions
Date: 2026-12-06 · Status: **approved** (BGM level: pending the user's headphone check, see Q2)

Checked by Claude (chat): `renders\qa\v3\v2-vs-v3-sheet.png` — v3 matches v2 frame for frame in the sampled beats.

| # | Question | Decision |
|---|---|---|
| 1 | S04 camera release | **Keep** (starts at "and clients only ever see one address", done as the chip lands). |
| 2 | BGM −34 bed / −46 under VO | **Pending user ear-check.** Default if no comment: keep. If the user asks for "a bit louder", set `restVolume` 0.21 (≈ −33) keeping ≤ −45 under VO. |
| 3 | `storyboard/APPROVED` | **Per-scene approval:** change the gate so `APPROVED` lists approved scene ids (one per line, or `all`). `build` without `--draft` accepts a scene only if it is listed. Create it with `S02 S04 S08` now. (Implemented in TASK-009 step 0.) |
| 4 | Delete legacy code | **Yes** — TASK-009 step 0 (as already planned). |
| 5 | Commit | **Yes**, "TASK-008: scene spec, studio build, SceneRenderer, BGM v3". No push. |

Also: `renders\stems\*` (40 MB) may be deleted after this review.
