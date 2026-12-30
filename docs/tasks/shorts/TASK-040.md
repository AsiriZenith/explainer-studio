# TASK-040: short `short-02-pizza` ("The pizza problem", EP02) + shorts motion-quality upgrade → draft, then final

Status: todo. Report: `docs/reports/shorts/REPORT-040.md` (final part: `REPORT-040-final.md`)
**By starting this task Asiri approves the script in `docs/tasks/shorts/TASK-040-script.md`** (source of truth for voice, picture and big words).
Model: TASK-038 (`short-01-one-waiter`), its reports, `UPLOAD-GUIDE-short-01.md` and `docs/claude-project/LESSONS-SHORTS.md`.
Read first: `CLAUDE.md`, `docs/README.md`, `docs/WORKFLOW.md`, `LESSONS-SHORTS.md`, `LESSONS-EP02.md` (v4 remake: clock, colors),
`docs/claude-project/ENGINE-CAPABILITIES.md` ("Vertical shorts", HashClock), and the script file.
Run with `.venv\Scripts\python tools/studio.py …`. No other Claude Code session or render may be running in this folder.

## Branch: `shorts` (same rules as TASK-038)
- First check `git branch --show-current`. If it is not `shorts` and `git status` is clean, run `git switch shorts`; if not clean, stop and ask.
- Never merge, rebase or cherry-pick between `shorts` and `master`. Never commit on `master` in this task.
- Commit on `shorts` after each finished step and at each stop; nothing may stay uncommitted at a stop. Add files by name (never `git add -A` / `commit -a`); never commit `tools/night/night_run.py`. Never push.
- Before starting, look at line 3 of `docs/tasks/ai-course/night/NIGHT-LOG.md`. If a course run is going, stop and tell Asiri.
- In every report, first line: "Run `git switch master` before the next episode or course run."

## Goal
Short 02, about 35 s (30–40 s), 1080 × 1920, 30 fps, one file for YouTube Shorts and TikTok, pointing to the EP02 full video.
One idea: **random spots give unfair shares; many small spots (virtual nodes) make it fair.** It gives a small real lesson, then teases the clock.
Asiri (2026-12-30): shorts are how most people find the channel, so **the motion graphics must be clearly more attractive than Short 01**,
while keeping the brand: dark navy/black stage, teal/blue/gold glow, calm-premium, never chaotic.

## Do

