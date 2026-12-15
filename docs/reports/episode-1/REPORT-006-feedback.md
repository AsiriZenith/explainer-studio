# REPORT-006 — Creative director feedback & decisions
Date: 2026-12-06 · Status: **approved**

Checked by Claude (chat): episode folder complete (`explainer-episodes\ep01-load-balancer\`: episode.yaml, BRIEF,
audio S04/S08 + source, storyboard S01–S15 + decisions, legacy, renders); staged diff has no tracked audio/video
outside `packages/kit/public/audio/` (15 deletions from tracking, 11 renames into the kit).

| # | Question | Decision |
|---|---|---|
| 1 | Commit | **Commit now as one commit** "TASK-006: engine/content split" (includes the staged docs/feedback/task files). No push. |
| 2 | Delete old copies in D:\video-shotcraft | **Yes — handled in TASK-007 step 0** (diff file lists first, then ask the user, then delete). v2 ear-check is done. |

Small follow-ups for TASK-007: fix the stale `"_generated": "by docs/tools/ep01/scenarios.py"` header when the
alignment replaces `legacy/vo.json` + `vo_timing.py`; update `tools/legacy-ep01/README.md` body wording.
