# EP01 — Load Balancer · Storyboard index (draft v1, scratch timing)

**Total scratch runtime: 6:38.1** (11943 frames @30fps, 877 narration words) — inside the 5:00–8:00 window.
Timing: `scene frames = lead + words × 12 + think-holds + tail` (150 wpm). Crossfades (≤10f) are not subtracted. Re-time to the real VO in Phase 5. Scratch-VO scenes (S04, S08): `lead + VO length + tail`, beats placed on the VO (see each scene file).
Slice = proposed TASK-004 vertical slice (S02 + S04 + S08). Decisions and deviations: [decisions.md](decisions.md).

| Scene | Start–End (scratch) | Duration | Scene type | Shot card · style-key | Key visual | Beats | Transition in |
|---|---|---|---|---|---|---|---|
| [S01](S01-hook.md) | 0:00.0–0:18.3 | 18.3s (549f) | ARCH + EMPH | NetworkGraph (gap, direct mode) · paper-title-card | One server flooded: load 100%, queue, 503s → "What breaks first?" | 5 | — (episode start) |
| [S02](S02-intro.md) ⭐ slice | 0:18.3–0:24.0 | 5.7s (170f) | INTRO | glow-flyline-moves · glow-orb-ambient (GlowOrbIntro) | Episode title card | 1 | hard cut |
| [S03](S03-one-server.md) | 0:24.0–0:56.0 | 32.1s (962f) | CHAP + STEP + ARCH | title-demote-to-label · doc-park-left-pill-deal · NetworkGraph | Parked one-server graph + 3 pills; the server crashes | 5 | ≤10f crossfade |
| [S04](S04-load-balancer.md) ⭐ slice | 0:56.0–1:33.4 | 37.4s (1122f) | CHAP + ARCH + CALLOUT + TRANS | title-demote-to-label · canvas-materialize-moves · diagram-cascade · marker-underline-title · draw-svg-trace · shot-transitions · mask-wipe · NetworkGraph | Servers 2–3 appear, LB materialises in front, requests fan out | 8 | hard cut |
| [S05](S05-algorithms.md) | 1:33.4–1:43.5 | 10.1s (302f) | CHAP + STEP | title-demote-to-label · list-reveal | List of four algorithms | 2 | mask-wipe (from S04) |
| [S06](S06-round-robin.md) | 1:43.5–2:07.4 | 23.9s (717f) | ARCH (algorithm walk-through) | NetworkGraph (hops: glow-flyline-moves · orb-flyline-relay) | Round-robin rotation, counters end 2/2/2 | 6 | hard cut |
| [S07](S07-weighted.md) | 2:07.4–2:24.1 | 16.7s (501f) | ARCH (algorithm walk-through) | NetworkGraph (weightedRoundRobin) | Server 3 is bigger (w2); counters end 2/2/4 | 4 | hard cut |
| [S08](S08-least-connections.md) ⭐ slice | 2:24.1–2:52.4 | 28.3s (848f) | ARCH (algorithm walk-through) | NetworkGraph (leastConnections) | A slow "report" pins server 1; new requests avoid it until it frees | 5 | hard cut |
| [S09](S09-ip-hash.md) | 2:52.4–3:26.3 | 33.9s (1017f) | ARCH (algorithm walk-through) | NetworkGraph (ipHash) · paper-title-card | Users stick to servers by hash; server 3 leaves → users re-map, carts lost | 5 | hard cut |
| [S10](S10-health-checks.md) | 3:26.3–4:03.9 | 37.7s (1130f) | CHAP + ARCH + CALLOUT | title-demote-to-label · NetworkGraph (health checks) · draw-svg-trace | Server 2 fails checks → DOWN → traffic skips it → rejoins | 7 | hard cut |
| [S11](S11-l4-vs-l7.md) | 4:03.9–4:44.5 | 40.6s (1217f) | CHAP + CMP | title-demote-to-label · CompareTable (gap) · marker-underline-title | L4 vs L7 table, row by row | 7 | hard cut |
| [S12](S12-redundancy.md) | 4:44.5–5:13.4 | 28.9s (866f) | CHAP + ARCH + CALLOUT | title-demote-to-label · NetworkGraph (LB failover) · canvas-materialize-moves · diagram-cascade · draw-svg-trace | Active-passive LB pair; LB 1 dies, VIP moves to LB 2 | 5 | hard cut |
| [S13](S13-interview.md) | 5:13.4–6:04.9 | 51.6s (1547f) | CHAP + REVEAL | title-demote-to-label · card-flip-reveal | Three question cards flip to answers after think-pauses | 7 | hard cut |
| [S14](S14-recap.md) | 6:04.9–6:27.2 | 22.3s (668f) | RECAP | title-demote-to-label · list-reveal (checklist) | Six-item checklist with ticks | 7 | ≤10f crossfade |
| [S15](S15-next.md) | 6:27.2–6:38.1 | 10.9s (327f) | RECAP (outro, INTRO variant) | glow-flyline-moves · glow-orb-ambient (GlowOrbIntro variant) | Next-episode card: Consistent Hashing | 2 | ≤10f crossfade |

