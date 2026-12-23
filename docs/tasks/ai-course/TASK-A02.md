# TASK-A02: pilot lesson "The life of one request" (module 2, lesson 1)

Status: todo. Starting this task is Asiri's approval of the script and of the 8 stills from A01, with the fixes in step 1.
Work in `D:\my-works\video-lab\explainer-studio-ai` (branch `ai-course`). Report: `docs/reports/ai-course/REPORT-A02.md` (step 6: `REPORT-A02-final.md`).
Read first: `CLAUDE.md`, `docs/README.md`, `docs/WORKFLOW.md`, `docs/reports/ai-course/REPORT-A01.md`, `docs/claude-project/ENGINE-CAPABILITIES.md` (§ TASK-A01), `docs/claude-project/LESSONS-EP05.md`.
**Approved script: `docs/tasks/ai-course/TASK-A02-script.md`** (narration verbatim, `> screen:` lines = what is shown). It replaces `SCRIPT-DRAFT-M02-L01.md`.

Answers to the questions in REPORT-A01:
- Step 6 (pixel comparison) counts as clean, with the 3 moving titles.
- The glow strength is right. Keep it.
- `course.yaml` title: **"Build with Claude: Full Developer Course (Unofficial)"**.

## Goal
The first real lesson, about 7 minutes. It decides the style for the other 45 lessons, so calm, simple and correct matter more than speed.
Episode id: `ai-m02-l01-one-request`. **Stop after the draft** (step 5).

## Do

### 1. Fixes to the A01 components
Change only the white look; the old looks must render as before.
1. **`ExamCard` label:** "Exam-style question", not "Exam question". Our questions are original, and it must not look like a real exam item.
2. **`ExamCard` layout:** at least 40 px between the header line and the question card. The correct card shows two green lines, one inside the other: make it one clean 6 px border. Allow an optional short reason on the correct option too.
3. **`StepList` recap:** center the list vertically in the free area. Now the lower half of the page is empty. Check 3, 4 and 5 rows.
4. **`FolderStory`:** when the folder has arrived at Claude, the copy on the left steps back (about 0.45), so the eye goes to one folder.
5. **`CodePanel`:** center the panel vertically in the free area when there is no tag below it.

### 2. One new component: `ChatWindow` (white look, for S01)
A simple chat window: title bar "Cooking app", user messages on the right (`soft`), app messages on the left (`orangeSoft`). Each message lands on its word.
One message can turn into a failure (dashed crimson edge and ✗). Registered, `timeline()` hook, tests, text-fit check like the others. No real product look, no logo.

### 3. Lesson
1. `studio new ai-m02-l01-one-request`; short BRIEF.md from the script header; `target_minutes: 7`.
2. Scripts S01 to S11 verbatim. Voice as in the template. Check how these are spoken: API, "messages dot create", "max tokens", stateless, Lisbon, sorbet. Correct speech gets `asr:`, a wrong word gets a lexicon entry. List scenes above 180 wpm.
3. Scenes:
   - **S01** `ChatWindow`: the four messages as spoken; "How about an almond cake?" fails on "almond cake". Tag "one message later…". Do not hint at the cause.
   - **S02** `LessonCard`, silent, 120 frames.
   - **S03** `FolderStory` with the names You, Chef, Folder: one letter out, a reply back, `forget`, then the whole folder travels. `rename` to Your app, Claude, Request on "Claude's API works the same way".
   - **S04** `CodePanel` (code A): highlight `model`, `max_tokens`, `messages`, then role and content, each on its word. Tag "3 required fields".
   - **S05** `CodePanel` (code B) beside `ReplyCards`. The reply is the answer to the **first** message: text "Got it. No nuts.", usage 20 in, 45 out. **The lemon sorbet must not appear before S06.** Tag "what, why, how much".
   - **S06** `FolderStory`, request 2 with only "What should I bake tonight?" (Claude does not know about nuts), chip "stateless"; then `CodePanel` (code C) with the two appends; then the folder with 3 letters and the reply "How about a lemon sorbet?" ✓. Tag "Claude knows only what you send". If one scene cannot hold both components, split it at the end of a sentence and renumber the scenes; the words stay the same.
   - **S07** `FolderStory` `weigh`: 20, 60, 100, "toy numbers", then "typed 60" against "sent 180". Tag "the whole folder, every time".
   - **S08** `FolderStory` `pin`, then the `system=` line in a `CodePanel` (same rule for splitting as S06). Tag "system = your rules, messages = the conversation" (shorten it if it does not fit, and say so).
   - **S09** `ReplyCards`: text "For dessert, slice the", `end_turn` flips to `max_tokens`, usage 140 in, 2000 out; then code D. Tag "no error, but not finished".
   - **S10** `ExamCard`, hold 90 frames. Question on screen, matching the voice: *A travel bot asks, "Where are you going?" The user says, "Lisbon." Next, the user asks about hotels, and the bot asks again. The code sends only the newest message. What's the best fix?* At most 3 lines.
     Options and reasons as in A01; reason for C: "Claude knows only what you send."
   - **S11** `StepList`, 3 ticks, `tail: 60`. No Subscribe, no "next lesson".
4. **Story checks (`expect:`):** S06: in the failing request Claude does not know "nuts", in the fixed one it does. S07: 20, 60, 100, sum 180, typed 60. S03: after `forget`, Claude knows nothing.
5. Rests of at least 1 s after each key idea. The picture ends where the sentence ends. `sfx` calm, as in EP05.
6. Look at full-size stills of every scene before the full render.

### 4. Code on screen must be right
Run the four code pieces with the current `anthropic` Python package in a scratch folder **outside the repo**, against a fake reply (no API key, no real call, nothing billed). Check that the second request holds user, assistant, user. Compare the text on screen with the code that ran, character by character.

### 5. Draft (the gate)
- `make ai-m02-l01-one-request --until draft`. Check the file's date and length first.
- **Fresh-eyes check** (frames only, an independent subagent that has not seen the script): can a newcomer say why the app forgot, what a request must contain, why long chats cost more, and what to do when an answer is cut off? Is any frame crowded, clipped, or hard to read on a phone? Fix one round, re-render only the changed scenes.
- `watch.md` with times. Kit tests and typecheck pass. Repeat the A01 still comparison only for shared files changed in step 1.
- **Stop and report.** Note the render time, the voice pace, and what would make the next lesson faster.

### 6. Final, only after Asiri approves the draft
1. Write `storyboard\APPROVED`, then `make … --until final`, export v1 with `.srt`.
2. Run `studio course claude-developer --module 2` with this one lesson, as a real test of the join.
3. Write `docs/claude-project/LESSONS-AI-COURSE.md`: the style rules this pilot settled, for all later lessons.
4. Do not merge. The merge into master is a separate step with Asiri.

## Rules
- Delete nothing. No push, no merge, no upload. Local commits on `ai-course` are fine.
- Do not touch `explainer-studio` or the `ep01` to `ep05` folders.
- Only one render at a time on this PC.
- No Claude or Anthropic logo.

## Report
Short: Summary, Decisions, Problems, Questions, **Watch these**, Cleanup (sizes).
