# REPORT-002A — Persist storyboard tooling + apply REPORT-002 fixes
Task: docs/tasks/TASK-002A.md · Date: 2026-12-05 · Status: done (stopped at the gate)

## Summary
- **The generator is reproducible.** The missing `frags.md` and `timing.json` came from the original scratchpad, which still existed. Before the fixes, regenerating reproduced the current `script.md` and all 16 storyboard files **byte-for-byte**, and `timing.json` was identical.
- **One documented command sequence** (`timing.py → sim.py → sim2.py → gen.py`) regenerates everything. Paths are now relative to `docs/tools/ep01/`, the scripts run from any directory, and Python 3.12 is documented in the new `docs/tools/ep01/README.md`.
- **Both fixes were applied in the sources only**, then regenerated:
  - S09: every hash result now reads "mod → index → Server", including B, C and the mod-2 re-hash.
  - S13: the think-holds are now 90f, with a "Pause & think" cue.
- **Runtime 6:28.8 → 6:31.8** (+90f = +3.0s). Only S13–S15 move in episode time. S01–S12 timing is unchanged, and the S09 request table is unchanged.
- **New safeguard:** `frags.md` supports `{{Sxx.Bn}}` and `{{RUNTIME}}` placeholders. S13's `focusAt`/`flipAt` and S02's `runtime` prop now come from `timing.json`, so they updated themselves.

## Deliverables
- `docs/tools/ep01/frags.md` — recovered from the scratchpad; fixes and placeholders applied.
- `docs/tools/ep01/timing.json` — recovered, then regenerated.
- `docs/tools/ep01/README.md` — new.
- `docs/tools/ep01/timing.py` — the script folder is the default path; explicit arguments still work.
- `docs/tools/ep01/gen.py` — script-folder paths, a default output folder, the placeholder filler, the S09 key text, and the S13 VO note now computed.
- `docs/tools/ep01/narration.txt` — S09 B2/B3/B4 descriptions; S13 `[HOLD 90]` ×3 and hold notes.
- `docs/tools/ep01/timing.out`, `sim.out`, `sim2.out` — script outputs, kept as fixtures.
- Regenerated: `docs/episodes/ep01-load-balancer/script.md`, `storyboard/README.md`, `storyboard/S02-intro.md`, `S09-ip-hash.md`, `S13-interview.md`, `S14-recap.md`, `S15-next.md`. The other scene files were rewritten with identical content.
- Hand-edited (not generated): `docs/episodes/ep01-load-balancer/storyboard/decisions.md`, D18 and D28 (60f → 90f, "adds 9s", cue noted).
- `docs/README.md` — TASK-002A status → done. TASK-001 and TASK-002 were already marked done.
- `docs/reports/REPORT-002A.md` (this file).

## Tooling
**Files and how to regenerate:** see `docs/tools/ep01/README.md`. In short:

```bash
cd docs/tools/ep01
python timing.py > timing.out && python sim.py > sim.out && python sim2.py > sim2.out && python gen.py
```

`python gen.py <dir>` writes into another folder (it must contain `storyboard/`), for dry runs and diffing.

