# packages/kit — shared explainer kit (TASK-003 spike; moved from productions/_kit in TASK-006)

Remotion 4.0.484 project (same version as `template/`). Shared, props-driven pieces for every episode.

```
src/theme/      tokens.ts (abyss palette, type roles, layout, BASE_LAYOUT), fonts.ts (loadSeriesFonts)
src/fixtures/   Polish.tsx, Look.tsx — copies of demos/_fixtures (FONT → Inter / JetBrains Mono, + 'abyss' look, no Brand)
src/timing/     scene-timing.ts, audio-duration.ts (verbatim from technical-story-engine), beats.ts (scratch rules)
src/network/    simulate.ts (pure) · algorithms.ts · queries.ts · graph.ts (layout/topology) ·
                NetworkGraph.tsx · TraceCallout.tsx · icons.tsx · node-semantics.ts · index.ts (public API)
src/stage/      SeriesStage.tsx (one series background per frame)
src/chapter/    ChapterTitle.tsx (kit #2 title-demote-to-label; `settled` + `sub` for carried-over chapters)
src/emphasis/   MarkerKeyText.tsx (kit #4 marker-underline-title on a key line)
src/captions/   cues.ts (pure sentence-cue builder) · SentenceCaptions.tsx (56px, current word brighter, karaoke lines)
src/transitions/MaskWipe.tsx (kit #18 shot-transitions mask-wipe / portal-wipe)
src/intro/      GlowOrbIntro.tsx (kit #1, moved from trials/glow-orb-ambient; ≥32px aux text)
src/camera/     GraphCamera.tsx (kit #19: focus push-in / pull-back + dim, layout-level `zoom` so text stays sharp; pure `cameraStateAt`)
src/audio/      sfx.ts (SFX cue resolution, BGM ducking) · SfxLayer.tsx · BgmBed.tsx
src/scenario/   scenarios-json.ts (types + beatsOf / simInputOf for an episode's scenarios.json)
src/dev/        scenarios.ts (EP01 inputs = test/fixtures/scenarios.json; generic dev inputs) · compositions.tsx · DevStage.tsx
test/fixtures/ frozen snapshot of EP01 scenarios.json + sim.json + sim2.json (tests never read the episodes folder)
test/           simulate.test.ts (unit) · oracle.test.ts (vs test/fixtures/sim*.json + story checks) · cues.test.ts · camera.test.ts · sfx.test.ts
public/audio/   sfx/ (5 CC0 Freesound samples, gain-normalised wavs + FREESOUND-CREDITS.md + audio-manifest.json) · bgm/ (+ ATTRIBUTION.md)
public/fonts/   Inter v4.1 + JetBrains Mono v2.304 woff2 (OFL, licences alongside)
```

## Commands

```bash
npm install
npm test                      # vitest: unit + oracle tests
npm run typecheck
npm run dev                   # Remotion studio
npx remotion bundle src/index.ts --out-dir=out/bundle
npx remotion render out/bundle Dev-EP01-S08 out/Dev-EP01-S08.mp4 --concurrency=4 --timeout=90000
npx remotion still  out/bundle Dev-EP01-S04 out/qa/s04.png --frame=840
```

Use `--concurrency=4 --timeout=90000` on this machine: at concurrency 6 the font `delayRender` timed out (28s).

## Using NetworkGraph in an episode

```tsx
import { simulate, NetworkGraph, TraceCallout, nodeRectAt, nodeMap } from '../../kit/src/network';
import { loadSeriesFonts } from '../../kit/src/theme/fonts';
loadSeriesFonts(); // once, in Root.tsx

const schedule = simulate({ nodes, algorithm: 'leastConnections', requests });   // pure, testable
<NetworkGraph nodes={graphNodes} edges={graphEdges} schedule={schedule}
  show={{ counters: 'active', serviceRings: true, requestTags: true }} />
```

`packages/studio` imports `kit/src/...` by relative path; its `remotion.config.ts` aliases `react`, `react-dom`,
`remotion` and `@remotion/fonts` to the studio's own `node_modules` (see `packages/studio/remotion.config.ts`), and the
staging step (`tools/studio/stage.mjs`) copies `public/fonts/` + `public/audio/` into the episode's `build/public/`.

Rule: never hand-place a request, counter or health state. Change the simulation input, re-run the
tests, and the picture follows.

## GraphCamera (TASK-004B)

```tsx
<GraphCamera camera={SC.camera ?? []} nodes={nodes} edges={edges} schedule={schedule} show={...} hue={chapterHue('03')} />
```

`camera` keys (`{ at, focus: ['s1'] | 'all', zoom ≤ 1.35, dimOthers, dur ≥ 12 }`) come from `scenarios.json` (`frags.md` → `cam:` lines
with anchors `Bn`, `Bn+f`, `Bn~word`, `sim:<fact>±f`), never from TSX. Everything outside the component (captions, chapter label,
TraceCallout, MaskWipe) is NOT zoomed; the camera is the identity (no `zoom`/`transform` at all) before the first key and after a return to `all`.

## Chapter tint

`CHAPTER_HUES` / `chapterHue(no)` in `theme/tokens.ts`; `<SeriesStage hue>` and `<NetworkGraph hue>` recolour only the background glow and ambient orbs.

## Sound

`frags.md` `sfx:` lines → `scenarios.json` `sfx` → `resolveSfx(scene, { demoteAt, schedule })` → `<SfxLayer>`; `<BgmBed>` ducks under the VO spans.
Sample files are copied into each episode's `public/audio/` (Remotion serves only its own `public/`).
