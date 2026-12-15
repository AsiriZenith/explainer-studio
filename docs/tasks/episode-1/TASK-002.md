# TASK-002 — EP01 script + storyboard (Load Balancer)

**Type:** writing / planning — **no Remotion code yet.**
**Prerequisite:** REPORT-001 approved — decisions in `docs/reports/REPORT-001-feedback.md`
(dark look, Inter + JetBrains Mono, sentence captions, just-in-time kit, NetworkGraph as own task).
**Output:** `docs/episodes/ep01-load-balancer/script.md`, `.../storyboard/*`, `docs/reports/REPORT-002.md`
**Gate:** stop. The creative director approves script and storyboard before any build.

## Inputs
- `docs/episodes/ep01-load-balancer/BRIEF.md`
- `docs/reports/REPORT-001.md` (Explainer Kit, demo notes, gaps) + `docs/reports/REPORT-001-feedback.md` (decisions — these win)
- `docs/WORKFLOW.md` (timing rules, scene types)
- `references/aesthetic-rules.md`, `references/sound-design.md` (skim for principles)

## Steps
1. **Script** (`script.md`): conversational, clear English for juniors; ≈850–950 words
   total. Split into scenes (S01, S02, …). For each scene: narration text, word count,
   estimated seconds (words/2.5), and the on-screen key text (what must be readable).
   Include the 2–3 interview questions with short model answers. No unverifiable numbers.
2. **Storyboard index** (`storyboard/README.md`): table
   `| Scene | Start–End (scratch) | Duration | Scene type | Shot card · style-key | Key visual | Beats | Transition in |`
   plus total runtime (must land in 5–8 min).
3. **One file per scene** (`storyboard/S01-hook.md`, …) containing:
   - narration (copied from script) with **beat markers** inline, e.g.
     `A load balancer [B1: LB node appears] sits in front of [B2: three servers draw in] your servers.`
   - beat list: id, trigger word, frame offset (scratch), motion, shot card · style-key, hold
   - visual layout description (what is on screen at the end of the scene)
   - on-screen captions/labels, colours from base look
   - SFX idea (light; follow card sound notes), transition out
   - reusable component this scene will use / create, and its props
   - **for NetworkGraph scenes:** the deterministic event schedule in plain form —
     nodes (id, kind, label), and per request: id, client, algorithm decision, target server,
     trigger word; plus any node state changes (load, health) and when. TASK-003 builds the
     component from exactly these schedules.
4. **Decisions log** (`storyboard/decisions.md`): every choice that deviates from BRIEF,
   the Explainer Kit, or WORKFLOW, with reason. Look/fonts/captions are already decided — do not reopen.
   Respect the energy budget (≤1 big move per scene, ≤3 full-frame impacts per episode).
5. Choose the **vertical-slice scenes** for TASK-004: intro card + 2 core scenes that
   together exercise the hardest/most reusable scene types. At least one must be a
   NetworkGraph scene (recommend: "problem → LB appears" and one algorithm scene). Justify.
6. **Kit build list:** list the kit items (REPORT-001 numbering) and gap components this episode
   actually needs, with scene count per item. This is the just-in-time build list.

## Report sections
- `## Runtime` — total scratch runtime, per-section breakdown
- `## Scene-type usage` — which types are used how many times
- `## Kit build list` — just-in-time list (kit items + gap components), effort S/M/L, which task builds each
- `## Vertical slice proposal` — scenes + why
- `## Scratch VO plan` — which scenes need scratch VO for the slice; word counts
- `## Open questions` — anything blocking

## Done when
- Runtime between 5:00 and 8:00 (scratch).
- Every scene has a storyboard file; every beat references a kit card or a named hand-built component.
- No code written.
