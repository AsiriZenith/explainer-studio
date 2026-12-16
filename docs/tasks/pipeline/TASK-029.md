# TASK-029 — Pipeline: fewer steps, faster renders, one review page (before EP03)

Status: todo — run next · Depends on: REPORT-028 · Report: `docs/reports/pipeline/REPORT-029.md`
Numbering: this tooling task lives in `docs/tasks/pipeline/`. **EP03 tasks start at TASK-030** in `episode-3/` (the EP03 thread renumbers its files).

Read first: `CLAUDE.md`, `docs/README.md`, `docs/WORKFLOW.md`, `docs/claude-project/LESSONS-EP01.md`, `docs/claude-project/LESSONS-EP02.md`,
`tools/studio.py`, `tools/studio/render.mjs`, `tools/studio/cache-keys.mjs`, `tools/studio/qa.py`, `tools/studio/export.mjs`,
`docs/reports/episode-1/REPORT-027.md` (render + audio timings, `align --scenes` slip).

## Goal

User decision (2026-12-16): before EP03, make the pipeline faster and with fewer steps, **without lowering video quality** and
while keeping the user able to watch and steer the work. EP02 took 8 tasks (019–026); waiting for renders was the biggest cost
(EP01 v9: video 2107 s, audio master 880 s). Target: an episode in **3 gates**, and a re-render after a small change in minutes, not
half an hour.

Rules for the whole task:
- No change to what the video looks or sounds like. Prove it (Step 7).
- Every new command works on EP01, EP02 and a new episode. Keep old commands working (other scripts and reports use them).
- Measure before/after times on the same machine and put them in the report.

## Step 1 — fix `align --scenes`

REPORT-027: `align --scenes S15` replaced the whole `build/alignment.json` with S15 only. Make `--scenes` **merge** into the existing
file (replace only the named scenes, keep the rest). Add a test.

## Step 2 — `studio make <ep> --until <stage>` (one command)

Chains the existing steps with their caches: `voice → intake → align → build → render → export` and stops after `--until`
(`voice | align | build | draft | final`). `draft` = build `--draft` + render (Step 4 size); `final` = build (needs `storyboard/APPROVED`) +
render + export.
- Skips any step whose inputs did not change (reuse existing caches; say HIT/MISS per step).
- `--scenes S03,S07` passes through where the step supports it.
- Stops at the first failing check with one clear line: which step, which scene, what to fix. Running it again resumes from there.
- Prints a short timing table at the end and writes it to `build/make-log.md` (append, newest first).
- Ends with `studio review` (Step 5) unless `--no-review`.

## Step 3 — faster audio master

Today the audio master is one full-episode Remotion audio render (+ up to 2 retries for VO offset) and, when not draft, 3 more full
Remotion stem renders. Build a **direct ffmpeg mixer** from the same audio timeline (VO files at their frame offsets, SFX, BGM with the
same ducking curve, same gains, same loudnorm two-pass + limiter):
1. Implement it next to the current path (`--audio-engine ffmpeg|remotion`, default `remotion` at first).
2. Compare on EP01 v9 and EP02 v1: integrated LUFS and true peak (±0.2), VO offsets (0 ± 1 frame, existing qa check), BGM-only and
   under-VO levels and margins (±0.5 dB), and a null/difference test of the two masters (report the residual level). Listen to 3 short
   spots per episode (intro, a ducked passage, outro) and say what you heard.
3. If all checks pass, make `ffmpeg` the default; keep `remotion` as the fallback flag. If something does not match, say what and keep
   `remotion` as default.
4. Stems (vo/bgm/sfx) come from the same mixer for free; they no longer need extra renders.

## Step 4 — draft at full size

EP02 had to be rendered twice because the half-size draft could not be judged for sharpness. Change `--draft` to **full size
(1920×1080)** with a cheaper encode (e.g. higher CRF / faster preset), so a draft is judgeable for layout and sharpness. Keep a
`--quick` flag for the old half-size preview if useful. Draft and final chunks still have separate caches.
Also try `--concurrency` values (e.g. 4, 6, 8, or a fraction of CPU cores) on 2 scenes and keep the fastest stable one; report the numbers.

## Step 5 — `studio review <ep>`: one page to check everything

Writes `renders/review/index.html` (static, opens from disk, no server) and opens nothing by itself:
- Header: episode, version, duration, date, which gate this is (preview / draft / final), the mp4 path.
- Per scene: 3–4 key-beat stills (reuse `qa.py` stills), duration, words, **wpm** (flag > 180), lint warnings for that scene,
  story-check result, what changed since the last review (cache MISS reasons in plain words).
- Audio summary from QA (LUFS, TP, margins, VO offsets) with pass/fail.
- A "Fresh-eyes" block: if `renders/review/fresh-eyes.md` exists (written by the Claude Code subagent check from LESSONS-EP02), show it.
- A **"Watch these"** list: timestamps the task/report wants the user to look at (read from `renders/review/watch.md`, one line each:
  `mm:ss — what to check`). Tasks will tell Claude Code to write this file instead of long "For you to verify" lists.
- Also writes `renders/review/NOTES.md` (only if missing): one heading per scene with an empty line under it, so the user can type
  notes by scene. Later tasks read this file as user feedback.

## Step 6 — 3-gate workflow in the docs

Update `docs/WORKFLOW.md` and `docs/README.md` to this shape (write it as the standard for EP03 onward):

| Gate | Task does | User decides |
|---|---|---|
| A — Plan + preview | scaffold, BRIEF, scripts, any new component as a spike, voiced preview of the hardest 2–3 scenes, fresh-eyes check, `studio review` | scripts + preview OK (notes in `NOTES.md`) |
| B — Draft | fixes from A, full voice, storyboard all scenes, `studio make --until draft`, fresh-eyes on the whole draft, `studio review`; guide written in Claude chat meanwhile | writes `storyboard/APPROVED` |
| C — Final | fixes from B, `studio make --until final`, thumbnails, upload package, `publish-guide --keep-pdf`, LESSONS file | uploads |

A gate task may be split only if a spike fails. Reports stay short: Summary, Decisions, Problems, Questions, **Watch these** (point to
the review page), Cleanup. Add `docs/tasks/TEMPLATE-gate-A.md`, `-B.md`, `-C.md` (short skeletons Claude chat fills in).

## Step 7 — prove nothing changed

- Re-render EP02 final with the new defaults (ffmpeg audio, new concurrency) into a temp name. Video chunks should be cache HITs; if they
  are MISS, say why. Compare to `ep02-consistent-hashing-v1.mp4`: same duration and frame count, audio checks as in Step 3, and 5 stills
  pixel-compared (mean difference ≈ 0).
- Time a one-scene change: edit one word in an EP02 storyboard label in a temp copy (or use `--scenes S07` with `--force`), run
  `studio make --until draft --scenes S07`, report the wall time. Restore everything after.
- Run the kit/studio test suites; report counts.

## Step 8 — report

`docs/reports/pipeline/REPORT-029.md`: before/after timing table (video per scene, audio master, full episode, one-scene change),
Step 3 comparison numbers, what became default, new commands with one-line examples, and the first `studio review` page for EP02
(path). Update `docs/claude-project/ENGINE-CAPABILITIES.md` (new commands) and list the project files to re-upload.
Commit locally in `explainer-studio` (no push).
