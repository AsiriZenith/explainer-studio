# REPORT-022 — EP02: HashZones as a spec scene type + review fixes, NetworkGraph moved-keys counter, full voice
Task: docs/tasks/episode-2/TASK-022.md · Date: 2026-12-15 · Status: done (awaiting your voice-speed pick)

## Summary
- **`HashZones` (variant A, pie) is now a real `custom` scene type**: strict schema, `resolveCustomProps`, `timeline()` hook, word anchors, `expect:` story checks (same four as HashRing), tests. `HashRing` stays in the kit; `HashRoad` stays as code only (no schema).
- All 7 review fixes from REPORT-021 done (table below); the decided narration change (S09 "more than one neighbor") is made and the picture no longer shows the 35 / 65 totals at that moment.
- NetworkGraph gets a **simulation-driven "moved N / total" counter** (`show.moved_counter`) and a **`keys_moved` story check** for ipHash pool leave/join. S03's "three of the four" is true with the EP01 toy hash and a 4th user — **no script change**.
- Full Kokoro voice for S01, S03–S13 at **0.9**, intake + align clean (0 missing / 0 extra everywhere). Audition files for you to choose 0.9 vs 1.0.
- `tsc` 0 errors (kit, studio); kit tests **156 → 167 passed** (+6 in `zones.test.ts`, +5 in the new `moved-keys.test.ts`), 1 skipped (env-gated lint).

## 1. HashZones props and story checks
`type: custom, custom: HashZones, props:` (frames come from anchors; the build injects `hue`):
- `servers[{id, label, hash_name, hash_sep, vnodes, weight, active, at}]`, `keys` (list or `{prefix,count}`; design number 8), `events[{id, at, kind: crash|leave|join|setVnodes, server, vnodes, weight, sweep_at, point_at, arc_at}]`.
- Intro beats: `curl{line_at, at, dur}`, `seam_label`, `zero_off`, `key_label`, `areas{at}`, `rest_at`, `lookups[{key, at, show_at}]`.
- Panels: `names`, `pct_at`, `bars{at, off, back}`, `counter{at, event, pulses}`, `mod_n{at, event}`, `chip`, `focus[{server | '*' | [..], at}]`, `pulses[anchor | {at, server (rim trace), bars, label, dur}]`.
- `expect:` = `keys_moved`, `mod_n_moved`, `owner_of`, `arc_share` (windows are anchors). Build errors: unknown server, duplicate id, events < MIN_EVENT_GAP apart, lookup of a missing key, counter for a missing event, key shown after its arrow.
- Tests (`test/zones.test.ts`): registered + strict schema; anchors → frames + hue injected; the true 8-key story passes (crash moves 3, mod N 6, `a34` owned by Server 1, Server 1 holds 40–50 % before the crash); each wrong claim fails the build with the right message; timeline windows for seam / trace pulses; names stay put (`labelMids`).
- **Test count: 156 passed / 1 skipped before → 167 passed / 1 skipped after.**

## 2. Review fixes
| # | Fix | Status / how | Still |
|---|---|---|---|
| 1 | Name the key dot once | done: `key_label` shows "key" next to the first key that lands, fades after ~2 s | `task022\fix1-key-label.png` |
| 2 | Seam label | done: `seam_label` "0 … 99 meet here" with a tick at the top, replaces the "0" for good, fades after ~3 s | `task022\fix2-seam-label.png` |
| 3 | Counter text / timing | done: "consistent ring" and "mod N (old way)" captions; the **final number appears when the voice says it** (`counter.at` = the word "three"), only the pips fill afterwards, so no frame disagrees with the caption (`TICK` → `PIP`) | `task022\fix3-counters-mod-n.png` |
| 4 | Pulse rings, dashed split line | done: pulse rings and the dashed line are removed; the only markers left are the rim trace (5) and the bars box flash | — |
| 5 | "The arc behind it" | done: each owner's rim arc is drawn thick (10 px) over the wedge edge; `pulses: [{at, server}]` traces the arc in teal from the previous point to the owner's (S05: Server 3 "from the previous server", Server 1 "up to itself") | `task022\fix5-rim-trace.png` |
| 6 | Names stay put | done: `labelMids` keeps each name at the same spot until that spot is no longer inside the server's longest run; after a crash nothing jumps; S07's Server 4 name is inside its slice, and a slice too small for a name gets it outside the rim (Server 3 after the join) | (S07 frame checked in a scratch still, not saved) |
| 7 | Keys on the rim | done: key dots sit on the rim in every state, also after a crash | `task022\fix7-keys-on-rim-after-crash.png` |

