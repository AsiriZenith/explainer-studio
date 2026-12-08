# REPORT-012 — Creative director feedback & decisions
Date: 2026-12-08 · Status: **approved for the next step**; ear/phone check of v3 by the user still pending

- Audio levels, subtitle sidecar move, legibility pass: accepted as reported (numbers on the final mix).
- **Q2: yes** — fix the three older items in TASK-012A: S14 row 1 under the "RECAP" header (≈6:57–7:06),
  S08 camera cutting the `report` tag (≈2:55), S09 "shared store" note orphan word (≈3:30). Also the S09 `B` tag
  passing over cart `B` (≈3:29) and the S03 `queue 0/4` / `bigger` badge size on a phone.
- New S15 CTA audio: the user saved it as `audio/source/S15.mp3` (15.8 s, −19.0 LUFS); Claude copied it to `audio/S15.mp3`.
- `ep01-load-balancer-v2-bgmB.mp4` (176 MB): delete only after the user's OK (asked in chat).
- Q1 (music level by ear): pending — the user reports after watching v3; if "still loud/quiet", adjust the bed targets in
  TASK-012A before its render.

## Direction change (user, 2026-12-08)
- **TASK-012A is parked** (moved to `tasks/archive/`); its content goes into TASK-014.
- **Integrate local TTS (Kokoro, Lemo-Opuscar approach) into explainer-studio** first — TASK-013 — so voice is generated
  from the script, no manual Higgsfield runs. Reference: `D:\my-works\lemo-opuscar` (read-only; its code is MIT — adapt with
  the notice; its Markdown is CC BY-NC — **do not copy any .md**, write our own docs). The user's porting guide was reviewed in chat.
- Then **TASK-014**: convert EP01 to the chosen Kokoro voice + TASK-012A content (CTA outro, older fixes) + cleanup → v4.
- Deleting unnecessary files: approved by the user (listed per task in `## Cleanup`).
