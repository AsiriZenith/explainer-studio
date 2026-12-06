# S14 — Recap

- Episode time (scratch): **6:04.9–6:27.2** · duration 22.3s · lead 50f + 49 words × 12f + tail 30f = **668f**
- Scene type: RECAP · Transition in: ≤10f crossfade · Big move: —
- Words: 49 · status: draft, scratch timing (words/2.5)

## Narration with beats

> **[B1: title "Recap" rises, demotes to label (narration starts during the stand)]** Quick recap. **[B2: checklist item 1 reveals + tick]** One server is a bottleneck and a single point of failure. **[B3: item 2 + tick]** A load balancer spreads requests across many servers. **[B4: item 3 + tick]** Algorithms decide where each request goes. **[B5: item 4 + tick]** Health checks route around dead servers. **[B6: item 5 + tick]** Layer 4 is fast; layer 7 is smart. **[B7: item 6 + tick; full list holds]** And the load balancer needs a backup too.

## Beat list

| Beat | Trigger word | Frame (scene) | Episode time | Motion | Shot card · style-key / component | Hold |
|---|---|---|---|---|---|---|
| B1 | Quick | 50 | 6:06.6 | title "Recap" rises, demotes to label (narration starts during the stand) | title-demote-to-label · title-demote-to-label | — |
| B2 | One | 74 | 6:07.4 | checklist item 1 reveals + tick | list-reveal · list-reveal (checklist variant, narration-driven) | — |
| B3 | A | 206 | 6:11.8 | item 2 + tick | list-reveal | — |
| B4 | Algorithms | 302 | 6:15.0 | item 3 + tick | list-reveal | — |
| B5 | Health | 374 | 6:17.4 | item 4 + tick | list-reveal | — |
| B6 | Layer | 446 | 6:19.8 | item 5 + tick | list-reveal | — |
| B7 | And | 542 | 6:23.0 | item 6 + tick; full list holds | list-reveal | ≥1s to scene end |

## Layout at scene end
Label "Recap" (no chapter number). Checklist, centre-left (x 240–1600, y 200–800), six items at 48px with `teal` ticks:
1. One server = bottleneck + single point of failure
2. A load balancer spreads requests across servers
3. Algorithms: round robin · weighted · least connections · IP hash
4. Health checks route around dead servers
5. L4 is fast · L7 is smart
6. The load balancer needs a backup too

## On-screen text & colours
Items appear on their narration beat (not on a fixed stagger). The tick draws 6f after the item lands. Captions: sentence mode.

## SFX
Soft tick per checkmark (two alternating samples, −1 dB steps, 6 items with ≥3s gaps: no machine-gun effect).

## Transition out
≤10f crossfade into S15.

## Components & props
- `ChapterLabel` — `{ title: 'Recap' }`.
- `StepList` (list-reveal, checklist variant, kit #9) — `{ items: [...6], itemAt: [74, 206, 302, 374, 446, 542], mode: 'checklist', drift: 'capped' }`.
