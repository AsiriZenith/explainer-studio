# REPORT-013 — Local voice generation (Kokoro) + voice audition
Task: docs/tasks/TASK-013.md · Date: 2026-12-08 · Status: done (stopped at the gate: you pick the voice)

## Summary
- `studio voice` generates narration offline from the script, caches per scene and checks it with Whisper.
- The audition is ready: 5 Kokoro candidates + the current Higgsfield audio, S04 + S08 each.
- EP01 preview of all 14 narrated scenes: 13 pass the speech check, S11 has one flag (see Speech check).
- Two seeded lexicon spellings in the task were mispronunciations; corrected (see Lexicon).
- EP01's `audio/`, `episode.yaml` and scripts are unchanged. TASK-012 work is committed (`bf86225`, no push).

## Deliverables
- New: `tools/lib/voice.py`, `tools/lib/voice_cmd.py`, `tools/lib/textnorm.py` (moved out of `studio.py`),
  `tools/test/test_voice.py`, `packages/kit/voice/lexicon.yaml`, `requirements.txt`, `docs/VOICE.md`, `THIRD_PARTY_NOTICES.md`.
- Changed: `tools/studio.py`, `tools/templates/episode.yaml`, `docs/HANDOVER.md`, `docs/STORYBOARD-PLAYBOOK.md`, `docs/README.md`.
- Episode folder: `renders/audition/`, `build/voice/preview/` + `preview.json`, transcripts in `build/align-cache/`.
- TASK-013 changes are **not committed** (the task only asked for the TASK-012 commit). That commit also includes `TASK-014.md`.

## Environment
- Added to `.venv` (Python 3.12.10): kokoro-onnx 0.6.1, espeakng-loader 0.2.4, phonemizer 3.6.0, soundfile 0.14.0, soxr 1.2.0.
  Already there: onnxruntime 1.31.1, numpy 2.5.4, faster-whisper 1.2.1, av 19.0.2. `pip check`: no broken requirements.
- av 19 does break faster-whisper's own file decoding (`metadata_errors`). The studio decodes with ffmpeg, so it is not affected.
- Model files copied (not downloaded) to `.cache/kokoro/`; sizes verified: 325,532,387 and 28,214,398 bytes. `KOKORO_DIR` overrides.
- `studio.py` restarts itself in UTF-8 mode if needed. The espeak-ng short-path copy is implemented but not triggered here
  (the path is short enough), so that branch is untested.

## voice command
- `voice <ep> [--scenes] [--force]`, `voice --audition <ep> --scenes …`, plus one addition: `--preview`
  (writes to `build/voice/preview/` only; needed to check EP01 without touching its audio).
- Refuses unless `voice.tool: kokoro`. It also refuses, before writing, if `audio/` holds a file it did not generate.
- The pause settings use kokoro-onnx's own `sentence_pause` / `clause_pause` (defaults 0.25 / 0.1 s).
- Tested on a throwaway episode: generate → cached on re-run → `intake` → `align` (10/10 words, reused transcript) → refusal.
- Unit tests: 10 pass (`.venv\Scripts\python -m unittest discover -s tools/test`).

## Speech check
- Same Whisper model and transcript cache as `align`. Ignores case, punctuation, number form and word splitting.
- EP01 preview (`af_heart` 0.9): S11 only. Script "engine-x", heard "Nginx". The phonemes are "engine ex", so the audio
  should be right, but I cannot listen, so **no `asr:` override was added** (the task requires listening first).
- In TASK-014, either add that override or write `NGINX` in the S11 script (the lexicon speaks it "engine x", the check
  then matches, and the caption shows the real name). I recommend the second.
- Limit: a pass does not prove pronunciation. Whisper heard "API" even for the wrong seed spelling "A P I".

## Lexicon
| Written | Spoken | Note |
|---|---|---|
| NGINX | engine x | as seeded |
| HAProxy | H.A. proxy | seed "H A proxy" is read "aitch uh proxy"; Whisper heard "H, a proxy" in 3/3 voices |
| H-A-Proxy | H.A. proxy | EP01 S11's current spelling |
| /api | slash API | seed "slash A P I" is read "slash uh P I" (phonemes) |
| /images | slash images | as seeded |

## Audition
`D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\audition\voice-audition.mp3` (also `.wav`, `audition.md`)

| # | Candidate | Starts | S08 at | Ends |
|---|---|---|---|---|
| 1 | `af_heart` 0.9 | 0:00.0 | 0:26.4 | 0:49.7 |
| 2 | `af_heart` 1.0 | 0:51.7 | 1:16.6 | 1:38.3 |
| 3 | `af_bella` 0.9 | 1:40.3 | 2:07.0 | 2:30.8 |
| 4 | `af_heart*0.6+af_bella*0.4` 0.9 | 2:32.8 | 2:59.3 | 3:22.6 |
| 5 | `am_michael` 0.9 | 3:24.6 | 3:53.2 | 4:18.2 |
| 6 | Higgsfield (reference) | 4:20.2 | 4:55.2 | 5:21.0 |

Loudness in the WAV is −19 ± 0.1 LUFS per candidate; the MP3 reads about 0.5 LU lower, equally for all. All Kokoro takes pass
the speech check.

## Licences
`THIRD_PARTY_NOTICES.md`: Lemo-Opuscar MIT notice, Kokoro-82M Apache-2.0 (hexgrad; ONNX export via kokoro-onnx),
espeak-ng / phonemizer GPL (local use, not redistributed). No Lemo-Opuscar Markdown was copied.

## Decisions made (and why)
- `say:` is used verbatim (no lexicon), so it is always exactly what you wrote.
- Added `--preview` and the foreign-file refusal to protect existing recordings.

## Problems / risks found
- Generation plus check takes about 5 minutes for all of EP01 on this machine.
- Scene lengths change with a new voice; TASK-014's story checks may need spec fixes.

## Questions for the creative director
1. Which voice and speed (1–5)?
2. For S11, may TASK-014 change "engine-x" / "H-A-Proxy" to "NGINX" / "HAProxy" in the script?

## Effort log
One session. Reused: `align` transcription and normaliser, loudness measurement. Everything new is episode-agnostic.

## For you to verify
1. Listen to `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\audition\voice-audition.mp3` and pick one.
   Good: natural pace, clear technical words, a voice you can take for 7 minutes.
2. Listen to `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\build\voice\preview\S11.wav` (near the end and the
   middle). Good: "engine ex", "H A proxy", "slash A P I", "slash images".

## Cleanup
- Deleted: the throwaway test episode in the session scratchpad and the audition work files.
- Kept: `D:\my-works\video-lab\explainer-studio\.cache\kokoro` (338 MB, needed).
- Proposed (TASK-014 already lists them): `D:\my-works\video-lab\explainer-studio\.cache\pip` (16 MB).
- After you pick: `…\ep01-load-balancer\renders\audition` (36 MB) and `…\build\voice\preview` (about 16 MB) can go.

## Proposed next step
Record your pick in `REPORT-013-feedback.md`, then run TASK-014.
