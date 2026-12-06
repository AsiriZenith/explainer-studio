# REPORT-002B — Beat-linked numbers generated (VO re-time safe)
Task: docs/tasks/TASK-002B.md · Date: 2026-12-05 · Status: done (stopped at the gate)

## Summary
- **No beat-derived number in `frags.md` or the sims is typed by hand any more:**
  - Frames are `{{Sxx.Bn}}` or `{{Sxx.Bn±k}}`.
  - Simulated numbers are `{{sim:Sxx.key}}`.
  - All nine request/check tables are `{{table:…}}`, rendered by `gen.py` from new `sim.json` / `sim2.json`.
  - The same placeholders now work in `narration.txt` beat descriptions, which had 16 hand-pasted sim frames (e.g. "ring completes at f699").
- **The sims read their request start frames from `timing.json`.** Each scenario defines its traffic as beat + fixed offset (e.g. S08 `r5 = B4 + 36`). Each scenario also ends with **story checks** (e.g. "LC must avoid the busy s1"). If a re-time breaks the narrated story, the run stops instead of silently writing a different story.
- **One command:** `python docs/tools/ep01/regen.py`. It also accepts `--timing <file>`, so a VO-timed `timing.json` can drive everything.
- **Verify (a) passed:** with current narration, every generated doc is byte-identical to the previous version except the S13 B1 card size (480×620 → 520×600). Frames, words and triggers in `timing.json` are identical. A second run changes nothing.
- **Verify (b) passed:** S08 × 1.15 moves S08's table, props, descriptions and episode times consistently. No stale number is left, S01–S07 are identical, and S09–S15 change only in episode times. The least-connections story still holds.

## Deliverables
- `docs/tools/ep01/sim.py`:
  - Inputs are now read from `timing.json`.
  - Writes `sim.json`.
  - Adds story checks.
  - New S03 (crash) and S09 (request + session) sims, replacing the hand-written S03 outcome and S09 table.
  - The stale S01/S12 copies are removed (see Decisions).
- `docs/tools/ep01/sim2.py`: inputs read from `timing.json`, writes `sim2.json`, story checks, structured S01 rows.
- `docs/tools/ep01/gen.py`:
  - New `[data-dir]` argument.
  - New placeholders: `±k`, `sim:`, `table:`.
  - Nine table renderers.
  - Fills placeholders in beat descriptions too.
- `docs/tools/ep01/frags.md`: placeholders everywhere a number is beat- or sim-derived (list below).
- `docs/tools/ep01/narration.txt`: 16 description numbers converted to placeholders, and the S13 B1 card size fixed.
- `docs/tools/ep01/regen.py` (new): the single command.
- `docs/tools/ep01/retime_test.py` (new): the reusable re-time test.
- `docs/tools/ep01/README.md`: rewritten from "Files" down. It covers placeholders, the one command, re-timing, story checks and the test. The manual "coupling" steps are removed.
- Regenerated fixtures: `timing.json` (descriptions now contain placeholders), `timing.out`, `sim.out`, `sim2.out`, plus the new `sim.json` and `sim2.json`.
- Regenerated docs: `docs/episodes/ep01-load-balancer/storyboard/S13-interview.md` is the only file whose content changed. The others were rewritten identical.
- `docs/README.md`: TASK-002B → done.
- `docs/reports/REPORT-002B.md` (this file).

## Conversions

### `frags.md`
| Scene | Literal → placeholder |
|---|---|
| S01 | Generator `15 / 10 / 30 / 0.9 / 420 / 31` → `sim:S01.start/min_i/base/decay/end/n` · table → `table:S01` · state checks `235/247/367/four/(r23…r31)` → `sim:` facts · `dimFrom` and `TitleStamp.start 387` → `S01.B5` |
| S03 | `20 + 40k`, `k=0…21`, `860` → `S03.B1` + `sim:` facts · scale `f428` → `S03.B3` · down `f656` / rule `≥ 656` → `S03.B4` · served/failed ranges and `7 ✗` → `sim:S03.*` · `dealAt [212, 428, 860]` → B2, B3, B5 |
| S04 | glide/draw `f128` → B2 · `s3 f140` → `B2+12` · `lb f368`, `f368–f400` → B4, `B4+32` · table → `table:S04` (trigger word from timing) · `f872` → B8 · `≈ f924` → `B8+52` · MarkerUnderline 272 → B3 · TraceCallout 812 → B7 · MaskWipe 872 → B8 |
| S05 | `startAt 92` → B2 |
| S06 | table → `table:S06` (trigger words from timing) · `2/2/2 … f459` → `sim:S06.counters`, `S06.B6` |
| S07 | table → `table:S07` · counters and `f413` (×2) → `sim:` · `f15`, `f123` → B1, B2 |
| S08 | table → `table:S08` · ring `480f` → `sim:S08.report_service` · `60f` → `sim:S08.short_service` · "r4 and r7" → `sim:S08.rr_busy` · `f699` → `sim:S08.report_done` |
| S09 | table (incl. the pool-event row) → `table:S09` · `f591` (×2) → B4 · TitleStamp 855 → B5 |
| S10 | `f140 / 60f / 24f` → B2, `sim:` · `f416 / f968` → B3 / B7 (×2) · checks table → `table:S10.checks` · `60 + 40k … 1060` → `sim:` · requests table → `table:S10.requests` · assertions `[524, 1064)`, "one (r11)" → `sim:` · TraceCallout `r11`, 704, `f496`, `f750` → `sim:`, B5, `sim:`, `B5+46` |
| S11 | reveal `164/440/512/704/896` → B2–B6 · footer 980 → B7 |
| S12 | `464 and 494` → `sim:` · `enters f284` → B3 · failover sentence (`440, 284, 30, 464, 494, 500, 6`) → B4, B3, `sim:` · `40 + 36i … 796` → `sim:` · table → `table:S12` · assertions `f440 / f500 / 2` → B4, `sim:` · props heartbeat/entrance/crash `284 / 30 / 6 / 284 / 440` → B3, `sim:`, B3, B4 · TraceCallout 152 → B2 |
| S13 | already done in 002A (`focusAt` / `flipAt`) |
| S14 | `itemAt [74 … 542]` → B2–B7 |

