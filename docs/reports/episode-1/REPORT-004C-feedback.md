# REPORT-004C — Creative director feedback & decisions
Date: 2026-12-06 · Status: **approved**

| # | Question | Decision |
|---|---|---|
| 1 | Submodule pin `4f563b9` instead of local-only `135eb6c` | **Approved** — a reproducible clone matters more than the two local-only differences. |
| 2 | Delete old copies in `D:\video-shotcraft` | **Keep until TASK-004B is approved**, then the user deletes `docs/`, `productions/`, `trials/glow-orb-ambient/`, `CLAUDE.md` there. From now on, **never run tasks in `D:\video-shotcraft`** — only in `explainer-studio`. |

## Notes
- Local git is not a backup. Optional next step (user's call): private GitHub remote + push.
- If Remotion's Chrome download stalls again, record the working `--browser-executable` path in
  `productions/*/README.md` (or a shared render script) instead of relying on the old repo's node_modules,
  which will be deleted.
- Commit this file with the next task's first commit.
