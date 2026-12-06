# EP01 — Load Balancer · Script (draft v1, scratch timing)

Total narration: **877 words** · scratch runtime **6:38.1** (11943 frames @30fps) · timing rule `seconds = words / 2.5` (150 wpm), plus per-scene lead-in/tail holds and think-pauses (see storyboard); **S04, S08** are timed to their scratch VO instead.
Audience: junior/mid engineers, CS undergrads. Tone: conversational, one idea per sentence. No real-world numbers are claimed; every number on screen counts the animation's own requests or is a labelled toy value.

| Scene | Title | Words | Narration (words/2.5) | Scene duration (scratch) |
|---|---|---|---|---|
| S01 | Hook (cold open) | 42 | 16.8s | 18.3s |
| S02 | Episode intro card | 0 | 0.0s | 5.7s |
| S03 | The problem: one server | 76 | 30.4s | 32.1s |
| S04 | The fix: load balancer, scale out | 71 | 34.1s (VO) | 37.4s |
| S05 | Algorithms overview | 21 | 8.4s | 10.1s |
| S06 | Algorithm 1: Round robin | 56 | 22.4s | 23.9s |
| S07 | Algorithm 2: Weighted round robin | 38 | 15.2s | 16.7s |
| S08 | Algorithm 3: Least connections | 67 | 25.8s (VO) | 28.3s |
| S09 | Algorithm 4: IP hash | 81 | 32.4s | 33.9s |
| S10 | Health checks | 90 | 36.0s | 37.7s |
| S11 | L4 vs L7 | 96 | 38.4s | 40.6s |
| S12 | Redundancy: who balances the balancer? | 68 | 27.2s | 28.9s |
| S13 | Interview corner | 101 | 40.4s | 51.6s |
| S14 | Recap | 49 | 19.6s | 22.3s |
| S15 | Next episode | 21 | 8.4s | 10.9s |
| **Total** | | **877** | **350.8s** | **398.1s (6:38.1)** |

## S01 — Hook (cold open)

> Your app just went viral. Suddenly everyone is using it at once, and every single request lands on one server. The CPU maxes out. Pages slow down. Then requests start failing. So what breaks first, and how do real systems avoid it?

- Words: **42** · est. narration **16.8s** · scene **18.3s** (lead 15f + 42 words × 12f + tail 30f = 549f)
- On-screen key text (must be readable): "What breaks first?"

## S02 — Episode intro card

> *(no narration — title card)*

- Scene **5.7s** (fixed GlowOrbIntro duration)
- On-screen key text (must be readable): "System Design · Interview Prep" · "Episode 01" · "Load Balancer" · "One address in front, many servers behind" · "Algorithms · Health checks · L4 vs L7 · Interview Qs"

## S03 — The problem: one server

> Let's start with the problem. One server has a fixed amount of CPU, memory and network. Go past that limit and every user feels it. You could buy a bigger machine. That's vertical scaling, and it helps for a while, but machines only get so big, and the biggest ones get expensive. Worse, if that one server crashes, or you restart it for an update, your whole app is down. That's a single point of failure.

- Words: **76** · est. narration **30.4s** · scene **32.1s** (lead 20f + 76 words × 12f + tail 30f = 962f)
- On-screen key text (must be readable): "01 / The problem" · "Limited capacity" · "Bigger machines hit a ceiling" · "Single point of failure"

## S04 — The fix: load balancer, scale out

> The fix is to stop relying on one machine. Run several identical servers instead. That's horizontal scaling: scale out, not up. But which server should a client talk to? That's the load balancer's job. It sits in front of your servers, and clients only ever see one address: the load balancer's. Every request arrives there first, and gets forwarded to one of the servers behind it. So how does it choose?

- Words: **71** · VO **34.1s** · scene **37.4s** (lead 20f + VO 34.1s (1022f) + tail 80f = 1122f)
- On-screen key text (must be readable): "02 / The fix" · "Scale out, not up" · "Load balancer" · "one address"

## S05 — Algorithms overview

> That choice is the load-balancing algorithm. We'll look at four classics: round robin, weighted round robin, least connections, and IP hash.

- Words: **21** · est. narration **8.4s** · scene **10.1s** (lead 20f + 21 words × 12f + tail 30f = 302f)
- On-screen key text (must be readable): "03 / Algorithms" · "Round robin — take turns" · "Weighted round robin — turns, scaled to capacity" · "Least connections — pick the least busy" · "IP hash — same client, same server"

