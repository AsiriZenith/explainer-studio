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
- **Node kinds:** `client`, `loadBalancer`, `server` (simulated), `database`, `cache` (drawn only; cache data flow is simulated in the separate `CacheFlow` scene type, see below). Base layout: 3 clients → LB → 3 servers; nodes can enter (`cascade | materialize | fade`), `move`, `scale`; edges `draw`/`remove`/`stagger`/`axis`.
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
| `CacheFlow` (TASK-030, **EP03's fixed picture**) | `type: custom`, `custom: CacheFlow`. App → Cache → Database in one layout for every scene. Props: `slots` (1–5), `evict: lru\|fifo`, `db{key: value}` (1–4 rows), `cache_init[{key, value?, at?}]` (newest first), `events[{id, at, kind: read\|write\|expire\|reset, key, value, mode: cache_aside_delete\|write_through\|write_back\|db_only}]`, `counter{at, pulses[]}` ("hits N / M", live from the sim), `timing` (true \| `{at}`: toy chips "1 ms" / "50 ms" + "toy numbers" once), `steps[{no, edge: app_cache\|cache_db\|db_cache\|cache_app, at}]`, `ttl{key, at, until}` (ring empties, card fades, implicit `expire` at `until`), `focus[{part: app\|cache\|db\|all, at}]`, `notes[{at, text, len}]` (one caption chip below the picture), `lru_pointer{at, off?}`, `full_at`. Hit = token stops at the cache, teal pulse; miss = grey `MISS`, token goes on to the database, card drops in, the oldest slides out grey (`evicted`); stale = grey `OLD` tag; deleted/expired labels grey. Coral is never used. **Events must be spaced by the previous animation** (hit 52 f, miss 110, write 70–130, expire 24, reset 28); the build fails otherwise. `reset` = "replay" beat (db + cache back to the start). `expect:` = `hits{min,max,window}`, `served{event,value}`, `evicted{event,key}`, `cache_has{key,value?,window}`, `stale{key,is?,window}` (windows are anchors). Numbers come from `cache/simulate.ts`; timeline hook registered for the empty-stage lint. |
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

## TASK-031 additions
- **`look: vivid`** (episode.yaml): crisp behaviours + clean navy→indigo stage (no haze/grain), per-part colours, filled boxes with glow, icons, brighter chapter hues 01–08 (`VIVID_CHAPTER_HUES`, hue only colours the label), hit sparks, token trails, card pop. Used by CacheFlow, CompareTable, FlipCards, StepList, Outro pills, intro orbs, chapter label. EP01 `classic` and EP02 `crisp` unchanged.
- **CacheFlow** extras: `events[].kind: direct` (the app asks the database, no cache yet), `cache_at` (cache box slides in; before it the app talks to the database), `load[{at,to}]` (database load bar, coral above 0.8), `pills[{text, icon: doc|none, at, until}]` (top-right badges, e.g. "EP 03", "Free PDF guide ↓").
- **CompareTable** `then{...}` + `swap_at`: a second table replaces the first on a word (≤ 5 rows each).
- **Outro**: pill rows are as wide as the card (Subscribe was clipped before). **`export` runs the outro last-frame check** (`tools/studio/outro-check.mjs`; frame saved in `renders\review\`).

## TASK-032 additions (EP01 v12)
- **Channel intro clip:** `channel.branding.intro: clip` (+ `clip_from`, `clip_to`, seconds; default 1.5 → 8.0 = 195 f). S02 plays `brand/intro/channel-intro.mp4` (muted; our `swell` plays), the logo mark (`mark-noring.png`) lands in the clip's ring at clip 5.6 s, then the wordmark + tagline. ONE intro for every episode: no title, runtime or topics (`props: {}`); the episode number goes into the first chapter scene (welcome line + "EP NN" badge). Clip missing → logo-only sting on the series stage (warning). Kit: `intro/ChannelIntro.tsx`.
- **Outro `background: clip`:** the stage behind the Outro card is `brand/outro/outro-loop.mp4`, looped for the whole scene, not dimmed (no vignette/grain); card, pills and Subscribe check unchanged. Missing clip → orbs (warning).
- **Graph `corner_pills`** (≤ 2, `{text, icon: doc|none, at, until}`): small badges top-right, stacked (EP01 S03 "EP 01" + "Free PDF guide ↓"), the graph twin of CacheFlow `pills`.
- **Graph `stamp.place: bottom`:** a short memory tag centred in the bottom band (default 60 px; use `accent: {word, tone: teal}`, the underline takes the accent tone). Captions are off, so the band is free.
- **FlipCards with one card** is a wide (960 px) centred card: the mid-video "Quick check" (`label: "Quick check"`, one `holds` think-pause).
- **Intro props** `subtitle` / `topics` are optional in the schema; a card intro (`sting|card|classic`) without them fails in the build.

## TASK-033 additions (EP02 v4)
- **`CountOff`** (gym count-off = hash mod N, with the ÷3 / ÷4 table) and **`HashClock`** (12-hour clock = hash ring, on `ring/simulate.ts` with `size: 12`). Props: `packages/kit/src/spec/schema.ts`; use: `LESSONS-EP02.md` § v4 remake.

## TASK-034 additions (EP03 v2)
- **`FridgeStory`** (`type: custom`, `custom: FridgeStory`): the kitchen picture, home · fridge (cache) · store (database). Line shapes, no people. One or more beats per scene:
  - `hook{item, from, to, db_at, change_at, saved_at, page_at, compare_at?, refresh_at[≤ 3], fridge_at?}`: database price against the shopper's page, then the fridge glows in.
  - `trip{home_at, fridge_at, store_at, trips[{at, kind: store|stock|fridge}], rename{home, fridge, store}, glow[], costs{toy_at, store, fridge}}`: long and short trips, the names change, "50 ms" against "1 ms". The build fails when trips overlap or milk comes from an empty fridge.
  - `shelves{at, items[3]{name, note, at}, newcomer, oldest_at, leave_at, cache{…}?}`: a full fridge, the longest-untouched (last) item leaves, then the shelves become 3 cache slots.
  - `cards{items[2–3]{title, note, icon: browser|globe|servers, at}, pulses[], until?}`: simple cards.
  - `rush{at, empty_at, go_at, rename, expire_at, hit_at, fix_at, count 4–6}`: the stampede. The database turns coral, then one goes and the others wait.
  - Also `pills` (≤ 2), `tags` (≤ 3), `expect: {leaves, evicted}`. `timeline()` is registered for the empty-stage lint.
- **`CacheFlow`** in `crisp` is now a full look (v1's `vivid` is unchanged). New props:
  - `tags[]` (memory tags), `pulses[{at, key|part}]`, `echo{items[2–4], until}` (kitchen words under the steps), `cold{at, until}`.
  - `show_served` (the App box keeps the last price a shopper got, grey when it was old).
  - `crash_at` (the cache crashes; a `write_back` still on its way is lost; cannot be combined with `flush`).
  - On events: `stops{onward, back, answer}` (a miss waits for the words), `flush` (the late write lands), `text` (reset chip).
- **Memory-tag underline** sits under the accent word in CacheFlow and FridgeStory (`TitleStamp underlineAt: accent`; the default is unchanged for other scenes).

## TASK-035 additions (EP04)
- **`ReplicaFlow`** (`type: custom`, `custom: ReplicaFlow`): one fixed picture, App (left) · Primary (top, blue) · Replica 1 and Replica 2 (below, teal). Every row, "saved", role and token comes from `packages/kit/src/replication/simulate.ts`.
  - `init{p, r1, r2}`: orders 1..n each database holds at the start (max 10). `events[{id, at, kind, …}]`:
    `write{n, ack: async|sync|one, arrive{r1, r2}?, value?, to?}` (`arrive` = the word on which the copy lands), `read{from, n}`, `ping{from, to}`, `quiet|crash|promote|fence|catchup{node}`, `vote{node, voters}`, `cut`, `heal`, `delete_all{arrive?}`, `reset{to?, text?}` (back to the start, or to the state right after event `to`). Events may start before frame 0 (`scene_start @-100`) to open on a finished situation.
  - Missing row = grey dashed gap; two values for one order, or a dead database = coral. The name on a card follows its role, so "Primary" moves with a promote.
  - Also: `names` (Maya, Leo, Sam on the cards), `ranges_at` ("1–9"), `traffic[]`, `rates[]`, `page{title, reads[]}` (the App box as "my orders"), `show_saved`, `steps[≤ 3]`, `backup{rows}`, `facts[≤ 2]`, `label`, `focus[]`, `pulses[{part, order?, until?}]`, `question`, `pills`, `tags`, `chips` (name of the idea, bottom band; tags and chips never overlap).
  - `expect`: `rows[{node, orders: "1-9"|"1-8,10"|"none", at}]`, `read[{event, found}]`, `saved[{event, is, copies?}]`, `primaries[{count, from, to?}]`, `values[{node, order, value, at}]`.
- **`NotebookStory`** (`type: custom`, `custom: NotebookStory`): the class notebook, flat line shapes. Beats: `hook` (a database dies, one order missing, a notebook glows in), `one` (everyone waits, all gone), `stack` (servers → cache → one database with a ring), `copy` (a line travels to two copies, the names change, orders 1–3), `cards` (icons `db|cloud`), `coasts` (two sites, link cut, different writes, a long bar). The build fails when beats are out of order or a line leaves before the last one has arrived.
- `custom/flowShared.tsx`: chips, name chips, memory tags and icons shared by both.

## TASK-036 additions (EP05)
- **`ShardFlow`** (`type: custom`, `custom: ShardFlow`): one fixed picture, App (left) · Shard 1, 2, 3 (right, blue, stacked; a fourth slides in). Who is where, what moves, loads and accounts come from `packages/kit/src/sharding/simulate.ts`.
  - `kind: customer|folder`, `items` (1..n filed from the start: `(n − 1) mod shards + 1`), `credit{customer: dollars}` (cards show accounts). `events[{id, at, kind, …}]`:
    `place{n}`, `write{n}`, `run{ns, every}` (a row of orders), `ask{n, back?}` (one shard), `ask_all{sums, land[], total_at?}` (every shard, the total after the slowest), `clear`, `fold`, `visit{n}`, `file` (12 folders), `grow{how: recount|folders, move_at?, every?}`, `take|give{n, amount}`, `merge`, `transfer{from, to, amount}`, `split`, `crash{shard}`, `copies` (a replica beside each shard), `reset{to?, text?}`. Events may start before frame 0.
  - Also: `names[]`, `load{at, full, label}`, `page{title, ask, unit}` (App box with the answers), `list{at}` (folder list), `counters[{event}]` ("9 of 12 moved", live), `job`, `both`, `group`, `compare{items[2]}`, `ladder{items[3–5]{text, note?}}`, `traffic[]`, `labels[]` (strip on top, one at a time), `focus[]`, `pulses[]`, `pills`, `tags`, `chips`.
  - `expect`: `on[{item, shard, at}]`, `orders[{at, loads}]`, `touched[{event, shards}]`, `total[{event, sum}]`, `moved[{event, items, each?}]`, `keeps_folder{customers}`, `credit[{at, amounts}]`, `atomic[{event}]`, `dark[{at, shards}]`.
- **`DrawerStory`** (`type: custom`, `custom: DrawerStory`): paper receipts in drawers, in the same slots as the shards. Beats: `hook` (one database becomes three, one is overloaded, a drawer glows in), `one` (a drawer fills up, a line, two copies; `note` appears at its own word), `split` (receipts deal out, Drawer → Shard, two rates), `months` (every new receipt says Dec), `path` (one database → replicas → shards + a tool), `grid` (480 pieces, 32 × 15 → 96 × 5). `expect`: `old`, `fresh[{at, drawers}]`, `pieces`.
- `custom/shardShared.tsx`: slots, receipt, folder, customer, load bar and drawer shared by both. Tags of these two components may have 46 characters (40 elsewhere).
