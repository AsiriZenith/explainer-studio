# TASK-040 final: export `short-02-pizza` v1

Status: todo. **Asiri watched the draft on 2026-12-30 and approved it as it is** ("I watch the video and that is good"; REPORT-040, 39.7 s).
Report: `docs/reports/shorts/REPORT-040-final.md`. This file replaces section 5 of `TASK-040.md`; the Branch section and the Rules there still apply.

## Before you start
1. `git branch --show-current` must say `shorts`; if not, and `git status` is clean, run `git switch shorts`. Expected: this file is already committed on `shorts`; nothing else uncommitted
   (except `tools/night/night_run.py` if it is changed). Anything else uncommitted: stop and ask.
2. Never commit `tools/night/night_run.py`. Add files by name.
3. Line 3 of `docs/tasks/ai-course/night/NIGHT-LOG.md`: if a course run is going, stop and tell Asiri.

## Answers to the questions in REPORT-040
1. Length: keep **39.7 s** (holds and ending unchanged).
2. No new big words: the approved script stays as it is ("Overloaded!" / "Virtual nodes" are not added).
3. Upload day: **Fri 1 Jan 2027, 8:30 PM Sri Lanka time** as the suggested slot in `upload.md`; mark it "confirm with Asiri" (a full episode may share that day).
No new voice, no new pictures, no scene changes. The `.cache\look-regression` and `.cache\t040-ref` folders stay (no OK to delete).

## Do
1. Write `storyboard\APPROVED`: `all`, and "approved by Asiri by message 2026-12-30 (REPORT-040 draft, 39.7 s), no changes".
2. `.venv\Scripts\python tools/studio.py make short-02-pizza --until final` → `renders\final\short-02-pizza-v1.mp4` and the captions `.srt`.
3. Check: 1080 × 1920, 30 fps, same length as the draft (39.7 s), H.264 + AAC, −14 LUFS, true peak ≤ −1.5 dBTP (report measured values).
   Compare one frame per scene with the draft (only sharpness may differ). Save the first and the last frame in `renders\review\`.
4. Write `docs/tasks/shorts/UPLOAD-GUIDE-short-02.md` in the form of `UPLOAD-GUIDE-short-01.md` and copy it to `renders\final\youtube\upload.md`:
   - YouTube: title "The Pizza Problem Every Big System Has 🍕", short description (no links: they are not clickable in Shorts),
     Studio → the Short → **Related video** = EP02 "The Hashing Trick That Lets Big Systems Scale"; playlist none.
   - TikTok: caption from `TASK-040-script.md`; turn on the AI-generated label (synthetic voice).
   - Schedule as in the answers above. Cover/thumbnail: later (vertical pizza, "10 SLICES VS 1"); leave a note.
5. Update `docs/claude-project/LESSONS-SHORTS.md` (motion-quality rules that worked: kinetic words, push-in/whip beats, hero object,
   sounds, loop seam, letters + counts for sound-off, silent holds and length) and the "Vertical shorts" part of `ENGINE-CAPABILITIES.md`
   (PizzaShare, `packages/kit/src/shorts/`, HashClock reuse, the render.mjs limiter re-run). Update the TASK-040 row in `docs/README.md`.
6. Commit on `shorts`: the upload guide, the docs, the report. No push, no merge.

## Rules
Delete nothing. Upload nothing. Do not touch the episodes, Short 01 or the course lessons.

## Report
Short: Summary, measured values, Problems, file paths for the upload, Cleanup (sizes only). First line: "Run `git switch master` before the next episode or course run."
