# REPORT-009 — Chunked render + cache, audio master, calm BGM, YouTube exports
Task: docs/tasks/TASK-009.md · Date: 2026-12-06 · Status: **partial** — everything built and verified on the EP01 slice; one item blocked: I was not allowed to create `storyboard/APPROVED` (see Questions 1)

## Summary
- `python tools/studio.py render <ep> [--scenes S03,S07] [--draft] [--force]`: video-only chunk per scene (`renders/scenes/SNN.mp4`), cache per scene, one audio pass, mux, QA. Second render of the slice: **18 s, nothing re-rendered**. Changing one S08 camera key re-rendered **only S08** (S02/S04 cache hits); audio is re-rendered (cheap relative to video, see Cache).
- Audio master: **−14.1 LUFS integrated, −1.9 dBTP**; VO is ≥ **24.3 dB** above the bed under speech (limit 22). VO offset in the final MP4: **+0.14 / +0.16 f** (limit ±1).
- 3 calm CC0 beds (Freesound) mastered to the old track's level so the existing bed levels apply; loops with a 3 s equal-power crossfade; chosen in `episode.yaml`.
- `python tools/studio.py export <ep>` → `renders/final/`: `<id>-vN.mp4` (auto-increment, never overwritten), `.srt`, `chapters.txt`, 3 thumbnails, `manifest.json`.
- Step 0 done: legacy slice code deleted, per-scene `APPROVED` gate implemented (+ docs). 66 kit tests pass (3 new), both packages typecheck.

## Deliverables
Engine (git, **not committed** — the task does not say to commit):
- `tools/studio/render.mjs` (render, cache, audio master), `tools/studio/qa.py` (stills, contact sheets, VO offset, margins), `tools/studio/export.mjs`; `tools/studio.py` (`render`, `export`, `build --bgm`, per-scene `APPROVED` via `read_approved`, `build/build-meta.json`, bed duration probe); `tools/studio/stage.mjs` (legacy staging removed); `tools/studio/build-entry.ts` (+`buildCues`)
- `packages/kit/src/audio/bgmLoop.ts` + `BgmBed.tsx` (loop + crossfade), `spec/build.ts` (`bgm.durationFrames`), `test/bgmLoop.test.ts` (3 tests); `packages/studio/src/{Root,SceneRenderer,kit,episode-modules.d}.ts*`
- BGM: `packages/kit/public/audio/bgm/{calm-ambient-piano,calm-lofi-ambient,wandering-ambient}.mp3` + `CREDITS.md`
- Docs: `docs/HANDOVER.md`, `docs/STORYBOARD-PLAYBOOK.md`, `docs/README.md`, `packages/studio/README.md`, this report
- Deleted (git rm): `packages/studio/src/legacy/ep01/` (6 files), `tools/legacy-ep01/` (10 files), `tools/studio/render-slice.sh`, `tools/studio/measure_audio.py` (both superseded by render.mjs/qa.py)

