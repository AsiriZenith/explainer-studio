# TASK-004C — Move the work into its own repo: `explainer-studio`

**Type:** repo setup / migration. No creative changes.
**Why:** `docs/`, `productions/`, `trials/` and `CLAUDE.md` live inside the video-shotcraft clone and
are git-excluded, so none of our work has version control.
**Output:** `D:\my-works\video-lab\explainer-studio` (git repo, first commits), `docs/reports/REPORT-004C.md` (inside the new repo)
**Gate:** stop after the report. Ask the user before any git operation that needs permission
(init/commit are local; **do not push or create a remote** unless the user asks).

## Target layout (keep `docs/` and `productions/` as siblings so relative imports keep working)
```
explainer-studio/
├── CLAUDE.md                 # rewritten for the new layout
├── README.md                 # short: what this repo is, how to run a task, folder map
├── .gitignore                # node_modules/, **/out/, **/bundle/, .remotion/, __pycache__/, *.log
├── .gitattributes            # * text=auto eol=lf ; *.wav *.mp3 *.png *.woff2 binary
├── docs/                     # copied as is (tasks, reports, episodes, tools)
├── productions/
│   ├── _kit/                 # without node_modules/ and out/
│   └── ep01-load-balancer/   # without node_modules/ and out/ (keep public/vo, public/fonts)
├── trials/glow-orb-ambient/  # without node_modules/, out/, _to_delete/
└── vendor/video-shotcraft/   # git submodule, pinned to the commit currently checked out in D:\video-shotcraft
```

## Steps
1. Create `D:\my-works\video-lab\explainer-studio`, `git init` (branch `main`).
2. Add the submodule: `git submodule add https://github.com/Vincentwei1021/video-shotcraft vendor/video-shotcraft`,
   then check out the commit that `D:\video-shotcraft` has at HEAD (`git -C D:\video-shotcraft rev-parse HEAD`).
   If GitHub is unreachable, stop and ask.
3. **Copy** (do not move) `docs/`, `productions/`, `trials/glow-orb-ambient/` from `D:\video-shotcraft`,
   excluding node_modules, out, bundle, `_to_delete`. Leave the old copies in place as a backup.
4. **Rewrite paths that point into video-shotcraft** so they use `vendor/video-shotcraft/…`:
   - `CLAUDE.md` (new): upstream files are read-only under `vendor/video-shotcraft/`; never edit the
     submodule; technical-story-engine stays a read-only reference; all other rules carry over.
   - Living docs: `docs/README.md`, `docs/WORKFLOW.md`, `docs/tasks/TASK-004A.md`, `TASK-004B.md`
     (and any not-yet-done task) — paths like `demos/…`, `references/…`, `gallery/api/library.json`,
     `template/package.json`, `assets/…`, `SKILL.md`.
   - Code/tools that read upstream files (grep `docs/tools`, `productions/_kit`, `productions/ep01-load-balancer`,
     `trials/` for `demos/`, `references/`, `gallery/`, `template/`, `assets/`, absolute `D:\video-shotcraft`).
   - Do **not** rewrite historical reports (REPORT-001…004 and their feedback); add one line to
     `docs/README.md`: "Paths in reports before TASK-004C refer to the old layout (repo root = video-shotcraft)."
5. **Verify nothing changed functionally:**
   - `npm install` in `productions/_kit` and `productions/ep01-load-balancer`; `npm test` in `_kit` → 36/36.
   - `python docs/tools/ep01/regen.py` → generated docs byte-identical (git diff clean after commit 1).
   - `npx remotion still` S08 frame 330 in the new repo vs the old repo's `out/qa/EP01-S08-f330.png` → pixel-identical (or explain).
6. Commits (local only): (1) "Import explainer-studio workspace from video-shotcraft (TASK-001…004)",
   (2) "Point paths at vendor/video-shotcraft submodule", (3) report + README status.
7. Update `docs/README.md` task table: TASK-004C done; add a "Repo" section (submodule update policy:
   bump only via a task, record the new commit in a report).

## Report sections
- `## Layout` · `## Path rewrites` (file → count) · `## Verification` (tests, regen, still diff)
- `## Git` (commits, submodule commit) · `## Old workspace` (what remains in D:\video-shotcraft; safe-to-delete list for the user)

## Done when
- New repo builds, tests pass, regen is byte-identical, S08 still matches.
- No remote created, nothing pushed, D:\video-shotcraft untouched except reading.
