# TASK-024 — EP02: "crisp" look, legibility pass, review fixes, pacing → draft v2 at full size

Status: todo — run next · Depends on: REPORT-023 · Report: `docs/reports/episode-2/REPORT-024.md`

Read first: `CLAUDE.md`, `docs/README.md`, `docs/STORYBOARD-PLAYBOOK.md`, `docs/claude-project/LESSONS-EP01.md`,
`docs/reports/episode-2/REPORT-023.md`, every `docs/reports/**/REPORT-*-feedback.md` (newest wins).

## Decisions (user, 2026-12-16, on REPORT-023)

Approved: all four recommendations (below, Steps 3–6). New feedback on the look:
> "a bit less colorful vibe … these colors are really good, but I feel it had less sharpness. It is kind of mist in this
> background. It is reducing the colorful vibe."
Screenshots the user sent: S10 table (ch.05), S03 graph (ch.01), S06 pie (ch.03). What Claude chat sees in them:
1. **The draft itself is soft**: `render --draft` = half size (960×540) at CRF 30, then upscaled by the player. Part of the
   "mist" is this, not the design. Judge sharpness only on full-size renders from now on.
2. **Haze layer**: `SeriesStage` key light (`intensity 0.55`, top-centre glow), `grain 0.07`, `vignette 0.5`, plus the chapter-tint
   glow wash over the whole frame. Together they lift the blacks and flatten contrast; the ch.05 muted gold glow looks muddy.
3. **Dimmed content**: non-focus table rows ≈ 0.45 opacity, grey mono row labels, translucent key dots, a flat mid-violet pie
   fill. Much of the frame sits at mid-grey, so the accent colours cannot pop.

## Step 1 — "crisp" look preset (opt-in, EP01 unchanged)

Add `look: crisp | classic` to `episode.yaml` (schema + template; default `classic`, so EP01 v8 renders identically — prove with
`render --explain-cache --dry-run` on EP01: all HIT). Set EP02 to `crisp`. Starting values, tune by eye on stills:
- Darker, cleaner base: key-light intensity 0.55 → ≈ 0.3 and smaller radius; grain 0.07 → ≈ 0.03; vignette 0.5 → ≈ 0.35.
- Chapter-tint glow: lower opacity and keep it near the top edge; it must not wash over content. Replace ch.05's muted gold with a
  clearer hue of the same family if it still looks muddy (no coral/red/orange tints; ask in the report if a hue changes).
- Content contrast: non-focus rows/labels ≈ 0.45 → ≈ 0.65; row labels brighter; key dots solid (no translucency); pie/zone fills
  more saturated with stronger pattern contrast; strokes crisp (≥ 3 px, no blur on edges).
- Keep meaning colours: teal = active/healthy, blue = structure, coral = failure only, brand violet only in brand moments.
Deliver an A/B before applying everywhere: **6 full-size stills, classic vs crisp side by side** (`renders\qa-look\`): S03 mod-2
moment, S06 crash, S09 vnodes, S10 table, S11 card, S12 recap. Then apply crisp to the whole EP02.

## Step 2 — render sharpness

- Final renders already use CRF 18; check the export bitrate is high enough for YouTube's re-encode of dark gradients (no banding
  in the glow). If banding shows on the stills, lower CRF for final or add a light dither in the gradient. Report the choice.
- The draft v2 in Step 7 is **full size** (not `--draft`), so the user judges the real sharpness.

## Step 3 — legibility pass (phone, LESSONS-EP01: text ≥ 32 px effective, strokes ≥ 3 px)

Fix everything the review measured at 18–28 px: ring/zone key dots, wedge percentages, server names in small slices, bar labels,
CompareTable row labels and cells, FlipCards answer lines. Check every scene at 640×360 and list anything still small.
S10 table: the row label "Keys moved when N changes" wraps to four lines in mono → shorter label ("Moved when N changes") and/or a
wider label column; no label wraps beyond two lines.

## Step 4 — neutral "miss" marker (S01, S03)

Moved/missed keys are drawn as coral ✗ chips while the narration says the servers are healthy. Add a neutral "miss" state for
cart/key chips (white/grey outline, no coral) and use it in S01/S03. Coral stays only on a real failure. S03: the leaving server is
shown "DOWN" in coral, but the script says it "leaves" → use a neutral "LEFT" badge (or "removed") without coral.

## Step 5 — S09 vnode labels

When the voice says "hashed many times, with a counter added to its name", show the point names ("Server 1.1", "Server 1.2" …) on
Server 1's points for ≈ 3 s, then fade to shapes only.

## Step 6 — pacing: sentence pauses

Keep voice speed 1.0. Set `episode.yaml` `sentence_pause: 0.25 → 0.4` (same for every scene), regenerate all narrated scenes,
`intake` + `align`, rebuild (anchors are words, so specs move with the audio). Report wpm per scene and the new runtime (expect
≈ +15 s). Fix any new speech-check / alignment issues as before.

## Step 7 — build + full-size draft v2 + review

1. `build --draft` (APPROVED does not exist yet) → story checks must all pass; empty-stage lint: no hold > 4.5 s.
2. Render **full size** → `renders\ep02-consistent-hashing-draft-v2.mp4`. Audio QA on the final mix as EP01.
3. Fresh-subagent review of the v2 frames: look ("does it look crisp and colourful, any haze?"), legibility at 640×360, teaching
   correctness. Fix clear findings; list the rest.

## Step 8 — docs, commit, cleanup

1. `ENGINE-CAPABILITIES.md` (`look:` key, miss marker, FlipCards lines), `LESSONS-EP01.md` add: "judge sharpness on full-size renders;
   trimming words does not lower wpm — speed and pauses do". Note in the report which Project files to re-upload.
2. `docs/README.md` TASK-024 row. `tsc` 0 errors, tests pass. Commit `TASK-024: ...`. Do not push.
3. Cleanup: delete `renders\ep02-consistent-hashing-draft.mp4` (half-size v1) after v2 exists; `renders\dev\` leftovers
   (`compare-A-B.png`, `task022\`, `old-scripts-task023\`) — list with sizes, then delete.

## REPORT-024 must include

1. Look: the A/B stills, final crisp values (table: setting, classic, crisp), any hue change, EP01 cache proof (all HIT).
2. Sharpness/bitrate decision.
3. Legibility: before/after sizes per element; anything still < 32 px effective.
4. Fixes from Steps 4–5 with stills.
5. Pacing: wpm per scene, runtime.
6. Story checks, lint, review findings (fixed / open).
7. **For you to verify** (absolute Windows paths): `renders\qa-look\` stills, draft v2 with timestamps worth checking.
8. **Cleanup** section. 9. Questions.

Gate: stop. The user watches draft v2 and writes `storyboard/APPROVED`. Next: TASK-025 = final build, render, export, upload package.
