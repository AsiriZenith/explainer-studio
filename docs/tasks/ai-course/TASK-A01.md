# TASK-A01: AI course engine setup: second folder, white look, code panel, course join

Status: todo (plan and look A + C approved by Asiri 2026-12-23) · Report: `docs/reports/ai-course/REPORT-A01.md`
Read first: `CLAUDE.md`, `docs/README.md`, `docs/WORKFLOW.md`, `docs/claude-project/ENGINE-CAPABILITIES.md`, `docs/claude-project/LESSONS-EP05.md`.
Look references, in this folder under `look\`: `white-a-clean.png` (A, lessons) and `white-c-glow.png` (C, title cards). Match their manner, not every pixel.
Pilot script, for context only, not approved yet: `SCRIPT-DRAFT-M02-L01.md`.

## Goal

Prepare the engine for a course of about 46 lessons (a new AI playlist) without changing anything in the system design videos.
This task builds no lesson. It ends with **stills for Asiri to approve** and a tested join command. The pilot lesson is the next task (A02).

AI course tasks are numbered A01, A02, …, so they never clash with the TASK-0NN numbers of the system design episodes.

## Before you start

- Start only when no other Claude Code session is rendering. Two renders at once can crash the browser.
- In `explainer-studio`, run `git status`. The new folder starts from the last commit. If engine files (`packages/`, `tools/`) are uncommitted there, **stop and ask Asiri** to commit them first (on 2026-12-23: `NotebookStory.tsx` from the EP04 v2 fix). Uncommitted docs are fine.

## Do

### 1. Second folder
1. From `D:\my-works\video-lab\explainer-studio`: `git worktree add ..\explainer-studio-ai -b ai-course`, then `git submodule update --init` in the new folder.
2. Copy `docs\tasks\ai-course\` into the new folder. **From here on, change files only in `explainer-studio-ai`.** The old folder stays on master, untouched.
3. Install: `npm ci` in `packages\kit` and `packages\studio`, a new `.venv` from `requirements.txt`, and copy `.cache\kokoro` and `.cache\whisper` (not the rest of `.cache`).
4. Baseline: kit tests and both typechecks pass. Note the numbers.
5. The episodes folder is shared: both engine folders resolve to `..\explainer-episodes`. Do not write into `ep01` to `ep05`.

### 2. The `white` look
Add `look: white` beside `classic | crisp | vivid`. It is opt-in per episode; the default for `studio new` stays `crisp`.

| Token | Value | Use |
|---|---|---|
| bg | `#ffffff` | background |
| ink | `#1b1a18` | text, arrows, "Your app" |
| ink2 | `#66625c` | secondary text |
| line | `#dcd9d4` | card outlines |
| soft | `#f3f2f0` | neutral chips |
| orange | `#dd5f2b` | Claude, and what is active now: fills, lines, underlines |
| orangeText | `#c24a18` | orange text on white |
| orangeSoft | `#fdeee6` | soft orange chips, highlighted code line |
| ok | `#1d7a58` | correct, finished (always with ✓) |
| fail | `#b3173b` | failure only (always with ✗ and a dashed edge) |

- Contrast: orange with white text is 3.65 to 1, so only for large text (≥ 34 px and weight ≥ 600). For anything smaller on white, use `orangeText` (4.9 to 1).
- **Orange is not a failure colour here, and crimson is never decoration.** The two must stay easy to tell apart without colour too.
- Stage: two variants. `clean` (A, the default): pure white, no grain, no vignette, no chapter wash. `glow` (C): white with a soft orange glow top right and bottom left, for title cards only; a scene picks it with `stage: glow`.
  Encode a few seconds of `glow` with the final settings (CRF 18) and look for colour bands. If there are any, add a very light fixed dither.
- Shadows only in `glow`. Fonts, type sizes and motion stay as they are. Chapter hues are not used: every module uses the same orange.
- **How:** components read colours through one hook (for example `usePalette()`), which returns today's values for the old looks and the table above for `white`. 36 files use `COLORS` directly, so convert only what the course needs now:
  `SeriesStage`, `ChapterTitle`, `StepList`, `FlipCards`, `CompareTable`, `CornerPills`, and the chips and tags in `custom/flowShared.tsx`.
- **Guard:** a `white` episode that uses a component that is not converted must fail in `build` with a clear message ("NetworkGraph has no white look yet"). It must never render teal on white.

### 3. New components (props-driven, deterministic, `timeline()` hook, tests)
1. **`CodePanel`**: a code card on the white stage.
   - Props: `lines` (or a code string), `lang` (python first, json second), `show[{at, lines}]`, `highlight[{at, lines}]`, `note[{at, line, text}]`, `side: full | left | right`.
   - A highlighted line gets `orangeSoft` and an orange bar on the left; the others stay readable (≥ 0.45). JetBrains Mono ≥ 34 px, at most 14 lines.
   - The build fails if a line does not fit at 34 px. Never shrink or wrap code silently.
   - Syntax colours: a small deterministic tokenizer with at most 4 colours (keyword, string, comment, rest). No new heavy package.
