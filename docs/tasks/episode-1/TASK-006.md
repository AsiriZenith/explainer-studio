# TASK-006 — Restructure: engine in git, episodes outside git

**Type:** refactor / move. **No visual or behaviour change.** Run in `explainer-studio`.
**Decisions:** `docs/reports/REPORT-004B-feedback.md` (direction section).
**Output:** new layout, migrated EP01, `docs/reports/REPORT-006.md` · **Gate:** stop after the report.
Ask before git operations that need permission; no push unless the user asks.

## Target layout
```
explainer-studio/                       (git: engine only)
├── CLAUDE.md, README.md
├── docs/            WORKFLOW.md, tasks/, reports/   (engine process; HANDOVER.md comes in TASK-007)
├── packages/
│   ├── kit/         ← productions/_kit (components, simulate, tests; tests self-contained)
│   └── studio/      ← ONE Remotion project that renders any episode (replaces per-episode projects)
├── tools/           ← pipeline code (episode-agnostic); EP01's current scripts go to tools/legacy-ep01/
├── trials/          (unchanged)
└── vendor/video-shotcraft  (submodule, unchanged)

D:\my-works\video-lab\explainer-episodes\    (NOT git; default ../explainer-episodes; env EXPLAINER_EPISODES_DIR)
└── ep01-load-balancer/
    ├── episode.yaml        id, title, series, chapters (no, title), voice note, fps 30, size 1920×1080
    ├── BRIEF.md
    ├── script/             (empty for EP01 until TASK-007 converts script.md into per-scene files)
    ├── audio/              S04.wav, S08.wav (+ source/ originals)
    ├── storyboard/         current storyboard files + decisions.md (legacy format for now)
    ├── legacy/             script.md, narration.txt, frags.md, vo.json, timing*.json, sim*.json/out, scenarios.json
    ├── build/              (generated, empty for now)
    └── renders/            scenes/, qa/, final/  (move old out/ renders: ep01-slice v1/v2 + qa → renders/)
```

## Steps
1. **Episodes dir:** create `D:\my-works\video-lab\explainer-episodes\`. Add a tiny resolver used by all tools
   and the studio: env `EXPLAINER_EPISODES_DIR` → else `<repo>/../explainer-episodes`. Fail with a clear message if missing.
2. **Move kit:** `productions/_kit` → `packages/kit`. Copy every oracle input the kit tests read from
   `docs/tools/ep01/` (`sim.json`, `sim2.json`, `scenarios.json` subsets) into `packages/kit/test/fixtures/`, so
   kit tests never read the episodes folder. Tests: 43/43 must still pass.
3. **Single studio project:** `productions/ep01-load-balancer` → `packages/studio`. It takes the episode id
   (env `EPISODE` / CLI arg) and reads that episode's data + audio from the episodes dir. Remotion serves only
   its public dir, so a staging step builds `<episode>/build/public/` (kit fonts/sfx/bgm + episode audio) and
   renders use `--public-dir` pointing there. The EP01 slice scene TSX files move to
   `packages/studio/src/legacy/ep01/` (code stays in git; replaced by specs in TASK-008).
4. **Tools:** `docs/tools/ep01/*.py` → `tools/legacy-ep01/` (code only). Data files (narration.txt, frags.md,
   vo.json, timing/sim/scenario JSON + .out) → `<episodes>/ep01-load-balancer/legacy/`. Add `--episode-dir`
   (default via resolver) so `regen.py` reads/writes there. Regen output must be **byte-identical** to before.
5. **EP01 content move:** `docs/episodes/ep01-load-balancer/*` → episodes dir (see layout). Create `episode.yaml`
   from BRIEF + storyboard README (chapters 01–07 with titles).
6. **Git hygiene:** `.gitignore` += `episodes/`, `**/build/`, `**/renders/`, and audio/video outside
   `packages/kit/public/audio/` (`*.wav`, `*.mp3`, `*.mp4` with negations for kit assets). `git rm --cached`
   the moved EP01 content (docs/episodes, VO WAVs, generated tool data). **Do not rewrite history.**
7. **Docs:** update `CLAUDE.md` (layout, episodes dir, "code in git / content outside", custom visuals must
   become kit components — never code inside an episode folder), `README.md`, `docs/README.md` (folder map,
   task table: 006–009 + "EP01 complete" + "EP02"), `docs/WORKFLOW.md` paths. Historical reports untouched.
8. **Verify:** kit tests pass; `regen.py --episode-dir …` byte-identical; `studio` renders the EP01 slice →
   same frames as v2 (compare 6 stills by hash: S04 f560/700/880, S08 f330/420/700) and VO offset 0f.

## Report sections
`## Layout` · `## Moves` (from → to) · `## Episodes dir resolver` · `## Git` (untracked files, .gitignore) ·
`## Verification` · `## Follow-ups for TASK-007/008`
