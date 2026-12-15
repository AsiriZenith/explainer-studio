# TASK-007 — Handover contract, episode scaffold, intake, forced alignment

**Type:** tooling + docs. **Prerequisite:** TASK-006 approved. Run in `explainer-studio`.
**Output:** `docs/HANDOVER.md`, `tools/studio.py` (new/intake/align), templates, EP01 converted to the new
script format, `docs/reports/REPORT-007.md` · **Gate:** stop after the report.

## 0. Cleanup of the old workspace (TASK-006 verification is done, v2 ear-check approved)
- Old copies in `D:\video-shotcraft` (all git-excluded, now duplicated in explainer-studio / explainer-episodes):
  `docs\`, `productions\` (incl. ~1.6 GB node_modules/out), `trials\glow-orb-ambient\`, `trials\` if then empty, `CLAUDE.md`.
  First list them with sizes and confirm nothing in them is missing from the new locations (diff file lists,
  excluding node_modules/out/bundle). Then **ask the user** and delete only after an explicit yes.
- Do **not** delete the `D:\video-shotcraft` clone itself (upstream library; the user decides later).
- Remove obsolete task files from the active list: move `docs/tasks/TASK-004A.md` to `docs/tasks/archive/`
  (its scope moved into "EP01 complete") and note it in `docs/README.md`.

## 1. Handover contract — `docs/HANDOVER.md` (the user's guide; short, with examples)
Episode folder (in the episodes dir):
```
epNN-slug/
├── episode.yaml          id, title, series, target_minutes, chapters: [{no, title}], voice: {tool, voice, settings}
├── BRIEF.md              audience, learning goals, must-avoid
├── script/SNN-slug.md    one file per scene (user writes)
└── audio/SNN.wav|.mp3    one file per scene (user provides; originals may go to audio/source/)
```
Scene file:
```markdown
---
id: S03
title: Why cache?
chapter: 1
---
Narration exactly as spoken.

> visual: optional idea / must-show
> onscreen: "Optional key text"
```
Rules: ids `S01…S99` in play order; file name of audio = scene id; leading/trailing silence ≤1 s; same
voice settings for all scenes; intro card scene allowed with no audio (`audio: none` in front matter).
State clearly which parts the user owns (script/, audio/, BRIEF, episode.yaml) and which are generated (build/, renders/)
or Claude-proposed (storyboard/).

## 2. `tools/studio.py` (Python 3.12, one CLI; uses the episodes-dir resolver from TASK-006)
- `new <epNN-slug>` → scaffold folder + templates (episode.yaml, BRIEF.md, script/S01-hook.md example).
- `intake <ep>` → validate: front matter, ids/order, chapters exist in episode.yaml, every scene has audio
  (or `audio: none`), audio readable; convert audio to `build/audio/SNN.wav` (48 kHz mono 16-bit, originals untouched);
  measure duration, leading/trailing silence, loudness; words/min. Writes `build/intake.json` + a readable
  `build/intake.md` table; exit non-zero on errors, warnings for odd pace (<120 or >180 wpm) or long silences.
- `align <ep>` → **forced alignment**: faster-whisper (local, free; small/medium English model, word timestamps)
  transcribes each scene, then aligns transcript words to the script words (sequence matching, normalised
  punctuation/case/numbers). Output `build/alignment.json`: per scene, every **script** word with start/end
  (interpolated where the ASR missed a word) + confidence. Report mismatches (missing/extra/changed words) in
  `build/alignment.md` — the user may need to regenerate a scene's audio.
  If the model download is blocked, stop and ask the user.
- Everything deterministic and re-runnable; no network except the one-time model download.

## 3. Convert EP01 to the new format
- Split `legacy/script.md` into `script/S01-hook.md … S15-next.md` (front matter from storyboard/episode.yaml;
  narration text verbatim). S02 = `audio: none`.
- Run `intake` + `align` on EP01 (only S04 and S08 have audio; others must be reported as "audio missing",
  not crash — add `--allow-missing-audio`).
- **Validation:** compare aligned word times for S04/S08 with the pause-based beats from TASK-004
  (`legacy/timing.vo.out`): report per beat word the difference; expect phrase starts within ~2–3 frames.

## Report sections
`## HANDOVER.md` (summary) · `## CLI` (commands + example output) · `## Alignment quality` (EP01 S04/S08 table,
mismatches, model + speed) · `## EP01 conversion` · `## Questions`
