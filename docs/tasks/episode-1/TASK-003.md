# TASK-003 — NetworkGraph spike + shared kit foundation

**Type:** build + render + report (component spike, not an episode scene).
**Prerequisite:** REPORT-002 approved (see `docs/reports/REPORT-002-feedback.md`) and TASK-002A done.

## Scope (decided in REPORT-002-feedback Q5)
- **In:** NetworkGraph core (roundRobin, smooth weightedRoundRobin, leastConnections, ipHash
  basic, health checks, counters, load bar) + **topology changes over time** (node entrances with
  edge-leads-node, node glide, LB materialise, edge re-route — S04) + extension **(d)** (badges,
  request tags, service rings — S08) + `TraceCallout` (draw-svg-trace overlay).
- **Out (later task):** (a) direct mode + capacity/queue/503, (b) IP-hash pool change + session
  markers + hash chip, (c) LB failover. Keep the API open for them (e.g. pluggable node behaviours,
  an events list that can grow) — note the planned extension points in the report.
**Output:** `productions/_kit/` (Remotion project), demo MP4s + QA stills, `docs/reports/REPORT-003.md`
**Gate:** stop. The creative director approves the component (look, legibility, correctness) before TASK-004.

## Why
NetworkGraph is EP01's core visual and the biggest gap in REPORT-001 (effort L). It will be
reused in most system-design episodes (load balancing, caching, queues, replication). Build it
once, properly, before the vertical slice.

## Inputs
- `CLAUDE.md`, `docs/WORKFLOW.md`, `docs/reports/REPORT-001.md` (§ Gaps, § demo notes),
  `docs/reports/REPORT-001-feedback.md`
- EP01 storyboard files that use NetworkGraph (event schedules) — `docs/episodes/ep01-load-balancer/storyboard/`
- Motion grammar to port (read card + exact TSX; keep pitfall-protected parameters):
  - `glow-flyline-moves · flyline-arc` → `demos/effects/glow-flyline-moves/FlylineArc.tsx` (hop path, head + tail)
  - `glow-flyline-moves · orb-flyline-relay` → `demos/effects/glow-flyline-moves/OrbFlylineRelay.tsx` (landing frame = node light = surge, one constant)
  - `gauge-readout-moves · needle-sweep-selftest` → `demos/data/gauge-readout-moves/NeedleSweepSelftest.tsx` (node load readout grammar)
  - `draw-svg-trace` → `demos/ui-entrance/draw-svg-trace/DrawSvgTrace.tsx` (callout on a node)
- **Read-only reuse** from `D:\my-works\video-lab\technical-story-engine` (copy + extend, never edit there):
  - `src/shared/timing/scene-timing.ts`, `src/shared/timing/audio-duration.ts`
  - `src/shared/architecture/node-semantics.ts`, `src/dev/components/ArchitectureNode.tsx`
  - `src/shared/styles/visual-system.ts` + `docs/visual-system.md` (layout safe areas, type roles)
- `trials/glow-orb-ambient/` (project skeleton, abyss palette, GlowOrbIntro)

## Steps
1. **Create `productions/_kit/`** as a Remotion project (Remotion version = `template/package.json`).
   Structure:
   ```
   src/theme/        tokens.ts (dark abyss palette, type roles, layout safe areas), fonts.ts
   src/fixtures/     copies of demos/_fixtures/Polish.tsx + Look.tsx (Brand removed; FONT → Inter / JetBrains Mono)
   src/timing/       copied + adapted scene-timing.ts, audio-duration.ts (credit source in header)
   src/network/      NetworkGraph + simulation (see below)
   src/dev/          dev compositions for this spike
   public/fonts/     Inter + JetBrains Mono woff2 (OFL; include licence files)
   ```
   Fonts: download from the official releases (rsms/inter, JetBrains/JetBrainsMono on GitHub);
   load with `@remotion/fonts` `loadFont()`. If download is blocked, stop and ask the user to place the files.
2. **Simulation (pure TypeScript, no React):** `src/network/simulate.ts`
   - Input: nodes (id, kind: client | loadBalancer | server | database | cache, label, weight?),
     algorithm (`roundRobin` | `weightedRoundRobin` | `leastConnections` | `ipHash`),
     request list (id, clientId, startFrame, durationFrames / service time),
     state events (server down/up at frame, slow server).
   - Output: a deterministic **event schedule**: per request the hop list with frames
     (client→LB, LB→server, server→response), chosen server, and per-server state over time
     (active connections, total handled, health).
   - Algorithms implemented exactly as named; health checks exclude down servers.
   - **Unit tests** (vitest) proving each algorithm picks the right server for a known sequence,
     and that a down server receives no traffic after detection.
   - **Oracle tests:** port the scenario inputs from `docs/tools/ep01/sim.py` / `sim2.py` and assert
     the TS output equals the storyboard request tables for **S04, S06, S07, S08, S10**
     (server per request, LB decision frame, counters at scene end, S10 "no request to s2" window).
     Hop timing and tie-break rules are in `storyboard/README.md` (shared conventions).
3. **Rendering:** `src/network/NetworkGraph.tsx` — props: nodes + layout positions, schedule,
   style options (show counters, show load gauges, highlight node, show labels).
   - Hops use the flyline-arc path/head grammar; landing frame = node pulse = (optional) orb
     surge, from one constant per hop (relay pitfall).
   - Node visuals extend technical-story-engine's ArchitectureNode semantics (add
     `loadBalancer` and `server` kinds: icon + role label + shape, colour is never the only cue).
   - Node state: connection counter (JetBrains Mono, tabular), small load bar or needle,
     healthy/down state (coral only for failure).
   - Readability at 1080p: labels ≥32px, strokes ≥3px, ≤7 nodes per frame.
   - Long holds: everything settles to true stillness (no endless drift); optional `AmbientOrbs` bed.
4. **Dev compositions** (each 10–20s, 1920×1080 @30fps):
   - `Dev-RoundRobin`: 3 clients → LB → 3 servers, 9 requests, counters end 3/3/3
   - `Dev-LeastConnections`: one slow server; new requests avoid it
   - `Dev-HealthCheck`: server 2 goes down mid-stream, LB re-routes
   - `Dev-EP01-S08`: S08's exact schedule (slice scene) with sub-label, counters, service rings
   - `Dev-EP01-S04`: S04's topology build (s2/s3 draw in, LB materialises, edges re-route) + its 6 requests + TraceCallout on the LB
5. **QA:** stills at key frames into `out/qa/`, contact sheets (ffmpeg tile), render all dev
   compositions to MP4. Check: counters match the simulation; no request goes to a down server;
   text readable; motion calm under narration.
6. **Independent review:** fresh-context subagent gets the MP4s, stills, this task file, the
   simulation tests' output, and `references/aesthetic-rules.md`. It checks correctness
   (does the visual match the algorithm?) and legibility. Record findings with frame numbers.

## Report sections
- `## What was built` — files, public API (props/types), how an episode imports it
- `## Correctness` — test results; how the visual is guaranteed to match the simulation
- `## Reused vs new` — what came from technical-story-engine / demos, what is new
- `## Independent review findings` — id | frame | issue | severity | fixed?
- `## Performance` — render time per 10s on this machine; heavy layers
- `## Limits & next extensions` — e.g. queues, retries, sticky sessions, multi-LB

## Done when
- All five dev compositions render; unit + oracle tests pass.
- Visual state is driven only by the simulation output (no hand-placed frames).
- No upstream video-shotcraft files and no technical-story-engine files modified.