2. **`FolderStory`**: the course picture for a conversation. Left "Your app", right "Claude" (orange), a folder that collects letters and travels as a whole.
   - Letters have a role (`user | assistant`) and a short text. Beats: `send`, `reply`, `forget` (the right side goes blank), `append`, `rename` (You → Your app, Chef → Claude, Folder → Request), `pin` (a note on the cover = system), `weigh` (tokens per request).
   - Contents and token totals come from a small pure simulation, never typed by hand. `expect:` checks: `sent[{request, letters}]`, `tokens[{request, sum}]`, `knows[{request, text, is}]`.
3. **`ReplyCards`**: a reply as three cards: content blocks, stop reason, usage. The stop reason can flip from `end_turn` ✓ to `max_tokens` ✗.
4. **`ExamCard`**: a question with 3 or 4 options, a "Pause & think" hold, then the right option turns green with ✓, and each wrong one shows a short reason (≤ 2 lines).
5. **`LessonCard`**: the silent title card on the `glow` stage: lesson title, "Module N · name", no logo sting. No Claude or Anthropic logo anywhere.

### 4. Lesson ids
`studio new` accepts only `epNN-slug`. Also allow `ai-mNN-lNN-slug` (for example `ai-m02-l01-one-request`), with a lesson template: `look: white`, captions off, no channel intro, no Outro, the same voice block and music bed as EP05. Check that no other tool depends on the `epNN` form (guide, thumbnails, review, export).

### 5. `studio course`: join lessons into modules and the full video
- Manifest: `explainer-episodes\_courses\claude-developer\course.yaml`: title, modules (number, title), lesson ids in order. Output goes to `_courses\claude-developer\final\`.
- `python tools/studio.py course claude-developer [--module 2]`:
  1. Uses each lesson's finished export. Stops with a clear message if a lesson has no final, or if size, fps or codec settings differ.
  2. Video: joined with stream copy, no re-encoding.
  3. Audio: joins the lessons' **WAV masters**, cut or padded to each lesson's exact frame count, then encodes AAC **once**. Do not join AAC files: each join adds a small gap, and over 46 lessons the sound would drift.
  4. Loudness is measured and reported, not changed.
  5. Writes one `.srt` with shifted times, and `chapters.txt` with one line per lesson, `h:mm:ss` after the first hour. Checks: the first chapter is 0:00, each is at least 10 s, and the whole list is under 4,000 characters (a YouTube description holds 5,000).
- Pure functions for the time arithmetic, with tests, including a 46-lesson case longer than 6 hours.
- **Real test:** join EP04 v2 and EP05 v1 through a temporary manifest (read only; output in `.cache\`). Check that the length equals the sum of the frames, that the sound is not shifted at the start of the second part or at its end (compare with the original masters), and that the captions of the second part match.

### 6. Old videos must not change
Render about 12 full-size stills (EP01 to EP05: graph, CacheFlow, ReplicaFlow, ShardFlow, DrawerStory, FlipCards, StepList, CompareTable, chapter title, outro) from both engine folders with the same built data, and compare them **pixel by pixel**. Any difference is a bug in this task. Write the stills to `.cache\`, not to the episode folders.

### 7. Stills for Asiri (the gate)
Put full-size 1920×1080 PNGs in `docs\reports\ai-course\stills-A01\` (do not commit them):
1. `LessonCard` (glow) · 2. `FolderStory` with three letters · 3. `CodePanel` with a highlighted line · 4. `CodePanel` beside `ReplyCards` · 5. `max_tokens` failure · 6. `ExamCard`, question · 7. `ExamCard`, answer · 8. `StepList` recap.
Take the content from the pilot script. Look at every still yourself first: nothing clipped, nothing overlapping, readable at phone size, one idea per picture.

### 8. Docs
`ENGINE-CAPABILITIES.md` (new look, components, `studio course`), `docs/README.md` (a short "AI course" section and the A01 row), `CHANNEL.md` (AI playlist: white look, unofficial, no Claude logo).

## Rules
- Delete nothing. List sizes under Cleanup, including the new folder.
- Commit locally on `ai-course` in small steps. **No push, and no merge into master.** Asiri merges after the pilot is approved, and only if step 6 was clean.
- Never touch the voice, music, or loudness settings.
- Do not start the pilot lesson.

## Report
Short: Summary, Decisions, Problems, Questions, **Look at these** (the 8 stills), test numbers, result of the pixel comparison, result of the join test, Cleanup.
