# REPORT-002 — EP01 script + storyboard (Load Balancer)
Task: docs/tasks/TASK-002.md · Date: 2026-12-05 · Status: done (awaiting approval at the gate)

## Summary
- **Script:** 877 narration words in 15 scenes. **Scratch runtime 6:28.8** (11,664 frames @30fps), inside the 5:00–8:00 window. It covers all 6 BRIEF learning goals and includes 3 interview questions with model answers.
- **Storyboard:** an index, 15 scene files and a decisions log. Every beat has a trigger word, a scene-relative frame and an episode time, and points to a kit card · style-key or a named gap component.
- **NetworkGraph schedules are computed, not guessed.** A scratch reference simulator produced every request's decision for the 9 NetworkGraph scenes, plus test assertions (e.g. "no request to s2 in [524, 1064)"). TASK-003's tests can check against these tables directly.
- **Just-in-time kit:** EP01 needs **13 of the 18 kit items**, 1 new gap component (CompareTable) and NetworkGraph with 4 extensions beyond TASK-003's current spec (see Open questions).
- **Vertical slice proposal:** S02 intro + **S04 "the fix: load balancer appears"** + **S08 "least connections"**, ≈65s, 138 scratch-VO words.

## Deliverables
- `docs/episodes/ep01-load-balancer/script.md`
- `docs/episodes/ep01-load-balancer/storyboard/README.md` (index, runtime by section, energy budget, shared conventions)
- `docs/episodes/ep01-load-balancer/storyboard/S01-hook.md` … `S15-next.md` (15 files)
- `docs/episodes/ep01-load-balancer/storyboard/decisions.md` (D1–D30)
- `docs/reports/REPORT-002.md` (this file)
- `docs/tools/ep01/` — the helper scripts behind the numbers, copied from the session scratchpad on your request (planning tools, not production code):
  - `narration.txt` — the source with beat markers (`[Bn: motion || card || hold]`, `[HOLD n]`)
  - `timing.py` — word counts and beat frames → `timing.json` (`python timing.py narration.txt timing.json`)
  - `sim.py` and `sim2.py` — reference simulation for the NetworkGraph schedules (S01 overload, S04–S10, S12 failover)
  - `gen.py` — writes `script.md`, `storyboard/README.md` and the scene files, so all numbers agree. It also reads `timing.json` and `frags.md` (the hand-written scene sections), which were not copied. The storyboard files themselves are now the source of truth.

No upstream or technical-story-engine file was touched, and no production (Remotion) code was written.

`docs/README.md` task status was not changed; it's yours to flip on approval.

## Details

## Runtime
Total **6:28.8** scratch (877 words ÷ 2.5 = 350.8s narration, plus lead-in/tail holds, the 5.7s intro card and three 2s think-holds).

| Section | Scenes | Duration |
|---|---|---|
| Cold open + intro | S01, S02 | 24.0s |
| Problem → fix | S03, S04 | 63.1s |
| Algorithms | S05–S09 | 112.9s |
| Health checks | S10 | 37.7s |
| L4 vs L7 | S11 | 40.6s |
| Redundancy | S12 | 28.9s |
| Interview corner | S13 | 48.6s |
| Recap + next | S14, S15 | 33.2s |

Per-scene start–end times are in `storyboard/README.md`. The longest scene is S13 at 48.6s, the shortest is S02 at 5.7s, and all narrated scenes fall within 10–49s.

## Scene-type usage

| Scene type | Count | Scenes |
|---|---|---|
| CAPTION | 14 | all except S02 |
| ARCH (NetworkGraph) | 9 | S01, S03 (parked), S04, S06, S07, S08, S09, S10, S12 |
| CHAP (title-demote → persistent label) | 8 starts | S03, S04, S05, S10, S11, S12, S13, S14 (+ sub-label in S06–S09) |
| EMPH | 4 | S01 (question stamp), S04 (marker), S09 (takeaway note), S11 (marker) |
| CALLOUT | 3 | S04, S10, S12 (draw-svg-trace) |
| STEP | 2 | S03 (pill deal), S05 (list) — the algorithm walk-throughs S06–S09 are ARCH |
| RECAP | 2 | S14, S15 |
| INTRO | 1 | S02 |
| CMP | 1 | S11 |
| REVEAL | 1 | S13 |
| TRANS (designed) | 1 | S04 → S05 mask-wipe |
| METRIC, CODE, SCALE, AMBIENT | 0 | load and counters live inside NetworkGraph; no code beat; scale-out is shown in the graph |

Energy budget: ≤1 big move per scene ✓. Full-frame impacts: **1 of 3** (the mask-wipe).

## Kit build list
Just-in-time list. The numbering follows REPORT-001's Explainer Kit v0. Effort: S <1h, M 2–4h, L ≥1 day.

