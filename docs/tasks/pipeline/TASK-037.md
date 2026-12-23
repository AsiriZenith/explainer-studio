# TASK-037: one engine folder again, cleanup, category folders, clear lesson names

Status: done (REPORT-037). Asked by Asiri on 2026-12-23. Report: `docs/reports/pipeline/REPORT-037.md`.
**Open Claude Code in `D:\my-works\video-lab\explainer-studio`, not in `explainer-studio-ai`** (that folder is deleted in this task). No other Claude Code session or render may be running.

## Goal
1. The AI course work is merged into `master`, and `D:\my-works\video-lab\explainer-studio-ai` is gone. From now on there is **one** engine folder: `explainer-studio`.
2. Loose test files are gone.
3. `explainer-episodes` has one folder per category: `system-design` and `ai`.
4. Lesson folders have a clear name.

By starting this task Asiri approves: the merge of `ai-course` into `master`, and moving the episodes into the category folders, and deleting **exactly** what is listed under "Delete". Nothing else.

## Why the folder cannot just be deleted in Explorer
It is a git worktree. Its 18 commits are safe in `explainer-studio\.git`, but they are not in `master` yet, and some files in it are not committed (TASK-A04 and the module 0 scripts). So: commit, merge, test, and only then delete.

## Do, in this order

### 1. Save what is not committed (in `explainer-studio-ai`)
1. `git status --short` and `git status --short --ignored`. Write both lists into the report.
2. In `docs/tasks/ai-course/scripts/`, the two `claude-course-00-*.md` files replace the two `ai-m00-*.md` files. Remove the old two.
3. Commit everything that belongs to the project on `ai-course`: `TASK-A04.md` and `scripts/`.
4. Ignored files that are worth keeping: expected none. `docs\reports\ai-course\stills-A01` shows the rejected white look and may go. If you find anything else that is not a cache, a build or an installed package, **stop and ask**.

### 2. Merge into `master` (in `explainer-studio`)
1. `git status` must show only `docs/tasks/ai-course/` and this task as untracked. If there is more, stop and ask.
2. The untracked `docs/tasks/ai-course/` is an old copy and blocks the merge. Compare every file with the version on `ai-course`. All the same: move the copy to `.cache\ai-course-old-copy\`. A difference: stop and ask.
3. `git merge --ff-only ai-course`. `master` has no commits of its own since the branch started, so this must work without a merge commit. If it does not, stop and ask.
4. Install what is new: `pillow` from `requirements.txt` into `.venv`; `npm ci` only if a lock file changed.

### 3. Category folders and new lesson names
**New layout of `D:\my-works\video-lab\explainer-episodes\`:**

```
explainer-episodes\
  _channel\                                      stays (banner, profile picture)
  system-design\
    ep01-load-balancer\ ... ep05-database-sharding\
  ai\
    claude-course\
      _full-course\                              was _courses\claude-developer\ (course.yaml, final\, queue-log.md)
      claude-course-02-01-life-of-one-request\   was ai-m02-l01-one-request\
      ...all other lessons
