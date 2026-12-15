# ENGINE-CAPABILITIES — what a storyboard can use today (2026-12-15)

Read this before proposing scenes for a new topic. Detail and rules: `docs/STORYBOARD-PLAYBOOK.md`. Truth lives in `packages/kit/src/spec/schema.ts`.
Anything not listed here is a **Gap** → say so in the proposal; it becomes a kit task after approval (kit is built just-in-time, props-driven, tested).

## Scene types (`type:` in a scene spec)
| type | Use |
|---|---|
| `intro` | silent title card with the UncodeDev logo sting (`audio: none`, 170 f + 20 f sting); one per episode |
| `chapter` | stand-alone chapter title card (rare; a chapter normally opens inside its first graph scene: title rises, demotes to the "NN / TITLE" label) |
| `graph` | a **system behaving**: computed simulation drawn by NetworkGraph |
| `custom` | one of the registered kit components below |
Every scene: `transition_in/out` (`cut`, `crossfade`, `mask-wipe` out of a node), `captions` (sentence captions; `karaoke:` exact sentences for word-fill), `lead`/`tail`, `sfx`, `holds`, `caption_fix`, `label` (section label without a chapter).
**Think-hold** (`holds`): N frames of silence inserted by the video after a phrase, cue "Pause & think" + countdown dots (EP01: 90 f).

## `graph` scenes — NetworkGraph
- **Node kinds:** `client`, `loadBalancer`, `server` (simulated), `database`, `cache` (drawn only; **no data-flow simulation yet** → Gap for caching/DB episodes). Base layout: 3 clients → LB → 3 servers; nodes can enter (`cascade | materialize | fade`), `move`, `scale`; edges `draw`/`remove`/`stagger`/`axis`.
- **Routing:** `lb` or `direct` (no LB; server with `capacity`, `queue_limit`, 503 rejection).
- **Algorithms:** `roundRobin`, `weightedRoundRobin` (node `weight`), `leastConnections`, `ipHash` (toy hash = IPv4 octet sum mod pool size, shown as a labelled chip; sessions/cart markers; pool `leave`/`join` events).
- **Traffic:** single request (`tag`, `service` or `service_until` an anchor), run (`clients`, `every`), ramp (shrinking gap, "flood").
- **State events:** `crash`, `recover`, `slow(factor)`. **Health checks** (`every`, `rtt`, `unhealthy_after`, `healthy_after`). **Failover** (active/standby LB, heartbeat, virtual-IP chip). **DNS phase** (DNS spreads users over several active LBs).
- **`show` flags:** counters (`handled|active`), load bars, health, service rings, request tags, queue, client IPs, hash chip, sessions, rr pointer, orbs, counter highlight.
- **Overlays:** `badges` (text on a node, tone ink/blue/teal), `key_text` (marker stroke under one word), `trace` (ink ring around a node), `sub` (chapter sub-label), `stamp` (TitleStamp line, may dim the graph), `pills` (exactly three, graph parks left; PillDeal).
- **GraphCamera:** `camera: [{at, focus: all | [nodes], zoom ≤ 1.35, dim, dur ≥ 12}]`.
- **Story checks (`expect:`)** — fail the build if the picture would teach something wrong: `request_to`, `no_request_to` (window), `no_failures`, `failures{min,max}`, `first_failure` (window), `vip_claim` (window).
- **HashRing story checks** (`expect:` beside `props:` of a `HashRing` scene, TASK-020): `keys_moved{event, min, max}` (ring), `mod_n_moved{event, min, max}` (the same keys under `hash mod N`), `owner_of{key, server, window}`, `arc_share{server, min, max, window}` (percent of the ring; a window is `[from, to]` anchors and every ring state on screen in it must hold).
- **Label layout:** request tags avoid cards, IP lines, cart chips, hash chip and the round-robin list automatically.

