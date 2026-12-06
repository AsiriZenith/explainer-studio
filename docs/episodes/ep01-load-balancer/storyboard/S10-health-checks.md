# S10 — Health checks

- Episode time (scratch): **3:26.3–4:03.9** · duration 37.7s · lead 20f + 90 words × 12f + tail 30f = **1130f**
- Scene type: CHAP + ARCH + CALLOUT · Transition in: hard cut · Big move: Server 2 marked DOWN
- Words: 90 · status: draft, scratch timing (words/2.5)

## Narration with beats

> **[B1: title "Health checks" rises, demotes to label; base graph, round-robin traffic every 40f (from f60)]** Servers fail. Processes crash, disks fill up, deploys go wrong. **[B2: health-check pings start: every 60f the LB sends a small dot to each server; ✓ returns 24f later; mono label "GET /health" on first round only]** So the load balancer keeps checking. Every few seconds, it calls a health endpoint on each server and expects a quick, healthy reply. **[B3: Server 2 crashes (coral pulse, status "?" — LB doesn't know yet)]** Now server two crashes. **[B4: check @440 to s2 times out ✗ (f464), check @500 times out ✗ → s2 marked DOWN at f524: dimmed, edge dashed, removed from rotation]** After a few failed checks in a row, the load balancer marks it unhealthy and takes it out of rotation. **[B5: ink trace closes around the coral ✗ left by r11 (sent at f460, failed at s2 at f496)]** Requests sent before that can still fail, which is why clients often retry. **[B6: traffic visibly alternates s1 / s3 only; counters (handled) keep climbing on s1 and s3]** From now on, traffic only goes to healthy servers. **[B7: s2 recovers (f968); checks @980 and @1040 pass ✓ ✓ → back UP at f1064; r26 goes to s2 (f1078)]** And when server two passes its checks again, it's added back.

## Beat list

| Beat | Trigger word | Frame (scene) | Episode time | Motion | Shot card · style-key / component | Hold |
|---|---|---|---|---|---|---|
| B1 | Servers | 20 | 3:26.9 | title "Health checks" rises, demotes to label; base graph, round-robin traffic every 40f (from f60) | title-demote-to-label · title-demote-to-label + NetworkGraph | — |
| B2 | So | 140 | 3:30.9 | health-check pings start: every 60f the LB sends a small dot to each server; ✓ returns 24f later; mono label "GET /health" on first round only | NetworkGraph (health checks) | — |
| B3 | Now | 416 | 3:40.1 | Server 2 crashes (coral pulse, status "?" — LB doesn't know yet) | NetworkGraph state event | — |
| B4 | After | 464 | 3:41.7 | check @440 to s2 times out ✗ (f464), check @500 times out ✗ → s2 marked DOWN at f524: dimmed, edge dashed, removed from rotation | NetworkGraph (health checks, 2 failures) | ≥1s |
| B5 | Requests | 704 | 3:49.7 | ink trace closes around the coral ✗ left by r11 (sent at f460, failed at s2 at f496) | draw-svg-trace · draw-svg-trace (overlay) | 1.5s |
| B6 | From | 860 | 3:54.9 | traffic visibly alternates s1 / s3 only; counters (handled) keep climbing on s1 and s3 | NetworkGraph | — |
| B7 | And | 968 | 3:58.5 | s2 recovers (f968); checks @980 and @1040 pass ✓ ✓ → back UP at f1064; r26 goes to s2 (f1078) | NetworkGraph (health checks, 2 passes) | ≥1s |

## Layout at scene end
Base graph, label "04 / Health checks". All three servers are healthy again: `s2` just rejoined, with ✓✓ beside it and its handled counter ticking. Earlier coral ✗ marks have faded. Health-check dots keep pulsing every 2s on all three LB→server edges.

## On-screen text & colours
- Health-check ping: small hollow dot (`ink2`) LB→server, 12f out, 12f back. Reply ✓ (`teal`) or timeout ✗ (`coral`). Mono label "GET /health" on the first round only (34px).
- Server states: healthy (normal), "?" (crashed but not detected: node `coral` pulse, LB still sends), DOWN (dim 35%, dashed edge, "DOWN" tag), UP again.
- Counters: handled (mono).

## NetworkGraph schedule
Nodes: BASE. Algorithm: **roundRobin skipping servers the LB has marked down**.
Health checks: from f140 every 60f to every server. Reply arrives 24f later. **Unhealthy threshold 2** consecutive failures, **healthy threshold 2** consecutive passes. All values are illustrative; narration says "every few seconds".
State events: `s2` crashes f416 (B3), recovers f968 (B7).

| check sent | s2 result (at +24) | LB view of s2 |
|---|---|---|
| 140…380 | ok | up |
| 440 | timeout (464) | up (1 fail) |
| 500 | timeout (524) | **down at f524** |
| 560…920 | timeout | down |
| 980 | ok (1004) | down (1 pass) |
| 1040 | ok (1064) | **up at f1064** |

Requests: `start_k = 60 + 40k`, k = 0…25 (last start 1060), client `c(k mod 3 + 1)`. Hops 18f + 18f, service 30f.

| req | start | → server | note |
|---|---|---|---|
| r1–r10 | 60…420 | s1, s2, s3, s1, s2, s3, s1, s2, s3, s1 | normal |
| r11 | 460 | **s2** | arrives 496, s2 crashed but not yet marked down → **fails** (✗ at s2) |
| r12 | 500 | s3 | |
| r13–r25 | 540…1020 | s1, s3, s1, s3, s1, s3, s1, s3, s1, s3, s1, s3, s1 | s2 skipped (down from f524) |
| r26 | 1060 | **s2** | first request after rejoin (decision f1078) |

Test assertions: no decision targets `s2` in [524, 1064). Exactly one failed request (r11).

## SFX
B2: very quiet "blip" on the first check round only. B3: low thud for the crash. B4: two dry "miss" clicks on the timeouts, then a soft down-tone on DOWN. B7: two light ✓ ticks and a gentle up-tone on rejoin.

## Transition out
Hard cut to S11.

## Components & props
- `ChapterLabel` — `{ chapterNo: '04', title: 'Health checks' }`.
- `NetworkGraph` — `{ algorithm: 'roundRobin', healthChecks: { start: 140, every: 60, rtt: 24, unhealthyAfter: 2, healthyAfter: 2, showPathLabel: 'GET /health' }, stateEvents: [{ frame: 416, node: 's2', crash: true }, { frame: 968, node: 's2', recover: true }], requests: generator, show: { counters: 'handled', health: true } }`.
- `TraceCallout` — `{ target: 'failedMark:r11', start: 704 }`. The ✗ mark from r11 must persist until the trace (from f496 to ≥ f750).