| Kit # / gap | Item → component | Scenes using it | Count | Effort | Built in |
|---|---|---|---|---|---|
| gap | **NetworkGraph core** + `simulate()` (RR, smooth WRR, least connections, IP hash, health checks, counters, load bar) | S01, S03, S04, S06–S10, S12 | 9 | L | **TASK-003** |
| gap | **NetworkGraph extensions**: (a) direct mode + capacity/queue/503 (S01, S03); (b) IP-hash pool change + session markers + hash chip (S09); (c) LB failover: heartbeat, VIP chip, per-LB rotation (S12); (d) node scale/badges, request tags, service rings (S03, S07, S08) | 6 scenes | — | M | TASK-003 (a, b, d) · (c) see Q5 |
| #7 | glow-flyline-moves · orb-flyline-relay (+ flyline-arc): hop path, landing = pulse | inside NetworkGraph | 9 | (in NG) | TASK-003 |
| #13 | gauge-readout-moves · needle-sweep-selftest: load-bar grammar | inside NetworkGraph | 2 | (in NG) | TASK-003 |
| #6 | canvas-materialize-moves · diagram-cascade: edge-leads-node entrances | S04, S12 | 2 | S (NG option) | TASK-003 |
| #15 | draw-svg-trace → `TraceCallout` (overlay mode) | S04, S10, S12 | 3 | S | TASK-003 (already in its inputs) |
| #5 | type-rhythm-sync · karaoke-fill-sync → `CaptionLayer` (sentence mode + karaoke lines) | all narrated | 14 | M | TASK-004 |
| #2 | title-demote-to-label → `ChapterLabel` (+ sub-label) | S03–S14 | 12 | M | TASK-004 |
| #18 | shot-transitions · mask-wipe → `MaskWipe` | S04 → S05 | 1 | M | TASK-004 |
| #4 | marker-underline-title → `MarkerUnderline` | S04, S11 | 2 | S | TASK-004 |
| #1 | glow-flyline-moves · glow-orb-ambient → `GlowOrbIntro` (move to `_kit`, Q11 text fix; variant: hide chips/runtime, long still hold) | S02, S15 | 2 | S | TASK-004 (S02) · TASK-005 (S15 variant) |
| #3 | paper-title-card → `TitleStamp` (+ takeaway variant) | S01, S09 | 2 | S | TASK-005 |
| #9 | list-reveal → `StepList` (list + checklist) | S05, S14 | 2 | S | TASK-005 |
| #10 | doc-park-left-pill-deal → `PillDeal` | S03 | 1 | M | TASK-005 |
| #17 | card-flip-reveal → `FlipCards` | S13 | 1 | M | TASK-005 |
| gap | **CompareTable** (row reveal + marker underlines + footer) | S11 | 1 | M | TASK-005 |
| — | not needed in EP01: #8 bezier-source-converge-merge, #11 before-after-slider-scrub, #12 oscilloscope-stream, #14 terminal-3d, #16 cloner-depth-echo; gaps CodePanel, SequenceDiagram | — | 0 | — | — |

Rough total: TASK-003 ≈ L + M. TASK-004 ≈ 3 M + 3 S plus 3 scene assemblies. TASK-005 ≈ 3 M + 3 S plus 12 scene assemblies.

## Vertical slice proposal
**S02 (intro) → S04 (the fix: load balancer) → S08 (least connections)** ≈ 5.7 + 31.1 + 28.3 = **65s**.
- **S04** is the hardest *integration* scene and the most reusable grammar:
  - chapter label demotion;
  - nodes entering an existing graph (edge leads node);
  - a marker-underline key phrase with a karaoke line;
  - narration-synced requests;
  - a trace callout;
  - the episode's only designed transition (mask-wipe).

  It exercises 7 of the 13 kit items in one scene. It is also the brief's recommended "problem → LB appears" moment.
- **S08** is the hardest *algorithm* scene: state over time (active counters, service rings, a slow request), and decisions that visibly differ from round robin. It proves "computed, never hand-placed" under narration, and tests the persistent label + sub-label used by all 4 algorithm scenes.
- **S02** validates moving the trial into `_kit`, the bundled fonts and the Q11 text-size fix.
- Slice wiring: the mask-wipe at the end of S04 would open onto S08 for the slice only, unless you prefer to add the 10s S05 (list-reveal, effort S) — Q3.
- Alternative to S08: **S10 health checks** (failure styling, check pings, DOWN state). It is visually richer but less central to the "algorithm" vocabulary.

## Scratch VO plan
| Scene | Words | Est. narration | Note |
|---|---|---|---|
| S02 | 0 | — | no VO (title card) |
| S04 | 71 | 28.4s | contains the karaoke line "That's horizontal scaling: scale out, not up." |
| S08 | 67 | 26.8s | no special pronunciations |
| **Slice total** | **138** | **55.2s** | |