## `custom` components (registered in `custom/registry.ts`)
| Component | Props (key ones) | Use |
|---|---|---|
| `StepList` | `mode: list \| checklist`, `items[{no?, title, gist?, at}]` (2–7) | chapter overview; recap checklist (ticks) |
| `CompareTable` | `columns[2]`, `rows[1–5]{label, cells[2]{text, at}}`, `mono[]`, `underlines[]`, `footer` | A vs B with a focus row following the narration |
| `FlipCards` | `cards[1–4]{eyebrow, question, answer, focus, flip}`, `cue_text`; scene `holds` for the think pause | interview corner |
| `Outro` | `title`, `series?`, `actions[3]{icon like\|share\|bell, label, at, pulse}` | call-to-action card with logo lockup; right side stays free for end-screen elements |
| `HashRing` (TASK-020) | `servers[]{id, label, hash_name, vnodes, weight, active, at}` (1–6), `keys` (names or `{prefix, count}`, ≤ 24), `keys_at`, `key_labels`, `events[]{id, at, kind: crash\|leave\|join\|setVnodes, server (one or a list), vnodes?, weight?}` (≥ 90 f apart), `curl{at}`, `arcs` (true \| false \| `{at}`), `lookups[]{key, at}`, `resolve_all`, `bars{at, metric: keys\|share}`, `moved{at}`, `mod_n{at, event}`, `expect` | consistent-hash ring on a toy hash 0–99: number line curls into the ring, server points land, owner tint (chapter hue, different strength per server + shape glyph), clockwise lookup sweep, crash / join / virtual-node events with moved keys gliding clockwise and "stay" pulses, per-server bars (also the legend), "moved N / total" counter, ring vs `mod N` strip on the same keys. Servers are told apart by **shape + name** (circle, square, triangle, diamond, hexagon), never by hue; coral = crashed only. All counts come from `ring/simulate.ts` |
| `HashZones` / `HashRoad` (TASK-021, **dev previews only; not yet a spec scene type**) | Same sim as `HashRing`, drawn as areas: `HashZones` = pie, `HashRoad` = unrolled line that wraps. Props `ZonesProps` (`servers, keys, events{at, sweepAt, pointAt, arcAt, splitAt}, curl, areasAt, restAt, lookups, names, pctAt, barsAt, counter, modN, chip, focus, wrap, pulses`) — frames, no schema yet; the chosen variant gets the spec schema + `resolveCustomProps` in the next task. Previews: `Dev-EP02-Preview` (`--props` = aligned words). Timelines are registered for the empty-stage lint. |
Needs a new visual? New component in `packages/kit/src/custom/` with schema entry, `resolveCustomProps`, **`timeline()`** (lint hook), tests.

## Other kit pieces (used automatically)
Series look (dark "abyss" stage, grain, vignette, per-chapter hue `CHAPTER_HUES`; no coral/red/orange tints), Inter + JetBrains Mono, sentence captions (safe zone above y 860), MaskWipe, GlowOrbIntro (intro + outro), BrandMark, optional corner bug (off), thumbnails (`thumbnails.json`: lines, accent, size, diagram `fan|down`), BgmBed (ducking under VO), SfxLayer.
**SFX** (fixed set, levels not to be changed without the user): `pop`, `tick`, `whoosh`, `pen`, `swell`, `thud` (failure moments only); anchors `landings`/`failures` with `first: n`.
**BGM beds** in `packages/kit/public/audio/bgm/`: `calm-lofi-ambient` (EP01), `calm-ambient-piano`, `wandering-ambient`, `g-eazy-nba-type`.

## `episode.yaml` keys
`id`, `title`, `series`, `language`, `fps` (30), `size` (1920×1080), `target_minutes`, `chapters[{no, title}]` (quote `"no"`), 
`voice{tool: kokoro|manual, voice: af_heart, speed, lang, sentence_pause, clause_pause}`,
`channel{name, handle, tagline, branding{intro: sting|card|classic, outro_logo, bug{enabled, corner, size_px, opacity, hide_during}}}`,
`bgm{track, loop_start, loop_end}`, `lint{empty_stage_s}` (default 3.0). Scene front matter: `id, title, chapter, audio: none, say:, asr:`.

## Checks that run before a cut is shown
`intake` (pace 120–180 wpm, silences), `align` (script vs audio mismatches), speech check, spec schema (strict: a typo'd key is an error), anchor resolution (`build/timeline.md` flags "first of N matches"), `expect:` story checks, `tsc`, lints (warnings, never fail): **empty stage** (narration runs, nothing changes > `empty_stage_s`) and **label collision**; render QA on the final mix (−14 LUFS, true peak, BGM margins, VO offsets).
