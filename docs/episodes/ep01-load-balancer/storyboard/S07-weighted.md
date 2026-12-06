# S07 — Algorithm 2: Weighted round robin

- Episode time (scratch): **2:07.4–2:24.1** · duration 16.7s · lead 15f + 38 words × 12f + tail 30f = **501f**
- Scene type: ARCH (algorithm walk-through) · Transition in: hard cut · Big move: Server 3 grows
- Words: 38 · status: draft, scratch timing (words/2.5)

## Narration with beats

> **[B1: sub-label "2 · Weighted round robin"; counters reset to 0; Server 3 grows to 1.25 and gains a "2× capacity" tag]** But what if server three is twice as powerful? **[B2: weight badges "w1 / w1 / w2" land on the servers]** Weighted round robin gives each server a weight. With a weight of two, **[B3: eight requests, 14f apart; smooth WRR order s3, s1, s2, s3, s3, s1, s2, s3]** server three gets two requests for every one the others get. **[B4: counters 2 / 2 / 4 pulse once]** Same rotation, scaled to capacity.

## Beat list

| Beat | Trigger word | Frame (scene) | Episode time | Motion | Shot card · style-key / component | Hold |
|---|---|---|---|---|---|---|
| B1 | But | 15 | 2:07.9 | sub-label "2 · Weighted round robin"; counters reset to 0; Server 3 grows to 1.25 and gains a "2× capacity" tag | NetworkGraph (node scale) | — |
| B2 | Weighted | 123 | 2:11.5 | weight badges "w1 / w1 / w2" land on the servers | NetworkGraph badge | ≥1s |
| B3 | server | 279 | 2:16.7 | eight requests, 14f apart; smooth WRR order s3, s1, s2, s3, s3, s1, s2, s3 | NetworkGraph (weightedRoundRobin) | — |
| B4 | Same | 411 | 2:21.1 | counters 2 / 2 / 4 pulse once | NetworkGraph counter | ≥1s |

## Layout at scene end
Base graph. `s3` is drawn 1.25× with the tag "2× capacity". Weight badges "w1", "w1", "w2" sit on the servers (mono 32px). Counters read 2 / 2 / 4. Sub-label "2 · Weighted round robin".

## On-screen text & colours
Weight badges `blue` outline, `ink` text. Counters as S06.

## NetworkGraph schedule
Nodes: BASE; `s1` weight 1, `s2` weight 1, `s3` weight 2. Algorithm: **weightedRoundRobin, smooth (interleaved) variant**: each pick adds every server's weight to its current score, picks the highest (tie → lowest index) and subtracts the total weight from the winner. Sequence for (1,1,2): s3, s1, s2, s3, repeating.
Requests every 14f from B3:

| req | client | start | decision | → server |
|---|---|---|---|---|
| r1 | c1 | 279 | 297 | s3 |
| r2 | c2 | 293 | 311 | s1 |
| r3 | c3 | 307 | 325 | s2 |
| r4 | c1 | 321 | 339 | s3 |
| r5 | c2 | 335 | 353 | s3 |
| r6 | c3 | 349 | 367 | s1 |
| r7 | c1 | 363 | 381 | s2 |
| r8 | c2 | 377 | 395 | s3 |

Expected final counters: s1 2 · s2 2 · s3 4 (last arrival f413; pulse at B4 ≈ f413).
State events: `s3` scale 1.0 → 1.25 at f15 (B1); badges at f123 (B2).

## SFX
Ticks on the first 3 landings only. B4: the same soft chime as S06 (one sound for "counters settle").

## Transition out
Hard cut to S08.

## Components & props
- `NetworkGraph` — `{ algorithm: 'weightedRoundRobin', weights: { s1: 1, s2: 1, s3: 2 }, requests: table, show: { counters: 'handled', weights: true } }`.
