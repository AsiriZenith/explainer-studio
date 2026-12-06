# S08 — Algorithm 3: Least connections

- Episode time (scratch VO): **2:24.1–2:52.4** · duration 28.3s · lead 15f + VO 25.8s (773f) + tail 60f = **848f**
- Scene type: ARCH (algorithm walk-through) · Transition in: hard cut · Big move: Slow-request ring on server 1 · **TASK-004 slice scene**
- Words: 67 · status: scratch VO (`vo/ep01-S08.wav`, 25.8s; beats on the VO's speech pauses; word-level alignment is Phase 5)

## Narration with beats

> **[B1: sub-label "3 · Least connections"; servers return to equal size; counters switch to "active" (current connections)]** Round robin assumes every request costs about the same. In real apps, they don't. A search is quick; **[B2: r1 (tagged "report", slow) lands on s1; s1 shows a long progress ring (381f service); active s1 = 1]** exporting a big report is slow. **[B3: r2 → s2, r3 → s3 (short, 60f); the three "active" counters highlight]** Least connections tracks how many requests each server is handling right now, and picks the one with the fewest. **[B4: r4–r7 go to s2 / s3 only; s1 stays at 1 the whole time]** Server one is stuck on that slow report, so new requests go to two and three. **[B5: s1's ring completes at f707 → active 0; r8 goes to s1 (f737)]** When it frees up, it gets traffic again.

## Beat list

| Beat | Trigger word | Frame (scene) | Episode time | Motion | Shot card · style-key / component | Hold |
|---|---|---|---|---|---|---|
| B1 | Round | 24 | 2:24.9 | sub-label "3 · Least connections"; servers return to equal size; counters switch to "active" (current connections) | NetworkGraph | — |
| B2 | exporting | 290 | 2:33.8 | r1 (tagged "report", slow) lands on s1; s1 shows a long progress ring (381f service); active s1 = 1 | NetworkGraph (service time ring) | — |
| B3 | Least | 365 | 2:36.3 | r2 → s2, r3 → s3 (short, 60f); the three "active" counters highlight | NetworkGraph counters | — |
| B4 | Server | 561 | 2:42.8 | r4–r7 go to s2 / s3 only; s1 stays at 1 the whole time | NetworkGraph (leastConnections) | — |
| B5 | When | 719 | 2:48.1 | s1's ring completes at f707 → active 0; r8 goes to s1 (f737) | NetworkGraph | ≥1s |

## Layout at scene end
Base graph, servers equal size again. Counters read "active n" (current connections). `s1` shows a completed progress ring and active 0. `s1` has just received r8. Sub-label "3 · Least connections".

## On-screen text & colours
- The r1 packet carries the tag "report" (mono 32px). Its progress ring on `s1` (`teal`, 4px) fills over 381f.
- Short requests show a quick ring (60f).
- "active" counters highlight at B3 (`teal` underline for 1s).

## NetworkGraph schedule
Nodes: BASE. Algorithm: **leastConnections** (fewest active at decision time; tie → lowest index). A connection is active on the LB's books from the decision until the server finishes: `[start + 18, start + 36 + service)`. Responses are not drawn.

| req | client | start | service | decision | active (s1,s2,s3) at decision | → server | done |
|---|---|---|---|---|---|---|---|
| r1 | c1 | 290 | 381 ("report") | 308 | 0,0,0 | s1 | 707 |
| r2 | c2 | 413 | 60 | 431 | 1,0,0 | s2 | 509 |
| r3 | c3 | 461 | 60 | 479 | 1,1,0 | s3 | 557 |
| r4 | c1 | 561 | 60 | 579 | 1,0,0 | s2 | 657 |
| r5 | c2 | 597 | 60 | 615 | 1,1,0 | s3 | 693 |
| r6 | c3 | 645 | 60 | 663 | 1,0,1 | s2 | 741 |
| r7 | c1 | 681 | 60 | 699 | 1,1,0 | s3 | 777 |
| r8 | c2 | 719 | 60 | 737 | 0,1,1 | s1 | 815 |

Test note: plain round robin on the same input sends r4 and r7 to the busy `s1`. Use this as a unit-test contrast (not shown on screen).

## Camera (TASK-004B, GraphCamera; ≤1 move per sentence, zoom ≤ 1.35)
Machine cues (see S04):
- cam: at=B2 focus=s1 zoom=1.3 dim=0.35 dur=26 — "exporting a big report is slow": push in on Server 1 (the slow report)
- cam: at=B3 focus=all dur=26 — "Least connections tracks how many each server is handling…": all three counters must be readable (deviation from the TASK list: an extra pull-back, so the counters stay legible)
- cam: at=B4~so focus=s2,s3 zoom=1.25 dim=0.35 dur=26 — "…so new requests go to two and three": Server 1 dims
- cam: at=sim:report_done-14 focus=all dur=26 — "When it frees up…": back to the whole graph, timed so Server 1 is lit again as its ring completes (report_done is 12f before "When", REPORT-004 Q2)

## SFX
Ticks on r1–r3 landings. r1 landing gets a slightly lower "heavy" variant. B5: soft "release" tone when s1's ring completes (f707).

Machine cues (TASK-004B; ids: pop · tick · whoosh · pen · swell; anchors `Bn`, `Bn+f`, `Bn~word`, `sim:<fact>`, `start`, `demote`, `landings`):
- sfx: tick @landings first=3 vol=0.7 — request lands on a server (r1 lands heavier: same sample, −3 dB steps)
- sfx: pop @sim:report_done vol=0.6 — release tone when s1's ring completes

## Transition out
Hard cut to S09.

## Components & props
- `NetworkGraph` — `{ algorithm: 'leastConnections', requests: table (with serviceFrames), show: { counters: 'active', serviceRings: true, requestTags: true, loadBars: false } }`. Load bars stay off until S01/S03 overload (REPORT-003-feedback Q3).
