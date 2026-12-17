# TASK-030 — EP03 Caching Strategies · Gate A: scaffold, scripts, CacheFlow prototype with voice, fresh-eyes check

Status: todo — run next (REPORT-029 done; run studio with `.venv\Scripts\python`) · Depends on: REPORT-029 (`docs/tasks/pipeline/TASK-029.md`, 3-gate flow, `studio make`, `studio review`)
Report: `docs/reports/episode-3/REPORT-030.md`

Read first: `CLAUDE.md`, `docs/README.md`, `docs/WORKFLOW.md` (as updated by TASK-029), `docs/HANDOVER.md`, `docs/CHANNEL.md`,
`docs/STORYBOARD-PLAYBOOK.md`, `docs/claude-project/LESSONS-EP01.md`, `docs/claude-project/LESSONS-EP02.md`,
`docs/claude-project/ENGINE-CAPABILITIES.md`, `docs/reports/pipeline/REPORT-029.md`, every `docs/reports/**/REPORT-*-feedback.md` (newest wins),
EP02 scripts in `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\script\` (format and tone to copy).
Plan from Claude chat (2026-12-16): "EP03 Caching strategies: outline and script plan" (this file holds everything needed).

## Goal (Gate A of the 3-gate flow)

Part A: scaffold EP03, BRIEF, `episode.yaml`, all 13 script drafts. Part B: build the one new visual (`CacheFlow`), voice and
render a full-size preview of S04, S06, S09, and run the fresh-eyes check. Gate A ends when the user says **"preview OK"**
(and gives script edits). Use `docs/tasks/TEMPLATE-gate-A.md` (from TASK-029 Step 6) for the report shape. If REPORT-029 changed how Gate A is run (commands, file names), follow REPORT-029 and say where it differed.

Decisions (user + Claude chat, 2026-12-16):
- Topic: **Caching strategies** (hit/miss, cache-aside, stale data + TTL + invalidation, write-through, eviction/LRU).
  Slug `ep03-caching`. Target **≈ 8 min** (≈ 1,200 narration words + 3 think-holds).
- Hook framing: **a flash-sale product page.** Everyone asks the database the same question; a cache makes it fast;
  then the price changes and some shoppers still see the old one.
- One running example the whole episode: product **"shoe"**, price **$40 → $35**. Keys are short names (`shoe`, `hat`, `bag`, `cap`).
- Write-back: **one sentence in S07 only** ("fast, but data can be lost if the cache dies"). Cache stampede: **one sentence in S10**.
- Series defaults: `look: crisp`, Kokoro `af_heart` speed 1.0, US spelling, audience US + Canada, a **Recap chapter** in
  `episode.yaml`, outro with the free PDF guide line + pill before like/share/subscribe, `guide_title` = YouTube title.
- **No burned-in captions** (Asiri, 2026-12-17, all episodes from EP03): every scene spec sets `captions: off` (the kit default is still on). The YouTube CC `.srt` is the only caption track (`export.mjs` builds it with captions off since TASK-027B). If the scaffold/template does not set this yet, set it there.
- Visual rule from EP02: **one simple fixed picture** (App → Cache → Database) reused in every chapter; only the cache's
  slots and the moving request change. No new metaphor per scene.


# Part A — episode and scripts

## A1 — scaffold

`python tools/studio.py new ep03-caching` → `D:\my-works\video-lab\explainer-episodes\ep03-caching\` (check that `look: crisp` is set).

## A2 — BRIEF.md

Fill the template like EP02's BRIEF. Audience as in `docs/CHANNEL.md` §2; assumes EP01 (servers, load balancer) and EP02 (cache servers) are known but not required.
Learning goals (viewer can, after watching):
1. Explain what a cache is, why it is fast, and what a hit and a miss are.
2. Walk through cache-aside (lazy loading): check the cache, on a miss read the database and fill the cache.
3. Explain stale data and the two everyday fixes: a time to live (TTL) and deleting the cache entry on write.
4. Explain write-through and how it differs from cache-aside (fresh cache, slower writes); know write-back exists and its risk.
5. Explain why a cache must evict and trace LRU (least recently used) on a small example.
6. Answer three typical interview questions on caching.

Must avoid: vendor deep dives (Redis, Memcached, CDNs only as examples); unverified numbers — timings on screen are
**toy numbers, labelled "toy numbers"** (cache 1 ms, database 50 ms); counts only from the simulation ("hits 3 / 4");
coral for anything that is not a real failure (a miss, an evicted or a stale entry is **neutral grey**, e.g. `MISS`, `OLD`).

## A3 — episode.yaml

From the template. `title: Caching Strategies`, `guide_title: "<title chosen by the user>"` (placeholder until the user picks;
candidates in REPORT questions), `target_minutes: 8`, `look: crisp`, voice exactly as EP02 (`af_heart`, speed 1.0, `sentence_pause: 0.55`,
`pause_per_sentence: true`, `clause_pause: 0.1`), `channel` as EP02, `bgm` = EP02's bed unless the user picks another.
Chapters (quote `"no"`):

| no | title | scenes |
|---|---|---|
| 01 | Why cache | S03–S04 |
| 02 | Reading: cache-aside | S05 |
| 03 | Stale data | S06 |
| 04 | Writing: write-through | S07 |
| 05 | When the cache is full | S08–S09 |
| 06 | In the real world | S10 |
| 07 | Interview corner | S11 |
| 08 | Recap | S12 |

## A4 — script drafts `script/S01…S13`

One file per scene (HANDOVER §3 format, like EP02). Narration exactly as spoken, one idea per sentence, plain words,
numbers as spoken. Add `> visual:` and `> onscreen:` hints. Word targets ±15 %.

| Scene | Ch | Narration idea | Words | Visual hint |
|---|---|---|---|---|
| S01 Hook | – | Flash sale. Thousands of shoppers open the same product page; the database answers the same question again and again and slows down. Add a cache: pages are instant. Then the price drops to $35, and some shoppers still see $40. Why, and how do big apps handle it? | 75 | Many clients → App → Database, DB load bar climbs; cache box slides in, bar drops; DB price changes to $35, one client still gets a "$40" tag (grey `OLD`) |
| S02 Intro | – | silent (`audio: none`) | 0 | Logo sting card |
| S03 The slow trip | 01 | Every page view asks the database. The database is far and does real work (disk, query). A cache is a small, fast store close to the app that keeps answers you already got — like a fridge at home vs. a trip to the store. | 100 | The fixed picture appears: App · Cache · Database. Request goes to DB and back, toy chip "50 ms"; cache box lights up; toy chip "1 ms". Label "toy numbers" |
| S04 Hit and miss | 01 | If the answer is in the cache: a hit, fast. If not: a miss, go to the database. The share of hits (hit ratio) decides how much the cache helps. | 100 | 4 requests: shoe (miss), shoe (hit), hat (miss), shoe (hit); counter "hits 2 / 4"; misses tagged grey `MISS` |
| S05 Cache-aside | 02 | The most common pattern. App checks the cache; on a miss it reads the database, puts the answer in the cache, then returns it. The cache only fills with what people ask for (lazy loading). A brand-new or restarted cache is empty (cold), so the first requests are slow. | 120 | Numbered steps 1–4 appear on the arrows as spoken; shoe card drops into a slot; empty cache → "cold" tag |
| S06 Stale data | 03 | The shop drops the price in the database to $35. The cache still holds $40: stale data. Fix 1: a time to live — each entry expires after a set time, then the next read misses and loads $35. Fix 2: when you write to the database, delete the cache entry, so the next read loads fresh data. | 120 | DB value flips to $35; cache card keeps $40, grey `OLD` tag; TTL ring on the card empties → card fades → next read misses → $35. Replay: write → card deleted at once |
| S07 Write-through | 04 | Instead, write to the cache and the database together. The cache is always fresh. Cost: every write does two writes, and you may cache things nobody reads (so keep a TTL). Write-back: write to the cache now, the database later — fast, but data can be lost if the cache dies (one sentence). | 110 | Write token splits into two arrows; both values become $35 together; small chip "2 writes"; write-back = one dashed delayed arrow |
| S08 Full cache | 05 | Memory is small and costs more, so a cache holds only so many items. When it is full and a new item arrives, something must leave: eviction. Which one? The common answer is LRU, least recently used. | 90 | Cache with 3 slots fills: shoe, hat, bag; 4th item waits at the door; "full" tag; slots show a recency order (newest on the left) |
| S09 LRU | 05 | Walk-through: cache holds 3; read shoe, hat, bag; read shoe again (moves to front); read cap → miss, cache full → the least recently used, hat, leaves. Other choices exist: least frequently used, or simply oldest first (one sentence). | 120 | Slots reorder on each read; "LRU" pointer under the last slot; on cap, hat slides out grey, cap enters front |
| S10 Real world | 06 | Caches are everywhere: your browser, a CDN near you, the app's own memory, a shared cache server like Redis or Memcached. Many cache servers? EP02's consistent hashing picks one. Watch for a hot key expiring: many misses at once can hit the database together (stampede); let one request refill it while the others wait. | 120 | CompareTable cache-aside vs write-through (rows: who fills the cache · fresh after a write · write speed · wasted space) with focus row; or a short row of cache locations |
| S11 Interview | 07 | Three questions, each with a think-hold and a model answer (below) | 170 | FlipCards ×3, 90 f holds, one visible beat per answer sentence |
| S12 Recap | 08 | Six ticks: what a cache is (hit/miss), cache-aside, stale + TTL/invalidate, write-through, LRU, where they live | 70 | StepList checklist |
| S13 Outro | – | "That's caching, from …" + free PDF guide line + like/share/subscribe, same pattern as EP02 S13 | 50 | Outro card with the timed "Free PDF guide ↓" pill |

Interview questions (S11):
1. "Cache-aside or write-through: when would you pick each?" — cache-aside for read-heavy data where a short staleness is OK; only requested data is cached. Write-through when reads must see fresh data right after a write; writes cost more.
2. "How do you stop users from seeing stale data?" — a TTL as a safety net, plus deleting (not updating) the entry when the data changes; accept a small window or use write-through for data that must be fresh.
3. "A cache holds 3 items. Reads: A, B, C, B, D. With LRU, what gets evicted?" — A. B was read again, so A is the least recently used when D arrives. (Hand-checkable; differs from the S09 example on purpose.)

Script rules:
- Pace check: total ≈ 1,200 words; report words per scene.
- Speak "TTL" as "time to live" the first time, then "T T L" if it sounds clear; "LRU" as "L R U"; "CDN" as "C D N". Flag any word that may need a lexicon entry (`docs/VOICE.md`).
- Empty-stage lint (LESSONS-EP01/EP02): each sentence in S04–S11 must give the picture a new beat; write it in the `> visual:` line.
- S11 answers: one short sentence per visible beat.


# Part B — CacheFlow prototype

## Why

ENGINE-CAPABILITIES: NetworkGraph can draw a `cache` node but has **no cache data-flow simulation**. EP03's chapters 01–05
(S03–S09) all need one picture of a request going App → Cache → (Database) → back, with the cache's contents visible.
EP02 lesson: the first ring was too hard to follow. So this view must be **very simple**, judged **with voice**, and passed
by a **fresh-eyes check** before we storyboard the whole episode.

## Design (one fixed layout for every scene)

Three boxes left → right: **App** · **Cache** · **Database**. Same place in every scene, no camera tricks needed.
- **Cache** = a row of slots (design: 3; allow 1–5). Each slot is a card `key · value` (e.g. `shoe · $40`). Order = recency
  (most recently used on the left). Empty slots are dashed outlines.
- **Database** = a small table of `key · value` rows (the source of truth). A value change animates in place (`$40 → $35`).
- **Request** = one token (the key name) that travels the arrows. **Hit:** stops at the cache, the card pulses, token returns
  with the value. **Miss:** a grey `MISS` tag, token continues to the database and back, the value card drops into a slot.
- **Toy timing chips** next to the arrows ("1 ms", "50 ms") with a small label **"toy numbers"** once per scene (`timing: true|false`).
- **Counter** "hits N / M" (top of the cache box), numbers from the sim, final number shows on the word that says it (as HashZones `counter`).
- **Stale:** when the database value changes and the cache still holds the old one, the card gets a grey `OLD` tag (not coral).
- **TTL:** a thin ring around a card that empties over `ttl` (scene-time, can be shortened for the video); at zero the card fades out.
- **Invalidate:** a write event that deletes the card at once (card fades with a small "deleted" label).
- **Write-through:** a write token splits into two arrows, cache and database update together; chip "2 writes".
- **Write-back** (one sentence only): cache updates now, a dashed arrow to the database arrives later (`delay`).
- **Eviction:** when a new card needs a slot and the cache is full, an "LRU" pointer sits under the last slot; that card slides out
  grey to the right and the new card enters on the left. Policy prop `evict: lru` (only LRU needed now; keep the sim open for `fifo`).
- **Step numbers** (S05): optional `steps[{no, edge, at}]` puts 1–4 on the arrows as spoken.
- Coral only for real failure (none planned in EP03). Teal for a hit pulse, grey for miss/old/evicted. Crisp look aware (`useCrisp()`).


## B1 — simulation `cache/simulate.ts`

Pure, deterministic, unit-tested. Input: `slots`, `evict`, `ttl?`, `db{key: value}`, `cache_init[]`, `events[]` in order:
`read{key}`, `write{key, value, mode: cache_aside_delete | write_through | write_back | db_only}`, `expire{key}` (or TTL by time).
Output per event: hit/miss, value served, cache contents + recency order after, evicted key, stale keys, counters.
Tests must cover: the S04 sequence (shoe miss, shoe hit, hat miss, shoe hit → hits 2 / 4), the S09 LRU trace
(cap 3: shoe, hat, bag, shoe, cap → **hat** evicted), the S11 question (cap 3: A, B, C, B, D → **A** evicted), and S06
(db shoe $40 → $35 with no invalidation → next read serves **$40** and is stale; after delete → next read misses and serves **$35**).

## B2 — component `CacheFlow` + schema + story checks

Register `CacheFlow` as a `custom` component with a schema entry (strict), `resolveCustomProps`, `timeline()` for the
empty-stage lint, and tests. Props (word-anchored `at`, never frames): `slots`, `evict`, `db`, `cache_init`, `events[{id, at, kind, key, value?, mode?}]`,
`counter{at}`, `timing`, `steps[]`, `ttl{key, at, until}`, `focus[{part: app|cache|db, at}]`.
`expect:` checks (fail the build if the picture would teach something wrong): `hits{min, max, window}`, `served{event, value}`,
`evicted{event, key}`, `cache_has{key, value, window}`, `stale{key, window}`.

## B3 — voiced preview (3 scenes)

Voice **only S04, S06 and S09** with the episode settings (speed 1.0), align, write their scene specs with `CacheFlow`,
and render a full-size preview (the default draft since TASK-029; never `--quick`, LESSONS-EP02) `renders\preview\ep03-cacheflow-preview.mp4` with **no burned-in captions** (`captions: off`).
Run all checks (schema, anchors, `expect:`, lints) and list warnings.

## B4 — fresh-eyes check (LESSONS-EP02)

Give a subagent **only frames** of the preview (every 3 s, no script; the video has no captions) and ask it to explain, in
5 sentences, what a cache hit/miss is, what went wrong with the price, and which item was evicted and why. Paste its answer
in the report. List every confusion point it names and what you changed (one fix round allowed; re-render after).


## Step C — self-check, docs, commit, cleanup

1. Check front matter (ids S01–S13, no gaps, chapters 1–8 exist, S02 `audio: none`). Voice only S04, S06, S09 in this gate.
2. Run `studio review ep03-caching` for the preview (review page). Write `renders\review\watch.md`: timestamps of the moments the user should look at (each new CacheFlow beat, every fresh-eyes fix). The user's notes go in `renders\review\NOTES.md` (create it empty with a short header).
3. `docs/claude-project/ENGINE-CAPABILITIES.md`: add the `CacheFlow` row and its `expect:` checks; remove the cache "no data-flow simulation" gap note.
4. `docs/README.md`: TASK-030 row and an EP03 line.
5. Commit as `TASK-030: EP03 gate A (scripts + CacheFlow preview)`. The episode folder is outside git. Do not push.

## REPORT-030 must include

1. Files created/changed (absolute paths), test results, check/lint output.
2. Word count per scene and total, estimated minutes at speed 1.0; narration choices that differ from the plan, with the reason; words that may need a lexicon entry.
3. The fresh-eyes answer verbatim, the confusion points, and the fixes.
4. Anything in S04/S06/S09 narration that had to change to fit the picture.
5. **For you to verify**: short — the review page path, `renders\review\watch.md` (timestamps, not a long list), `script\` folder, `episode.yaml`. Absolute Windows paths.
6. **Cleanup** (sizes listed before deleting temp renders/frames).
7. Questions — include the title pick: (a) "The Speed Trick Every Big App Uses (and Its Catch)" (Claude chat's pick),
   (b) "Why Fast Apps Sometimes Show You Old Data", (c) "Your Database Is Too Slow. Here's the Fix."

Gate A: stop. The user reads the scripts and watches the preview, then says "preview OK" (or asks for a simpler variant, as in EP02 TASK-021).
Next: TASK-031 = Gate B (full voice, storyboard all 13 scenes, full-size draft via `studio make ep03-caching --until draft`; the companion guide is written in chat meanwhile). Then TASK-032 = Gate C (fixes, final export, upload package, thumbnail, publish guide to https://uncodedev-org.github.io/ep03/).
