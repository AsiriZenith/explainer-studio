# REPORT-010 — Creative director feedback & decisions
Date: 2026-12-06 · Status: **approved — all 15 scenes** (`storyboard/APPROVED` = `all`, written by Claude in chat on the user's answer)

Reviewed: `storyboard/REVIEW.md` (all 15 scenes). Story, timing on words and energy budget approved.

| # | Question | Decision |
|---|---|---|
| 1 | Failure sound | **Add one subtle low "thud"** (CC0, Freesound via `sfx-source.py`, credits file). Low volume, under the other SFX; only on key failure moments: S01 first 503, S03 crash, S09 pool removal/cart lost, S10 DOWN, S12 LB 1 fails (~5 uses). Ducked like other SFX; never louder than the pop. |
| 2 | S13 holds | **3 s each, as designed.** |
| 3 | Chapter 7 title | **"Interview corner"** — `episode.yaml` updated by Claude. |
| 4 | Approval | **All 15 scenes.** |

## Additional change (TASK-011)
- **S11 CompareTable "focus row":** the row being narrated is bright, other rows dim (~0.45), following the same word
  anchors as the cell reveals; all rows full brightness at the footer. Avoids a 42 s static slide.

## For the user (audio)
- Listen to `audio\S11.mp3` around **34 s**: ASR heard "Endniks" for **NGINX** (correct: "engine-x") and "HA" for HAProxy
  (~35 s). If the voice mispronounces NGINX, regenerate S11 (same voice) before TASK-011's final render — the pipeline
  re-aligns it automatically. "/api" spoken as "slash api" is fine.

## S11 re-take (user, 2026-12-06)
- User regenerated S11 for the NGINX/HAProxy pronunciation: `source/S11-new.mp3` → copied to `audio/S11.mp3`
  (47.0 s vs 39.8 s; ~122 wpm, ~1 s pauses between sentences; −19.1 LUFS). Old take kept as `source/S11-rejected.mp3`.
- TASK-011 must re-run intake + align (S11 changed): check S11 alignment (NGINX/HAProxy may still show as ASR
  mismatches — fine if the rest matches); S11 anchors are words, so the spec re-times itself. Runtime grows ≈ +7 s (≈ 7:20).
