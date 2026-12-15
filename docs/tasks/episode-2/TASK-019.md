# TASK-019 — EP02 Consistent Hashing: scaffold, BRIEF, episode.yaml, script drafts

Status: todo — run next · Depends on: REPORT-018 (v8 = EP01 upload candidate) · Report: `docs/reports/episode-2/REPORT-019.md`

Read first: `CLAUDE.md`, `docs/README.md`, `docs/HANDOVER.md`, `docs/CHANNEL.md`, `docs/claude-project/LESSONS-EP01.md`,
`docs/claude-project/ENGINE-CAPABILITIES.md`, every `docs/reports/**/REPORT-*-feedback.md` (newest wins).
Plan approved by the user in Claude chat (2026-12-15): "EP02 Consistent hashing: outline and script plan".

## Goal

Start EP02 on disk: scaffold the episode, write the BRIEF and `episode.yaml`, and draft all 13 scene scripts for
the user to review. **No engine work, no voice, no storyboard, no render in this task.** HashRing is TASK-020.

Decisions (user, 2026-12-15):
- Topic: **Consistent hashing**. Slug `ep02-consistent-hashing`. Target **≈ 8 min** (≈ 1,200 narration words + 3 think-holds).
- Hook framing: **cache servers** (adding one cache server remaps almost every key → misses → database overload).
- Replication ("store each key on the next servers clockwise"): **one sentence in S10 only**; a full episode later.
- Keep S08 (uneven arcs) — it motivates virtual nodes.

## Step 1 — scaffold

