# WORKFLOW v0.1 — Explainer pipeline on top of video-shotcraft

> v0.1 (2026-12-05): decisions from REPORT-001 feedback applied — dark look, Inter + JetBrains Mono,
> sentence captions, just-in-time kit, NetworkGraph spike, technical-story-engine reuse, scratch VO.

video-shotcraft was built for 30–40s product promos with no narration. Our videos are
5–8 min, narrated, concept-driven. So we keep its **craft** (shot cards, tuned demos,
aesthetic rules, sound design, independent final review) and replace its **process**.

## Key differences from SKILL.md

| video-shotcraft (promo) | Our explainers |
|---|---|
| Duration set by music / energy arc | Duration set by **narration** (≈150 words/min → 6 min ≈ 900 words) |
| Every shot is a 3–7s highlight | A **scene** is 20–60s; it contains several shot **beats** plus long readable holds |
| Real product screenshots | Concept visuals: diagrams, flows, code, comparisons, cards (hand-built, publish-quality) |
| BGM beat-sync drives cuts | Voiceover drives cuts; BGM optional, low, no beat-sync required |
| ≤1 dark segment per film | One **dark base look** for the whole series (abyss-derived), no light segments |
| Each motion move used once per film | Recurring **scene types** are fine and desirable (series identity), but no move repeated back-to-back |

## Vocabulary

- **Episode** — one 5–8 min video (`<episodes dir>/system-design/epNN-slug/`, outside git; see CLAUDE.md).
- **Scene** — one idea / one narration paragraph (20–60s). One storyboard file each.
- **Beat** — one motion event inside a scene (a node appears, a line flies, a label lands).
  Beats come from shot recipes (cards) and are synced to narration words.
- **Scene type** — reusable layout/motion pattern (see table). Implemented once as a
  props-driven component, reused across episodes.

## Scene types

The validated mapping and the **Explainer Kit v0** (18 style keys) live in
`docs/reports/episode-1/REPORT-001.md` (§ Scene-type mapping, § Explainer Kit v0, § Gaps). That report is the
source of truth; the table below is the original hypothesis kept for history. Extra scene types
added by REPORT-001: CALLOUT, SCALE, REVEAL, CAPTION, AMBIENT.

**Kit is built just-in-time:** a kit item is implemented only when an approved storyboard uses it.

### Original hypothesis (superseded by REPORT-001)

