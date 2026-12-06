# S12 — Redundancy: who balances the balancer?

- Episode time (scratch): **4:44.5–5:13.4** · duration 28.9s · lead 20f + 68 words × 12f + tail 30f = **866f**
- Scene type: CHAP + ARCH + CALLOUT · Transition in: hard cut · Big move: LB 1 fails, VIP slides to LB 2
- Words: 68 · status: draft, scratch timing (words/2.5)

## Narration with beats

> **[B1: title "Redundancy" rises, demotes to label; graph: 2 clients → LB 1 (with "VIP" chip) → 3 servers, RR traffic every 36f]** Wait. Isn't the load balancer now a single point of failure? **[B2: ink trace closes around LB 1]** It can be. That's why load balancers usually run in pairs. **[B3: standby LB 2 draws in below LB 1 (edge leads node); heartbeat dots LB1 → LB2 every 30f from f284]** In an active-passive setup, a standby watches the active one with a heartbeat. **[B4: LB 1 fails at f440 (coral, DOWN); heartbeats @464, @494 missing; r12, r13 fail at the VIP (coral ✗)]** If the active one dies, **[B5: at f500 "VIP" chip slides LB1 → LB2; client edges re-route; r14+ flow via LB 2 (its own rotation, starts at s1)]** the standby takes over its virtual IP address, and traffic keeps flowing. At larger scale, teams run several active load balancers and spread users across them with DNS.

## Beat list

| Beat | Trigger word | Frame (scene) | Episode time | Motion | Shot card · style-key / component | Hold |
|---|---|---|---|---|---|---|
| B1 | Wait. | 20 | 4:45.2 | title "Redundancy" rises, demotes to label; graph: 2 clients → LB 1 (with "VIP" chip) → 3 servers, RR traffic every 36f | title-demote-to-label · title-demote-to-label + NetworkGraph | — |
| B2 | It | 152 | 4:49.6 | ink trace closes around LB 1 | draw-svg-trace · draw-svg-trace (overlay) | 1.5s |
| B3 | In | 284 | 4:54.0 | standby LB 2 draws in below LB 1 (edge leads node); heartbeat dots LB1 → LB2 every 30f from f284 | canvas-materialize-moves · diagram-cascade + NetworkGraph (heartbeat) | — |
| B4 | If | 440 | 4:59.2 | LB 1 fails at f440 (coral, DOWN); heartbeats @464, @494 missing; r12, r13 fail at the VIP (coral ✗) | NetworkGraph (LB failover) | — |
| B5 | the | 500 | 5:01.2 | at f500 "VIP" chip slides LB1 → LB2; client edges re-route; r14+ flow via LB 2 (its own rotation, starts at s1) | NetworkGraph (LB failover) | ≥1s |

## Layout at scene end
Label "06 / Redundancy". Graph (7 nodes): `c1` (300,380), `c2` (300,620) → VIP chip → `lb1` (900,380) [DOWN, coral, dim] and `lb2` (900,620) [active, holds the "VIP" chip] → `s1` (1620,300), `s2` (1620,500), `s3` (1620,700). Client edges point to `lb2`. The dotted heartbeat link lb1↔lb2 is grey and broken.

## On-screen text & colours
- VIP chip: mono 34px "VIP" in a `teal` pill. It sits on whichever LB owns it and slides 20f at takeover.
- Heartbeat: small dots `ink2` lb1 → lb2 every 30f; missing beats shown as hollow `coral` rings at 464 and 494.
- Captions: sentence mode.

## NetworkGraph schedule
Nodes: `c1`, `c2` (client "Client") · `lb1` (loadBalancer "LB 1 · active") · `lb2` (loadBalancer "LB 2 · standby", enters f284) · `s1`, `s2`, `s3` (server).
Algorithm: roundRobin **per LB** (LB 2 starts its own rotation at s1).
Failover: `lb1` fails f440. Heartbeats lb1→lb2 from f284 every 30f; 2 consecutive missed beats (464, 494) → lb2 claims the VIP at **f500** (494 + 6f).
Requests: `start_i = 40 + 36i`, i = 0…21 (last start 796), clients alternate c1, c2. A request reaches the VIP at start + 18.

| req | client | start | VIP at | via | → server |
|---|---|---|---|---|---|
| r1–r11 | c1/c2 | 40…400 | 58…418 | lb1 | s1, s2, s3, s1, s2, s3, s1, s2, s3, s1, s2 |
| r12 | c2 | 436 | 454 | — | **fails** (no LB owns the VIP) |
| r13 | c1 | 472 | 490 | — | **fails** |
| r14–r22 | c2/c1 | 508…796 | 526…814 | lb2 | s1, s2, s3, s1, s2, s3, s1, s2, s3 |

Test assertions: no request is routed by `lb1` after f440; no request is routed by `lb2` before f500; exactly 2 failures.

## SFX
B2: none (trace is silent). B3: materialize pop for LB 2; heartbeat is a barely audible soft tick every 30f, first 3 only. B4: low thud. B5: soft "handover" whoosh as the VIP slides.

## Transition out
Hard cut to S13.

## Components & props
- `ChapterLabel` — `{ chapterNo: '06', title: 'Redundancy' }`.
- `NetworkGraph` — `{ nodes, layout: REDUNDANCY_LAYOUT, algorithm: 'roundRobin', lbFailover: { active: 'lb1', standby: 'lb2', heartbeat: { start: 284, every: 30, missLimit: 2, claimDelay: 6 }, vipChip: true }, entrances: { lb2: 284 }, stateEvents: [{ frame: 440, node: 'lb1', crash: true }], requests: generator }`.
- `TraceCallout` — `{ target: 'lb1', start: 152 }`.