`python tools/studio.py new ep02-consistent-hashing` → `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\`.

## Step 2 — BRIEF.md

Fill the template. Audience as in `docs/CHANNEL.md` §2.
Learning goals (viewer can, after watching):
1. Explain why `hash mod N` moves almost every key when N changes, and why that hurts caches and sticky sessions.
2. Describe the hash ring: servers and keys hashed onto one circle; a key goes clockwise to the next server.
3. Show that adding or removing a server only moves the keys on one arc (about 1/N of them).
4. Explain why a plain ring is uneven and how virtual nodes fix balance and give bigger servers more load.
5. Name where it is used (distributed caches, partitioned databases, load-balancer session affinity) and what it does not fix (hot keys).
6. Answer three typical interview questions on it.

Must avoid: vendor deep dives (products only as examples); unverified numbers or percentages — only toy counts the
simulation computes ("moved 3 of 4"); a toy hash on screen is labelled "toy hash" (EP01 D7); telling servers apart by hue
(coral = failure only).

## Step 3 — episode.yaml

From the template. `title: Consistent Hashing`, `target_minutes: 8`, Kokoro `af_heart` speed 1.0 (same settings as EP01),
`channel` as EP01, `bgm` = EP01's bed (`calm-lofi-ambient`, same `loop_start/loop_end`) unless the user picks another.
Chapters (quote `"no"`):

| no | title |
|---|---|
| 01 | The problem |
| 02 | The ring |
| 03 | Servers come and go |
| 04 | Virtual nodes |
| 05 | In the real world |
| 06 | Interview corner |

## Step 4 — script drafts `script/S01…S13`

One file per scene (HANDOVER §3 format). Narration exactly as spoken, one idea per sentence, plain words for native
English speakers, numbers as spoken. Add `> visual:` and `> onscreen:` hints from the table. Word targets are ±15 %.

| Scene | Ch | Narration idea | Words | Visual hint |
|---|---|---|---|---|
| S01 Hook | – | You add one cache server to handle more traffic. Almost every lookup now misses, and the database takes the whole load. What went wrong? | 70 | Clients → 3 cache servers; a 4th joins; most key markers turn lost; misses flood one database |
| S02 Intro | – | silent (`audio: none`) | 0 | Logo sting card |
| S03 mod N | 01 | Callback to EP01 IP hash: toy hash `mod 3`. One server leaves → `mod 2` → 3 of 4 keys move although their server is fine. | 110 | EP01 S09 layout; hash chip `mod 3` → `mod 2`; "moved 3 / 4" |
| S04 The ring | 02 | Bend the hash range into a circle. Hash each server onto it. | 100 | Number line 0–99 curls into a ring (toy hash); 3 servers land on their points |
| S05 Lookup | 02 | Hash the key, land on the ring, walk clockwise to the first server. That server owns the arc behind it. | 100 | Keys land; clockwise sweep to the owner; arcs tinted per owner |
| S06 Remove | 03 | A server dies. Only its keys move, to the next server clockwise. Everyone else stays. | 110 | Crash (coral); arc merges into the neighbour; only those keys glide; "moved 2 / 12" |
| S07 Add | 03 | A new server takes part of one neighbour's arc. About one in N keys move, not almost all. | 90 | New server splits one arc; contrast with `mod N` |
| S08 Uneven | 04 | With few servers, random points give uneven arcs. One server can own half the ring. | 90 | Arc lengths + load bars; one bar much higher |
| S09 Virtual nodes | 04 | Give each server many points. Arcs average out. A bigger server gets more points, like weighted round robin. | 120 | Each server splits into 4–8 markers; bars level out; one server gets double |
| S10 Real world | 05 | Used by distributed caches, partitioned databases, LB session affinity. Many systems also copy each key to the next servers clockwise (one sentence). Costs: a sorted lookup structure, moving data on change. Does not fix hot keys. | 120 | CompareTable `mod N` vs ring with focus row |
| S11 Interview | 06 | Three questions, each with a think-hold and a model answer (below) | 170 | FlipCards ×3, 90 f holds |
| S12 Recap | – | Five ticks, one per learning goal 1–5 | 70 | StepList checklist |
| S13 Outro | – | Same CTA pattern as EP01 S15 ("That's consistent hashing …") | 45 | Outro card |

Interview questions (S11):
1. "Why not just use `hash(key) mod N` to pick a cache server?" — when N changes almost every key remaps; the cache goes cold and the database takes the load. A ring moves only one arc.
2. "What are virtual nodes, and why do you need them?" — many points per server even out the arcs; more points = weighting; a failed server's load spreads over many neighbours.
3. "Does consistent hashing solve hot keys?" — no; one popular key still lands on one server. Replicate that key, cache it locally, or split it.

Script rules:
- Pace check: total words ≈ 1,200; report words per scene.
- Write respellings only if needed for Kokoro (lexicon / `say:`), as in `docs/VOICE.md`. Flag any word you are unsure about.
- Plan for the empty-stage lint (LESSONS-EP01): each sentence in S06–S11 should give the picture a new beat. Note in the
  `> visual:` line what changes on each sentence.
- S11 answers: one short sentence per visible beat (EP01 S13 had 6–13 s quiet stretches).

## Step 5 — self-check (no voice yet)

Run `python tools/studio.py intake ep02-consistent-hashing --allow-missing-audio` only if it validates front matter without
audio; otherwise check front matter by hand (ids S01–S13, no gaps, chapters exist). Do not run `voice`.

## Step 6 — docs, commit, cleanup

1. `docs/README.md`: add the TASK-019 row and the EP02 line.
2. Commit as `TASK-019: EP02 scaffold + task`. The episode folder is outside git. Do not push.

## REPORT-019 must include

1. Files created (absolute paths).
2. Word count per scene and total, estimated minutes.
3. Any narration choices that differ from the plan, with the reason.
4. Words that may need a lexicon entry.
5. **For you to verify** (absolute Windows paths): `BRIEF.md`, `episode.yaml`, `script\` folder.
6. **Cleanup** section (expected: nothing to delete).
7. Questions.

Gate: stop. The user reviews the scripts. Next: TASK-020 = HashRing component spike (gaps G1 + G2 from the plan), then voice/intake/align/storyboard.
