# REPORT-020 — EP02: HashRing component (sim + view + story checks) + script number fixes
Task: docs/tasks/episode-2/TASK-020.md · Date: 2026-12-15 · Status: done (look awaiting your approval)

## Summary
- **Ring simulation** (`packages/kit/src/ring/`): pure, deterministic, 17 unit tests; computes owners, arcs, shares, moved keys, hash-space handed over, and `hash mod N` on the **same keys**.
- **HashRing view** (`custom/HashRing.tsx` + `hashRingModel.ts`): registered custom component with schema, `resolveCustomProps`, `timeline()` hook and tests; the curl, lookup sweep, crash / join / virtual-node events, bars, moved counter and mod N strip are all drawn from the sim.
- **Story checks** `keys_moved`, `mod_n_moved`, `owner_of`, `arc_share` fail the build on a wrong story (tests for pass and fail).
- **Toy scenario fixed** (3 servers + a 4th, 12 keys) and **every count in the scripts now comes from the sim**; script edits applied (diff below).
- Dev preview rendered (draft mp4 + 4 stills). `tsc` 0 errors (kit and studio); kit tests 113 → **141** (all pass).

## 1. Ring sim design + toy hash
- `toyHash(name)`: 32-bit FNV-1a over the UTF-16 code units, then the murmur3 finalizer, then `mod 100` → 0..99. (Plain FNV-1a spaced names that differ in one character *evenly* — every toy ring came out 19/19/62 — so the finalizer was added.) Labelled "toy hash" in the centre of the ring (EP01 D7).
- **Identity:** a server is shown as "Server 1" but the string that is hashed is its host id `Server: 1` (`hash_name`); virtual points hash `Server: 1#3`. Raising `vnodes` keeps lower-numbered points in place.
- **Points per server** = `round(vnodes × weight)` (min 1). **Owner:** first point clockwise from the key's hash; a key exactly on a point belongs to it; 99 wraps to 0. **Ties:** same hash → sorted by point name, the first owns the hash, later ones own an empty arc. **Arc** of a point = (previous point's hash, its hash]; a single point owns 100.
- **Events** in order: `crash`, `leave`, `join`, `setVnodes` (one event may name several servers). State 0 = initial ring, state i+1 follows event i. Per state: points, arcs, owner per key, key count and share per server, moved keys (from → to), hash space gained per server (`handoff`), and the `mod N` owners / moved keys for the same keys.
- Frames are not in the sim; the view maps frames to states (`stateIndexAt`).

## 2. Toy scenario table (all numbers from `simulateRing`, pinned by `test/ring.test.ts`)
Servers: Server 1 (hash 69), Server 2 (88), Server 3 (21), Server 4 (9, joins in S07). Keys `a1…a12` (hashes 52 83 33 65 24 60 42 81 98 96 17 99). Source: `packages/kit/src/dev/ringScenarios.ts`.

| Scene | Sim result | Script sentence it supports |
|---|---|---|
| S05 | 12 keys over all three arcs: Server 1 owns 6, Server 2 owns 2, Server 3 owns 4 | "Every key that lands on that arc goes to that server." |
| S06 crash (Server 3) | ring moves **4 of 12** (a9, a10, a11, a12, all to Server 1, the next point clockwise); mod N, 3 → 2 servers, moves **8 of 12**; Server 3's arc was 33 % and held 4 keys | "four of twelve keys moved … Eight keys never noticed. With mod N, eight of the same twelve would have moved." |
| S07 join (Server 4) | ring moves **3 of 12** (a9, a10, a12, all from Server 3, one slice of 21 hash values); mod N, 3 → 4 servers, moves **8 of 12** | "Here, three of twelve keys moved … With mod N, eight of the same twelve would have moved." |
| S08 one point each | shares **Server 1 48 %, Server 2 19 %, Server 3 33 %** | "Server 1 owns nearly half of the ring … Server 2 owns less than a fifth." |
| S09 8 points each | shares **41 / 30 / 29** (spread 12 points instead of 29) | "the load gets much more even" |
| S09 Server 3 weight 2 (16 points) | shares **25 / 25 / 50** | "twice the points, twice the share" |
| S09 Server 3 fails (weighted ring) | its arcs go to **both** other servers: Server 1 gets 27, Server 2 gets 23 hash values | "its small arcs pass to different neighbors" |

