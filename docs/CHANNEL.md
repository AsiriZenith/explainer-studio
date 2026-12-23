# Channel brief — what we make, for whom, and why it is different

Status: approved (2026-12-09). **Channel name: UncodeDev** · handle **@uncodedev** (user checked: available).
Tagline: *The systems behind the code.* Used by: upload packages, intro/outro
cards, storyboards (tone), and every new episode BRIEF.

## 1. One-line promise
**Clear, animated explanations of the systems behind modern software — built to help engineers understand them
deeply and answer confidently in technical interviews.**

## 2. Audience
- **Primary:** junior and mid-level software engineers preparing for technical interviews (system design and
  backend rounds), in English-speaking markets (native English speakers).
- **Secondary:** CS / SE / IT students, self-taught developers, and working engineers who want the "why" behind
  tools they already use.
- **Assumed knowledge:** can code and has used a web app/API; no prior system-design knowledge needed.

## 3. What a viewer gets from every episode
1. **The problem first** — why the thing exists (what breaks without it).
2. **The idea, shown working** — animated diagrams where requests, servers, failures and data move on screen.
   Every animation is driven by a real simulation of the concept, so what you see is what actually happens.
3. **The trade-offs** — when to use it, when not to, what it costs.
4. **Interview corner** — 2–3 real interview questions with a *pause & think* moment and a model answer.
5. **A 30-second recap** you can replay before an interview.

## 4. Topics (content pillars)
- **Scaling fundamentals:** load balancing, caching, CDNs, DNS, horizontal vs vertical scaling, autoscaling.
- **Data:** databases and indexes, replication, sharding, consistent hashing, CAP and consistency models.
- **Async & messaging:** queues, pub/sub, event-driven systems, backpressure.
- **Reliability:** health checks, rate limiting, retries and idempotency, circuit breakers, failover.
- **Backend & APIs:** REST vs gRPC, API gateways, sessions vs tokens, OAuth/JWT basics.
- **Cloud & security basics:** containers and orchestration concepts, TLS, common attack surfaces — explained
  vendor-neutrally.
- **Later:** classic "design X" interview walkthroughs (URL shortener, chat, feed) built from the pieces above;
  stack-specific episodes (e.g. C#/.NET) only after the core library exists.

## 5. Format & style
- **Length:** 6–12 minutes (topic decides; never padded). EP01 = 6:10.
- **Look:** calm dark theme, one accent colour per chapter, clean node-and-arrow diagrams, large readable labels
  (phone-friendly), burned-in captions.
- **Voice:** one consistent, clear narrator (synthetic, `af_heart`), natural pace for native speakers.
- **Sound:** soft UI clicks/pops for events; very quiet background music.
- **Structure:** hook → title card → chapters (problem → idea → mechanics → trade-offs) → interview corner → recap → outro.
- **Tone:** precise, friendly, no hype; no unverified numbers; vendor-neutral (products named only as examples).

## 6. What makes it different
- **Correct by construction:** diagrams are computed from simulations and checked against the narration
  (a story check fails the build if the picture would teach something wrong).
- **Interview-shaped:** every episode ends with questions and answers, not just theory.
- **Calm and focused:** one concept per episode, explained visually, no talking head, no filler.

## 7. Cadence
Start at **~1 episode per week** while the visual kit grows; increase once episodes need few new components.

## 8. Name criteria
A good name for this channel should:
1. Signal **engineering / systems** to the target viewer at a glance.
2. Fit the **whole catalogue** (not one topic) — fundamentals, reliability, data, interviews.
3. Carry a smart double meaning engineers enjoy, but stay **easy to say and spell** (it will be spoken by the narrator).
4. Work as a **@handle** (short, no awkward punctuation) and ideally as a domain / social handle too.
5. Not collide with an existing well-known brand in the space.

## 9. YouTube "About" text (draft — name inserted once chosen)
> UncodeDev explains the systems behind modern software — load balancers, caches, databases, queues and more —
> with clear animated diagrams that show exactly how they work. Each episode starts with the problem, shows the
> idea in motion, covers the trade-offs, and ends with real interview questions and model answers.
> Made for software engineers and students preparing for system design and backend interviews.
> New episodes weekly.

## 10. Decision
**UncodeDev — @uncodedev** (chosen by the user 2026-12-09; display name changed from "Uncode" because an unrelated
channel named "Uncode" (@uncdxx, gaming, terminal-style `>_uncode<` logo) exists — display names are not unique on YouTube). Meaning: *un-code* — unpack the systems underneath the code.
Shown on the intro card (logo + wordmark, TASK-016) and the outro card.
Channel icon/logo (later task): must **not** use a terminal-prompt `>_` motif, to stay distinct from that channel.

## 11. Branding (TASK-016)

Logo: `packages/kit/public/brand/source/UncodeDev.png` (the AI-generated raster original, never edited). Everything else is derived by
`python packages/kit/scripts/brand-extract.py` (re-runnable): `mark.png` (U + `</>` + ring), `mark-noring.png` (small sizes), `wordmark.png`,
`lockup.png`, and the animation layers `ring.png` / `u.png` / `code.png`. Brand tokens: `BRAND.violet #563bfe` (the "Dev" blue), `BRAND.white`
— not a chapter hue; only used in brand moments.

Per-episode switches live in `episode.yaml` → `channel.branding` (all optional, defaults in `spec/schema.ts`):

| key | values | default |
|---|---|---|
| `intro` | `sting` (logo reveal is the card's entrance, +20 f) · `card` (static brand card) · `classic` (no logo) · **`clip`** (TASK-032: the channel intro clip `packages/kit/public/brand/intro/channel-intro.mp4`, muted, with the logo mark landing in its ring + wordmark + tagline; the same intro for every episode, no episode title; clip missing → logo-only sting + build warning) | `sting` |
| `clip_from` / `clip_to` | seconds of the intro clip that play (`clip` only); the intro scene is `clip_to − clip_from` long | 1.5 / 8.0 |
| `outro_logo` | mark + wordmark + handle + tagline on the outro card | `true` |
| `bug.enabled` | burned-in corner mark — fallback to YouTube's own video watermark | `false` |
| `bug.corner / size_px / opacity / hide_during` | `top-right` · 72 · 0.35 · `[intro, outro, chapter_title]` | |

Channel art (profile, banner, watermark): `python tools/studio/channel_art.py <episode>` → `<episodes dir>/_channel/`. Thumbnails carry the
mark top-left (`brand: false` in `thumbnails.json` to omit). Raster limits: the mark is ≈ 825 px; use ≤ 1.25× upscale. Anything bigger needs a vector (SVG) logo.

## 12. AI playlist: Claude Developer course (TASK-A01)

A separate playlist on the same channel. It must not look like the system design series, and it must not look official.

- **Night look** (`look: night`, TASK-A03): the dark stage of the channel, with a little orange for Claude and one soft orange corner on the title card. (The white look of TASK-A01 is not used.)
- **Unofficial.** Say so in the description of every upload and of the playlist ("unofficial course, not affiliated with Anthropic"). Exam-style questions are our own, never copied from an exam.
- **No Claude logo and no Anthropic logo**, anywhere: not in the video, the thumbnail or the playlist picture. The word "Claude" as plain text is fine. The orange box is only a box.
- Lessons have no channel intro and no outro: the hook, a silent title card, then the lesson. They are joined into one long video later.
