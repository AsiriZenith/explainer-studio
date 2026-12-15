# TASK-021 — EP02: simpler consistent-hashing visuals (two variants) + preview with voice

Status: todo — run next · Depends on: REPORT-020 · Report: `docs/reports/episode-2/REPORT-021.md`
Replaces the earlier plan for TASK-021 (NetworkGraph counter + voice/align); that work moves to TASK-022 if EP02 continues.

Read first: `CLAUDE.md`, `docs/README.md`, `docs/claude-project/LESSONS-EP01.md`, `docs/reports/episode-2/REPORT-020.md`,
every `docs/reports/**/REPORT-*-feedback.md` (newest wins).

## Why

User feedback (2026-12-15) on the TASK-020 preview: **"really complicated to understand the context and explanation."**
This is the last try for the topic. If the new preview is still hard to follow, EP02 changes topic.
Diagnosis from the stills (`renders\dev\still-2-crash-moved-keys.png`, `still-4-vnodes-level.png`):
1. **No narration** in the preview, so the picture had to explain itself. It cannot.
2. **Too many labels at once**: 12 named keys, each with a shape, leader lines, a second "token" copy of moving keys,
   tick numbers, inner shape glyphs, server callouts. The eye does not know where to look.
3. **Abstract**: hash values 0–99 and "walk clockwise to the first point" ask the viewer to do the lookup in their head.
4. **Ownership is not visible as an area**: a server's arc is a thin tinted line, so "who owns what" must be decoded.
5. **Vnodes**: 24+ overlapping markers; tint strengths too close to tell apart.

## Design rules for both variants (non-negotiable)

- **One idea on screen at a time.** At most 3 server labels + 1 counter + the caption. No key names, no hash numbers
  (except "0" once in S04, then hidden), no leader lines, no duplicate copies of a key.
- **Ownership is an area**, written inside the area in big text ("Server 1"). Areas differ by **pattern + name**
  (solid / stripes / dots at different strengths of the chapter hue), never by hue alone. Coral = crashed only.
- **Keys are small unnamed dots** that take their owner's pattern-colour once assigned. 8 keys, not 12
  (re-run the scenario search from TASK-020 for 8 keys; numbers stay sim-driven and typical, report them).
- **Moving keys** glide inside the picture (no token copies) and get a short teal flash; keys that stay do nothing.
- **Vnodes**: show at most 4 points per server on screen; the bars carry the "more even" message (sim may still use 8 for the
  numbers if that is what the script states; say which in the report).
- Reuse `packages/kit/src/ring/` (sim, checks) unchanged where possible; only the view changes.

## Step 1 — Variant A: "Zones" (pie)

The ring is drawn as a **pie**: each server owns a slice from the previous server's point up to its own point, filled with
its pattern and its name in large text in the middle of the slice. Keys are dots on the rim.
- Lookup (S05): a key dot appears on the rim; a short clockwise arrow along the rim to the slice's server point; the dot takes
  the slice's pattern. Then the other 7 keys land at once, already in their slice's pattern.
- Crash (S06): the crashed slice flashes coral, its name is struck out, the neighbour slice clockwise **grows over it** (one
  smooth sweep), its dots take the neighbour's pattern with a teal flash. Counter "moved 3 / 8" vs strip "mod N: 6 / 8"
  (example numbers; use the sim's).
- Join (S07): a new point appears inside one slice; that slice splits; only those dots change.
- Uneven (S08): slices are visibly unequal; percentage written in each slice.
- Vnodes (S09): each server's slice breaks into ≤ 4 thin slices spread around the pie; the per-server share bars level out.

## Step 2 — Variant B: "Road" (straight line that wraps)

The ring is unrolled into a **horizontal road** (full width, y ≈ 520). Servers are labelled posts on the road; each server owns
the stretch of road **to its left** up to the previous post, shown as a patterned band under the road with its name in it.
Keys are dots on the road; the rule is "walk right to the next server". The last stretch wraps: an arrow from the right end
curves back to the left end (shown once in S04 with "the end joins the start", then a small wrap arrow stays).
Same beats as Variant A (lookup arrow to the right, crash: band of the next server extends left over the dead one, join: band
splits, uneven: bands of different length, vnodes: each server owns ≤ 4 short bands).
In S04, show the road curling into a circle once (one beat) to connect "ring" to the word, then unroll again.

## Step 3 — temporary voice for the preview scenes

The previous preview had no narration. Generate a **temporary** Kokoro voice (`af_heart`, 1.0) for S04–S09 with the current
scripts, update the scripts first if the visual changes need it (8 keys: change "four of twelve … eight of the same twelve"
etc. to the sim numbers, and keep S06 "Everyone else stayed put." instead of "Eight keys never noticed."). Run intake + align
for these scenes only (`--allow-missing-audio`). Mark the audio as temporary in the report; it may be regenerated later.
Also apply REPORT-020 review notes: S09 "about twice the share"; header "A server crashes" where the script says crashes.

## Step 4 — previews

Render **two previews**, same audio, burned-in captions, full size (1920×1080, not half): 
`renders\dev\preview-A-zones.mp4` and `renders\dev\preview-B-road.mp4`, each covering S04→S09 (≈ 3 min), beats anchored to
the aligned words (word anchors, not hand frames). Plus 3 stills per variant (lookup, crash, vnodes) and a side-by-side
contact sheet `renders\dev\compare-A-B.png`.
Run the empty-stage lint on these scenes and report findings.
Keep the old TASK-020 preview for comparison; do not delete it yet.

## Step 5 — fresh-eyes check (independent review)

Start a fresh subagent that has **not** read the scripts or this task. Give it only the two preview mp4s (or frames every
2 s + the captions). Ask it to explain consistent hashing back from each preview in 5 sentences, and to list the moments
where it was confused. Report both explanations verbatim. A variant passes only if the explanation is correct without help.

## Step 6 — docs, commit, cleanup

1. `docs/README.md`: TASK-021 row; note TASK-022 = NetworkGraph moved-keys counter + full voice/align if EP02 continues.
2. `tsc` 0 errors; kit tests pass. Commit as `TASK-021: ...`. Do not push.

## REPORT-021 must include

1. What changed from TASK-020 and why (one line per diagnosis point above).
2. The new 8-key toy scenario table (ring vs mod N on the same keys, per scene), and any script sentence changed (diff).
3. Fresh-eyes explanations for A and B, verbatim, with the confusion points.
4. Empty-stage lint findings.
5. Your recommendation (A, B, or neither) with the reason.
6. **For you to verify** (absolute Windows paths): both preview mp4s, the stills, `compare-A-B.png`, the `script\` folder.
7. **Cleanup** section (list `renders\dev\` contents and sizes; propose what to delete after the decision).
8. Questions.

Gate: stop. The user watches both previews and decides: continue with A or B, or drop the topic for EP02.
