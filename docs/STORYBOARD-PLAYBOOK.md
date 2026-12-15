# STORYBOARD PLAYBOOK — how Claude proposes a storyboard from the user's script

This is what every "storyboard this episode" task follows. The user is the creative director: **Claude proposes, the user approves**
(CLAUDE.md rule 7). No Remotion code, no `studio build` of a scene that is not listed in `storyboard/APPROVED` (draft builds with `--draft` are for review only).

## 1. Inputs (read all of them first)

| Input | Where | What you take from it |
|---|---|---|
| Script | `<ep>/script/SNN-*.md` | the narration (it IS what is spoken), `> visual:` / `> onscreen:` hints, chapter per scene |
| Brief | `<ep>/BRIEF.md` | audience, learning goals, must-avoid |
| Manifest | `<ep>/episode.yaml` | chapters (→ hue + labels), series line, voice note |
| Alignment | `<ep>/build/alignment.json` + `alignment.md` | word timings. **The only timing source.** Read `alignment.md` for mismatches before designing on a scene. |
| Intake | `<ep>/build/intake.md` | scene lengths, pace, silences (a 7 s pause is a design decision: think-hold or a bad take?) |
| Decisions | `docs/reports/**/REPORT-*-feedback.md` (newest wins), `<ep>/storyboard/decisions.md` | approved looks, levels, rules |
| Craft manual | `vendor/video-shotcraft/references/` (read-only) | shot cards, aesthetic rules, sound design, final review |

Run `studio intake` and `studio align` first. (generated audio: `studio voice` first, and its speech check must pass; see `docs/VOICE.md`). If either reports errors, stop and tell the user (regenerate audio / fix script) — never design on top of a mismatch.

## 2. Kit catalog: scene types and when to use each

| `type` | Use it for | Needs | Notes |
|---|---|---|---|
| `intro` | the episode title card (silent, `audio: none`) | props: subtitle, topics (1–4); series/title/episode/runtime come from episode.yaml | 170 f fixed; series hue; one per episode |
| `chapter` | a stand-alone chapter title card (rare: most chapters open *inside* their first scene) | `chapter` | title rises → demotes to the "NN / TITLE" label |
| `graph` | anything that is **a system behaving**: clients/LB/servers, algorithms, failures, health checks, failover | `algorithm`, `traffic`, optional `camera`, `show`, `badges`, `key_text`, `trace`, `expect` | NetworkGraph + GraphCamera. The first scene of a chapter automatically gets the title→label demote + content growth; later scenes carry the label (+ optional `sub`). |
| `custom` | a visual no other type covers (comparison table, code, chart) | a **kit component** registered in `packages/kit/src/custom/registry.ts` | build the component in `packages/kit` first (props-driven, tested, from a shot card per CLAUDE.md rule 5). Never code in the episode folder. |

**HashZones (EP02 consistent hashing)** — `custom: HashZones` draws the hash ring as a pie. Use at most 3 servers named + 1 counter + the caption, one idea per beat, 8 unnamed key dots, ≤ 4 points per server (exception: the weight beat). Anchor every number to the word that says it (`counter.at` = "three", not the sentence start); name the key dot once (`key_label`), label the seam once (`seam_label`), trace the owner's arc on the rim while the voice says "from the previous server up to itself" (`pulses: [{at, server}]`), and add `expect:` (`keys_moved`, `mod_n_moved`, `owner_of`, `arc_share`) so the picture cannot contradict the narration. Do not show totals the narration contradicts (hide `bars` with `bars.off`). Pair it with `show.moved_counter` + `expect.keys_moved` on the NetworkGraph scenes S01/S03.

If a scene needs something the kit lacks, **say so in the proposal** (a "Gaps" list) instead of faking it with a graph. The kit is built just-in-time: a gap becomes a task once the storyboard is approved.