Recommendation: record the two paragraphs from `script.md` with free local TTS (Piper) **and** one rough own-voice take, one WAV per scene (`ep01-S04.wav`, `ep01-S08.wav`). Then re-fit beat frames from the real duration using the copied `audio-duration.ts` / `scene-timing.ts`. All beats are anchored to word positions, so a uniform re-scale is a reasonable first pass; word-level alignment can come in Phase 5. The full episode needs 877 words (≈5:51 of speech at 150 wpm).

## Decisions made (and why)
The full log is in `storyboard/decisions.md` (D1–D30). The main ones:
- Algorithms are split into an overview plus one scene per algorithm (D1).
- The toy IP hash is labelled, with documentation-range IPs (D7–D8).
- Responses are not drawn; the active-connection window is defined explicitly (D9).
- One request fails before health-check detection, which is honest and teaches retries (D12).
- Doc-park keeps the parked graph fully visible, with its sub-captions off (D17).
- Card-flip backs stay dark (D18).
- Captions are 56px per Q11 (D25).
- The GlowOrbIntro subtitle "zero overloads" is replaced because it over-claims (D30).

## Problems / risks found
- **TASK-003 spec gap.** TASK-003 step 2 covers four algorithms, health checks and slow servers. It does **not** cover:
  - direct client→server mode with capacity/queue (S01, S03);
  - IP-hash pool changes and session markers (S09);
  - LB failover (S12).

  Without them, 4 scenes can't be built from NetworkGraph. The schedules are specified, so this is scope, not design. See Q5.
- **GlowOrbIntro** (trial) uses 24–30px auxiliary text, below Q11's 32px, and probably rendered with Arial (REPORT-001). It needs fixing in TASK-004.
- **S11 is text-heavy** (a 40s table). Row-by-row reveal synced to narration should carry it, but it is the scene most at risk of feeling like a slide. A small L7 routing mini-graph (/api vs /images) could replace one row later.
- **S01 density:** 31 requests in about 14s, ending at 10f spacing. TASK-003 should check that the flood reads as "overwhelming", not as noise.
- **S13 card text** at 520×600 with answers of up to ~95 characters at 38px is tight; verify in the build. Shortening the answers is the fallback.
- **Scratch timing** assumes 150 wpm. Real VO will drift by about ±15%. All frames are word-anchored, so re-timing is mechanical, but the schedules in S06–S12 tie request starts to beat frames and must be re-generated from the same rules, not hand-shifted.
- The helpers (timing, simulator, generator) are now kept in `docs/tools/ep01/`. `gen.py` won't rerun on its own: it also needs `frags.md` and `timing.json`, which were not copied. A general, episode-independent version could move into `productions/_kit/tools/` during TASK-003.

## Questions for the creative director
1. Approve the script (877 words, 6:29 scratch), or name lines to change?
2. Approve the 15-scene structure, with algorithms split into overview + 4 scenes?
3. Vertical slice = S02 + S04 + S08 (yes / swap S08 for S10), and should the slice's mask-wipe open onto S08 or should I add the 10s S05?
4. Is EP02 "Consistent hashing" (the S15 teaser)?
5. TASK-003 scope: include all NetworkGraph extensions (direct/queue, IP-hash pool change, LB failover), or defer LB failover (S12) to TASK-005?
6. OK to show a labelled toy hash (octet sum mod N) on screen in S09?
7. Interview think-holds: 2s each as drafted, or longer (3–5s)?
8. Interview questions OK (L4 vs L7 · least connections vs round robin · LB as SPOF)?

## Effort log
| Step | Time (rough) | Reusable vs one-off |
|---|---|---|
| Read CLAUDE/README/WORKFLOW/feedback/TASK-002–004, REPORT-001, rule headings, GlowOrbIntro, node semantics | ~15 min | one-off per task |
| Narration draft with inline beat markers + word-count fitting (two passes) | ~25 min | one-off content; the **marker format is reusable** |
| `timing.py` (words → frames → beat times) | ~5 min | **reusable** for every episode |
| Reference simulator for schedules (`sim.py`, `sim2.py`) + tuning S01/S12 | ~20 min | **reusable**: doubles as the spec for TASK-003's tests |
| Scene detail fragments (layout, text, schedules, SFX, props) | ~35 min | the per-scene section template is reusable |
| Generator (`gen.py`) + spot checks + regen | ~10 min | **reusable**: storyboard numbers can't drift from the script |
| Card resolution in `library.json` + sound notes + demo timetables (title-demote, mask-wipe, card-flip, doc-park) | ~10 min | partly reusable (timetables feed TASK-004) |
| decisions.md + report | ~15 min | one-off |

Total ≈ 2h15 of agent time. About a third of it (the timing, simulator and generator) would shrink to minutes for EP02 if the helpers are kept.

## Proposed next step
After you approve the script and storyboard (and answer Q3 and Q5, which set TASK-003/004 scope), run **TASK-003 (NetworkGraph spike + `_kit` foundation)** against the schedules in S01, S04, S06–S10 and S12. Its `Dev-EP01Schedule` composition should use **S08** (the slice scene) first.