Decisions from the task applied: S09 narration now ends "its small arcs pass to more than one neighbor." (script + visual hint edited); share bars fade out at "when a server fails" (`bars.off`) so no 35 / 65 shows (`task022\s09-crash-no-totals.png`).
Quiet holds > 4.5 s: not re-measured (the empty-stage lint needs the env-gated preview run, and the old preview dir was part of the cleanup). The new seam label, key label and rim traces add look-here beats in S04 / S05, the places that had the long holds.

## 3. NetworkGraph moved-keys counter (S01, S03)
- `network/queries.ts`: `poolMoves(schedule, eventIndex)` (users with a request before and after the pool event; `moved` = server changed) and `movedKeysAt(schedule, f)`. `show.moved_counter {at, event}` draws "moved N / total" above the LB; N counts a user once its first request after the change has landed elsewhere. `expect.keys_moved [{event, min, max}]` fails the build when the sim disagrees with the narration.
- **S03 numbers from the sim** (EP01 toy hash = octet sum): users 203.0.113.10 / .21 / .35 / .12 → sums 326 / 337 / 351 / 328; s3 leaves (mod 3 → mod 2): A, C and D move, B stays → **3 of 4** (EP01's three users alone would give 2 of 3). **Script unchanged**; the S03 storyboard needs a **4th user (User D, 203.0.113.12)**.
- **S01**: "almost every lookup misses" uses the same counter on a 3 → 4 pool. For the toy hash, a key stays only if sum mod 12 is 0, 1 or 2, so 9 of 12 residues move; the storyboard must pick 4 keys whose true count is 3 or 4 and set `expect.keys_moved` to that. Not rendered in this task (no S01 spec yet).
- Tests (`test/moved-keys.test.ts`): sim result 3 of 4, counter ticks and ends 3 / 4, no event → no counter, spec build passes for the true story and fails for "at least 4".

## 4. Voice
- Audition (S06, 95 words): **0.9 → 33.7 s = 169 wpm; 1.0 → 31.7 s = 180 wpm** (only about 6 % apart).
- Working default **0.9** (`episode.yaml` is set to 0.9; the earlier 1.0 line was overwritten). All 12 narrated scenes regenerated, replacing the temp S04–S09 audio. Total **1155 words, 392.7 s of audio**.
- wpm at 0.9: S01 171 · S03 167 · S04 173 · S05 **208** · S06 170 · S07 178 · S08 **188** · S09 **184** · S10 164 · S11 **181** · S12 174 · S13 173. Intake warns for S05, S08, S09, S11 (> 180). 0.9 is not slow enough for S05 (208 wpm): either lower the speed (0.8) or trim S05's script.
- Speech check: first run flagged S03 ("mod three" → heard "mod3", "mod two" → "mod2"), S10 ("partitioned" → "partition"), S11 ("arcs" → "arc"): ASR spelling, not wrong audio → `asr:` added to those three scripts (S03, S10, S11). Nothing was fixed with `say:`. **Lexicon entries added: none.**
- Alignment: 0 missing / 0 extra in all scenes; confidence 0.95–0.99; the "changed" words are only the ASR spellings above plus "timeout" (S01), "them → the" (S04), "cache → cash" (S07), "ModN" (S11 "mod N").
- **"mod N" pronunciation:** Whisper hears "ModN" (one word), so it is spoken as "mod en" or close to it. Decided by Whisper, not by ear: listen to S06 and S11; if it sounds wrong the fallback is `say: mod en`.

## 5. Total runtime estimate
Narration 392.7 s + intro card (S02, ≈ 6 s) + lead/tail ≈ 1.5 s × 13 scenes ≈ **≈ 7 min 10 s** (inside 5–8 min). At 0.8 it would be about 7 min 55 s.

## Decisions made (and why)
- Counter semantics changed from "ticks while the narration talks" to "shows the final number the moment the voice says it, pips fill after": the sim number can never disagree with the caption.
- Closing beat of S09 (decision 4): the bars are **not** brought back after the crash, because the honest final state is 35 / 65 and that contradicts "more even". The beat is `focus: '*'` at "neighbor" (all slices at full strength again), and the "more even" bars flash is earlier, while the 4-point bars are on screen. See Question 1.
- 4th user "User D" for S03 instead of changing "three of the four": the sim proves the line.

## Problems / risks found
- Pace: five scenes are above 180 wpm even at 0.9.
- The old TASK-021 previews (`preview-A-zones.mp4`, `preview-B-road.mp4`) are kept but stale: they use the old temp audio and the old S09 narration.
- The rim trace for a server with several slices (vnodes) draws only its longest arc, so S09 uses no server traces.
- The empty-stage lint was not re-run on the full preview.

## Questions for the creative director
1. S09 closing beat: OK without bars after the crash, or do you want the bars back at 35 / 65 with a different sentence?
2. Voice speed: 0.9 (current) or 1.0, or slower (0.8) for the fast scenes S05 / S08 / S09 / S11?
3. "mod N" spoken as "mod en": acceptable?
4. S03: OK to add a 4th user (User D) to the EP01 layout?

## Effort log
Reusable: the scene type + schema (works for any ring story), `labelMids`, the moved-keys query (any ipHash pool scene). One-off: the preview beats in `dev/ep02Preview.tsx`.

## For you to verify
1. Voice audition (listen to both, pick by ear): `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\audio\audition\S06-0.9.wav` and `...\S06-1.0.wav`. Good = clear, not rushed, "mod N" intelligible.
2. Stills (all in `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\dev\task022\`): `fix1-key-label.png` ("key" next to the first dot), `fix2-seam-label.png` ("0 … 99 meet here"), `fix3-counters-mod-n.png` ("consistent ring moved 3 / 8" and "mod N (old way) moved 6 / 8"), `fix5-rim-trace.png` (teal trace on the rim), `fix7-keys-on-rim-after-crash.png`, `s09-crash-no-totals.png`, `s09-closing.png`.
3. Intake: `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\build\intake.md` (pace and levels per scene).
4. Alignment: `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\build\alignment.md` (0 missing / 0 extra).
5. S09 narration: `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\script\S09-virtual-nodes.md` (ends "...more than one neighbor.").

## Cleanup
Deleted in `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\dev\` (as listed by the task; total ≈ 394 MB including my own scratch `p22\`, 66 MB): `p21\` 287 MB · `fresh-eyes\` 22 MB · `hashring-preview-draft.mp4` 6.6 MB · TASK-020 stills `still-1-lookup-sweep.png`, `still-2-crash-moved-keys.png`, `still-3-join-split.png`, `still-4-vnodes-level.png` (≈ 2.3 MB each) + `extra-curl.png`, `extra-modN-strip.png` (≈ 2.3 MB each) · `old-scripts-task020\` 16 KB. Kept until the EP02 storyboard is approved: `preview-A-zones.mp4`, `preview-B-road.mp4`, `compare-A-B.png` and the TASK-021 stills.

## Proposed next step
TASK-023: storyboard + build + draft render of all 13 scenes (S03 with User D, S01 with `keys_moved`, S04–S09 as `HashZones` specs with `expect:`).
