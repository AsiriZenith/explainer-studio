# TASK-002B — Make all beat-linked numbers generated (VO re-time safe)

**Type:** tooling + regenerate docs. No Remotion code.
**Prerequisite:** `docs/reports/REPORT-002A-feedback.md`. Can run in parallel with TASK-003
(different folders) but must be done **before TASK-004**.
**Output:** updated `docs/tools/ep01/`, regenerated storyboard, `docs/reports/REPORT-002B.md`
**Gate:** stop after the report.

## Why
TASK-004 re-fits S04/S08 to a scratch voiceover, and Phase 5 re-fits all scenes to the real VO.
Every number tied to a beat must then move automatically. Today some props in `frags.md` and the
sim start frames are pasted by hand (REPORT-002A risks 1–2).

## Steps
1. **Props placeholders:** convert every beat-linked number in `frags.md` (S01, S03–S05, S09–S14
   and any others found) to `{{Sxx.Bn}}` (optionally `{{Sxx.Bn+k}}` for fixed offsets — add that
   syntax to `gen.py` if needed). Leave genuinely independent numbers (layout px, sizes) alone,
   and list each conversion in the report.
2. **Sim inputs from timing:** make `sim.py` / `sim2.py` read request start frames from
   `timing.json` beats (+ fixed offsets/spacing defined in the sim scenario) instead of literals.
3. **Tables from sim output:** make `gen.py` fill the request tables in the scene files from the
   sim output (JSON preferred over parsing `.out` text — add a JSON output to the sims).
4. **S13 B1 card size** → 520×600 in the source (REPORT-002A-feedback Q2).
5. **Verify:** (a) with current narration the regenerated docs are identical except the S13 B1
   wording; (b) a synthetic test: scale all S08 beat frames by 1.15 in a temp copy of
   `timing.json` and regenerate into a temp folder → S08's request table, props and episode times
   all move consistently, nothing hand-pasted stays behind. Report the diff.
6. Update `docs/tools/ep01/README.md` (single command still regenerates everything) and the
   TASK-002B status row in `docs/README.md`.

## Done when
- No beat-derived number in `frags.md` or the sims is a literal.
- The 1.15× re-time test passes.
