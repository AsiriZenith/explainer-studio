# TASK-038: vertical shorts in the engine + first short `short-01-one-waiter` → draft, then final

Status: draft ready (sections 1 to 4 done), waiting for Asiri. Report: `docs/reports/shorts/REPORT-038.md` (final part: `REPORT-038-final.md`)
**By starting this task Asiri approves the script in `docs/tasks/shorts/TASK-038-script.md`.**
Read first: `CLAUDE.md`, `docs/README.md`, `docs/WORKFLOW.md`, `docs/claude-project/LESSONS-EP05.md` (newest rules), `LESSONS-EP04.md`, `docs/claude-project/ENGINE-CAPABILITIES.md`, and the script file.
Run with `.venv\Scripts\python tools/studio.py …`. No other Claude Code session or render may be running.

## Branch: `shorts`, never merged with `master` (Asiri, 2026-12-26)
- All engine work for shorts lives on the local branch `shorts` (made from `master` at `3e435f3`). Before anything else check that `git branch --show-current` says `shorts`. If it says something else and `git status` is clean, run `git switch shorts`; if it is not clean, stop and ask.
- Never merge, rebase or cherry-pick between `shorts` and `master`, in either direction. Never commit on `master` in this task.
- Commit on `shorts`: first this task and its script, then after each finished step, and once at each stop. Nothing may stay uncommitted at a stop, because the same folder is used for the episodes and the AI course on `master`. Never push; Asiri does that.
- One exception: `tools/night/night_run.py` has an uncommitted edit from the course work (a check that it runs on `master`). Leave it as it is and never commit it here: add files by name, no `git add -A` or `git commit -a`.
- Before starting, look at line 3 of `docs/tasks/ai-course/night/NIGHT-LOG.md`. If a course run is going, stop and tell Asiri.
- Full episodes and course lessons are made on `master`. In the report, remind Asiri to run `git switch master` before the next episode or course run.
- Write the branch rule into `CLAUDE.md` on `shorts`: this branch is for shorts only.

## Goal
One short video, about 35 s (30 to 45 s is fine), 1080 x 1920, 30 fps. The same file goes to YouTube Shorts and TikTok.
One idea only: **a load balancer is the host at the restaurant door.** Viewers decide in the first second, so the crowd moves from frame 1.
The engine part must be reusable: the next short should need only a script, a storyboard and maybe one picture.

## Do

### 1. Engine: a home and a size for shorts
What a code search showed on 2026-12-26 (nothing was rendered, so check it):
- `episode.yaml size` already reaches the composition (`packages/kit/src/spec/build.ts:216` and `:443`). Kit components draw on a fixed 1920 x 1080.
- `tools/studio/export.mjs:71` refuses every size except 1920 x 1080.
- Ids are ruled in three places: `tools/lib/episodes_dir.py`, `tools/lib/episode-place.mjs`, `cmd_new` in `tools/studio.py`.

