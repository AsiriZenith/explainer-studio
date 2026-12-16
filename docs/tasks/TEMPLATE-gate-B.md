# TASK-NNN — EPnn <title>: Gate B (draft)

Status: todo · Depends on: REPORT-<Gate A> and the user's `renders/review/NOTES.md` · Report: `docs/reports/episode-N/REPORT-NNN.md`
Read first: `CLAUDE.md`, `docs/README.md`, `docs/WORKFLOW.md`, the newest feedback files, `<episode>/renders/review/NOTES.md` (the user's notes by scene).

## Goal
The whole episode as a full-size draft the user can judge for layout, sharpness, pace and sound. The user writes `storyboard/APPROVED` at the end of this gate.

## Do
1. Apply the fixes from `NOTES.md` and the Gate A decisions (list each fix in the report).
2. Full voice at the agreed speed, then the storyboard for ALL scenes (`storyboard/SNN-*.md`, `docs/STORYBOARD-PLAYBOOK.md`).
3. `python tools/studio.py make epnn-slug --until draft` (voice → intake → align → build → full-size draft render → review). Re-run after a fix: it resumes and only re-does what changed.
4. Fresh-eyes check on the whole draft → `renders/review/fresh-eyes.md`.
5. `renders/review/watch.md`: `mm:ss — what to check` for every place the user should look (new visuals, fixed spots, pace > 180 wpm).
6. The companion guide is written in Claude chat meanwhile (not by Claude Code).

## Gate (the user decides)
Watches the draft, types notes in `NOTES.md`, writes `storyboard/APPROVED` (`all` or scene ids). Stop here; do not render the final.

## Report
Short: Summary, Decisions, Problems, Questions, **Watch these**, Cleanup.
