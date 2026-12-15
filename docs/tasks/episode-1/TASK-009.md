# TASK-009 — Chunked render, audio master, YouTube exports, calm BGM

**Type:** engine feature. **Prerequisite:** TASK-008 approved. Run in `explainer-studio`.
**Output:** `studio render/export`, calm BGM bed, `docs/reports/REPORT-009.md` · **Gate:** stop after the report.

## 0. Legacy cleanup (v3 approved in REPORT-008 feedback)
- Delete `packages/studio/src/legacy/ep01/` and `tools/legacy-ep01/` (git rm; they are in git history).
- In `<episodes>/ep01-load-balancer/legacy/`: keep `script.md` and `decisions` history; delete generated
  files that the new pipeline replaces (timing*/sim*/scenarios JSON + .out, vo.json) — list them in the report.
- Remove any leftover per-episode Remotion project folders / node_modules no longer used (e.g. old
  `productions/` remnants). Report freed space.
- **Per-scene APPROVED gate** (REPORT-008-feedback Q3): `storyboard/APPROVED` lists scene ids (or `all`); `build`
  without `--draft` only accepts listed scenes. Update HANDOVER/PLAYBOOK. Create EP01's file with `S02 S04 S08`.
- Delete `<ep>/renders/stems/` measurement WAVs after the report is written.
- Keep the kit tests' fixtures (packages/kit/test/fixtures) — they are the oracle.

## 1. `studio render <ep> [--scenes S03,S07] [--draft]`
- Render **per scene** into `<ep>/renders/scenes/SNN.mp4` (video only), then concat (ffmpeg, stream copy, identical
  encoder settings). Transitions crossing a boundary are rendered inside the outgoing scene's chunk (define overlap rule).
- **Cache:** skip a scene when hash(scene spec + its alignment + kit version + studio version) is unchanged.
- Audio: one full-episode audio pass (VO + SFX + BGM ducking), then mux. Keep the font retry fix and
  `--concurrency=4 --timeout=90000`; Chrome from this repo only.
- `--draft`: half resolution, fast preview.
- QA after render: stills at each scene's key beats + contact sheet per chapter → `renders/qa/`; measure VO offset (must be 0±1f).

## 2. Audio master
**BGM level/ducking** was implemented in TASK-008 (REPORT-004B-feedback). Here: keep the relative levels when
normalising; re-measure VO-vs-BGM margins per scene on the final mix (must stay ≥ 22 dB under VO) and apply the
same levels to the new calm beds.

Loudness normalise the final mix to **−14 LUFS integrated, ≤ −1 dBTP** (ffmpeg loudnorm, two-pass). VO stays clearly
above BGM/SFX (report the measured margins).

## 3. Calm BGM (REPORT-004B-feedback Q1)
Source 2–3 calm ambient/lo-fi beds (no strong beat, no vocals) — Freesound CC0 via
`vendor/video-shotcraft/assets/scripts/sfx-source.py` or another clearly free-for-YouTube source; record licence +
source in `packages/kit/public/audio/bgm/CREDITS.md`. Support looping with crossfade for 10–12 min episodes.
`episode.yaml` chooses the bed. The user picks by ear.

## 4. `studio export <ep>` → `<ep>/renders/final/`
- `<ep>-vN.mp4` (H.264 high, 1080p30, AAC 192k) — version auto-increments, never overwrite.
- `<ep>-vN.srt` from the caption cues.
- `chapters.txt` (YouTube format: first `0:00`, ≥3 chapters, each ≥10 s; titles from episode.yaml).
- `thumbnail-*.png`: 3 candidate frames (intro card + two key-text moments).
- `manifest.json`: versions of kit/studio (git commit), episode inputs hashes, render settings.

## 5. Verify on EP01 slice
Render the slice through the new pipeline; second render must hit the cache; change one S08 spec value →
only S08 re-renders. Export all deliverables.

## Report sections
`## Render pipeline` · `## Cache` · `## Audio master` (LUFS/TP, margins) · `## BGM options` (licences) · `## Exports` · `## Timings`
