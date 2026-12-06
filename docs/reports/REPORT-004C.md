# REPORT-004C — Move the work into its own repo `explainer-studio`
Task: docs/tasks/TASK-004C.md · Date: 2026-12-06 · Status: done (one deviation: submodule pin, see Git)

## Summary
- New git repo `D:\my-works\video-lab\explainer-studio` (branch `main`, 3 local commits, no remote, nothing pushed).
- `docs/`, `productions/` (`_kit`, `ep01-load-balancer`), `trials/glow-orb-ambient/` copied; node_modules/out/bundle excluded.
- Upstream is the submodule `vendor/video-shotcraft`, pinned to **4f563b9** (not 135eb6c — see Git).
- Verified: `_kit` tests 36/36, `regen.py` output identical, S08 f330 still byte-identical to the old repo's.
- `D:\video-shotcraft` was only read (its own git status unchanged: untracked `load_balancer.mp3` pre-existed).

## Deliverables
`README.md`, `CLAUDE.md` (rewritten), `.gitignore`, `.gitattributes`, `.gitmodules`, `vendor/video-shotcraft` (gitlink),
`docs/README.md` (Repo section, task table, folder map), this report.

## Layout
```
explainer-studio/ CLAUDE.md README.md .gitignore .gitattributes .gitmodules
  docs/  productions/_kit  productions/ep01-load-balancer  trials/glow-orb-ambient  vendor/video-shotcraft
```
158 files copied (~8.8 MB; largest are the two VO WAVs). `D:ideo-shotcraft	rials` contains only `glow-orb-ambient`.

## Path rewrites
| File | Change |
|---|---|
| `CLAUDE.md` | rewritten: all upstream paths → `vendor/video-shotcraft/…`, submodule read-only rule, git rule |
| `docs/README.md` | 2 (folder map root, terminal path) + Repo section + 004C status |
| `docs/WORKFLOW.md` | 2 (`references/final-review.md`, `references/aesthetic-rules.md`) |
| `docs/tasks/TASK-004B.md` | 2 (`template/…PageCam.tsx`, `references/sfx-sourcing.md`; other paths already used `vendor/`) |
| `docs/tools/ep01/timing.vo.out` | 1 (regenerated log line with absolute path) |
| `docs/tasks/TASK-004A.md` | 0 (no upstream paths) |
| code in `_kit`, `ep01-load-balancer`, `trials/` | 0 functional — only provenance comments mention `demos/…`; no code reads upstream files or absolute `D:\video-shotcraft` paths. Comments left as historical provenance. |
Not rewritten: REPORT-001…004 (+feedback), TASK-001…004 (done tasks), `decisions.md` (historical).

## Verification
- `npm ci` in `productions/_kit` and `productions/ep01-load-balancer`: OK. `npm test` in `_kit`: **36/36 pass**.
- `python docs/tools/ep01/regen.py`: `diff -r` of `docs/episodes` and `docs/tools` against the old repo → identical
  except one log line in `timing.vo.out` (absolute path of the script's own output: new location).
- `remotion still EP01-S08 --frame=330`: sha256 `f9310ffd…a5f1` equals the old `out/qa/EP01-S08-f330.png` → **pixel/byte-identical**.
  Used the old project's `chrome-headless-shell` via `--browser-executable` (same binary) because the fresh Chrome download
  in the new `node_modules` stalled; a new machine will download it normally.

## Git
- `857931c` Import explainer-studio workspace from video-shotcraft (TASK-001…004) — original, unrewritten files.
- `ee60a5f` Point paths at vendor/video-shotcraft submodule — rewrites + `.gitmodules` + gitlink.
- (3rd) report + README status.
- **Deviation:** `D:\video-shotcraft` HEAD `135eb6c` is a local-only merge commit (not on GitHub; adds `AGENTS.md` and a
  `template/package-lock.json` tweak on top of upstream `4f563b9`). A clone cannot check it out, so the submodule is pinned to
  **`4f563b9`** (origin/main). Nothing we use depends on the two differences.
- CRLF→LF normalisation warnings on commit are expected (`.gitattributes` `eol=lf`).

## Old workspace
`D:\video-shotcraft` untouched. Still holding our copies (safe to delete **after you've checked the new repo**):
`docs/`, `productions/` (incl. 1.6 GB node_modules/out), `trials/glow-orb-ambient/`, `CLAUDE.md` (all git-excluded, so
not recoverable from git). Upstream content there is a plain clone and can stay or go.

## Decisions made (and why)
Pinned to origin/main rather than the local-only commit (reproducible clone). Left provenance comments unchanged.

## Problems / risks found
Submodule clone is large and slow (~10 min). `.remotion` Chrome download can stall on slow networks.

## Questions for the creative director
1. OK with the `4f563b9` pin instead of `135eb6c`?
2. Delete the old copies in `D:\video-shotcraft` now, or keep until TASK-004B is done?

## Effort log
Mostly waiting on the submodule clone; path rewrites were small because code never read upstream files.

## Proposed next step
TASK-004B (slice polish).
