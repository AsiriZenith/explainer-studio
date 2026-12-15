# REPORT-023 — EP02: voice at 1.0, storyboard (13 scenes), draft build + render, independent review
Task: docs/tasks/episode-2/TASK-023.md · Date: 2026-12-15 · Status: done (awaiting your review; `storyboard/APPROVED` not written)

## Summary
- Voice regenerated at **1.0** for S01, S03–S13; intake + align clean (0 missing words; S12 has 4 "extra" words that are a Whisper tail artefact after the last word). Total **1099 words, 352.8 s** of narration.
- Storyboard for all 13 scenes (`storyboard\`), **every story check passes** (`keys_moved`, `mod_n_moved`, `owner_of`, `arc_share`, per-request owners).
- Draft build 12124 f and `renders\ep02-consistent-hashing-draft.mp4` (half size, **6:44**, −14.1 LUFS / −1.5 dBTP, BGM as EP01).
- Independent review by a fresh subagent (frames only): it explained the topic correctly in 5 sentences; findings below (4 fixed, rest open).
- `tsc` 0 errors; kit tests **167 → 170** passed (+3, `flipcards-lines.test.ts`), 1 skipped. Committed locally, not pushed.

## 1. Script diff and pace
Trims (words removed, ideas kept): S05 −18 ("It may land on the same arc, or on another one." and "…it lands on the same spot, so…"), S07 −5 ("Every other key stays put."), S08 −9 ("We need to even this out.", "when servers change"), S09 −15 ("Think of it as dealing out many small slices…"), S11 −9 ("so the load is balanced", "close to the client"). Old scripts: `renders\dev\old-scripts-task023\`. `asr:` fixes: S07 removed (heard correctly now), S11 "modend", S12 tail words.

| Scene | S01 | S03 | S04 | S05 | S06 | S07 | S08 | S09 | S10 | S11 | S12 | S13 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| wpm at 1.0 | 183 | 180 | 186 | 203 | 180 | 216 | 195 | 192 | 174 | 188 | 184 | 183 |

**Finding:** the target "≤ 180 wpm by trimming" cannot work: wpm is a rate, so removing words shortens a scene but does not change its wpm (the first trim only changed S05 from 208 → 203 through pause share). Only the voice speed changes it, and the rule is one voice setting for the whole episode. S05, S07, S08, S09, S11 stay above 185. Runtime **6:44** total (intro 6 s, three think-holds of 3 s included).

## 2. Storyboard (one line per scene; details in `storyboard\README.md`, `decisions.md`)
S01 graph ipHash 3 → 4 (4 clients, 4 caches, database, `moved n / 4`) · S02 intro sting · S03 graph mod 3 → mod 2 with User D, `moved 3 / 4` · S04 HashZones curl + servers land · S05 lookup, rim trace · S06 crash (3 of 8 / mod N 6) · S07 join (2 of 8 / mod N 5) · S08 uneven arcs 48 / 19 / 33 · S09 vnodes 28/38/34 → 47 %, crash without totals · S10 CompareTable, 4 rows · S11 FlipCards ×3 with answer lines · S12 StepList 5 ticks · S13 Outro.
Decisions.md: cart markers stand in for cached keys (S01); S10 has 4 rows (5 collided with the captions); S11 answers as lines (kit: `FlipCards.lines`); S09 closing beat without bars; look-here beats list; trims.
Kit change: **`FlipCards` `lines: [{text, at}]`** (schema, resolve, timeline, tests).

## 3. Story checks and lints
- Story checks: all pass on the first build (S01 3 of 4, S03 3 of 4 and 8 request owners, S04–S09 as in the table above).
- Empty-stage lint (3.0 s): **first build 28 findings, 15 of them > 4.5 s; final 14 findings, none > 4.5 s** (after look-here beats: rim traces, focus, label pulses, badges, table underlines). Remaining (all 3.0–4.5 s, listed): S01 3.0 / 3.7 · S03 4.5 / 3.8 · S04 3.1–4.4 (×4) · S05 3.0 · S06 3.4 ×2 · S09 3.9 ×2 · S10 4.4 / 4.0 / 4.1 · S11 3.0–3.5 (×4) · S12 3.3–4.8 (items land every ~5 s; 4.8 and 4.6 s are borderline) · S13 5.0 (outro card before "like"; same as EP01 S15).
- Label collisions: 2 two-frame warnings in S01 (tag label vs a cart marker, kept at the preferred spot).

## 4. Independent review (fresh subagent, frames every 4 s, no other files)
**Its 5-sentence explanation, verbatim:**
"Picking a cache server with hash mod N means that adding or removing one server remaps almost every key, so the caches go cold and the database is overloaded. Consistent hashing puts the servers on a circle of hash values, and each key walks clockwise to the first server it meets. When a server leaves or joins, only the keys on one arc move, about 1 in N. A plain ring can give servers uneven arcs, so each server is hashed many times (virtual nodes) to even out the load and give bigger servers more. It is used in caches and databases, but one very popular key still lands on one server, so hot keys need their own fix."

Fixed after the review: S10 caption overlapped the 5th table row (now 4 rows); S03 counter showed "1 / 4" under "Three of the four" (counter now appears on "now point at a different server"); S01 cart chips read "Cl" (clients now "Client A–D", tags A–D); S01 "empty" badges collided with database edges (one badge on the router).
**Open (not fixed, your call):**
1. S01 / S03: moved keys are drawn as coral ✗ chips while the narration says "every server is healthy" (the cart-miss marker is a kit element). Options: neutral colour for a miss in a later kit task. (medium)
2. S09: the last bar set 26 / 27 / 47 % can read as "less even" than 28 / 38 / 34, right after "more even". It is the honest weighted result (Server 3 has twice the points). (medium)
3. S09: vnode labels ("Server 1.1 …") are never shown; "hashed many times" has no visual; no failed server is shown in the final crash beat (names are off). (medium)
4. Legibility at 640×360: ring dots, wedge percentages, bar labels, table row labels, interview-card answer lines are small (about 18–28 px at full size). (high, needs a kit pass; the card font was already 40 px)
5. Pie wedges vs "the arc behind it" (known; variant A was chosen). Ch.05 tint looks muddy to the reviewer (muted gold, already on the lessons watch-list). S13 "@uncodedev" low contrast, same as EP01.
6. Pacing: S04 empty ring with "toy hash" for ~12 s with three captions; S06 8 s static pie with only the counter appearing; S11 cards change one line per ~4 s.

## 5. For you to verify
1. Draft: `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\ep02-consistent-hashing-draft.mp4`. Timestamps: 0:08 / 0:20 (S01 ✗ chips, database badges), 0:50–1:08 (S03 mod 3 → mod 2, "moved 3 / 4", badges), 1:20–1:45 (S04 curl, seam label), 1:52 (S05 key label, rim trace), 2:30–2:45 (S06 counters), 3:00–3:12 (S07 split, 2 / 8, 1 / N), 3:40–4:16 (S09 bars, 4 → 8 points, crash), 4:20–4:55 (S10 table), 5:00–5:50 (S11 holds and lines), 6:00–6:20 (S12), 6:24 (outro, right side free).
2. `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\storyboard\REVIEW.md` (one line per scene), `decisions.md`, `README.md`.
3. Contact sheets: `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\qa-draft\sheet-ch0*.png`.
4. Decide: `storyboard\APPROVED` (scene ids or `all`).

## Cleanup
Deleted (sizes before deleting): `audio\audition\` 3.0 MB · `renders\dev\preview-A-zones.mp4` 36 MB · `preview-B-road.mp4` 36 MB · six TASK-021 stills (≈ 2.4 MB each, 14.6 MB) · my scratch `renders\review2\` (review frames) 32 MB. Kept: `renders\dev\compare-A-B.png`, `renders\dev\task022\`, `renders\dev\old-scripts-task023\` (47 KB).

## Questions
1. Speed 1.0 gives 174–216 wpm: keep it, or slow the whole episode (0.9 was 164–208, not a fix either)?
2. S01 / S03 coral ✗ for a moved key: accept, or add a neutral "miss" colour in TASK-024?
3. Legibility pass (larger ring dots, labels, table and card text): include in TASK-024?
4. S09: label the vnode points ("Server 1.1 …") for the first 3 s of "hashed many times"?

## Proposed next step
You approve scenes in `storyboard\APPROVED`; then TASK-024 = fixes from the open list you pick, final build, render, export, upload package.
