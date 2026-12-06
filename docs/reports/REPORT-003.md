# REPORT-003 — NetworkGraph spike + shared kit foundation
Task: docs/tasks/TASK-003.md · Date: 2026-12-05 · Status: done (gate: creative-director approval)

## Summary
- `productions/_kit/` is a working Remotion 4.0.484 project. It contains the series theme tokens, bundled Inter and JetBrains Mono fonts (OFL), copied fixtures (Polish and Look, with the font override and the `abyss` look), the copied timing utilities, and the **NetworkGraph** kit item. NetworkGraph has a pure `simulate()`, a renderer, `TraceCallout`, and five dev compositions.
- **30/30 tests pass.** 17 are unit tests. 13 are oracle tests: they read `docs/tools/ep01/sim.out` directly and match it exactly for S04, S06, S07, S08 (including counts at decision and done frames), the S08 round-robin contrast, the S09 IP-hash mapping (3, 4 and 2 servers) and S10 (every check result, both state changes, all 26 requests and the r11 failure). They also match the storyboard tables (final counters, the "no s2 in [524, 1064)" window, r26 → s2 at f1078).
- All five dev MP4s render. The independent reviewer checked about 95 frames and found every counter change and landing frame equal to the simulation. It reported 5 major drawing issues (no blockers). Six of them are fixed and re-rendered. R4 needs your decision.
- Picture state is a pure function of `simulate()` output plus the frame. The renderer only reads the schedule through `queries.ts`; no request, counter or health state is placed by hand.

## Deliverables
- `productions/_kit/` (new). `package.json`, `tsconfig.json`, `remotion.config.ts`, `.gitignore`, `README.md`.
  - `src/theme/tokens.ts`, `src/theme/fonts.ts`
  - `src/fixtures/Polish.tsx`, `src/fixtures/Look.tsx` (copies)
  - `src/timing/scene-timing.ts`, `src/timing/audio-duration.ts` (verbatim copies with a credit header), `src/timing/beats.ts`
  - `src/network/`: `types.ts`, `algorithms.ts`, `simulate.ts`, `queries.ts`, `graph.ts`, `node-semantics.ts`, `icons.tsx`, `NetworkGraph.tsx`, `TraceCallout.tsx`, `index.ts`
  - `src/dev/`: `scenarios.ts`, `compositions.tsx`, `DevStage.tsx`; `src/Root.tsx`, `src/index.ts`
  - `test/simulate.test.ts`, `test/oracle.test.ts`
  - `public/fonts/`: Inter 400/500/600/700/800 and JetBrains Mono 400/500/600/700 (woff2), plus `Inter-LICENSE.txt` and `JetBrainsMono-OFL.txt`
- Renders in `productions/_kit/out/`: `Dev-RoundRobin.mp4`, `Dev-LeastConnections.mp4`, `Dev-HealthCheck.mp4`, `Dev-EP01-S08.mp4`, `Dev-EP01-S04.mp4`
- QA in `productions/_kit/out/qa/`:
  - key-frame stills and `sheet-*.png` (2×2 / 3×2 contact sheets of stills)
  - `contact-<comp>.png` (one frame every 2 s from each MP4)
  - `test-output.txt`
  - `REVIEW-independent.md`
- `docs/README.md`: TASK-003 status set to "done — awaiting approval". `docs/reports/REPORT-003.md` (this file).

## Details

### What was built
**Import from an episode:** `import { simulate, NetworkGraph, TraceCallout, nodeRectAt, nodeMap } from '../../_kit/src/network'`. Call `loadSeriesFonts()` once in Root.

**Simulation (pure TS, no React).** `simulate(input: SimInput): Schedule`
- Input:
  - `nodes` (`id`, `kind`: `client | loadBalancer | server | database | cache`, `label`, `weight?`, `ip?`)
  - `algorithm`: `roundRobin | weightedRoundRobin` (smooth, nginx) `| leastConnections | ipHash` (toy hash = sum of octets, mod the eligible pool)
  - `requests` (`id`, `clientId`, `startFrame`, `serviceFrames?`, `tag?`)
  - `stateEvents` (`crash`, `recover`, `slow ×factor`)
  - `healthChecks` (`start`, `every`, `rtt`, `unhealthyAfter`, `healthyAfter`, `until`)
  - `timing` (`hopFrames` 18, `defaultServiceFrames` 30)
