# TASK-038 final: export `short-01-one-waiter` v1

Status: done (v1 exported 2026-12-26). **Asiri watched the draft on 2026-12-26 and approved it as it is** (REPORT-038, 33.1 s).
Report: `docs/reports/shorts/REPORT-038-final.md`. This file replaces section 5 of `TASK-038.md`; the Branch section and the Rules there still apply.

## Before you start
1. `git branch --show-current` must say `shorts`; if not, run `git switch shorts`. Expected in `git status`: `tools/night/night_run.py` (changed) and the two new files `docs/tasks/shorts/TASK-038-final.md` and `UPLOAD-GUIDE-short-01.md`. Anything else uncommitted: stop and ask.
2. Never commit `tools/night/night_run.py` (it belongs to the course work). Add files by name.
3. Line 3 of `docs/tasks/ai-course/night/NIGHT-LOG.md`: if a course run is going, stop and tell Asiri.

## Answers to the questions in REPORT-038
Nothing changes: S04 keeps the change back to the waiters, S07 gets no extra words, the closing words keep 1.5 s. No new voice, no new pictures.

## Do
1. Write `storyboard\APPROVED` in the usual form: `all`, and "approved by Asiri 2026-12-26 (REPORT-038 draft), no changes".
2. `.venv\Scripts\python tools/studio.py make short-01-one-waiter --until final` → `renders\final\short-01-one-waiter-v1.mp4` and the captions `.srt` file.
3. Check: 1080 x 1920, 30 fps, same length as the draft (33.1 s), H.264 and AAC, -14 LUFS, true peak at most -1.5 dBTP (report the measured values). Compare one frame per scene with the draft: only the sharpness may differ. Save the first and the last frame in `renders\review\`.
4. Copy `docs/tasks/shorts/UPLOAD-GUIDE-short-01.md` to `renders\final\youtube\upload.md`, and correct the file names there if the real ones differ. Do not reword it.
5. Write `docs/claude-project/LESSONS-SHORTS.md` (one page: what worked, the safe area, pace with silent holds, one take, what a next short needs). Add the shorts part to `ENGINE-CAPABILITIES.md` and update the row in `docs/README.md`.
6. Commit on `shorts`: this task, the upload guide, the docs, the report. No push, no merge.

## Rules
Delete nothing. Upload nothing. Do not touch the episodes or the course lessons.

## Report
Short: Summary, measured values, Problems, file paths for the upload, Cleanup (sizes only). First line: "Run `git switch master` before the next episode or course run."
