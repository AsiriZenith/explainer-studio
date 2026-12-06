# S06 — Algorithm 1: Round robin

- Episode time (scratch): **1:43.5–2:07.4** · duration 23.9s · lead 15f + 56 words × 12f + tail 30f = **717f**
- Scene type: ARCH (algorithm walk-through) · Transition in: hard cut · Big move: — (counters only)
- Words: 56 · status: draft, scratch timing (words/2.5)

## Narration with beats

> **[B1: label gains sub-label "1 · Round robin"; base graph (3 clients, LB, 3 servers) with "handled" counters at 0; LB shows a pointer ▸ next to Server 1]** Round robin is the simplest. The load balancer just goes down its list of servers. **[B2: r1 → s1; counter s1 = 1; pointer moves to s2]** Request one goes to server one, **[B3: r2 → s2]** two goes to server two, **[B4: r3 → s3]** three to server three, **[B5: r4, r5, r6 → s1, s2, s3 (24f apart); pointer wraps to top]** then it starts over at the top. **[B6: counters 2 / 2 / 2 pulse once together]** Everyone gets an equal share. It works well when your servers are identical and requests cost about the same.

## Beat list

| Beat | Trigger word | Frame (scene) | Episode time | Motion | Shot card · style-key / component | Hold |
|---|---|---|---|---|---|---|
| B1 | Round | 15 | 1:44.0 | label gains sub-label "1 · Round robin"; base graph (3 clients, LB, 3 servers) with "handled" counters at 0; LB shows a pointer ▸ next to Server 1 | title-demote-to-label (sub-label) + NetworkGraph | — |
| B2 | Request | 195 | 1:50.0 | r1 → s1; counter s1 = 1; pointer moves to s2 | NetworkGraph · orb-flyline-relay landing = node pulse | — |
| B3 | two | 267 | 1:52.4 | r2 → s2 | NetworkGraph | — |
| B4 | three | 327 | 1:54.4 | r3 → s3 | NetworkGraph | — |
| B5 | then | 375 | 1:56.0 | r4, r5, r6 → s1, s2, s3 (24f apart); pointer wraps to top | NetworkGraph | — |
| B6 | Everyone | 459 | 1:58.8 | counters 2 / 2 / 2 pulse once together | NetworkGraph counter | ≥1s |

## Layout at scene end
Base graph (BASE_LAYOUT as in S04). Each server shows a mono counter "handled 2" (JetBrains Mono 36px, `ink`). The LB has a small pointer ▸ list (s1/s2/s3) beside it, pointing at s1 again (wrapped). Label "03 / Algorithms · 1 Round robin".

## On-screen text & colours
- Sub-label 40px `teal` "1 · Round robin".
- Counters pulse (`teal` flash) on increment.
- Captions: sentence mode.

## NetworkGraph schedule
Nodes: BASE (c1, c2, c3, lb, s1, s2, s3). Algorithm: **roundRobin** (pointer starts before s1; order s1 → s2 → s3 → wrap). Hops 18f + 18f, service 30f (irrelevant here). Counter = handled, increments at server arrival (start + 36).

| req | client | start | decision | → server | arrival / counter++ | trigger word |
|---|---|---|---|---|---|---|
| r1 | c1 | 195 | 213 | s1 | 231 | "Request" (B2) |
| r2 | c2 | 267 | 285 | s2 | 303 | "two" (B3) |
| r3 | c3 | 327 | 345 | s3 | 363 | "three" (B4) |
| r4 | c1 | 375 | 393 | s1 | 411 | "then" (B5) |
| r5 | c2 | 399 | 417 | s2 | 435 | |
| r6 | c3 | 423 | 441 | s3 | 459 | |

Expected final counters: s1 2 · s2 2 · s3 2 (pulse together at B6, f459).

## SFX
Ticks on r1–r3 landings (alternating samples, −3 dB steps). r4–r6 silent. B6: one soft chime under the 2/2/2 pulse.

## Transition out
Hard cut to S07 (same graph; counters reset is the visual cue).

## Components & props
- `ChapterLabel` — `{ chapterNo: '03', title: 'Algorithms', subLabel: '1 · Round robin' }` (label persists, no re-demote).
- `NetworkGraph` — `{ algorithm: 'roundRobin', requests: table, show: { counters: 'handled', rrPointer: true } }`.
