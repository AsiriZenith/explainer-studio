# TASK-020 — EP02: HashRing component spike (sim + view + story checks) + script fixes

Status: todo — run next · Depends on: REPORT-019 (scripts reviewed) · Report: `docs/reports/episode-2/REPORT-020.md`

Read first: `CLAUDE.md`, `docs/README.md`, `docs/STORYBOARD-PLAYBOOK.md`, `docs/claude-project/LESSONS-EP01.md`,
`docs/claude-project/ENGINE-CAPABILITIES.md`, every `docs/reports/**/REPORT-*-feedback.md` (newest wins),
`D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\script\` (S03–S12).

## Goal

Build the one big gap of EP02: a **HashRing** custom component driven by a deterministic simulation, with story checks,
so chapters 02–04 (S04–S09) can be storyboarded. Fix the toy numbers the scripts depend on, and apply the agreed script edits.
Not in scope: voice, intake/align, storyboard specs for EP02, full render, NetworkGraph changes (moved-keys counter for
S01/S03 = TASK-021), git push.

Decisions (user, 2026-12-15, on REPORT-019):
- US spelling everywhere ("neighbors").
- "mod N" pronunciation: decide after the voice audition (no lexicon entry now).
- BGM: keep EP01's bed.
- Toy ring: 3 servers, 12 keys. **All counts in the scripts come from the simulation**, never hand-picked.

## Step 1 — ring simulation (pure, `packages/kit/src/ring/`)

- `simulateRing(input)`: toy hash 0–99 (deterministic, documented, labelled "toy hash" on screen like EP01 D7);
  servers with names, `vnodes` (default 1) and optional `weight` (= more vnodes); keys with names;
  events over time: `crash`, `leave`, `join`, `setVnodes`. Output per frame/window: ring points, arcs (owner, start, end),
  key → owner, moved keys per event, arc share and key count per server.
- Owner rule: first point clockwise from the key's hash (wrap 99 → 0). Ties documented.
- Also compute, **on the same 12 keys**, the `mod N` result for the same change (e.g. 3 → 2 servers), so S06 can
  compare ring vs mod N honestly.
- No `Date.now` / `Math.random`. Unit tests: wrap-around, crash moves only the dead arc, join moves only one slice,
  vnodes even out shares, weight doubles points.

## Step 2 — choose the toy scenario (numbers for the scripts)

Pick server names, key names and the hash so that the story reads clearly **and** is typical, not cherry-picked:
- S05: 12 keys spread over all three arcs.
- S06 (crash): the removed server's arc holds roughly 1/3 of the keys (≈ 4 of 12, close to 1/N). Report the ring count
  and the mod N count on the same 12 keys (mod 3 → mod 2).
- S07 (join): the new server takes one slice; report the count (≈ 1/(N+1)).
- S08 (uneven, 1 point per server): one server owns "nearly half" the ring; report the % share per server.
- S09 (vnodes, e.g. 8 per server): report the share spread before/after; a weight-2 server gets ≈ double; on a crash its
  arcs spread to ≥ 2 different neighbors.
Put the chosen numbers in a table in the report. If a sentence in a script no longer matches, change the script (Step 5).

## Step 3 — HashRing view (`packages/kit/src/custom/HashRing.tsx`)

Registered custom component (schema entry, `resolveCustomProps`, **`timeline()`** hook, tests), on the series look:
- Ring with 0 / 25 / 50 / 75 tick labels and a "toy hash" tag; optional intro beat: number line 0–99 curls into the ring (S04).
- Server points: identity by **label + shape** ("Server 1/2/3", vnode tags "#1 #2 …"), not by hue. Teal = healthy,
  coral = crashed only. Arcs use the chapter tint at different strengths + an owner label.
- Key dots with names; lookup beat = a clockwise sweep from the key to its owner, then the key tags the owner.
- Event beats: crash (thud), point fade, arc merge, moved keys glide clockwise, "stay" pulse on the unmoved keys;
  join (pop), arc split.
- Panels (optional, props): per-server load bars (key count or arc share), moved-keys counter ("moved 4 / 12") and a
  mod N comparison strip ("mod N: 8 / 12").
- Every beat is anchored to a word (scene spec `at` anchors), like NetworkGraph. Phone legibility: text ≥ 32 px effective,
  strokes ≥ 3 px, nothing below y 860. Label layout must not put a key label on a point/chip (reuse `labelLayout` ideas).

## Step 4 — story checks (`expect:` for HashRing scenes)

- `keys_moved{event, min, max}` and `mod_n_moved{event, min, max}`
- `owner_of{key, server, window}`
- `arc_share{server, min, max, window}`
Each fails the build when the picture would teach something wrong. Tests for pass and fail cases.

## Step 5 — script edits (agreed on REPORT-019)

In `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\script\`:
1. **S06**: use the Step 2 numbers, ring vs mod N on the **same 12 keys**, e.g. "In this toy ring, four of twelve keys moved.
   With mod N, eight of the same twelve would have moved." (real numbers from the sim). Replace "the database barely notices"
   with "the database stays calm" (no "noticed … notices" repeat).
2. **S07 / S08 / S09**: adjust any count or "nearly half" so it matches the sim.
3. **S10**: "so a crash loses no data" → "so losing one server does not lose its keys".
4. **S12**: "Consistent hashing powers caches and databases" → "Consistent hashing is used in caches and databases".
5. **S02** `> onscreen:` chapter list: add "In the real world" (6 chapters).
6. US spelling in all scripts ("neighbours" → "neighbors", any other UK spellings).
Re-count words per scene. Report a diff of every changed sentence.

## Step 6 — dev preview (no episode build)

A dev composition (in `packages/kit/src/dev/`, not in the episode) that plays the S05 → S06 → S07 → S09 beats on fixed frames,
rendered as a short draft mp4 (half size is fine) + 4 stills: lookup sweep, crash with moved keys, join split, vnodes level.
This is for the user to judge the look before storyboarding.

## Step 7 — docs, commit, cleanup

1. `ENGINE-CAPABILITIES.md` (HashRing row + new `expect:` checks) and `docs/STORYBOARD-PLAYBOOK.md` (short HashRing section).
   Note in the report that `ENGINE-CAPABILITIES.md` must be re-uploaded to the Claude Project.
2. `docs/README.md`: TASK-020 row.
3. `tsc` 0 errors, all kit tests pass.
4. Commit as `TASK-020: HashRing ...`. Do not push.

## REPORT-020 must include

1. Ring sim design + toy hash definition.
2. **Toy scenario table**: per scene the counts / shares from the sim (ring and mod N), and the script sentence they support.
3. HashRing props and beats; story checks added; test count before/after.
4. Script diff (every changed sentence) + new word count per scene and total.
5. **For you to verify** (absolute Windows paths): the draft preview mp4, the 4 stills, the `script\` folder.
6. **Cleanup** section.
7. Questions (e.g. vnode count on screen, colour/shape choice for servers).

Gate: stop. The user watches the preview and approves the look. Next: TASK-021 = moved-keys counter for NetworkGraph
(S01/S03), voice + intake + align, then storyboard for all 13 scenes.
