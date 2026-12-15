# REPORT-001 — Creative director feedback & decisions
Date: 2026-12-05 · Applies to: docs/reports/REPORT-001.md · Status: **approved with changes**

## Decisions on the report's questions

| # | Question | Decision |
|---|---|---|
| 1 | Explainer Kit v0 (18 keys) | **Approved as a catalog.** Build **just-in-time**: only the kit items the current episode's storyboard actually uses. Do not pre-build all 18. |
| 2 | Base look | **Dark**, abyss-derived (teal = active/request in flight, blue = structure, coral = failure/overload only). No light segments. |
| 3 | Fonts | **Inter + JetBrains Mono**, bundled as local woff2 files, loaded with `@remotion/fonts` `loadFont()`. Override `FONT` only in our copied `Polish.tsx`. |
| 4 | Captions | **Sentence captions** (current word slightly brighter) as the default. Karaoke word-fill only on a few key lines. Final delivery also exports a **YouTube SRT**; burned-in captions may be reduced later. |
| 5 | Series ident | **Skip for now.** Revisit when series name/logo is decided. |
| 6 | Transitions | **Approved.** mask-wipe is the only designed transition; default is hard cut or ≤10f crossfade. |
| 7 | NetworkGraph | **Own task first** → new TASK-003 (spike). Vertical slice moves to TASK-004. |

## Additional decisions

- **Reuse before build.** `D:\my-works\video-lab\technical-story-engine` (our existing Remotion
  explainer engine) already has: narration-driven scene timing (`src/shared/timing/scene-timing.ts`,
  `audio-duration.ts`), music ducking (`src/shared/audio/music-ducking.ts`), an architecture node
  vocabulary (`src/shared/architecture/node-semantics.ts`, `src/dev/components/ArchitectureNode.tsx`)
  and a layout/typography system (`src/shared/styles/visual-system.ts`, `docs/visual-system.md`).
  It has **no** network graph / packet simulation. New kit code should **copy and extend** these
  (read-only source; never edit that repo from here) so the kit stays portable back into it.
- **Where the kit lives:** `productions/_kit/` in this workspace for now. Whether production
  eventually moves into technical-story-engine is an open decision after TASK-004.
- **Voice is the critical path.** The vertical slice (TASK-004) should be judged with a
  **scratch voiceover** (own voice recorded roughly, or free local TTS such as Piper). No paid TTS yet.
- **Energy budget** from REPORT-001 risks is adopted: ≤1 big move per scene, ≤3 full-frame impacts per episode.
- Algorithm visuals must be **computed** (pure functions), never hand-placed, so the animation can't teach something wrong.