```

**Lesson name pattern: `claude-course-MM-LL-slug`** (module, lesson, topic). The full name stays, although the parent folder says it too: the video files carry it.

1. **Commands do not change.** `python tools/studio.py make ep05-database-sharding` works as before; the engine finds the folder by its id.
   - One place decides where an id lives: `tools/lib/episodes_dir.py` and `tools/lib/episodes-dir.mjs`. `epNN-…` is in `system-design\`, `claude-course-MM-LL-…` is in `ai\claude-course\`.
   - An id that exists in two places, or still at the old top level, stops with a clear message.
   - These use their own path today and must use the shared rule: `packages/studio/remotion.config.ts`, `tools/studio/look-regression.mjs`, `cmd_new` in `tools/studio.py`, `tools/lib/course_cmd.py`, `tools/lib/queue_cmd.py`. Search for more.
   - `studio new` creates the folder in the right category. `EXPLAINER_EPISODES_DIR` still points at `explainer-episodes`. `uncodedev-guides` stays where it is and publishing a guide still works.
   - `studio course claude-developer` keeps its command name and finds `ai\claude-course\_full-course\course.yaml`.
   - A later AI video outside the course goes into `ai\`. Do not build a name rule for that now.
2. Change the lesson id rule (`LESSON_ID` in `tools/studio.py`), its help and error text, the template and the tests. The old pattern is not accepted any more. Add tests for the folder rule in Python and in Node.
3. Before moving: make the "before" stills for step 4 (EP05 and the lesson). Then write a list of all files (path, size) of the five episodes, the lesson and `_courses`, and the MD5 of every video in `renders\final\`.
4. **Move, do not copy.** All on the same drive, so this is a rename. If Windows says a file is in use (for example an upload in the browser or a video player), stop and tell Asiri which one. Remove `_courses\` only when it is empty.
5. The lesson: change the id in `episode.yaml`, in `course.yaml`, and in the state files that the tools read (`build\*.json`, `renders\*.json`, manifests). Rename the files that carry the id: video, captions, manifests, thumbnails. **Do not render again**, the video stays v1. For `ep01` to `ep05` only the place changes, no file name.
6. After moving: same number of files and sizes, same MD5 of every video.
7. Docs that are used from now on get the new paths and names: `CLAUDE.md`, `AGENTS.md`, `README.md`, `docs/README.md`, `docs/WORKFLOW.md`, `docs/HANDOVER.md`, `docs/claude-project/*`, the task templates, and `upload.md` of episodes that are not public yet (EP03, EP04, EP05), if a path is in it. Old tasks and reports stay as they are. Add a short "old and new places" table to `docs/README.md`.
8. Commit on `master`.

### 4. Test from `explainer-studio`, before anything is deleted
1. Kit tests, type check, Python tests: all pass.
2. `studio stills` for the renamed lesson: runs, and the pictures are the same as before.
3. Stills of EP05 from its new place: same as before (up to the small noise described in REPORT-A03). For EP01 to EP04: `intake`, or the lightest check that reads the folder, works.
4. Join test for module 2 with the new name, written to a temporary folder: 6:40, works. `studio new` for one test episode and one test lesson, in a temporary episodes folder: each lands in the right category.
5. A search for `explainer-studio-ai`, `_courses` and `ai-m02` in the code, the settings and the lesson folder finds nothing that is still used.

**If one of these fails, stop here. Delete nothing.**

### 5. Delete
Before each deletion: list the path and its size, and check that it is not a link (junction) to another folder. Never follow a link.

| Path | Size | Why it can go |
|---|---|---|
| `explainer-studio-ai\` (whole folder) | about 5.5 GB | merged; the rest is caches, test pictures and installed packages |
| `explainer-episodes\_fr-*.png` (10), `_pg-*.png` (9), `_r2.png`, `_thumb.png` | 3 MB | test pictures from Dec 17; nothing uses them |
| `explainer-episodes\_guide-test\` | 1 MB | test screenshots of TASK-028 |
| In the renamed lesson: `renders\old-first-final\` and `renders\old-white\` | 173 MB | first try with a flaw, and the rejected white draft |
| `explainer-studio\.cache\ai-course-old-copy\` | small | the old copy from step 2 |

For the PNG files, first check that `explainer-episodes\system-design\ep03-caching\Thumbnail.png` exists (`_thumb.png` is a small copy of that picture).

For `explainer-studio-ai`: check that `master` and `ai-course` point to the same history (`git merge-base --is-ancestor ai-course master`) and that `git status --short` in it is empty. Then `git worktree remove`. Git refuses this for a folder with a submodule (`vendor/video-shotcraft`); in that case `--force` is allowed for this one path. If files stay behind, remove the rest of that folder, then `git worktree prune`. Last, `git branch -d ai-course` (small `-d`, never `-D`).

### 6. Keep, do not touch
`explainer-episodes\_channel\` (banner, profile picture, watermark), `ai\claude-course\_full-course\`, everything in the `ep01` to `ep05` folders, `uncodedev-guides\`, and everything in `explainer-studio\.cache\` except the old copy above.

### 7. Only list, do not delete
Make a table with path, size and "can it be made again?" for:
- `explainer-studio\.cache\` (`v1check` alone is about 1.2 GB). `kokoro` and `whisper` are needed.
- `ep02` to `ep05` and the renamed lesson: `build\bundle`, `build\public`, draft sound, draft videos, old final versions (EP02 v1 to v3, EP03 v1, EP04 v1).

Asiri decides from the report.

## Rules
- No push. Asiri pushes `master` after reading the report.
- Do not start TASK-A04.
- A doubt about a file: keep it and write it down.

## Report
Short: Summary, **what was deleted** (path, size), free disk space before and after, what was kept and why, the new folder tree, the new names and where they changed, checks, the list from step 7, Problems, Questions.
