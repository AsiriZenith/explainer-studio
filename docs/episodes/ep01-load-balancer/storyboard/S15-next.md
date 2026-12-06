# S15 — Next episode

- Episode time (scratch): **6:27.2–6:38.1** · duration 10.9s · lead 15f + 21 words × 12f + tail 60f = **327f**
- Scene type: RECAP (outro, INTRO variant) · Transition in: ≤10f crossfade · Big move: —
- Words: 21 · status: draft, scratch timing (words/2.5)

## Narration with beats

> **[B1: GlowOrbIntro variant: episode pill "Next episode", title "Consistent Hashing", no chips]** Remember how IP hash breaks when servers come and go? **[B2: subtitle "Add a server without reshuffling everyone" reveals (built-in blur TextReveal)]** Next time, we fix that with consistent hashing. See you there.

## Beat list

| Beat | Trigger word | Frame (scene) | Episode time | Motion | Shot card · style-key / component | Hold |
|---|---|---|---|---|---|---|
| B1 | Remember | 15 | 6:27.7 | GlowOrbIntro variant: episode pill "Next episode", title "Consistent Hashing", no chips | glow-flyline-moves · glow-orb-ambient (GlowOrbIntro variant) | — |
| B2 | Next | 135 | 6:31.7 | subtitle "Add a server without reshuffling everyone" reveals (built-in blur TextReveal) | GlowOrbIntro subtitle | true still to end; last 15f fade to black |

## Layout at scene end
GlowOrbIntro variant, true still: episode pill "Next episode", title "Consistent Hashing", subtitle "Add a server without reshuffling everyone". There is no chips row and no runtime. Last 15f fade to black.

## On-screen text & colours
As GlowOrbIntro. Captions: sentence mode, positioned below the glass card (check that they don't overlap).

## SFX
The same soft swell as S02 (bookend), then BGM resolves and fades with the picture.

## Transition out
Fade to black (end of episode).

## Components & props
`GlowOrbIntro` — `{ series: 'System Design · Interview Prep', episode: 'Next episode', title: 'Consistent Hashing', subtitle: 'Add a server without reshuffling everyone', topics: [], runtime: '' }`. Needs an optional `topics`/`runtime` hide plus a hold extension: after f145 it stays still for the remaining frames (no drift restart).