Graph vocabulary (see the annotated example in `docs/reports/episode-1/REPORT-008.md` §Spec schema and `packages/kit/src/spec/schema.ts`):
nodes (BASE catalogue c1–c3, lb, s1–s3, or your own), `enter` (cascade / materialize / fade), `move`, `scale`; edges (`draw`, `remove`, `stagger`);
`traffic` (single requests or runs; `service`, or `service_until` an anchor); `state_events` (crash / recover / slow); `health_checks`;
`camera` (focus + zoom ≤ 1.35 + dim); `badges`; `key_text` (marker stroke under one word); `trace` (ring around a node); `show` (counters, service rings, tags, load bars, health…);
`sfx` (pop · tick · whoosh · pen · swell); transitions (`cut`, `crossfade`, `mask-wipe` out of a node).

## 3. Anchors: words, never frames

Every `at:` is a phrase of the scene's narration (first occurrence), optionally `"phrase @+12"` frames later, or `{phrase, occurrence: 2, offset: -6}`.
Reserved: `scene_start`, `scene_end`, `demote`, `transition_out`, `landings` (sfx), `sim:<request id or tag>.<start|decision|arrival|done>±N`.
Rules of thumb:
- Anchor on the **first word of the thing being said**, not a word later; the picture should land with (or ≤ 6 f before) the word.
- Pick phrases long enough to be unique ("That's the load balancer's job", not "That's"). `build/timeline.md` shows which word each anchor resolved to and flags "first of N matches".
- Events that follow the story ("when it frees up") hang off the simulation: `service_until: "When it frees up @-12"` makes the slow request end just before the words.
- Never type a frame number. If the VO is re-recorded, re-run `align` + `build`: every beat moves with its word.

## 4. Energy budget, camera, chapter tint, SFX (decided rules — WORKFLOW.md + feedback reports)

- **Energy:** ≤ 1 big move per scene; ≤ 3 full-frame impacts per episode (the mask-wipe is one); no slam/impact cards; recurring scene types are good (series identity) but no move repeated back-to-back.
- **Holds:** key information ≥ 1 s still after it lands; every scene ends with ≥ 0.5 s rest (`tail` ≥ 30 f; 60–80 f before a transition).
- **Camera:** ≤ 1 move per sentence; zoom ≤ 1.35; moves ≥ 12 f (eases only); every push needs a release (`focus: all`) before the narration moves on — hold a push only while the pushed thing is the subject (S04: released at "and clients only ever see one address"). Captions stay outside the camera layer (nodes never below y 860).
- **Chapter tint:** only the background glow/orb hue changes per chapter (`CHAPTER_HUES`, no coral/red/orange); intro and recap use the series hue; change only at chapter boundaries. Check contrast on stills at every hue; watch muted gold (ch. 05) on the full episode.
- **Colour semantics:** teal = active/healthy, blue = structure, coral = failure only. Shape/icon/text carry meaning too.
- **SFX:** approved set and levels (pop, tick, whoosh, pen, swell). The same sound for the same job every time (`whoosh @ demote` for every chapter title; `tick @ landings first=3`; `pop` for a node arriving; `pen` for a trace ring; `swell` for the intro). SFX levels are not to be changed without the user. The BGM bed ducks ≈ 14 dB under VO and holds through gaps < 2 s (kit `BgmBed`).
- **Captions:** sentence captions on by default; karaoke only on a scene's one key sentence (exact text, punctuation included).
- **Text:** ≥ 32 px effective; never show the narration twice (captions carry it).

## 5. `expect:` — story checks

