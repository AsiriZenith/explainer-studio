# REPORT-001 — Shot-library audit for explainer videos
Task: docs/tasks/TASK-001.md · Date: 2026-12-05 · Status: done

## Summary
- I audited **all 124 cards / 150 style keys** in `gallery/api/library.json` and gave each an explainer-fit score: **13 × 5, 24 × 4, 38 × 3, 53 × 2, 22 × 1**. About half the library (75 keys ≥3) can be used in teaching scenes. The rest is promo-only (beat-cut grammar, product-page tours, brand outros).
- **Explainer Kit v0 = 18 style keys** covering 10 of the 11 scene types I propose: the 10 from WORKFLOW.md plus 5 new ones (Callout, Scale/replication, Reveal/quiz, Caption layer, Ambient bed). Recap/outro has no good card; it is built from kit pieces.
- **Main finding:** every kit demo hard-codes its content (the top-level component takes no props) and is timed for a 3–8s promo beat. Adapting each one means (a) exposing content props, (b) adding a parametric **hold** phase so a beat can sit under 20–60s of narration, and (c) re-skinning to one series look. Most kit items are effort **M**. None needs `three`, `@remotion/motion-blur` or real-page textures (I excluded those on purpose).
- **Biggest gap:** a **props-driven network-graph / packet-simulation component**. It shows requests flowing through nodes per algorithm (round robin, least connections) with per-node counters, and it is the core visual of EP01. Code-editor, comparison-table and sequence-diagram scenes also have no card and need hand-building.
- **Recommendations:** a **dark** series base look (derived from the trial's "abyss" palette). For fonts, **bundle Inter + JetBrains Mono** as local font files. On this Windows machine the demos' font stack currently falls back to Arial and the system default monospace.

## Deliverables
- `docs/reports/REPORT-001.md` (this file). No other file was created or modified. Scratch scripts used to generate and verify the table live outside the repo, in the session scratchpad.

## Details

### Method
1. Parsed `library.json` → 124 cards, 150 style keys. This matches `stats.cardCount/styleCount`. `demos/README.md` still says "152 张镜头卡", which predates the 66-card cull and is stale.
2. Read summary / use / duration / energy / intention for every card, and every style-key description.
3. For every key rated ≥4 (37 keys, 32 cards): read the card's 参考实现, 已知坑 and 命门 sections. Then scanned the exact demo TSX: header design notes and timetable, imports, `staticFile`/textures usage, hard-coded font metrics, prop signatures and look/palette.
4. Read SKILL.md core ideas 1–9, `references/aesthetic-rules.md` (R/Q/S/C/P rules), `demos/README.md` and `trials/.../GlowOrbIntro.tsx`.
5. A small script cross-checks that every style key in `library.json` has exactly one row in the fit table. It asserts no missing and no extra keys.

Scene-type codes used below: **INTRO** episode intro · **CHAP** chapter title · **ARCH** architecture/flow diagram · **STEP** step list / algorithm walk-through · **CMP** comparison · **METRIC** metrics/numbers · **CODE** code/terminal · **EMPH** emphasis/key takeaway · **RECAP** recap/outro · **TRANS** transition · *new:* **CALLOUT** point at one part of an existing visual · **SCALE** replication / many-from-one / queue growth · **REVEAL** question→answer / quiz flip · **CAPTION** narration-synced caption layer · **AMBIENT** living background under long holds.

## Library overview
Cards: 124 · style keys: 150 (library.json stats: cardCount 124, styleCount 150).

| Category | Cards | Style keys | fit 5 | 4 | 3 | 2 | 1 |
|---|---|---|---|---|---|---|---|
| camera | 10 | 13 | 1 | 1 | 3 | 5 | 3 |
| data | 5 | 9 | 0 | 4 | 3 | 2 | 0 |
| effects | 15 | 23 | 3 | 3 | 5 | 7 | 5 |
| interaction | 11 | 13 | 1 | 1 | 3 | 6 | 2 |
| opening | 11 | 11 | 0 | 1 | 3 | 5 | 2 |
| outro | 6 | 7 | 0 | 0 | 1 | 3 | 3 |
| rhythm | 8 | 8 | 0 | 1 | 0 | 4 | 3 |
| transition | 15 | 19 | 0 | 5 | 7 | 5 | 2 |
| typography | 22 | 25 | 5 | 3 | 6 | 10 | 1 |
| ui-entrance | 21 | 22 | 3 | 5 | 7 | 6 | 1 |
| **Total** | **124** | **150** | **13** | **24** | **38** | **53** | **22** |

Fit scale: 5 = usable as-is as a scene type or recurring teaching beat · 4 = strong, content swap + props · 3 = usable with moderate adaptation (content + re-timing) · 2 = weak / niche / energy wrong for teaching · 1 = promo-only.

Reading the distribution: **typography** and **ui-entrance** carry the teaching value (calm, legible, list- and diagram-shaped). **data** is small but almost entirely usable. **rhythm**, **outro** and **opening** are built for beat-cut promos and brand lockups and contribute almost nothing beyond one ident. **transition** is rich, but the right ones for us are the quiet and semantic ones.

## Full fit table
All **150 / 150** style keys from `library.json` (rows sorted by category, then card).

| # | card · style-key | category | fit | scene type(s) | one-line note |
|---|---|---|---|---|---|
| 1 | basic-3d-scene | camera | 4 | ARCH, STEP, RECAP | Cards in 3D space, camera flies station to station; '3 steps / roadmap' told spatially. Holds ≥30f per station = readable. |
| 2 | crash-zoom-punch | camera | 2 | CALLOUT | 6f punch-in to a target card; needs real-page textures; hype energy, use at most once per episode for a 'look here'. |
| 3 | cursor-flyover | camera | 2 | — | Guided tour of one product page with a cursor; product-page dependent. |
| 4 | depth-layer-moves · multiplane | camera | 2 | — | Parallax slide over page screenshots (textures); adds depth but carries no concept. |
| 5 | graze-face-tour | camera | 1 | — | Low-altitude fly over a UI surface; pure promo spectacle. |
| 6 | overhead-camera-moves · overhead-tabletop-drop | camera | 2 | — | Tabletop card array pan+drop; promo tour grammar. |
| 7 | overhead-camera-moves · tilt-reveal | camera | 3 | INTRO, ARCH | A flat page tilts up from -80°; could establish a full diagram once. Moderate re-content. |
| 8 | space-camera-moves · drone-dive-landing | camera | 1 | — | Dive onto a hero card; needs @remotion/motion-blur; spectacle. |
| 9 | space-camera-moves · exploded-view | camera | 3 | ARCH | Components fly apart on Z then recombine — 'layers of a system' (OSI, stack). Big move, ≤1 per episode. |
| 10 | steep-tilt-glide | camera | 1 | — | 60° side-glide of a long page; spectacle, low readability. |
| 11 | tension-camera-moves · bullet-time-freeze-orbit | camera | 2 | METRIC | Chart freezes mid-growth while camera orbits; striking but distracts from narration. |
| 12 | tension-camera-moves · pull-back-isolation | camera | 3 | EMPH, ARCH | Pull back from one lit card while siblings go dark — reads as 'single point of failure'. Low energy, emotional. |
| 13 | terminal-3d | camera | 5 | CODE | Three terminal windows in 3D, camera flies, typed commands + 3–5 output lines. Directly a CLI walk-through. |
| 14 | before-after-slider-scrub | data | 4 | CMP | Same-layout A/B with a scrub handle; perfect for 'without X vs with X' when both states share a layout. |
| 15 | chart-live-moves · axis-rescale-shock | data | 3 | METRIC | Value bursts out of the frame and forces the axis to rescale; 'traffic outgrows capacity'. One-off event. |
| 16 | chart-live-moves · oscilloscope-stream | data | 4 | METRIC | Live scrolling line with a one-off spike event; latency / traffic spike under load. |
| 17 | chart-live-moves · unit-dot-swarm-regroup | data | 4 | METRIC, SCALE | Dots migrate in 3 acts and form a number — 'each dot is a request'; distribution across servers. Glyph pre-calc is fiddly. |
| 18 | gauge-readout-moves · needle-sweep-selftest | data | 4 | METRIC | Multi-gauge self-test sweep then settle on true value; server load %, CPU per node. |
| 19 | gauge-readout-moves · tape-scroll-fixed-pointer | data | 3 | METRIC | Fixed pointer, scrolling tape, sprint + brake; one big number jump (e.g. RPS). |
| 20 | scroll-brake-moves · brake-reticle-lock | data | 2 | — | Same with reticle lock; hype version. |
| 21 | scroll-brake-moves · changelog-scroll-brake | data | 2 | — | Fast long-list scroll that brakes on one row; changelog promo grammar. |
| 22 | timeline-travel | data | 3 | STEP | Camera travels along a horizontal timeline, cards pop per tick; history of a tech (e.g. evolution of LBs). |
| 23 | assemble-then-type-flyin | effects | 2 | — | Skeleton flies in then letters fly in 3D; page-generation promo. |
| 24 | aurora-bloom-bg-flip | effects | 2 | TRANS | Light→dark flip as a narrative turn; conflicts with a single base look. |
| 25 | brand-frame-snap | effects | 2 | — | Brand-colour frame wrapping screen recordings; promo packaging. |
| 26 | fui-hud-moves · reticle-lock-on | effects | 4 | CALLOUT | Four L-brackets fly in and lock on a target; non-freezing 'look here' on a diagram node. ≤2 per episode. |
| 27 | glow-flyline-moves · flyline-arc | effects | 5 | ARCH | Hand-sampled bezier flyline with a leading head; one hop between two nodes (request travels). |
| 28 | glow-flyline-moves · glow-orb-ambient | effects | 5 | INTRO, AMBIENT | Breathing glow orbs + glass card; already adapted as GlowOrbIntro (trials/). Also a quiet bed for holds. |
| 29 | glow-flyline-moves · orb-flyline-relay | effects | 5 | ARCH | Node→node relay where landing frame = node lights = orb surge; request path through a system (≥3 hops). |
| 30 | icon-performance-moves · attention-bounce | effects | 2 | — | Icon hop-bounce to draw attention; cartoony. |
| 31 | impact-feedback · anime-impact | effects | 1 | — | Negative flash + speed lines; anime impact. |
| 32 | impact-feedback · hit-counter | effects | 1 | — | Game-style hit-stop + combo counter. |
| 33 | light-play-moves · sheen-sweep | effects | 3 | EMPH | One 45° highlight pass over a card; crowning a final answer. Q4: once per shot. |
| 34 | light-play-moves · spotlight-sweep | effects | 4 | CHAP, EMPH | Dark title lit by a swinging cone of light, then fully on; a quiet dark-field reveal for a key term. |
| 35 | radial-ripple-phone-chips | effects | 1 | — | Phone mockup with chips; mobile product hero. |
| 36 | riso-print-hits · misregistration-hit | effects | 2 | EMPH | Riso split-and-snap hit on a title; paper aesthetic, high energy. |
| 37 | scan-bracket-sweep | effects | 3 | CALLOUT | Brackets + scan band reading a document; 'the parser / validator reads this'. |
| 38 | scanline-annotate-focus | effects | 4 | CALLOUT, ARCH | Scanline passes an existing diagram; each part gets bracketed + a typed machine label + 00/06 counter. Labels parts of a system. |
| 39 | scanline-assemble-flyin | effects | 3 | ARCH | Blueprint slots filled as a scanline passes; 'system gets assembled'. Fly-in per slot is energetic. |
| 40 | slam-entrance-moves · impact-burst-kit | effects | 1 | — | Slam + shockwave pushes neighbours; hype. |
| 41 | slam-entrance-moves · kanada-perspective-snap | effects | 1 | — | Anime perspective snap entrance. |
| 42 | slam-entrance-moves · score-slam | effects | 2 | METRIC | KPI card slams with shockwave; hype. |
| 43 | spotlight-sweep-moves · corner-spotlight-reveal | effects | 3 | TRANS, INTRO | Linear corner spotlight lights the whole frame; light-as-transition into a dark scene. |
| 44 | spotlight-sweep-moves · glow-wake-sleep-panel | effects | 3 | CALLOUT | Spotlight wakes panels as it passes, then they sleep; walk across components left→right. |
| 45 | spotlight-sweep-moves · slide-spotlight-pan | effects | 2 | — | Edge-light pan across a UI; brand mood. |
| 46 | autolayout-gap-dial | interaction | 3 | METRIC, CMP | A number dial pushes blocks apart, spring back; 'change a parameter, see the effect' (timeouts, weights). |
| 47 | canvas-materialize-moves · diagram-cascade | interaction | 5 | ARCH | Prompt types, then a tree grows level by level, edges lead nodes with comet heads; builds any hierarchy/architecture. |
| 48 | canvas-materialize-moves · panel-to-canvas | interaction | 2 | — | Table rows fly to canvas cards; AI-tool migration semantics. |
| 49 | chip-grid-single-select-blackout | interaction | 4 | STEP, REVEAL | 5 option chips, one selected (inks black), others fade; 'which algorithm fits?' interview-choice beat. |
| 50 | collab-cursor-moves · cast-ensemble | interaction | 1 | — | Collaborative cursors ambience. |
| 51 | glass-pill-dictation-typing | interaction | 2 | — | Glass dictation pill types a sentence; AI input mood. |
| 52 | hashtag-to-pill-materialize | interaction | 2 | — | #word becomes a pill and docks into a page; tagging feature. |
| 53 | picker-carousel-feature-cycle | interaction | 3 | STEP | Vertical picker reads out items one by one with snapping; listing options (algorithms) quickly. |
| 54 | segmented-thumb-hero | interaction | 3 | CMP | Big segmented control toggles A↔B; 'L4 | L7' mode switch as a comparison hook. |
| 55 | theme-switch-moves · palette-theme-ripple | interaction | 1 | — | ⌘K palette ripple re-skin; product feature. |
| 56 | theme-switch-moves · theme-sweep-toggle | interaction | 2 | CMP | Diagonal sweep re-skins the same UI; only for theme semantics. |
| 57 | type-and-filter | interaction | 2 | — | Typing in a real search UI filters a grid; needs real textures. |
| 58 | voice-waveform-live | interaction | 2 | — | Live voice waveform capsule; voice-product. |
| 59 | brand-ink-open | opening | 4 | INTRO | Ink crosshair, wordmark stamped, typed subtitle, 1s hold; series ident before the episode card. |
| 60 | crane-rise-reveal | opening | 2 | — | Detail→full dashboard crane; motion-blur dep, product-page dependent. |
| 61 | dataviz-landscape-open | opening | 3 | INTRO | Dark data-stream landscape fly-over; abstract cold open for a networking episode. |
| 62 | fracture | opening | 1 | — | Poster shatters/assembles; motion-blur dep, hype. |
| 63 | icon-field-colorize | opening | 2 | — | Icon field colorized by brand sweep; ecosystem promo. |
| 64 | letterspace-materialize | opening | 3 | INTRO, RECAP | Wide-tracked wordmark draws itself; quiet series wordmark for intro/outro. |
| 65 | magician-card-flourish | opening | 1 | — | Card conjured with starburst; magic-trick reveal. |
| 66 | orbit-ring-title-open | opening | 2 | — | Eight live content cards orbit a title; library/product façade. |
| 67 | spotlight-hero-card | opening | 2 | — | Theatre spotlight locks on one card of a real page; textures. |
| 68 | stroke-segment-build | opening | 3 | EMPH | Title built from scattered strokes, meaning snaps at the end; suspense for one key number/term. |
| 69 | text-as-mask | opening | 2 | CHAP | Bold words mask a live panel, then zoom-through; promo chapter card. |
| 70 | grain-dissolve | outro | 2 | — | Sentence boils into grain and re-forms as a short mark; 'Now live'. |
| 71 | logo-shrink-wordmark-lockup | outro | 2 | RECAP | Ring collapses into logo + wordmark lockup; series end slate if we had a logo. |
| 72 | neon-triple-marquee | outro | 3 | RECAP | Three neon words scroll on a wall; three-keyword recap. Neon styling must be toned down. |
| 73 | outro-group-photo-launch | outro | 1 | — | All elements fly in for a 'group photo'; peak-energy promo outro. |
| 74 | ui-strip-away-outro | outro | 2 | — | Editor UI evaporates leaving one button; 'publish' semantics. |
| 75 | ui-to-brand-morph · icon-flip-bloom | outro | 1 | — | Icon flips into brand mark; brand outro. |
| 76 | ui-to-brand-morph · input-morph-assemble | outro | 1 | — | Input box morphs into brand mark; brand outro. |
| 77 | beat-cut-moves · paparazzi-flash | rhythm | 1 | — | Three white-flash crops; beat-cut grammar. |
| 78 | beat-step-list-theme-cycle | rhythm | 2 | STEP | 0.6s/beat list + colour + field all switch; far too fast to read under narration. |
| 79 | panel-grid-moves · comic-panel-split | rhythm | 1 | — | Comic diagonal panels; beat grammar. |
| 80 | quad-split-parallel-scenes | rhythm | 2 | CMP | 2×2 parallel micro-scenes, offsets of 3–6f; information bombardment, opposite of teaching. |
| 81 | rhythm-interrupt-moves · jump-cut-punch-in | rhythm | 2 | — | Three hard jump-in zooms; rhythmic interruption. |
| 82 | sakuga-timing-shift | rhythm | 2 | — | On-3s then smooth sprint; stylistic flourish. |
| 83 | speed-ramp-freeze · freeze-annotate | rhythm | 4 | CALLOUT, EMPH | Flow freezes, item is circled/annotated, then thaws; card explicitly lists 'teaching narration'. Needs real-page textures today. |
| 84 | trailer-grammar-moves · trailer-bumper | rhythm | 1 | — | Cold-open 9f speed cuts; trailer grammar. |
| 85 | bottom-push-stack-wipe | transition | 4 | TRANS, CHAP | New chapter pushes up from the bottom on its own colour; a chapter skeleton if every chapter uses it. Saturated colour per chapter. |
| 86 | card-flip-reveal | transition | 4 | REVEAL, CMP | Cards flip one by one, front = question/feature, back = answer/number; quiz reveal, 'so what?'. |
| 87 | card-flock-tumble | transition | 1 | — | Cards tumble into smoke ring + giant word; energy peak. |
| 88 | circle-match-iris | transition | 3 | TRANS | Iris opens from a circular element into a circular chart; match cut when circles exist. |
| 89 | gradient-transition | transition | 4 | AMBIENT, TRANS | Slow linear→radial→conic gradient morphs; a living background under long readable holds. |
| 90 | line-carry-transition | transition | 4 | TRANS | A progress line extends off-screen and draws the next scene's frame; signature, ≤1 per episode. |
| 91 | mosaic-reframe | transition | 2 | — | 12 tiles reflow between layouts; portfolio product. |
| 92 | page-turn-transitions · barn-door-split | transition | 3 | TRANS | Old page splits in two doors; big chapter break. |
| 93 | print-texture-transitions · ink-bleed-reveal | transition | 2 | TRANS | Ink bleed reveal; paper/print aesthetic only. |
| 94 | shot-transitions · flash-cut | transition | 3 | TRANS | Push-in + white flash over the cut; light-weight, but flash fatigue if repeated. |
| 95 | shot-transitions · mask-wipe | transition | 4 | TRANS, ARCH | A card grows into a full-screen window revealing its 'detail world' — 'zoom into the load balancer'. Semantic drill-down. |
| 96 | shot-transitions · whip-pan | transition | 2 | TRANS | Whip pan with blur; needs textures; high energy. |
| 97 | tear-streak-transitions · glitch-displace | transition | 2 | TRANS | Glitch strip tear; 'failure' semantics only (server down) once. |
| 98 | transition-hidden-cut · invisible-cut | transition | 3 | TRANS | Oversized card sweeps across, cut hidden in the occlusion; quiet seamless scene change. |
| 99 | transition-hidden-cut · light-leak-burn | transition | 2 | TRANS | Amber light leak hides the cut; Q4 one per film; warm mood. |
| 100 | transition-hidden-cut · versus-slam | transition | 3 | CMP, TRANS | Two halves slam together with VS stamp; only for A-vs-B topics (L4 vs L7). |
| 101 | transition-travel · letterform-zoom | transition | 3 | CHAP, TRANS | Camera flies through a giant chapter word's counter; chapter-in once per episode. |
| 102 | white-flash-logo-simplify-cut | transition | 1 | — | Liquid-metal wordmark flashes to flat; brand. |
| 103 | wipe-transitions · blinds-slice | transition | 3 | TRANS | Venetian-blind geometric wipe; neutral, works anywhere. |
| 104 | blur-slide | typography | 5 | CHAP, EMPH | Word-by-word y+blur+opacity on one curve; the default low-energy title/subtitle reveal. |
| 105 | brace-expand | typography | 4 | CHAP | Curly braces spring apart revealing the title; dev-flavoured chapter card. Title width bound to brace gap. |
| 106 | countdown-arc-scatter | typography | 2 | METRIC | Dial of digits sweeps and lands one digit into a headline; promo duration claim. |
| 107 | document-typewriter-reveal | typography | 3 | CODE | A full typeset document writes itself while the camera pulls back; adaptable to a code file / RFC. Needs textures. |
| 108 | flying-words | typography | 2 | AMBIENT | 22 keywords fly toward camera in a loop; busy background. |
| 109 | glitch-cycle | typography | 3 | CODE | Mono status line cycles with glitch; 'connecting… / healthy / draining' state readout. |
| 110 | gradient-word-sweep | typography | 2 | EMPH | Energy charge across one keyword + lightning; hype. |
| 111 | lead-word-zoom-assemble | typography | 3 | CHAP | First word fills the frame then the sentence assembles; 'Introducing ___' card. |
| 112 | marker-underline-title | typography | 5 | EMPH, CHAP | Marker underline under one keyword after a title lands; the cleanest teaching emphasis. |
| 113 | outline-word-fill | typography | 2 | EMPH | Outlined word shrinks and snaps lit; beat-drop nail. |
| 114 | paper-title-card | typography | 5 | CHAP, EMPH | One sentence stamped word-by-word, one accent word, 1.8s; chapter signpost / takeaway card. |
| 115 | pill-chip-slot-cycle-handled | typography | 2 | — | 'Your ___ Handled' slot; SaaS tagline. Hard-coded SF Pro metrics. |
| 116 | pill-slot-cycle | typography | 4 | STEP, EMPH | Fixed sentence, slot pill cycles phrases, ends on full sentence; 'A load balancer can ___' enumeration. |
| 117 | text-column-converge | typography | 2 | — | NEW × features converge; launch recap. |
| 118 | title-demote-to-label | typography | 5 | CHAP | Big title shrinks into a top-left section label while content grows under it; chapter → content handoff. |
| 119 | type-assembly-moves · drift-assembly | typography | 2 | CHAP | Letters drift together; decorative. |
| 120 | type-assembly-moves · split-text-stagger | typography | 3 | CHAP | Per-letter rise with overshoot; alternative title entrance. |
| 121 | type-assembly-moves · text-on-path | typography | 3 | ARCH | Letters flow along a bezier; label riding a connection line. |
| 122 | type-entrance-moves · letter-drop-physics | typography | 2 | — | Letters drop with gravity; playful, SF Pro metrics hard-coded. |
| 123 | type-rhythm-sync · font-weight-pump | typography | 1 | — | Weight pumps on drum beats; music-bound. |
| 124 | type-rhythm-sync · karaoke-fill-sync | typography | 5 | CAPTION, EMPH | Each word fills as narration reaches it; exactly the narration-synced caption we need (≤6 words/screen). |
| 125 | typewriter-moves · error-retype | typography | 4 | CODE, EMPH | Type a weak word, hesitate, delete, retype the right one; 'common misconception → correction'. |
| 126 | vertical-word-roll-blur-cycle | typography | 3 | STEP | 'Built for ___' word roller; audience/variants enumeration. |
| 127 | word-relay-filmstrip | typography | 2 | — | Filmstrip of pages + relay word; portfolio. |
| 128 | word-relay-geometry | typography | 2 | EMPH | Three benefit words each with geometry; brand values. |
| 129 | avatar-bracket-carousel | ui-entrance | 2 | — | 'Your ___ agent' with avatar carousel; persona product. |
| 130 | bezier-source-converge-merge | ui-entrance | 4 | ARCH | Four sources curve into one point with travelling packets; many clients → one entry (LB / gateway). |
| 131 | card-stack | ui-entrance | 3 | STEP | Cards spring in, stack, fan out, one pulled; 'a set of options, pick one'. |
| 132 | carousel-3d | ui-entrance | 2 | — | 8-card ring carousel; portfolio loop. |
| 133 | cloner-depth-echo | ui-entrance | 4 | SCALE | One card clones into 7 in depth, then pulls back; horizontal scaling / replicas / sharding. |
| 134 | deck-deal-flyin | ui-entrance | 2 | — | Cards dealt onto a grid with camera rise; textures, promo density. |
| 135 | doc-park-left-pill-deal | ui-entrance | 5 | STEP, CMP | Source parks left, three conclusion pills dealt to narration with word-darkening captions; narration-driven points beside a visual. |
| 136 | draw-svg-trace | ui-entrance | 5 | CALLOUT, EMPH | Ink line traces an element's outline, closes, content fades in; circle one component or one line of code. |
| 137 | element-body-moves · contact-shadow-lift | ui-entrance | 4 | CALLOUT | Card lifts off the table with shadow growing; 'focus this one' without effects. |
| 138 | integration-hub-map | ui-entrance | 4 | ARCH | Page flips into a hub; five spokes connect at once with flowing pulses; LB→servers fan-out. Heavy (652 lines), neon. |
| 139 | list-reveal | ui-entrance | 5 | STEP, RECAP | Items scale in on 10f stagger while the list drifts; step list / recap checklist. |
| 140 | list-stack-press | ui-entrance | 3 | SCALE | Cards fly up and stack, counter ticks; a request queue filling up. Needs textures + PageCam2D. |
| 141 | neon-frame-forerun | ui-entrance | 2 | — | Neon frame races ahead, UI drops in; cyber mood. |
| 142 | neon-frame-orbit-drop | ui-entrance | 2 | — | Neon frame + orbit drop; cyber mood. |
| 143 | page-waterfall-wall | ui-entrance | 1 | — | Screenshot waterfall wall; product breadth. |
| 144 | product-card-progressive-assemble | ui-entrance | 3 | ARCH | Detail card fills field by field with a fill cursor; anatomy of a request/packet/header. |
| 145 | radial-wave | ui-entrance | 3 | ARCH, INTRO | 17×9 dot grid lights by distance from a source; network / coverage / 'system powers up'. |
| 146 | research-card-stack-scroll | ui-entrance | 2 | — | Paper cards pile at 12f each; volume promo. |
| 147 | row-embed | ui-entrance | 3 | STEP | Rows drop and embed with a seam glow; table rows (routing table) entering. Needs textures. |
| 148 | value-stagger-gradient | ui-entrance | 3 | METRIC | 16 bars stagger with value gradients, centre pulse; distribution/histogram entrance. |
| 149 | wall-reveal-moves · bento-light-up | ui-entrance | 3 | ARCH | Bento cells outlined one by one then lift; component overview grid. |
| 150 | wall-reveal-moves · wireframe-draw-on | ui-entrance | 4 | ARCH | Blueprint line drawing, then a light line sweeps and the wireframe becomes real UI; 'from sketch to system'. |

## Scene-type mapping (every key ≥3)

| Scene type | Keys (fit) |
|---|---|
| INTRO | glow-orb-ambient (5), brand-ink-open (4), dataviz-landscape-open (3), letterspace-materialize (3), tilt-reveal (3), radial-wave (3), corner-spotlight-reveal (3) |
| CHAP | title-demote-to-label (5), paper-title-card (5), blur-slide (5), marker-underline-title (5), brace-expand (4), spotlight-sweep (4), bottom-push-stack-wipe (4), lead-word-zoom-assemble (3), split-text-stagger (3), letterform-zoom (3) |
| ARCH | diagram-cascade (5), orb-flyline-relay (5), flyline-arc (5), bezier-source-converge-merge (4), integration-hub-map (4), wireframe-draw-on (4), scanline-annotate-focus (4), basic-3d-scene (4), mask-wipe (4), exploded-view (3), scanline-assemble-flyin (3), product-card-progressive-assemble (3), bento-light-up (3), radial-wave (3), text-on-path (3), pull-back-isolation (3), tilt-reveal (3) |
| STEP | list-reveal (5), doc-park-left-pill-deal (5), pill-slot-cycle (4), chip-grid-single-select-blackout (4), basic-3d-scene (4), picker-carousel-feature-cycle (3), vertical-word-roll-blur-cycle (3), card-stack (3), row-embed (3), timeline-travel (3) |
| CMP | before-after-slider-scrub (4), card-flip-reveal (4), doc-park-left-pill-deal (5), segmented-thumb-hero (3), versus-slam (3), autolayout-gap-dial (3) |
| METRIC | oscilloscope-stream (4), needle-sweep-selftest (4), unit-dot-swarm-regroup (4), axis-rescale-shock (3), tape-scroll-fixed-pointer (3), value-stagger-gradient (3), autolayout-gap-dial (3) |
| CODE | terminal-3d (5), error-retype (4), document-typewriter-reveal (3), glitch-cycle (3) |
| EMPH | marker-underline-title (5), paper-title-card (5), blur-slide (5), karaoke-fill-sync (5), draw-svg-trace (5), spotlight-sweep (4), pill-slot-cycle (4), error-retype (4), freeze-annotate (4), sheen-sweep (3), stroke-segment-build (3), pull-back-isolation (3) |
| RECAP | list-reveal (5), basic-3d-scene (4), letterspace-materialize (3), neon-triple-marquee (3) |
| TRANS | mask-wipe (4), line-carry-transition (4), bottom-push-stack-wipe (4), gradient-transition (4), invisible-cut (3), blinds-slice (3), flash-cut (3), barn-door-split (3), circle-match-iris (3), letterform-zoom (3), versus-slam (3), corner-spotlight-reveal (3) |
| **CALLOUT** *(new)* | draw-svg-trace (5), reticle-lock-on (4), scanline-annotate-focus (4), contact-shadow-lift (4), freeze-annotate (4), scan-bracket-sweep (3), glow-wake-sleep-panel (3) |
| **SCALE** *(new)* | cloner-depth-echo (4), unit-dot-swarm-regroup (4), list-stack-press (3) |
| **REVEAL** *(new)* | card-flip-reveal (4), chip-grid-single-select-blackout (4) |
| **CAPTION** *(new)* | karaoke-fill-sync (5) (also the word-darkening caption grammar inside doc-park-left-pill-deal / bezier-source-converge-merge) |
| **AMBIENT** *(new)* | glow-orb-ambient (5), gradient-transition (4) |

Why the new types: **CALLOUT** is the most frequent teaching gesture ("notice *this* part"), and five cards do it without freezing the frame. **SCALE** is a recurring system-design idea (replicas, sharding, queue growth) with dedicated cards. **REVEAL** fits the interview-prep angle ("pause and guess → answer"). **CAPTION** is mandated by WORKFLOW (captions until real VO exists) and deserves one shared component. **AMBIENT** keeps 5–15s narration holds from looking frozen.

### Demo notes for every key rated ≥4 (step 4)

Common to all 37 rows:
- **(a) Content is hard-coded.** Every top-level component is `React.FC` with no props, and content lives in module constants. Each one needs a `<NAME>_DEFAULTS` props object.
- **(b) Fixtures.** Each imports `_fixtures/Polish` (+ usually `Look`, `Brand`), and some import `Fixtures` or `Motion`. `Brand` must be stripped (it carries the video-shotcraft mark and wordmark).
- **(c) Fonts.** All use the `FONT.sans/mono` stacks (SF Pro / SF Mono first).
- **(d) Card warnings.** Most cards say "demo tuned on placeholder material → re-verify on first real use."
- **(e) Dependencies.** None imports `three` or `@remotion/motion-blur`. The motion-blur users are drone-dive-landing, crane-rise-reveal, fracture and magician-card-flourish, all rated ≤2.

| Key | Demo TSX | Extra deps / textures | Hard-coded font metrics | Props to expose for explainer content | Pitfall-protected (must not downgrade) |
|---|---|---|---|---|---|
| blur-slide | demos/typography/blur-slide/BlurSlide.tsx | Look(paper) | no | title words, subtitle, accent word | one shared `p` for y/blur/opacity; gap 2–2.5f if >8 words; line ≤~1450px |
| paper-title-card | demos/typography/paper-title-card/PaperTitleCard.tsx | none (self-contained) | no | words, accent index, sub, subDigits | copy must be concrete (C1/C2); 50–55f is the card's rhythm, extend with hold, not slower stamping |
| marker-underline-title | demos/typography/marker-underline-title/MarkerUnderlineTitle.tsx | Brand | no | title, keyword index, stroke colour | stroke starts +4–8f after title lands, 8–12f draw; slant follows type (upright → horizontal jitter) |
| title-demote-to-label | demos/typography/title-demote-to-label/TitleDemoteToLabel.tsx | Look(paper), Brand | no | chapter no., title (≤3 words), content slot (children) | nothing else moves during the 26f demotion; stacked labels shift up, never overlap |
| karaoke-fill-sync | demos/typography/type-rhythm-sync/KaraokeFillSync.tsx | Fixtures | no (mask by %, no width measuring) | words[] with start/end frames (from script or VO timings), lines | fill intervals must follow narration word boundaries; ≤6 words per screen; accent only on the current word |
| error-retype | demos/typography/typewriter-moves/TypewriterErrorRetype.tsx | Fixtures, Brand | no | prefix, wrong word, right word, timing | three-act timing (type → hesitate → delete → faster retype) |
| brace-expand | demos/typography/brace-expand/BraceExpand.tsx | Look, Brand | **yes**: `TITLE_FS=164` sized to the brace inner width | title, eyebrow | title width must equal the brace cavity: recompute HALF/size per title |
| pill-slot-cycle | demos/typography/pill-slot-cycle/PillSlotCycle.tsx | Fixtures; DOM measuring (`useLayoutEffect`-style) | measures at runtime | stem, phrases[], icons, closing phrase | phrase lengths within 2× of each other; closing line same size/weight as stem |
| list-reveal | demos/ui-entrance/list-reveal/ListReveal.tsx | Look(graphite) | no | items[] (label, icon, active), side title | container drift never returns to 0 (cap it for long holds); re-compute stagger `2+(n−1)·10f`; title enters after list is half in |
| draw-svg-trace | demos/ui-entrance/draw-svg-trace/DrawSvgTrace.tsx | Look(paper), Brand | no | target rect + radius, inner content | trace path radius must equal element radius; content only after the path closes; one subject at a time |
| bezier-source-converge-merge | demos/ui-entrance/bezier-source-converge-merge/BezierSourceConvergeMerge.tsx | Motion (480×270 DesignStage), Brand | no | sources[] (icon, label), sink (LB icon), caption | arc-length table precomputed (keep); `f0=96/len` calibration; convergence point coords bound to 440×240 viewBox; accent only on packets |
| integration-hub-map | demos/ui-entrance/integration-hub-map/IntegrationHubMap.tsx | Brand; own `FONT` const | stack only | hub, spokes[] | "all at once" two-beat timing is the card's identity; per-tube `userSpaceOnUse` gradients |
| doc-park-left-pill-deal | demos/ui-entrance/doc-park-left-pill-deal/DocParkLeftPillDeal.tsx | Motion (DesignStage) | no | left visual (any child), 3 pills, 3 captions | pill count fixed at 3 (4 doesn't fit the timeline); pill X tied to doc park width; continuous scroll must be longer than travel |
| wireframe-draw-on | demos/ui-entrance/wall-reveal-moves/WireframeDrawOn.tsx | Fixtures, Brand | **yes**: line lengths matched to measured label widths | wireframe groups, real layer | re-measure line lengths whenever labels change |
| contact-shadow-lift | demos/ui-entrance/element-body-moves/ContactShadowLift.tsx | Look(porcelain), Brand | no | cards[], selected index | shadow grows/blurs in sync with lift |
| cloner-depth-echo | demos/ui-entrance/cloner-depth-echo/ClonerDepthEcho.tsx | Look(lime), Brand | no | card content, clone count/labels, counter, headline | clones render back-to-front; unmount at opacity ≤0.005; must keep the "spread → pull back" action (no static column) |
| diagram-cascade | demos/interaction/canvas-materialize-moves/DiagramCascadeBuild.tsx | Look(aurora) | no | prompt text (or omit), tree nodes {label, fields, children}, layout | edge leads node by 8–10f; breathing origin = tree centroid; elbow joints as SVG arcs (exact arc length) |
| chip-grid-single-select-blackout | demos/interaction/chip-grid-single-select-blackout/ChipGridSingleSelectBlackout.tsx | Look, Brand | no | options[], selected, result line | one grey press frame then ink; others fade but never move |
| oscilloscope-stream | demos/data/chart-live-moves/OscilloscopeStreamV2.tsx | Look(midnight), Brand | no | series fn/values, unit, spike frame + label | spike happens once; brake to true stillness; labels ≥32px, main readout 120–176px |
| unit-dot-swarm-regroup | demos/data/chart-live-moves/UnitDotSwarmRegroupV2.tsx | Look(porcelain), Brand | no | groups per act, final number glyph | final glyph dot count must be pre-computed (320 dots, single-stroke skeleton sampling) |
| needle-sweep-selftest | demos/data/gauge-readout-moves/NeedleSweepSelftest.tsx | Brand | no | gauges[] {name, target} | ~12f sweep out, ~20f back with 5–8° overshoot; gauges staggered 3–5f; value pops on settle frame |
| before-after-slider-scrub | demos/data/before-after-slider-scrub/BeforeAfterSliderScrub.tsx | Fixtures | no | before node, after node, labels | both states share layout/camera; slow scrub stops at 40% (after-state stays visible) |
| flyline-arc | demos/effects/glow-flyline-moves/FlylineArc.tsx | Fixtures | card geometry measured from FakeDashboard | endpoints, timing | 100-segment sampling, 22f out-cubic growth, head mounts conditionally; ≥3 lines → use relay |
| glow-orb-ambient | demos/effects/glow-flyline-moves/GlowOrbAmbient.tsx (adapted: trials/glow-orb-ambient/.../GlowOrbIntro.tsx) | Look, Brand | no | done in trial (series, episode, title, subtitle, topics, runtime) | out-sine convergence before freeze; no filter/opacity on glass-card ancestors; ≤1 dark segment rule is **replaced** by our single base look |
| orb-flyline-relay | demos/effects/glow-flyline-moves/OrbFlylineRelay.tsx | Look(midnight), Brand | no | nodes[] {label, pos, colour}, hops[] {from, to, start}, headline | **landing frame = node light frame = orb surge frame (one constant)**; ≥2f offset breaks it |
| reticle-lock-on | demos/effects/fui-hud-moves/ReticleLockOn.tsx | Fixtures | no | target rect | ≤2 per episode, different targets |
| spotlight-sweep | demos/effects/light-play-moves/SpotlightSweepReveal.tsx | Look, Brand | no | title text | dual-layer same text (dim 0.07 + lit via radial mask) |
| scanline-annotate-focus | demos/effects/scanline-annotate-focus/ScanlineAnnotateFocus.tsx | Look(sand), Brand | `CHAR_W=0.6em` label estimate | targets[] {x,y,w,h,label,placement}, page child | target bboxes hand-measured; trigger time bound to bbox bottom |
| terminal-3d | demos/camera/terminal-3d/Terminal3D.tsx | Look(lime) | no | windows[] {title, command, output lines, status} | window/world/floor transforms isomorphic; cursor touches typed text (no hidden chars); ≥24f hold after READY; SpeedBlur only while flying |
| basic-3d-scene | demos/camera/basic-3d-scene/Basic3DScene.tsx | Look(graphite), Brand | no | stations[] {pose, card content}, overview | inverse rotation order Z→Y→X; poses only via POSES table |
| freeze-annotate | demos/rhythm/speed-ramp-freeze/FreezeAnnotateReal.tsx | **`_textures/live-layout.json` + live PNGs** | layout from texture | flow content, freeze target, annotation | freeze ≥45f |
| bottom-push-stack-wipe | demos/transition/bottom-push-stack-wipe/BottomPushStackWipe.tsx | Look, Brand | no | chapters[] {colour, content} | direction always up for the whole film; no in-chapter animation during the 26f push |
| card-flip-reveal | demos/transition/card-flip-reveal/CardFlipReveal.tsx | Look(graphite), Brand | no | cards[] {front, back value, back label} | front/back must be a semantic pair; 4f anticipation → 16f flip to 194° → spring to 180° |
| gradient-transition | demos/transition/gradient-transition/GradientTransition.tsx | Look, Brand | no | palette stops | — (background layer) |
| line-carry-transition | demos/transition/line-carry-transition/LineCarryTransition.tsx | Look, Brand | no | scene A line, scene B frame | ≤1 per episode; must start from an existing line |
| mask-wipe | demos/transition/shot-transitions/PortalWipeV2.tsx | Look(porcelain), Brand | no | grid of cards, target index, inner world (child) | inner world = the target's "detail world"; card face fades out in the first 0–28% of travel; 8f settle then still |
| brand-ink-open | demos/typography/brand-ink-open/BrandInkOpen.tsx | Brand | no | series name, subtitle | ≥1s still hold before exit (R1) |

## Explainer Kit v0

18 style keys. Effort: **S** ≈ <1h (props swap + re-skin), **M** ≈ 2–4h (props + hold phase + re-timing + re-skin + QA stills), **L** ≈ ≥1 day.

| # | Scene type | card · style-key | Demo TSX path | Adaptation needed | Deps | Effort | Why this one |
|---|---|---|---|---|---|---|---|
| 1 | INTRO / AMBIENT | glow-flyline-moves · glow-orb-ambient | trials/glow-orb-ambient/src/shots/explainer/GlowOrbIntro.tsx (from demos/effects/glow-flyline-moves/GlowOrbAmbient.tsx) | Done. Fix fonts (see below); extract orb field as a reusable `<AmbientOrbs>` bed for long holds | Polish, Look | S | Already built; calm; sets the dark look |
| 2 | CHAP | title-demote-to-label | demos/typography/title-demote-to-label/TitleDemoteToLabel.tsx | Split A/B into one prop-driven chapter component; `children` = scene content; dark re-skin; persistent section label across the scene | Polish, Look | M | Chapter → content handoff with no cut; label keeps "where are we" visible for 60s |
| 3 | CHAP / EMPH | paper-title-card | demos/typography/paper-title-card/PaperTitleCard.tsx | Dark re-skin; hold param; takeaway variant ("Interview tip:") | none | S | Shortest signpost; also the "key takeaway" card |
| 4 | EMPH | marker-underline-title | demos/typography/marker-underline-title/MarkerUnderlineTitle.tsx | Generalise to underline any word in any text block (definitions, captions) | Polish | S | Lowest-energy emphasis; reads like a teacher's pen |
| 5 | CAPTION | type-rhythm-sync · karaoke-fill-sync | demos/typography/type-rhythm-sync/KaraokeFillSync.tsx | Turn into a caption **layer**: sentence paging from script timings (scratch: words/2.5 s), ≤6 words/line, 2 lines, bottom-safe area, 54px+ (Q11) | Fixtures→Polish | M | WORKFLOW requires captions; this is the narration-synced grammar, and later swaps to real VO timings |
| 6 | ARCH | canvas-materialize-moves · diagram-cascade | demos/interaction/canvas-materialize-moves/DiagramCascadeBuild.tsx | Generic tree/graph layout props (nodes, edges, level positions); optional prompt bar (off by default); node card = icon + label instead of ER fields | Polish, Look | M | Builds any architecture level by level with visible cause (edge pulls node) |
| 7 | ARCH | glow-flyline-moves · orb-flyline-relay | demos/effects/glow-flyline-moves/OrbFlylineRelay.tsx | Props for nodes and a hop schedule; repeatable hops (request after request); keep the surge-sync constant per hop | Polish, Look | M | "A request travels A→B→C" is EP01's core beat; landing = node lights is very legible |
| 8 | ARCH | bezier-source-converge-merge | demos/ui-entrance/bezier-source-converge-merge/BezierSourceConvergeMerge.tsx | Sources = clients, sink = LB; keep sources visible (option to not "swallow" them); dark re-skin; replace brand mark | Motion, Polish | M | "Many clients, one entry point" in a single shot |
| 9 | STEP / RECAP | list-reveal | demos/ui-entrance/list-reveal/ListReveal.tsx | items[] props; cap drift for long holds; active-item highlight driven by narration frame; recap checklist variant | Polish, Look | S | Calm, readable, made for being talked over |
| 10 | STEP / CMP | doc-park-left-pill-deal | demos/ui-entrance/doc-park-left-pill-deal/DocParkLeftPillDeal.tsx | Left side accepts any visual (diagram, code), not just a doc; 3 pills + captions from props; timings from narration | Motion, Polish | M | Literally "narration gives points beside a visual" |
| 11 | CMP | before-after-slider-scrub | demos/data/before-after-slider-scrub/BeforeAfterSliderScrub.tsx | before/after as React children (same diagram, two states: "no LB" vs "with LB") | Polish | M | Comparison of two states of one system, conclusion stays visible |
| 12 | METRIC | chart-live-moves · oscilloscope-stream | demos/data/chart-live-moves/OscilloscopeStreamV2.tsx | Data fn + unit + one event marker props; re-skin midnight→series look | Polish, Look | M | Latency / traffic over time with one spike event |
| 13 | METRIC | gauge-readout-moves · needle-sweep-selftest | demos/data/gauge-readout-moves/NeedleSweepSelftest.tsx | gauges[] props (server name, load %); allow re-target (needles move when load shifts) | Polish | M | Per-server load is the LB story in numbers |
| 14 | CODE | terminal-3d | demos/camera/terminal-3d/Terminal3D.tsx | windows[] props (1–3 stations), lime → series accent | Polish, Look | M | Commands + output with readable 46/34px mono; 3D adds life without hurting reading |
| 15 | CALLOUT | draw-svg-trace | demos/ui-entrance/draw-svg-trace/DrawSvgTrace.tsx | Target rect/radius props; overlay mode (trace on top of an existing scene instead of revealing content) | Polish, Look | S | Teacher circles a component; zero hype |
| 16 | SCALE | cloner-depth-echo | demos/ui-entrance/cloner-depth-echo/ClonerDepthEcho.tsx | Card content = server; clone count/labels (server-1…n); headline props; lime → series look | Polish, Look | M | Horizontal scaling / replicas in one gesture |
| 17 | REVEAL | card-flip-reveal | demos/transition/card-flip-reveal/CardFlipReveal.tsx | 1–3 cards; front = question/option, back = answer; hold-before-flip param ("pause and think") | Polish, Look | M | Interview-prep quiz beat; already dark (graphite) |
| 18 | TRANS | shot-transitions · mask-wipe | demos/transition/shot-transitions/PortalWipeV2.tsx | Grid → any scene with a target rect; inner world = the next scene (drill-down into a component) | Polish, Look | M | Semantic transition: "let's zoom into the load balancer" |

**Default transition** between scenes is a hard cut or a ≤10f crossfade. A card-based transition is used only where it carries meaning (#18). **Reserve bench** (pull in when a storyboard needs it): reticle-lock-on (CALLOUT, ≤2/episode), scanline-annotate-focus (CALLOUT on dense diagrams), unit-dot-swarm-regroup (METRIC/SCALE, glyph pre-calc is L), chip-grid-single-select-blackout (REVEAL), pill-slot-cycle (STEP), error-retype (misconception→correction), integration-hub-map (ARCH fan-out, heavy), basic-3d-scene (RECAP roadmap), invisible-cut (quiet hidden cut), gradient-transition (AMBIENT), brand-ink-open (series ident, if we want one).

**Total kit adaptation estimate:** 5 × S + 13 × M ≈ 35–50h, before the gap builds below. Most of the cost is shared work (props layer, hold phase, one palette, fonts). The first 3–4 components will be slow; the rest go faster.

## Gaps
| Scene type / need | Why no card fits | Suggested hand-built approach | Effort |
|---|---|---|---|
| **ARCH: network graph with stateful packet simulation** (round robin, least-connections, health check failing a node) | orb-flyline-relay is a fixed 3-node relay; integration-hub-map is a one-shot fan-out; none has per-node state (counters, health, queue length) | `NetworkGraph` component: nodes/edges props + a **deterministic event schedule** (packet i: client→LB→server k at frame f). Reuse flyline-arc sampling + relay surge-sync for hops, needle/counter grammar for node load, contact-shadow-lift / draw-svg-trace for focus. Algorithms computed as pure functions so the visual is provably correct | L |
| CODE: code editor (config snippet, nginx/HAProxy, pseudocode) | terminal-3d is CLI only; document-typewriter-reveal is prose and needs textures | `CodePanel`: build-time tokenised (Shiki → static JSON, no runtime highlighting), JetBrains Mono ≥34px, line-focus band, typewriter reveal and error-retype grammar per line, draw-svg-trace for line callouts | M |
| CMP: side-by-side comparison table (L4 vs L7) | before-after needs identical layouts; versus-slam is only a transition | `CompareTable`: two columns × N rows, row-by-row reveal (list-reveal stagger, blur-slide curve), winner cell marked with marker-underline; optional versus-slam entry | M |
| ARCH: sequence diagram (client ↔ LB ↔ server over time, TCP handshake) | nothing has lifelines/time-ordered arrows | `SequenceDiagram`: vertical lifelines + flyline-arc style straight hops, messages labelled with text-on-path idea; same event-schedule format as NetworkGraph | M |
| RECAP / OUTRO (summary + next episode) | every outro card is a brand lockup / promo finale (fit ≤3) | Recap = list-reveal checklist (#9) with ticks; outro = GlowOrbIntro variant ("Next: Consistent Hashing") — same look, bookends the episode | S |
| CAPTION paging engine | karaoke demo is one fixed 4-word slogan | Part of kit #5 work: script → word timings → pages; later replace scratch timings with VO alignment (Phase 5) | (in #5) |

## Base look & font recommendation

**Base look: dark**, a custom palette derived from the trial's "abyss". Deep teal-black background with grain + vignette. One ink colour, and one accent for "active / request in flight" (teal). One secondary (blue) for structure. One warning colour (coral) reserved for failure / overload. No light segments.

| | Dark (recommended) | Light ("paper") |
|---|---|---|
| Kit cards tuned for it | intro (done), diagram-cascade (aurora), orb-flyline-relay (midnight), terminal-3d (lime), cloner (lime), card-flip (graphite), oscilloscope (midnight), needle-sweep (dark), list-reveal (graphite): **9 of 18**, including the most expensive ARCH/CODE/METRIC pieces | title-demote, paper-title-card, marker-underline, draw-svg-trace (paper), karaoke, before-after, bezier-converge, doc-park (light grey), mask-wipe (porcelain): **9 of 18**, mostly the cheap typography/overlay pieces |
| Teaching semantics | Glow = "live/active" (requests in flight, healthy node) reads instantly; code/terminal is natively dark; matches dev audience's IDEs | Editorial and calm; best for dense text and tables; distinctive vs. typical dark tech channels |
| Costs | Re-skin 9 light cards (marker underline → translucent accent highlighter; ink trace → light line). Dark gradients band under YouTube compression → keep `Grain` on and avoid large flat gradients. Thin lines vanish → ≥3px strokes at 1080p | Lose glow semantics; intro must be redone; flyline/orb cards lose most of their character |
| Readability | Use off-white ink (not pure white) for body text to reduce halation; ≥32px aux text, ≥54px captions (Q11) | Strong by default |

**Font strategy (Windows rendering).**
- The demos use `FONT.sans = -apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Inter, Arial` and `FONT.mono = "SF Mono", "JetBrains Mono", Menlo, monospace`.
- On this machine none of SF Pro, Helvetica Neue, Inter or JetBrains Mono is installed; only Segoe UI (variable), Cascadia and Consolas are present. The sans stack therefore resolves to **Arial** and mono to Chrome's **default monospace** (Courier New-like).
- That probably also applies to the GlowOrbIntro trial. I inferred this from the font stack plus the installed-fonts list and did not verify it with a render, because the task forbids rendering.

Recommendation:
1. **Bundle font files with the production project**: **Inter** (variable, OFL; closest metrics/feel to SF Pro, tabular numerals) for all UI and text, and **JetBrains Mono** (OFL) for code, terminal and numbers. Put the woff2 files in `public/fonts/` and load them via `@remotion/fonts` `loadFont()` (blocks render until loaded, deterministic, offline). Avoid `@remotion/google-fonts` at render time (needs network); avoid Segoe UI (not redistributable, Windows-only).
2. Override `FONT` in the **project's copy** of `Polish.tsx` (never upstream) to `Inter, Arial, sans-serif` / `"JetBrains Mono", Consolas, monospace`. Every copied demo then inherits it.
3. Re-measure the demos that hard-code SF Pro metrics if they are used: brace-expand (`TITLE_FS`/`HALF`), wireframe-draw-on (line lengths), scanline-annotate-focus (`CHAR_W=0.6em`, fine for JetBrains Mono), plus the non-kit letter-drop-physics, pill-chip-slot-cycle-handled and beat-step-list-theme-cycle.
4. Serif is not needed for the kit. If ever needed, `SERIF` falls back to Palatino Linotype on Windows; bundle Source Serif 4 instead of relying on it.

## Risks
- **Promo grammar leaking into teaching.** Overshoots, slams, flashes and spring pops are tuned to feel exciting in 5s. Under narration they pull attention from the words. Mitigations:
  - Set a per-episode energy budget: ≤1 "big" move per scene, and ≤3 full-frame impacts per episode (R4).
  - The kit avoids slam/impact cards entirely.
  - The SKILL.md "each move is the hero once per film" rule is replaced by WORKFLOW's "recurring OK, never back-to-back". Reviewers must apply the WORKFLOW rule, not P4.
- **Beat length mismatch.** Demos are 3–8s with tuned holds; scenes are 20–60s.
  - Stretching animation curves would break the tuning, so every kit component needs **explicit hold segments**: action timings stay as tuned and only the holds grow. Several demos have continuous drift that doesn't settle (list-reveal drift ends at −48px; ambient orbs freeze at 145f). These need settling/looping logic for long holds without visible snaps (the out-sine convergence pitfall).
- **Readability at 1080p.**
  - Q11 minimums: captions ≥54px (5% of 1080), aux ≥32px.
  - Diagrams with more than ~7 nodes violate this at full frame. Cap nodes per frame and use mask-wipe drill-down instead of shrinking.
  - On dark backgrounds, thin hairlines and low-alpha labels disappear after YouTube compression.
- **Windows rendering.**
  - Fonts (above).
  - Heavy effects (`backdrop-filter: blur(44px)` in the intro glass card, full-screen SVG `SpeedBlur`, large radial gradients) are slow on CPU rendering. Expect long render times on 5–8 min episodes. Use `--concurrency` ≤ cores, and keep heavy layers off long holds (render ambient as a pre-rendered video bed if needed).
  - Chrome download issues → `--browser-executable`.
- **Fixture drift.** Every demo pulls `_fixtures/Polish` / `Look` / `Brand` (and `Motion` for 2 kit items). Copy them once into the episode project (later `productions/_kit/`), strip `Brand`, add the series palette to `Look`, and never edit upstream.
- **Brand leakage.** Demos contain the video-shotcraft mark, wordmark and taglines (`Brand.tsx`, `PITCH`). Every adapted component must be checked for leftover brand text in the final review.
- **Caption density.** At 150 wpm, ≤6 words per line means a page change every ~2.4s. The karaoke fill could be tiring over 8 minutes. One option is a quieter mode (sentence caption, current word slightly brighter); see Q4.
- **Sound assumptions.** Card sound notes assume BGM beat sync and promo SFX. Our audio is voice-first, so SFX need to be sparser and softer.
- **Data honesty.** METRIC cards are tuned on illustrative numbers. For teaching, numbers must be either clearly labelled "illustrative" or sourced. Algorithm visuals must be computed (not hand-placed), so the animation never teaches something wrong.

## Decisions made (and why)
- **Scored style keys, not cards** (150 rows). Variants of the same card differ a lot in teaching value, e.g. tension-camera-moves: bullet-time 2 vs pull-back-isolation 3.
- **Excluded from the kit everything that needs `_textures/` real-page screenshots** (freeze-annotate, list-stack-press, row-embed, document-typewriter-reveal, crash-zoom-punch) **or `@remotion/motion-blur`**. Our visuals are concept diagrams, not product pages, and each would need a substitute subject anyway.
- **Added 5 scene types** (CALLOUT, SCALE, REVEAL, CAPTION, AMBIENT) because the library has strong, distinct cards for them and they recur in system-design teaching.
- **One "signature" transition only (mask-wipe)**, with hard cuts/crossfades as the default. This follows WORKFLOW's "quiet ones; hidden cuts preferred" and keeps attention on the narration.
- **Disagreed with three WORKFLOW candidate cards:**
  - `rhythm/beat-step-list-theme-cycle` (0.6s/beat, three channels; unreadable under VO → 2).
  - `rhythm/quad-split-parallel-scenes` (information bombardment → 2).
  - `typography/gradient-word-sweep` (hype, lightning → 2).
  - Also, WORKFLOW's "effects/spotlight-sweep-moves" for emphasis is a different card from the one that fits. The usable one is `light-play-moves · spotlight-sweep` (4); spotlight-sweep-moves A/C are UI-panel reveals (3).
- **Did not update `docs/README.md` task status.** The task restricts writes to `docs/reports/`. The status row is left for you to flip on approval.

## Problems / risks found
- `demos/README.md` says 152 cards; `library.json` has 124 cards / 150 style keys (the README predates the cull). The index is authoritative.
- Some cards' 参考实现 sections don't follow one format (two have the path under 已知坑, e.g. chart-live-moves, shot-transitions). Resolving card → TSX needs a human/agent read, not a regex. Worth knowing for TASK-003 automation.
- `pill-slot-cycle` measures text in the DOM at render time. It works in Remotion but is the one kit-adjacent demo that isn't a pure function of frame plus constants. Verify that it stays deterministic after the font swap.
- The trial's GlowOrbIntro very likely rendered with Arial (see font section). Worth a re-render after fonts are bundled.

## Questions for the creative director
1. Approve Explainer Kit v0 (18 keys above), or name swaps from the reserve bench?
2. Dark base look (abyss-derived: teal accent, coral for failures): yes / prefer light paper?
3. Bundle Inter + JetBrains Mono as the series fonts: yes / other pair?
4. Captions: full karaoke word-fill throughout, or sentence captions with karaoke only on key lines?
5. Do you want a short series ident (brand-ink-open, ~3s) before the episode intro card? If yes, what's the series name?
6. OK that mask-wipe is the only "designed" transition and everything else is a hard cut or short crossfade?
7. Should the `NetworkGraph` packet-simulation component (the biggest gap, effort L) be scoped into TASK-003's vertical slice, or built as its own task first?

## Effort log
| Step | Time (rough) | Reusable vs one-off |
|---|---|---|
| Read CLAUDE/README/WORKFLOW/task/report template | ~5 min | one-off per task |
| Parse library.json, dump all 150 keys (script) | ~5 min | **reusable**: the dump + coverage-check script can rerun when the library updates |
| Score 150 keys + scene mapping | ~30 min | reusable as the series' shot index (refresh only for new cards) |
| Read cards ≥4 (pitfalls, 参考实现) + TSX scan (imports, textures, metrics, props, look) for 37 keys | ~30 min | reusable: the demo-notes table feeds TASK-003 directly |
| Font check on this machine | ~5 min | one-off |
| Kit selection, gaps, look/font, report writing | ~30 min | one-off |
Total ≈ 1h45 of agent time. The scan was structural: header design notes, imports, metrics and pitfalls. It was not a line-by-line review of all 37 demos, which happens per component in TASK-003 when each is adapted.

## Proposed next step
After you approve the kit (and answer Q2–Q4, which affect the shared palette, fonts and caption layer), run **TASK-002 (EP01 script + storyboard)**. Each storyboard scene should name its scene type and kit key from the table above, so that TASK-003 can start from the exact demo paths and pitfall list here. If Q7 = "own task", insert a small NetworkGraph spike before TASK-003.
