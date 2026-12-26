# Finals of module 1 (lessons 1.1 to 1.5)

Asiri watched the drafts of 1.1 to 1.5 on 2026-12-24 and approved them: "I watched these and it is ok for me. You have my approval." Asiri knew that one sentence in 1.2 was still going to be corrected (`TASK-NIGHT-FIX-SUMMARY.md`, runs before this job).

The rules of `TASK-NIGHT.md` are valid, except "draft only": this job makes finals. No push, no upload, no deletes, one render at a time, nobody can answer questions.

1. **Check first** that the correction of 1.2 is done: the scene "choose, summarize, clear" no longer says "keep the newest messages as they are", and its draft is newer than the script. If not, do the 1.2 part of `TASK-NIGHT-FIX-SUMMARY.md` now.
2. No other changes to words, voice or pictures. The approved drafts are the reference.
3. Write `storyboard\APPROVED` for the five lessons, with the date and the quote above, in the same form as in module 0.
4. `studio queue` with the five lessons, `--until final`. Export v1 with `.srt`.
5. Compare each final with its approved draft in about 10 places. Later lessons changed the engine (for example `CodePanel`, `ReplyCards`), so make sure nothing looks different.
6. Add module 1, "Models and cost", with the five lessons in order to `course.yaml`, between modules 0 and 2. Join module 1 only: `_full-course\final\claude-developer-m01-v1.mp4`.
7. Report: `docs/reports/ai-course/night/finals-module-1.md`, at most 30 lines: files, lengths, loudness, checks, problems. Run `clean-lesson` only as a list. Commit locally.
