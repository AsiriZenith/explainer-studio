# TASK-011 — EP01 complete: kit components, full build, first full cut

**Type:** kit features + full render + review + export. **Prerequisite:** user approved scenes in
`storyboard/APPROVED` (ideally `all`) and chose a BGM bed in `episode.yaml`. Run in `explainer-studio`.
**Output:** components, `renders/final/ep01-load-balancer-vN.mp4` (+ srt, chapters, thumbnails, manifest),
independent review, `docs/reports/REPORT-011.md` · **Gate:** stop — the user watches the full cut.

## 1. Components (from REPORT-010's build list; read the card + exact demo TSX first for library-based ones)
- NetworkGraph extensions: (a) direct mode + capacity/queue/503 + load bar (S01, S03); (b) ipHash pool change +
  session/cart markers + stacked hash chip (S09); (c) LB failover: standby LB, heartbeat, VIP chip (S12).
  Unit + story tests for each (oracle fixtures in `packages/kit/test/fixtures` where they exist).
- TitleStamp (paper-title-card), PillDeal (doc-park-left-pill-deal), StepList (list-reveal), CompareTable (gap),
  FlipCards (card-flip-reveal) with think-hold cue, recap checklist, outro (GlowOrbIntro variant "Next: Consistent Hashing").
- All on the series look (dark, chapter tint, Inter/JetBrains Mono, 40px label), captions outside camera.

## 1a. Decisions from REPORT-010-feedback
- Failure "thud" SFX (one CC0 sound, subtle; S01 first 503, S03 crash, S09 pool removal, S10 DOWN, S12 LB 1 fails).
- CompareTable "focus row" for S11 (narrated row bright, others ~0.45, all bright at the footer).
- Chapter 7 is "Interview corner" (episode.yaml updated). `storyboard/APPROVED` = `all`.
- If `audio/S11.mp3` changed (user may regenerate for the NGINX pronunciation), re-run intake + align first.

## 1b. BGM (REPORT-009-feedback Q2)
- `episode.yaml` bed = `calm-lofi-ambient`. Fix the loop seam dip (its first ~seconds are ~10 dB quieter): add a
  `loop_start`/trim option to the bed (loop from the body, not the intro) and verify no dip at any seam over the full episode.
- After the main export, render an **audio-only A/B variant** with `g-eazy-nba-type` (same levels/ducking; video
  chunks reused from cache) and export it as `…-vN-bgmB.mp4`. The user picks by ear.

## 2. Build + render
`studio build ep01-load-balancer` (no `--draft`) → fix every story-check failure by changing specs, not checks.
`studio render` (chunked, cached). Iterate per scene with `--scenes`. QA stills + contact sheets per chapter.

## 3. Independent review (fresh subagent, whole episode)
Teaching correctness (picture = simulation; narration ↔ visuals), legibility at 1080p and on a phone-sized
downscale (640×360 still check), pacing / quiet stretches, energy budget, audio margins, chapter tint, brand leakage,
captions. Findings with timestamps; fix clear ones; list the rest.

## 4. Export
`studio export` → first full cut. Check chapters.txt (≥3, each ≥10 s), SRT, thumbnails.

## 5. Cleanup (REPORT-009-feedback)
Delete the old slice renders (`renders\ep01-slice-v1/v2/studio/v3.mp4`, `renders\qa\v*`) after the full cut exists.

## Report sections
`## Components` · `## Story checks` · `## Review findings` · `## Render timings` · `## Exports`
· `## For you to verify` (final mp4 path + exact timestamps worth checking) · `## Cleanup`
