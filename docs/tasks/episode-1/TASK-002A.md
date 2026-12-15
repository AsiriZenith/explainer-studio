# TASK-002A — Persist storyboard tooling + apply REPORT-002 feedback

**Type:** small maintenance task — tooling + regenerate docs. No Remotion code.
**Prerequisite:** `docs/reports/REPORT-002-feedback.md`.
**Output:** updated `docs/tools/ep01/`, regenerated `script.md` + `storyboard/`, `docs/reports/REPORT-002A.md`
**Gate:** stop after the report.

## Steps
1. **Make the generator reproducible.** `docs/tools/ep01/` has gen.py, narration.txt, sim.py,
   sim2.py, timing.py but is missing `frags.md` and `timing.json`.
   - If the original scratchpad still exists
     (`C:\Users\Dell\AppData\Local\Temp\claude\s\103967692969\scratchpad\`), copy them from there.
   - Otherwise rebuild `frags.md` from the current storyboard scene files (the per-scene fragment
     sections) and regenerate `timing.json` with `timing.py`.
   - Add `docs/tools/ep01/README.md`: what each file does, inputs/outputs, the exact command
     sequence to regenerate everything (`timing.py` → `sim*.py` → `gen.py`), and Python version.
   - Make paths relative to the tools folder (no Temp paths). Verify: regenerating **before**
     applying the fixes reproduces the current docs byte-for-byte (or list the diffs and why).
2. **Apply the fixes** from REPORT-002-feedback (S09 "index → Server" wording incl. B, C and the
   mod-2 re-hash; S13 think-holds 90f + "Pause & think" cue) in the **sources**
   (narration.txt / frags.md / gen.py), then regenerate.
3. Check: total runtime updated (expected ≈ +3s), episode times for S13–S15 shifted, all other
   scenes unchanged; S09 request table unchanged (only wording changed).
4. Update `docs/README.md` task status rows for TASK-001, TASK-002, TASK-002A (done) — this task may edit it.

## Report sections
- `## Tooling` — files, how to regenerate, reproducibility check result
- `## Changes applied` — before/after for each fix
- `## Diff summary` — which generated files changed and why

## Done when
- One documented command sequence regenerates script.md + storyboard from `docs/tools/ep01/`.
- Fixes applied; no frame numbers edited by hand.
