# S05 — Algorithms overview

- Episode time (scratch): **1:33.4–1:43.5** · duration 10.1s · lead 20f + 21 words × 12f + tail 30f = **302f**
- Scene type: CHAP + STEP · Transition in: mask-wipe (from S04) · Big move: — (list reveal only)
- Words: 21 · status: draft, scratch timing (words/2.5)

## Narration with beats

> **[B1: (inside the mask-wipe window) title "Algorithms" rises, demotes to label]** That choice is the load-balancing algorithm. **[B2: list of four reveals, 10f stagger; each item = number + name + one-line gist]** We'll look at four classics: round robin, weighted round robin, least connections, and IP hash.

## Beat list

| Beat | Trigger word | Frame (scene) | Episode time | Motion | Shot card · style-key / component | Hold |
|---|---|---|---|---|---|---|
| B1 | That | 20 | 1:34.1 | (inside the mask-wipe window) title "Algorithms" rises, demotes to label | title-demote-to-label · title-demote-to-label | — |
| B2 | We'll | 92 | 1:36.5 | list of four reveals, 10f stagger; each item = number + name + one-line gist | list-reveal · list-reveal | ≥1s after last item |

## Layout at scene end
- Top-left label "03 / Algorithms".
- Centre-left list of four (x 240–1500, y 260–760), 10f stagger:
  1. **Round robin** — take turns
  2. **Weighted round robin** — turns, scaled to capacity
  3. **Least connections** — pick the least busy
  4. **IP hash** — same client, same server
- Names 56px Inter 600 (`ink`); gist 36px (`ink2`); numbers in JetBrains Mono `teal`.

## On-screen text & colours
As above. Captions: sentence mode.

## SFX
None on the list (VO carries it). Title demote: the same soft whoosh used for every chapter demotion (one sound for one move).

## Transition out
Hard cut to S06. S06 reuses the same label and adds the sub-label, so the cut reads as "zoom into item 1".

## Components & props
- `ChapterLabel` — `{ chapterNo: '03', title: 'Algorithms' }`.
- `StepList` (adapted list-reveal, kit #9) — `{ items: [...4], startAt: 92, stagger: 10, mode: 'list', drift: 'capped' }`. Pitfalls kept: stagger `2 + (n−1)·10f`, the container drift is capped and settles for long holds.
