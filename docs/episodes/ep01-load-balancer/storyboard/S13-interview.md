# S13 — Interview corner

- Episode time (scratch): **5:13.4–6:04.9** · duration 51.6s · lead 20f + 101 words × 12f + think-holds 270f + tail 45f = **1547f**
- Scene type: CHAP + REVEAL · Transition in: hard cut · Big move: Card flips (element-level, one per question)
- Words: 101 · status: draft, scratch timing (words/2.5)

## Narration with beats

> **[B1: title "Interview corner" rises, demotes to label; three dark question cards stand in a row (520×600), fronts visible but dimmed]** Let's turn this into interview answers. Pause and try each one first. **[B2: card 1 brightens: "Q1 · L4 vs L7: what's the difference?"]** Question one: what's the difference between layer 4 and layer 7 load balancing? **[HOLD 90f — think pause, no VO]** **[B3: card 1 flips (4f anticipation → 16f to 194° → spring to 180°); back: answer]** Layer 4 routes connections by IP and port. Layer 7 reads the request and routes by content, like the path or a cookie. **[B4: card 2 brightens: "Q2 · Least connections over round robin: when?"]** Question two: when would you pick least connections over round robin? **[HOLD 90f — think pause, no VO]** **[B5: card 2 flips; back: answer]** When requests take very different amounts of time, or connections stay open, like WebSockets. **[B6: card 3 brightens: "Q3 · How do you stop the LB being a single point of failure?"]** Question three: how do you stop the load balancer from being a single point of failure? **[HOLD 90f — think pause, no VO]** **[B7: card 3 flips; back: answer; all three answers readable together]** Run it redundantly: an active-passive pair with failover, or several behind DNS.

## Beat list

| Beat | Trigger word | Frame (scene) | Episode time | Motion | Shot card · style-key / component | Hold |
|---|---|---|---|---|---|---|
| B1 | Let's | 20 | 5:14.0 | title "Interview corner" rises, demotes to label; three dark question cards stand in a row (520×600), fronts visible but dimmed | title-demote-to-label · title-demote-to-label + card-flip-reveal · card-flip-reveal | — |
| B2 | Question | 164 | 5:18.8 | card 1 brightens: "Q1 · L4 vs L7: what's the difference?" | card-flip-reveal (front focus) | 90f think-hold after question, "Pause & think" cue |
| B3 | Layer | 410 | 5:27.0 | card 1 flips (4f anticipation → 16f to 194° → spring to 180°); back: answer | card-flip-reveal · card-flip-reveal | answer stays to end |
| B4 | Question | 686 | 5:36.2 | card 2 brightens: "Q2 · Least connections over round robin: when?" | card-flip-reveal (front focus) | 90f think-hold, "Pause & think" cue |
| B5 | When | 908 | 5:43.6 | card 2 flips; back: answer | card-flip-reveal · card-flip-reveal | — |
| B6 | Question | 1076 | 5:49.2 | card 3 brightens: "Q3 · How do you stop the LB being a single point of failure?" | card-flip-reveal (front focus) | 90f think-hold, "Pause & think" cue |
| B7 | Run | 1358 | 5:58.6 | card 3 flips; back: answer; all three answers readable together | card-flip-reveal · card-flip-reveal | ≥1.5s to scene end |

## Layout at scene end
Label "07 / Interview corner". Three cards (520×600, gap 40, centred, y≈200–800), all flipped to answers:

| | Front (question) | Back (answer) |
|---|---|---|
| Q1 | "What's the difference between L4 and L7 load balancing?" | "L4 routes connections by IP + port. L7 reads the request and routes by content (path, cookie)." |
| Q2 | "When would you pick least connections over round robin?" | "When request times vary a lot, or connections stay open (e.g. WebSockets)." |
| Q3 | "How do you stop the load balancer being a single point of failure?" | "Run it redundantly: an active-passive pair with failover, or several LBs behind DNS." |

## On-screen text & colours
- Front: dark card (`bg` + 6% `ink`), "Q1" eyebrow in mono `teal`, question 40px Inter 600 `ink`. Unfocused cards dim to 45%.
- Back: a raised, slightly lighter dark surface with a `teal` top rule; answer 38px Inter 500 `ink`. **Deviation:** the demo's back face is porcelain white, which would be a light segment; the "answer gets lit" idea is kept through the brighter surface.
- "Pause & think" cue during each 90f hold, under the focused card: the words "Pause & think" (32px Inter `ink2`) above small mono countdown dots ●●● (`ink2`, 32px). Not a number.
- Captions: sentence mode; captions are hidden during the think-holds.

## SFX
Each flip: one light "pa" at the flip-settle frame (card-flip sound note). The three flips are far apart, so no triplet. Think-hold: silence (BGM only).

## Transition out
≤10f crossfade into S14.

## Components & props
- `ChapterLabel` — `{ chapterNo: '07', title: 'Interview corner' }`.
- `FlipCards` (adapted card-flip-reveal, kit #17) — `{ cards: [...3], focusAt: [164, 686, 1076], flipAt: [410, 908, 1358] }`. Pitfalls kept: 4f anticipation (−10°) → 16f flip to 194° (bezier 0.55,0,0.3,1) → spring to 180°; front/back are a semantic pair; the back content scales 1.08 → 1 and the label arrives 4f late.
