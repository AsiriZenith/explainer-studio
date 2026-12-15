# REPORT-011 — EP01 complete: kit components, full build, first full cut
Task: docs/tasks/TASK-011.md · Date: 2026-12-07 · Status: done (gate: you watch the cut)

## Summary
- All EP01 components exist as tested kit components; `studio build` (no `--draft`) passes every story check; the pending list is empty.
- First full cut rendered and exported: `ep01-load-balancer-v2.mp4` (7:19.8, 13195 f, −14.0 LUFS / −1.2 dBTP) with SRT, chapters (8), 3 thumbnails, manifest. (v1 is the old slice export.)
- BGM bed is `calm-lofi-ambient` with the new loop options; an audio-only A/B variant with `g-eazy-nba-type` is exported as `…-v2-bgmB.mp4`.
- A fresh subagent reviewed the whole episode; the clear defects are fixed (list below), taste calls are listed for you.
- Not committed (TASK-011 does not ask for it).

## Components
All props-driven, deterministic, on the series look, captions outside the camera. Tests: 89 passing in `packages/kit` (`test/ep01-features.test.ts`, `test/review-fixes.test.ts`, `test/bgmLoop.test.ts`, `test/spec.test.ts`, `test/oracle.test.ts` …); `tsc --noEmit` clean for kit and studio.
- **NetworkGraph (a) direct mode** (S01, S03): `routing: direct`, `server {capacity, queue_limit}`, FIFO queue, 503 (`overloaded`), crash fails in-service + queued requests, load bar, queue pips `queue n/4`, 503 reject stack.
- **(b) ipHash pool change** (S09): `pool_events` leave/join, hash info per request, stacked hash chip ("326 mod 3 = 2 → index 2 → Server 3", labelled *toy hash*), cart chips per server, ✗ chips for lost carts.
- **(c) LB failover** (S12): standby LB, heartbeat link + beats + "missed n/2", VIP chip that glides at the claim, `vip_claim` story check.
- **TitleStamp**, **PillDeal** (+ ParkFrame), **StepList** (list + recap checklist), **CompareTable** (focus row, FOCUS_DIM 0.45, all bright at the footer), **FlipCards** (think-hold cue "Pause & think" + countdown dots, now under the asked card), **Outro** (GlowOrbIntro `outro` variant "Next: Consistent Hashing").
- **Decisions from REPORT-010-feedback:** failure *thud* SFX (CC0-derived, peak ≈ −22.5 dB, never louder than the pop) at S01 first 503, S03 crash, S09 pool removal, S10 DOWN, S12 LB 1 fails; Chapter 7 = "Interview corner"; `APPROVED` = `all`; S11 intake/align re-run (2 extra words warning is the "engine-x"/"H-A-Proxy" respellings — captions show NGINX / HAProxy via the new `caption_fix` field).
- **BGM:** `episode.yaml` `bgm: { track: calm-lofi-ambient, loop_start: 12.5, loop_end: 52 }`. The track = 12 s quiet intro (−28 dB) + body (−16 dB) + silent tail from ~53 s, so copies after the first loop only the body (12.5–52 s) with the 3 s equal-power crossfade. Checked on the full-episode BGM stem: all 11 seams (49.0, 85.5, 122 … 414 s) show no dip (levels across each seam within ±1 dB while ducked; the two seams that fall in free windows (5:04.5, 6:17.5) sit at the normal ≈ −29 dB).
- **Deviation:** `thud.wav` is derived from the existing `tick.wav` (pitch/lowpass/echo, ffmpeg) because the freesound download failed (expired SSL certificate on that host); credit appended to `FREESOUND-CREDITS.md`.

## Story checks
All pass in the non-draft build: S01 first_failure/queue numbers, S03 crash, S09 oracle (326/337/351 mod 3 → Servers 3/2/1; mod 2 → 1/2/2), S10 DOWN/rejoin, S12 `vip_claim` between "takes over its virtual" and "and traffic keeps flowing". Spec changes (not check changes) were needed for S01 (ramp `every: 46`), S11 (footer anchor), S12 (`fail_at: "dies"`, `claim_delay: 30`).

