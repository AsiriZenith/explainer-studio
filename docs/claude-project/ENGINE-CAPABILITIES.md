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
- **`show` flags:** counters (`handled|active`), load bars, health, service rings, request tags, queue, client IPs, hash chip, sessions, rr pointer, orbs, counter highlight, `moved_counter {at, event}` (ipHash pool change: "moved N / total" above the LB, counted from the simulation: a user counts once its first request after the pool event lands on another server). `expect.keys_moved [{event, min, max}]` fails the build when the sim's moved-users count differs from the narration (S03: with EP01's toy hash, 4 users 203.0.113.10/.21/.35/.12 and s3 leaving, 3 of 4 move).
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
| `FlipCards` | `cards[1–4]{eyebrow, question, answer, focus, flip, lines?[{text, at}]}` (TASK-023: `lines` = the answer as lines that each appear on their sentence), `cue_text`; scene `holds` for the think pause | interview corner |
| `Outro` | `title`, `series?`, `actions[3–4]{icon like\|share\|bell\|doc, label, at, pulse, until?}` | call-to-action card with logo lockup; right side stays free for end-screen elements. TASK-025: a pill with `until` (e.g. `icon: doc`, "Free PDF guide ↓") is a timed pill in its own slot centred left of x = 1200 and fades out at `until` (before the Like pill) |
| `HashRing` (TASK-020) | `servers[]{id, label, hash_name, vnodes, weight, active, at}` (1–6), `keys` (names or `{prefix, count}`, ≤ 24), `keys_at`, `key_labels`, `events[]{id, at, kind: crash\|leave\|join\|setVnodes, server (one or a list), vnodes?, weight?}` (≥ 90 f apart), `curl{at}`, `arcs` (true \| false \| `{at}`), `lookups[]{key, at}`, `resolve_all`, `bars{at, metric: keys\|share}`, `moved{at}`, `mod_n{at, event}`, `expect` | consistent-hash ring on a toy hash 0–99: number line curls into the ring, server points land, owner tint (chapter hue, different strength per server + shape glyph), clockwise lookup sweep, crash / join / virtual-node events with moved keys gliding clockwise and "stay" pulses, per-server bars (also the legend), "moved N / total" counter, ring vs `mod N` strip on the same keys. Servers are told apart by **shape + name** (circle, square, triangle, diamond, hexagon), never by hue; coral = crashed only. All counts come from `ring/simulate.ts` |
| `HashZones` (TASK-022, **spec scene type**, EP02's consistent-hash view) | `type: custom`, `custom: HashZones`. The ring simulation (toy hash 0–99, clockwise, first point ≥ the key) drawn as a **pie**: slices = owned stretches, pattern + name per server (coral = crashed only), keys = unnamed dots on the rim, a thick rim arc marks the owner's "arc behind it". Props: `servers[{id,label,hash_name,hash_sep,vnodes,weight,active,at}]`, `keys` (list or `{prefix,count}`, design number 8), `events[{id,at,kind: crash|leave|join|setVnodes,server,vnodes,weight,sweep_at,point_at,arc_at}]`, `curl{line_at,at,dur}`, `areas{at}`, `rest_at`, `lookups[{key,at,show_at}]`, `names`, `pct_at`, `bars{at,off,back}`, `counter{at,event,pulses}` ("consistent ring · moved N / total": the final number shows at `at` = the word that says it; only the pips fill after), `mod_n{at,event}` ("mod N (old way)"), `chip`, `focus[{server,at}]`, `key_label` (names the first key "key" once), `seam_label` ("0 … 99 meet here" once), `point_names{server, at, len?}` (TASK-024: names that server's points "Server 1.1", "Server 1.2" … for `len` frames, default 90, then shapes only), `bar_tag{server, at, text}` (TASK-025: a small teal tag next to one server's share bar, e.g. "2× points"), `pulses[number | {at, server (traces that server's rim arc), bars, label}]`, `zero_off`. `expect:` = the HashRing story checks (`keys_moved`, `mod_n_moved`, `owner_of`, `arc_share`, windows are anchors). Server names stay put after a crash (`labelMids`). Timeline hook registered for the empty-stage lint. `HashRoad` (variant B) stays in the kit as a dev preview only (no schema). Dev preview: `Dev-EP02-Preview`. |
Needs a new visual? New component in `packages/kit/src/custom/` with schema entry, `resolveCustomProps`, **`timeline()`** (lint hook), tests.

## Look preset — `episode.yaml look: classic | crisp` (TASK-024; **crisp is the default for new episodes since TASK-025**: template + `studio new`; EP01 stays `classic`)
`classic` (default; EP01, renders unchanged) · `crisp` (EP02 on): darker, cleaner base (key light 0.55 → 0.38 and a smaller ellipse, grain 0.07 → 0.03, vignette 0.5 → 0.35, lighter chapter wash), ch.05 hue `#cfae4a` → `#e2c43c` (`CRISP_CHAPTER_HUES`), non-focus table rows 0.45 → 0.65, brighter sans row labels, waiting FlipCards 0.5 → 0.7, solid key dots/points (a tone per server, no translucency), solid saturated pie fill + stronger patterns, bigger dots (r 21), points, bar labels/percentages, answer lines 44 px, and **neutral markers**: a missed cart chip is a grey outline + ✗ (not coral) and a server that merely left the pool shows a neutral `LEFT` badge (not coral `DOWN`). Coral stays for real failures. Components read the look with `useLook()` / `useCrisp()` (`theme/look.tsx`; `SceneRenderer` provides it from `scenes.json look`, written only when `crisp`).

## Other kit pieces (used automatically)
Series look (dark "abyss" stage, grain, vignette, per-chapter hue `CHAPTER_HUES`; no coral/red/orange tints), Inter + JetBrains Mono, sentence captions (safe zone above y 860), MaskWipe, GlowOrbIntro (intro + outro), BrandMark, optional corner bug (off), thumbnails (`thumbnails.json`: lines, accent, size, diagram `fan|down`), BgmBed (ducking under VO), SfxLayer.
**SFX** (fixed set, levels not to be changed without the user): `pop`, `tick`, `whoosh`, `pen`, `swell`, `thud` (failure moments only); anchors `landings`/`failures` with `first: n`.
**BGM beds** in `packages/kit/public/audio/bgm/`: `calm-lofi-ambient` (EP01), `calm-ambient-piano`, `wandering-ambient`, `g-eazy-nba-type`.

## `episode.yaml` keys
`id`, `title`, `series`, `language`, `fps` (30), `size` (1920×1080), `target_minutes`, `chapters[{no, title}]` (quote `"no"`), 
`look: classic | crisp`, `voice{tool: kokoro|manual, voice: af_heart, speed, lang, sentence_pause, clause_pause, pause_per_sentence}`,
`channel{name, handle, tagline, branding{intro: sting|card|classic, outro_logo, bug{enabled, corner, size_px, opacity, hide_during}}}`,
`bgm{track, loop_start, loop_end}`, `lint{empty_stage_s}` (default 3.0). Scene front matter: `id, title, chapter, audio: none, say:, asr:`.

## Free PDF guide, guides site, thumbnails (TASK-025)
- The guide is **written in Claude chat** (beginner level, one everyday analogy, tiny hand-checkable numbers) as `<episode>/companion/<slug>-guide.md` + `companion/images/*.svg`; Claude Code only builds and publishes it.
- `python tools/studio.py guide <episode>` → `<episode>/<slug>-guide.pdf` (A4, Source Sans 3 + JetBrains Mono embedded, Chrome print) + `.html` + `.fragment.html`.
- `python tools/studio.py publish-guide <episode>` → copies it into the static GitHub Pages site folder `D:\my-works\video-lab\uncodedev-guides` (env `GUIDES_SITE_DIR`), regenerates `index.html` and `epNN/index.html`. The user commits and pushes (no remote is created by the tools). Link for descriptions: `https://uncodedev-org.github.io/epNN/` (live since 2026-12-16; repo `uncodedev-org/uncodedev-org.github.io`).
- Thumbnails: `thumbnails.json` entries may carry `background: <picture path>` (text-overlay mode: our tool adds mark, left scrim and text on the user's AI-made picture; no diagram drawn).
- Language: US + Canada audience, US spelling; YouTube language and captions "English (United States)".

## Checks that run before a cut is shown
`intake` (pace 120–180 wpm, silences), `align` (script vs audio mismatches), speech check, spec schema (strict: a typo'd key is an error), anchor resolution (`build/timeline.md` flags "first of N matches"), `expect:` story checks, `tsc`, lints (warnings, never fail): **empty stage** (narration runs, nothing changes > `empty_stage_s`) and **label collision**; render QA on the final mix (−14 LUFS, true peak, BGM margins, VO offsets).

## Pipeline: gates, `make`, `review`, audio mixer (TASK-029)
- **3 gates per episode** (A plan + preview, B draft, C final): `docs/WORKFLOW.md`; skeletons `docs/tasks/TEMPLATE-gate-A/B/C.md`.
- `python tools/studio.py make <ep> --until voice|align|build|draft|final [--scenes S03,S07] [--skip voice,align] [--quick] [--force] [--no-review]`: chains `voice → intake → align → build → render → export`, skips steps whose inputs did not change (HIT/MISS per step), stops at the first failing check with one line (step, scene, what to fix) and resumes when run again, prints a timing table and prepends it to `build/make-log.md`, ends with `review`. `build` always covers the whole episode (a slice would shift every offset and miss the render cache); `--scenes` goes to voice, align and render. `final` needs `storyboard/APPROVED`.
- `python tools/studio.py review <ep>` → `renders/review/index.html` (static, opens from disk): header (gate, version, duration, mp4), **Watch these** (from `renders/review/watch.md`, lines `mm:ss — what to check`), fresh-eyes (`fresh-eyes.md`), audio checks (LUFS, true peak, VO offsets, margins, bed levels; pass/fail), per scene 4 key stills + duration + words + wpm (flag > 180) + lint warnings + story-check count + what changed since the last review (cache MISS reasons in words). Also creates `renders/review/NOTES.md` once: one heading per scene for the user's notes (read it as feedback).
- **Draft is full size** (1920×1080, CRF 24, x264 veryfast, own cache `renders/scenes-draft/`); `--quick` = old half size (`scenes-quick/`). Final unchanged (CRF 18).
- **Audio master = direct ffmpeg mixer** (`tools/studio/audio-mix.mjs`; same ducking/loop/SFX functions as the composition, bundled from the kit): ~4 s instead of 15 min, stems for free (also in drafts). `--audio-engine remotion` keeps the old path. `python tools/studio/audio-compare.py <ep> <dirA> <dirB>` compares two masters.
- `align --scenes S15` now **merges** into `build/alignment.json` (it used to replace the whole file).
- Font loading (`kit/theme/fonts.ts`): the render-tab font `delayRender` stalls are fixed (stale Remotion timer cleared by hand, safety timeout 8 s). Font-hang lines per two-scene draft: 8–18 → 0.