**Typical, not cherry-picked.** The names were picked by `scripts/ring-search.mts` (6,480 name/key combinations, scored on the story), then checked against 300 *other* 12-key sets on the same servers (`scripts/ring-scenario-report.mts`): when Server 3 crashes the ring moves a median of 4 keys (this scenario: 4, quartiles 3–5) and mod N a median of 8 (this: 8, quartiles 7–9); the join moves a median of 2 (this: 3, quartiles 1–3). Over a random three-point ring the biggest arc is typically ~50–60 %, so 48 % is mild. Honest limit: with 8 points per server the shares are 41/30/29, not perfectly level (a toy hash range of 100 cannot hold more than ~8 points per server legibly) — the script says "much more even", not "equal".

## 3. HashRing props, beats, checks, tests
Spec props (`HashRingPropsSchema`, strict): `servers[]{id, label, hash_name, vnodes, weight, active, at}` (1–6), `keys` (names or `{prefix, count}`, ≤ 24), `keys_at`, `key_labels`, `events[]{id, at, kind, server (one or a list), vnodes, weight}`, `curl{at}`, `arcs` (`true` / `false` / `{at}`), `lookups[]{key, at}`, `resolve_all`, `bars{at, metric: keys|share}`, `moved{at}`, `mod_n{at, event}`, plus `expect`. The build injects the chapter `hue`.
Beats (all anchored to words): number line curls into the ring (a U that closes; hash 0 at the top, clockwise) · server points pop · keys land · owner tint (chapter hue, strength differs per server, plus a shape glyph inside the ring) · lookup = clockwise sweep key → owner point, then the key is tagged with the owner's shape · **crash**: coral ✕ flash, point fades, the arc recolors as a wave clockwise from the dead point, moved keys glide clockwise as tokens, unmoved keys pulse "stay", bars and counter step as each token lands · **join**: pop, arc split, tokens to the new server · **setVnodes**: points pop, arcs recolor.
Panels: per-server bars (metric keys or share; also the legend: shape + name) · "moved N / total" · ring vs mod N strip on the same keys (ring teal, mod N blue — coral stays for failure only).
Look: servers are told apart by **shape + name** (circle, square, triangle, diamond, hexagon), never by hue; teal = on the ring, coral = crashed only; labels sit in two radial lanes and are pushed apart along the circle (`layoutLabels`, tested for no overlap); text ≥ 32 px, strokes ≥ 3 px, nothing below y 860.
Story checks: `keys_moved{event,min,max}`, `mod_n_moved{event,min,max}`, `owner_of{key,server,window}`, `arc_share{server,min,max,window}` (percent; every ring state on screen in the window must hold). Build also rejects: unknown server / event / key, events < 90 f apart, a mod N strip before its event.
Tests: kit **113 → 141** (+17 `ring.test.ts`, +11 `hashring.test.ts`, incl. a full `buildEpisode` with story checks passing and failing). `tsc --noEmit` 0 errors in `packages/kit` and `packages/studio`.

## 4. Script diff (every changed narration sentence) and word counts
Edits agreed on REPORT-019, plus numbers from the sim.
- **S06** − "In this toy ring, two of twelve keys moved." + "In this toy ring, four of twelve keys moved."
  − "Compare that with mod N, where three of four moved." − "Ten keys never noticed." + "Eight keys never noticed." + "With mod N, eight of the same twelve would have moved."
  − "…and the database barely notices." + "…and the database stays calm."
