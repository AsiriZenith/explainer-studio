# explainer-studio

Production **engine** for English CS / software-engineering explainer videos, built in
Remotion with [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft) shot recipes
(vendored read-only as a git submodule).

**Code in git, content outside.** Episode content lives in `../explainer-episodes` (not git; env `EXPLAINER_EPISODES_DIR`).

## Folder map
```
CLAUDE.md             rules for Claude Code (read first)
docs/                 README (process + task table), WORKFLOW, tasks/, reports/   (HANDOVER.md comes with TASK-007)
packages/kit/         shared Remotion kit (theme, fonts, timing, NetworkGraph, …) + tests (self-contained fixtures)
packages/studio/      the ONE Remotion project that renders any episode (EPISODE=<id>)
tools/                episode-agnostic pipeline code: lib/ (episode folder rule), studio/ (stage + render), legacy-ep01/
trials/               experiments
vendor/video-shotcraft/   upstream submodule — read-only, bump only via a task

../explainer-episodes/system-design/<ep>/ and ai/claude-course/<lesson>/   (NOT in git) episode.yaml, BRIEF.md, script/, audio/, storyboard/, legacy/, build/, renders/
```

## Clone
`git clone --recurse-submodules <url>` (or `git submodule update --init` after a plain clone), then
`npm ci` in `packages/kit` and `packages/studio`, and create the episodes folder (or set `EXPLAINER_EPISODES_DIR`).

## Render an episode
```bash
node tools/studio/stage.mjs ep01-load-balancer                       # build <episode>/build/ (public dir + scenarios.json)
node tools/studio/run.mjs ep01-load-balancer still src/index.ts EP01-S04 out.png --frame=560
bash tools/studio/render-slice.sh ep01-load-balancer Ep01Slice ep01-slice-studio.mp4   # -> <episode>/renders/
python tools/legacy-ep01/regen.py                                    # EP01 legacy pipeline (reads/writes <episode>/legacy)
cd packages/kit && npm test
```

## Run a task
Open a terminal here, start `claude`, then:
```text
Read CLAUDE.md and docs/README.md, then execute docs/tasks/TASK-XXX.md.
```