## S06 — Algorithm 1: Round robin

> Round robin is the simplest. The load balancer just goes down its list of servers. Request one goes to server one, two goes to server two, three to server three, then it starts over at the top. Everyone gets an equal share. It works well when your servers are identical and requests cost about the same.

- Words: **56** · est. narration **22.4s** · scene **23.9s** (lead 15f + 56 words × 12f + tail 30f = 717f)
- On-screen key text (must be readable): "1 · Round robin" · "handled 2 / 2 / 2"

## S07 — Algorithm 2: Weighted round robin

> But what if server three is twice as powerful? Weighted round robin gives each server a weight. With a weight of two, server three gets two requests for every one the others get. Same rotation, scaled to capacity.

- Words: **38** · est. narration **15.2s** · scene **16.7s** (lead 15f + 38 words × 12f + tail 30f = 501f)
- On-screen key text (must be readable): "2 · Weighted round robin" · "w1 / w1 / w2" · "2× capacity" · "handled 2 / 2 / 4"

## S08 — Algorithm 3: Least connections

> Round robin assumes every request costs about the same. In real apps, they don't. A search is quick; exporting a big report is slow. Least connections tracks how many requests each server is handling right now, and picks the one with the fewest. Server one is stuck on that slow report, so new requests go to two and three. When it frees up, it gets traffic again.

- Words: **67** · VO **25.8s** · scene **28.3s** (lead 15f + VO 25.8s (773f) + tail 60f = 848f)
- On-screen key text (must be readable): "3 · Least connections" · "active n" · "report"

## S09 — Algorithm 4: IP hash

> Sometimes a user should stay on the same server, say, because their shopping cart lives in that server's memory. IP hash runs the client's IP address through a hash function and uses the result to pick a server. Same IP, same server, every time. That's a sticky session. The catch: if a server dies, or you add a new one, many users suddenly hash somewhere else and lose their carts. That's why many teams keep sessions in a shared store instead.

- Words: **81** · est. narration **32.4s** · scene **33.9s** (lead 15f + 81 words × 12f + tail 30f = 1017f)
- On-screen key text (must be readable): "4 · IP hash" · "User A · 203.0.113.10 (B, C)" · "326 mod 3 = 2 → index 2 → Server 3 (toy hash)" · "Better: keep sessions in a shared store"

## S10 — Health checks

> Servers fail. Processes crash, disks fill up, deploys go wrong. So the load balancer keeps checking. Every few seconds, it calls a health endpoint on each server and expects a quick, healthy reply. Now server two crashes. After a few failed checks in a row, the load balancer marks it unhealthy and takes it out of rotation. Requests sent before that can still fail, which is why clients often retry. From now on, traffic only goes to healthy servers. And when server two passes its checks again, it's added back.

- Words: **90** · est. narration **36.0s** · scene **37.7s** (lead 20f + 90 words × 12f + tail 30f = 1130f)
- On-screen key text (must be readable): "04 / Health checks" · "GET /health" · "DOWN"

## S11 — L4 vs L7

> Load balancers also differ in how much of a request they read. A layer 4 load balancer works at the transport layer. It sees IP addresses and ports, and forwards connections without reading what's inside. That makes it fast and simple. A layer 7 load balancer reads the actual HTTP request: the path, the headers, the cookies. So it can send /api to your API servers and /images to a static file server. The trade-off is more work per request. Tools like NGINX and HAProxy can work at either layer, and cloud providers offer both kinds.

- Words: **96** · est. narration **38.4s** · scene **40.6s** (lead 20f + 96 words × 12f + tail 45f = 1217f)
- On-screen key text (must be readable): "05 / L4 vs L7" · "Sees: IP address + port | the HTTP request: path, headers, cookies" · "Good at: fast, simple, any TCP/UDP | routing by content: /api, /images" · "Trade-off: can't route by what's inside | more work per request" · "NGINX · HAProxy · cloud load balancers → both layers"

## S12 — Redundancy: who balances the balancer?

> Wait. Isn't the load balancer now a single point of failure? It can be. That's why load balancers usually run in pairs. In an active-passive setup, a standby watches the active one with a heartbeat. If the active one dies, the standby takes over its virtual IP address, and traffic keeps flowing. At larger scale, teams run several active load balancers and spread users across them with DNS.

