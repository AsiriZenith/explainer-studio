# REPORT-037 — One engine folder, category folders, clear lesson names, cleanup
Task: docs/tasks/pipeline/TASK-037.md · Date: 2026-12-23 · Status: done (you push `master`)

## Summary
- **One engine folder:** the AI course is in `master` (fast-forward, no merge commit). `explainer-studio-ai` and the branch `ai-course` are gone.
- **Category folders:** EP01 to EP05 are in `system-design\`, the lesson and the joined course video are in `ai\claude-course\`.
- **The lesson is now `claude-course-02-01-life-of-one-request`.** It was not rendered again: v1 has the same MD5 as before.
- **Commands did not change.** They take the id and find the folder. The old id pattern is refused.
- **About 5.8 GB deleted**, only what the task lists. Nothing was pushed. TASK-A04 is not started.

## What was deleted
| Path (below `D:\my-works\video-lab\`) | Size |
|---|---|
| `explainer-studio-ai\` (whole folder) | 5,584 MB |
| `explainer-episodes\_fr-*.png` (10), `_pg-*.png` (9), `_r2.png`, `_thumb.png` | 2.9 MB |
| `explainer-episodes\_guide-test\` | 0.8 MB |
| lesson: `renders\old-first-final\` | 88 MB |
| lesson: `renders\old-white\` | 93 MB |
| `explainer-studio\.cache\ai-course-old-copy\` (all 4 files were the same as in git) | 0.4 MB |

- None of these was a link, and there were no links inside. `git worktree remove` needed `--force` because of the submodule, as the task expected.
- The empty `_courses\` was removed after the move. My own test files in `.cache\` are removed too.
- **Free space on `D:`:** 74.0 GB just before the deletion, 80.5 GB after it and after removing my test files. At the start of the task about 78 GB were free. I found no large files of mine that explain that drop; Windows keeps its page file (31 GB) on `D:`, so that is the likely reason.

## Kept, and why
- **`docs\tasks\ai-course\look-night\ai-course-dark-test.mp4`** (10 MB, the approved dark look). Git ignores it and it was the only copy, so I asked. You said keep: it is now at the same path in `explainer-studio` (same MD5, still not in git).
- `_channel\`, `uncodedev-guides\`, everything else in the episode folders and in `.cache\`.

## New folder tree
```
explainer-episodes\
  _channel\
  system-design\
    ep01-load-balancer\  ep02-consistent-hashing\  ep03-caching\  ep04-database-replication\  ep05-database-sharding\
  ai\
    claude-course\
      _full-course\                                (was _courses\claude-developer\)
      claude-course-02-01-life-of-one-request\     (was ai-m02-l01-one-request\)
