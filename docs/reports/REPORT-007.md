# REPORT-007 — Handover contract, episode scaffold, intake, forced alignment
Task: docs/tasks/TASK-007.md · Date: 2026-12-06 · Status: done (not committed; one open item: C: drive is full, see Problems)

## Summary
- TASK-006 committed first as `7f35480` "TASK-006: engine/content split" (staged changes + `REPORT-006-feedback.md`; not pushed).
- `docs/HANDOVER.md` is the user guide: folder contract, scene-file format, rules, who owns what, commands.
- `tools/studio.py` has `new`, `intake`, `align`. Forced alignment uses faster-whisper `small.en` on CPU, matches transcript words to script words, and snaps phrase edges to the audio energy.
- EP01 is converted to `script/S01…S15` (877 words, S02 `audio: none`). Intake and align run on it; the 13 scenes without audio are reported as "audio missing" and don't crash the run (`--allow-missing-audio`).
- Validation against the TASK-004 pause-based beats: 11 of 12 beats are within 3 frames, mean |diff| 0.8 f, max 7 f.
- Old workspace `D:\video-shotcraft` copies deleted after your explicit yes (see Cleanup). The upstream clone itself is untouched.

## Deliverables
Repo (`D:\my-works\video-lab\explainer-studio`):
- `docs/HANDOVER.md` (new) · `docs/README.md` (folder map, task status, HANDOVER link) · `docs/reports/REPORT-007.md`
- `tools/studio.py` (new) · `tools/templates/{episode.yaml,BRIEF.md,script/S01-hook.md}` (new)
- `tools/legacy-ep01/check_alignment.py` (new: beat validation) · `.gitignore` (`.venv/`, `.cache/`)
- `docs/tasks/TASK-004A.md` → `docs/tasks/archive/TASK-004A.md` (git mv; noted in `docs/README.md`)

Episodes folder (`D:\my-works\video-lab\explainer-episodes\ep01-load-balancer`, not git):
- `script/S01-hook.md … S15-next.md` (new) · `episode.yaml` (voice is now a `{tool, voice, settings}` map, `target_minutes: 7`, quoted `"no"` keys)
- `build/audio/S04.wav, S08.wav`, `build/intake.{json,md}`, `build/alignment.{json,md}`, `build/align-cache/` (all generated)

Local tooling (git-ignored): `.venv/` (python venv with `--system-site-packages` + faster-whisper 1.2.1), `.cache/whisper` (model, 514 MB), `.cache/tmp`, `.cache/pip`.

## HANDOVER.md
One page, five parts: the folder tree (`episode.yaml`, `BRIEF.md`, `script/SNN-slug.md`, `audio/SNN.wav|mp3`), the ownership table (you: yaml/BRIEF/script/audio; Claude proposes: `storyboard/`; generated: `build/`, `renders/`), a full `episode.yaml` and scene-file example, the rules (ids S01–S99 in order, audio name = scene id, ≤1 s edge silence, same voice for all scenes, script text = spoken text, 120–180 wpm), the three commands, and the typical loop. Silent scenes use `audio: none`.

## CLI
```text
python tools/studio.py new ep02-caching
python tools/studio.py intake <episode> [--allow-missing-audio]
python tools/studio.py align  <episode> [--allow-missing-audio] [--model small.en] [--scenes S04,S08] [--threads 2]
```
`<episode>` = id in the episodes folder (resolver from TASK-006) or a path. Exit codes: `intake` exits 1 on any error. `align` runs intake first and refuses to continue on errors.

- `new`: refuses existing folders and bad ids (`Bad_Name` → "Episode id must look like ep02-caching…").
- `intake` on EP01 (excerpt of `build/intake.md`):
  ```
  | S04 | The fix: load balancer, scale out | 2 | 71 | S04.wav | 34.06 | 0.53 | 0.27 | -21.6 | -4.4 | 128 |
  | S08 | Algorithm 3: Least connections    | 3 | 67 | S08.wav | 25.75 | 0.30 | 0.02 | -21.8 | -5.1 | 158 |
  Totals: 15 scenes, 877 words, 59.81 s of audio.   Result: OK (with warnings)   # 12 "audio missing" warnings
  ```
  Without `--allow-missing-audio` the same run prints `Result: FAILED (12 error(s))` and exits 1.
  Checks: front matter, id format / order / duplicates / gaps (gap = warning), filename starts with id, chapter exists in `episode.yaml`, narration present unless `audio: none`, audio readable. Measures: duration, leading/trailing silence and longest inner pause (10 ms RMS frames, −40 dBFS), integrated loudness + peak (ffmpeg ebur128), words/min over the speech part. Converts to `build/audio/SNN.wav` (48 kHz mono 16-bit; originals untouched; skipped if the source hash is unchanged).
- `align`: see next section. Output files `build/alignment.json` (per scene: every script word with `start`, `end`, `conf`, `status` = match | changed | missing, plus `raw_start/raw_end`, `snapped_*`, `interpolated`) and `build/alignment.md`.

