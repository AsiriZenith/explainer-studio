# TASK-004B — Slice polish: graph camera focus, chapter tint, 40px label, sound

**Type:** kit features + re-render the slice. **Prerequisite:** TASK-004C done (run in `explainer-studio`).
**Output:** updated `_kit`, re-rendered `ep01-slice.mp4` (+ the previous render kept as `ep01-slice-v1.mp4`),
before/after stills, independent review, `docs/reports/REPORT-004B.md`
**Gate:** stop. Creative director compares v1 vs v2.

Decisions: `docs/reports/REPORT-004-feedback.md`.

## 0. Render environment (REPORT-004C-feedback)
- Make rendering in `explainer-studio` independent of `D:\video-shotcraft`: get Remotion's
  chrome-headless-shell into this repo's projects (retry the download, or `npx remotion browser ensure`).
  If it still stalls, stop and ask the user. Document the working command in `productions/ep01-load-balancer/README.md`.
- Commit `docs/reports/REPORT-004C-feedback.md` with the first commit of this task.

## 1. Graph camera focus system (main item — fixes visual monotony / review F12)
- New `_kit` component `GraphCamera` wrapping NetworkGraph: keyframes `{at, focus: nodeId[] | 'all', zoom, dimOthers}`
  → smooth 2.5D push-in/pull-back on the focused node(s), non-focused nodes/edges dim (e.g. 35%).
- Port the motion grammar from the library (read card + exact TSX first):
  `tension-camera-moves · pull-back-isolation` (vendor/video-shotcraft/demos/camera/tension-camera-moves/PullBackIsolation.tsx)
  and the PageCam camera math (`vendor/video-shotcraft/template/src/aifl/live/PageCam.tsx`: keyframe interpolation, layout-level zoom to keep text sharp — aesthetic rule Q2).
- Rules: ≤1 camera move per sentence; zoom ≤1.35; eases only (no snaps); text must stay sharp
  (no scaled-bitmap blur); captions and chapter label are **outside** the camera layer.
- Camera keyframes come from storyboard beats (`frags.md` → `scenarios.json`, `{{Sxx.Bn}}`), never typed in TS.
- Apply in the slice, proposed moves (adjust if a better beat exists, justify in the report):
  - S04: "That's the load balancer's job" → focus LB (push-in); "Every request arrives there first" → pull back to all.
  - S08: "A search is quick; exporting a big report is slow" → focus Server 1; "so new requests go to two and three"
    → focus Servers 2+3 (Server 1 dimmed); "When it frees up" → back to all.

## 2. Chapter tint (WORKFLOW "Chapter tint", option A — carried over from TASK-004 step 4a)
- `CHAPTER_HUES` in `_kit/src/theme/tokens.ts` (one per EP01 chapter + series default; cool/neutral
  range, **no coral/red/orange**). `SceneBackground hue` / `SeriesStage hue`; NetworkGraph orbs use the same hue.
- Hue comes from the chapter number in props/scenarios, not hard-coded per scene.
- Slice: S02 default · S04 chapter 02 · S08 chapter 03. Hue-strip QA still (S08 f330 in every hue) → check contrast.

## 3. Section label 40px
- ChapterTitle demote target → 40px (re-tune the scale so the 26f tween still lands cleanly). Check S08 sub-label still fits.

## 4. Sound (REPORT-004-feedback Q5)
- **BGM bed:** pick one track from `vendor/video-shotcraft/assets/audio/bgm/` (check `ATTRIBUTION.md` licence);
  −24 to −28 LUFS-ish under VO, ducked while VO speaks (reuse technical-story-engine's `music-ducking.ts` idea —
  read-only reference: `D:\my-works\video-lab\technical-story-engine\src\shared\audio\music-ducking.ts`).
- **SFX set (≤5 sounds):** soft pop (node appears), soft tick (request lands, first 3 only per scene), whoosh (mask-wipe),
  ink/pen (trace), subtle swell (intro). Source via `vendor/video-shotcraft/assets/scripts/sfx-source.py`
  (read `vendor/video-shotcraft/references/sfx-sourcing.md`; CC0 preferred) into `productions/_kit/public/audio/sfx/` with the credits file.
  Sound placement from storyboard SFX notes + beats (generated, not typed).
- Keep the two-pass render (video + audio + mux) and re-measure VO offset (must be 0f).

## 5. QA + review
- Before/after stills at the same frames for S04 and S08; contact sheets v1 vs v2.
- Independent review (fresh subagent): visual variety, focus moves vs narration, text sharpness during zoom,
  hue contrast, audio levels (VO always clearly above BGM/SFX), no teaching regressions.

## Report sections
- `## Camera focus` (keyframes per scene, beat/word each) · `## Chapter hues` (hex + strip path)
- `## Sound` (track + licence, SFX list + sources/licences, levels) · `## v1 vs v2` · `## Review findings` · `## Effort`