### `narration.txt` beat descriptions
| Scene | Literal → placeholder |
|---|---|
| S01 | `30f → 10f`, `f235`, `f247`, `f367`, "3 more" |
| S08 | `480f`, `60f`, `f699`, `f741` |
| S10 | `40f`, `f60`, `60f`, `24f`, `@440`, `f464`, `@500`, `f524`, `r11`, `f460`, `f496`, `f968`, `@980 and @1040`, `f1064`, `r26`, `f1078` |
| S12 | `36f`, `30f`, `f284`, `f440`, `@464`, `@494`, `r12, r13`, `f500` |

**Left literal on purpose:**
- Layout px and font sizes.
- Fixed component timings: GlowOrbIntro 170f and still from f145, ChapterLabel `demoteAt: 36`, 15f fade, VIP slide 20f.
- Scenario constants: service 60f, hop 18f, heartbeat every 30f, request spacing 14/18/20/24/40f, capacity/queue 4, weights, IPs and hash sums.

A scan of the sources against every beat frame and sim value found only these.

## Scenario definitions (sim inputs, all from `timing.json`)
| Scene | Traffic / events |
|---|---|
| S01 | first request at B1; flood stops at B5+33; parameter search aims the first queue at B3 and the first 503 badge (arrival+6) at B4+6 |
| S03 | every 40f from B1 while ≤ B5; server down at B4 |
| S04 | 6 requests from B6, 20f apart |
| S06 | B2, B3, B4, B5, B5+24, B5+48 |
| S07 | 8 requests from B3, 14f apart |
| S08 | report at B2 with service sized to finish at B5−24; r2/r3 at B3+48/+96; r4–r7 at B4+0/36/84/120; r8 at B5 |
| S09 | A at B2; B, C, A, B, C from B3, 18f apart; s3 leaves at B4; A/C/B at B4+60/96/132 |
| S10 | checks from B2 every 60f; crash B3, recover B7; requests every 40f from B1+40 while ≤ scene end − 70 |
| S12 | LB 2 + heartbeat at B3; LB 1 fails at B4; requests every 36f from B1+20 while ≤ scene end − 66 |

## Verification

**(a) Current narration.** Ran `regen.py` into a temp folder, then for real, and compared with a snapshot taken before the task:
- `diff -r` shows exactly one changed file, `S13-interview.md`. It has two changed lines, both the B1 description: "(480×620)" → "(520×600)", in the narration and in the beat list.
- `timing.json` frames, words and triggers are identical; only 16 descriptions now hold placeholders.
- `sim2.out` is identical apart from line endings (CRLF → LF).
- `sim.out` is identical in every shared section (S04, S06–S10). It gains the S03 and S09-request traces and loses the stale S01/S12 copies.
- A second run changes nothing.

**(b) Synthetic re-time** (`retime_test.py S08 1.15`). All S08 beats and the S08 length were scaled by 1.15 in a copy of `timing.json`:
- Beats: B1 15→17, B2 183→210, B3 303→348, B4 531→611, B5 723→831.
- Scene length: 849→976f (+127f). Runtime: 6:31.8 → 6:36.0.

| Check | Result |
|---|---|
| 28 old S08 timing/sim numbers must not survive in the new S08 file | **none left** (849 reappears only as the new r8 decision, 831 + 18) |
| S08 request table | all rows moved. Report 210 → done 807 (service 561); r2–r7 go to s2/s3 only; r8 → s1 at decision 849. Same story. |
| S08 props / text / beat descriptions | ring "561f", "completes at f807", "r8 goes to s1 (f849)", SFX "(f807)" |
| S08 episode times | 2:17.8–2:50.3; beat times moved |
| S01–S07 | byte-identical |
| S09–S15 | only episode-time cells changed (+4.2s) |
| S02 runtime prop, README, script.md totals | 6:32 → 6:36; 11881 frames |