Do this:
1. New id rule `short-NN-slug` (example `short-01-one-waiter`) → `<episodes>\shorts\short-NN-slug\`. Update the Python and Node rules together, the "wrong place" lists, the help texts and the tests. `epNN-…` and `claude-course-…` ids stay exactly as they are.
2. `studio new short-NN-slug` uses a small template of its own: size 1080 x 1920, `look: crisp`, no intro scene, no outro scene, no chapters, no guide fields.
3. `export` checks the video against the size in `episode.yaml` (1920 x 1080 or 1080 x 1920, nothing else). The outro last-frame check, chapters and end-screen steps are skipped for shorts, with a clear line in the log. Check `review` and `stills` with a tall picture.
4. The stage (background, vignette, grain) must fill 1080 x 1920 without stretching or empty bands. Do not rewrite existing components: a short uses its own tall components.
5. Safe area as shared constants in one file: keep text and important things out of the top 120 px, bottom 320 px, left 60 px and right 120 px. YouTube and TikTok put buttons and text there. Background may go to the edges.

### 2. Kit: one new component, `HostStory` (tall)
Props-driven, deterministic, `resolveCustomProps`, `timeline()` hook, tests, `expect:` checks. Flat line shapes in the crisp style; simple round guests, no faces. The name is a suggestion.
**One fixed picture for the whole video, top to bottom: guests at the top, the host (load balancer) in the middle, waiters (servers) below.** Things keep their places and change their names, as in EP05.
- Look at `DoorCrowd`, `BakeryDoor` and `SwitchCrowd` for shapes to reuse. Change nothing in them.
- A small pure simulation decides who goes where. Nothing is placed by hand.
- Text is large: at least 64 px for key words, 44 px for names. It must be readable on a phone.

### 3. Script, voice, storyboard
- Scaffold `short-01-one-waiter`. Narration verbatim from the script table, US spelling. One scene per row, or fewer scenes if the picture flows better. All cuts are hidden: it must feel like one take.
- Voice: Kokoro `af_heart`, speed 1.0, short sentence pauses (start at 0.3), at most 180 wpm. Soft music bed as in the episodes, a few sounds from the fixed set.
- `captions: off` everywhere (series rule). Only the "Big words" of the script are on screen, so the story still makes sense without sound.
- Scene 1: guests are already moving in the first frame, and "1 waiter, 100 guests" is readable within 0.5 s. No logo, no title card, no fade from black.
- Scene 3: the waiter turns into a server and the guests into requests, in the same places. Coral only here (overload) and for the sick host in scene 7.
- Scene 5: the calmest moment. Three even lines. Give it room.
- Scene 7: the host's light goes off and the lines stop. "Full video: UncodeDev" with the small logo mark stays for about 1.5 s after the voice. No link, no arrow, no Subscribe pill. The end should flow back into the first frame if that is easy, because shorts loop.
- Story checks: before the host, one server gets everything and guests are lost; with the host, all guests are served and the three waiters get equal numbers (at most 1 apart); every guest passes the host; after the host goes dark, nobody new reaches a waiter.

### 4. Draft
1. Look at full-size stills of every scene first. Then `make short-01-one-waiter --until draft`.
2. Draw the safe area over one still per scene (review only, never in the video) and check that nothing important is outside it.
3. Fresh-eyes check, frames only, by an independent subagent that has not seen the script. Two questions: what is happening, and what is a load balancer? Then shrink the frames to 360 px wide and check that all words are readable.
4. Fix one round. Kit tests, type check and Python tests pass. Reference stills of EP05 and one course lesson are unchanged.
5. Add the task to `docs/README.md` (new folder `docs/tasks/shorts/`, `docs/reports/shorts/`).
6. **Stop. Write the report and wait for Asiri.**

### 5. Final (only after Asiri approves the draft)
1. `make short-01-one-waiter --until final` → `renders\final\short-01-one-waiter-v1.mp4` and the captions file. Audio -14 LUFS, true peak target -1.5 dBTP; report the measured values.
2. `renders\final\youtube\upload.md` with two parts, from "Upload text" in the script:
   - **YouTube:** title, description, playlist none. In Studio: Content → the Short → Related video → "Load Balancing Explained: 1 Million Users, 1 Server?" (https://youtu.be/dLLTWGegawI). Links in a Short's description or comments cannot be clicked, so none there.
   - **TikTok:** caption, and "turn on the AI-generated label" as the careful choice, because the voice is synthetic.
3. Write `docs/claude-project/LESSONS-SHORTS.md` and add the shorts part to `ENGINE-CAPABILITIES.md`.

## Rules
- Delete nothing. Do not touch the `ep01` to `ep05` folders or the course lessons.
- New visuals are kit components. No code in the episode folder.
- Commit only on `shorts` (see Branch). Never push. Upload nothing.

## Report
Short: Summary, Decisions, Problems, Questions, **Watch these** (`renders\review\index.html`), Cleanup (sizes; delete nothing).
