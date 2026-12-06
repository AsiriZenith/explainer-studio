### FRAG S01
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
Request generator: `start_1 = {{sim:S01.start}}`, `start_{k+1} = start_k + max({{sim:S01.min_i}}, round({{sim:S01.base}} · {{sim:S01.decay}}^(k−1)))`, stop when start > {{sim:S01.end}} → {{sim:S01.n}} requests. Client = `c((k−1) mod 3 + 1)`.
Server rule: arrival with free worker → served; else if queue < 4 → queued (FIFO, starts when a worker frees); else → **rejected 503** (✗ at arrival + 6f).

{{table:S01}}

State checks for tests: load = busy/4 → 100% from f{{sim:S01.full_at}} onward; first queued f{{sim:S01.first_queue}}; first 503 f{{sim:S01.first_fail}}; {{sim:S01.n_fail_word}} 503s total ({{sim:S01.fail_ids}}).

## SFX
- First 3 landings: soft tick, two alternating samples, −3 dB per hit (S2). Then silent; the flood is visual only.
- B3: low, filtered "strain" hum swells under the load bar (very quiet).
- B4: one muted thud on the first 503 only.
- B5: `swoosh-quick` for the title card (paper-title-card sound note: the same sound for every title card).

## Transition out
Hard cut on the last frame of the title hold → S02 intro (cold-open → title is a classic cut).