- Output, per request: `decision` (start + 18), chosen `server`, `arrival` (start + 36, which is also the landing, pulse and counter frame), `end`, `activeAtDecision[]`, failure plus reason (`serverDown`, `serverCrashed`, `noHealthyServer`) and the round-robin `pointerAfter`.
- Output, globally: every hop (`toLb`, `toServer`, `check`, `checkReply`), every health-check record, and the LB `healthChanges`.
- `queries.ts` answers the frame questions: `handledAt`, `inServiceAt` / `activeAt`, `lbActiveAt`, `healthAt` (healthy / crashed-but-undetected / down), `rrPointerAt`, `landingsOn`.

**Renderer.** `<NetworkGraph nodes edges schedule show badges capacity failMarkHold settleAt />`
- `nodes: GraphNode[]` — position, plus optional `enter` (`cascade | materialize | fade`, `from` side), `moves` (glides) and `scale` events.
- `edges: GraphEdge[]` — optional `draw` (comet tip, 16f), `remove` (`retract | fade`) and `axis`. Requests ride the edge's own curve.
- `show`:
  - `counters: 'handled' | 'active'`
  - `loadBars`
  - `health`: pings, a streak of the last N check results as square pips, and "?" / DOWN tags, with dashed edge and dimmed node when down
  - `healthPathLabel` (first round only)
  - `serviceRings`: rounded-rect progress around the card, with a dim track
  - `requestTags` (ride the packet, then stick to the card while in service)
  - `rrPointer` (▸ list under the LB)
  - `orbs` (ambient bed that surges on landing)
  - `counterHighlight` (S08 B3 underline)
- `badges` — chips such as "one address", "w2" or "slow ×8", with placement and gap.
- `TraceCallout {target, start, pad, fadeAt}` is draw-svg-trace in overlay mode. `failMarkPoint()` gives a target for a ✗ mark (S10 B5).

**Dev compositions** (1920×1080, 30 fps):

| Composition | Length | What it shows |
|---|---|---|
| Dev-RoundRobin | 390f | 9 requests, ends 3 / 3 / 3 |
| Dev-LeastConnections | 600f | Server 1 slow ×8; new requests avoid it |
| Dev-HealthCheck | 600f | Server 2 crashes f200 → "?" → DOWN after 2 timeouts → skipped → UP after 2 passes |
| Dev-EP01-S08 | 849f | Exact storyboard schedule |
| Dev-EP01-S04 | 932f | Glide, server entrances, LB materialise, edge re-route, 6 requests, chip, trace |

Not in scope and not built here: the mask-wipe, the "Scale out, not up" key text, captions, SFX.

**Extension points kept open:**
- (a) direct mode, capacity, queue and 503: add a `capacity` / `queue` behaviour per server in `simulate`, plus a `direct` hop kind (36f). `FailReason` and `HopKind` are open unions.
- (b) IP-hash pool change: pool membership is already "eligible servers". Add a `removeFromPool` state event. Session markers and the hash chip go through `badges` and the hop `ref`.
- (c) LB failover: `lbId` is already a parameter. Add `lbFail` / heartbeat events and VIP-ownership changes. The oracle for this is already in `sim2.out` (S12).

### Correctness
- `npm test` passes 30/30 (`out/qa/test-output.txt`).
- The oracle tests parse `sim.out` at test time. If someone re-runs `sim.py`, the TS tests re-check against the new output automatically.
- The dev compositions and the tests import the **same** scenario objects (`src/dev/scenarios.ts`), so the rendered video cannot drift from the tested schedule.
- The landing, pulse and counter change all come from one constant per hop (`hop.end` = `arrival`), following the relay pitfall. The reviewer confirmed it frame by frame. For example, in S08 r1 lands at f219, Server 1 drops 1→0 at f699, and r8 lands on Server 1 at f759.
- Two semantic choices to note:
  1. The LB books a connection from the decision frame, which is what `leastConnections` reads, as in the oracle.
  2. The on-screen "active" counter shows server-side work, from landing until done, so it changes on the landing frame. In all EP01 tables both views agree at every decision.

### Reused vs new