## Review findings
Independent review (fresh subagent, frames + 640×360 montages + audio analysis; no listening). **Teaching correctness: no factual error found**; narration/visual sync within ≈ ±0.1 s except the VIP chip.
Fixed:
1. **Blocker 5:35–5:37 S13** "INTERVIEW CORNER" hero clipped at both edges → `ChapterTitle` now sizes the hero to fit (`heroSizeFor`, 161 px for this title; others unchanged at 180).
2. **3:25–3:30 S09** lost-cart chips piled on each other/Server 1's carts → miss/lost chips now sit in each server's own cart row, ✗ + letter, 50 px, held ≈ 3 s; a user's fresh cart chip waits until its ✗ has faded (no contradictory "✗ A" next to a live "A").
3. **S01 (0:14–0:21) / S10 (3:51)** zoom cropped the clients → zoom 1.2→1.1 (S01), 1.25→1.12 (S10).
4. **S12** "heartbeat"/"missed n/2" crossed by edges → label has a backing pill; VIP chip now appears just before the takeover (not ≈1 s ahead of "virtual IP").
5. **S13** "Pause & think" cue moved under the card being asked.
6. `timeline.md` printed "1:60.0" → fixed (round first).
7. (Found while rendering) audio-only renders no longer load fonts — font `delayRender` retries had shifted VO 2–13 frames late in the master; chunk renders now re-render on a ±1 frame mismatch; the QA margin check now measures only where the voice is speaking (it counted think-holds and >2 s pauses against the bed).
Not fixed — your call:
- **Phone-size legibility (systemic):** 503 chips, S03 "DOWN"/queue label, S06 round-robin pointer list, S09 IP captions, S10 ✓/✗ boxes, S06–S08 "handled n" are ≈ 7–9 px at 640×360. Proposed: raise badge/chip/counter minimums ≈ 1.4× and scale the S03 parked graph up. (Affects several kit components + layouts, so I did not do it without your OK.)
- **S11 (4:54):** L4 trade-off cell ("can't route by what's inside") appears on "The trade-off is" but is never spoken. Either narrate it or tie both cells to "more work per request".
- **Think-holds** are 3.0 s; reviewer suggests ≈ 5 s for interview prep (+ ≈ 6 s runtime).
- **BGM breathes** ≈ 12 dB between under-VO (−46 LUFS) and VO gaps (−31/−35); raising the under-VO level ≥ 6 dB or shortening up-ramps would smooth it. The A/B bed may change this judgement.
- **S06–S09** open with 7.5–9.6 s of an empty/static graph before the first request (S08 longest, ≈ 9 s).
- Chapters 02 and 06 tints are both teal-ish.
- Attribution files (`ATTRIBUTION.md`, `CREDITS.md` under kit `public/audio/bgm`) mention "copied from vendor/video-shotcraft": keep them out of any YouTube description.

## Render timings
Full cut (bundle 11 s): scenes S01 52 · S02 21 · S03 59 · S04 87 · S05 35 · S06 60 · S07 48 · S08 71 · S09 85 · S10 203 · S11 87 · S12 77 · S13 107 · S14 67 · S15 47 s; audio master + 3 stems 733 s (the long pole); mux 9 s; QA 59 s; total ≈ 1918 s (≈ 32 min) from a cold cache. bgmB variant: 0 chunks re-rendered, audio 726 s, total 810 s. A re-export from cache: 65 s.