## Components & props
- `NetworkGraph` (`_kit`, TASK-003) — `{ nodes, layout, routing: 'direct', server: { capacity: 4, queueLimit: 4 }, requests: generator above, show: { loadBar: true, queue: true, counters: false }, dimFrom: {{S01.B5}} }`.
- `TitleStamp` (adapted paper-title-card, new) — `{ words: ['What','breaks','first?'], accentIndex: 1, accentTone: 'coral', start: {{S01.B5}}, hold: 'to end' }`.
- `CaptionLayer` (kit #5) — script words + scratch timings, `karaokeLines: [lastSentence]`.

### FRAG S02
## Layout at scene end
GlowOrbIntro final frame: breathing orbs frozen (true still from f145), glass card centre. It holds the series line, the "Episode 01" pill, the title "Load Balancer", the subtitle, "In this episode" chips and the runtime.

## On-screen text & colours
Already in the abyss look (trial). Props for EP01:
`{ series: 'System Design · Interview Prep', episode: 'Episode 01', title: 'Load Balancer', subtitle: 'One address in front, many servers behind', topics: ['Algorithms', 'Health checks', 'L4 vs L7', 'Interview Qs'], runtime: '{{RUNTIME}}' }`
(runtime is scratch; update after VO). No captions (no narration).

**Fix needed in TASK-004:** the trial uses 24–30px for the series line, the "In this episode" label and the runtime, which is below Q11's 32px for auxiliary text. Bump them to ≥32px. Re-render with the bundled Inter (REPORT-001 suspects the trial rendered with Arial).

## SFX
Soft airy swell as the orbs bloom (0–30f), then silence; no hit on the title. Optional: BGM bed starts here, low, ducked under VO from S03.

Machine cues (TASK-004B; read by `scenarios.py` → `scenarios.json` `sfx`; sound ids: pop · tick · whoosh · pen · swell; anchors `Bn`, `Bn+f`, `Bn~word`, `sim:<fact>`, `start`, `demote`, `landings`):
- sfx: swell @start vol=0.9

## Transition out
≤10f crossfade into S03.

## Components & props
`GlowOrbIntro` (kit #1, existing in `trials/glow-orb-ambient`, to be moved into `_kit`) with the props above. Duration fixed at `GLOW_ORB_INTRO_DURATION = 170`.

### FRAG S03
## Layout at scene end
- Top-left: section label "01 / The problem" (from title-demote).
- Left ~45%: the parked single-server graph (scale 0.8: `c1..c3` at x≈180, `s1` at x≈700, centred y≈500). `s1` is coral, "DOWN", with failed ✗ requests. It must stay **fully visible** (deviation: the demo crops the parked document to ~35%).
- Right: three stacked pills (x≈1000–1780, y≈300 / 470 / 640), each 56px text:
  1. "Limited capacity" (`ink`, `blue` outline)
  2. "Bigger machines hit a ceiling" (`ink`, `blue` outline)
  3. "Single point of failure" (`coral` outline + icon)

## On-screen text & colours
- Parked labels at 40px font × 0.8 = 32px effective (Q11 minimum). The server's "bigger" tag in mono is ≥32px effective.
- The pills' own word-darkening sub-captions from the demo are **off**: the global caption layer carries the narration, so the text is not shown twice.

## NetworkGraph schedule
Nodes: `c1`, `c2`, `c3` (client "Client") · `s1` (server "Server"). Routing: direct, hop 36f, service 30f, capacity 4 (never reached → load ≈ 25%).
Requests: `start_k = {{S03.B1}} + {{sim:S03.step}}k`, k = 0…{{sim:S03.k_last}} (last start {{sim:S03.last_start}}), client `c(k mod 3 + 1)`.
State events: `s1` **scale 1.0 → 1.25** at f{{S03.B3}} (B3, visual only: no capacity change), `s1` **down** at f{{S03.B4}} (B4).
Outcome rule: a request whose arrival (start + 36) is ≥ {{S03.B4}} fails (✗ at the server). Requests r0–r{{sim:S03.served_last}} (starts {{S03.B1}}…{{sim:S03.served_last_start}}) are served. **r{{sim:S03.fail_first}}–r{{sim:S03.k_last}} (starts {{sim:S03.fail_first_start}}…{{sim:S03.last_start}}) fail.** The scene ends with {{sim:S03.n_fail}} ✗ (show max 4 at once).

## SFX
Pill deal: soft card "tap" per pill (same sample, −2 dB each). B4 crash: one low thud + short power-down tone. No landing ticks (the traffic is a background bed here).

## Transition out
Hard cut to S04. S04 opens on the same graph, recovered: the server is no longer coral, so the cut reads as "let's fix it".

## Components & props
- `ChapterLabel` (adapted title-demote-to-label, kit #2) — `{ chapterNo: '01', title: 'The problem', demoteAt: 36 }`. Keep the demo's 0–16 rise, 16–36 stand, 36–62 demote (26f, nothing else moves).
- `PillDeal` (adapted doc-park-left-pill-deal, kit #10) — `{ left: <NetworkGraph …parked/>, pills: [{text:'Limited capacity'},{text:'Bigger machines hit a ceiling'},{text:'Single point of failure', tone:'coral'}], dealAt: [{{S03.B2}}, {{S03.B3}}, {{S03.B5}}], subCaptions: false }`. Pitfalls kept: exactly 3 pills, pill X tied to park width.
- `NetworkGraph` (parked variant: `scale: 0.8`, `labelSize: 40`).

### FRAG S04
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
Entrances: `s1` + `c1..c3` present at f0, `s1` at the S01/S03 position (1620,500) (edges c→s1). At f{{S04.B2}} `s1` glides to (1620,300) (12f, ease-out) while `s2` pops in at f{{S04.B2}} and `s3` at f{{S04.B2+12}} **with no edges**: they stay idle while all clients are still wired to Server 1, which visually asks the narration's question "which server should a client talk to?" (REPORT-003-feedback Q1). `lb` at f{{S04.B4}}. Client edges re-route c→lb, and lb→s1/s2/s3 draw (f{{S04.B4}}–f{{S04.B4+32}}).
Algorithm: roundRobin (not named on screen). Hops 18f + 18f.

{{table:S04}}

No counters in this scene (they arrive with the algorithms).

## Camera (TASK-004B, GraphCamera · tension-camera-moves/pull-back-isolation + PageCam; ≤1 move per sentence, zoom ≤ 1.35)
Machine cues (read by `scenarios.py` → `scenarios.json` `camera`; `focus` = node ids or `all`; `dim` = opacity of everything else; `dur` frames; anchors `Bn`, `Bn+f`, `Bn~word` = first narration word `word` at/after beat Bn):
- cam: at=B4~load focus=lb zoom=1.2 dim=0.55 dur=30 — "That's the load balancer's job." push in on the LB
- cam: at=B6 focus=all dur=26 — "Every request arrives there first…" pull back so all six requests read

## SFX
B2: two soft "materialize" pops (same sample, second −2 dB). B4: slightly fuller pop + edge "zip" for the LB (the scene's big move). B6: ticks on the first 3 landings only. B8: airy whoosh across the mask-wipe window growth (40f).

Machine cues (TASK-004B; ids: pop · tick · whoosh · pen · swell; anchors `Bn`, `Bn+f`, `Bn~word`, `sim:<fact>`, `start`, `demote`, `landings`):
- sfx: whoosh @demote vol=0.45 — chapter demote (the same sound every chapter)
- sfx: pop @B2 vol=0.8 — Server 2
- sfx: pop @B2+12 vol=0.65 — Server 3
- sfx: pop @B4 vol=1.0 — the load balancer
- sfx: tick @landings first=3 vol=0.7 — request lands on a server
- sfx: pen @B7 vol=0.8 — trace ring draws
- sfx: whoosh @B8+20 vol=0.9 — mask-wipe

## Transition out
**mask-wipe** (`shot-transitions · mask-wipe`, the only designed transition in the episode). From B8 + 20 (f{{S04.B8+20}}, so the B7 trace holds after it closes): the `lb` card lifts (12f, neighbours dim 18%), the window grows to full frame (40f), and the card face fades out in the first 28% of travel. The inner world is S05's first frame (in the TASK-004 slice: S08's). The window fills at f{{S04.B8+72}}; cut at the scene end, the next scene starts inside it.

## Components & props
- `ChapterLabel` — `{ chapterNo: '02', title: 'The fix' }`.
- `NetworkGraph` — `{ nodes, layout: BASE_LAYOUT, entrances: {...}, algorithm: 'roundRobin', requests: table, show: { counters: false } }`.
- `MarkerUnderline` (kit #4) — `{ text: 'Scale out, not up', wordIndex: 1, start: {{S04.B3}} }`. Pitfall kept: the stroke starts 4–8f after the text lands and draws in 8–12f.
- `TraceCallout` (draw-svg-trace overlay, kit #15) — `{ target: 'lb', start: {{S04.B7}} }`. Trace radius = node radius. Ring only, no crop marks on graphs (REPORT-003-feedback Q2).
- `MaskWipe` (kit #18) — `{ rect: lbRect, start: {{S04.B8+20}}, face: <lb card>, inner: <Freeze frame={0}><S05 /></Freeze> }`.

### FRAG S05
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
- `StepList` (adapted list-reveal, kit #9) — `{ items: [...4], startAt: {{S05.B2}}, stagger: 10, mode: 'list', drift: 'capped' }`. Pitfalls kept: stagger `2 + (n−1)·10f`, the container drift is capped and settles for long holds.

### FRAG S06
## Layout at scene end
Base graph (BASE_LAYOUT as in S04). Each server shows a mono counter "handled 2" (JetBrains Mono 36px, `ink`). The LB has a small pointer ▸ list (s1/s2/s3) beside it, pointing at s1 again (wrapped). Label "03 / Algorithms · 1 Round robin".

## On-screen text & colours
- Sub-label 40px `teal` "1 · Round robin".
- Counters pulse (`teal` flash) on increment.
- Captions: sentence mode.

## NetworkGraph schedule
Nodes: BASE (c1, c2, c3, lb, s1, s2, s3). Algorithm: **roundRobin** (pointer starts before s1; order s1 → s2 → s3 → wrap). Hops 18f + 18f, service 30f (irrelevant here). Counter = handled, increments at server arrival (start + 36).

{{table:S06}}

Expected final counters: {{sim:S06.counters}} (pulse together at B6, f{{S06.B6}}).

## SFX
Ticks on r1–r3 landings (alternating samples, −3 dB steps). r4–r6 silent. B6: one soft chime under the 2/2/2 pulse.

## Transition out
Hard cut to S07 (same graph; counters reset is the visual cue).

## Components & props
- `ChapterLabel` — `{ chapterNo: '03', title: 'Algorithms', subLabel: '1 · Round robin' }` (label persists, no re-demote).
- `NetworkGraph` — `{ algorithm: 'roundRobin', requests: table, show: { counters: 'handled', rrPointer: true } }`.

### FRAG S07
## Layout at scene end
Base graph. `s3` is drawn 1.25× with the tag "2× capacity". Weight badges "w1", "w1", "w2" sit on the servers (mono 32px). Counters read 2 / 2 / 4. Sub-label "2 · Weighted round robin".

## On-screen text & colours
Weight badges `blue` outline, `ink` text. Counters as S06.

## NetworkGraph schedule
Nodes: BASE; `s1` weight 1, `s2` weight 1, `s3` weight 2. Algorithm: **weightedRoundRobin, smooth (interleaved) variant**: each pick adds every server's weight to its current score, picks the highest (tie → lowest index) and subtracts the total weight from the winner. Sequence for (1,1,2): s3, s1, s2, s3, repeating.
Requests every 14f from B3:

{{table:S07}}

Expected final counters: {{sim:S07.counters}} (last arrival f{{sim:S07.last_arrival}}; pulse at B4 ≈ f{{sim:S07.last_arrival}}).
State events: `s3` scale 1.0 → 1.25 at f{{S07.B1}} (B1); badges at f{{S07.B2}} (B2).

## SFX
Ticks on the first 3 landings only. B4: the same soft chime as S06 (one sound for "counters settle").

## Transition out
Hard cut to S08.

## Components & props
- `NetworkGraph` — `{ algorithm: 'weightedRoundRobin', weights: { s1: 1, s2: 1, s3: 2 }, requests: table, show: { counters: 'handled', weights: true } }`.

### FRAG S08
## Layout at scene end
Base graph, servers equal size again. Counters read "active n" (current connections). `s1` shows a completed progress ring and active 0. `s1` has just received r8. Sub-label "3 · Least connections".

## On-screen text & colours
- The r1 packet carries the tag "report" (mono 32px). Its progress ring on `s1` (`teal`, 4px) fills over {{sim:S08.report_service}}f.
- Short requests show a quick ring ({{sim:S08.short_service}}f).
- "active" counters highlight at B3 (`teal` underline for 1s).

## NetworkGraph schedule
Nodes: BASE. Algorithm: **leastConnections** (fewest active at decision time; tie → lowest index). A connection is active on the LB's books from the decision until the server finishes: `[start + 18, start + 36 + service)`. Responses are not drawn.

{{table:S08}}

Test note: plain round robin on the same input sends {{sim:S08.rr_busy}} to the busy `s1`. Use this as a unit-test contrast (not shown on screen).

## Camera (TASK-004B, GraphCamera; ≤1 move per sentence, zoom ≤ 1.35)
Machine cues (see S04):
- cam: at=B2 focus=s1 zoom=1.3 dim=0.35 dur=26 — "exporting a big report is slow": push in on Server 1 (the slow report)
- cam: at=B3 focus=all dur=26 — "Least connections tracks how many each server is handling…": all three counters must be readable (deviation from the TASK list: an extra pull-back, so the counters stay legible)
- cam: at=B4~so focus=s2,s3 zoom=1.25 dim=0.35 dur=26 — "…so new requests go to two and three": Server 1 dims
- cam: at=sim:report_done-14 focus=all dur=26 — "When it frees up…": back to the whole graph, timed so Server 1 is lit again as its ring completes (report_done is 12f before "When", REPORT-004 Q2)

## SFX
Ticks on r1–r3 landings. r1 landing gets a slightly lower "heavy" variant. B5: soft "release" tone when s1's ring completes (f{{sim:S08.report_done}}).

Machine cues (TASK-004B; ids: pop · tick · whoosh · pen · swell; anchors `Bn`, `Bn+f`, `Bn~word`, `sim:<fact>`, `start`, `demote`, `landings`):
- sfx: tick @landings first=3 vol=0.7 — request lands on a server (r1 lands heavier: same sample, −3 dB steps)
- sfx: pop @sim:report_done vol=0.6 — release tone when s1's ring completes

## Transition out
Hard cut to S09.

## Components & props
- `NetworkGraph` — `{ algorithm: 'leastConnections', requests: table (with serviceFrames), show: { counters: 'active', serviceRings: true, requestTags: true, loadBars: false } }`. Load bars stay off until S01/S03 overload (REPORT-003-feedback Q3).

### FRAG S09
## Layout at scene end
- Base graph with clients relabelled "User A · 203.0.113.10", "User B · 203.0.113.21", "User C · 203.0.113.35" (IPs from the RFC 5737 documentation range; 36px mono for the IP).
- `s3` removed (coral, "OUT", edge gone).
- Cart icons: B's cart on `s2` ✓. A's cart was lost with `s3`. C's cart sits orphaned on `s1` while C now lands on `s2` (coral ✗ "cart empty").
- Hash chip under the LB shows the current rule ("… mod 2 → index → Server").
- Top-right note card "Better: keep sessions in a shared store" (B5).

## On-screen text & colours
- Packets carry the user letter (A/B/C, mono). **No per-user colours**: the palette semantics reserve colour, so identity comes from letters and labels.
- Hash chip (mono 34px), with the small tag "toy hash" (32px `ink2`). Every result is written **"mod → index → Server"**, because the index is 0-based and the server names are 1-based (off-by-one clarity, REPORT-002-feedback fix 1):
  - B2 (A): "203+0+113+10 = 326 · 326 mod 3 = 2 → index 2 → Server 3"
  - B3 (B): "337 mod 3 = 1 → index 1 → Server 2" · (C): "351 mod 3 = 0 → index 0 → Server 1"
  - B4 re-hash, pool [Server 1, Server 2]: (A) "326 mod 2 = 0 → index 0 → Server 1" · (C) "351 mod 2 = 1 → index 1 → Server 2" · (B) "337 mod 2 = 1 → index 1 → Server 2"
- **Karaoke** on "Same IP, same server, every time."

## NetworkGraph schedule
Nodes: BASE with client labels above. Algorithm: **ipHash** with toy hash `h(ip) = sum of the four octets`. Index = `h mod N` over the ordered pool of servers currently in the pool (index 0 = first in the pool).
- A: 326 · B: 337 · C: 351.
- Pool [s1, s2, s3] (N = 3): A → idx 2 = **s3** · B → idx 1 = **s2** · C → idx 0 = **s1**.
- State event f{{S09.B4}} (B4): `s3` leaves the pool. Pool [s1, s2] (N = 2): A → idx 0 = **s1** · B → idx 1 = **s2** · C → idx 1 = **s2**.

{{table:S09}}

## SFX
Tick on rA1 landing plus a soft "click" when the hash chip resolves. B4: one muted thud for s3 leaving, plus two quiet "miss" blips on the ✗ carts.

## Transition out
Hard cut to S10.

## Components & props
- `NetworkGraph` — `{ algorithm: 'ipHash', hash: 'octetSum', clients: { c1: {label:'User A', ip:'203.0.113.10'}, … }, poolEvents: [{ frame: {{S09.B4}}, remove: 's3' }], requests: table, show: { sessions: true, hashChip: true, requestLetters: true } }`.
- `TitleStamp` (paper-title-card takeaway variant, kit #3) — `{ text: 'Better: keep sessions in a shared store', start: {{S09.B5}}, size: 48 }`.

### FRAG S10
## Layout at scene end
Base graph, label "04 / Health checks". All three servers are healthy again: `s2` just rejoined, with ✓✓ beside it and its handled counter ticking. Earlier coral ✗ marks have faded. Health-check dots keep pulsing every 2s on all three LB→server edges.

## On-screen text & colours
- Health-check ping: small hollow dot (`ink2`) LB→server, 12f out, 12f back. Reply ✓ (`teal`) or timeout ✗ (`coral`). Mono label "GET /health" on the first round only (34px).
- Server states: healthy (normal), "?" (crashed but not detected: node `coral` pulse, LB still sends), DOWN (dim 35%, dashed edge, "DOWN" tag), UP again.
- Counters: handled (mono).

## NetworkGraph schedule
Nodes: BASE. Algorithm: **roundRobin skipping servers the LB has marked down**.
Health checks: from f{{S10.B2}} every {{sim:S10.period}}f to every server. Reply arrives {{sim:S10.rtt}}f later. **Unhealthy threshold 2** consecutive failures, **healthy threshold 2** consecutive passes. All values are illustrative; narration says "every few seconds".
State events: `s2` crashes f{{S10.B3}} (B3), recovers f{{S10.B7}} (B7).

{{table:S10.checks}}

Requests: `start_k = {{sim:S10.req0}} + {{sim:S10.req_step}}k`, k = 0…{{sim:S10.k_last}} (last start {{sim:S10.last_start}}), client `c(k mod 3 + 1)`. Hops 18f + 18f, service 30f.

{{table:S10.requests}}

Test assertions: no decision targets `s2` in [{{sim:S10.down_at}}, {{sim:S10.up_at}}). Exactly {{sim:S10.n_fail_word}} failed request ({{sim:S10.fail_ids}}).

## SFX
B2: very quiet "blip" on the first check round only. B3: low thud for the crash. B4: two dry "miss" clicks on the timeouts, then a soft down-tone on DOWN. B7: two light ✓ ticks and a gentle up-tone on rejoin.

## Transition out
Hard cut to S11.

## Components & props
- `ChapterLabel` — `{ chapterNo: '04', title: 'Health checks' }`.
- `NetworkGraph` — `{ algorithm: 'roundRobin', healthChecks: { start: {{S10.B2}}, every: {{sim:S10.period}}, rtt: {{sim:S10.rtt}}, unhealthyAfter: 2, healthyAfter: 2, showPathLabel: 'GET /health' }, stateEvents: [{ frame: {{S10.B3}}, node: 's2', crash: true }, { frame: {{S10.B7}}, node: 's2', recover: true }], requests: generator, show: { counters: 'handled', health: true } }`.
- `TraceCallout` — `{ target: 'failedMark:{{sim:S10.fail1_id}}', start: {{S10.B5}} }`. The ✗ mark from {{sim:S10.fail1_id}} must persist until the trace (from f{{sim:S10.fail1_arrive}} to ≥ f{{S10.B5+46}}).

### FRAG S11
## Layout at scene end
Label "05 / L4 vs L7". Comparison table centred (x 96–1824, y 170–820):

| | **Layer 4 · transport** | **Layer 7 · application** |
|---|---|---|
| Sees | IP address + port | the HTTP request: path, headers, cookies |
| Good at | fast, simple, any TCP/UDP traffic | routing by content: /api → API servers, /images → static files |
| Trade-off | can't route by what's inside | more work per request |

Footer (y≈780, 36px `ink2`): "NGINX · HAProxy · cloud load balancers → both layers".
Marker underlines under "fast" (L4) and "content" (L7).

## On-screen text & colours
- Column headers 48px Inter 650 (`ink`, `blue` rule beneath). Row labels 36px caps (`ink2`). Cells 40px (`ink`). Paths `/api`, `/images` in JetBrains Mono `teal`.
- Captions: sentence mode. "/api" and "/images" appear as written. VO reads them "slash A-P-I", "slash images".

## SFX
Row reveal: none (VO-led). B6: soft marker "scratch" under the underlines (the same sample as S04's marker).

## Transition out
Hard cut to S12.

## Components & props
- `ChapterLabel` — `{ chapterNo: '05', title: 'L4 vs L7' }`.
- `CompareTable` (**gap component, new**) — `{ columns: ['Layer 4 · transport', 'Layer 7 · application'], rows: [{label:'Sees', cells:[…]}, {label:'Good at', cells:[…]}, {label:'Trade-off', cells:[…]}], reveal: [{col:0,row:'head+0',at:{{S11.B2}}},{col:0,row:1,at:{{S11.B3}}},{col:1,row:'head+0',at:{{S11.B4}}},{col:1,row:1,at:{{S11.B5}}},{row:2,at:{{S11.B6}}}], underlines: [{col:0,row:1,word:'fast'},{col:1,row:1,word:'content'}], footer: {text:'…', at:{{S11.B7}}} }`. Uses the list-reveal stagger and blur-slide curve, with marker-underline for the underlines.

### FRAG S12
## Layout at scene end
Label "06 / Redundancy". Graph (7 nodes): `c1` (300,380), `c2` (300,620) → VIP chip → `lb1` (900,380) [DOWN, coral, dim] and `lb2` (900,620) [active, holds the "VIP" chip] → `s1` (1620,300), `s2` (1620,500), `s3` (1620,700). Client edges point to `lb2`. The dotted heartbeat link lb1↔lb2 is grey and broken.

## On-screen text & colours
- VIP chip: mono 34px "VIP" in a `teal` pill. It sits on whichever LB owns it and slides 20f at takeover.
- Heartbeat: small dots `ink2` lb1 → lb2 every 30f; missing beats shown as hollow `coral` rings at {{sim:S12.missed1}} and {{sim:S12.missed2}}.
- Captions: sentence mode.

## NetworkGraph schedule
Nodes: `c1`, `c2` (client "Client") · `lb1` (loadBalancer "LB 1 · active") · `lb2` (loadBalancer "LB 2 · standby", enters f{{S12.B3}}) · `s1`, `s2`, `s3` (server).
Algorithm: roundRobin **per LB** (LB 2 starts its own rotation at s1).
Failover: `lb1` fails f{{S12.B4}}. Heartbeats lb1→lb2 from f{{S12.B3}} every {{sim:S12.hb_every}}f; 2 consecutive missed beats ({{sim:S12.missed1}}, {{sim:S12.missed2}}) → lb2 claims the VIP at **f{{sim:S12.takeover}}** ({{sim:S12.missed2}} + {{sim:S12.claim}}f).
Requests: `start_i = {{sim:S12.req0}} + {{sim:S12.req_step}}i`, i = 0…{{sim:S12.i_last}} (last start {{sim:S12.last_start}}), clients alternate c1, c2. A request reaches the VIP at start + 18.

{{table:S12}}

Test assertions: no request is routed by `lb1` after f{{S12.B4}}; no request is routed by `lb2` before f{{sim:S12.takeover}}; exactly {{sim:S12.n_fail}} failures.

## SFX
B2: none (trace is silent). B3: materialize pop for LB 2; heartbeat is a barely audible soft tick every 30f, first 3 only. B4: low thud. B5: soft "handover" whoosh as the VIP slides.

## Transition out
Hard cut to S13.

## Components & props
- `ChapterLabel` — `{ chapterNo: '06', title: 'Redundancy' }`.
- `NetworkGraph` — `{ nodes, layout: REDUNDANCY_LAYOUT, algorithm: 'roundRobin', lbFailover: { active: 'lb1', standby: 'lb2', heartbeat: { start: {{S12.B3}}, every: {{sim:S12.hb_every}}, missLimit: 2, claimDelay: {{sim:S12.claim}} }, vipChip: true }, entrances: { lb2: {{S12.B3}} }, stateEvents: [{ frame: {{S12.B4}}, node: 'lb1', crash: true }], requests: generator }`.
- `TraceCallout` — `{ target: 'lb1', start: {{S12.B2}} }`.

### FRAG S13
## Layout at scene end
Label "07 / Interview corner". Three cards (520×600, gap 40, centred, y≈200–800), all flipped to answers:

| | Front (question) | Back (answer) |
|---|---|---|
| Q1 | "What's the difference between L4 and L7 load balancing?" | "L4 routes connections by IP + port. L7 reads the request and routes by content (path, cookie)." |
| Q2 | "When would you pick least connections over round robin?" | "When request times vary a lot, or connections stay open (e.g. WebSockets)." |
| Q3 | "How do you stop the load balancer being a single point of failure?" | "Run it redundantly: an active-passive pair with failover, or several LBs behind DNS." |

## On-screen text & colours
- Front: dark card (`bg` + 6% `ink`), "Q1" eyebrow in mono `teal`, question 40px Inter 600 `ink`. Unfocused cards dim to 45%.
- Back: a raised, slightly lighter dark surface with a `teal` top rule; answer 38px Inter 500 `ink`. **Deviation:** the demo's back face is porcelain white, which would be a light segment; the "answer gets lit" idea is kept through the brighter surface.
- "Pause & think" cue during each 90f hold, under the focused card: the words "Pause & think" (32px Inter `ink2`) above small mono countdown dots ●●● (`ink2`, 32px). Not a number.
- Captions: sentence mode; captions are hidden during the think-holds.

## SFX
Each flip: one light "pa" at the flip-settle frame (card-flip sound note). The three flips are far apart, so no triplet. Think-hold: silence (BGM only).

## Transition out
≤10f crossfade into S14.

## Components & props
- `ChapterLabel` — `{ chapterNo: '07', title: 'Interview corner' }`.
- `FlipCards` (adapted card-flip-reveal, kit #17) — `{ cards: [...3], focusAt: [{{S13.B2}}, {{S13.B4}}, {{S13.B6}}], flipAt: [{{S13.B3}}, {{S13.B5}}, {{S13.B7}}] }`. Pitfalls kept: 4f anticipation (−10°) → 16f flip to 194° (bezier 0.55,0,0.3,1) → spring to 180°; front/back are a semantic pair; the back content scales 1.08 → 1 and the label arrives 4f late.

### FRAG S14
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
- `StepList` (list-reveal, checklist variant, kit #9) — `{ items: [...6], itemAt: [{{S14.B2}}, {{S14.B3}}, {{S14.B4}}, {{S14.B5}}, {{S14.B6}}, {{S14.B7}}], mode: 'checklist', drift: 'capped' }`.

### FRAG S15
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