| Source | Used as |
|---|---|
| `demos/_fixtures/Polish.tsx`, `Look.tsx` | Copied. Only the FONT stacks changed and the `abyss` look was added; Brand is not imported. |
| technical-story-engine `scene-timing.ts`, `audio-duration.ts` | Verbatim copies, so they can go back to that repo unchanged. |
| technical-story-engine `node-semantics.ts` + ArchitectureNode icon set | Extended with `loadBalancer` and `server`. Accents re-mapped to the palette. Shape, icon and label carry the kind. |
| flyline-arc + orb-flyline-relay | Hop grammar: head, comet, tail gradient `0.12 + 0.88k²`, butt caps, head unmounted on landing, relay grow curve, landing = pulse = surge, 5f / 15f surge, orb drift with out-sine convergence and freeze. |
| draw-svg-trace | `TraceCallout`: 40f inOut-cubic trace, 6px line, 3-dash pen plus nib, concentric rx, crop marks, close flash 2f + 6f with stroke 6→11px. On the dark background the flash goes to white with no glow, mirroring the card's "darken on white" rule. |
| diagram-cascade | Edge draws 16f and leads the node by 10f; node pop spring(14, 190), scale 0.7→1 from the port side. |
| needle-sweep-selftest | Reduced to an eased load bar (8f) that locks when idle. The full gauge did not fit a 280×124 card. |
| New | `simulate`, `algorithms`, `queries`, topology-over-time geometry, health visuals, service rings, round-robin pointer, badges, tags, all tests. |

### Independent review findings
Fresh-context subagent; full table in `productions/_kit/out/qa/REVIEW-independent.md`.

