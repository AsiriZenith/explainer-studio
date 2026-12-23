# PROJECT-CONTEXT — what the UncodeDev engine is and how an episode is made

(State of 2026-12-15, after TASK-018. Written for a reader who has seen none of the earlier chats.)

## What it is
A local, deterministic pipeline that turns **a script** into a **narrated, animated 1080p/30fps explainer video** for the YouTube channel
**UncodeDev** (@uncodedev, "The systems behind the code."): CS / system-design topics for junior and mid engineers preparing for interviews, 6–12 min.
Remotion 4 + TypeScript for pictures, Kokoro (local TTS) for the voice, Whisper for alignment, ffmpeg for audio and export.
Diagrams are computed by a simulation (e.g. a load balancer's real decisions), so the picture cannot teach something wrong.

## Who does what
- **The user** = creative director: writes `BRIEF.md`, `episode.yaml`, the scripts; approves storyboards (`storyboard/APPROVED`); watches every cut.
- **Claude chat (this Project)** = plans, writes `TASK-XXX.md`, reviews `REPORT-XXX.md`, records decisions in `REPORT-XXX-feedback.md`.
- **Claude Code** = executes a task in the repo, writes the report, stops at the task's gate.

## Default way to make an episode (from 2026-12-21, EP02 v4 / TASK-033)
Every upcoming episode follows the EP02 v4 remake: an approved **plain script built on everyday pictures** (e.g. gym class counting off,
a 12-hour clock; a small cast that stays the same the whole way) → the **3-gate flow** of TASK-033 (Gate B draft → the user approves →
Gate C final) → an independent **fresh-eyes check** on the whole draft → final. The user runs these tasks in **Claude Code with Opus at high effort**.
Details: `LESSONS-EP02.md` § v4 remake.

## Upload schedule (user, 2026-12-21)
New videos go out **Tue · Fri · Sun at 8:30 PM Sri Lanka time** (10:00 AM ET); 3 a week at first, maybe 2 later. Each one is a new upload, scheduled in YouTube Studio by the user.
EP01 v12: Sun 20 Dec 2026 · EP02 v4: Tue 22 Dec · EP03 v1: Fri 25 Dec · then Sun 27 Dec, Tue 29 Dec, …

## Pipeline, end to end
1. **Script** — `script/SNN-slug.md`, one idea per scene, the text IS what is spoken (`> visual:` / `> onscreen:` lines are hints).
2. **Voice** (`voice`) — Kokoro `af_heart`, speed 1.0, `audio/SNN.wav`; written→spoken **lexicon**, `say:` overrides.
3. **Speech check** — Whisper re-transcribes each file and diffs it with the script; `asr:` front matter for harmless transcription differences.
4. **Intake / align** — validate script + audio; forced alignment gives every script word a start/end time (`build/alignment.json`) = the only timing source.
5. **Storyboard → specs** — Claude proposes `storyboard/SNN-*.md`, each with a ```` ```scene ```` YAML spec whose anchors are **words**, never frame numbers. User approves per scene.
6. **Build** — specs + alignment → `build/scenes.json`: runs the simulation, resolves anchors, checks `expect:` **story checks** (a violated claim fails the build), runs **lints** (empty stage, label collisions), typechecks the code (`tsc`).
7. **Render** — one chunk per scene, **content-hash cache** (an intro-only change re-renders ~2 scenes; a NetworkGraph change re-renders every graph scene), then the **audio master** (VO + ducked BGM + SFX, −14 LUFS) and **QA** on the final mix.
8. **Export** — `renders/final/<id>-vN.mp4`, `chapters.txt`, thumbnails, `youtube/` package (captions SRT, `upload.md`: titles, description, tags, checklist).

## Folders
- **Engine (git)** `D:\my-works\video-lab\explainer-studio`: `packages/kit` (all visuals, audio, spec schema, tests) · `packages/studio` (the one Remotion project; `EPISODE=<id>`) · `tools/` (`studio.py` CLI, `studio/*.mjs`) · `docs/` (process, `tasks/episode-N/`, `reports/episode-N/`, this pack) · `vendor/video-shotcraft` (read-only submodule: shot recipes) · `trials/`.
- **Episodes (NOT git)** `D:\my-works\video-lab\explainer-episodes\system-design\epNN-slug\` (AI course lessons: `ai\claude-course\claude-course-MM-LL-slug\`, joined video in `ai\claude-course\_full-course\`): `episode.yaml`, `BRIEF.md`, `script/`, `audio/`, `lexicon.yaml`, `storyboard/` (+ `APPROVED`, `decisions.md`), `build/` (generated), `renders/` (generated: `scenes/` cache, `final/`, `qa/`). `_channel/` holds profile/banner/watermark art.
- Any visual an episode needs becomes a **kit component** (props-driven, tested) — never code in an episode folder.

## CLI (repo root; this machine: `.venv\Scripts\python tools/studio.py …`)
| Command | Does |
|---|---|
| `new <ep>` | scaffold an episode folder from templates |
| `voice <ep> [--scenes S04,S08] [--force] [--preview \| --audition]` | Kokoro narration + speech check |
| `intake <ep>` | validate script/audio, convert to `build/audio`, measure pace and silences → `build/intake.md` |
| `align <ep>` | forced alignment → `build/alignment.json`, `alignment.md` (read the mismatches) |
| `build <ep> [--draft] [--scenes …] [--bgm NAME] [--skip-typecheck]` | specs → `build/scenes.json` + `timeline.md`; warnings = lints; non-draft needs `storyboard/APPROVED` |
| `render <ep> [--scenes …] [--draft \| --quick] [--force] [--explain-cache [--dry-run]] [--audio-engine ffmpeg\|remotion] [--concurrency N]` | cached chunk render + audio master + QA. `--draft` = full size, cheaper encode; `--quick` = old half-size; audio master from the direct ffmpeg mixer (seconds) |
| `make <ep> [--until voice\|align\|build\|draft\|final] [--scenes …] [--skip voice,align] [--no-review]` | **the whole chain, cached** (HIT/MISS per step, timing table in `build/make-log.md`, resumes after a failure), ends with `review` |
| `review <ep> [--gate preview\|draft\|final]` | `renders/review/index.html` (stills, pace, lint, audio checks, what changed, Watch these, fresh-eyes) + `NOTES.md` for the user's notes |
| `export <ep>` | final mp4 vN, chapters, thumbnails, captions SRT, manifest |
| `typecheck` | `tsc --noEmit` for kit and studio (also run by `build`) |
Also `python tools/studio/channel_art.py <ep>` (profile/banner/watermark), `python packages/kit/scripts/brand-extract.py` (logo layers).

## Current state
- **EP01 "Load Balancer"** (15 scenes, 7 chapters, ≈6:15) is **finished**: **v8** (`renders/final/ep01-load-balancer-v8.mp4`) is the newest cut, v6/v7 are older; audio is identical across v6–v8; the **YouTube upload is still pending** (the user decides the version and uploads manually; `renders/final/youtube/upload.md` has everything).
- Engine is clean: `tsc` 0 errors, kit tests green, no known label collisions in EP01. Known EP01 leftovers (not fixed on purpose): empty-stage lint findings in S04, S06, S08, S11, S13, S15.
- Next: **EP02** (teaser in EP01's outro: Consistent Hashing). EP02's tasks start at **TASK-019** in `docs/tasks/episode-2/`.
- Git: local commits by Claude Code; **the user pushes manually**.