## Render pipeline
```
studio render ep01 ─ stage ─ (bundle only if something is stale) ─ per scene: remotion render Scene-SNN --muted (h264 crf 18, 4× concurrency, timeout 90 s)
                   ─ audio: Episode --codec=wav → loudnorm 2-pass → master.wav (+ stems) ─ ffmpeg concat -c copy + mux AAC 192k ─ qa.py
```
- **Overlap rule:** no frame belongs to two chunks. A mask-wipe is drawn inside the **outgoing** scene's chunk (it paints the incoming scene's frame 0 in the mask; S04's chunk therefore contains S08's first frame); a crossfade-in fades in from the stage inside the **incoming** chunk. Chunk length = `scene.frames` (checked against `nb_frames`), so chunks join with stream copy. Verified: 2140 frames concatenated = 71.33 s.
- `--scenes S04,S08` renders/concats those scenes only; their audio is cut from the **full** master (so loudness stays the episode's). `--draft`: half size, crf 30, separate folders (`scenes-draft`, `audio-draft`, `qa-draft`), no stems.
- Font retry fix kept (`--timeout=90000`, `--concurrency=4`, project-local Chrome). **New finding:** the audio-only pass is *not always* frame-exact — in one of ~6 runs S08's VO came out +4.15 f late after font `delayRender` retries (REPORT-004 saw 13 f on full renders). `render.mjs` therefore cross-correlates the master with the source VO right after the audio render and re-renders (≤ 3×) if any scene is off by > 1 f; first attempt passed in the final runs. The VO *stem* is also sometimes 3–4 f late; it only feeds the margin report (a 0.1 s window shift does not change a dB margin), so it is checked informationally.
- QA output (`renders/qa/`): 12 key-beat stills (cut from the chunks), one contact sheet per chapter (`sheet-ch00-intro`, `ch02-the-fix`, `ch03-algorithms`), `vo-offset.md`, `audio-margins.md`, `summary.json`. A failed check makes `render` print `QA FAIL` and `export` refuse.

## Cache
Per scene: `sha1(built scene JSON without its absolute start) + (if it wipes into the next scene: that scene's *frame-0 view*) + kit hash + studio hash + settings` in `renders/scenes/cache.json`. Kit/studio versions are **content hashes** of `packages/kit/{src,public}` (md/txt ignored) and `packages/studio/{src,package.json,remotion.config.ts}` — not git commits, so committing does not invalidate.
| Test | Result |
|---|---|
| 2nd render, nothing changed | 3/3 chunks + audio cached, 18 s total |
| one S08 `zoom` value changed (`1.25 → 1.2`, rebuild, render) | **only S08 re-rendered** (88.8 s); S02 and S04 cache hits |
| (my first implementation hashed the whole next scene) | S04 re-rendered too; refined to the frame-0 view because a wipe only shows the next scene's first frame |
Audio is re-rendered whenever anything in `scenes.json` changes (≈ 200 s for 71 s incl. stems, ≈ 60 s without); the audio pass renders every frame in the browser, so it is the slowest step per second of video. Splitting it per scene is possible later but BGM is episode-level, so I did not.

## Audio master
- Two-pass ffmpeg `loudnorm` (I = −14, TP = −1.5, linear). The slice needs **+8.0 dB** and speech peaks (−7.5 dBTP at −22.0 LUFS) would exceed the ceiling, which makes loudnorm silently switch to its *dynamic* mode and compress (LRA 5.9 → 4.3 — that changes the VO/BGM balance). So `normalise()` detects that and applies the **same constant gain + a peak limiter** (ceiling −2 dBFS; peak reduction 2.4 dB; iterated until |ΔLUFS| ≤ 0.15). Result: **−14.1 LUFS, −1.9 dBTP**, LRA 4.8. Target ≤ −1 dBTP met with margin for the AAC encode.
- Margins (stems are pre-gain; a constant gain keeps differences; the limiter only trims peaks):

| Scene | VO LUFS | BGM under VO | margin | limit |
|---|---|---|---|---|
| S04 | −21.6 | −45.9 | **24.3 dB** | ≥ 22 |
| S08 | −21.8 | −47.0 | **25.2 dB** | ≥ 22 |
BGM-only (no VO) 41–43 s: −31.2 LUFS pre-gain (target ≈ −31). Same check with `calm-lofi-ambient`: **25.3 / 26.4 dB**, bed-only −30.7 → the new beds behave like the old one.
- SFX unchanged (ducking/levels untouched).

## BGM options
All mastered to −16.4 LUFS (= `TRACK_LUFS`), peak-limited, MP3 128 k. I cannot listen: **you pick by ear**. Descriptions are the uploaders'.
| file | what | length | licence / source |
|---|---|---|---|
| `calm-ambient-piano.mp3` | simple soft piano loop (Jadis0x) | 86 s | CC0 · freesound.org/people/Jadis0x/sounds/832628 |
| `calm-lofi-ambient.mp3` | calm lo-fi ambient loop (FortHell0) | 60 s | CC0 (credit appreciated) · freesound.org/people/FortHell0/sounds/746329 |
| `wandering-ambient.mp3` | slow ambient, calm (Andrewkn) | 290 s | CC0 · freesound.org/people/Andrewkn/sounds/455855 |
Licence was verified by `sfx-source.py get --license cc0` (`CC0-1.0`). Files are Freesound's 128 k **previews**, not originals — re-download originals if you pick one for release. Full table in `packages/kit/public/audio/bgm/CREDITS.md`. Every new file measures −16.8…−16.9 LUFS after the limiter (0.5 dB under the reference — harmless).
- **Looping:** `planBgmLoop` overlaps copies by 3 s with sin/cos fades (unit-tested: overlap, coverage of a 12 min episode, equal power). Rendered once (60 s bed under the 71 s slice): works, but this particular loop's intro is ~10 dB quieter than its body, so a dip shows at the seam (≈ −57 vs −46 LUFS under VO at 58–65 s). Prefer a bed that is long enough or whose first seconds are at full level; I did not trim anything.
- Choose with `bgm: { track: audio/bgm/calm-ambient-piano.mp3 }` in `episode.yaml`, or `build … --bgm calm-ambient-piano` for one build. EP01 still uses the old stop-gap bed (yaml untouched) until you choose.

## Exports
`renders/final/` after `studio export ep01-load-balancer --allow-draft`: `ep01-load-balancer-v1.mp4` (H.264 High 1920×1080 30 fps, AAC 192 k — asserted with ffprobe before copying; 32 MB), `-v1.srt` (17 cues, same `buildCues` as the on-screen captions, 2 lines ≤ 42 chars), `chapters.txt` (`0:00 Intro / 0:05 The fix / 0:43 Algorithms`), `thumbnail-…-{1-intro,2-S04-keytext,3-S08-mid}.png`, `manifest.json` (+ per-version copy). Manifest: kit/studio hashes, git commit + dirty flag, remotion version, sha1 of every input (episode.yaml, scripts, specs, APPROVED, VO wavs, alignment, scenes.json, bed), render settings, loudness numbers, QA numbers, output hashes.
- `export` refuses: a `--draft` build (this run used `--allow-draft`, recorded as `draftBuild: true`), failed QA, a wrong encode.
- Warning printed: *Intro chapter is 5.7 s (< 10 s)* — an artefact of the 3-scene slice (a full episode has S01 hook before the intro card); chapters ≥ 3 ✔.

## Timings (EP01 slice, 71 s, 2140 f, 4× concurrency)
| Step | Time |
|---|---|
| bundle | 9–11 s (skipped when everything is cached) |
| S02 / S04 / S08 chunk (1080p) | 22–27 s / 103–115 s / 87–94 s |
| audio master (+3 stems, with font-retry stalls) | ≈ 195–220 s (master alone ≈ 60 s) |
| mux + QA | 2 s + 14 s |
| full cold render | 454–486 s · all cached 18 s · one scene changed ≈ 4 min (chunk + audio) |
| `--draft` cold | 173 s (S02 12 / S04 46 / S08 38, audio 60) |

## Decisions made (and why)
- Hash by **content** of kit/studio (not git commit): commits would invalidate everything.
- Wipe dependency = next scene's **frame-0 view**, not the whole scene (exactness vs. needless re-renders).
- Constant gain + limiter instead of loudnorm dynamic (keeps VO/BGM balance; documented in `normalise`). Ceiling TP −1.5 for the loudnorm target (limiter ceiling −2 dBFS) so the AAC encode stays ≤ −1 dBTP.
- Offset check + retry on the master instead of replacing Remotion's audio renderer with an ffmpeg mixer (the retries fix it; a re-implementation of the ducking envelope would be a second source of truth).
- Python's `ssl` could not verify Freesound (“certificate has expired” in the Windows store chain; curl was fine). I did **not** disable verification: I pointed `SSL_CERT_FILE` at Git-for-Windows' CA bundle for the download commands only.
- Kept `legacy/frags.md`, `narration.txt`, `script.md` (not generated by the new pipeline).

## Problems / risks found
- **Could not create `storyboard/APPROVED`:** the permission classifier blocked the command that wrote it (the file is the approval gate, so I did not try to work around it). Consequences: `studio build` without `--draft` now fails for EP01 ("storyboard/APPROVED is missing"), the slice was built with `--draft`, and `export` needs `--allow-draft`. The gate code is tested with a temp folder (missing → `None`; `S02 / s04, S08 # c` → `{S02,S04,S08}`; `all`).
- The audio-only pass is not always frame-exact (above); VO stem 3–4 f late sometimes.
- Audio re-render on any `scenes.json` change is the dominant cost (≈ 3.5 min incl. stems).
- Intro quiet-start of the lofi loop (above).
- The task said "commit all pending changes as TASK-008…": the tree was already clean (`8a4e411` "feat: add scene specification schema and rendering components" holds TASK-008, REPORT-008-feedback and the updated TASK-009), so there was nothing to commit and I did not amend history. If you want that commit message, say so (`git commit --amend -m …`, no push).

## Questions for the creative director
1. Please create `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\storyboard\APPROVED` with the lines `S02`, `S04`, `S08` (or tell me explicitly to write it); then I can rebuild without `--draft`.
2. Which bed do you pick (piano / lofi / wandering / keep the old)? Then I set it in `episode.yaml`.
3. Reword `commit 8a4e411`'s message to "TASK-008: scene spec, studio build, SceneRenderer, BGM v3"? (amend, local only)
4. Commit TASK-009 (engine files above)? Suggested message: "TASK-009: chunked render + cache, audio master, calm BGM, export".

## Effort log
Step 0 cleanup ≈ 10 min · render/cache/QA ≈ 70 min incl. three full renders · audio-offset debugging ≈ 25 min (discovered, then retry) · BGM sourcing ≈ 15 min (SSL detour) · export + docs + tests ≈ 40 min. Reusable: all of it (episode-agnostic); one-off: none.

## For you to verify
1. Listen to the three beds, 30 s each: `D:\my-works\video-lab\explainer-studio\packages\kit\public\audio\bgm\calm-ambient-piano.mp3`, `calm-lofi-ambient.mp3`, `wandering-ambient.mp3` — calm, no beat, nothing tiring under speech. Choose one.
2. Watch `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\final\ep01-load-balancer-v1.mp4` (old bed): picture identical to v3, loudness steady, VO clearly above the bed.
3. Look at `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\qa\sheet-ch02-the-fix.png` (+ `sheet-ch03-algorithms.png`, `sheet-ch00-intro.png`): the key beats read as intended.
4. Read `renders\final\chapters.txt`, `…-v1.srt`, and open the three `thumbnail-*.png`.
5. `renders\qa\vo-offset.md` and `audio-margins.md`: offsets within ±1 f, margins ≥ 22 dB.
6. Skim `renders\final\manifest.json` for what you want recorded.

## Cleanup
- Deleted from git: `packages/studio/src/legacy/ep01/`, `tools/legacy-ep01/`, `tools/studio/render-slice.sh`, `tools/studio/measure_audio.py` (in history).
- Deleted in `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\legacy\` (≈ 197 KB): `timing.json`, `timing.out`, `timing.scratch.json`, `timing.vo.out`, `sim.json`, `sim.out`, `sim2.json`, `sim2.out`, `scenarios.json`, `vo.json`. Kept: `script.md`, `frags.md`, `narration.txt`, `storyboard/decisions.md`.
- No leftover per-episode Remotion project or `productions/` folder existed (nothing to free); `packages/*/node_modules` are the live projects.
- `renders\stems\` (3 WAV, 40 MB) deleted after this report was written.
- Proposed (needs your OK, not deleted): old `renders\ep01-slice-v1.mp4 / v2 / studio.mp4 / v3.mp4` and `renders\qa\v*` if you no longer compare against them; `build\bundle` is regenerated each render.
- Temporary: `D:\my-works\video-lab\explainer-studio\.cache\bgm\` (downloaded originals + manifest, git-ignored).

## Proposed next step
After your answers 1–2: the EP01-complete task (remaining 12 scenes via specs, kit items), using `studio render --scenes` for iteration and `export` for the first full cut.
