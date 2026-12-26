# CLAUDE.md — explainer-studio working rules

This repo produces **long-form English CS / software-engineering explainer videos** (5–8 min for now),
not product promos. Upstream shot recipes live in the git submodule `vendor/video-shotcraft/`.

**Code in git, content outside git.** This repo is the engine. Episode content (briefs, scripts, audio, storyboards,
generated data, renders) lives in the episodes folder `D:\my-works\video-lab\explainer-episodes\` (default `../explainer-episodes`,
override with env `EXPLAINER_EPISODES_DIR`), one folder per category: `system-design\epNN-slug\`, `ai\claude-course\claude-course-MM-LL-slug\` and `shorts\short-NN-slug\`.
Commands take only the id; the folder rule is in `tools/lib/episodes_dir.py` / `tools/lib/episode-place.mjs`. Never commit
episode content, audio or video (only `packages/kit/public/audio/` assets are tracked).

Layout: `packages/kit/` (shared components, tests) · `packages/studio/` (the ONE Remotion project; renders any episode via
`EPISODE=<id>`, staged by `tools/studio/stage.mjs`) · `tools/` (episode-agnostic pipeline; `tools/legacy-ep01/` = EP01's scripts) ·
`docs/` (process, tasks, reports) · `trials/` · `vendor/video-shotcraft/`.

**Branch `shorts`: this branch is for shorts only** (vertical videos, `shorts\short-NN-slug\`, TASK-038). Full episodes and course lessons are made on
`master`: run `git switch master` first. Never merge, rebase or cherry-pick between the two, never commit on `master` from a shorts task, never push.

Before doing anything, read `docs/README.md`, then `docs/WORKFLOW.md`, then
`docs/reports/**/REPORT-*-feedback.md` (approved decisions — newest wins), then the TASK file
you were asked to run (`docs/tasks/episode-N/TASK-XXX.md`).

Hard rules:
1. `docs/WORKFLOW.md` overrides `vendor/video-shotcraft/SKILL.md` wherever they conflict. Use SKILL.md and
   `vendor/video-shotcraft/references/` as the craft manual (shot cards, aesthetic rules, sound design,
   final review), NOT as the process. Do not ask the SKILL.md "three modes" question; do not use Ink Press;
   do not run page capture, JianYing export, social publishing, or the author-promotion
   closing messages.
2. `vendor/video-shotcraft/` is a **read-only submodule**: never edit it, never commit inside it, never bump
   its pinned commit except via a task (record the new commit in that task's report). Copy what you need
   (from `demos/`, `references/`, `template/`, `assets/`, `gallery/`, `workbench/`) into the production project.
3. Work only inside: `docs/` (process, tasks, reports), `packages/` (`kit`, `studio`), `tools/`, `trials/` (experiments),
   and the episodes folder (content only). Any visual an episode needs must become a **kit component** in
   `packages/kit/` (props-driven, tested) — never code inside an episode folder.
   `D:\my-works\video-lab\technical-story-engine` is a **read-only** reference: read and copy
   from it, never write to it.
4. Every task ends with a report in `docs/reports/episode-N/REPORT-XXX.md` (same number and episode folder as the task)
   using the template in `docs/reports/README.md`. Stop at the task's gate — do not start
   the next task on your own.
5. When using a shot card: resolve it in `vendor/video-shotcraft/gallery/api/library.json`, read the full card in
   `vendor/video-shotcraft/references/shots/`, then read the exact demo TSX it points to. Never re-implement a shot
   from its name alone. Parameters marked as pitfalls (已知坑/命门) must not be downgraded.
6. Deterministic rendering only (no Date.now / Math.random). Prefer reusable, props-driven
   components over one-off scenes.
7. The user is the creative director: propose, implement, critique — the user approves.
8. Git: ask before git operations that need permission; local commits are fine when a task says so;
   never push or create a remote unless the user asks.