- **S07** "neighbour's" → "neighbor's"; + "Here, three of twelve keys moved." + "With mod N, eight of the same twelve would have moved."; − "Not almost all of them." (the contrast is now shown with numbers).
- **S08** − "Here, one server owns nearly half of the ring." + "Here, Server 1 owns nearly half of the ring." (48 %); − "Another server owns only a thin slice, so it sits almost idle." + "Server 2 owns less than a fifth, so it sits mostly idle." (19 %)
- **S09** − "…the load levels." + "…the load gets much more even." (41/30/29, not equal); − "shuffling" + "dealing out"; − "A bigger server can get more points, so it takes more load, a bit like weighted round robin." + "Give a bigger server more points, and it takes more load: twice the points, twice the share. That is a bit like weighted round robin."; − "many small arcs pass to many different neighbours" + "small arcs pass to different neighbors".
- **S10** − "so a crash loses no data." + "so losing one server does not lose its keys."
- **S11** "neighbours" → "neighbors". **S12** − "powers caches and databases" + "is used in caches and databases".
- **S02** `> onscreen:` chapter list now has "In the real world" (6 chapters). **S04** "greyed" → "grayed" (visual hint). `> visual:` lines of S06–S09 rewritten around the sim numbers and one beat per sentence. No UK spellings left in `script\` or `BRIEF.md`.

| Scene | S01 | S02 | S03 | S04 | S05 | S06 | S07 | S08 | S09 | S10 | S11 | S12 | S13 | **Total** |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Words | 73 | 0 | 114 | 99 | 93 | 95 | 97 | 77 | 128 | 110 | 154 | 78 | 41 | **1,159** (≈ 7.7 min at 150 wpm + 3 think-holds) |

(was 1,132.) S09 is +7 % over its 120 target, still inside ±15 %. `intake --allow-missing-audio` still validates 13 scenes.

## Deliverables
- `packages\kit\src\ring\{simulate,checks,index}.ts` · `src\custom\{HashRing.tsx,hashRingModel.ts}` · `src\dev\{hashRingDev.tsx,ringScenarios.ts}` · `scripts\{ring-search,ring-scenario-report}.mts` · `test\{ring,hashring}.test.ts`
- Edited: `src\spec\{schema,custom,build}.ts`, `src\custom\registry.ts`, `src\Root.tsx` (composition `Dev-HashRing`), `docs\README.md`, `docs\STORYBOARD-PLAYBOOK.md`, `docs\claude-project\ENGINE-CAPABILITIES.md`
- Episode folder (outside git): `script\S02, S04, S06–S12`, `renders\dev\*`

## Decisions made (and why)
- Toy hash gets a finalizer; servers hash a host id (`Server: n`) while the label stays "Server n" — real systems hash an id, and it let the story be typical without ugly labels.
- The owner tint uses the chapter hue at different strengths, **plus** a shape glyph on the inner side of the ring (hue alone would not identify a server).
- Keys that move are shown as a token gliding clockwise along the inner lane; the key dot itself never moves (its position *is* its hash).
- Events must be ≥ 90 f apart (the crash needs ~85 f to play out); the build says so.
- vnode tags: with more than one point per server only the first point is named ("Server 1"); the rest are shape-only — 24+ names would be unreadable.

## Problems / risks found
- Dev preview uses hand-written frames; the real timing comes with narration anchors, so the **empty-stage lint was not run** on an EP02 scene yet (the `timeline()` hook is tested, not exercised).
- With 24–32 points the ring is dense; owner glyphs appear only inside arcs ≥ 12 hash units, so in vnode mode the tint (and the bars) carry the story.
- Keys 12 + labels fill the top of the ring (a9/a12/a10 sit within 6 hash units); the layout separates them, with short leader lines.
- The sim says 8 points per server give 41/30/29 — "much more even", not "level". Going to 12 points per server would not be cleaner on this toy hash (only the names change the outcome).

## Questions for the creative director
1. Look: OK with shape + name identity (circle / square / triangle / diamond) and the chapter hue at three strengths for the arcs?
2. Virtual nodes on screen: 8 points per server (24 markers), first point named only — or fewer (4) for a calmer picture?
3. S09 says "twice the points, twice the share" (sim: exactly 25/25/50) — keep, or drop the claim?
4. mod N strip is blue next to the teal ring strip (coral stays for failure) — OK?
5. Next: TASK-021 (moved-keys counter for NetworkGraph, S01/S03) then voice — or storyboard S04–S09 first?

## Effort log
Sim + tests ≈ 25 %; scenario search ≈ 25 % (the first hash was degenerate, the second search was too strict); view + model ≈ 35 %; spec/schema/tests ≈ 10 %; preview, docs, report ≈ 5 %. Reusable: the whole component, the sim and the label layout; one-off: `ringScenarios.ts`, the dev composition.

## For you to verify
1. Watch the draft preview (half size, 56 s: S04/S05 lookup → S06 crash → S07 join → S09 vnodes): `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\dev\hashring-preview-draft.mp4` — good = every motion is readable, the counts match the script, nothing overlaps.
2. Stills (full size): `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\dev\still-1-lookup-sweep.png`, `still-2-crash-moved-keys.png`, `still-3-join-split.png`, `still-4-vnodes-level.png` (+ `extra-curl.png`, `extra-modN-strip.png`).
3. Read the edited scripts: `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\script\` (S06–S09 changed most).
4. Re-upload `D:\my-works\video-lab\explainer-studio\docs\claude-project\ENGINE-CAPABILITIES.md` to the Claude Project "UncodeDev" (HashRing row + story checks added).

## Cleanup
Nothing deleted from the repo or the episode folder except my own probe script (`scripts/ring-probe2.mts`, never committed). Scratch copies of the old scripts live in the session temp folder (not kept). `renders\dev\` (≈ 20 MB) can be deleted after you approve the look.

## Proposed next step
You approve (or adjust) the look → TASK-021 = moved-keys counter for NetworkGraph (S01/S03), then voice + intake + align, then the storyboard for all 13 scenes.