| id | frame | issue | severity | fixed? |
|---|---|---|---|---|
| R1 | HC 205–580 | ✗ marks stayed on Server 2's edge after it was UP again | major | **yes.** A mark now clears at the server's next UP, or after `failMarkHold` (default 300f, which S10's trace at f704 needs). |
| R2 | HC 276–420 | Failed requests and failed checks used the same coral ✗ | major | **yes.** Check results are now square pips; request failures stay round ✗. |
| R3 | HC 287–294 | For 2 frames at DOWN detection the node looked healthy, then DOWN popped in with overshoot | major | **yes.** Coral state follows actual liveness; DOWN appears at full opacity with no overshoot. Verified at f289. |
| R4 | S04 132–368 | The s1→s2→s3 column edges read as servers in series | major | **changed, needs your decision (Q1).** The chain is removed; s2 and s3 pop in on their own and get edges when the LB arrives. |
| R5 | LC / S08 | Partial perimeter ring read as a broken border; crowded the chip | major | **yes.** Added a dim full track and gave the tag more room. |
| R6 | LC | Bar under "active n" looked like a fixed underline | minor | No change. It is the load bar (1/4 = 25% on every server). See Q3. |
| R7 | RR 48–52, 198–203 | Pointer lagged; no row lit for ~4f | minor | **yes.** 6f glide; the old row stays lit until the midpoint. |
| R8 | RR / S04 | Head jumps across the LB card and waits at its right port | nit | No. Hop geometry is port to port. Could add a pass-through in TASK-004 if you see it. |
| R9 | S08 201 | "report" tag overlaps the LB border on the decision frame | minor | No (1–2 frames). |
| R10 | S04 366–377 | Re-route is erase-and-redraw, busy for about 10f | minor | No. Endpoint morphing is a candidate for TASK-004 if it bothers you on the slice. |
| R11 | HC | Streak pips about 26px | minor | **yes.** Pips are now 34px. |
| R12 | S04 830–931 | Teal crop marks plus white ring look mixed; ring covers port dots | minor | No. Crop marks are part of the card's grammar; easy to turn off (`cropMarks={false}`). See Q2. |
| R13 | S04 | LB label is "Load balancer" in 34px sentence case on a 300×130 card, not "LOAD BALANCER" caps on 260×120 | nit | Intentional. Caps at 32px do not fit 260px. See Decisions. |
| R14 | S08 | Sub-label was missing "·" | nit | **yes** |
| R15 | HC 599 | Three simultaneous probes stack at the LB port | minor | No. Staggering would break "picture = simulation". The sim could stagger the check rounds instead. |
| R16 | all | Holds are near still; only the grain and orbs drift, and orbs freeze before the end | ok | — |

### Performance
- Measured on this machine (8 cores), concurrency 4, including about 8 s of startup per render. Final renders:

| Composition | Frames | Render time |
|---|---|---|
| RoundRobin | 390f | 31 s |
| LeastConnections | 600f | 46 s |
| HealthCheck | 600f | 48 s |
| S08 | 849f | 62 s |
| S04 | 932f | 71 s |

- That is about **22–24 s of render per 10 s of video**. A 6.5-min episode would take about 15 min.
- Likely heavy layers (not profiled one by one):
  - the full-frame grain (an SVG turbulence tile that changes every 2 frames)
  - 4 large orbs with `mix-blend-mode: screen`
  - box-shadow glows on the cards
  - blur only during the LB materialise (12f)
- **Risk:** at concurrency 6, the font `delayRender` (default 28 s) timed out on 4 of 5 renders. `--concurrency=4 --timeout=90000` was reliable. This is documented in the kit README.

### Limits & next extensions
- Not built: (a) direct mode, queue and 503; (b) IP-hash pool change, session markers and hash chip; (c) LB failover. All are deferred to TASK-004A as decided. Responses are not drawn (D9).
- Per-layer render cost was not profiled.
- The S07 node-scale and weight badges are implemented (`scale`, `badges`) but there is no dev composition for them.
- Later: retries, sticky sessions, queues in front of servers, multiple LBs, a cache or database tier (the kinds already exist), and a sequence-diagram variant sharing the same hop schedule.

## Decisions made (and why)
1. **LB card 300×130 and server card 280×124**, wider than the storyboard's 260×120 / 240×110. A ≥32px label plus icon, and the mono counter row, do not fit the storyboard sizes. "LOAD BALANCER" in 32px caps alone is about 316px wide.
2. **Counters live inside the server card** (second row). There is no free space beside the cards inside the 96px margin.
3. **Service progress is a rounded-rect "ring" around the card** rather than a small circle. It reads at 1080p and uses the draw-svg-trace grammar. A dim track was added after review.
4. **Check results are shown as a streak of the last N (= threshold) pips** next to each server. This makes "a few failed checks in a row" visible, and the storyboard's "✓✓ beside it" end state comes for free.
5. **Requests ride the edges** (horizontal S-curves) instead of free arcs, so the packet visibly follows the topology.
6. **Fonts:** static weights instead of the variable font, for simpler `loadFont` and deterministic rendering.
7. **Section label in the dev compositions is static.** The title-demote-to-label animation is kit #2 and belongs to TASK-004.

## Problems / risks found
- Font `delayRender` timeouts at high render concurrency (see Performance).
- `technical-story-engine` has about 277 uncommitted `.claude/skills/*` deletions from before this task. I did not touch them, and no source file there changed (I only read it).
- `template/package-lock.json` was already modified before this session. Not mine; left as is.

## Questions for the creative director
1. **S04 B2 (R4):** should Servers 2 and 3 enter **with no edges** until the LB connects them (current), or with **faint client edges**, or with the storyboard's original **column edges from Server 1**? The reviewer read the column edges as "servers in series".
2. **TraceCallout crop marks:** keep the teal corner marks (card grammar), or use the ring only on top of a busy graph?
3. **Load bar under the counter:** keep it (it becomes useful in S01's overload), or hide it until direct mode / queue exists?
4. **Card sizes** (300×130 LB, 280×124 server): approve, and should the storyboard be updated to match?
5. **Ambient orbs** behind the LB and servers (surge on landing): keep in the series look, or plain background?

## Effort log

| Step | Time | Reusable vs one-off |
|---|---|---|
| Read inputs (docs, cards, 6 demo files, technical-story-engine, oracle) | ~25 min | One-off |
| Kit scaffold, fonts, fixtures, timing | ~10 min | Reusable (whole series) |
| `simulate` + algorithms + queries + tests | ~25 min | Reusable; oracle tests pass on the first run |
| Renderer + TraceCallout + dev compositions | ~45 min | Reusable; only `scenarios.ts` and `compositions.tsx` are episode-specific |
| QA stills, fixes, MP4s, contact sheets | ~30 min | QA loop is repeatable |
| Independent review + fixes + re-render | ~20 min | Repeatable |

## Proposed next step
After you approve the component and answer Q1–Q5, run **TASK-002B** (beat-linked props and sim inputs generated from `timing.json`), then **TASK-004** (vertical slice S02 + S04 + S08). For TASK-004, `scenarios.ts`' EP01 inputs should be generated from `timing.json` rather than hand-typed.