| Scene type | Use | Candidate shot cards (to validate) |
|---|---|---|
| Episode intro card | Title, series, chapters | glow-flyline-moves · glow-orb-ambient (done: trials/glow-orb-ambient) |
| Chapter title | Section break | typography/* (e.g. marker-underline-title, blur-slide, paper-title-card) |
| Architecture / flow diagram | Client → LB → servers, data flow | interaction/canvas-materialize-moves (diagram-cascade-build), ui-entrance/draw-svg-trace, ui-entrance/integration-hub-map, glow-flyline-moves · orb-flyline-relay / flyline-arc |
| Step list / algorithm walk-through | Round robin, least-connections steps | ui-entrance/list-reveal, rhythm/beat-step-list-theme-cycle |
| Comparison | L4 vs L7, A vs B | data/before-after-slider-scrub, rhythm/quad-split-parallel-scenes |
| Metrics / numbers | Latency, load % | data/chart-live-moves, data/gauge-readout-moves |
| Code / terminal | Config snippets, commands | camera/terminal-3d, typography/typewriter-moves |
| Emphasis / key takeaway | Definition, interview tip | effects/spotlight-sweep-moves, typography/gradient-word-sweep |
| Recap / outro | Summary + next episode | outro/* |
| Transitions | Between scenes | transition/* (quiet ones; hidden cuts preferred) |

## Phases and gates

| Phase | Who | Output | Gate |
|---|---|---|---|
| 0. Brief | Human | `BRIEF.md` | — |
| 1. Shot-library audit (once per series, refresh as needed) | Claude Code | REPORT-001 + Explainer Kit | Human approves kit (done) |
| 1b. Component spikes for gaps (e.g. NetworkGraph) | Claude Code | `packages/kit/` component + demo render | Human approves |
| 2. Script + storyboard | Claude Code drafts | `script.md`, `storyboard/` | **Human approves** — no Remotion code before this |
| 3. Vertical slice (intro + 2 core scenes) | Claude Code | Remotion project + slice MP4 + stills | **Human judges quality & effort** — go / adjust / stop |
| 4. Full build | Claude Code | Full MP4 (scratch timing) | Human review |
| 5. Voice + sound | Human records / free TTS; Claude Code syncs | Final timing re-fit, SFX | — |
| 6. Independent review | Fresh-context subagent using `vendor/video-shotcraft/references/final-review.md` + `vendor/video-shotcraft/references/aesthetic-rules.md` (adapted to explainers) | Review report with frame numbers | Fix list approved |
| 7. Delivery | Claude Code | Final MP4 (16:9 1080p) + optional 9:16 cut-downs | Human |

Phase gates are hard stops. Never build the full episode before the vertical slice is approved.

## The 3-gate workflow (standard from EP03; TASK-029)

An episode takes **three gates** (three tasks), not eight. Everything between gates is automatic and cached: `studio make` chains
`voice → intake → align → build → render → export` and skips every step whose inputs did not change, so a re-render after a small change
takes minutes. The user watches and steers at the gates through ONE page, `renders/review/index.html` (`studio review`).

| Gate | Task does | User decides |
|---|---|---|
| A — Plan + preview | scaffold, BRIEF, scripts, any new component as a spike, voiced preview of the hardest 2–3 scenes, fresh-eyes check, `studio review` | scripts + preview OK (notes in `NOTES.md`) |
| B — Draft | fixes from A, full voice, storyboard all scenes, `studio make --until draft`, fresh-eyes on the whole draft, `studio review`; guide written in Claude chat meanwhile | writes `storyboard/APPROVED` |
| C — Final | fixes from B, `studio make --until final`, thumbnails, upload package, `publish-guide --keep-pdf`, LESSONS file | uploads |

- A gate task may be split only if a spike fails (say so in the report).
- **Draft = full size** (1920×1080, cheaper encode): judge layout and sharpness on it. `--quick` is the old half-size preview, only for a fast look.
- **Audio master** comes from the direct ffmpeg mixer (`tools/studio/audio-mix.mjs`, seconds), not from a Remotion audio render (`--audio-engine remotion` keeps the old path).
- **Reports stay short:** Summary, Decisions, Problems, Questions, **Watch these** (point to the review page; the task writes `renders/review/watch.md`, one
  line each `mm:ss — what to check`), Cleanup. No long "For you to verify" lists.
- **The user's notes** go in `renders/review/NOTES.md` (one heading per scene, created by `studio review`). The next task reads it as feedback.
- **Fresh-eyes check** (LESSONS-EP02): a subagent that sees only frames explains the topic; its answer goes in `renders/review/fresh-eyes.md` and shows on the page.
- Task skeletons: `docs/tasks/TEMPLATE-gate-A.md`, `-B.md`, `-C.md` (Claude chat fills them in).

The phases table above is the long form; the gates are how it is run now.

## Look, fonts, captions (decided)

- **Look:** dark, abyss-derived. Tokens: background teal-black gradient + grain + vignette;
  ink off-white (not pure white); **teal** = active / request in flight / healthy;
  **blue** = structure; **coral** = failure / overload only. Strokes ≥3px at 1080p.
- **Fonts:** Inter (sans) + JetBrains Mono (code, numbers), bundled locally, `@remotion/fonts`.
- **Captions:** sentence captions, current word slightly brighter; karaoke fill only on key
  lines. ≥54px, ≤2 lines, bottom-safe area. Delivery also exports an SRT.
- **Chapter tint (decided 2026-12-05, option A):** the dark base is the same everywhere; only the
  **background glow / orb hue** changes per chapter, so each section feels distinct while the series
  look stays fixed. Rules:
  - Hues come from one series palette `CHAPTER_HUES` in the kit's theme tokens (cool/neutral range:
    e.g. teal, blue, indigo, violet, cyan, emerald, muted gold). **No coral/red/orange** — those are
    reserved for failure semantics.
  - Only background layers change (orbs, top gradient glow, vignette tint). Node, edge, request,
    text and status colours never change with the chapter.
  - Intro (S02) and recap/outro use the series default hue.
  - Change happens at chapter boundaries only: on a hard cut it simply cuts; inside a continuous
    shot (e.g. mask-wipe inner world) the inner scene already carries its own hue.
  - Text/diagram contrast must pass at every hue (check stills).
- **Energy budget:** ≤1 big move per scene; ≤3 full-frame impacts per episode; no slam/impact cards.
- **Transitions:** hard cut or ≤10f crossfade by default; mask-wipe is the only designed transition.

## Voice

- Voice drives timing. Until final VO exists: **scratch VO** (own rough recording or free local
  TTS, e.g. Piper). No paid TTS before free options are tested.
- Without any VO: captions + `words / 2.5` seconds scratch timing (marked `scratch`).
- Scene timing utilities are copied from technical-story-engine (`scene-timing.ts`,
  `audio-duration.ts`: narration-fit windows, scene boundaries derived from one narration file).

## Timing rules

- Narration words → scene duration: `seconds = words / 2.5` (150 wpm) + beats' holds.
- Until real voiceover exists, every scene carries **on-screen captions** of its narration
  and timing is estimated from word count (marked `scratch` in the storyboard).
- After the voiceover is recorded, re-time scenes to the real audio (Phase 5).
- Key information gets ≥1s still hold after it lands; a scene ends with ≥0.5s rest
  (from SKILL.md core idea 4).

## Engineering rules

- One Remotion project for all episodes: `packages/studio/` (`EPISODE=<id>`, staged by `tools/studio/stage.mjs`), 1920×1080 @ 30fps.
  Code in git, content outside git: episode files live in `<episodes dir>/system-design/epNN-slug/` (lessons: `ai/claude-course/`). A visual an episode needs becomes a
  kit component — never code inside an episode folder.
- Shared, props-driven components live in `packages/kit/` (theme, fonts, fixtures copy,
  NetworkGraph, caption layer, adapted kit items). The studio imports from it.
- **Reuse before build:** check `D:\my-works\video-lab\technical-story-engine` (read-only) for
  timing, audio, node-semantics and visual-system code; copy + extend, keep it portable back.
- Algorithm / system-behaviour visuals are computed from pure functions + a deterministic event
  schedule, never hand-placed.
- Every scene component exports `<NAME>_DEFAULTS` props and a duration helper.
- QA: `npx remotion still` per scene into `<episode>/renders/qa/`; contact sheets with ffmpeg for motion.
- Windows: if Remotion's Chrome download fails, pass `--browser-executable`; use
  `--concurrency` ≤ cores. Demos assume macOS SF Pro — always use our bundled fonts.
