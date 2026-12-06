# docs/ — Explainer video workspace (on top of video-shotcraft, vendored at `vendor/video-shotcraft/`)

Goal: produce **5–8 minute English explainer videos** for junior/mid software engineers and
CS undergrads (interview-prep angle), built in Remotion, using video-shotcraft shot recipes
as the motion vocabulary. Several shot recipes are combined into one video.

This is **v0** of our own process. We will refine it after the first episode.

## Folder map

```
explainer-studio/
├── CLAUDE.md                     # rules for Claude Code
├── vendor/video-shotcraft/       # upstream git submodule (read-only)
├── docs/                         # specs, storyboards, reports
│   ├── README.md                 # this file
│   ├── WORKFLOW.md               # our explainer pipeline (overrides SKILL.md process)
│   ├── tasks/                    # TASK-XXX.md — one executable spec per step
│   ├── tools/                    # storyboard tooling per episode (timing, sim oracle, generator)
│   ├── reports/                  # REPORT-XXX.md — Claude Code's output per task (+ -feedback.md decisions)
│   └── episodes/
│       └── ep01-load-balancer/
│           ├── BRIEF.md          # human-written: topic, audience, goals, outline
│           ├── script.md         # (TASK-002) narration script with timings
│           └── storyboard/       # (TASK-002) README index + one file per scene + decisions.md
├── productions/                  # Remotion projects
│   ├── _kit/                     # shared components: theme, fonts, timing, NetworkGraph …
│   └── epNN-slug/                # one project per episode
└── trials/                       # one-off experiments (e.g. glow-orb-ambient)
```

## How to run a task in Claude Code

Open a terminal in `D:\my-works\video-lab\explainer-studio` and start `claude`, then:

```text
Read CLAUDE.md and docs/README.md, then execute docs/tasks/TASK-001.md.
```

When it finishes, read the report in `docs/reports/`, give feedback / approve, then run the
next task. One task per session is fine — everything needed is in the files, not in chat.

## Task status

| Task | Purpose | Output | Gate | Status |
|------|---------|--------|------|--------|
| TASK-001 | Audit shot library for explainer use | REPORT-001 (+ REPORT-001-feedback) | Kit approved | **done** |
| TASK-002 | EP01 script + storyboard (+ NetworkGraph event schedules, kit build list) | script.md, storyboard/, REPORT-002 (+ feedback) | Approved with changes | **done** |
| TASK-002A | Persist storyboard tooling (`docs/tools/ep01/`) + apply REPORT-002 fixes | regenerated docs, REPORT-002A | — | **done** |
| TASK-002B | Make beat-linked props + sim inputs generated (VO re-time safe) | tools + regenerated docs, REPORT-002B | before TASK-004 | **done** |
| TASK-003 | NetworkGraph spike + shared kit foundation (`productions/_kit/`: theme, fonts, timing) | _kit project, dev MP4s, REPORT-003 | Approved (see feedback) | **done** |
| TASK-004 | EP01 vertical slice (intro + 2 core scenes, scratch VO) | productions/ep01-load-balancer, slice MP4, REPORT-004 | GO + adjust (see feedback) | **done** |
| TASK-004C | Move work into own repo `explainer-studio` (submodule vendor/video-shotcraft) | new repo, REPORT-004C | — | **done** |
| TASK-004B | Slice polish: graph camera focus, chapter tint, 40px label, BGM + SFX | slice v2, REPORT-004B | You compare v1 vs v2 | **done** (awaiting your comparison) |
| TASK-004A | NetworkGraph extensions (a) direct/queue/503, (b) IP-hash pool change, (c) LB failover | _kit + dev MP4s, REPORT-004A | You approve | todo (after 004B) |
| TASK-005 | EP01 full build (written after TASK-004) | — | — | not written |

Decisions that override older docs: `reports/REPORT-001-feedback.md`, `reports/REPORT-002-feedback.md`, `reports/REPORT-002A-feedback.md`, `reports/REPORT-002B-feedback.md`, `reports/REPORT-003-feedback.md`, `reports/REPORT-004-feedback.md`.

## Repo

- Git repo `explainer-studio` (local; no remote yet). Upstream shot library is the submodule
  `vendor/video-shotcraft/` (read-only, pinned commit `4f563b9` (upstream origin/main; see REPORT-004C)).
- Submodule update policy: bump only via a task, and record the new commit in that task's report.
- Paths in reports before TASK-004C refer to the old layout (repo root = video-shotcraft).

## Naming conventions

- Tasks: `TASK-001.md` (number only). Reports: `REPORT-001.md` (same number as its task).
- Episodes: `epNN-slug/`. Scenes: `storyboard/S01-slug.md`, `S02-slug.md` …
- Productions: `productions/epNN-slug/` (Remotion project).
