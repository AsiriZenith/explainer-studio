# TASK-013 — Local voice generation (Kokoro TTS) in the studio pipeline + voice audition

**Type:** engine feature. **Prerequisite:** REPORT-012-feedback "Direction change". Run in `explainer-studio`.
**Reference (read-only):** `D:\my-works\lemo-opuscar` — `core/tts/tts.py`, `core/tts/asr_check.py`, `films/*/lexicon.json`,
`films/*/make_lines.py`, `core/audio/sfx.py` (MIT code). **Never copy its Markdown files (CC BY-NC 4.0)** — write our own docs.
**Output:** `studio voice` + audition, lexicon support, licence notices, docs, `docs/reports/REPORT-013.md`
**Gate:** stop — the user picks the voice **by ear** from the audition file.

## 0. Commit
Commit pending work (TASK-012 engine changes, REPORT-012-feedback, this task, `tasks/archive/TASK-012A.md` move) as
"TASK-012: subtitles, audio on final mix, legibility → v3". No push.

## 1. Environment
- Add to the repo `.venv` (Python 3.12): `kokoro-onnx==0.6.1` (+ its deps `espeakng-loader`, `phonemizer`, `onnxruntime`),
  `soundfile`, `soxr` — check compatibility with the installed faster-whisper; we decode with ffmpeg, so `av` pins only matter if
  something imports it. Record versions in a requirements file.
- **Model files:** copy `kokoro-v1.0.onnx` + `voices-v1.0.bin` from `D:\my-works\lemo-opuscar\core\tts\` (do not download) into
  `<repo>/.cache/kokoro/` (git-ignored); verify sizes (325,532,387 / 28,214,398 bytes). Env override `KOKORO_DIR`.
- Windows: set `PYTHONUTF8=1` for every Python call; handle the espeak-ng data path length limit (short copy under `.cache`);
  TEMP stays on D: (existing rule).

## 2. `python tools/studio.py voice <ep> [--scenes S04,S08] [--force]`
- Input: `script/SNN-*.md` narration (display text), optional front matter `say:` (full spoken text) and `asr:` (expected
  transcription when Whisper mis-hears a correct word), **lexicon** = series lexicon `packages/kit/voice/lexicon.yaml` merged with
  `<ep>/lexicon.yaml` (written → spoken, applied on word boundaries with `(?<!\w)…(?!\w)`), voice config in `episode.yaml`:
  `voice: {tool: kokoro, voice: "af_heart" | "af_heart*0.6+af_bella*0.4", speed, lang, sentence_pause, clause_pause}`.
- Output: `<ep>/audio/SNN.wav` (generated; trim at 2 % of peak, keep 30 ms before / 80 ms after), `build/voice/report.json`.
  Cache per scene: hash(spoken text + voice config + model) → skip unchanged scenes. Manual audio stays possible
  (`voice.tool: manual` → `voice` refuses to overwrite).
- **Speech check:** reuse our existing alignment (faster-whisper small.en): compare expected (`asr` or display text) vs heard,
  normalised (case, punctuation, numbers 0–999 as words). Mismatch → exit 1 with a per-scene table; `intake`/`align` then run as today.
- Seed the series lexicon with known items: `NGINX → engine x`, `HAProxy → H A proxy`, `/api → slash A P I`,
  `/images → slash images`, plus anything the EP01 speech check flags (listen before adding an `asr` override).

## 3. Audition (the gate)
`python tools/studio.py voice --audition <ep> --scenes S04,S08` → `<ep>/renders/audition/voice-audition.wav` (+ mp3):
for each candidate, S04 then S08 narration, 1 s gap, a spoken-free 0.5 s tone between candidates is NOT wanted — use 2 s silence;
loudness-matched to −19 LUFS. Candidates: `af_heart` 0.9, `af_heart` 1.0, `af_bella` 0.9, blend `af_heart*0.6+af_bella*0.4` 0.9,
`am_michael` 0.9 (one male option), **and the current Higgsfield S04/S08 as reference**. Write `audition.md` with the order and
timestamps of each candidate.

## 4. Docs + licences
- Our own docs: `docs/VOICE.md` (how voice works, lexicon, `say`/`asr`, audition, changing voice) + update HANDOVER.md
  (the user now provides **only the script**; audio is generated; manual audio still supported) and STORYBOARD-PLAYBOOK where relevant.
- `THIRD_PARTY_NOTICES.md`: Lemo-Opuscar MIT notice for adapted code; Kokoro-82M Apache-2.0 (hexgrad, ONNX export credit);
  note espeak-ng/phonemizer GPL (local use only, not redistributed).
- Tests: lexicon replacement (word boundaries, punctuation keys), cache key, normaliser, `manual` refusal.

## Report sections
`## Environment` · `## voice command` · `## Speech check` · `## Lexicon` · `## Audition` (file path + order/timestamps) ·
`## Licences` · `## For you to verify` (listen to the audition, pick one) · `## Cleanup`
