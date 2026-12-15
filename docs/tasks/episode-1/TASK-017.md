# TASK-017 — Engine hardening after EP01 + docs restructure

Status: todo — run next · Depends on: REPORT-016 (approved: v6 watched and accepted)
Report: `docs/reports/episode-1/REPORT-017.md`

Read first: `CLAUDE.md`, `docs/README.md`, `docs/WORKFLOW.md`,
`docs/reports/episode-1/REPORT-015-feedback.md` (newest feedback wins).

## Goal

Make the engine cheaper and safer before we produce more episodes. This task does **not** cover EP02:
no new episode, no script, no `studio new`.

EP01 v6 is the approved upload candidate. Do not overwrite or delete it. Steps 3–4 may produce a **v7**,
and it is only a candidate: the user compares v6 and v7 and decides.

---

## Step 1 — finish the docs restructure (already moved by Claude chat)

New layout:

```
docs/
  tasks/
    episode-1/   TASK-001 … TASK-017, archive/ (TASK-004A, TASK-012A)
    episode-2/   (empty, .gitkeep)
  reports/
    README.md    (report template, stays at this level)
    episode-1/   REPORT-001 … REPORT-016 (+ -feedback files)
    episode-2/   (empty, .gitkeep)
```

Rules (add them to `docs/README.md` → "Naming conventions"):
- **Task numbers stay global and sequential** across episodes. EP02's first task will be TASK-018, not TASK-001.
- A task and its report go in the `episode-N/` folder of the episode that was in production when the task ran.
  This applies to engine-only tasks too.
- A report sits in the same `episode-N/` folder as its task.

Do:
1. Fix references in the **living docs** only:
   - `CLAUDE.md`, `AGENTS.md`;
   - `docs/README.md` (status table plus the "Decisions that override older docs" list);
   - `docs/reports/README.md` (template line `Task: docs/tasks/...`);
   - `docs/HANDOVER.md`, `docs/STORYBOARD-PLAYBOOK.md`, `docs/WORKFLOW.md`, `docs/VOICE.md`;
   - any script that reads these paths.
   - The feedback-file rule in `CLAUDE.md` must become a recursive glob: `docs/reports/**/REPORT-*-feedback.md`
     (newest wins).
2. Do **not** rewrite the contents of old tasks or reports. They are historical records, and old paths inside them are fine.
3. Commit with `git add -A`, so git records the moves as renames (`TASK-017: docs restructure`).
   Check `git log --follow` on one moved file.

## Step 2 — render cache granularity (most important)

Problem (REPORT-016 §6): the cache key hashes the whole kit. Any kit change re-renders every scene plus audio,
which takes ~38 min for 6 min of video and will take hours for longer episodes.

Target: **a scene re-renders only if something it actually uses changed.**
- A scene's key = hash of:
  - its resolved spec (after the anchors resolve);
  - the components and modules it actually imports. Use the bundler or a TS import graph from
    `SceneRenderer`'s component registry, not "the whole kit".
  - the assets it uses (fonts, brand PNGs, SFX);
  - its audio slice;
  - the theme tokens it reads;
  - a manual `ENGINE_CACHE_VERSION` constant, as an escape hatch.
- The audio pass is cached separately: VO + BGM + SFX timeline hash. A visual-only change must **not** re-run the
  audio pass or the master.
- Add `studio render --explain-cache`, which prints per scene: HIT or MISS, plus which input changed.
- Keep correctness first. If dependency detection is unsure about a module, it must count as a dependency.
  A false MISS is acceptable; a false HIT is a bug.

**Acceptance test (use Step 3 as the change):**
- After the intro fix, only S02 (and S15, if the outro changes) may MISS.
- The audio pass must HIT.
- Report the wall-clock time against the 38 min baseline.

## Step 3 — intro and outro orb palette fix

Found in the v6 review (frames at 0:18.6 and the outro):
1. At ~0:18.1–0:18.8 the card is **empty** before the ring starts. The ring sweep must start with the card
   entrance, so there is no dead beat.
2. A **coral/orange orb** is visible in the intro background and the outro background. That breaks the rule
   "no coral/red/orange" from WORKFLOW and clashes with the brand violet. Set the orb palette in
   `GlowOrbIntro` and `Outro` to the brand/teal family (teal, brand violet `#563BFE`, deep blue). Put it in theme
   tokens, not hard-coded.

Render a v7 using the new cache (Step 2 acceptance test). Audio must be byte-identical to v6, or at least
pass the same QA numbers. Export as `ep01-load-balancer-v7.mp4`; **keep v6**.

## Step 4 — label collision avoidance (NetworkGraph)

Seen in EP01: tags and report labels brush against nodes (S08 report tag on the LB, S09 tags). This is an engine
problem and will come back in every episode.
- Give every label, tag and pill a bounding box. Each frame (or at every layout change), test it against node
  boxes and other labels.
- Resolve with deterministic nudging. Try candidate offsets in order (above → right → below → left), and keep
  a minimum gap of ~12 px.
- Add a build check: if no position is free, the build **warns** and names the scene, label and time.
  It must not fail the build.
- Use EP01 S08 and S09 as the test cases. Include their fixed versions in v7 (the cache should re-render only
  those scenes).

## Step 5 — empty-stage lint

Seen in EP01 S11: ~3 s where the voice talks but the stage is empty. Add a build-time lint:
- Warn when, during narration, nothing new appears or moves on screen for more than **3.0 s**. The threshold is
  configurable in `episode.yaml`, default 3.0.
- Output: scene, time range, and the words spoken in that range (from `alignment.json`), so the fix is obvious.
- This is a warning only. Run it on EP01 and list the findings in the report. **Do not fix them in EP01.**

## Step 6 — backup push (ask first)

The engine repo has commits only on the local machine.
- At the end of the task, **ask the user in chat** before running `git push` to the private GitHub repo.
- Without a yes, do not push. Write "push pending your OK" in the report.
- Confirm that `.gitignore` keeps episode content, renders and `.cache/` out of the repo.

## Step 7 — cleanup

Delete:
- `D:\my-works\video-lab\explainer-studio\.cache\review-016\` (review frames from Claude chat);
- stale `.cache` previews and logs;
- old render-cache entries that the new keying makes unreachable.

Keep v5? **No**: delete `ep01-load-balancer-v5.mp4` and its manifest and captions, because v6 is accepted.
Keep v6 and v7. List every deletion with its size.

---

## REPORT-017 must include

1. Docs restructure: files whose references changed, plus the `git log --follow` check.
2. Cache: design in 5–8 lines; the `--explain-cache` output for the v7 run (HIT/MISS per scene); time vs the
   38 min baseline.
3. Before/after stills: intro at 0:18.5 and 0:19.5, outro at around 6:05, S08 and S09 at the collision moments.
4. Empty-stage lint findings for EP01 (a list only).
5. QA numbers for v7, compared with v6.
6. **For you to verify** — absolute Windows paths:
   - v7 mp4;
   - the stills folder;
   - `docs\tasks\episode-1\` and `docs\reports\episode-1\`.
7. **Cleanup** section.
8. Push status.
9. Questions.