- Words: **68** · est. narration **27.2s** · scene **28.9s** (lead 20f + 68 words × 12f + tail 30f = 866f)
- On-screen key text (must be readable): "06 / Redundancy" · "LB 1 · active / LB 2 · standby" · "VIP"

## S13 — Interview corner

> Let's turn this into interview answers. Pause and try each one first. Question one: what's the difference between layer 4 and layer 7 load balancing? Layer 4 routes connections by IP and port. Layer 7 reads the request and routes by content, like the path or a cookie. Question two: when would you pick least connections over round robin? When requests take very different amounts of time, or connections stay open, like WebSockets. Question three: how do you stop the load balancer from being a single point of failure? Run it redundantly: an active-passive pair with failover, or several behind DNS.

- Words: **101** · est. narration **40.4s** · scene **51.6s** (lead 20f + 101 words × 12f + think-holds 270f + tail 45f = 1547f)
- On-screen key text (must be readable): "07 / Interview corner" · "3 questions + answers (see S13)"

## S14 — Recap

> Quick recap. One server is a bottleneck and a single point of failure. A load balancer spreads requests across many servers. Algorithms decide where each request goes. Health checks route around dead servers. Layer 4 is fast; layer 7 is smart. And the load balancer needs a backup too.

- Words: **49** · est. narration **19.6s** · scene **22.3s** (lead 50f + 49 words × 12f + tail 30f = 668f)
- On-screen key text (must be readable): "Recap" · "6 checklist items (see S14)"

## S15 — Next episode

> Remember how IP hash breaks when servers come and go? Next time, we fix that with consistent hashing. See you there.

- Words: **21** · est. narration **8.4s** · scene **10.9s** (lead 15f + 21 words × 12f + tail 60f = 327f)
- On-screen key text (must be readable): "Next episode" · "Consistent Hashing" · "Add a server without reshuffling everyone"

## Interview questions & model answers

Shown in S13 as flip cards (short form on the card back). The fuller spoken model answers below are for the video description and pinned comment.

1. **What's the difference between L4 and L7 load balancing?**  
   L4 works at the transport layer: it sees IP addresses and ports and forwards whole TCP/UDP connections without reading them. That makes it fast, simple and protocol-agnostic. L7 works at the application layer: it reads the HTTP request (path, headers, cookies), so it can route by content, for example `/api` to API servers or cookie-based stickiness. The cost is more work per request.
2. **When would you pick least connections over round robin?**  
   When requests vary a lot in how long they take, or connections stay open for a long time (WebSockets, streaming). Round robin would keep sending work to a server that is still busy; least connections sends each new request to the server with the fewest active connections.
3. **How do you stop the load balancer from being a single point of failure?**  
   Run it redundantly. Option 1: an active-passive pair that shares a virtual IP; the standby watches the active one with a heartbeat and takes over the IP if it dies. Option 2: several active load balancers, with DNS spreading clients across them. Add health checks on the servers behind it so the LB routes around failures.

## VO / caption notes

- Read "L4 / L7" as "layer 4 / layer 7"; narration already spells it out.
- `/api` → "slash A-P-I"; `/images` → "slash images". Captions show the written form.
- IP addresses (S09) are on screen only and are not read aloud.
- S13: no narration during the three 90f think-holds; captions are hidden there and the "Pause & think" cue shows instead.

## Fact-check notes (why each claim is safe)

- Vertical scaling has a ceiling and gets expensive; one server = SPOF: standard, uncontroversial.
- Smooth weighted round robin order (S07) is computed, not asserted; narration only claims "two requests for every one", which holds for any WRR variant over a full cycle.
- IP hash: narration says the hash picks a server and that adding/removing servers re-maps many users. That is true for `hash mod N`. The on-screen hash is a labelled toy (octet sum).
- Health checks: "every few seconds" and "a few failed checks in a row" are qualitative. Thresholds in the animation are illustrative (2 fails / 2 passes, 2s).
- L4/L7: NGINX (stream vs http modules) and HAProxy (`mode tcp` vs `mode http`) both work at either layer, and the major cloud providers offer both L4 and L7 managed load balancers. Kept generic, no product names beyond these.
- Active-passive with a virtual IP plus heartbeat (e.g. VRRP-style) and DNS across several LBs: standard patterns; no protocol named on screen.
