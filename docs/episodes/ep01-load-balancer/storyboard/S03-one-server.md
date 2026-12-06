# S03 — The problem: one server

- Episode time (scratch): **0:24.0–0:56.0** · duration 32.1s · lead 20f + 76 words × 12f + tail 30f = **962f**
- Scene type: CHAP + STEP + ARCH · Transition in: ≤10f crossfade · Big move: Server crash
- Words: 76 · status: draft, scratch timing (words/2.5)

## Narration with beats

> **[B1: title "The problem" rises, stands, demotes to top-left label; the S01 graph (calm again, load 20%) parks left]** Let's start with the problem. One server has a fixed amount of CPU, memory and network. **[B2: pill 1 "Limited capacity" deals in on the right]** Go past that limit and every user feels it. You could buy a bigger machine. That's vertical scaling, **[B3: server node grows 1.0 → 1.25 with a "bigger" tag; pill 2 "Bigger machines hit a ceiling" deals]** and it helps for a while, but machines only get so big, and the biggest ones get expensive. Worse, **[B4: server crashes: node turns coral + "DOWN"; in-flight and later requests fail (coral ✗)]** if that one server crashes, or you restart it for an update, your whole app is down. **[B5: pill 3 "Single point of failure" deals in coral outline]** That's a single point of failure.

## Beat list

| Beat | Trigger word | Frame (scene) | Episode time | Motion | Shot card · style-key / component | Hold |
|---|---|---|---|---|---|---|
| B1 | Let's | 20 | 0:24.6 | title "The problem" rises, stands, demotes to top-left label; the S01 graph (calm again, load 20%) parks left | title-demote-to-label · title-demote-to-label + doc-park-left-pill-deal · doc-park-left-pill-deal | — |
| B2 | Go | 212 | 0:31.0 | pill 1 "Limited capacity" deals in on the right | doc-park-left-pill-deal · doc-park-left-pill-deal | ≥1s |
| B3 | and | 428 | 0:38.2 | server node grows 1.0 → 1.25 with a "bigger" tag; pill 2 "Bigger machines hit a ceiling" deals | doc-park-left-pill-deal · doc-park-left-pill-deal + NetworkGraph node scale | ≥1s |
| B4 | if | 656 | 0:45.8 | server crashes: node turns coral + "DOWN"; in-flight and later requests fail (coral ✗) | NetworkGraph (server down) | ≥1s |
| B5 | That's | 860 | 0:52.6 | pill 3 "Single point of failure" deals in coral outline | doc-park-left-pill-deal · doc-park-left-pill-deal | ≥1s to scene end |

## Layout at scene end
- Top-left: section label "01 / The problem" (from title-demote).
- Left ~45%: the parked single-server graph (scale 0.8: `c1..c3` at x≈180, `s1` at x≈700, centred y≈500). `s1` is coral, "DOWN", with failed ✗ requests. It must stay **fully visible** (deviation: the demo crops the parked document to ~35%).
- Right: three stacked pills (x≈1000–1780, y≈300 / 470 / 640), each 56px text:
  1. "Limited capacity" (`ink`, `blue` outline)
  2. "Bigger machines hit a ceiling" (`ink`, `blue` outline)
  3. "Single point of failure" (`coral` outline + icon)

## On-screen text & colours
- Parked labels at 40px font × 0.8 = 32px effective (Q11 minimum). The server's "bigger" tag in mono is ≥32px effective.
- The pills' own word-darkening sub-captions from the demo are **off**: the global caption layer carries the narration, so the text is not shown twice.

## NetworkGraph schedule
Nodes: `c1`, `c2`, `c3` (client "Client") · `s1` (server "Server"). Routing: direct, hop 36f, service 30f, capacity 4 (never reached → load ≈ 25%).
Requests: `start_k = 20 + 40k`, k = 0…21 (last start 860), client `c(k mod 3 + 1)`.
State events: `s1` **scale 1.0 → 1.25** at f428 (B3, visual only: no capacity change), `s1` **down** at f656 (B4).
Outcome rule: a request whose arrival (start + 36) is ≥ 656 fails (✗ at the server). Requests r0–r14 (starts 20…580) are served. **r15–r21 (starts 620…860) fail.** The scene ends with 7 ✗ (show max 4 at once).

## SFX
Pill deal: soft card "tap" per pill (same sample, −2 dB each). B4 crash: one low thud + short power-down tone. No landing ticks (the traffic is a background bed here).

## Transition out
Hard cut to S04. S04 opens on the same graph, recovered: the server is no longer coral, so the cut reads as "let's fix it".

## Components & props
- `ChapterLabel` (adapted title-demote-to-label, kit #2) — `{ chapterNo: '01', title: 'The problem', demoteAt: 36 }`. Keep the demo's 0–16 rise, 16–36 stand, 36–62 demote (26f, nothing else moves).
- `PillDeal` (adapted doc-park-left-pill-deal, kit #10) — `{ left: <NetworkGraph …parked/>, pills: [{text:'Limited capacity'},{text:'Bigger machines hit a ceiling'},{text:'Single point of failure', tone:'coral'}], dealAt: [212, 428, 860], subCaptions: false }`. Pitfalls kept: exactly 3 pills, pill X tied to park width.
- `NetworkGraph` (parked variant: `scale: 0.8`, `labelSize: 40`).
