# REPORT-008 — Scene spec + SceneRenderer + storyboard playbook
Task: docs/tasks/TASK-008.md · Date: 2026-12-06 · Status: done (gate: you compare slice v3 vs v2, visuals **and** BGM by ear)

## Summary
- **Scene specs**: one ```` ```scene ```` YAML block per `storyboard/SNN.md`, validated by one zod schema (`packages/kit/src/spec/schema.ts`, also exported as JSON Schema). Anchors are **words** (`at: "exporting a big report"`, `"phrase @+12"`, `{phrase, occurrence, offset}`, `scene_end`, `sim:report_done-14`) — a number is never an anchor.
- **`python tools/studio.py build <ep> [--draft] [--scenes S02,S04,S08]`**: gate on `storyboard/APPROVED`, resolves anchors from `build/alignment.json` only, runs the kit's TS `simulate()` (Node, bundled with esbuild — no Python re-implementation), evaluates `expect:` story checks (**build fails** when violated), writes `build/scenes.json` + `build/timeline.md`.
- **`SceneRenderer`** (`packages/studio/src/SceneRenderer.tsx`): reads `scenes.json`; intro / chapter / graph / custom → kit components, plus captions, VO, SFX, BGM, chapter hue, mask-wipe. **No per-episode TSX.**
- **EP01 slice v3 = S02 + S04 + S08 as specs**, rendered (`ep01-slice-v3.mp4`, 2140 f = v2's length). Beats are within ±1 f of v2 except the intended changes (below).
- **BGM**: bed −4.9 dB vs v2 at rest, −13 dB vs v2 under VO; ≥ 24 dB below the VO while speaking; duck complete before the first word; held through gaps < 2 s. SFX untouched.
- `docs/STORYBOARD-PLAYBOOK.md` written. TEMP/TMP rule (REPORT-007-feedback) implemented in all tools. 63 kit tests pass; both packages typecheck.

## Deliverables
Engine (git, **not committed** — the task does not say to commit; ask when you want it):
- `packages/kit/src/spec/` — `schema.ts` (zod), `anchors.ts` (word → frame, pure), `base.ts` (BASE catalogue), `build.ts` (`buildEpisode`), `index.ts`
- `packages/kit/src/audio/ducking.ts` (levels, pre-roll, hold rule; `sfx.ts` re-exports), `BgmBed.tsx`
- Pure splits so the build runs in Node: `camera/keys.ts`, `chapter/timing.ts`, `transitions/timing.ts` (components re-export them; no behaviour change)
- `packages/kit/src/chapter/GrowIn.tsx` (moved out of the old hand-coded S04), `src/custom/registry.ts` (`type: custom` registry, empty)
- `packages/kit/test/spec.test.ts` (16 tests), `test/sfx.test.ts` (ducking, hold/release rule), `package.json` (+ `zod` 4.3.6 explicit)
- `packages/studio/src/SceneRenderer.tsx`, `Root.tsx` (generic `Episode` + `Scene-SNN` compositions; legacy v2 only with `REMOTION_LEGACY=1`), `kit.ts`, `episode-modules.d.ts`
- `tools/studio.py` (`build`; TEMP on D:), `tools/studio/build.mjs` + `build-entry.ts`, `stage.mjs` (copies `build/audio/SNN.wav` → `public/vo/`), `run.mjs`, `render-slice.sh` (generic, `STEMS=1`), `measure_audio.py`, `tools/lib/tmp.mjs`, `tools/legacy-ep01/gen.py` (no longer overwrites a storyboard file that has a scene spec)
- Docs: `docs/STORYBOARD-PLAYBOOK.md`, `docs/README.md`, `docs/HANDOVER.md`, this report
Content (episodes folder, not git): `storyboard/S02-intro.md`, `S04-load-balancer.md`, `S08-least-connections.md` (+ "Scene spec" section); `build/scenes.json`, `build/timeline.md`; `renders/ep01-slice-v3.mp4`, `renders/stems/ep01-slice-v3.{vo,bgm,sfx}.wav`, `renders/qa/v3/*`, `renders/qa/audio-levels-v2-v3.md`

## Spec schema
Scene types: `intro` · `chapter` · `graph` · `custom` (component name in the kit registry). Common: `id, chapter, transition_in (cut|crossfade), transition_out (cut|crossfade|{type: mask-wipe, target, at?}), captions (on|off), karaoke, lead, tail, duration (silent scenes), sfx`. Strict objects (a typo is an error); YAML `on/off` kept as words by the loader.
Annotated example — S08 as built (`storyboard/S08-least-connections.md`):

```yaml
id: S08
type: graph
chapter: 3                      # first scene of ch.3 is S05 → this one carries the label (settled) + a sub-label
transition_out: cut
lead: 15                        # silence before the first word (frames); audio starts here
tail: 60                        # rest after the last word
algorithm: leastConnections
sub: { text: "3 · Least connections", at: "Round robin assumes" }          # anchor = words
show: { counters: active, service_rings: true, request_tags: true, load_bars: false, orbs: true,
        counter_highlight: { at: "Least connections tracks", dur: 30 } }
traffic:                        # requests hang off words; the sim computes everything else
  - { id: r1, tag: report, client: c1, at: "exporting a big report",
      service_until: "When it frees up @-12" }                              # slow request ends 12 f before "When"
  - { id: r2, client: c2, at: "Least connections tracks @+48", service: 60 }   # "@+48" = 48 frames after that word
  - { id: r8, client: c2, at: "When it frees up", service: 60 }
camera:
  - { at: "exporting a big report", focus: [s1], zoom: 1.3, dim: 0.35, dur: 26 }
  - { at: sim:report_done-14, focus: all, dur: 26 }                          # a fact of the simulation, not a frame
sfx:
  - { at: landings, first: 3, sound: tick, vol: 0.7 }                       # first 3 request landings
  - { at: sim:report_done, sound: pop, vol: 0.6 }
expect:                         # story checks: the BUILD FAILS if the simulation does not tell this story
  request_to: [ { request: r8, server: s1 } ]
  no_request_to: [ { server: s1, between: [sim:report.decision, sim:report.done] } ]
```
Graph fields also available (S04 uses them): `nodes` (BASE catalogue or custom; `pos`, `enter`, `move`, `scale`), `edges` (`draw`, `remove`, `stagger` for lists), `traffic` runs (`clients:[…], every`), `state_events`, `health_checks`, `badges`, `key_text`, `trace`, `hop`. Anchor grammar and rules: `schema.ts` header + the playbook §3.
Chapter handling is derived, not written: the first scene of a chapter *in the full script order* gets title-rise → demote + content growth; later scenes carry the settled label (this is also true when you build a slice).

## Build
`studio build` = Python collects (episode.yaml, script, specs via a YAML loader that keeps `on/off` as words, alignment) → `node tools/studio/build.mjs` bundles the kit's TS with esbuild into `.cache/tmp`, runs `buildEpisode`, writes `scenes.json` + `timeline.md`, cleans `.cache/tmp`.
- Timing: `frames = lead + ceil(duration·fps) + tail`; word frame = `lead + round(start·fps)`. Defaults lead 15 / tail 30; silent intro 170 f. **Only `alignment.json`** — `vo_timing.py`/pause mode are not used.
- Errors are specific and collected: unknown phrase (prints the narration), occurrence out of range, missing alignment/spec, schema path (`S08: camra: unrecognized key`), karaoke sentence not in the narration, sfx outside the scene, violated `expect`, mask-wipe without room/next scene. Warns on alignment gaps.
- `timeline.md`: scenes/chapters table + every anchor resolved to frame, episode time and the matched word ("first of N matches" flagged). `scenes.json` carries merged narration spans for the BGM duck.
- `--scenes S02,S04,S08` builds a slice (laid out contiguously; chapter intro still decided from the full script). Without `storyboard/APPROVED` only `--draft` builds (I used `--draft`; I did **not** create APPROVED — that is your act). A full-episode build today correctly fails listing the 12 scenes without specs.

## SceneRenderer
Compositions: `Episode` (all built scenes + BGM bed) and `Scene-SNN` (stills/QA); prop `stem: all|vo|bgm|sfx` renders one audio stem. Type → component: intro → `GlowOrbIntro`; chapter → `ChapterTitle`; graph → `GraphCamera`(`NetworkGraph`) + `GrowIn` (chapter-intro scenes) + `MarkerKeyText` + `TraceCallout` + badges + `ChapterTitle` + `SentenceCaptions` + `MaskWipe` (inner world = next scene's first frame, frozen); custom → `CUSTOM_COMPONENTS`. VO/SFX/BGM from scenes.json. The render script keeps the two-pass (video + frame-exact audio, mux) from REPORT-004.

## v2 vs v3
Same length (2140 f), same look, same chapter hues, same SFX set/levels/placement. Differences:
| Item | v2 | v3 |
|---|---|---|
| Beat source | pause-mode estimates (`vo_timing.py`) | forced-alignment word times |
| S04 B5 chip "one address" | f689 | f682 (−7, accepted in REPORT-007-feedback) |
| S04 key text "scale out" | 321 | 322 |
| S04 camera push on LB | 519 (`B4~load`) | 514 (word "load") |
| **S04 camera release** | 805 ("Every request") | **640 ("and clients only ever see one address")** — REPORT-004B-feedback Q2 |
| S04 trace / wipe / pen+whoosh SFX / traffic | 993 / 1054 / 993, 1054 / 805 | identical |
| S08 r1 + push on s1 | 290 | 291 ("exporting") |
| S08 counters pull-back, r2, r3 | 365, 413, 461 | 365, 413, 461 |
| S08 r4, "so" push, release, r8 | 561, 634, 693, 719 | 562, 634, 693, 719 |
| Intro runtime chip | scratch total of the 15-scene script | estimated total (real audio where aligned, words÷2.5 elsewhere): 6:25 — marked estimated in `timeline.md` |
| BGM bed / duck | 0.33 / 0.15, attack 9 f, releases after every VO sentence | 0.186 / 0.033, attack 12 f finished 6 f before the first word, held through gaps < 2 s |
| Code | hand-coded `S02/S04/S08` TSX + scenarios.json | specs + generic renderer (legacy left in place, `REMOTION_LEGACY=1`) |
Side-by-side stills: `renders\qa\v3\v2-vs-v3-sheet.png` (left v2, right v3). All other picture content matches frame-for-frame as far as the stills show; the full-motion comparison is yours.

## BGM level + ducking (measured)
Stems rendered separately (`STEMS=1`), windows from scenes.json, ffmpeg ebur128 (`renders\qa\audio-levels-v2-v3.md`):

| Measure | v2 | v3 | target v3 |
|---|---|---|---|
| BGM bed, no VO (LUFS) | −29.3 | **−34.2** | ≈ −31 nominal; −4.9 dB vs v2 as asked |
| BGM under VO, S04 / S08 | −32.3 / −33.2 | **−45.9 / −46.8** | ≈ −45 |
| VO, S04 / S08 | −21.6 / −21.7 | −21.6 / −21.7 | unchanged |
| Margin VO − BGM, S04 / S08 | 10.7 / 11.5 dB | **24.3 / 25.1 dB** | ≥ 22 |
Notes: (1) the "−31 / −45" figures assume the track's *integrated* loudness (−16.4 LUFS); its first bars are quieter, so the gap windows measure a few dB lower than nominal — I kept the **relative** change you asked for (−5 dB bed). If you hear the bed as too quiet now, raise `BED.restVolume` (0.186) a little; the ducked level then should stay ≤ −45. (2) My first pass (ducked 0.037) measured 21.9 dB margin on S04, so the duck was made 1 dB deeper (0.033) and everything re-rendered. (3) v2 numbers = the v2 envelope on the same track measured over the same windows (the v2 MP4 is baked, so its stems cannot be separated). (4) Duck rule is unit-tested (gap 59 f holds, 60 f releases; duck complete at first word − 6 f). (5) VO sync checked on the stem: first-word energy onset within 0.02 s (S04) / 0.15 s (S08, soft "Round") of the alignment time.

## Playbook
`docs/STORYBOARD-PLAYBOOK.md`: inputs, kit catalog (scene types + when), anchor rules, energy/camera/tint/SFX/caption rules, `expect` checks, work sequence, the APPROVED gate and what to ask you.

## Gaps for EP01 remaining scenes
Scene types missing from the kit (each becomes a `custom` kit component or a new `type`, built just-in-time after the storyboard is approved):
- **S01** cold-open: single-server overload (load bar, queue n/4, 503 badges, "What breaks first?" title stamp) and **S03** (parked graph + pill deal, server `scale`/`crash`) — needs NetworkGraph `direct` mode (no LB), load bar/queue/503 reject, `TitleStamp`, `PillDeal`.
- **S05** list-reveal (4 algorithm names) · **S11** `CompareTable` (L4 vs L7) · **S13/S14/S15** interview/recap/outro cards (recap, takeaway note card `TitleStamp`, outro).
- NetworkGraph extensions already planned: (a) direct/queue/503, (b) **ipHash pool change** (`removeFromPool`, client labels with IPs, hash chip, cart icons ✗) for S09, (c) **LB failover** (standby LB, VIP chip, heartbeat dots) for S12; health-check visuals exist (S10) but unspecced in a spec.
- Spec-side gaps found: `weightedRoundRobin` badges/scale tag (S07), a `pool_events` list for S09, spec for `crossfade` transitions is a simple fade-in of the next scene (no true overlap) — fine for ≤10 f, revisit if a longer blend is wanted; `type: chapter` is built but untested on a real episode.
- S06 / S07 / S10 / S12 need only specs (no new components) once the extensions above exist; S06/S07/S10 are specs-only today.

## Decisions made (and why)
1. **Build logic in TypeScript (kit), Python only collects/gates** — one schema, and `simulate()` is the single implementation (task: "no Python re-implementation").
2. **`sim:` anchors resolve after the simulation** and are forbidden inside traffic placement (no circularity); `service_until` gives "ends just before the words" without a hand-typed duration.
3. **Chapter intro derived from the full script order**, not written in each spec, so slices and full builds agree.
4. **Camera release in S04 anchored at the *start* of "and clients only ever see one address"** (eases 26 f, done as the chip lands at "one address"). If you meant the release to *start* at "one address", change one anchor.
5. **Legacy kept**: `packages/studio/src/legacy/ep01/` + `tools/legacy-ep01/` untouched (CLAUDE/TASK: delete after you approve v3); `gen.py` patched so a legacy regen cannot overwrite specs. Legacy v2 slice renders only with `REMOTION_LEGACY=1`.
6. Removed nothing from the BGM/SFX file set; `BED_V2` kept in the kit only for the comparison report.

## Problems / risks found
- Verification of `build` on a full episode is limited to EP01's 3 specced scenes; the other 12 are untested through the pipeline.
- The Remotion legacy and generic roots share one bundle only via an env flag; deleting legacy later also deletes the `require` and the stub `scenarios.json` in `stage.mjs`.
- Track loudness is not uniform (intro bars quieter): BGM level targets should be judged on the whole episode in TASK-009's master step, not on a 70 s slice.
- `--scenes` writes `scenes.json` as a slice: remember to rebuild without `--scenes` before a full render.

## Questions for the creative director
1. S04 camera release: start at "and clients only ever see one address" (done) or at "one address"?
2. BGM: is −34 LUFS bed / −46 under VO right by ear, or nudge the bed up (suggest `restVolume` 0.21 ≈ −33)?
3. Create `storyboard/APPROVED` for S02/S04/S08 now (then slices build without `--draft`), or only once the whole storyboard is approved?
4. OK to delete `packages/studio/src/legacy/ep01/` and `tools/legacy-ep01/` once you approve v3?
5. Commit this as "TASK-008: scene spec, studio build, SceneRenderer, BGM v3"?

## Effort log
Schema + anchors + build ≈ 40%; renderer/stage/Root ≈ 20%; BGM + measurement (two render passes) ≈ 20%; playbook/docs/report ≈ 20%. Reusable: everything (the spec, build, renderer and measurement scripts are episode-agnostic); one-off: the three EP01 specs.

## For you to verify
1. **Watch v3 vs v2**: `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\ep01-slice-v3.mp4` and `…\ep01-slice-v2.mp4`. Good: identical look/motion; S04 camera releases when the narrator says "and clients only ever see one address"; S08 "report" ring completes just before "When it frees up".
2. **BGM by ear (headphones)**: same two files. Good: bed present but gentle in the intro/gap, nearly inaudible under speech, no pumping between sentences, back up only in the intro and the S04→S08 gap (≥ 2 s).
3. Stills / sheet: `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\qa\v3\v2-vs-v3-sheet.png` and `s04-f560.png`, `s08-f330.png`, `s04-f1100.png`, `s02-f150.png` in the same folder.
4. Level numbers: `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\qa\audio-levels-v2-v3.md`.
5. Read a spec and the resolved beats: `…\ep01-load-balancer\storyboard\S08-least-connections.md` (bottom) and `…\build\timeline.md`.
6. Playbook: `D:\my-works\video-lab\explainer-studio\docs\STORYBOARD-PLAYBOOK.md`.
7. Try it: edit an anchor in S08's spec to a phrase that is not in the narration → `python tools/studio.py build ep01-load-balancer --draft --scenes S02,S04,S08` must fail with the narration text; change r8's `at` to `"Server one is stuck"` → must fail with a STORY CHECK.

## Cleanup
- `D:\my-works\video-lab\explainer-studio\.cache\tmp` emptied after every run (8 KB left). `.cache/pip` can be deleted when you are not installing (REPORT-007-feedback) — not touched.
- Intermediate renders `build\_video.mp4` / `_audio.wav` are deleted by the script. `renders\stems\*` (3 WAVs, 40 MB) are measurement artefacts — safe to delete after review (proposed, not deleted).
- Nothing outside the repo and the episodes folder was changed.

## Proposed next step
After you compare v3 vs v2: (1) approve → delete the legacy code, then **TASK-009** (chunked render + cache, audio master −14 LUFS with a calm BGM, YouTube exports); (2) then the "EP01 complete" task: specs for the other 12 scenes + the kit gaps above.
