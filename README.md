# explainer-studio

Production workspace for 5–8 min English CS / software-engineering explainer videos, built in
Remotion with [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft) shot recipes
(vendored read-only as a git submodule).

## Folder map
```
CLAUDE.md             rules for Claude Code (read first)
docs/                 README (process + task table), WORKFLOW, tasks/, reports/, episodes/, tools/
productions/_kit/     shared Remotion kit (theme, fonts, timing, NetworkGraph, …)
productions/epNN-*/   one Remotion project per episode
trials/               experiments
vendor/video-shotcraft/   upstream submodule — read-only, bump only via a task
```

## Clone
`git clone --recurse-submodules <url>` (or `git submodule update --init` after a plain clone), then
`npm ci` in `productions/_kit` and the episode project.

## Run a task
Open a terminal here, start `claude`, then:
```text
Read CLAUDE.md and docs/README.md, then execute docs/tasks/TASK-XXX.md.
```
