# TASK-008 — Scene spec + SceneRenderer + storyboard playbook (word-anchored, no hand-coded scenes)

**Type:** engine feature. **Prerequisite:** TASK-007 approved. Run in `explainer-studio`.
**Output:** scene spec schema, `studio build`, generic `SceneRenderer` in `packages/studio`, `docs/STORYBOARD-PLAYBOOK.md`,
EP01 slice re-expressed as specs, `docs/reports/REPORT-008.md` · **Gate:** stop; user compares slice v3 vs v2 (visuals **and** BGM level by ear).

## 0. Inputs decided in REPORT-007-feedback
- Word timing comes **only** from `<ep>/build/alignment.json` (TASK-007). Do not use `vo_timing.py` / pause mode.
- Tools and renders set `TEMP`/`TMP` (+ Remotion temp/cache) to `<repo>/.cache/tmp` on D: and clean it after each
  run — C: is nearly full on this machine.

## 1. Scene spec (one per scene in `<ep>/storyboard/SNN.md`)
Human-readable notes + one fenced ```` ```scene ```` YAML block that the build reads. Validate with a schema (zod in
TS or jsonschema in Python — one source of truth, exported for both). Minimum fields:
- `id, type, chapter, transition_in/out, captions: on|off, karaoke: [phrase]`
- `type` ∈ `intro | chapter | graph` for now (graph = NetworkGraph + GraphCamera); `custom: <KitComponentName>`
  escape hatch — the component must live in `packages/kit` (never code in the episode folder).
- **Anchors are words, never frames:** `at: "exporting a big report"` (phrase, first occurrence in that scene),
  `at: {phrase: "...", occurrence: 2, offset: -6}`, `at: scene_end`, `at: sim:report_done-14`.
- graph scenes: `nodes`, `layout`, `entrances`, `algorithm`, `traffic` (requests relative to anchors),
  `state_events`, `health_checks`, `camera: [{at, focus, zoom, dim}]`, `key_text`, `trace`, `sfx: [{at, sound}]`,
  `expect:` **story checks** evaluated after simulation (e.g. `no_request_to: {server: s1, between: [...]}`) — build fails if violated.
- intro: GlowOrbIntro props; chapter: ChapterTitle props.

## 2. `studio build <ep>` (`tools/studio.py build`)
Requires `storyboard/APPROVED` (unless `--draft`). Reads episode.yaml + specs + `build/alignment.json`,
resolves anchors → frames (lead/tail rules from WORKFLOW), runs the kit's TS `simulate()` (call a small Node
entry — no Python re-implementation of the algorithms), evaluates `expect`, computes captions cues,
writes `build/scenes.json` (+ `build/timeline.md` human summary: scene start/end, chapters, beat frames).

## 3. `SceneRenderer` in `packages/studio`
Reads `scenes.json`, sequences scenes (with transitions), maps `type` → kit components, adds captions, VO,
SFX, BGM, chapter hue. No per-episode TSX.

## 4. EP01 slice parity
Write specs for S02, S04, S08 from the current legacy storyboard + `frags.md` cues (apply REPORT-004B-feedback Q2:
S04 camera releases at "and clients only ever see one address"). Build + render slice **v3**.
Compare with v2: list every difference (beats now on exact words is expected). Then delete
`packages/studio/src/legacy/ep01/` and `tools/legacy-ep01/` **only after** the user approves v3 (leave them in place in this task).

## 4b. BGM level + ducking (REPORT-004B-feedback "BGM ducking" + "BGM level — second ear-check")
- In the kit's `BgmBed`: bed without VO ≈ −31 LUFS (−5 dB vs v2), under VO ≈ −45 LUFS, BGM ≥ 22 dB below VO while
  speaking; attack completes before the first word (alignment start − pre-roll); hold the duck through VO gaps < 2 s,
  release only on gaps ≥ 2 s. **Do not change SFX levels.** Unit test the hold/release rule.
- Measure and report (ffmpeg, stems rendered separately): BGM-only level outside VO, BGM level under VO, VO level,
  margin per scene, for v2 vs v3.
- Put both renders side by side for the user's ear review in the report's "For you to verify".

## 5. `docs/STORYBOARD-PLAYBOOK.md` — how Claude proposes a storyboard from the user's script
Inputs (script, BRIEF, alignment), kit catalog with scene types + when to use each, energy budget, camera rules,
chapter tint, SFX rules, sequence of checks; the APPROVED gate; what to ask the user. This is what every future
"storyboard this episode" task follows.

## Report sections
`## Spec schema` (with an annotated example) · `## Build` · `## SceneRenderer` · `## v2 vs v3` · `## Playbook` · `## Gaps for EP01 remaining scenes`
