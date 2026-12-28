# UPLOAD-LIST — what goes into the claude.ai Project "UncodeDev"

Create the Project **UncodeDev**. Then:

1. **Instructions field** — paste the whole content of
   `D:\my-works\video-lab\explainer-studio\docs\claude-project\PROJECT-INSTRUCTIONS.md`
2. **Project knowledge** — upload these files (plus `LESSONS-EP02.md` (TASK-026), `LESSONS-EP03.md` (TASK-031), `LESSONS-EP04.md` (TASK-035), `LESSONS-EP05.md` (TASK-036) and `LESSONS-EP06.md` (TASK-039)):

| # | File | Absolute path |
|---|---|---|
| 1 | PROJECT-CONTEXT.md | `D:\my-works\video-lab\explainer-studio\docs\claude-project\PROJECT-CONTEXT.md` |
| 2 | ENGINE-CAPABILITIES.md | `D:\my-works\video-lab\explainer-studio\docs\claude-project\ENGINE-CAPABILITIES.md` |
| 3 | LESSONS-EP01.md | `D:\my-works\video-lab\explainer-studio\docs\claude-project\LESSONS-EP01.md` |
| 4 | KICKOFF.md | `D:\my-works\video-lab\explainer-studio\docs\claude-project\KICKOFF.md` |
| 5 | CHANNEL.md | `D:\my-works\video-lab\explainer-studio\docs\CHANNEL.md` |
| 6 | WORKFLOW.md | `D:\my-works\video-lab\explainer-studio\docs\WORKFLOW.md` |
| 7 | HANDOVER.md | `D:\my-works\video-lab\explainer-studio\docs\HANDOVER.md` |
| 8 | STORYBOARD-PLAYBOOK.md | `D:\my-works\video-lab\explainer-studio\docs\STORYBOARD-PLAYBOOK.md` |
| 9 | VOICE.md | `D:\my-works\video-lab\explainer-studio\docs\VOICE.md` |

(`UPLOAD-LIST.md` itself is for you, not for the Project.)

## Keeping it current
The Project holds **copies**: they go stale when the repo changes. Re-upload (delete the old file in the Project, upload the new one) after any engine task that changes them.
Likely to change:
- **PROJECT-CONTEXT.md** — after every episode and every engine task (current state, CLI, folder map). Most volatile.
- **ENGINE-CAPABILITIES.md** — whenever a task adds a scene type, kit component, node kind, simulation feature, `episode.yaml` key or lint.
- **LESSONS-EP01.md** — when a new feedback file adds a rule (rename to `LESSONS.md` once EP02 adds its own).
- **STORYBOARD-PLAYBOOK.md** and **HANDOVER.md** — when the CLI, the spec rules or the handover contract change.
- **PROJECT-INSTRUCTIONS.md** — rarely; re-paste into the Instructions field.
- **CHANNEL.md, WORKFLOW.md, VOICE.md, KICKOFF.md** — rarely.
Task files and reports are **not** uploaded: Claude chat reads them from disk (the Project instructions say so).
