# REPORT-004B — Slice polish: graph camera focus, chapter tint, 40px label, sound
Task: docs/tasks/TASK-004B.md · Date: 2026-12-06 · Status: done (gate: creative director compares v1 vs v2)

## Summary
- New kit item **GraphCamera** (#19): eased push-in / pull-back on focused node(s) with dimming of the rest, layout-level `zoom` (text stays sharp), keyframes generated from the storyboard (`frags.md` `cam:` → `scenarios.json`).
- **Chapter tint** implemented (`CHAPTER_HUES`, `SeriesStage hue`, orbs); slice: S02 default teal, S04 ch.02 sky, S08 ch.03 violet. Section label is **40px**.
- **Sound**: BGM bed (ducked under VO) + 5 CC0 SFX, all placed from storyboard cues + the simulation. VO offset re-measured: **S04 −0.01f, S08 +0.01f** (≈0f).
- Chrome Headless Shell now lives in this repo (`node_modules/.remotion`), independent of `D:\video-shotcraft`.
- Independent review: no high-severity findings; one medium (S04 dimming) fixed, lows listed below.

## Deliverables
- Kit: `productions/_kit/src/camera/GraphCamera.tsx`, `src/audio/{sfx.ts,SfxLayer.tsx,BgmBed.tsx}`, `src/theme/tokens.ts` (CHAPTER_HUES, label 40), `src/stage/SeriesStage.tsx` (hue), `src/network/NetworkGraph.tsx` (`hue`, `dim` props), `src/chapter/ChapterTitle.tsx` (40px), `src/scenario/scenarios-json.ts` (camera/sfx types), tests `test/camera.test.ts`, `test/sfx.test.ts` (43 tests pass), `public/audio/{sfx,bgm}/`, README.
- Tooling: `docs/tools/ep01/frags.md` (`cam:` / `sfx:` lines), `scenarios.py` (parses them), `gen.py` (40px text), regenerated `scenarios.json` + storyboard files.
- Episode: `productions/ep01-load-balancer/` scenes S02/S04/S08, `Root.tsx` (BgmBed + VO spans), `render-slice.sh`, `README.md`, `public/audio/`.
- Renders (git-ignored, local): `out/ep01-slice.mp4` (v2), `out/ep01-slice-v1.mp4` (v1, copied from the old repo), QA in `out/qa/`.
- `docs/reports/REPORT-004C-feedback.md` committed first.

## Camera focus
Keyframes (scene frame → slice frame; anchor in `frags.md`):

| Scene | Anchor / frame | Move | Narration |
|---|---|---|---|
| S04 | `B4~load` 519 (slice 689), 30f | focus LB, zoom 1.2, others dim to 0.55 | "That's the load balancer's job." |
| S04 | `B6` 805 (975), 26f | all | "Every request arrives there first…" |
| S08 | `B2` 290 (1582), 26f | focus s1, zoom 1.3, dim 0.35 | "exporting a big report is slow" |
| S08 | `B3` 365 (1657), 26f | all | "Least connections tracks how many…" — **added** (not in the task list): counters of all three servers must be readable |
| S08 | `B4~so` 634 (1926), 26f | focus s2+s3, zoom 1.25 | "so new requests go to two and three" |
| S08 | `sim:report_done−14` 693 (1985), 26f | all | "When it frees up": starts 14f before the ring completes (report_done is 12f before "When", REPORT-004 Q2) so Server 1 is lit again as it releases |

Rules enforced in code + tests: zoom ≤ 1.35, dur ≥ 12f, ordered keys, identity before the first key / after `all`; view centre clamped to the canvas and pushed so no node falls below y=860 (a first render had dimmed Server 3 under the captions — caught in stills, fixed). Captions, label, TraceCallout and MaskWipe sit outside the camera layer. Grammar ported from `pull-back-isolation` (container scale + eased dimming, true stillness) and `PageCam` (CSS `zoom`, `T = 960/zoom − cx`); a 100 % crop at zoom 1.3 shows crisp text.
S04 first used zoom 1.25 / dim 0.35; the review flagged clients/servers being hard to read while narrated, so it is now 1.2 / 0.55 (all nodes fully on screen).

## Chapter hues
Default `#1fd1b2` (series/intro) · 01 `#6272e0` · 02 `#2fb8e6` · 03 `#8f7cf2` · 04 `#2fd08a` · 05 `#cfae4a` (muted gold) · 06 `#25c2cf` · 07 `#5a8cff`. Only the background key light, a slight bg wash and the ambient orbs change; hue comes from `chapterNo`. Hue strip (S08 f330 in default + 01…07 equivalents): `productions/ep01-load-balancer/out/qa/hue-strip.png` — text and diagram contrast fine in all; gold is the most visible tint and still muted.

## Sound
- **BGM**: `g-eazy-nba-type.mp3` (Arulo, Mixkit Stock Music Free License, no attribution; licence to be re-checked before publishing, per upstream note). Chosen because it is the quietest/slowest of the five (−16.4 LUFS, 86 BPM) — all are beat-driven house/hip-hop, **not ideal for a CS explainer**; a calmer bed should be sourced for TASK-005. Rest ≈ −26 LUFS, ducked ≈ −33 LUFS under VO (attack 9f, release 24f, fades 60/90f; idea from technical-story-engine `music-ducking.ts`).
- **SFX** (Freesound, all CC0, MP3 previews decoded to gain-normalised wavs, peak −12 dBFS; credits `public/audio/sfx/FREESOUND-CREDITS.md`): pop = fs:683587 "Bubble Pop" · tick = fs:652615 "WOOD.wav" · whoosh = fs:511593 "whoosh.wav" · pen = fs:321137 "Sharpie marker drawing circle 01" · swell = fs:685256 "Riser sound effect short". Cues: swell @S02 start; whoosh @chapter demote and @mask-wipe; pops @B2, B2+12, B4 (S04) and @report_done (S08); ticks on the first 3 landings per scene (−3 dB steps, rate 1/0.92/1.08); pen @B7 trace. **None auditioned by ear** — chosen from metadata (title, description, downloads, rating); please listen.
- Levels (ffmpeg): slice −22.4 LUFS integrated, peak −7.4 dBFS (no clipping); VO peaks −4…−5 dBFS vs SFX peaks ≤ −12 dBFS × cue volume; BGM-only intro mean ≈ −31 dB. Ducking confirmed from code and the reviewer's measurements, not stem-isolated.
- Two-pass render kept (video, audio-only, mux); VO offset by cross-correlation: S04 −0.01f, S08 +0.01f.
- Note: the SSL error from `sfx-source.py` ("certificate has expired") is a stale Windows root; worked with `SSL_CERT_FILE` pointing at Git's `ca-bundle.crt` (verification kept on).

## v1 vs v2
Contact sheets: `out/qa/sheet-v1.png` vs `sheet-v2.png`; same-frame stills `v1-*` vs `v2-*` (S04 f560/700/880, S08 f330/420/700). Differences: two S04 camera moves and four S08 moves with dimming (v1 was one static framing for 65 s), violet vs teal chapter backgrounds, 40px label, SFX + bed. Teaching content and VO timing unchanged. Output sizes: v1 27 MB, v2 33 MB.

## Review findings (fresh subagent; stills + ffmpeg only, no listening)
No high. Medium: S04 clients/servers dimmed to 35 % and partly cropped while narrated → fixed (zoom 1.2, dim 0.55). Low (open): (a) S04 push holds ~290f across three sentences ("≤1 move per sentence" is met per move but the hold is long) — I kept the release at "Every request arrives there first" as the task specified; (b) at zoom ≥1.25 edge nodes of S08 are cropped while dimmed; (c) overall −22.4 LUFS is quiet for web delivery → normalise in the final export, not the slice; (d) "report" chip sits close to the label row at zoom 1.3 (no overlap).

## Decisions made (and why)
- Extra S08 pull-back at B3 and the report_done−14 release (above).
- Camera lives in a wrapper (`GraphCamera`) with `dim` threaded into NetworkGraph rather than scaling a bitmap — keeps text sharp and dims edges/requests/rings consistently.
- Camera/SFX cues are machine lines in `frags.md` (anchors `Bn`, `Bn+f`, `Bn~word`, `sim:fact±f`) so a VO re-time moves them; the storyboard files show them.
- Audio samples are copied per episode `public/` by `render-slice.sh` (Remotion serves only its own `public/`).

## Problems / risks found
- Chrome download is very slow here (~40 min, no resume); documented in the production README.
- BGM genre mismatch (above); SFX unheard.
- `docs/tools/ep01` is CRLF in the working tree; Git will warn on LF normalisation (harmless).

## Questions for the creative director
1. Is the BGM acceptable as a stop-gap, or should I source an ambient/calm bed before TASK-004A?
2. Camera: keep S04's long hold (to B6) or release at "and clients…" (~f650) as the reviewer suggested?
3. Are the SFX levels/choices right by ear (especially tick on the wood sample and the intro riser)?
4. Hue palette OK (gold for L4 vs L7 is the boldest)?
5. Approve v2, then delete the old copies in `D:\video-shotcraft` per REPORT-004C-feedback?

## Effort log
~3 h agent time excluding the 40-min Chrome download. Reusable: GraphCamera, tint tokens, cue grammar, ducking/SfxLayer (all kit). One-off: SFX choices, BGM pick.

## Proposed next step
After you compare v1/v2: TASK-004A (NetworkGraph extensions), then TASK-005.
