# Reports

Every report MUST include `## For you to verify` and `## Cleanup` (see template).

Each task writes exactly one `REPORT-XXX.md` in `docs/reports/episode-N/` (XXX = task number). Template:

```markdown
# REPORT-XXX — <title>
Task: docs/tasks/episode-N/TASK-XXX.md · Date: YYYY-MM-DD · Status: done | blocked | partial

## Summary
3–5 bullet outcome.

## Deliverables
Paths of every file created/changed.

## Details
Task-specific sections (as the task defines).

## Decisions made (and why)
## Problems / risks found
## Questions for the creative director
Numbered, each answerable in one line.

## Effort log
Rough time per step + what was reusable vs one-off (we track repeatability).

## For you to verify
Numbered list. Each item = what to check + the **absolute Windows path** of the file/folder
(e.g. `D:\my-works\video-lab\explainer-episodes\system-design\ep01-load-balancer\renders\final\ep01-load-balancer-v1.mp4`)
+ what "good" looks/sounds like. Empty only if there is truly nothing to check.

## Cleanup
Files/folders deleted or proposed for deletion in this task (absolute paths, size). Deletions outside the
repo or of anything not created by this task need the user's OK first — list them as "proposed" and ask.

## Proposed next step
```
