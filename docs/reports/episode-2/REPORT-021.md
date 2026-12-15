# REPORT-021 — EP02: simpler consistent-hashing visuals (A "Zones" pie, B "Road" line) + preview with voice
Task: docs/tasks/episode-2/TASK-021.md · Date: 2026-12-15 · Status: done (awaiting your decision: A, B, or drop the topic)

## Summary
- Two new views over the **unchanged ring sim**: `HashZones` (A, pie) and `HashRoad` (B, unrolled road), both drawn as owner **areas** (pattern + name), 8 unnamed key dots, no leader lines, no token copies.
- Temporary Kokoro voice (`af_heart`, 1.0) for S04–S09, intake + align (`--allow-missing-audio`), every beat anchored to **aligned words** (`anchor(words, "phrase")`; a rewritten script fails loudly).
- Two full-size previews (1920×1080, burned-in captions, same audio, 191.7 s each) + 3 stills per variant + `compare-A-B.png`.
- Fresh-eyes check: two independent subagents (saw only frames every 2 s + captions). **Both explained consistent hashing correctly** (5 sentences each, below). Both still listed confusion points.
- `tsc` 0 errors (kit, studio); kit tests 141 → **156** pass (+15 in `test/zones.test.ts`).

## 1. What changed from TASK-020 and why
1. *No narration* → temporary voice S04–S09; beats anchored to words; captions burned in.
2. *Too many labels* → 8 unnamed dots, ≤ 3 server names + 1 counter + caption; no leader lines, no tick numbers, no inner glyphs, no token copies. "0" shown once in S04, then hidden.
3. *Abstract lookup* → a short clockwise arrow along the rim (A) / road (B); the dot then takes its owner's pattern.
4. *Ownership as thin tint* → ownership is a filled **area** (solid / stripes / dots / grid at different strengths of the chapter hue) with the name written in it; coral = crashed only.
5. *Vnodes* → 4 points per server (12 on screen); bars level out (28/38/34). **Exception:** the weight beat gives Server 3 8 points (= "twice the points", 16 on the ring) — the one place above the ≤ 4 rule.
Crash: the dead slice flashes coral and is struck out, then the next slice **grows over it** (sweep from the dead run's clockwise end). Keys that move dip into the picture with a teal flash ("hop", no copy); keys that stay do nothing.

## 2. 8-key toy scenario (same servers/hashes as TASK-020; sim-driven, pinned in `test/zones.test.ts`)
Keys `a34…a41` (hashes 63 92 74 7 44 12 35 86). Server 1 (69) owns 3, Server 2 (88) owns 2, Server 3 (21) owns 3. Found by `scripts/ring-search8.mts` (the first 8 keys a1–a8 would have given Server 3 zero keys).

| Scene | Ring | mod N, same keys | Typical? (300 other 8-key sets) |
|---|---|---|---|
| S06 Server 3 crashes | moves **3 of 8** (all to Server 1) | 3 → 2 servers: **6 of 8** | ring median 3 (p25–p75: 2–4); mod N median 5 (4–6) |
| S07 Server 4 joins | moves **2 of 8** (both from Server 3) | 3 → 4: **5 of 8** | ring median 1 (1–2); mod N median 6 (5–7) |
| S08 one point each | shares **48 / 19 / 33 %** | | |
| S09 4 points each | **28 / 38 / 34 %** (spread 10, was 29) | | typical 4-point spread is 27 vs 50 for one point (`ring-vnodes-typical.mts`); this one is better than typical — the script says "more even", not "level" |
| S09 Server 3 weight 2 (8 pts) | **26 / 27 / 47 %** | | "about twice the share" |
| S09 Server 3 crashes | its slices go to **both** neighbours: Server 1 35 %, Server 2 65 % | | see Questions |

Sim change (additive, default unchanged): `RingServerSpec.hashSep` (point names hash as `Server: 1.2` here instead of `Server: 1#2`). With `#` four points gave 51/27/22, so a separator was picked (search over 14; `.` gave the clearest story). Honest limit: that choice is mildly favourable.

Script diff (`script\`; old copies in `renders\dev\old-scripts-task020\`):
- S06: title "A server leaves" → "A server crashes"; "four of twelve keys moved. Eight keys never noticed. With mod N, eight of the same twelve" → "three of eight keys moved. Everyone else stayed put. With mod N, six of the same eight".
- S07: "three of twelve" → "two of eight"; "eight of the same twelve" → "five of the same eight".
- S09: "much more even" → "more even"; "twice the points, twice the share" → "twice the points, about twice the share".
- `asr:` added to S04 and S07 (Whisper hears "the"/"cash"; audio is correct). Visual hints of S06, S07, S09 rewritten.
Voice at speed 1.0 runs 180–222 wpm (intake warns "outside 120–180"); EP01 used the same voice. The audio is **temporary** (`audio\S04–S09.wav`).

## 3. Fresh-eyes explanations (verbatim)
**A — Zones (pie):**
1. Instead of assigning a key to a server by number, you lay the whole range of hash values out as a circle, so the biggest value sits next to zero and there is no edge.
2. You hash each server's name onto that circle, hash each key onto it too, and the key belongs to the first server you meet walking clockwise from the key's point. So each server owns the arc behind it.
3. When a server crashes, only the keys on its arc move, and they move to the next server clockwise. When a server joins, it takes a slice from one neighbour, so only about one key in N moves, where N is the number of servers. In the toy example 3 of 8 keys moved on a crash and 2 of 8 on a join, versus 6 of 8 and 5 of 8 with "mod N".
4. The weakness is that with only a few random points the arcs come out uneven. In the example one server owns 48% of the ring and another 19%, so load is unfair.
5. The fix is "virtual nodes": each server is hashed many times (with a counter added to its name) so it owns many small arcs. The load evens out (28/38/34%), a bigger server can be given more points to take more load, and when a server fails its small arcs spread across different neighbours so none is flooded.

**B — Road:**
1. Take the full range of hash values, bend it into a circle (a "ring"), and hash each server's name onto a point on that ring.
2. To find which server holds a key, hash the key onto the ring and walk clockwise until you hit a server. That server owns the key, so each server owns the arc behind it, and the same key always lands on the same server.
3. When a server crashes, its arc is taken over by the next server clockwise, and only the keys on that arc move. In the toy example 3 of 8 keys moved, versus 6 of 8 with "mod N". When a server joins, it splits one neighbour's arc and takes a slice, so only about 1/N of keys move (2 of 8 in the toy example, versus 5 of 8 with mod N), and the cache stays mostly warm.
4. The weakness is that with only a few servers the arcs are uneven. In the example Server 1 owned 48%, Server 3 owned 33% and Server 2 owned 19%, so load is unfair even though few keys move.
5. The fix is "virtual nodes": hash each server many times (name plus a counter) so it holds many small arcs. The load evens out (28/38/34%), a bigger server can get more points and so more load, and when a server fails its small arcs pass to different neighbours, so no single neighbour is flooded.

**Both pass** (correct without help). Confusion points, grouped (sampling every 2 s makes some look worse than they are — e.g. caption "cut" mid-sentence, counters caught mid-tick):
- Both: the hollow key dot is never named "key"; "toy hash" label unexplained; the unlabelled "0" / no label for the far end; the first frame is blank; faint pulse rings and the dashed split line not understood; a counter caught mid-tick ("mod N: 4 / 8" while the voice says six); "≈ 1 / N" after "2 / 8" feels like a leap; "mod N" not defined in this clip (it is explained in S03, outside the preview); **Server 2 at 65 % after the crash reads as "flooded"** (contradicts "no single one is flooded"); the clip ends mid-thought (cut at S09's end).
- A only: wedges meet at the centre, so "arc behind it" is read as pie slices; hard to check "behind" against the earlier walk; Server 1's name shifts after the crash.
- B only: the wrap-around piece of Server 3 looks like a second unlabelled "Server 3" block; the wrap arrow is faint; after the join, which block is Server 4 vs Server 3 is unclear; with 12 posts the pattern→server link is lost until bars are read.

## 4. Empty-stage lint (3.0 s threshold, both variants run on the aligned words)
Before extra beats: 15 findings per variant (up to 12 s). I added look-here beats (point / label / seam / bar pulses, counter flashes, dead-arc flash, split line, focus emphasis). **Remaining 9 per variant (identical for A and B, 3.2–5.7 s), all holds of a clean picture:** S04 f249–377 (ring closed, "next to zero" — seam pulse only at the start), S04 f484–615 and f724–836, S06 f330–430 and f490–656 (counter before "With mod N"), S07 f136–256 and f722–893 (chip hold), S08 f488–607, S09 f125–221. Findings in `renders\dev\p21\lint.txt`. I left them: filling them means more motion, which cuts against "one idea at a time"; your call.

## 5. Recommendation: **A (Zones)**, with fixes
Both variants teach correctly. A has no split-owner artefact (B's wrapped stretch reads as a second "Server 3"), names stay readable in slices, and it keeps the "ring" the episode is named for. B's strengths: lengths compare directly (shares are visible as bar lengths) and "walk right" needs no geometry. Fixes for the chosen one: name the key dot once ("key"), define the 0 / end, name "mod N" in the counter ("mod N (old way)"), show the final crash numbers softer (35/65 is true but alarming — say "its small arcs go to two neighbours"), cut the pulse rings that mean nothing, and add an S09 outro beat. If you drop EP02's topic, nothing here is reused except the area pattern idea.

## Deliverables
- New: `packages\kit\src\custom\{zonesModel.ts, zonesShared.tsx, HashZones.tsx, HashRoad.tsx}`, `src\dev\ep02Preview.tsx` (+ composition `Dev-EP02-Preview` in `Root.tsx`), `test\zones.test.ts`, `scripts\{ring-search8.mts, ring-scenario-report8.mts, ring-vnodes-typical.mts, ep02-preview-prep.mjs, ep02-stills.mjs}`.
- Edited: `src\ring\simulate.ts` (`hashSep`, additive), `src\dev\ringScenarios.ts` (8-key scenarios), `src\custom\registry.ts` (lint timelines only; **not** registered as spec scene types — no schema yet, comes with the chosen variant), `docs\README.md`, `docs\claude-project\ENGINE-CAPABILITIES.md`.
- Episode folder (not git): `script\S04,S06,S07,S09`, `audio\S04–S09.wav` (temporary), `build\alignment.json`, `renders\dev\*`.

## Decisions made (and why)
- Hash `Server: 1.2` style names for points (see §2); 8 keys `a34…a41`; both views take the same props so the comparison is fair.
- Moved keys "hop" inside the picture instead of a token glide: a key's position is its hash and cannot move.
- Pie sits left only when a right-hand panel (counter / bars / chip) is on screen, else centred.
- Curl: a ruler bending into a hoop (hangs from its middle, closes, then turns half a turn so 0 is on top and numbers run clockwise).

## Problems / risks found
- Pie/road as dev compositions only: no spec schema, `resolveCustomProps` or story checks yet.
- 4 points per server with a plain hash does not reliably level shares (typical spread 27); this scenario is better than typical.
- S09 crash gives 35/65 (true to the sim, reads badly).
- Server count on S07: Server 4's slice appears before its name (name needs a big enough slice).

## Questions for the creative director
1. A, B, or drop the topic?
2. S09 crash: keep the honest 35/65, or pick a scenario/name set where the crash splits more evenly?
3. Is the weight beat's 8 points (exception to ≤ 4) OK?
4. Fill the 9 remaining quiet holds with beats, or accept them?
5. The preview ends at S09's last sentence; add a closing beat in the real build?

## Effort log
Scenario search + vnode hash study ≈ 15 %; model + tests ≈ 25 %; two views ≈ 30 %; curl rework (first coil ran off screen) ≈ 5 %; voice/align/previews/lint/fresh-eyes ≈ 20 %; docs/report ≈ 5 %. Reusable: model, parts, both views, preview composition; one-off: the beats in `ep02Preview.tsx`, the search scripts.

## For you to verify
1. Previews: `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\dev\preview-A-zones.mp4` and `…\preview-B-road.mp4` — good = you follow each step without the scripts.
2. Stills: `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\dev\still-A-zones-{1-lookup,2-crash,3-vnodes}.png`, `still-B-road-{1-lookup,2-crash,3-vnodes}.png`; side by side: `…\renders\dev\compare-A-B.png`.
3. Scripts: `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\script\` (S06, S07, S09 changed).
4. Lint list: `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\dev\p21\lint.txt`.

## Cleanup
`renders\dev\` (≈ 330 MB): propose deleting after your decision — `p21\` (287 MB: silent renders, stills, props), `fresh-eyes\`, `hashring-preview-draft.mp4` and the TASK-020 stills (kept for comparison; ~25 MB), `old-scripts-task020\`. Not deleted now. Removed from the repo: my probe scripts `ring-vn.mts`, `ring-vn2.mts`.

## Proposed next step
You pick A or B (or drop the topic). Then TASK-022: spec schema + story checks for the chosen view, fixes above, NetworkGraph moved-keys counter, full voice/align.
