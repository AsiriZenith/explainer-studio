# TASK-NNN — EPnn <title>: Gate C (final)

Status: todo · Depends on: REPORT-<Gate B>, `storyboard/APPROVED`, `renders/review/NOTES.md` · Report: `docs/reports/episode-N/REPORT-NNN.md`
Read first: `CLAUDE.md`, `docs/README.md`, `docs/WORKFLOW.md`, the newest feedback files, `NOTES.md`.

## Goal
The uploadable episode: final render, export, thumbnails, upload package, guide on the site, lessons.

## Do
1. Apply the fixes from `NOTES.md` (a fix in an approved scene = the user re-approves it in `APPROVED`).
2. `python tools/studio.py make epnn-slug --until final` (non-draft build, full render, export, review).
3. Thumbnails (`thumbnails.json`, text-overlay mode on the user's picture), `renders/final/youtube/upload.md` (titles, description with the guide link on line 2, tags, chapters, pinned comment).
4. The user's guide `companion/<slug>-guide.md` exists → `python tools/studio.py publish-guide epnn-slug --keep-pdf` (build it first with `guide` if the PDF is not there yet).
5. `docs/claude-project/LESSONS-EPnn.md` (rules that came out of this episode); update `ENGINE-CAPABILITIES.md` / `PROJECT-CONTEXT.md` if the engine changed.
6. `renders/review/watch.md`: the few spots to check in the final (outro, any fixed scene).

## Gate (the user decides)
Checks the final and uploads. Local commit in `explainer-studio` for engine changes only; never push.

## Report
Short: Summary, Decisions, Problems, Questions, **Watch these**, Cleanup (sizes listed before deleting).
