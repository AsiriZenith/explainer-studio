# VOICE — how narration is generated

You write the script; `studio voice` speaks it with **Kokoro-82M**, offline, on this machine.

```text
python tools/studio.py voice ep02-caching                         # all scenes -> audio/SNN.wav, then speech check
python tools/studio.py voice ep02-caching --scenes S04,S08        # some scenes
python tools/studio.py voice ep02-caching --preview               # into build/voice/preview/, audio/ untouched
python tools/studio.py voice --audition ep02-caching --scenes S04,S08
python tools/studio.py intake ep02-caching                        # then as before
python tools/studio.py align  ep02-caching
```

## Setup (once per machine)

- `.venv\Scripts\python -m pip install -r requirements.txt` (Python 3.12).
- Model files in `<repo>/.cache/kokoro/` (git-ignored), or point env `KOKORO_DIR` at them:
  `kokoro-v1.0.onnx` (325,532,387 bytes) and `voices-v1.0.bin` (28,214,398 bytes).
- ffmpeg on PATH. The Whisper model (speech check) is downloaded once into `.cache/whisper`.

## Voice settings — `episode.yaml`

```yaml
voice:
  tool: kokoro              # `manual` (or anything else) = you provide the audio; `voice` will not write into audio/
  voice: af_heart           # or a blend: "af_heart*0.6+af_bella*0.4" (weights are normalised)
  speed: 0.9                # 0.5 - 2.0
  lang: en-us
  sentence_pause: 0.25      # seconds
  clause_pause: 0.1
  pause_per_sentence: false # TASK-024: true = each sentence is synthesized alone and joined with a real `sentence_pause` of silence
```

**`sentence_pause` alone does almost nothing** (TASK-024): kokoro-onnx adds it only where it splits a long text into batches (about every 500 phonemes), and Kokoro already leaves ≈ 0.4 s after a full stop. To make a scene breathe, set `pause_per_sentence: true` and a `sentence_pause` above that (EP02 uses 0.55). Cost: sentences are synthesized one by one, so prosody and Whisper's hearing change slightly (re-check `asr:` lines; a one- or two-word sentence such as "No." stays attached to the next one because it is read badly alone). Without the key the cache key and the audio are unchanged.

Missing keys take the values above. An unknown voice name prints the list of available ones.

## What it writes

- `audio/SNN.wav`: trimmed at 2 % of peak, keeping 30 ms before and 80 ms after.
- `build/voice/report.json`: per scene, the spoken text, duration, cache key and speech-check result.
- A scene is regenerated only when its spoken text, the voice settings or the model change (`--force` overrides).
- A file in `audio/` that `voice` did not make stops the run before anything is written: move it to `audio/source/`.
  `--force` replaces it (including an `.mp3` of the same scene).

## Pronunciation

Captions and alignment always use the script text. Only the voice hears the changes below.

1. **Lexicon** (`written: spoken`): series file `packages/kit/voice/lexicon.yaml`, merged with `<episode>/lexicon.yaml`
   (the episode wins). Case-sensitive whole words; keys may contain punctuation (`/api`).
2. **`say:`** in a scene's front matter replaces the whole spoken text of that scene (the lexicon is not applied to it).

Do not spell a letter A on its own (`H A`, `A P I`): it is read as the article "a". Write `H.A.` or `API`.

## Speech check

Whisper (`small.en`) transcribes each file and compares it with the script, ignoring case, punctuation, word splitting
("web sockets" = "WebSockets") and digit/word form of numbers. A difference prints a table and exits 1.

- Listen to the scene first.
- Spoken wrongly: fix it with the lexicon or `say:`.
- Spoken correctly but transcribed differently: add `asr:` to the scene's front matter with the full text Whisper hears.

```markdown
---
id: S11
title: L4 vs L7
asr: Load balancers also differ ... Tools like Nginx and HAProxy can work at either layer ...
---
```

A passing check is not proof of good pronunciation: Whisper tends to hear what makes sense. Listen once to
unusual names and acronyms.

## Audition and changing the voice

`--audition` renders the chosen scenes with each candidate (list in `tools/lib/voice_cmd.py`) plus the current audio,
all matched to -19 LUFS, into `renders/audition/` (`voice-audition.wav`, `.mp3`, `audition.md` with timestamps).
To change voice: edit `episode.yaml`, run `voice`, `intake`, `align`, `build`, `render`. Scene timing follows the new audio.
