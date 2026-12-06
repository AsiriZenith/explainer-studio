# EP01 — Load Balancer · BRIEF (human-written)

- **Series:** System Design · Interview Prep
- **Language:** English
- **Target length:** 5–8 min (aim ≈ 6 min ≈ 850–950 narration words)
- **Audience:** junior & mid-level software engineers, CS / SE / IT undergraduates
- **Format:** 16:9, 1920×1080, 30fps (9:16 cut-downs later, not now)
- **Voice:** TBD (own voice or free local TTS). Until then: captions + scratch timing.
- **Music:** optional, low, non-distracting. No beat-sync.

## Learning goals (viewer can, after watching)
1. Explain why a single server becomes a bottleneck and a single point of failure.
2. Describe what a load balancer does and where it sits in an architecture.
3. Compare common algorithms: round robin, weighted round robin, least connections, IP hash.
4. Explain health checks and what happens when a server dies.
5. Tell L4 from L7 load balancing and when to use each.
6. Answer 2–3 typical interview questions on load balancers.

## Outline (Claude Code may restructure, but must justify in decisions.md)
1. Hook — "Your app just went viral. One server. What breaks first?"
2. Intro card (reuse `GlowOrbIntro` from trials/glow-orb-ambient)
3. The problem — one server: overload, single point of failure
4. The idea — put a load balancer in front; scale horizontally
5. Algorithms — round robin → weighted → least connections → IP hash (sticky sessions)
6. Health checks — detect and remove a dead server, traffic re-routes
7. L4 vs L7 — what each sees, trade-offs, examples (e.g. NGINX/HAProxy/cloud LBs, generic)
8. The LB is now a SPOF? — redundancy (active-passive / multiple LBs, DNS)
9. Interview corner — 2–3 questions with short model answers
10. Recap + next episode teaser

## Must avoid
- Vendor-specific deep dives; stack-specific code (keep it generic).
- Unverified numbers. Any figure on screen must be illustrative and labelled as such, or sourced.
