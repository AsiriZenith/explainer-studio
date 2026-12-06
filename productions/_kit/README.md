# productions/_kit — shared explainer kit (TASK-003 spike)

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
src/scenario/   scenarios-json.ts (types + beatsOf / simInputOf for docs/tools/<ep>/scenarios.json)
src/dev/        scenarios.ts (EP01 inputs = scenarios.json; generic dev inputs) · compositions.tsx · DevStage.tsx
test/           simulate.test.ts (unit) · oracle.test.ts (vs docs/tools/ep01/sim.json + story checks) · cues.test.ts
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
import { simulate, NetworkGraph, TraceCallout, nodeRectAt, nodeMap } from '../../_kit/src/network';
import { loadSeriesFonts } from '../../_kit/src/theme/fonts';
loadSeriesFonts(); // once, in Root.tsx

const schedule = simulate({ nodes, algorithm: 'leastConnections', requests });   // pure, testable
<NetworkGraph nodes={graphNodes} edges={graphEdges} schedule={schedule}
  show={{ counters: 'active', serviceRings: true, requestTags: true }} />
```

Episode projects import `_kit/src/...` by relative path; their `remotion.config.ts` must alias `react`,
`react-dom`, `remotion` and `@remotion/fonts` to the episode's own `node_modules` (see
`productions/ep01-load-balancer/remotion.config.ts`), and copy `public/fonts/` into their `public/`.

Rule: never hand-place a request, counter or health state. Change the simulation input, re-run the
tests, and the picture follows.
