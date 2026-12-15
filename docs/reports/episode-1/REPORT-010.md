# REPORT-010 — EP01: intake + alignment for all scenes, specs for the remaining 12
Task: docs/tasks/TASK-010.md · Date: 2026-12-06 · Status: **done** (gate: you approve scenes in `storyboard/APPROVED`)

## Summary
- TASK-009 committed (`d9d10eb`, no push). Intake + align ran on all 15 scenes: **no real audio problems**; 3 flagged words are speech-recognition artifacts (below).
- Specs for S01, S03, S05, S06, S07, S09–S15 written (```scene blocks at the end of each `storyboard/SNN-*.md`), every anchor resolved against the real alignment. `studio build --draft` of all 15 scenes passes; story checks pass for S06, S07, S10 (+ S04, S08 as before).
- Episode runtime **7:12.6** (12 979 f), inside 5–8 min. 11 scenes have one big move, 4 none; full-frame impacts 1 of 3.
- Schema/build extended (think-holds, custom components, direct/queue/503, pool change, failover, stamp, pills); scenes whose kit part does not exist build as **"component pending"** (9 of 12 new scenes). 71 kit tests pass (5 new), both packages typecheck.
- `storyboard/REVIEW.md` is the plain-language approval document.

## Audio
S04 decision: **slice take kept** (`audio/S04.wav`, 34.06 s) — your answer; `source/S04.mp3` untouched, nothing moved. `voice:` in `episode.yaml` left **TBD** (your answer; it already was).
| Scene | Dur s | wpm | Match | Mismatch |
|---|---|---|---|---|
| S01 | 21.17 | 125 | 42/42 | — |
| S03 | 28.01 | 168 | 76/76 | — |
| S04 | 34.06 | 128 | 71/71 | — |
| S05 | 12.86 | 105 | 21/21 | — (pace < 120 warning: a 1.6 s pause after "algorithm.") |
| S06 | 22.01 | 159 | 56/56 | — |
| S07 | 14.11 | 172 | 38/38 | — (re-take fine; was 79 wpm before) |
| S08 | 25.75 | 158 | 67/67 | — |
| S09 | 30.62 | 163 | 81/81 | — |
| S10 | 38.26 | 144 | 90/90 | — |
| S11 | 39.79 | 148 | 94/96 | 2 extra "slash" (23.4 s, 26.9 s: the voice says "slash api", script has "/api"); NGINX heard "Endniks" (34.1 s), HAProxy heard "HA" (34.9 s) |
| S12 | 26.66 | 158 | 68/68 | — |
| S13 | 51.26 | 120 | 100/101 | WebSockets heard "web" (36.1 s) |
| S14 | 24.55 | 123 | 49/49 | — |
| S15 | 11.16 | 124 | 21/21 | — |
S07 finding: the re-take is normal (172 wpm; slightly fast, but 14.1 s for 38 words with clean alignment). All mismatches look like ASR on proper nouns/symbols, **not** bad audio; worth one listen (see For you to verify). No scene needs regenerating on this evidence.

## Specs
Notes per scene are in `storyboard/REVIEW.md`; changes vs legacy are listed per scene there. Highlights: every graph scene keeps `expect:` (checked now for S06, S07, S10; written and waiting for the simulation in S01, S03, S09, S12); camera focus moves where a sentence names a node (S01, S06, S07, S09, S10, S12), ≤1 per sentence.
- **S10 changed parameters:** 3 failed checks, every 45 f, so DOWN lands 6 f before "marks it unhealthy" (build verified: DOWN f636 vs word f642; rejoin f1131 = "it's"). Two requests fail (r11, r14).
- **Story-check status:** S06 (r1–r6 → s1,s2,s3,s1,s2,s3 ✓), S07 (s3,s1,s2,s3,s3,s1,s2,s3 ✓), S10 (no request to s2 between DOWN and rejoin ✓, 1–2 failures ✓).
- S01's flood numbers (start gap 42 f ×0.9 → 9 f, 4 workers + queue 4, 60 f service) were tuned with a scratch model: 100 % at ≈ f283 (words "The CPU" f292), first 503 at ≈ f416 ("Then" f418). TASK-011's sim must reproduce this; the `first_failure` check enforces "not before the narration says so".

## Schema additions
(`packages/kit/src/spec/schema.ts`, `features.ts`, `custom.ts`, `build.ts`)
- Scene level: `holds: [{after: "phrase", frames: 90, cue: pause}]` (think-holds: scene and every later anchor grow by `frames`; `vo.segments` tells the renderer to play the VO around the pause; `voSpans` for BGM ducking follow), `label` (chapter-less section label, S14 "Recap").
- Custom scenes (typed props, anchors resolved to frames): `StepList` (list/checklist), `CompareTable`, `FlipCards` (+ cue text), `Outro`. Registry still empty → "component pending".
- Graph: `routing: direct`, `server {capacity, queue_limit, service}`, traffic `ramp`, `show.queue/client_ips/hash_chip/sessions`, `pool_events`, `failover {active, standby, vip_chip, fail_at, heartbeat}`, `stamp` (TitleStamp), `park` + exactly three `pills` (PillDeal); `algorithm` defaults to roundRobin; `expect.failures {min,max}`, `first_failure`, `vip_claim`.
- Build: a scene using an unbuilt feature builds, is flagged `pending` in `scenes.json`, listed in `timeline.md` and printed by `studio build` ("component pending: …"); the simulation and story checks of such scenes are skipped (requests/state events are kept in `graph.extra` for TASK-011). Flip a feature on in `IMPLEMENTED_FEATURES` / the registry when built.
- Tests: holds + VO segments, custom validation, pending reporting, ramp, pill count.

## Kit build list for TASK-011
1. **NetworkGraph direct mode + capacity/queue/503 + load bar + `queue n/4` readout** (S01, S03): sim `routing: direct`, 4 workers + queue 4, ✗ "503" stack (max 4 visible); then flip `direct-mode`, `queue-503`. Oracle: S01 numbers above; S03 crash at "server crashes", requests arriving after fail.
2. **ipHash pool change + hash chip + sessions + client IPs** (S09): `pool_events` in the sim, chip "326 mod 3 = 2 → index 2 → Server 3 · toy hash", carts, ✗ cart, User labels. Expect list in the S09 spec is the oracle.
3. **LB failover** (S12): two LBs, VIP chip, heartbeat, miss limit, claim; per-LB round robin; client re-route edges. Expect: first failure after "dies", `vip_claim` between "takes over its virtual" and "and traffic keeps flowing".
4. **TitleStamp** (paper-title-card; S01 centre stamp with coral accent word, S09 top-right note), **PillDeal** (doc-park-left-pill-deal; S03; exactly 3 pills, pill X tied to park width).
5. **StepList** (list-reveal; S05 list, S14 checklist with ticks 6 f after each item), **CompareTable** (S11, new gap component), **FlipCards** (card-flip-reveal; S13; renders the hold cue; SceneRenderer must play `vo.segments`, hide captions during holds, and pass `holds` to the component), **Outro** (GlowOrbIntro variant; S15).
6. SceneRenderer: custom scenes need the chapter title/label (chapter-intro demote, `label` for S14) — only graph scenes draw it today.

## Runtime
7:12.6 (12 979 f). Sections: cold open + intro 0:29 · problem+fix 1:08 · algorithms 1:37+… see `storyboard/REVIEW.md` table. Longest: S13 62.9 s (incl. 9 s of holds), S11 42.5 s, S10 40.9 s.

## Decisions made (and why)
See `storyboard/decisions.md` D31–D35. Main: pending features are schema-valid but skip sim (cannot verify what cannot run); no new SFX sounds; S10 uses 3 checks.

## Problems / risks found
- Story checks for S01/S03/S09/S12 are **not verified yet** (waiting for the sim extensions); expectations were derived by hand.
- `episode.yaml` chapter 7 is titled "Interview" (label will read "07 / Interview"), the legacy card said "Interview corner".
- `docs/reports/REPORT-009-feedback.md`, `TASK-010/011.md` show as modified in git after the commit (line-ending normalisation only).

## Questions for the creative director
1. Failure thud: add a new low sound or stay silent (visual only)?
2. S13 holds 3 s each OK?
3. Chapter 7 title in `episode.yaml`: keep "Interview" or change to "Interview corner"?
4. Which scenes do you approve (write ids into `storyboard/APPROVED`)?

## Effort log
Reading + design ≈ 40 %, schema/build/tests ≈ 30 %, specs + REVIEW ≈ 30 %. Reusable: everything except the 12 specs.

## For you to verify
1. Read `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\storyboard\REVIEW.md` — it is the approval document; edit `storyboard\APPROVED` for the scenes you accept.
2. Listen to S11 around 23 s, 27 s, 34 s, 35 s (L4/L7 "/api", NGINX, HAProxy) and S13 at 36 s (WebSockets): confirm the words are spoken correctly (D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\audio\S11.mp3, S13.mp3).
3. Skim `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\build\timeline.md` (scene table, "Component pending" list) and `build\alignment.md`.
4. Answer the four questions above.

## Cleanup
Nothing deleted. `build/` regenerated (generated, git-ignored). Scratch files only in the session scratchpad.

## Proposed next step
After your approvals and the BGM choice: TASK-011 (kit components, full build, render, review, export).