The first test run caught three stale numbers (480, 699, 741). They came from the beat descriptions in the old `timing.json`, which had not yet been regenerated. After the real regen the test passed. This is the failure mode the test exists for.

## Decisions made (and why)
- **Sim facts and tables, not text parsing.** Every sim scene writes `rows` + `facts` to JSON, and `gen.py` renders the tables. The renderers reproduce the hand-written compressed forms exactly, e.g. S10's `r13–r25 | 540…1020 | … | s2 skipped (down from f524)` and the S01 "(first)" / "(queue 4/4)" / "(scene cuts at 549)" notes. That is why the docs are byte-identical.
- **Story checks in the sims.** Re-timing moves frames, but the scenarios use fixed offsets, so a big re-time can change outcomes, e.g. least connections picking s1 early. A silent change would put a different story under unchanged narration. The checks stop the run instead.
- **The S08 report's service is derived from B5−24**, not kept at 480f. With a fixed 480f, a 1.15× stretch would free s1 before r7 and break the narration "server one is stuck…". Tied to B5, it keeps "When it frees up" true.
- **S07 "pulse at B4 ≈ f413"** uses the last arrival (413), as before. B4 is 411, so changing it would break the "identical" check. A story check requires B4 to be within 12f of the last arrival.
- **S01 "100% from f235":** the server first fills at f208 but drops back. The fact is defined as the last fill before the first queued request, so it matches the storyboard's meaning ("onward").
- **Removed the stale S01/S12 sections from `sim.py`.** They were older versions with different results (S01 74 requests and first fail 287; S12 takeover 524 and LB 2 continuing the rotation). They contradicted the storyboard, which follows `sim2.py`. Left in, they would be a wrong oracle for TASK-003. `sim2.py` stays the only S01/S12 source.
- **The re-time test scales the scene length too**, not only the beats. That makes later scenes shift, as a real VO re-fit would, so "episode times move consistently" is actually tested.

## Problems / risks found
1. **The scratch formula line does not survive a real re-time.** "lead 15f + 67 words × 12f + tail 30f = **976f**" is wrong arithmetic under the synthetic test, because the frames no longer come from the word rule. A VO-driven `timing.json` needs `gen.py` to print a VO-based timing line instead, e.g. "VO 26.1s + lead/tail". That is a Phase 5 item; the test ignores that clause on purpose.
2. **Fixed offsets are a choice.** Spacing inside a beat (e.g. S09's 18f train, S08 r5 = B4+36) stays fixed when narration stretches. That is right for readability, but it can make traffic look sparse under a slower VO. The story checks catch broken outcomes, not pacing.
3. **Beat descriptions live in `timing.json`.** A future VO-timing tool must carry them over (or `gen.py` could read them from `narration.txt`). If it writes old descriptions, stale literals come back; `retime_test.py` would show this.
4. **`timing.out` / `sim*.out` encoding and line endings changed.** They are now UTF-8 with LF; before, `timing.out` was cp1252 and `sim2.out` was CRLF. The content is the same.

## Questions for the creative director
1. Approve removing the stale S01/S12 sections from `sim.py`, so `sim2.py` is the only oracle for S01/S12 in TASK-003?
2. S08: keep the report's service tied to B5−24 (it stays "busy until just before 'When it frees up'"), rather than a fixed 480f?
3. Phase 5: when real VO exists, should `gen.py` show VO-based timing lines (and should it read beat descriptions from `narration.txt` instead of `timing.json`)? This could be part of the TASK-004 scratch-VO re-fit.

## Effort log
- Read docs, tools and fixtures, and map every literal to its beat or sim source: ~15 min. The method is reusable per episode.
- Sim rewrite (inputs, JSON, story checks, S03/S09 sims): ~20 min. Reusable pattern; the scenarios are per episode.
- `gen.py` table renderers and placeholders: ~20 min. The renderers are EP01-specific, but the placeholder engine is reusable.
- Source conversion via asserted replace-once script, verification (a), re-time test, fixes: ~20 min. `regen.py` and `retime_test.py` are reusable as they are.
- README + this report: ~10 min.
- Hiccups: Windows cp1252 stdout broke on ✓/→ (fixed with UTF-8 stdout); one false "S01 full at f208" (fixed, see Decisions); the test's first run flagged S02 wrongly (a test bug, fixed).

## Proposed next step
Approve this report and answer Q1–Q3. TASK-003 (NetworkGraph spike) can use `sim.json` / `sim2.json` as its machine-readable oracle instead of `sim.out`. TASK-004's scratch-VO re-fit then becomes: build a VO `timing.json`, run `regen.py --timing …`, then `retime_test.py`.
