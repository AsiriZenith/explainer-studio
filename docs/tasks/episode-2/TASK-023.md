# TASK-023 — EP02: voice at 1.0 + script trims, storyboard all 13 scenes, draft build + render

Status: done · Depends on: REPORT-022 · Report: `docs/reports/episode-2/REPORT-023.md`

Read first: `CLAUDE.md`, `docs/README.md`, `docs/STORYBOARD-PLAYBOOK.md`, `docs/HANDOVER.md`, `docs/claude-project/LESSONS-EP01.md`,
`docs/claude-project/ENGINE-CAPABILITIES.md`, `docs/reports/episode-2/REPORT-022.md`, every `docs/reports/**/REPORT-*-feedback.md` (newest wins).

## Decisions (user, 2026-12-15, on REPORT-022)

- **Voice speed 1.0** (same as EP01), all scenes. Set `episode.yaml` voice `speed: 1.0`.
- REPORT-022 questions 1, 3, 4, decided by Claude chat as the default (the user may override in feedback):
  S09 closing without bars after the crash = OK; "mod N" spoken as "mod en" = OK if it sounds clear; S03 adds a 4th user (User D) = OK.

## Step 1 — trim the fast scenes, then voice at 1.0

At 0.9 these scenes ran S05 208, S08 188, S09 184, S11 181, S07 178 wpm; 1.0 is ≈ 6 % faster. Target **≤ 180 wpm** per scene.
1. Before generating, trim narration so the estimate at 1.0 is ≤ 180 wpm: S05 (≈ −18 %, about 15–17 words), S08 (≈ −10 %),
   S09 (≈ −8 %), S11 (≈ −6 %), S07 (≈ −5 %). Cut words, not ideas: keep one idea per sentence, keep every sentence that a
   visual beat or a story check depends on (counts, "nearly half", "about twice the share", "more than one neighbor").
2. `voice` for all narrated scenes at 1.0 → `intake` → `align`. Any scene still > 185 wpm: trim once more and regenerate that scene.
3. Speech check / alignment: fix with `asr:` / `say:` / lexicon as in TASK-022. Delete the audition files after the build uses 1.0.
Report the script diff and wpm per scene.

## Step 2 — storyboard all 13 scenes (`storyboard/`)

Follow `docs/STORYBOARD-PLAYBOOK.md` and LESSONS-EP01. Word anchors only, `expect:` checks wherever a number or owner is spoken.
- S01: NetworkGraph, cache-server hook, ipHash pool 3 → 4 with `show.moved_counter`; pick keys whose true count matches the
  narration ("almost every lookup misses") and pin it with `expect.keys_moved`. Database load visibly rises.
- S02: intro sting (EP01 settings).
- S03: EP01 S09 layout + **User D (203.0.113.12)**, hash chip `mod 3` → `mod 2`, counter "moved 3 / 4", `expect.keys_moved`.
- S04–S09: `HashZones` (variant A) with the TASK-022 props; 8 keys `a34…a41`; counts from the sim with `expect:`.
- S10: CompareTable "mod N" vs "hash ring" with focus row (rows as in the S10 visual hint).
- S11: FlipCards ×3, 90 f think-holds; **one visible beat per answer sentence** (empty-stage risk from EP01 S13).
- S12: StepList checklist, five ticks. S13: Outro (EP01 S15 layout, end-screen zone x ≥ 1200 free).
- `storyboard/decisions.md` for any change from the scripts' visual hints; `storyboard/REVIEW.md` with one line per scene for the user.
Do **not** write `storyboard/APPROVED`.

## Step 3 — draft build + render

1. `build --draft` → fix every story-check failure by changing specs, not checks. Lints: empty-stage (threshold 3.0 s; fix any
   hold > 4.5 s with one look-here beat, report the rest) and label collisions.
2. `render --draft` (half size) of the whole episode → `renders\ep02-consistent-hashing-draft.mp4`. Audio master with BGM as EP01.
3. Contact sheet per chapter + stills at each counter / owner claim.

## Step 4 — independent review (fresh subagent, whole draft)

Teaching correctness (picture = simulation; narration ↔ visuals), "can a newcomer follow it" (explain consistent hashing back
in 5 sentences from the draft alone), legibility at 640×360, pacing / quiet stretches, captions, chapter tints, coral only for
failure. Findings with timestamps; fix clear ones; list the rest.

## Step 5 — docs, commit, cleanup

1. `docs/README.md`: TASK-023 row; next = user approves scenes (`storyboard/APPROVED`), then TASK-024 = final build, render, export, upload package.
2. `tsc` 0 errors, kit tests pass. Commit as `TASK-023: ...`. Do not push.
3. Cleanup: delete `audio\audition\`; delete the stale TASK-021 previews (`preview-A-zones.mp4`, `preview-B-road.mp4`) and their stills
   once the draft exists (list each with its size before deleting); keep `compare-A-B.png`.

## REPORT-023 must include

1. Script diff + wpm per scene at 1.0 + total runtime.
2. Storyboard summary (one line per scene) + decisions.md changes.
3. Story checks (all pass?) and lint findings before/after.
4. Independent review findings (fixed / open) + the 5-sentence explanation verbatim.
5. **For you to verify** (absolute Windows paths): draft mp4 with exact timestamps worth checking, `storyboard\REVIEW.md`, contact sheets.
6. **Cleanup** section.
7. Questions.

Gate: stop. The user watches the draft and writes `storyboard/APPROVED`.
