# TASK-041: short `short-03-pay-twice` ("Idempotency: How to Retry Without Paying Twice") → draft, then final

Status: todo. Report: `docs/reports/shorts/REPORT-041.md` (final part: `REPORT-041-final.md`)
**By starting this task Asiri approves `docs/tasks/shorts/TASK-041-script.md`** (source of truth for voice, picture and big words; the voice is Asiri's own text).
Model: TASK-040 (`short-02-pizza`) and its reports. Read first: `CLAUDE.md`, `docs/README.md`, `docs/claude-project/LESSONS-SHORTS.md`, "Vertical shorts" in `ENGINE-CAPABILITIES.md`, and the script file.
Run with `.venv\Scripts\python tools/studio.py …`. No other Claude Code session or render may be running in this folder.

## Branch: `shorts` (same rules as TASK-040)
- `git branch --show-current` must say `shorts`. If not and `git status` is clean: `git switch shorts`. Expected uncommitted: only the two TASK-041 files (commit them first). Anything else: stop and ask.
- Never merge, rebase or cherry-pick between `shorts` and `master`. Commit on `shorts` after each finished step; add files by name; never commit `tools/night/night_run.py`. Never push.
- Line 3 of `docs/tasks/ai-course/night/NIGHT-LOG.md`: if a course run is going, stop and tell Asiri.
- First line of every report: "Run `git switch master` before the next episode or course run."

## Goal
Short 03, **60 to 75 s** (Asiri's target; up to 78 s is all right if the pace needs it), 1080 x 1920, 30 fps, one file for YouTube Shorts and TikTok. It leads to EP06, which tells the same pizza story.
It must be as attractive as Short 02 and calm: the viewer should be able to follow one payment dot with their eyes the whole time.

## Do

### 1. Scaffold, script, voice
- `studio new short-03-pay-twice`. Narration word for word from the script table. One scene per number (S01 to S05), one take, `captions: off`.
- Kokoro `af_heart` 1.0, sentence pauses from 0.3, silent holds (`cue: none`) to stay at 180 wpm or less. 199 words, so use holds sparingly: rows 1c, 2a, 3d and 5a need them most.
- Lexicon, voice only: "$20" → "twenty dollars", `payment-order-42` → "payment order forty-two", idempotency → `idem-potency`. Check "UncodeDev" is not spoken.
- Music as Short 02 (`bgm.start: 16`).

### 2. Kit: a tall `PayRetry` component (name is a suggestion)
Props-driven, deterministic, `resolveCustomProps`, `timeline()` hook, tests, `expect:` checks; add it to `spec/oneTake.ts` and `TALL_ONLY`. Use the shorts motion kit (`packages/kit/src/shorts/`): kinetic words, camera, backdrop, loop, sounds.
- **One fixed picture:** phone, Payment Service, bank statement, as in the script. Things never change places.
- **A small pure model decides everything:** which key each tap sends, whether the notebook knows it, whether the bank is charged, whether the answer arrives. Nothing is placed by hand.
- Colors as in EP06: Payment Service purple, phone blue, OK mint, waiting or timeout amber, coral only for the second charge (rows 1e and 4b). `stage: navy` and `ServiceMap` exist only on `master`: you may read them with `git show master:<path>` for colors and shapes, but do not copy the branch work over.
- The key is the hero object: a drawn key with a tag, a soft glow, the same shape and color everywhere. `payment-order-43` has a clearly different color, so "same" and "new" can be seen without reading.
- Text: big words at least 64 px, names at least 44 px; `payment-order-42` must fit on one line inside the safe area. Safe area from `theme/tall.ts`.
- `expect:` checks: after row 1 two charges and no key on screen; after row 2 no charge; after row 3 one charge, one notebook entry, and the phone has the result; after row 4b two charges with two different keys and still one order; in row 5 three attempts and one charge.

### 3. Motion
The rules in `LESSONS-SHORTS.md` hold. Also:
- Lost answers fade and break up on the way; they do not just stop.
- Clear resets: before row 2 and at the end of row 4 the extra charge leaves softly (about 12 frames). Row 4 carries "What if…" from its first to its last frame.
- In row 3d the empty way to the bank stays quiet and dim, so the viewer sees that nothing is sent.
- The last frames flow back into the first.

### 4. Draft
1. Full-size stills first, then `make short-03-pay-twice --until draft`.
2. Safe area over one still per scene; words readable at 360 px width.
3. Fresh eyes, frames only, by an independent subagent that has not seen the script. Questions: Why was the customer charged twice at first? What stopped it? In the "What if" part, is it a second order or the same one? If the last answer is "a second order", make "same order" clearer.
4. Motion check on the rendered draft (static stretches over 1.5 s, sudden jumps, last to first frame). Fix one round.
5. Kit tests, type check, Python tests pass. Short 01 and Short 02 stills unchanged.
6. Row in `docs/README.md`. **Stop. Write REPORT-041.md and wait for Asiri.**

### 5. Final (only after Asiri approves the draft)
1. `make short-03-pay-twice --until final` → `renders\final\short-03-pay-twice-v1.mp4` and the captions `.srt`. -14 LUFS, true peak at most -1.5 dBTP, measured on the exported file.
2. `docs/tasks/shorts/UPLOAD-GUIDE-short-03.md` in the form of `UPLOAD-GUIDE-short-02.md`, from "Upload text" in the script; copy it to `renders\final\youtube\upload.md`. Related video = EP06, so upload after EP06 is public. Suggested slot: Sunday 3 January 2027, 8:30 PM Sri Lanka time ("confirm with Asiri").
3. New lessons into `LESSONS-SHORTS.md`, `PayRetry` into `ENGINE-CAPABILITIES.md`.

## Rules
Delete nothing. Do not touch the episodes, Short 01, Short 02 or the course lessons. No code in the episode folder. Upload nothing.

## Report
Short: Summary, Decisions, Problems, Questions, **Watch these** (`renders\review\index.html`), Cleanup (sizes only).