The storyboard states what the picture must *show*, and the build verifies it against the simulation:
`request_to` (r8 ends up on s1), `no_request_to` (nothing reaches s1 between the slow request's decision and its completion), `no_failures`.
Write one `expect` per scene that has a claim ("new requests go to two and three"). A violated check **fails the build** — fix the traffic, the algorithm or the narration timing, never the check.

### HashRing scenes (TASK-020)

A `type: custom` / `custom: HashRing` scene draws a consistent-hash ring from a simulation (`packages/kit/src/ring/simulate.ts`): you describe the servers, keys and **events**, never positions or counts.
- **Toy hash:** 0–99, `toyHash(name)` (FNV-1a + murmur finalizer, mod 100). The centre of the ring says "toy hash" (EP01 D7). A server's *shown* label may differ from the string that is hashed (`hash_name`).
- **Owner rule:** first point clockwise from the key's hash; a key on a point belongs to it; 99 wraps to 0. `mod N` is computed on the same keys for the comparison strip.
- **Beats** (each anchored to a word): `curl` (line → ring), per-server `at` (point lands), `keys_at`, `arcs: {at}` (owner tint), `lookups` (sweep, then the key is tagged), `resolve_all`, `events` (crash: coral ✕ + fade + recolor wave + gliding tokens + "stay" pulses; join: pop + split; setVnodes: points pop; keep events ≥ 90 f apart), `bars`, `moved`, `mod_n`.
- **Rules:** identity is **shape + name** (never hue); coral only for a crashed server; keep ≤ 12 keys with labels (use `key_labels: false` for denser rings); with vnodes ≥ 8 per server only the first point is named.
- **Numbers in the script must come from the sim.** Write the claim as an `expect:` (`keys_moved`, `mod_n_moved`, `owner_of`, `arc_share`): a wrong sentence fails the build. `ring-scenario-report.mts` (kit scripts) prints the numbers.
- **Free layout:** the ring sits left (centre x 620); the right half (x ≥ 1210) holds the bars / counter / mod N strip; nothing below y 860; the right 700 px of the last scenes stay free of end-screen elements.

### New custom component → add `timeline()` (TASK-018)

The empty-stage lint (warns when narration runs and nothing on screen changes for > `lint.empty_stage_s`, default 3.0 s) cannot see inside a custom component.
So a component in `packages/kit/src/custom/` exports `timeline(props, fps, sceneFrames) → Array<{ from, to }>` (type `CustomTimeline`, `custom/timeline.ts`):
the scene-relative frame windows in which something appears, moves or changes (an entrance, a flip, a tick, a focus change; not a slow drift).
Register it in `CUSTOM_TIMELINES` (`custom/registry.ts`). Without it the lint falls back to reading `at`-like numeric props, which misses `focus` / `flip`-style names
and over-reports quiet stretches. The kit test `timeline.test.ts` fails if a registered component has no `timeline`. Graph overlays export their own (e.g. `TraceCallout`).

## 6. Sequence of work

1. `studio intake` / `studio align` clean? (else stop, report.)
2. Read the script + brief; list per scene: the one idea, the chapter, the type, the big move (energy budget), the key phrase, the gap (if any).
3. Draft **`storyboard/SNN-slug.md` per scene**: short human notes (what the viewer should understand/feel, big move, on-screen text) + one ```` ```scene ```` YAML block.
   Cheap check while drafting: `python tools/studio.py build <ep> --draft [--scenes S03,S04]` — a bad anchor/typo/violated story fails with the scene id and the narration text.
4. `storyboard/README.md` index (scene, type, chapter, big move, energy-budget count) and `storyboard/decisions.md` (what you chose and why).
5. Run the checks: energy budget counts, every anchor resolves, every `expect` passes, `timeline.md` reads sensibly (no two big moves within 3 s; no scene without a rest).
6. Render a **vertical slice** of 2–3 representative scenes (`--scenes`) + stills (`remotion still … Scene-SNN`) for the user.

## 7. The gate

- Deliver: the storyboard folder, `build/timeline.md`, the slice render and stills, and a **Gaps** list (kit items needed), plus open questions.
- **Ask the user** (only what you cannot decide from the feedback reports): which scenes get the single big move; any scene whose idea you could not state in one sentence (script problem?); chapter order/hues if the episode adds a chapter; BGM choice if a new bed is wanted.
- The user approves **per scene**: `storyboard/APPROVED` lists approved scene ids (one per line, or `all`). Only listed scenes build without `--draft`; then kit gap tasks, `studio render`, `studio export`. After you edit an approved scene's spec, ask for re-approval (it stays listed until the user removes it; say so). Claude does not write this file unless the user tells it to.
- Do not start the next task on your own (CLAUDE.md rule 4).
