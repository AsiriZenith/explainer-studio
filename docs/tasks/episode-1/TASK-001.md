# TASK-001 — Shot-library audit for explainer videos

**Type:** research / report only — **no code, no rendering, no edits outside docs/reports/**.
**Output:** `docs/reports/REPORT-001.md`
**Gate:** stop after the report. The creative director approves the "Explainer Kit".

## Context
Read first: `CLAUDE.md`, `docs/README.md`, `docs/WORKFLOW.md` (esp. "Scene types").
The library was tuned for product promos. We need to know which shot recipes work as
**beats inside 20–60s narrated explainer scenes**, and what adapting each would cost.

## Inputs
- `SKILL.md` (core ideas 1–9 — craft rules we keep)
- `gallery/api/library.json` (card names + style keys — the canonical index)
- `references/shots/**/*.md` — frontmatter of **all** cards; full text for any card you rate ≥4
- `demos/README.md` (shared fixtures, motion-blur list, macOS-font caveats)
- For every card rated ≥4: the exact demo TSX from its "参考实现" section
- `references/aesthetic-rules.md`
- `trials/glow-orb-ambient/src/shots/explainer/GlowOrbIntro.tsx` (example of an adaptation we already did)

## Steps
1. Build the full card list from `library.json` (cards and style keys). Count them.
2. For each card + style key, record: category, one-line English summary, duration, energy,
   and an **Explainer fit score 1–5**:
   - 5 = directly usable as a scene type or a recurring beat for teaching concepts
   - 3 = usable with moderate adaptation (content swap + re-timing)
   - 1 = promo-only (product-page dependent, hype/beat-cut grammar, no teaching value)
3. Map every card scoring ≥3 to one or more **scene types** from WORKFLOW.md. Propose new
   scene types if the library suggests them.
4. For cards ≥4, read the demo TSX and note: dependencies (`_fixtures/*`, `three`,
   `@remotion/motion-blur`, `_textures/`), hard-coded macOS font metrics, real-page
   screenshots needed, what must change to carry explainer content (props to expose),
   and which parameters are pitfall-protected.
5. Pick the **Explainer Kit v0**: 12–18 style keys that together cover every scene type,
   with a short reason each. Prefer moves that read well when held for several seconds
   and under narration. Flag any scene type with no good card (we'll hand-build it).
6. Recommend a **base look** for the series (dark vs light) based on the kit, with trade-offs.
7. Recommend the **font strategy** for Windows rendering.

## Report sections (in addition to the template in docs/reports/README.md)
- `## Library overview` — totals per category, how many scored 5/4/3/2/1
- `## Full fit table` — | card · style-key | category | fit | scene type(s) | one-line note |
- `## Explainer Kit v0` — | scene type | card · style-key | demo TSX path | adaptation needed | deps | effort (S/M/L) |
- `## Gaps` — scene types with no good card + suggested hand-built approach
- `## Base look & font recommendation`
- `## Risks` — e.g. promo grammar leaking into teaching content, readability at 1080p, Windows rendering

## Done when
- Every card/style key in library.json appears in the full fit table (state the count).
- Kit covers every scene type or lists it under Gaps.
- No file outside `docs/reports/` was created or modified.
