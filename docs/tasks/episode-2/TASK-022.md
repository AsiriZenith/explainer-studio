# TASK-022 — EP02: HashZones (A) as a real scene type + review fixes, NetworkGraph moved-keys counter, full voice

Status: done · Depends on: REPORT-021 · Report: `docs/reports/episode-2/REPORT-022.md`

Read first: `CLAUDE.md`, `docs/README.md`, `docs/STORYBOARD-PLAYBOOK.md`, `docs/claude-project/LESSONS-EP01.md`,
`docs/reports/episode-2/REPORT-021.md`, every `docs/reports/**/REPORT-*-feedback.md` (newest wins).

## Decisions (user, 2026-12-15, after watching both TASK-021 previews)

- **Variant A "Zones" (pie)** is the EP02 view. Variant B "Road" is not used (keep the code, no schema).
- Open questions from REPORT-021, decided by Claude chat as the default (the user may override in REPORT-022 feedback):
  1. S09 crash 35 / 65: keep the honest sim result, but **change the narration**, not the scenario: say the small arcs go to
     "more than one neighbor", and drop "so no single one is flooded". Do not show the 35/65 bars at that moment (show which
     neighbors gain, not the totals).
  2. Weight beat with 8 points for Server 3 (exception to ≤ 4): OK.
  3. Quiet holds: fill only holds **> 4.5 s** with one look-here beat; holds ≤ 4.5 s of a clean picture are accepted.
  4. Add a closing beat at the end of S09 (all slices settle, bars at final state, short emphasis on "more even").
- Voice pace: the temp voice ran 180–222 wpm (above the 120–180 target). Audition **speed 0.9 vs 1.0** (below); the user picks by ear.

## Step 1 — HashZones as a spec scene type

Register `HashZones` as a `custom` component like HashRing: strict schema entry, `resolveCustomProps`, `timeline()` hook, word
anchors, tests. Same props style as HashRing where it fits (`servers`, `keys`, `events`, `lookups`, `bars`, `moved`, `mod_n`, `curl`).
Wire the TASK-020 story checks (`keys_moved`, `mod_n_moved`, `owner_of`, `arc_share`) to HashZones scenes. HashRing stays in the kit.

## Step 2 — review fixes (REPORT-021 §3 and §5)

1. Name the key dot once, the first time a key lands ("key" label that fades after ~2 s).
2. "0" and the end: label the seam once in S04 ("0 … 99 meet here"), then hide it.
3. Counter text: "mod N (old way)" next to the ring counter; numbers only tick **after** the voice says them (no mid-tick frames
   that disagree with the narration).
4. Remove the faint pulse rings and the dashed split line unless a beat needs them; if a split needs a marker, make it solid and labelled.
5. Pie wedges: make "the arc behind it" readable — draw the rim arc of the owner thicker than the wedge edge, and in S05 trace the
   rim from the previous server to the owner while the voice says "from the previous server up to itself".
6. Server names stay in place after a crash (no jump); S07 Server 4's name appears with its slice (place it outside the rim if the slice is too small).
7. Keys outside the pie (crash still): keys sit **on** the rim, never floating outside it.

## Step 3 — NetworkGraph moved-keys counter (S01, S03)

For `ipHash` pool `leave` / `join`: a "moved N / total" counter computed from the simulation, plus a `keys_moved` story check, so
S03's "Three of the four now point at a different server" and S01's "almost every lookup misses" come from the sim. Tests.
Verify S03's "three of four" with the EP01-style toy hash; if the sim gives another number, change the script and report the diff.

## Step 4 — full voice, intake, align

1. Voice audition: S06 at speed **0.9** and **1.0** → `audio\audition\S06-0.9.wav`, `S06-1.0.wav`; report wpm for each.
2. Generate all narrated scenes (S01, S03–S13) at **0.9** as the working default (the user may switch to 1.0; then regenerate).
   Replace the temporary S04–S09 audio.
3. `intake`, `align`; fix speech-check and alignment issues (lexicon / `say:` / `asr:`). Decide "mod N" pronunciation by ear
   ("mod en" fallback) and report it.

## Step 5 — docs, commit, cleanup

1. `ENGINE-CAPABILITIES.md` (HashZones row, NetworkGraph counter + check), `STORYBOARD-PLAYBOOK.md` (short HashZones section),
   `docs/README.md` (TASK-022 row; TASK-023 = storyboard all 13 scenes).
2. `tsc` 0 errors, all kit tests pass. Commit as `TASK-022: ...`. Do not push.
3. Cleanup in `renders\dev\`: delete `p21\`, `fresh-eyes\`, `hashring-preview-draft.mp4` + TASK-020 stills and
   `old-scripts-task020\` (list each with its size **before** deleting). Keep `preview-A-zones.mp4`, `preview-B-road.mp4`,
   `compare-A-B.png` until the EP02 storyboard is approved.

## REPORT-022 must include

1. HashZones props and story checks; test count before/after.
2. Each review fix: done / how (one line each) + a still for fixes 1, 3, 5, 7.
3. NetworkGraph counter: S01/S03 numbers from the sim; any script diff.
4. Voice: wpm per scene at 0.9, audition wpm 0.9 vs 1.0, speech-check and alignment results, lexicon entries added.
5. Total runtime estimate.
6. **For you to verify** (absolute Windows paths): the two audition files, the stills, `build\intake.md`, `build\alignment.md`.
7. **Cleanup** section (what was deleted, sizes).
8. Questions.

Gate: stop. The user picks the voice speed by ear. Next: TASK-023 = storyboard + build + draft render of all 13 scenes.
