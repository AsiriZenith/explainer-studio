# TASK-NNN — EPnn <title>: Gate A (plan + preview)

Status: todo · Depends on: <previous report> · Report: `docs/reports/episode-N/REPORT-NNN.md`
Read first: `CLAUDE.md`, `docs/README.md`, `docs/WORKFLOW.md` (3-gate workflow), `docs/claude-project/LESSONS-EP01.md`, `LESSONS-EP02.md`, `LESSONS-EP05.md` (no PDF mention at the start, every video complete on its own), the newest `docs/reports/**/REPORT-*-feedback.md`.

## Goal
<one paragraph: the episode topic, what the user decides at the end of this gate>

## Do
1. `python tools/studio.py new epNN-slug`; fill `BRIEF.md` and `episode.yaml` from the brief below.
2. Write `script/S01…` (all scenes). Pace target 150 wpm; no scene > 180 wpm at the chosen voice speed. Every scene spec sets `captions: off` (no burned-in captions from EP03).
3. Any new visual = a kit component, built first as a **spike** (props-driven, tested, one scene using it). If a spike fails, say so and stop: this gate may then be split.
4. Voice only the hardest 2–3 scenes: `python tools/studio.py make epNN-slug --until draft --scenes Sxx,Syy,Szz` (voice → align → build → full-size draft → review).
5. Fresh-eyes check (LESSONS-EP02): a subagent gets only frames of the preview and explains the topic in 5 sentences. Save its answer to `renders/review/fresh-eyes.md`.
6. Write `renders/review/watch.md`: one line per thing the user must look at, `mm:ss — what to check`.
7. `python tools/studio.py review epNN-slug` (the last step of `make` already does it).

## Brief
<topic, audience, outline, the hardest scenes, reference links>

## Gate (the user decides)
Scripts and preview OK → notes go in `renders/review/NOTES.md` (by scene). Stop here; do not start Gate B.

## Report
Short: Summary, Decisions, Problems, Questions, **Watch these** (point to `renders/review/index.html`), Cleanup.