## Alignment quality
Model: faster-whisper 1.2.1, `small.en`, CPU int8, `temperature=0`, beam 5, 2 threads. Speed: 17.6 s transcription for 59.8 s of audio (~3.4× realtime); model loads in ~2.3 s.

| Scene | Script words | Match | Changed | Missing | Extra | Mean confidence |
|---|---|---|---|---|---|---|
| S04 | 71 | 71 | 0 | 0 | 0 | 0.96 |
| S08 | 67 | 67 | 0 | 0 | 0 | 0.98 |

(First pass had 1 "changed": `balancer's` vs ASR `balancers`. Normalisation now drops apostrophes.)

**Beat validation** (`python tools/legacy-ep01/check_alignment.py`; pause-based frame from `legacy/timing.json` vs `lead + round(aligned start × 30)` of the beat's trigger word):

| Scene | Beat | Word | Pause-based f | Aligned f | Diff |
|---|---|---|---|---|---|
| S04 | B1 | The | 36 | 36 | 0 |
| S04 | B2 | Run | 140 | 140 | 0 |
| S04 | B3 | scale | 321 | 322 | +1 |
| S04 | B4 | That's | 502 | 502 | 0 |
| S04 | B5 | one | 689 | 682 | **−7** |
| S04 | B6 | Every | 805 | 805 | 0 |
| S04 | B7 | So | 993 | 993 | 0 |
| S08 | B1 | Round | 24 | 24 | 0 |
| S08 | B2 | exporting | 290 | 291 | +1 |
| S08 | B3 | Least | 365 | 365 | 0 |
| S08 | B4 | Server | 561 | 562 | +1 |
| S08 | B5 | When | 719 | 719 | 0 |

12 beats: 11 within 3 f, max 7 f, mean 0.8 f. S04 B8 is the "(end)" marker, not a word, so it is not compared.
- **Caveat on the comparison:** the first run, using raw Whisper times, was much looser (3 of 12 within 3 f; first word of a clip 9–16 f early; phrase-start words up to 13 f off). Whisper's word timestamps are loose at phrase edges. I added a deterministic correction, `snap_to_energy`: the first word not wholly inside the silence before a speech onset gets the onset time, and the same for phrase ends. So phrase-start agreement with the pause-based beats is now partly by construction (both use the same energy edges), and the mid-phrase word is the real test.
- **The one outlier, S04 B5 "one" (−7 f / 0.23 s)**, is mid-phrase ("…clients only ever see **one** address"). The TASK-004 placement spread words inside a segment by letter weight, which is an estimate. The aligned time is the measured one, so the beat should move 7 frames earlier when the renderer switches to alignment times. I'd trust the aligner here but have not verified by ear.
- **Determinism:** `alignment.json` md5 is identical across re-runs and after deleting the transcript cache and re-transcribing (`ae5154de…`). Raw Whisper log-probs vary slightly between runs, but not enough to change rounded word times here. The transcript is cached by audio hash + model to keep this stable.
- Not tested: audio with real mismatches (missing / extra / changed words). The logic was exercised on a synthetic transcript only (one `um`, a spoken `3` against `three`, a hyphenated word, a dropped last word: all classified correctly). No audio from other voices or other scenes exists yet.

## EP01 conversion
- `script/` has 15 files named from the storyboard slugs, narration verbatim from `legacy/script.md` (877 words, same as the old total), titles quoted because several contain `: `.
- Chapters from the previous comments in `episode.yaml`: S03→1, S04→2, S05–S09→3, S10→4, S11→5, S12→6, S13→7; S01, S02, S14, S15 have none. S02 is `audio: none`.
- I added the old "On-screen key text" lines as `> onscreen:` hints. They are not narration, so they don't affect word counts.
- `legacy/` is untouched. The legacy pipeline (`regen.py`, etc.) still reads `legacy/script.md`; switching it to `script/` is for a later task.

## Decisions made (and why)
- **Own venv on D:** — see Problems. `.venv/` + `.cache/` are git-ignored; model cache default is `<repo>/.cache/whisper` (override `--model-dir` / env `STUDIO_MODEL_DIR`).
- **`HF_HUB_DISABLE_XET=1` set by the tool:** the first download via the default xet path hung at 0 bytes for 10 min; the plain HTTP path worked (slowly, ~0.3 MB/s, ~25 min for 480 MB).
- **Audio decoded with ffmpeg, not PyAV:** the installed `av` was incompatible with faster-whisper's call (`metadata_errors`). ffmpeg → 16 kHz float32 is also version-independent.
- **Retry on allocation errors:** with C: full, Windows commit memory was ~2.5 GB and CTranslate2 failed `mkl_malloc` about 1 time in 3. The tool retries up to 4× and uses 2 threads by default.
- **YAML `no` key:** unquoted `no:` parses as boolean `false` in YAML 1.1. The parser accepts it, the templates and EP01 use `"no"`, and HANDOVER.md warns about it.
- Gaps in scene ids are warnings, not errors (a deliberate skip is plausible); duplicates and out-of-order ids are errors.
- Transcript cache lives in `build/align-cache/` (generated, git-ignored via `**/build/`; episodes folder is outside git anyway).

## Problems / risks found
1. **C: drive is 100% full (39 MB free)**, also reported by Claude Code's temp dir (0 MB free). It broke the first `pip install` and makes Whisper allocations flaky. I did not delete anything on C:. This needs your attention; the cause is not in this repo.
2. Whisper word times are not frame-accurate at phrase edges (fixed by energy snapping, see above). Mid-phrase accuracy rests on Whisper alone; I only had one mid-phrase check (B5).
3. `small.en` is the only model tried. Its `balancers` vs `balancer's` miss shows the aligner is sensitive to ASR spelling; normalisation handles the cases seen so far.
4. `TASK-008.md`, `TASK-009.md`, `REPORT-004B-feedback.md` and `.gitignore` show unstaged modifications in `git status` that I did not make (apart from `.gitignore`); I left them alone.
5. Nothing from this task is committed yet.

## Questions for the creative director
1. Commit this task as "TASK-007: handover contract, studio CLI, alignment"? (`.venv/`, `.cache/` are ignored.)
2. Switch the beat/word timing source to `build/alignment.json` in TASK-008 (replacing the pause-based `vo_timing.py`)? That would move S04 B5 by 7 frames.
3. Fine to keep `small.en` (≈480 MB), or do you want `medium.en` for the next episodes (slower, ~1.5 GB)?
4. Can you free space on C: so the Whisper retry workaround isn't needed?

## Effort log
- Cleanup inventory + deletion: ~10 min (hash/diff of 1,410 files; 1,237 of the old files were a junk `node_modules-linux-partial`). One-off.
- HANDOVER + templates + `studio.py` (`new`/`intake`): ~45 min of writing; reusable for every episode.
- Aligner: 3 iterations (normalisation → energy snapping → phrase-start rule). Reusable.
- Environment: pip failure on full C:, venv on D:, stalled then slow model download (~35 min wall-clock, mostly waiting), PyAV mismatch, mkl_malloc flakiness: ~1 h, all one-off but documented.
- EP01 conversion: scripted once (not kept; one-off, output is the files).

## For you to verify
1. Read the guide and say if anything is unclear: `D:\my-works\video-lab\explainer-studio\docs\HANDOVER.md`. Good: you could set up EP02 from it alone.
2. Open the intake table: `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\build\intake.md`. Good: S04/S08 rows filled (34.06 s / 25.75 s, 128 / 158 wpm), other scenes "missing", S02 "none".
3. Skim one converted script file against the old text: `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\script\S04-load-balancer.md` (vs `…\legacy\script.md`). Good: same words, front matter has chapter 2.
4. Open `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\build\alignment.md`. Good: S04/S08 all matched, no mismatch section.
5. Ear-check the one outlier: play `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\audio\S04.wav` around 22.1 s (the word "one" in "…ever see one address"). Good: the word starts near 22.07 s (aligned, frame 682) rather than 22.30 s (old estimate, frame 689). `alignment.json` S04 word 46 has the exact time.
6. Try the scaffold: `$env:EXPLAINER_EPISODES_DIR='D:\tmp-eps'; D:\my-works\video-lab\explainer-studio\.venv\Scripts\python D:\my-works\video-lab\explainer-studio\tools\studio.py new ep99-test` (then delete `D:\tmp-eps`). Good: folder with yaml, BRIEF, S01 example, `audio\`.

## Cleanup
Deleted (with your explicit yes), all git-excluded duplicates inside the old clone `D:\video-shotcraft`:
- `D:\video-shotcraft\productions\` (1.6 GB: `_kit` 781 MB, `ep01-load-balancer` 832 MB, incl. node_modules/out)
- `D:\video-shotcraft\trials\` (23 MB, incl. `glow-orb-ambient\out` 2 mp4s ≈ 10 MB and `_to_delete` 14 MB junk)
- `D:\video-shotcraft\docs\` (718 KB) and `D:\video-shotcraft\CLAUDE.md` (4 KB)
Verification before deletion: every source/doc file had a counterpart in explainer-studio or explainer-episodes (hash match, or same-named file differing only by path/content edits from TASK-004C/006: similarity 0.5–1.0, `kit.ts` and `SeriesStage.tsx` being the lowest because they were rewritten). Not duplicated and therefore **lost with your OK**: 5 `Dev-*.mp4` kit spike renders (~37 MB), 2 glow-orb trial mp4s (~10 MB), `productions\_kit\out\qa` stills.
The clone `D:\video-shotcraft` itself (upstream library) is kept; nothing else outside the repo was touched.
Created and kept (git-ignored): `.venv\`, `.cache\whisper` (514 MB), `.cache\pip`, `.cache\tmp`: `D:\my-works\video-lab\explainer-studio\`. Proposed for deletion when no longer needed: `.cache\pip` and `.cache\tmp` (scratch).

## Proposed next step
TASK-008 (scene spec + SceneRenderer, EP01 slice as specs), using `build/alignment.json` for word timing if you agree to question 2.
