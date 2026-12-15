# docs/ — Explainer video engine (on top of video-shotcraft, vendored at `vendor/video-shotcraft/`)

Goal: produce **5–8 minute English explainer videos** for junior/mid software engineers and
CS undergrads (interview-prep angle), built in Remotion, using video-shotcraft shot recipes
as the motion vocabulary. Several shot recipes are combined into one video.

This is **v0** of our own process. We will refine it after the first episode.

## Folder map

```
explainer-studio/                       (git: engine only)
├── CLAUDE.md, README.md
├── vendor/video-shotcraft/             # upstream git submodule (read-only)
├── docs/                               # process, tasks, reports
│   ├── README.md                       # this file
│   ├── WORKFLOW.md                     # our explainer pipeline (overrides SKILL.md process)
│   ├── HANDOVER.md                     # YOUR guide: what you write/provide per episode, commands
│   ├── CHANNEL.md                      # channel brief + branding switches (TASK-016)
│   ├── VOICE.md                        # local narration: settings, lexicon, speech check, audition — TASK-013
│   ├── STORYBOARD-PLAYBOOK.md          # how Claude proposes a storyboard (spec, anchors, rules, gate) — TASK-008
│   ├── tasks/                          # TASK-XXX.md — one executable spec per step
│   └── reports/                        # REPORT-XXX.md — Claude Code's output per task (+ -feedback.md decisions)
├── packages/
│   ├── kit/                            # shared components: theme, fonts, timing, NetworkGraph …; tests + test/fixtures
│   └── studio/                         # ONE Remotion project; EPISODE=<id>; SceneRenderer reads build/scenes.json
├── tools/                              # studio.py (new / intake / align / build / render / export) · templates/ · lib/ (episodes-dir resolver) · studio/ (stage, run, build, render, qa, export)
└── trials/                             # one-off experiments (e.g. glow-orb-ambient)

D:\my-works\video-lab\explainer-episodes\   (NOT git; env EXPLAINER_EPISODES_DIR; default ../explainer-episodes)
└── ep01-load-balancer/
    ├── episode.yaml                    # id, title, series, chapters, voice note, fps, size
    ├── BRIEF.md                        # human-written: topic, audience, goals, outline
    ├── script/                         # per-scene script files (TASK-007)
    ├── audio/                          # S04.wav, S08.wav (+ source/ originals)
    ├── storyboard/                     # README index + one file per scene (notes + ```scene spec) + decisions.md; APPROVED = the gate
    ├── legacy/                         # script.md, narration.txt, frags.md (history only)
    ├── build/                          # generated: public/ (staged fonts, audio), scenarios.json, bundle
    └── renders/                        # scenes/ (cached chunks), audio/, qa/, final/ (YouTube export), <id>.mp4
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
| TASK-004A | NetworkGraph extensions (a) direct/queue/503, (b) IP-hash pool change, (c) LB failover | — | — | **moved into "EP01 complete"** (task file archived to `docs/tasks/archive/`) |
| TASK-006 | Restructure: engine in git, episodes in `../explainer-episodes` (not git), single studio project | REPORT-006 | You approve | **done** (committed `7f35480`) |
| TASK-007 | Handover contract (`docs/HANDOVER.md`), `studio new/intake/align` (forced alignment) | REPORT-007 | You approve | **done** (approved; committed `41c8cc8`) |
| TASK-008 | Scene spec + SceneRenderer + storyboard playbook; EP01 slice as specs (v3) | REPORT-008 | You compare v3 vs v2 (visuals + BGM by ear) | **done** (awaiting your comparison) |
| TASK-009 | Chunked render + cache, audio master −14 LUFS, calm BGM, YouTube exports | REPORT-009 | You approve; pick the bed; create `storyboard/APPROVED` | **done** (committed `d9d10eb`; bed choice pending) |
| TASK-010 | EP01: intake/align all scenes + specs for remaining 12 + `storyboard/REVIEW.md` | REPORT-010 | You approve scenes (APPROVED) | **done** (approved: all) |
| TASK-011 | EP01 complete: kit components, full build, first full cut + review + export | REPORT-011 | You watch the full cut (+ pick the bed A/B by ear) | **done** (feedback: fix first) |
| TASK-012 | EP01 polish: subtitle sidecar, intro noise, BGM on final mix, legibility, small fixes → v3 | REPORT-012 | You watch v3 | **done** (awaiting your review of v3) |
| TASK-012A | (parked → archive; merged into TASK-014) | — | — | archived |
| TASK-013 | Local voice generation (Kokoro) + lexicon + speech check + voice audition | REPORT-013 | Voice: af_heart 1.0 | **done** |
| TASK-014 | EP01 v4: Kokoro voice, CTA outro, older fixes, cleanup | REPORT-014 | Approved (watched) | **done** |
| TASK-015 | EP01 final: UncodeDev branding, last fixes, music original, YouTube upload package → v5 | REPORT-015 | Accepted as baseline (see feedback) | **done** |
| TASK-016 | UncodeDev branding pass: logo assets, intro sting/card, outro logo, bug (off), thumbnails, channel art → v6 | REPORT-016 | You watch v6 + check channel art, then upload | **done** (awaiting your review of v6 + channel art) |
| EP02 | First 10–12 min episode via the handover workflow | — | — | planned |

Decisions that override older docs: `reports/REPORT-001-feedback.md`, `reports/REPORT-002-feedback.md`, `reports/REPORT-002A-feedback.md`, `reports/REPORT-002B-feedback.md`, `reports/REPORT-003-feedback.md`, `reports/REPORT-004-feedback.md`, `reports/REPORT-004B-feedback.md`, `reports/REPORT-007-feedback.md`, `reports/REPORT-015-feedback.md`.

## Repo

- Git repo `explainer-studio` (local; no remote yet). Upstream shot library is the submodule
  `vendor/video-shotcraft/` (read-only, pinned commit `4f563b9` (upstream origin/main; see REPORT-004C)).
- Submodule update policy: bump only via a task, and record the new commit in that task's report.
- Paths in reports before TASK-004C refer to the old layout (repo root = video-shotcraft).

## Naming conventions

- Tasks: `TASK-001.md` (number only). Reports: `REPORT-001.md` (same number as its task).
- Episodes: `epNN-slug/`. Scenes: `storyboard/S01-slug.md`, `S02-slug.md` …
- Episodes: `<episodes dir>/epNN-slug/`. There is one Remotion project, `packages/studio/`; no per-episode projects.
