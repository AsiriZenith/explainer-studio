# tools/legacy-ep01 — EP01 storyboard tooling (scratch, not production code)

> **TASK-006:** this folder is CODE ONLY. The data files listed below (`narration.txt`, `frags.md`, `vo.json`, `timing*.json`,
> `sim*.json`, `scenarios.json`, `*.out`) now live in `<episodes dir>/ep01-load-balancer/legacy/`, `script.md` is generated into
> `<episode>/legacy/script.md`, the storyboard into `<episode>/storyboard/`. Every script resolves them through
> `tools/lib/episodes_dir.py` (env `EXPLAINER_EPISODES_DIR`; `regen.py --episode-dir P` for another folder). `vo.json` now maps
> each scene to `{wav, serve}` (WAV path inside the episode, path the studio serves it at). Where the text below says "this
> folder" for data files, read `<episode>/legacy/`. Regen output is byte-identical to the pre-move run.

These scripts generate EP01's `script.md` and `storyboard/` from two hand-written sources, so
every word count, frame number and episode time agrees across files. **Never edit the generated
files by hand.** Edit the sources and regenerate.

Python **3.12** (tested with 3.12.10). Standard library only. All paths are relative to this
folder, so the scripts run from any working directory.

## Files

| File | Kind | What it is |
|---|---|---|
| `narration.txt` | **source** (hand-edited) | One `## Sxx \| slug \| Title \| lead=N \| tail=N` block per scene. The body is the narration with inline beat markers `[B1: motion desc \|\| shot card \|\| hold]` placed before their trigger word, and `[HOLD N]` think-pauses (N frames, no VO). Beat descriptions may use the placeholders below. |
| `frags.md` | **source** (hand-edited) | One `### FRAG Sxx` section per scene: layout at scene end, on-screen text, NetworkGraph schedule, SFX, transition out, component props. Pasted under the beat list of each scene file after the placeholders are filled. **Contains no beat-derived literal**: frames are `{{Sxx.Bn}}`, simulated numbers are `{{sim:…}}`, request tables are `{{table:…}}`. |
| `timing.py` | script | `narration.txt` → `timing.json` (+ a summary on stdout, saved as `timing.out`). Rule: 12 frames per word (150 wpm @30fps). Beat frame = `lead + 12 × words_before + holds_before`. Scene = `lead + 12 × words + holds + tail`. S02 is fixed at 170f (GlowOrbIntro). |
| `timing.json` | generated | Per scene: id, slug, title, lead, tail, words, holds, frames, start, end, beats (frame, trigger word, desc, card, hold) and the clean narration text. The only source of frames for the sims and `gen.py`. A VO re-time replaces this file (see below). |
| `sim.py` | script (reference oracle) | Pure-Python reference simulator: S03 crash, S04 preview, round robin, smooth weighted RR, least connections, IP hash (with pool change + sessions), health checks. **Request start frames are read from `timing.json` beats** plus fixed offsets/spacing defined in each scenario (e.g. S08 `r5 = B4 + 36`). Writes `sim.json` and prints `sim.out`. Ends each scenario with **story checks** (see below). **TASK-003's TS `simulate()` must reproduce these exactly.** |
| `sim2.py` | script (reference oracle) | Exact per-frame sims for S01 (overload: generator-parameter search aimed at B3/B4, then a per-request trace) and S12 (LB failover). Same input rule and checks; writes `sim2.json`, prints `sim2.out`. |
| `sim.json`, `sim2.json` | generated | Structured sim output per scene: `rows` (one per request / check / pool event) and `facts` (single numbers such as `report_done`, `takeover`). `gen.py` reads only these, never the `.out` text. |
| `gen.py` | script | `timing.json` + `sim*.json` + `narration.txt` + `frags.md` → `../../episodes/ep01-load-balancer/script.md`, `storyboard/README.md`, `storyboard/S01…S15-*.md`. Renders the request tables from the sim rows. Per-scene metadata (scene type, cards, key text, energy) lives in its `M` table. |
| `scenarios.py` | script | `timing.json` + `sim*.json` → `scenarios.json`: per scene the beat frames, the narration words with start frames (captions), the VO block, and for NetworkGraph scenes the **exact sim input** the Python oracle used (nodes, layout, requests with start/service frames, state events, health-check config). The episode project and the `_kit` oracle tests import it — no EP01 frame or request list is typed in TypeScript (TASK-004). |
| `scenarios.json` | generated | See above. |
| `vo.json` | **config** (hand-edited) | Which scenes have a scratch VO WAV (paths relative to the episode's Remotion `public/`) and the placement mode. Read by `regen.py`. |
| `vo_timing.py` | script | Scratch timing + VO WAVs → VO `timing.json` (same format). Voiced scene = `lead + VO length + tail`; words/beats placed on the VO either `uniform` (scale) or `pauses` (default: speech segments from ffmpeg silencedetect, narration cut at punctuation to match them). Prints both placements per beat. Needs `ffmpeg`/`ffprobe` on PATH. |
| `timing.scratch.json`, `timing.vo.out` | generated | The pure word-rule timing before the VO re-fit, and the re-fit report (segments + uniform vs pauses per beat). |
| `regen.py` | script | **The one command.** Runs `timing.py` (→ `vo_timing.py` if `vo.json` lists scenes) `→ sim.py → sim2.py → scenarios.py → gen.py`, writes the `.out`/`.json` fixtures, stops at the first failure. `--scratch` ignores `vo.json`. |
| `retime_test.py` | script (test) | Scales one scene's beats in a *copy* of `timing.json`, regenerates into a temp folder and checks that nothing timing-derived stayed behind. |
| `timing.out`, `sim.out`, `sim2.out` | generated | stdout of the scripts (UTF-8), kept as test fixtures and for diffing. |

Not generated: `docs/episodes/ep01-load-balancer/BRIEF.md` and `storyboard/decisions.md`. Both are hand-maintained.

## Placeholders (in `frags.md` and in `narration.txt` beat descriptions)

`gen.py` fills these before writing anything. An unresolved `{{` stops the run.

| Placeholder | Becomes |
|---|---|
| `{{S13.B2}}` | scene-relative frame of beat B2 in S13 (any `Sxx.Bn`) |
| `{{S04.B2+12}}`, `{{S08.B5-24}}` | beat frame + / − a fixed offset (for things that follow a beat by a set time) |
| `{{sim:S08.report_done}}` | a fact from `sim.json` / `sim2.json` (`facts` of that scene) |
| `{{table:S08}}`, `{{table:S10.checks}}`, `{{table:S10.requests}}` | a request/check table rendered by `gen.py` from the sim rows (also S01, S04, S06, S07, S09, S12) |
| `{{RUNTIME}}` | total episode runtime as `m:ss`, rounded to the nearest second (S02's props) |

Rule: if a number in `frags.md` *is* a beat time or comes out of a sim, it must be a placeholder.
Layout pixels, sizes and scenario constants (service 60f, heartbeat every 30f, hop 18f) stay literal.

## Regenerate everything

```bash
python tools/legacy-ep01/regen.py        # from any folder
```

Dry run into a temp folder (the real docs and fixtures are not touched):

```bash
python regen.py --data <tmp>/data --episode <tmp>/episode   # <tmp>/episode/storyboard/ must exist
diff -r <tmp>/episode ../../episodes/ep01-load-balancer
```

The individual steps still work alone: `python timing.py [narration.txt] [timing.json]`,
`python sim.py [timing.json] [sim.json]`, `python sim2.py [timing.json] [sim2.json]`,
`python gen.py [episode-dir] [data-dir]`.

## Re-timing to a voiceover (TASK-004 scratch VO, Phase 5 real VO)

**Current state (TASK-004):** S04 and S08 are timed to scratch VO (`vo.json`, mode `pauses`). Add a scene to
`vo.json` when its WAV exists and run `python regen.py`; the timing, sims (story checks), `scenarios.json`,
storyboard and the episode's compositions all follow. Phase 5 can replace `vo_timing.py`'s placement with real
word-level alignment and keep the same output format.

Narration edits: change `narration.txt`, run `regen.py`. Done. Nothing is pasted by hand any more.

VO timing: produce a `timing.json` with the real beat frames (same format), then
`python regen.py --timing <that file>`. The sims rebuild the schedules from the new beats, and
the tables, props, descriptions and episode times follow.

**Story checks.** A re-time can break the story a scene tells (for example, if S08's B4 moves so far that the
slow report ends before r7, least connections would send r7 to server 1). Each sim scenario asserts its story,
and on failure `regen.py` stops with `STORY CHECK FAILED: …` before any doc is written. Fix it by adjusting that
scenario's offsets in `sim*.py` (or the narration), not by editing the docs.

**Re-time test:** `python retime_test.py S08 1.15 [out-dir]` scales S08's beats (and its length) by 1.15 and
checks: S08 keeps no stale number, earlier scenes are identical, later scenes change only in episode times,
and totals move. Run it after changing `gen.py`, `frags.md` or a sim.
