# TASK-004 — EP01 vertical slice (intro + 2 core scenes)

**Type:** build + render + review.
**Prerequisite:** REPORT-002B and REPORT-003 feedback applied (see `docs/reports/*-feedback.md`); script & storyboard approved (REPORT-002 + any notes in decisions.md) AND
NetworkGraph spike approved (REPORT-003) and TASK-002B done (beat-linked numbers generated). A scratch voiceover for the slice scenes should exist
(see WORKFLOW "Voice"); if not, use captions + scratch timing and say so in the report.
**Output:** `productions/ep01-load-balancer/` (Remotion project), slice MP4, QA stills,
independent review, `docs/reports/REPORT-004.md`
**Gate:** stop. The creative director judges quality AND effort (go / adjust / stop).

## Inputs
- `docs/episodes/ep01-load-balancer/storyboard/` (only the 3 slice scenes + README + decisions.md)
- For every shot card used: full card + exact demo TSX (resolve via `gallery/api/library.json`)
- `trials/glow-orb-ambient/` — `GlowOrbIntro` to reuse
- `productions/_kit/` — NetworkGraph + theme/fonts from TASK-003 (reuse, extend; do not fork)
- `docs/reports/REPORT-001.md` (kit demo notes, pitfalls) + `docs/reports/REPORT-001-feedback.md` (decisions)
- `assets/lib/` components if useful (copy, don't import)
- `references/aesthetic-rules.md`, `references/final-review.md`

## Steps
0. **Housekeeping (before any scene work):**
   - Re-run `productions/_kit` tests. TASK-002B regenerated `docs/tools/ep01/sim.out` while TASK-003
     ran; switch the oracle tests from parsing `sim.out` text to reading `sim.json` / `sim2.json`.
   - Make `docs/tools/ep01/regen.py` also emit the **NetworkGraph scenario inputs** for EP01 scenes
     (nodes, layout, requests with start/service frames, state events, health-check config) as JSON,
     e.g. `docs/tools/ep01/scenarios.json`. The episode project and `_kit` oracle tests import that
     JSON — no hand-typed EP01 request lists anywhere in TypeScript.
   - Apply REPORT-003-feedback: TraceCallout `cropMarks` default false; S04 B2 servers enter with no
     edges (update storyboard sources + regen); card sizes 300×130 / 280×124 in frags.md (+ regen);
     loadBars off in the slice scenes.
1. Create `productions/ep01-load-balancer/` modelled on `trials/glow-orb-ambient`, importing
   shared code from `productions/_kit/` (theme, fonts, NetworkGraph, fixtures)
   (package.json with the same Remotion version as `template/package.json`, tsconfig,
   remotion.config.ts, src/index.ts, src/Root.tsx). Copy needed `demos/_fixtures/*` into
   `src/shots/_fixtures/`. Add `.gitignore` (node_modules, out).
2. Use the series theme + bundled fonts from `productions/_kit/` (dark abyss look, Inter +
   JetBrains Mono). No hard-coded colours or font stacks in scenes.
3. Implement each slice scene as a props-driven component in `src/scenes/`, built from the
   storyboard beats. Port motion from the exact demo TSX; keep pitfall-protected parameters.
   Captions use the sentence-caption mode from WORKFLOW (scratch timing or scratch-VO timing). Export `<NAME>_DEFAULTS` + duration.
4. Register compositions: one per scene + `Ep01Slice` = S02 → S04 → S08. For the slice only,
   S04's mask-wipe opens onto S08's first frame (S05 is not built). Scenes come from
   REPORT-002-feedback Q3.
4a. **Chapter tint background** (WORKFLOW "Chapter tint", option A):
   - Add `CHAPTER_HUES` to `productions/_kit/src/theme/tokens.ts` — one hue per EP01 chapter
     (01 The problem … 07 Interview corner) + a series default; no coral/red/orange.
   - Add `<SceneBackground hue>` to `_kit` (dark base + grain + vignette + orbs/glow tinted by `hue`);
     NetworkGraph's ambient orbs take the same hue. Default = current look, so `_kit` dev renders don't change.
   - Episode scenes pick the hue from their chapter (chapter number comes from the storyboard /
     `ChapterLabel` props, not hard-coded per scene).
   - In the slice: S02 default · S04 = chapter 02 · S08 = chapter 03 — the mask-wipe from S04 must
     reveal S08 already in its own hue.
   - Render a hue strip QA still (same S08 frame in every chapter hue) into `out/qa/` and check
     text + diagram contrast at each hue.
4b. **Scratch voiceover re-fit** (REPORT-002B-feedback Q3):
   - Expected files: `productions/ep01-load-balancer/public/vo/ep01-S04.wav`, `ep01-S08.wav`
     (provided: Higgsfield AI voice, converted to real WAV 48 kHz mono 16-bit; originals in
     `public/vo/source/*.higgsfield.mp3`; S04 34.1s, S08 25.8s). If missing, stop and ask the user to record them — reading the
     S04 and S08 paragraphs from `script.md` (138 words, ~1 min total).
   - Measure each WAV's duration; build a VO `timing.json` (first pass: scale each scene's beats
     uniformly to its VO length + lead/tail; word-level alignment is Phase 5).
   - Run `regen.py --timing <vo timing>` → sims' story checks must pass → `retime_test.py`.
   - `gen.py`: print VO-based timing lines (e.g. "VO 26.1s + lead/tail") instead of the word-rule
     formula when a VO timing is used; read beat descriptions from `narration.txt`, not `timing.json`.
   - Slice compositions play the WAVs; captions follow the VO timing.
5. QA loop per scene: `npx remotion still` at key beats → `out/qa/`; fix; repeat.
   Then render `out/ep01-slice.mp4` and a contact sheet (ffmpeg tile) per scene.
6. **Independent review:** spawn a fresh-context subagent. Give it only: the slice MP4,
   QA stills/contact sheets, the 3 storyboard files, the shot cards + demo paths used,
   `references/aesthetic-rules.md`, and `references/final-review.md` (tell it to adapt
   product-promo items to "teaching clarity": is each concept understandable, readable at
   1080p, synced to narration, not overloaded). It writes findings with frame numbers.
   Fix what is clearly wrong; list the rest.
7. Write the report.

## Report sections
- `## Chapter tint` — chosen hues (hex), hue-strip still path, any contrast issue
- `## What was built` — scenes, components, props exposed
- `## Fidelity to shot cards` — per card: what was kept, what was adapted, any downgrade (should be none)
- `## Independent review findings` — table: id | frame | issue | severity | fixed?
- `## Repeatability` — what is now reusable for EP02 vs one-off; estimate effort for a full 6-min episode
- `## Rendering notes` — Windows issues, render time per minute of video

## Done when
- `out/ep01-slice.mp4` renders cleanly at 1920×1080 30fps.
- Review done by a separate subagent, findings recorded.
- No upstream repo files modified.
