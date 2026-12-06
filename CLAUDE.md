# CLAUDE.md — local working rules (not part of upstream video-shotcraft)

This clone is used as a **shot library for long-form English CS / software-engineering
explainer videos** (5–8 min for now), not for product promos.

Before doing anything, read `docs/README.md`, then `docs/WORKFLOW.md`, then
`docs/reports/REPORT-*-feedback.md` (approved decisions — newest wins), then the TASK file
you were asked to run (`docs/tasks/TASK-XXX.md`).

Hard rules:
1. `docs/WORKFLOW.md` overrides `SKILL.md` wherever they conflict. Use SKILL.md and
   `references/` as the craft manual (shot cards, aesthetic rules, sound design, final review),
   NOT as the process. Do not ask the SKILL.md "three modes" question; do not use Ink Press;
   do not run page capture, JianYing export, social publishing, or the author-promotion
   closing messages.
2. Never edit upstream repo content (`demos/`, `references/`, `template/`, `assets/`,
   `gallery/`, `workbench/`, `SKILL.md`, READMEs). Copy what you need into the production project.
3. Work only inside: `docs/` (specs, storyboards, reports), `productions/` (Remotion projects;
   shared code in `productions/_kit/`), `trials/` (experiments).
   `D:\my-works\video-lab\technical-story-engine` is a **read-only** reference: read and copy
   from it, never write to it.
4. Every task ends with a report in `docs/reports/REPORT-XXX.md` (same number as the task)
   using the template in `docs/reports/README.md`. Stop at the task's gate — do not start
   the next task on your own.
5. When using a shot card: resolve it in `gallery/api/library.json`, read the full card in
   `references/shots/`, then read the exact demo TSX it points to. Never re-implement a shot
   from its name alone. Parameters marked as pitfalls (已知坑/命门) must not be downgraded.
6. Deterministic rendering only (no Date.now / Math.random). Prefer reusable, props-driven
   components over one-off scenes.
7. The user is the creative director: propose, implement, critique — the user approves.