**Reproducibility check:**
1. The 5 files already in `docs/tools/ep01/` were byte-identical to the scratchpad copies (`cmp`).
2. Before the fixes, I ran `timing.py` and `gen.py` from `C:\` into a temp folder. `diff -r` against `docs/episodes/ep01-load-balancer/` showed **no differences**, apart from the non-generated `BRIEF.md`, `decisions.md` and `.gitkeep`. `timing.json` was identical to the original.
3. I repeated check 2 after adding the placeholders: still identical, because they resolve to the same numbers.
4. After the fixes I ran the sequence a second time: no changes (idempotent).

**Placeholders:** `{{S13.B2}}` is the scene-relative beat frame, and `{{RUNTIME}}` is the total runtime as m:ss. An unresolved `{{` stops `gen.py`.

## Changes applied

### Fix 1 — S09 "index → Server"
Sources: `narration.txt` (beats B2–B4), `frags.md` (hash-chip spec), `gen.py` (key text).

| Where | Before | After |
|---|---|---|
| B2 chip (A) | `326 mod 3 = 2 → Server 3` | `326 mod 3 = 2 → index 2 → Server 3` |
| B3 chip (B, C) | *(not specified: "B → s2, C → s1")* | `337 mod 3 = 1 → index 1 → Server 2` · `351 mod 3 = 0 → index 0 → Server 1` |
| B4 re-hash | `chip re-computes "mod 2"` | `326 mod 2 = 0 → index 0 → Server 1` (A) · `351 mod 2 = 1 → index 1 → Server 2` (C) · `337 mod 2 = 1 → index 1 → Server 2` (B) |
| Scene-end chip | `("… mod 2")` | `("… mod 2 → index → Server")` |
| script.md key text | `326 mod 3 = 2 → Server 3 (toy hash)` | `326 mod 3 = 2 → index 2 → Server 3 (toy hash)` |

The "toy hash" tag is kept. The frags spec now states the reason (0-based index, 1-based names).
All six results match `sim.out` lines 118–120 (326 → s3 / s1, 337 → s2 / s2, 351 → s1 / s2). No narration words changed, so S09 has the same 81 words, the same beat frames and the same request table.

### Fix 2 — S13 think-holds 60f → 90f + cue
Sources: `narration.txt` (`[HOLD 60]` → `[HOLD 90]` ×3, beat hold notes), `frags.md` (cue spec, `FlipCards` props as placeholders), `gen.py` (VO note computed from the `[HOLD]` markers).

| Item | Before | After |
|---|---|---|
| Think-holds | 3 × 60f = 180f | 3 × 90f = 270f |
| Cue | "Pause and think": ●●● dots | the words "Pause & think" (32px Inter `ink2`) above the ●●● dots (32px `ink2`), under the focused card |
| S13 duration | 1457f (48.6s) | 1547f (51.6s) |
| Beats B2…B7 (scene frame) | 164 · 380 · 656 · 848 · 1016 · 1268 | 164 · 410 · 686 · 908 · 1076 · 1358 |
| `FlipCards` focusAt / flipAt | [164, 656, 1016] / [380, 848, 1268] | [164, 686, 1076] / [410, 908, 1358] (computed) |
| VO note | "three 60f think-holds; captions are hidden there." | "three 90f think-holds; captions are hidden there and the "Pause & think" cue shows instead." |

## Diff summary

| Generated file | Changed? | Why |
|---|---|---|
| script.md | yes | Total 6:28.8 → 6:31.8 (11664 → 11754f); S13 row 48.6 → 51.6s; S13 holds 180 → 270f; S09 key text; S13 VO note |
| storyboard/README.md | yes | Total runtime; S13/S14/S15 start–end and S13 duration; "Interview corner" section 48.6 → 51.6s |
| S02-intro.md | yes | `runtime: '6:29'` → `'6:32'` (now `{{RUNTIME}}`) |
| S09-ip-hash.md | yes | Wording only (beats B2–B4, chip spec). Frames, episode times and the request table are unchanged |
| S13-interview.md | yes | Fix 2 (times, holds, cue, props) |
| S14-recap.md | yes | Episode times +3.0s (5:55.6 → 5:58.6 start); scene-relative frames unchanged |
| S15-next.md | yes | Episode times +3.0s (6:17.9 → 6:20.9 start); scene-relative frames unchanged |
| S01, S03–S08, S10–S12 | no | — |

This matches the expected change: about +3s, with only S13–S15 shifting in episode time. Section totals other than "Interview corner" are unchanged. The energy budget is unchanged.

## Decisions made (and why)
- **Recovered instead of rebuilt.** The original scratchpad still existed, so `frags.md` and `timing.json` are the true originals, not reconstructions. That made the byte-for-byte check possible.
- **Templated only S13's props and S02's runtime.** These were the only beat-linked numbers this task changes. Templating every scene would have widened the scope, and some matches may be coincidental (see risks).
- **Kept the S09 schedule notation (`A → idx 2 = s3`) for engineers.** The "index → Server" form applies to on-screen text, which is now spelled out per chip state.
- **Edited `decisions.md` D18/D28 by hand.** It is a hand-maintained decision log, not generator output. Only the policy text changed (60f → 90f, 6s → 9s); it contains no generated frame numbers.
- **The sims did not need re-running for correctness.** No simulated scene changed. I re-ran them only to save `sim.out`/`sim2.out` as fixtures for TASK-003.

## Problems / risks found
1. **Other `frags.md` props still hard-code beat frames.** A scan found numbers equal to beat frames in the props sections of S01, S03–S05 and S09–S14 (e.g. S09 `TitleStamp start: 855` = B5, S14 checklist frames = B2–B7). They are correct today, but they would go stale if narration before them changes.
2. **The sim start frames are coupled to beats by hand.** For example, S09 `rA1` starts at B2 = 243. The tables are pasted from `sim.out` into `frags.md` manually. This step is documented in the tools README.
3. **S09 chip readability.** In B3 the chip would change every 18f (five requests), and in B4 every 36f. A string like `351 mod 3 = 0 → index 0 → Server 1` cannot be read in 0.6s. TASK-003/004 needs a display rule (see Q1).
4. **Pre-existing inconsistency, not fixed:** the S13 B1 beat says cards are 480×620, but the S13 layout section says 520×600 (see Q2).

## Questions for the creative director
1. **S09 hash chip in B3/B4:** (a) stack all results as a small list under the LB, or (b) animate only A's result and show B and C as compact `B → index 1 → Server 2` lines? I recommend (a), a three-line list that holds.
2. **S13 card size:** use 520×600 from the layout section, and correct the B1 description to match it? (I recommend yes.)
3. **Placeholder rollout:** should I convert the remaining beat-linked props (risk 1) to `{{Sxx.Bn}}` placeholders the next time the storyboard is regenerated, or as the first step of TASK-003?

## Effort log
- Read docs and compare the tools against the scratchpad: ~5 min. Reusable.
- Recover files, run the reproducibility check, change paths and add placeholders: ~10 min. Reusable for every future episode (`docs/tools/epNN/`).
- Apply the fixes in the sources, regenerate and diff: ~10 min. One-off content; the method is reusable.
- Tools README and this report: ~10 min.
- Two edits made through inline Python broke on string escaping and were redone with plain file edits. No effect on the outputs.

## Proposed next step
Approve this report (and answer Q1–Q3). Then run **TASK-003** (NetworkGraph spike + `_kit` foundation), using `docs/tools/ep01/sim.out` and `sim2.out` as the reference oracle for `simulate()`.