```

## New names, and where they changed
- **One folder rule:** `tools/lib/episodes_dir.py` (Python) and `tools/lib/episode-place.mjs` (Node, also used by `remotion.config.ts`). An id that is there twice, or still at the old top level, stops with a clear message.
- **Now use this rule:** `studio.py` (`new`), `course_cmd.py`, `queue_cmd.py`, `episodes-dir.mjs`, `look-regression.mjs`, `packages/studio/remotion.config.ts`.
- **Lesson:** `episode.yaml`, `course.yaml`, the state files in `build\` and `renders\`, both manifests, and the file names of the videos, manifests and thumbnails. The captions file has no id in its name (`captions-v1.en.srt`).
- **Docs:** all living docs from the task, with an "old and new places" table in `docs/README.md`. The gate templates needed no change. `upload.md` of EP04 and EP05 has the new path; EP03 had none.
- **Not changed on purpose:** old tasks and reports, and the old entries in `_full-course\queue-log.md` (history).

## Checks
| Check | Result |
|---|---|
| Files, sizes and video MD5s of all 7 folders after the move | all the same |
| Kit tests, type checks | 337 passed, 1 skipped; clean |
| Python tests (with new folder tests for Python and Node) | 42 passed |
| Stills of the lesson, before and after | 109 of 109 identical in every pixel |
| Stills of EP05, before and after | 19 of 22 identical. The other 3 are big chapter titles in motion: at most 2 of 255 levels in at most 60 pixels. The same code also differs from itself there (see REPORT-A03) |
| EP01 to EP05 read from the new place (`render --dry-run`, writes nothing) | works, same answer as before |
| Joining module 2 into a temporary folder | 6:40, identical to the existing file |
| `studio new` in a temporary folder | episode and lesson each land in the right category |
| `publish-guide` for EP05 on temporary copies | works, identical to the real site |
| Search for the old names | only history, the old/new table, and tests that refuse the old id |

## Second cleanup, chosen by Asiri from the tables below (2026-12-23)
- **Freed: 8.26 GB.** Free space on `D:` went from 80.5 GB to 88.7 GB.
- **Deleted:** every row marked "yes" in both tables, the EP02 finals v1 to v3 (the three mp4 files), and the single pictures, logs and small scripts in `.cache\`.
- **Kept:** every `master.wav`, `whisper`, `kokoro`, `bgm`, EP02 v4, EP03 v1 and v2, EP04 v1 and v2, EP05 v1, the lesson v1. All 14 kept videos and masters have the same MD5 as before.
- **Also kept, because they are data and not pictures, logs or scripts:** `.cache\crisp.json`, `v1-scenes.json`, `v1-sums.txt` and `psnr\` (together about 0.2 MB). The manifests and thumbnails of EP02 v1 to v3 are still there too.

## The list Asiri chose from (sizes before the second cleanup)
**Episodes and lesson, in MB**

| | EP02 | EP03 | EP04 | EP05 | Lesson | Can it be made again? |
|---|---|---|---|---|---|---|
| `build\bundle` | 219 | 223 | 226 | 228 | 213 | yes, about 1 minute |
| `build\public` | 199 | 203 | 206 | 207 | 192 | yes, seconds |
| `renders\audio-draft` | 380 | 407 | 429 | 430 | 294 | yes, seconds |
| `renders\audio\stem-*.wav` | 285 | 306 | 314 | 323 | 221 | yes, seconds. Keep `master.wav` |
| draft videos (`renders\*draft*.mp4`) | 42 | 75 | 41 | 41 | 25 | yes, 12 minutes or more each |
| `renders\scenes-draft`, `scenes-quick`, `qa-draft` | 59 | 53 | 45 | 47 | 19 | yes, with a draft render |
| old finals in `renders\final` | v1–v3: 262 | v1: 63 | v1: 82 | – | – | **no**, not exactly |
| **Together** | 1,446 | 1,330 | 1,343 | 1,276 | 964 | **about 6.4 GB** |

EP01 is already clean (242 MB in total).

**`explainer-studio\.cache\`**

| Path | MB | Can it be made again? |
|---|---|---|
| `v1check` | 1,253 | yes (test pictures) |
| `whisper`, `kokoro` | 807, 338 | **needed**, keep |
| `bundle-e3` | 223 | yes |
| `s1` to `s5` | 183 | yes (test stills) |
| `bgm` | 10 | **keep:** the downloaded music with its Freesound credits |
| single pictures, logs and small scripts | about 30 | not needed, as far as I can see |

## Problems
- **The move stopped once at EP03.** Windows Explorer still held a folder of EP03 and one of EP05, also after you closed the windows. With your OK I restarted Explorer, and the move finished.
- **The next change to EP01 to EP05 renders all its scenes again**, not only the changed one. The merge brought the course's changes to shared components, so the finished scenes count as out of date. The pictures are the same (REPORT-A03). The lesson is still fully cached.
- **Two still tools at the same time disturb each other** (same local port). I ran them together once, one stopped, and I repeated it alone. The rule is now in `LESSONS-AI-COURSE.md`.
- `uncodedev-guides` has changes that are not committed: the guides of EP04 and EP05. They were there before this task. Both videos link to these pages.

## Questions
None open. The cleanup question is answered (see "Second cleanup").

## For you to verify
1. `D:\my-works\video-lab\explainer-episodes`. Good: only `_channel`, `ai` and `system-design`.
2. `D:\my-works\video-lab\explainer-episodes\ai\claude-course\claude-course-02-01-life-of-one-request\renders\review\index.html`. Good: the video plays from the page.
3. Push `master`.
4. Upload these five changed files again to the claude.ai Project, from `D:\my-works\video-lab\explainer-studio\docs\claude-project`: `ENGINE-CAPABILITIES.md`, `KICKOFF.md`, `LESSONS-AI-COURSE.md`, `PROJECT-CONTEXT.md`, `PROJECT-INSTRUCTIONS.md`.

## Appendix: `explainer-studio-ai` before the commit
`git status --short`:
```
?? docs/tasks/ai-course/TASK-A04.md
?? docs/tasks/ai-course/scripts/
```
`git status --short --ignored` adds:
```
!! .cache/
!! .remotion/
!! .venv/
!! docs/reports/ai-course/stills-A01/
!! docs/tasks/ai-course/look-night/ai-course-dark-test.mp4
!! packages/kit/node_modules/
!! packages/studio/node_modules/
!! tools/__pycache__/
!! tools/lib/__pycache__/
!! tools/studio/__pycache__/
!! tools/test/__pycache__/
```
Committed there as `be7f6dd` (TASK-A04 and the two module 0 scripts), the two `ai-m00-*.md` files removed. The engine change is commit `814cc45`.
