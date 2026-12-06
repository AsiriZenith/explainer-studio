# S01 — Hook (cold open)

- Episode time (scratch): **0:00.0–0:18.3** · duration 18.3s · lead 15f + 42 words × 12f + tail 30f = **549f**
- Scene type: ARCH + EMPH · Transition in: — (episode start) · Big move: Load bar → coral, 503s
- Words: 42 · status: draft, scratch timing (words/2.5)

## Narration with beats

> **[B1: three clients start sending requests straight to one server (no LB); load bar 0%]** Your app just went viral. **[B2: request rate ramps up (interval 30f → 10f); server load bar climbs]** Suddenly everyone is using it at once, and every single request lands on one server. **[B3: load bar hits 100% (4/4 busy from f235) and turns coral; first request queues at f247, queue counter "queue 1…4" appears]** The CPU maxes out. Pages slow down. **[B4: first request rejected at f367 — coral ✗ "503" pops at the server; 3 more follow]** Then requests start failing. **[B5: graph dims to 40%; "What breaks first?" stamps word-by-word, accent word "breaks" in coral]** So what breaks first, and how do real systems avoid it?

## Beat list

| Beat | Trigger word | Frame (scene) | Episode time | Motion | Shot card · style-key / component | Hold |
|---|---|---|---|---|---|---|
| B1 | Your | 15 | 0:00.5 | three clients start sending requests straight to one server (no LB); load bar 0% | NetworkGraph (direct mode) · hops = glow-flyline-moves · flyline-arc | — |
| B2 | Suddenly | 75 | 0:02.5 | request rate ramps up (interval 30f → 10f); server load bar climbs | NetworkGraph · load bar = gauge-readout-moves · needle-sweep-selftest grammar | — |
| B3 | The | 255 | 0:08.5 | load bar hits 100% (4/4 busy from f235) and turns coral; first request queues at f247, queue counter "queue 1…4" appears | NetworkGraph (capacity + queue) | ≥1s on 100% |
| B4 | Then | 339 | 0:11.3 | first request rejected at f367 — coral ✗ "503" pops at the server; 3 more follow | NetworkGraph (queue full → 503) | — |
| B5 | So | 387 | 0:12.9 | graph dims to 40%; "What breaks first?" stamps word-by-word, accent word "breaks" in coral | paper-title-card · paper-title-card | ≥1.5s to scene end |

## Layout at scene end
- Graph (direct mode, 4 nodes): `c1` (300,300), `c2` (300,500), `c3` (300,700) → `s1` (1620,500). No LB. Edges `blue` 3px.
- Server node shows a load bar under its label (0–100%, 4 workers) and a mono `queue n/4` readout that appears at the first queued request.
- Coral ✗ "503" badges stack beside `s1` (max 4 visible, oldest fade).
- At B5 the whole graph dims to 40%. "What breaks first?" sits centre at 120px Inter 700 (`ink`) with "breaks" in `coral`. It holds still for the last ≥1.5s.

## On-screen text & colours
- Node labels: "Client" ×3 (36px, `ink2`), "Server" (40px, `ink`). Load bar fill is `teal` <75%, blends to `coral` at 100%.
- Requests are `teal` dots with a short flyline tail. Rejected requests flash `coral` and drop a ✗.
- Captions: sentence mode. **Karaoke** on the last line ("So what breaks first, and how do real systems avoid it?").

## NetworkGraph schedule (deterministic — TASK-003 builds from this)
Nodes: `c1` client "Client" · `c2` client "Client" · `c3` client "Client" · `s1` server "Server" (capacity 4 workers, queue limit 4).
Routing: **direct** (no LB; one hop client→server, 36f). Service time 60f for every request.
Request generator: `start_1 = 15`, `start_{k+1} = start_k + max(10, round(30 · 0.9^(k−1)))`, stop when start > 420 → 31 requests. Client = `c((k−1) mod 3 + 1)`.
Server rule: arrival with free worker → served; else if queue < 4 → queued (FIFO, starts when a worker frees); else → **rejected 503** (✗ at arrival + 6f).

| req | client | start | arrive | outcome | service start → done |
|---|---|---|---|---|---|
| r1 | c1 | 15 | 51 | served | 51 → 111 |
| r2 | c2 | 45 | 81 | served | 81 → 141 |
| r3 | c3 | 72 | 108 | served | 108 → 168 |
| r4 | c1 | 96 | 132 | served | 132 → 192 |
| r5 | c2 | 118 | 154 | served | 154 → 214 |
| r6 | c3 | 138 | 174 | served | 174 → 234 |
| r7 | c1 | 156 | 192 | served | 192 → 252 |
| r8 | c2 | 172 | 208 | served | 208 → 268 |
| r9 | c3 | 186 | 222 | served | 222 → 282 |
| r10 | c1 | 199 | 235 | served (4/4 busy → load 100%) | 235 → 295 |
| r11 | c2 | 211 | 247 | **queued** (first) | 252 → 312 |
| r12 | c3 | 221 | 257 | queued | 268 → 328 |
| r13 | c1 | 231 | 267 | queued | 282 → 342 |
| r14 | c2 | 241 | 277 | queued | 295 → 355 |
| r15 | c3 | 251 | 287 | queued | 312 → 372 |
| r16 | c1 | 261 | 297 | queued | 328 → 388 |
| r17 | c2 | 271 | 307 | queued | 342 → 402 |
| r18 | c3 | 281 | 317 | queued | 355 → 415 |
| r19 | c1 | 291 | 327 | queued | 372 → 432 |
| r20 | c2 | 301 | 337 | queued | 388 → 448 |
| r21 | c3 | 311 | 347 | queued | 402 → 462 |
| r22 | c1 | 321 | 357 | queued (queue 4/4) | 415 → 475 |
| r23 | c2 | 331 | 367 | **503** (first) | — |
| r24 | c3 | 341 | 377 | queued | 432 → 492 |
| r25 | c1 | 351 | 387 | 503 | — |
| r26 | c2 | 361 | 397 | queued | 448 → 508 |
| r27 | c3 | 371 | 407 | queued | 462 → 522 |
| r28 | c1 | 381 | 417 | queued | 475 → 535 |
| r29 | c2 | 391 | 427 | 503 | — |
| r30 | c3 | 401 | 437 | queued | 492 → 552 (scene cuts at 549) |
| r31 | c1 | 411 | 447 | 503 | — |

State checks for tests: load = busy/4 → 100% from f235 onward; first queued f247; first 503 f367; four 503s total (r23, r25, r29, r31).

## SFX
- First 3 landings: soft tick, two alternating samples, −3 dB per hit (S2). Then silent; the flood is visual only.
- B3: low, filtered "strain" hum swells under the load bar (very quiet).
- B4: one muted thud on the first 503 only.
- B5: `swoosh-quick` for the title card (paper-title-card sound note: the same sound for every title card).

## Transition out
Hard cut on the last frame of the title hold → S02 intro (cold-open → title is a classic cut).

## Components & props
- `NetworkGraph` (`_kit`, TASK-003) — `{ nodes, layout, routing: 'direct', server: { capacity: 4, queueLimit: 4 }, requests: generator above, show: { loadBar: true, queue: true, counters: false }, dimFrom: 387 }`.
- `TitleStamp` (adapted paper-title-card, new) — `{ words: ['What','breaks','first?'], accentIndex: 1, accentTone: 'coral', start: 387, hold: 'to end' }`.
- `CaptionLayer` (kit #5) — script words + scratch timings, `karaokeLines: [lastSentence]`.
