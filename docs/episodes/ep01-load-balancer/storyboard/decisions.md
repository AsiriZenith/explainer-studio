# EP01 — Decisions log (storyboard draft v1)

Every choice that deviates from BRIEF.md, the Explainer Kit (REPORT-001) or WORKFLOW.md, with the reason.
Look, fonts and captions are decided (REPORT-001-feedback) and are not reopened here.

## Structure vs BRIEF outline

| # | Decision | Deviation from | Reason |
|---|---|---|---|
| D1 | BRIEF section 5 "Algorithms" becomes **5 scenes**: S05 overview + S06 round robin + S07 weighted + S08 least connections + S09 IP hash | BRIEF outline (one section) | One idea per scene (WORKFLOW). Each algorithm needs its own computed schedule, and a 2-minute single scene would break the 20–60s scene rule. |
| D2 | BRIEF 8 "The LB is now a SPOF?" → S12 titled **"Redundancy"** | BRIEF wording | title-demote-to-label works best with ≤3-word titles (card note). The question itself is the first narration line. |
| D3 | BRIEF 10 "Recap + next episode teaser" → **S14 recap + S15 next-episode card** | BRIEF (one section) | Different scene types: a list-reveal checklist vs a GlowOrbIntro bookend. Splitting keeps both simple. |
| D4 | Teaser topic = **Consistent hashing** | BRIEF (topic unspecified) | S09 sets it up directly ("IP hash breaks when servers come and go"). Needs your confirmation as the EP02 topic (Q4 in REPORT-002). |
| D5 | The hook stays a **cold open before the intro card** (S01 → S02) | — (matches BRIEF order) | Noted only because the intro card then carries no narration. |
| D6 | Interview questions: **L4 vs L7 · least connections vs round robin · LB as SPOF** | BRIEF ("2–3 typical questions") | Each tests a different learning goal (5, 3, 4+redundancy), and all are fully covered earlier in the episode. Health checks appear inside Q3's spoken answer. |

## Content / correctness

| # | Decision | Reason |
|---|---|---|
| D7 | **IP hash uses a labelled toy hash** (sum of the 4 octets, `mod N`). Example IPs come from the RFC 5737 documentation range `203.0.113.0/24` | Real LBs use proper hash functions, which can't be shown readably. A toy that is labelled "toy hash" is honest and lets viewers check the maths. Documentation IPs avoid pointing at real hosts. |
| D8 | S09 shows a **pool change** (server 3 leaves → `mod 2`). User C moves although its server is fine | This is the most direct computed proof of the `mod N` problem, and it motivates the EP02 teaser. |
| D9 | **Responses are not drawn**. A connection counts as active from the LB decision until the server finishes | Drawing return packets doubles the dots on screen. Least connections stays correct as long as the active window is defined consistently (stated in S08 and the shared conventions). |
| D10 | **Weighted RR = smooth (interleaved) variant**: s3, s1, s2, s3 | It avoids bursts on the heavy server and reads better. Narration only claims the 2:1 ratio, which holds for any WRR variant. |
| D11 | **Health-check parameters** (every 60f, 2 fails → down, 2 passes → up) are illustrative. Narration stays qualitative ("every few seconds", "a few failed checks"). Check dots are drawn only from B2 on | No unverifiable numbers (BRIEF "Must avoid"). In reality checks run all the time; showing them only from B2 keeps the first 4s calm. |
| D12 | S10 shows **one request failing before detection** (r11) | It is honest: detection has a gap. It also teaches retries. Without it the animation would imply instant failover. |
| D13 | S01 overload model: **4 workers + queue of 4 → 503** | It is a simple, computed version of "slow, then failing" that matches the narration word for word. No real capacity numbers are claimed, and every number on screen counts the toy's own requests. |
| D14 | S11 names **NGINX, HAProxy and cloud load balancers** only in a footer, as "both layers" | BRIEF asks for generic examples and no vendor deep dives. The footer claim is true for all three. |
| D15 | TLS termination, connection draining, slow start, global/geo load balancing and DNS round robin are **left out** | Time budget (6–7 min). They are candidates for a later "LB deep dive" episode. |
| D16 | **No per-user colours** in S09: users are identified by letters and labels | The palette reserves `teal` / `blue` / `coral` for meaning. Colour is never the only cue. |

## Kit / shot-card adaptations

