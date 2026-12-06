# S02 — Episode intro card

- Episode time (scratch): **0:18.3–0:24.0** · duration 5.7s · fixed **170f** (GlowOrbIntro)
- Scene type: INTRO · Transition in: hard cut · Big move: Orb bloom (built-in) · **TASK-004 slice scene**
- Words: 0 · status: draft, scratch timing (words/2.5)

## Narration with beats

> **[B1: GlowOrbIntro plays: orbs bloom, glass card, title "Load Balancer", chips; true still from f145]**

## Beat list

| Beat | Trigger word | Frame (scene) | Episode time | Motion | Shot card · style-key / component | Hold |
|---|---|---|---|---|---|---|
| B1 | — (after narration) | 0 | 0:18.3 | GlowOrbIntro plays: orbs bloom, glass card, title "Load Balancer", chips; true still from f145 | glow-flyline-moves · glow-orb-ambient (GlowOrbIntro, trials/) | 25f true hold (built in) |

## Layout at scene end
GlowOrbIntro final frame: breathing orbs frozen (true still from f145), glass card centre. It holds the series line, the "Episode 01" pill, the title "Load Balancer", the subtitle, "In this episode" chips and the runtime.

## On-screen text & colours
Already in the abyss look (trial). Props for EP01:
`{ series: 'System Design · Interview Prep', episode: 'Episode 01', title: 'Load Balancer', subtitle: 'One address in front, many servers behind', topics: ['Algorithms', 'Health checks', 'L4 vs L7', 'Interview Qs'], runtime: '6:38' }`
(runtime is scratch; update after VO). No captions (no narration).

**Fix needed in TASK-004:** the trial uses 24–30px for the series line, the "In this episode" label and the runtime, which is below Q11's 32px for auxiliary text. Bump them to ≥32px. Re-render with the bundled Inter (REPORT-001 suspects the trial rendered with Arial).

## SFX
Soft airy swell as the orbs bloom (0–30f), then silence; no hit on the title. Optional: BGM bed starts here, low, ducked under VO from S03.

Machine cues (TASK-004B; read by `scenarios.py` → `scenarios.json` `sfx`; sound ids: pop · tick · whoosh · pen · swell; anchors `Bn`, `Bn+f`, `Bn~word`, `sim:<fact>`, `start`, `demote`, `landings`):
- sfx: swell @start vol=0.9

## Transition out
≤10f crossfade into S03.

## Components & props
`GlowOrbIntro` (kit #1, existing in `trials/glow-orb-ambient`, to be moved into `_kit`) with the props above. Duration fixed at `GLOW_ORB_INTRO_DURATION = 170`.