### 1. Scaffold + script
- `studio new short-02-pizza` → `<episodes>\shorts\short-02-pizza\`. Narration verbatim from the script table, US spelling, one scene per row,
  one take (`spec/oneTake.ts`). `captions: off` everywhere; only the script's big words are on screen.
- Voice Kokoro `af_heart` 1.0, short sentence pauses (start at 0.3), silent holds (`cue: none`) to stay ≤ 180 wpm (LESSONS-SHORTS).
  Lexicon where needed ("virtual nodes", "UncodeDev"). Music bed as Short 01 (`bgm.start: 16`), low under the voice.

### 2. Kit: a tall `PizzaShare` component (name is a suggestion)
Props-driven, deterministic, `resolveCustomProps`, `timeline()` hook, tests, `expect:` checks; add it to `spec/oneTake.ts` and `TALL_ONLY`.
**One fixed picture for the whole short:** the pizza in the middle (hero object), the three friends / servers around it, big words above it.
- A small pure model decides the shares from the cut positions (nothing placed by hand): 12 equal slices; luck cut = 10 / 1 / 1;
  fix = many thin slices (e.g. 36 = 12 per server, positions deterministic) whose shares are close to fair.
- `expect:` checks: shares `[4,4,4]` at row 2, `[10,1,1]` at row 3, the overloaded server is A (teal) at row 5, shares within ±1 slice-equivalent
  of fair after the fix (row 6), and the final clock has 12 hour ticks.
- Final beat: the pizza **morphs into the EP02 12-hour clock**: reuse the `HashClock` look (ticks, colors, pins) or its drawing helpers,
  do not copy it.
- Text ≥ 64 px for big words, ≥ 44 px for names; safe area from `packages/kit/src/theme/tall.ts`.

### 3. Shorts motion-quality upgrade (reusable for every future short)
Build these as **reusable kit pieces/presets on `shorts`** (e.g. `KineticWords`, beat transitions, a shorts SFX cue set), not one-off hacks
inside PizzaShare. Retrofit Short 01 is **not** part of this task.
1. **Motion from frame 0**; no frame static for more than ~1.5 s (subtle drift, breathing glow, slow parallax of the background).
2. **Kinetic big words:** spring pop-in with slight overshoot, word by word; the key number scaled up (the "10" in "10 vs 1 vs 1" huge);
   soft glow; words leave with a quick fade/slide, never just vanish.
3. **Camera:** slow push-in on each beat; between beats a match-cut, short zoom or whip instead of a hard cut (the short stays one take).
4. **Pizza as a polished hero object:** top-down with a slight 3D tilt, soft drop shadow, crust edge; slices separate with a satisfying spring when cut;
   color tints sweep across slices (not flat swaps).
   - Overload (row 5): coral pulse + small shake + tiny particle burst on A; B and C dim and still breathing.
   - Fix (row 6): re-cut into many thin slices with a stagger wave, colors spread evenly round the pizza, all three servers turn calm green-teal
     with a soft ring glow.
   - Row 7: pizza → 12-hour clock morph, then the "Full video: UncodeDev" pill with the small logo mark (≈ 1.5 s after the voice).
5. **Light sound design** (fixed sound set, under the voice): soft whoosh on transitions, soft pop on word/number reveals, gentle click on cuts.
   Check that the voice stays clear and the mix is not busy.
6. **Loop-friendly ending:** the last ~12 frames flow back into the first frame (pizza + three friends), as Short 01.
7. Coral only for the overload (row 5). No Subscribe pill, no link, no arrow.

### 4. Draft (Gate B)
1. Full-size stills of every scene first, then `make short-02-pizza --until draft`.
2. Safe area drawn over one still per scene (review only).
3. **Fresh-eyes check**, frames only, by an independent subagent that has not seen the script. Questions: what is happening, why is it unfair,
   what fixed it? Then the **phone-size check** (frames at 360 px wide: all words readable) and a **sound-off check** (is the story clear from
   the big words and picture alone?). Write `renders\review\fresh-eyes.md`.
4. Also judge the motion: no static stretch > 1.5 s, every transition smooth, nothing jittery. List what you checked in `renders\review\watch.md`.
5. Fix one round. Kit tests, type check and Python tests pass; Short 01 and EP02 reference stills unchanged.
6. Add the task to `docs/README.md` (shorts section).
7. **Stop. Write REPORT-040.md and wait for Asiri.**

### 5. Final (Gate C, only after Asiri approves the draft: `storyboard\APPROVED` or by message)
1. `make short-02-pizza --until final` → `renders\final\short-02-pizza-v1.mp4` + captions `.srt`. 1080 × 1920, 30 fps, H.264/AAC,
   −14 LUFS, true peak ≤ −1.5 dBTP (report measured values). Save first and last frame in `renders\review\`.
2. `renders\final\youtube\upload.md` (model: `UPLOAD-GUIDE-short-01.md`), from "Upload text" in the script:
   - **YouTube:** title "The Pizza Problem Every Big System Has 🍕", short description, Studio → the Short → **Related video** = EP02
     "The Hashing Trick That Lets Big Systems Scale". Links in a Short's description/comments are not clickable, so none there.
   - **TikTok:** the caption from the script; turn on the AI-generated label (synthetic voice) as the careful choice.
   - Schedule: on one of the channel's days (Tue · Fri · Sun, 8:30 PM Sri Lanka time) unless Asiri says otherwise; ask in the report.
   - Cover/thumbnail: later (vertical pizza, "10 SLICES VS 1"); leave a note.
3. Update `LESSONS-SHORTS.md` with the motion-quality rules that worked, and `ENGINE-CAPABILITIES.md` ("Vertical shorts") with the new pieces.

## Rules
- Delete nothing. Do not touch the episode folders, Short 01 or the course lessons.
- New visuals are kit components (props-driven, tested). No code in the episode folder.
- Commit only on `shorts` (see Branch). Never push. Upload nothing.

## Report
Short: Summary, Decisions, Problems, Questions, **Watch these** (`renders\review\index.html`), Cleanup (sizes; delete nothing).
