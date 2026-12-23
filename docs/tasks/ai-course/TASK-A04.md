# TASK-A04: module 0, two lessons ("Start here")

Status: todo. Asiri approved both scripts on 2026-12-23. **Start only after TASK-037 (cleanup and new names) is finished.**
Work in `D:\my-works\video-lab\explainer-studio` (branch `master`; the folder `explainer-studio-ai` no longer exists). Lessons live in `explainer-episodes\ai\claude-course\`. Report: `docs/reports/ai-course/REPORT-A04.md`.
Read first: `CLAUDE.md`, `docs/reports/ai-course/REPORT-A03.md`, `docs/claude-project/LESSONS-AI-COURSE.md`, `docs/claude-project/ENGINE-CAPABILITIES.md` (course components).

**Approved scripts (source of truth), in `docs/tasks/ai-course/scripts/`:**
- `claude-course-00-01-start-here.md`
- `claude-course-00-02-what-a-model-does.md`

Narration = the plain paragraphs, word for word. `> screen:` lines = what is shown.

## Goal
Both lessons as drafts, made in one run. This is the first test of the way all later modules are made. **Stop after the drafts.**

## Do

### 0. One small command first: `studio clean-lesson <id>`
REPORT-A03 asked for this. It removes what can be made again after a final (about 1 GB per lesson).
1. **Without `--yes` it only lists** the paths and sizes. It deletes only with `--yes`.
2. It may remove only: `build\bundle`, `build\public`, `renders\audio-draft`, the `stem-*.wav` files in `renders\audio`, draft videos, and stills.
3. It never touches: `renders\final`, `renders\audio\master.wav`, `renders\review\*.md`, scripts, storyboard, voice sources, settings.
4. It refuses when the lesson has no final, when a render is running, and for every folder that does not start with `claude-course-`.
5. Tests on a temporary folder only. **Do not run it with `--yes` on a real lesson in this task.** Asiri says when.

### 1. New components (look `night`, registered, `timeline()` hook, tests, text-fit check)
1. **`CarStory`** (lesson 1): a simple side view of a car in flat lines. The engine stands alone first; then steering wheel, wheels, fuel gauge, a "test drive" sign and brakes appear on their words, each with its app name (Prompts, Tools, Tokens, Evals, Safety). The engine is Claude, so it is orange. Everything else is teal or blue. No real car brand.
2. **`RoadMap`** (lesson 1, reused at the start of later modules): a road with 10 stops, 0 to 9. Props: which stops are lit, which one is current.
3. **`NextToken`** (lesson 2, reused in module 1): the text so far as token blocks, 3 to 4 bars with scores, one is picked and joins the text, and the loop goes on. Props: `text`, `options[{token, score}]`, `pick`, `label: toy numbers`. The scores must add up to 100 (build check). It must be able to show **two paths** from the same start (S05) and **bars that change** after a note is added to the request (S08).
4. Use existing parts for the rest: ChatWindow (two bots, the bakery), FlipCards (three kinds of facts), ExamCard, StepList. For the eight exam bars (lesson 1, S06), first check for an existing bar component.

### 2. Lessons
1. `studio new` for both ids. Order: hook, silent title card (120 frames), then the scenes.
2. **Lesson 1:** the exam facts carry the text "December 2026" on screen. The "Unofficial course" line must be easy to read. The top three bars add up to 52.
3. **Lesson 2:** "By itself, it can't look anything up" is about a request without tools. Do not show a tool. The closed door is a sign, not a photo.
4. Story checks (`expect:`): lesson 1: 20 + 17 + 15 + 12 + 10 + 10 + 8 + 8 = 100, and 20 + 17 + 15 = 52. Lesson 2: scores add up to 100; the opening hours are not in the first request, and are in the second.
5. Failure is rose with ✗ and a dashed edge, never orange. A wrong exam option is grey.
6. Voice as in the pilot. Check: Leo, Claude, evals, MCP (spoken M C P), Anthropic, probabilities, hallucination, "p.m.". Scenes above 180 words per minute go on a list.
7. If one scene needs two components, split it at the end of a sentence. The words stay the same.

### 3. Quality before the render
1. `studio stills` for both lessons. Look at every scene at full size and at phone size.
2. **Fresh-eyes check on the stills** (independent subagent, no script), per lesson. Lesson 1: what is this course, who can take the exam, how does a lesson work? Lesson 2: why was the bakery bot wrong, why do answers differ, how do you fix missing facts?
3. Fix one round.

### 4. Drafts
`studio queue claude-course-00-01-start-here claude-course-00-02-what-a-model-does --until draft`. Write `watch.md` per lesson, with times. Kit tests and type check pass. If shared files changed, the stills of EP01 to EP05 and of the pilot are unchanged.
**Stop and report.**

### 5. Finals, only after Asiri approves the drafts
1. `storyboard\APPROVED` in both, `studio queue … --until final`, export v1 with `.srt`.
2. Add module 0 "Start here" to `course.yaml`, before module 2. Run `studio course claude-developer --module 0`.
3. Add new rules to `LESSONS-AI-COURSE.md`.

## Rules
- Delete nothing. No push, no merge, no upload. Local commits on `master` are fine.
- Do not touch `explainer-episodes\system-design\`.
- Only one render at a time on this PC.
- No Claude or Anthropic logo.

## Report
Short: Summary, Decisions, Problems, Questions, **Watch these** (per lesson), time per lesson, Cleanup (sizes).