| # | Decision | Deviation from | Reason |
|---|---|---|---|
| D17 | **doc-park-left-pill-deal** (S03): the parked visual is a live graph kept **fully visible** (≈45% width, scale 0.8), not a document cropped to ≈35%. The pills' own word-darkening sub-captions are **off** | Card demo | The server must stay visible because it crashes on screen. The global caption layer already shows the narration, so the sub-captions would duplicate it. Pitfalls kept: exactly 3 pills, pill X tied to the park width. |
| D18 | **card-flip-reveal** (S13): the back face is a raised dark surface with a `teal` rule, not porcelain white. Flips are spaced by narration plus 90f think-holds, not a 12f stagger | Card demo (graphite + white backs, 12f stagger) | Dark-only look (no light segments). The interview "pause and think" beat needs time. Pitfalls kept: 4f anticipation, 16f to 194°, spring to 180°, semantic front/back pairs. |
| D19 | **title-demote-to-label** is the recurring chapter device (8 chapter starts). Algorithm scenes reuse the label with a **sub-label** instead of re-demoting | Card demo (two-style A/B sequence) | Series identity: one chapter grammar, used over and over (WORKFLOW allows recurring scene types). Pitfall kept: nothing else moves during the 26f demotion, and labels are replaced, never stacked. |
| D20 | **mask-wipe** used once (S04 → S05): the LB card opens into the "how does it choose?" world | — | This is the only designed transition (REPORT-001-feedback #6). Semantic drill-down into the LB. |
| D21 | **diagram-cascade** is used only for its edge-leads-node grammar inside NetworkGraph (S04 servers + LB, S12 LB 2). No prompt bar, no tree layout | Card demo (prompt → tree) | We need nodes entering an existing graph, not a generated tree. Pitfall kept: the edge leads the node by 8–10f. |
| D22 | **paper-title-card** is used for the S01 question stamp and the S09 takeaway note (not as chapter cards) | Kit table lists it as CHAP/EMPH | title-demote already covers chapters. paper-title-card is the "takeaway" voice. Card rhythm kept (stamping speed unchanged; only the hold is extended). |
| D23 | Kit items **not used** in EP01: bezier-source-converge-merge (#8), before-after-slider-scrub (#11), oscilloscope-stream (#12), terminal-3d (#14), cloner-depth-echo (#16). needle-sweep-selftest (#13) is used only as the load-bar grammar inside NetworkGraph | Kit v0 catalog | Just-in-time rule: NetworkGraph covers "many clients → one entry" and scale-out more truthfully (computed). EP01 has no code/terminal or time-series beat. |
| D24 | **CompareTable** (gap component) for S11, instead of versus-slam / before-after | Kit | before-after needs identical layouts, and versus-slam is a high-energy transition (energy budget). A calm row-by-row table is the teaching form. |

## Timing / readability

| # | Decision | Reason |
|---|---|---|
| D25 | Captions at **56px** (not 54px) | `references/aesthetic-rules.md` Q11 asks ≥56px effective for narrative captions, which is stricter than WORKFLOW's 54px. |
| D26 | Karaoke word-fill only on **3 lines** (S01 close, S04 "scale out, not up", S09 "same IP, same server") | REPORT-001-feedback #4: sentence captions by default, karaoke only on key lines. |
| D27 | S04 tail = 80f (TASK-004, was 60f): the mask-wipe starts 20f after the narration ends, so the B7 trace holds once closed, and the window still fills (52f) before S05 starts. S14 lead = 50f, so the first checklist item lands after the title demotion (demo: demotion ends at f62) | Card timetables (PortalWipeV2: lift 12f + growth 40f; title-demote: 36–62f). |
| D28 | S13 adds three 90f **think-holds** with no narration (captions hidden), each with a visible "Pause & think" cue above the ●●● dots (REPORT-002-feedback, was 60f) | Interview-prep angle: "pause and try first". This adds 9s of runtime. |
| D29 | Consecutive NetworkGraph scenes S06–S10 (same scene type five times in a row) | WORKFLOW: recurring types are fine, but no move back-to-back. Each scene adds one new element: RR pointer → weight badges + bigger server → service rings → hash chip + carts → health pings + DOWN state. |
| D30 | The GlowOrbIntro subtitle changed from the trial's "zero overloads" to "One address in front, many servers behind" | "Zero overloads" is an over-claim (BRIEF: no unverifiable claims). |

## Energy budget check
≤1 big move per scene: ✓ (see README § Energy budget). Full-frame impacts: **1** of 3 (the mask-wipe). No slam or impact cards.
