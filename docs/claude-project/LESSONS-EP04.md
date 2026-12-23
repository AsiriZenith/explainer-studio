# LESSONS — EP04 Database Replication (TASK-035)

New rules that came out of this episode. The way of working is still the one in `LESSONS-EP02.md` § v4 remake.

## Defaults from EP04 on
- **Outro `tail` 240 is the default from EP04 on** (Asiri, 2026-12-23): about 8 s after the voice, not 19 s. This replaces "≥ 20 s of end-screen space after the last call to action" (`LESSONS-EP02.md`).
- **The YouTube end screen is the last 20 s of the video** (YouTube's maximum), so it now starts while the voice still says like, share and subscribe. The right side (x ≥ 1200) must therefore be free for the whole 20 s: check it on stills, not only on the last frame.

## Story and picture
- **Same places, new names.** The writer is on top and the two copies are below, in the notebook picture and in the app picture. "Maya = Primary" then needs no explanation. Fresh eyes called the copy scene "the best teaching step".
- **Answer the hook in words.** The picture showed the only order 10 on the dead primary, but nothing said so. The tag "only the old primary had order 10" fixed it. If the hook asks a question, its answer needs words on screen.
- **A "what if" scene needs its label from start to end.** S10 uses order 10 again with another outcome. A reset is not enough: the "what if…" label stays on the whole scene.
- **Two endings start from the same moment.** The bad and the good ending of S10 both start at the network cut, so the viewer sees that only the vote is different.
- **Say which mode is on.** "Not lost" in the quick check was followed by a lost order in S09. The label "don't wait" at the start of S09 removed the contradiction.
- **Name every box and every number.** An unnamed box on the GitHub map and a bare "43 s" were not understood; "Old primary" and "link down 43 s" were.
- **A cut line is dashed.** A zigzag was read as a heartbeat.
- **Colour follows the role:** when a replica takes over, its card changes to the primary's blue. Coral only for the dead database and the two different orders with the same number; a late row is a grey dashed gap.
- **Be exact about real companies.** GitHub said no user data was lost, so nothing on screen or in the description may suggest it.

## Engine
- **Simulate, do not place.** `replication/simulate.ts` computes every row, and the `expect:` checks pin each claim to a word ("Replica 1 has 1–9 at the crash"). A wrong picture fails the build.
- `reset{to}` in `ReplicaFlow` goes back to the state after an earlier event: use it for "the same moment, another choice".

## Voice
- "read" in the past tense, asynchronous, PostgreSQL, RDS, failover and 2018 need `lexicon.yaml` entries.
- Whisper writes "rights" for "writes", and sometimes hears an extra word at the end of a long scene. Check a shorter clip first; if that is clean, use `asr:`. A person still has to listen once.

## Pipeline
- **A final render always renders every scene** (other quality settings than the draft; 25 minutes here). A small change at approval, like the outro `tail`, therefore costs no extra time: no second draft is needed.
- **The guide has to be pushed by Asiri before upload day.** Claude Code prepares `uncodedev-guides` at Gate B but never pushes; check the link for HTTP 200 at Gate C.
- Thumbnail pictures go in `youtube\thumb-src-N.png` in the episode folder, before Gate C if possible.
