# TASK-A03: dark course look `night`, and the pilot lesson as a final

Status: todo. Starting this task is Asiri's approval of (1) the dark look in `look-night/ai-course-dark-test.mp4` and (2) a direct final of the pilot lesson. The narration and the scenes of the A02 draft stay the same; only the look changes.
Work in `D:\my-works\video-lab\explainer-studio-ai` (branch `ai-course`). Report: `docs/reports/ai-course/REPORT-A03.md`.
Read first: `CLAUDE.md`, `docs/README.md`, `docs/WORKFLOW.md`, `docs/reports/ai-course/REPORT-A02.md`, `docs/claude-project/ENGINE-CAPABILITIES.md` (§ TASK-A01).

This replaces step 6 of TASK-A02. **Do not run A02 step 6, and do not make a `white` final.** Asiri rejected the light look on 2026-12-23.

## Goal
1. The engine has the look `night`: the usual dark look, with a little orange that means Claude.
2. The pilot lesson is finished in that look.
3. Making many lessons in a row is easy: a stills command and a queue.

## Reference
Folder `docs/tasks/ai-course/look-night/`:
- `ai-course-dark-test.mp4`: the approved look (scenes S01 to S04, 1:56).
- `look-night.patch`: the change to `packages/kit/src` that made this video. It was a quick test in a copy: use it as the source for the colours and for where they go, not as finished code. It has no build guard, no tests and no template changes. Line endings may stop `git apply`; then make the same edits by hand.

## Do

### 1. Look `night`
1. Stage = the `crisp` stage. Teal = what is active now, blue = structure, exactly as in the system design videos. Chapter hue: sky `#2fb8e6` in all modules for now; scenes without a chapter use the series teal.
2. **Orange means Claude and nothing else:** Claude's box, Claude's replies (letters, chat messages, the `text` chip), the line on the title card, and one soft glow in the top right corner of the title card.
3. **Failure = rose `#ff4d7a`** with ✗ and a dashed edge. The usual coral is too close to the orange. Right / finished = `tealHi` with ✓.
4. Colour names live in the palette (`claude`, `claudeText`, `claudeSoft`, `claudeFill`, `onClaude`, `code`). Components never ask "is it night?". Text contrast at least 4.5 : 1, tested.
5. Build guard: the course components are allowed in `night` and `white`. In `night`, every component that already works in `crisp` is allowed too. But a component that draws a failure with `COLORS.coral` directly must take the failure colour from the palette before a lesson uses it: stop the build with a clear message, do not convert them all now.
6. `white` stays in the code, unused. `classic`, `crisp`, `vivid` and `white` must render as before.

### 2. Small fixes seen in the test
1. `FolderStory` letters are 36 px (were 32). In S08 the tick then touches "How about a lemon sorbet?". Keep 36 px and make room for the mark (for example a wider folder, or the mark outside the letter). The build must measure the text including the mark.
2. A tag without an accent word ("one message later…") shows a short underline off centre. In `night`: no accent word, no underline, as in `white`.
3. Check these at full size in dark, because the test did not cover them in motion: S05 (thinking chip), S06 (failed letter), S09 (token row), S12 (flip to `max_tokens`, dashed edge), S14 (question card, grey ✗, green answer), S15 (recap).

### 3. Tools for 46 lessons
1. **`studio stills <lesson>`**: the "all scenes" stills of A02 as a normal command, with contact sheets in `renders\review\`. No render needed.
2. **`studio queue <lesson> <lesson> … --until draft|final`**: runs `make` for several lessons, strictly one after the other. A failed lesson is written down and the next one starts. At the end: one table with result, length and time, also saved to `_courses\claude-developer\queue-log.md`. It must be safe to leave overnight.
3. **Lesson template:** `look: night`, series "Build with Claude: Full Developer Course (Unofficial)", scene order hook then title card, and the voice fixes of A02 (Maya and others) in the lexicon.
4. `course.yaml`: remove the comment "not made yet" when the pilot has its export.

### 4. Pilot lesson in dark
1. `episode.yaml`: `look: night`. Narration, voice files, timing and scenes stay as in the draft.
2. `studio stills`, look at every scene at full size and at phone size, then the **fresh-eyes check on the stills** (independent subagent, no script). Fix one round.
3. Copy the old white draft to `renders\old-white\`. Then write `storyboard\APPROVED` and run `make ai-m02-l01-one-request --until final`. Export v1 with `.srt`.
4. Compare the sound with the A02 draft: same voice, same loudness target.
5. `studio course claude-developer --module 2` with this one lesson, as a real test of the join.

### 5. Checks and notes
- Kit tests, type check and Python tests pass. Stills of EP01 to EP05 are unchanged (`look-regression`).
- `docs/claude-project/LESSONS-AI-COURSE.md`: the style rules for all later lessons (look, colours and their meaning, hook then title card, question stays alone while the voice reads it, letter size, voice fixes, stills before render).
- Update `ENGINE-CAPABILITIES.md`: `night` is the course look, `white` is not used.
- **Stop and report.** Asiri watches the final. A change after that becomes v2.

## Rules
- Delete nothing. No push, no merge, no upload. Local commits on `ai-course` are fine.
- Do not touch `explainer-studio` or the `ep01` to `ep05` folders.
- Only one render at a time on this PC. If an EP render is running in the other folder, wait.
- No Claude or Anthropic logo.

## Report
Short: Summary, Decisions, Problems, Questions, **Watch these**, time and disk per lesson (draft, final, folder size, what could be deleted after a final), Cleanup (sizes).