## Exports
`D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\final\`: `ep01-load-balancer-v2.mp4` (+ `.srt`, 106 cues), `ep01-load-balancer-v2-bgmB.mp4`, `chapters.txt` (8 chapters: 0:00 Intro · 0:29 The problem · 1:00 The fix · 1:37 Algorithms · 3:35 Health checks · 4:16 L4 vs L7 · 5:05 Redundancy · 5:35 Interview corner — all ≥ 10 s), `thumbnail-ep01-load-balancer-v2-{1-intro,2-S04-keytext,3-S12-keytext}.png`, `manifest.json` / `manifest-ep01-load-balancer-v2.json`. Audio margins (VO − BGM under speech) 23.5–27.8 dB in every scene (bgmB: 22.8–31.3; `renders\qa\audio-margins-bgmB.md`). VO offset ≤ 0.16 frame in every scene.

## Decisions made (and why)
- Loop `loop_start`/`loop_end` are episode.yaml bed options (seconds) so any bed can be trimmed without re-encoding the mp3; `--bgm` override drops them (they belong to the episode's own bed).
- bgmB is exported as a copy of the audio-only re-mux (no new SRT/thumbnails; identical picture).
- Skipped fonts for audio-only renders rather than raising timeouts: no frame is drawn there, and retries were the cause of the VO lateness.

## Problems / risks found
- Remotion occasionally emits an extra frame in a chunk after a font retry (S06 737 f, S13 1889 f once each); now retried automatically.
- Audio rendering dominates the time (≈ 12 min per pass, twice with the A/B).
- The reviewer could not listen; seam audibility and SFX balance still need your ears.

## Questions for the creative director
1. Do you want the phone-size legibility pass (≈ 1.4× chips/badges/counters + bigger S03 graph) before the next cut?
2. Think-holds: keep 3 s or go to ≈ 5 s?
3. S11: narrate the L4 trade-off ("can't route by what's inside") or tie both cells to one phrase?
4. Which bed — A (`calm-lofi-ambient`) or B (`g-eazy-nba-type`)?

## Effort log
Components + sim extensions were the bulk (reusable); per-scene spec tuning for story checks (one-off); render pipeline robustness fixes (reusable, found by the first full-length render).

## For you to verify
Main cut: `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\final\ep01-load-balancer-v2.mp4` · A/B: `…\ep01-load-balancer-v2-bgmB.mp4` (same picture, different bed).
1. **Thuds (subtle, quieter than pops):** 0:14.9 (first 503), 0:51.2 (S03 crash), 3:23.2 (S09 pool removal), 3:56.3 (S10 DOWN), 5:21.6 (S12 LB 1 dies).
2. **S09 lost carts 3:25–3:30:** ✗ chips sit in the server's cart row, readable, no pile-up, "A" cart appears only after its ✗ fades.
3. **Chapter 7 title 5:35:** "INTERVIEW CORNER" fits with margins; the three think-holds 5:48–5:51, 6:08–6:11, 6:25–6:28 (cue under the asked card, captions hidden).
4. **S12 5:05–5:30:** heartbeat/"missed 1/2 → 2/2" readable, VIP chip glides to LB 2 on "virtual IP".
5. **S11 4:16–5:05:** focus row dims others; footer brings all bright, captions read NGINX / HAProxy.
6. **S01 0:14–0:21 and S10 3:51:** clients no longer cropped to fragments.
7. **BGM:** no dip at loop seams (e.g. 0:49, 1:25.5, 2:02 …; the seams at 5:04.5 and 6:17.5 fall in bed-only moments, the best places to listen); compare A vs B by ear; the first 12 s are intentionally near-silent.
8. Look at the phone-size items above on a real phone and decide on question 1.

## Cleanup
Deleted (all created by earlier tasks, per REPORT-009-feedback): `renders\ep01-slice-v1.mp4`, `ep01-slice-v2.mp4`, `ep01-slice-studio.mp4`, `ep01-slice-v3.mp4` (≈ 124 MB) and `renders\qa\v*` (v1/v2/v2b stills, `v3\`, `vo-offset.md` — regenerated by the next QA run). Kept: `renders\final\*-v1.*` (slice export, TASK-009), draft renders, `qa\sheet-v1/v2.png`, `qa\hue-*` (not matched by the instruction; propose deleting if unwanted).

## Proposed next step
Watch the cut, answer the questions above; then a small follow-up task (phone legibility + think-hold length + S11 cue) and a v3 export; then commit (engine only) and start EP02.
