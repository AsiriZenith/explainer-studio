# HANDOVER — how you hand an episode to the studio

Short version: **you write the script and provide the audio; the studio does everything else.**
Everything lives in the episodes folder (outside git): `D:\my-works\video-lab\explainer-episodes\` (override: env `EXPLAINER_EPISODES_DIR`).

## 1. Folder

```
epNN-slug/
├── episode.yaml          id, title, series, target_minutes, chapters: [{no, title}], voice: {tool, voice, settings}
├── BRIEF.md              audience, learning goals, must-avoid
├── script/SNN-slug.md    one file per scene (you write)
└── audio/SNN.wav|.mp3    one file per scene (you provide; keep originals in audio/source/ if you like)
```

| Who owns it | What |
|---|---|
| **You** | `episode.yaml`, `BRIEF.md`, `script/`, `audio/` |
| **Claude proposes, you approve** | `storyboard/` (scene designs, decisions) |
| **Generated — never edit** | `build/` (converted audio, intake/alignment reports, staged assets), `renders/` |

## 2. episode.yaml

```yaml
id: ep02-caching            # = folder name
title: Caching
series: System Design · Interview Prep
target_minutes: 7
chapters:                   # quote the key: "no" (unquoted `no` is read as false by YAML; the tool tolerates it anyway)
  - { "no": "01", title: "Why cache?" }
  - { "no": "02", title: "Eviction" }
voice:                      # same voice + settings for every scene
  tool: ElevenLabs
  voice: "Adam"
  settings: "stability 0.5, speed 1.0"
```

## 3. Scene file — `script/S03-why-cache.md`

```markdown
---
id: S03
title: Why cache?
chapter: 1                  # optional; must exist in episode.yaml
---
Narration exactly as spoken. One idea per sentence. Numbers as you say them.

> visual: optional idea / must-show
> onscreen: "Optional key text"
```

Silent scene (e.g. the intro card): put `audio: none` in the front matter and leave the narration empty.

## 4. Rules

- Scene ids `S01…S99`, in play order, no gaps, no duplicates. File name starts with the id.
- Audio file name = scene id (`S03.wav` or `S03.mp3`). One file per scene.
- Leading and trailing silence ≤ 1 s. Same voice and settings for all scenes.
- The text in the script **is** the text that must be spoken: the aligner matches script words to audio words, so
  if you change a sentence in the script, regenerate that scene's audio (or edit the script back).
- Lines starting with `>` are hints, not narration. Everything else in the body is narration.
- Pace target 120–180 words/min (≈150 is comfortable).

## 5. Commands (from the repo root, Python 3.12; this machine uses `.venv\Scripts\python`)

```text
python tools/studio.py new ep02-caching             # scaffold folder + templates
python tools/studio.py intake ep02-caching          # validate script + audio, convert to build/audio/*.wav, measure
python tools/studio.py align  ep02-caching          # forced alignment: every script word gets start/end seconds
python tools/studio.py build  ep02-caching          # (Claude runs this) storyboard specs + alignment -> build/scenes.json + timeline.md
python tools/studio.py render ep02-caching          # (TASK-009) per-scene chunks + cache, audio master -14 LUFS, QA -> renders/
python tools/studio.py export ep02-caching          # (TASK-009) renders/final/: <id>-vN.mp4 + chapters.txt + thumbnails + manifest.json; renders/final/youtube/captions-vN.en.srt
```

**Captions.** Burned-in captions are in the video; the SRT (`renders/final/youtube/captions-vN.en.srt`) is only for YouTube. It deliberately does
not share the MP4's base name, because players such as PotPlayer auto-load a same-named sidecar on top of the burned-in captions ("double subtitles").
Never put an `.srt` / `.ass` / `.vtt` next to a video with the video's base name.

**Approving scenes.** `storyboard/APPROVED` is yours: list the approved scene ids, one per line (or `all`; `#` starts a comment).
`build` without `--draft` only accepts scenes listed there; edit a scene's spec and you re-approve it. `export` needs a real (non-draft) build.
**Render options.** `render --scenes S03,S07` renders/concats only those scenes; `--draft` = half size, fast; `--force` ignores the cache.
**Background bed.** `episode.yaml`: `bgm: { track: audio/bgm/calm-ambient-piano.mp3 }` (beds in `packages/kit/public/audio/bgm/`, see its CREDITS.md);
`build --bgm <name>` overrides it for one build (ear-check). Short beds loop with a 3 s crossfade.

Add `--allow-missing-audio` while only some scenes have audio. Outputs (all in `build/`): `intake.md` (read this),
`intake.json`, `alignment.md` (mismatches: read this), `alignment.json` (word times used by the renderer).
`intake` exits non-zero on errors (missing front matter, unknown chapter, missing/unreadable audio) and warns on odd pace
(<120 or >180 wpm) or long silences. `align` needs the Whisper model once (~480 MB download, cached in `.cache/whisper`).

## 6. Typical loop

1. `new` → fill `BRIEF.md`, `episode.yaml`.
2. Write `script/*.md`; ask Claude to review the script (pace, one idea per scene).
3. Generate audio per scene with the same voice; drop into `audio/`.
4. `intake` → fix anything it flags. `align` → read `alignment.md`; if a scene differs from the script, regenerate it.
5. Hand over: "storyboard EPNN" — Claude proposes `storyboard/`, you approve, then it is built and rendered.
