# S04 — The fix: load balancer, scale out

- Episode time (scratch VO): **0:56.0–1:33.4** · duration 37.4s · lead 20f + VO 34.1s (1022f) + tail 80f = **1122f**
- Scene type: CHAP + ARCH + CALLOUT + TRANS · Transition in: hard cut · Big move: LB materialises (+ mask-wipe out = full-frame impact #1) · **TASK-004 slice scene**
- Words: 71 · status: scratch VO (`vo/ep01-S04.wav`, 34.1s; beats on the VO's speech pauses; word-level alignment is Phase 5)

## Narration with beats

> **[B1: title "The fix" rises, demotes to label; graph returns full width, server healthy again]** The fix is to stop relying on one machine. **[B2: server 1 glides up; servers 2 and 3 pop in below it with no edges: idle until the LB connects them at B4]** Run several identical servers instead. That's horizontal scaling: **[B3: key text "Scale out, not up" lands top-right, marker underline under "out"]** scale out, not up. But which server should a client talk to? **[B4: load balancer node materializes in the middle; client edges re-route into it, LB edges fan out to 3 servers (edges draw out of the LB, 5f stagger)]** That's the load balancer's job. It sits in front of your servers, and clients only ever see **[B5: address chip "one address" pins above the LB]** one address: the load balancer's. **[B6: six requests flow client → LB → servers, round robin (not yet named)]** Every request arrives there first, and gets forwarded to one of the servers behind it. **[B7: ink trace closes around the LB node]** So how does it choose? **[B8: mask-wipe: LB node lifts, grows into a full-screen window whose inner world is S05]**

## Beat list

| Beat | Trigger word | Frame (scene) | Episode time | Motion | Shot card · style-key / component | Hold |
|---|---|---|---|---|---|---|
| B1 | The | 36 | 0:57.2 | title "The fix" rises, demotes to label; graph returns full width, server healthy again | title-demote-to-label · title-demote-to-label | — |
| B2 | Run | 140 | 1:00.7 | server 1 glides up; servers 2 and 3 pop in below it with no edges: idle until the LB connects them at B4 | canvas-materialize-moves · diagram-cascade (node pop inside NetworkGraph; edges arrive with the LB) | ≥1s |
| B3 | scale | 321 | 1:06.7 | key text "Scale out, not up" lands top-right, marker underline under "out" | marker-underline-title · marker-underline-title | stays to B4 |
| B4 | That's | 502 | 1:12.8 | load balancer node materializes in the middle; client edges re-route into it, LB edges fan out to 3 servers (edges draw out of the LB, 5f stagger) | canvas-materialize-moves · diagram-cascade (inside NetworkGraph) | ≥1s |
| B5 | one | 689 | 1:19.0 | address chip "one address" pins above the LB | NetworkGraph label | — |
| B6 | Every | 805 | 1:22.9 | six requests flow client → LB → servers, round robin (not yet named) | NetworkGraph · hops = glow-flyline-moves · orb-flyline-relay | — |
| B7 | So | 993 | 1:29.1 | ink trace closes around the LB node | draw-svg-trace · draw-svg-trace (overlay mode) | 2s |
| B8 | — (after narration) | 1034 | 1:30.5 | mask-wipe: LB node lifts, grows into a full-screen window whose inner world is S05 | shot-transitions · mask-wipe | starts B8+20 (trace holds), window fills at B8+72 → cut to S05 |

## Layout at scene end
- Top-left label "02 / The fix". Top-right "Scale out, not up" (56px, marker underline under "out").
- Base graph: `c1` (300,300), `c2` (300,500), `c3` (300,700) → `lb` (960,500) → `s1` (1620,300), `s2` (1620,500), `s3` (1620,700). Chip "one address" above `lb`.
- A trace ring around `lb` (B7). Then the mask-wipe from the `lb` card fills the frame (B8).

## On-screen text & colours
- LB node: wider card (300×130), label "Load balancer" (34px sentence case: caps at ≥32px do not fit) plus a split-arrows icon. Servers 280×124. Shape and icon carry the meaning, not colour alone.
- Servers: "Server 1/2/3" (40px). Edges `blue`; requests `teal`.
- Captions: sentence mode; **karaoke** on "That's horizontal scaling: scale out, not up."

## NetworkGraph schedule
Nodes: `c1`, `c2`, `c3` (client "Client") · `lb` (loadBalancer "Load balancer") · `s1`, `s2`, `s3` (server "Server 1/2/3").
Entrances: `s1` + `c1..c3` present at f0, `s1` at the S01/S03 position (1620,500) (edges c→s1). At f140 `s1` glides to (1620,300) (12f, ease-out) while `s2` pops in at f140 and `s3` at f152 **with no edges**: they stay idle while all clients are still wired to Server 1, which visually asks the narration's question "which server should a client talk to?" (REPORT-003-feedback Q1). `lb` at f502. Client edges re-route c→lb, and lb→s1/s2/s3 draw (f502–f534).
Algorithm: roundRobin (not named on screen). Hops 18f + 18f.

| req | client | start | LB decision | → server | trigger |
|---|---|---|---|---|---|
| r1 | c1 | 805 | 823 | s1 | "Every" (B6) |
| r2 | c3 | 825 | 843 | s2 | |
| r3 | c2 | 845 | 863 | s3 | |
| r4 | c2 | 865 | 883 | s1 | |
| r5 | c1 | 885 | 903 | s2 | |
| r6 | c3 | 905 | 923 | s3 | |

No counters in this scene (they arrive with the algorithms).

## SFX
B2: two soft "materialize" pops (same sample, second −2 dB). B4: slightly fuller pop + edge "zip" for the LB (the scene's big move). B6: ticks on the first 3 landings only. B8: airy whoosh across the mask-wipe window growth (40f).

## Transition out
**mask-wipe** (`shot-transitions · mask-wipe`, the only designed transition in the episode). From B8 + 20 (f1054, so the B7 trace holds after it closes): the `lb` card lifts (12f, neighbours dim 18%), the window grows to full frame (40f), and the card face fades out in the first 28% of travel. The inner world is S05's first frame (in the TASK-004 slice: S08's). The window fills at f1106; cut at the scene end, the next scene starts inside it.

## Components & props
- `ChapterLabel` — `{ chapterNo: '02', title: 'The fix' }`.
- `NetworkGraph` — `{ nodes, layout: BASE_LAYOUT, entrances: {...}, algorithm: 'roundRobin', requests: table, show: { counters: false } }`.
- `MarkerUnderline` (kit #4) — `{ text: 'Scale out, not up', wordIndex: 1, start: 321 }`. Pitfall kept: the stroke starts 4–8f after the text lands and draws in 8–12f.
- `TraceCallout` (draw-svg-trace overlay, kit #15) — `{ target: 'lb', start: 993 }`. Trace radius = node radius. Ring only, no crop marks on graphs (REPORT-003-feedback Q2).
- `MaskWipe` (kit #18) — `{ rect: lbRect, start: 1054, face: <lb card>, inner: <Freeze frame={0}><S05 /></Freeze> }`.