## Runtime by section

| Section | Scenes | Duration |
|---|---|---|
| Cold open + intro | S01, S02 | 24.0s (0:24.0) |
| Problem → fix | S03, S04 | 69.5s (1:09.5) |
| Algorithms | S05, S06, S07, S08, S09 | 112.8s (1:52.8) |
| Health checks | S10 | 37.7s (0:37.7) |
| L4 vs L7 | S11 | 40.6s (0:40.6) |
| Redundancy | S12 | 28.9s (0:28.9) |
| Interview corner | S13 | 51.6s (0:51.6) |
| Recap + next | S14, S15 | 33.2s (0:33.2) |

## Energy budget

| Scene | The one big move |
|---|---|
| S01 | Load bar → coral, 503s |
| S02 | Orb bloom (built-in) |
| S03 | Server crash |
| S04 | LB materialises (+ mask-wipe out = full-frame impact #1) |
| S05 | — (list reveal only) |
| S06 | — (counters only) |
| S07 | Server 3 grows |
| S08 | Slow-request ring on server 1 |
| S09 | Server 3 leaves pool → re-hash |
| S10 | Server 2 marked DOWN |
| S11 | — (row reveals only) |
| S12 | LB 1 fails, VIP slides to LB 2 |
| S13 | Card flips (element-level, one per question) |
| S14 | — |
| S15 | — |

Full-frame impacts in the episode: **1** (the mask-wipe S04 → S05). Budget: ≤3. Cuts between scenes are hard cuts or ≤10f crossfades.

## Shared conventions (all scenes)

- **Canvas** 1920×1080 @30fps. Side safe margin 96px.
- **Section label** (title-demote-to-label end state): top-left (96, 64), "NN / Title" 36px Inter 600 caps tracking 0.08em `ink2`; sub-label (algorithms) 40px `teal` after a " · ". It persists through the chapter and is replaced (not stacked) at the next chapter.
- **Graph area** y 150–840. **Caption band** y 880–1040: sentence captions 56px Inter 500, `ink` at 85%, current word `ink` 100%, ≤2 lines, max width 1500px, centred. Q11 asks ≥56px (stricter than WORKFLOW's 54px), so 56px is used.
- **Base look tokens** (names proposed for `_kit/src/theme/tokens.ts`): `bg` (teal-black gradient + grain + vignette), `ink` (off-white), `ink2` (secondary), `teal` = active / request in flight / healthy, `blue` = structure (edges, outlines), `coral` = failure / overload only. Strokes ≥3px.
- **Fonts**: Inter (all text), JetBrains Mono (counters, IPs, code, badges).
- **BASE_LAYOUT** (node centres): `c1` (300,300) · `c2` (300,500) · `c3` (300,700) · `lb` (960,500) · `s1` (1620,300) · `s2` (1620,500) · `s3` (1620,700). Node boxes: client capsule 220×84, LB 300×130, server 280×124 (REPORT-003-feedback Q4). Labels ≥32px effective. ≤7 nodes per frame.
- **Hop timing**: client→LB 18f, LB→server 18f (direct mode client→server 36f). The LB decides at LB arrival (`start + 18`). Landing frame = node pulse = counter change: one constant per hop (orb-flyline-relay pitfall). Tie-break everywhere: lowest server index.
- **Request visuals**: `teal` dot + short flyline tail (flyline-arc grammar). Failure = `coral` flash + ✗ badge. Responses are not drawn (decision D9).
- **SFX vocabulary** (light, voice-first): landing tick (2 alternating samples, −3 dB steps, first 3 per scene only) · materialize pop · low thud (failure, ≤1 per event) · chapter-demote whoosh (same sound every chapter) · `swoosh-quick` for title stamps · flip "pa" · mask-wipe air whoosh. BGM optional, low, ducked under VO.
- **Captions** come from `script.md`. Karaoke word-fill only on: S01 last sentence, S04 "That's horizontal scaling: scale out, not up.", S09 "Same IP, same server, every time."
