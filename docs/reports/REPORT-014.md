# REPORT-014 — EP01 v4: Kokoro voice, CTA outro, older fixes, cleanup
Task: docs/tasks/TASK-014.md · Date: 2026-12-09 · Status: done (stopped at the gate: you watch v4)

## Summary
- v4 is exported: 6:10 (v3's timeline was about 7 min), `af_heart` 1.0, bed A. The speech check passes on all 14 narrated scenes.
- S15 is now "Thanks for watching" with Like / Share / Subscribe pills; v4 chapters and captions name no next episode.
- The five older visual fixes are in. All TASK-012 audio rules pass on the final mix.
- Independent review: no must-fix; three should-fix items outside this task's scope (below, not changed).

## Deliverables
- Video: `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\final\ep01-load-balancer-v4.mp4`
- Captions: `…\renders\final\youtube\captions-v4.en.srt` · chapters: `…\renders\final\chapters.txt`
- Engine (uncommitted): `Outro.tsx`, `GlowOrbIntro.tsx`, `StepList.tsx`, `TitleStamp.tsx`, `NetworkGraph.tsx`, `spec/schema.ts`,
  `spec/custom.ts`, `SceneRenderer.tsx`, `tools/templates/episode.yaml` (speed 1.0), new `packages/kit/test/outro.test.ts`.
- Episode: `episode.yaml`, new `lexicon.yaml`, `script/S11` (`asr:`), storyboard S01, S03, S08, S09, S15, README, REVIEW.
- Commit: step 0 committed the pending docs as "TASK-013: …" (the TASK-013 engine files were already in `e0c449d`). No push.

## Voice
- Higgsfield files moved to `audio\source\higgsfield\`.
- S11: `asr:` override added, as you verified by ear on the 0.9 preview. The audio is now 1.0, so please listen again.
- S03 and S10: at speed 1.0 Whisper heard an extra word ("year", a second "servers"), each very short with low confidence.
  I did not add an unverified override. The episode lexicon adds a trailing "…" after those two sentences; the new takes pass.
- Pace: intake warns S03, S08, S09 at 187–191 wpm (limit 180).

## Spec fixes for the new timing (checks unchanged)
- S01: request ramp 46/0.9/9 → 39/0.89/8, so the first 503 lands on "requests start failing".
- S08: last request moved earlier (`@+120` → `@+114`).

## Older fixes
| Item | Fix |
|---|---|
| S14 row 1 / "RECAP" | list starts lower, upward drift capped |
| S08 `report` tag | second push-in 1.25 → 1.1 (clients also stay in frame there) |
| S09 note | forced line break: "Better: keep sessions / in a shared store" |
| S09 `B` tag | flying tags ride higher in cart scenes (the request dot itself still passes through the chip) |
| S03 readouts | queue and badge ×1.35 while the graph is parked; `bigger` now leaves before the second pill |

## S15
Pills land at scene frames 217 (Like), 235 (Share), 320 (Subscribe, one soft swell). Soft pop per pill, S02's swell on entry.

## Audio QA (final mix)
VO −14.0 LUFS · BGM alone −29.3 to −29.8 · BGM under VO mean −43.2 · loudest moment without VO −22.7 · intro −22.7 ·
margins 28.4 dB or more · file −14.1 LUFS / −1.8 dBTP · VO offset under 0.2 frame. Kit tests 91 pass, tool tests 10 pass.

## Review: open items (not changed)
Should-fix:
1. S09 (2:31–2:56): no cart on screen when the voice introduces it; the hash panel later hides cart A.
2. S12 (about 4:30–4:41): "several active load balancers behind DNS" is said and titled, but the diagram shows one active LB.
3. S03 (0:30–0:32): "every user feels it" while the server reads `queue 0/4`.

Minor: S09 carts reappear blue after being lost; camera pushes clip nodes in S04, S06, S07, S10; S11 one cell about 2 s early;
S13 long still holds (4:58, 5:26); S12 VIP pill briefly covers "LB 1 · down".

## Decisions made (and why)
- The old "Next episode" outro props were removed, not kept as a second variant: nothing else uses them.

## Problems / risks found
- Nobody has listened to v4. The review and the checks cannot judge voice quality or the mix.
- A test script of mine started a duplicate Whisper download into `C:\Users\Dell\.cache\huggingface`; I stopped it and
  removed that partial folder (133 MB).

## Questions for the creative director
1. Fix the three should-fix items before upload (S09, S12, S03)? yes / no / which.
2. Commit the TASK-014 engine changes? (the task only asked for the step 0 commit)

## Effort log
One session. Most time: rendering (two passes, about 45 min). Reusable: CTA outro, stamp line break, parked-readout scale.

## For you to verify
All in `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\final\ep01-load-balancer-v4.mp4`.
1. Whole video by ear: natural voice, music low under it.
2. 3:34–4:13 (S11): "engine ex", "H.A. proxy", "slash API", "slash images".
3. 0:24–0:50 and 2:58–3:34 (S03, S10): no odd sound or pause around "single point of failure" and "healthy servers".
4. 5:54–6:10: each pill lands on its word, then a still card and fade.
5. 0:34 (`bigger`), 2:24 (`report`), 2:55 (note), 5:32 (recap): clean at phone size.

## Cleanup
Deleted (about 475 MB), under `…\ep01-load-balancer\`: `renders\audition` (36 MB), `build\voice\preview` (16 MB),
`renders\scenes-draft`, `audio-draft`, `qa-draft` (18 MB), v1, v2 and v2-bgmB videos, manifests and thumbnails (370 MB),
48 stale QA stills (20 MB). In the repo: `.cache\pip` (16 MB), `.cache\tmp`.

Proposed, not deleted:
- v3 video, manifest and thumbnails (about 175 MB), and `audio\source\higgsfield\` — after you approve v4.
- `renders\final\youtube\captions-v1..v3.en.srt` (v2 and v3 still mention the old teaser).
- Old comparison sheets in `renders\qa\` (`sheet-v1/v2`, `hue*`, `v2-v3*`, others; 32 MB), not regenerated by QA.
- Old render logs in `.cache\`.

## Proposed next step
Watch v4. If approved, upload with `captions-v4.en.srt` and `chapters.txt`.
