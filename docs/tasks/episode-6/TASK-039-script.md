# EP06 Why Distributed Systems Are Hard (v2): corrected script

Written 2026-12-28 from Asiri's own script (original: `SCRIPT-ORIGINAL-narration.md`), with the changes Asiri agreed to the same day.
Source of truth for narration (the plain paragraphs) and on-screen notes (the `> screen:` lines). Asiri approves this text by starting the task.
Do not reword the narration without asking Asiri (pronunciation fixes go in `lexicon.yaml` / `say:` / `asr:`, not here).

Title (YouTube and guide): **Why Distributed Systems Are Hard: One Pizza, Paid Twice**
Other options: "Distributed Systems Explained: Why Did You Pay Twice?" · "Why Distributed Systems Fail (Explained With One Pizza)"
Look: `crisp`, with one color per service (see the task file). Voice: Kokoro af_heart 1.0. No burned-in captions. US spelling.

**One everyday picture the whole way: ordering a pizza by phone.**

| At the pizza shop | In the app |
|---|---|
| The line goes dead after you read your card number | Timeout: no answer, and you don't know why |
| "I'm calling about order 42" | Idempotency key |
| The card machine breaks, the oven still works | Partial failure |
| All phone lines full of people on hold | Requests piling up, cascading failure |
| Paid at the counter, but the kitchen has no ticket yet | Eventual consistency |

One example the whole way: **order 42, one pizza, $20. The mystery: nothing was broken, so why was it paid for twice?**

---

## S01 · Hook (cold open)
You're hungry. You open a food delivery app, pick a pizza, and tap Pay. The little circle spins. And spins. Then a message: payment timed out. So, did you pay, or not? You don't know. But you're still hungry, so you tap Pay again. A minute later, your phone buzzes. Twenty dollars. Then it buzzes again. Twenty dollars. One pizza, paid for twice. And here's the strange part. The app was working. The payment service was working. Your card was fine. Only one small message got lost on the way. So how did one lost message cost you twenty dollars?

> screen: a phone with a pizza order and a Pay button · spinner → "Payment timed out" · second tap · two "$20" notices land one after the other · tag "1 pizza, paid twice?"

## S02 · Channel intro (silent)
> channel-intro.mp4 + UncodeDev logo in the ring (same as EP01 to EP05)

## S03 · The line goes dead (ch. 01)
Welcome to episode six of UncodeDev's system design series. Today's question: why are distributed systems so hard? Let's leave the app for a minute, and order the old way, by phone. You call the pizza shop. You ask for one pizza, and you read out your card number. And right then, the line goes dead. Did they hear you? Maybe they're already making your pizza. Maybe they heard nothing at all. From your side, both sound exactly the same: silence. If you call back and order again, you might get two pizzas. If you don't, you might get none. Keep that silence in mind. It's the heart of this whole video.

> screen: "EP 06 · Distributed systems" badge (timed) · phone on the left, pizza shop on the right, a glowing call line between them · the line breaks · two thought cards: "they heard me" / "they heard nothing" · memory tag "silence tells you nothing"

## S04 · One box becomes four (ch. 02)
Now, back to the app. On day one, it's one program. Orders, payments, restaurants and delivery all live together, often with one database. That's called a monolith, and for a small app, it's a great choice. Then the app grows. Millions of people search for restaurants, but far fewer of them pay. And different teams want to ship changes without waiting for each other. So the team splits the app into services: Order, Payment, Restaurant and Delivery. Each one runs on its own machines, and keeps its own data. Together, they still look like one app. That's a distributed system: separate computers, working together over a network. Splitting into services is only one way to get there. A database with a copy on a second machine counts too. We get room to grow, and teams that can move on their own. But look at what appeared between the boxes. Lines. And every line is a phone call.

> screen: one big box "Food app" with four colored blocks and one database · the blocks slide apart into the box map, each with its own small database · name chips "monolith", then "distributed system" · the lines light up last · memory tag "every line is a phone call"

## S05 · Three ways to get silence (ch. 03)
Inside one program, asking for a payment is one line of code. You call a function, and it runs right there. There's no trip, so nothing can get lost on the way. Between two services, the same request has to travel. Order sends a message across the network. Payment reads it, does the work, and sends an answer back. And that can go wrong in three places. One: the request gets lost, so Payment never hears about it. Two: Payment is down, or too slow to answer. Three: Payment does the work, but the answer gets lost on the way home. Three different stories. But for Order, they all look the same. Silence. In your code, a network call can look just like a function call. It never behaves like one.

> screen: left: one box, `processPayment(order)`, instant tick · then zoom to Order and Payment with one line between them, a request packet goes, an answer packet comes back · three rows, one per failure, each breaking at a different place · all three end with the same "…" at Order · memory tag "3 stories, 1 silence"

## S06 · Half broken (ch. 04)
Back at the pizza shop, the card machine breaks. The oven is hot. The phone works. The driver is waiting outside. The shop isn't closed, but it isn't really open either. In our app, Payment goes down, while Order, Restaurant and Delivery keep running. That's called a partial failure: some parts fail, and the rest carry on. When a single program crashes, everything stops, and you notice right away. Half broken is harder to see. Delivery is healthy, and its light is green. But it has nothing new to deliver, because no new order can get past payment. So a healthy service isn't the same as a working business. Don't only ask, is each box running? Ask, can a customer still get a pizza?

> screen: small pizza shop: oven, phone, driver on, card machine off · the box map: Payment turns coral, three boxes keep a green light · an order travels Order → Payment and stops there · name chip "partial failure" · memory tag "healthy ≠ working"

## S07 · When failure spreads (ch. 05)
Partial failures can also spread. Say five servers run our Order service, and each one can safely handle two hundred requests a second. A thousand requests arrive every second, so all five are right at their limit. Then one server dies. The thousand requests don't go away. Now four servers share them: two hundred and fifty each. That's twenty-five percent more than they can safely take. Soon, another one falls over. Now three servers share the same thousand: about three hundred and thirty-three each. Every failure makes the next one more likely. That's a cascading failure, like falling dominoes. And a server doesn't even have to die. If Payment just gets slow, Order's requests pile up waiting for it, until Order has no room left for anyone. It's like a pizza shop with every phone line full of people on hold. That's why good systems keep spare room, and never wait forever. The longest you're willing to wait has a name: a timeout.

> screen: camera goes inside the Order box: five servers with load bars, line at "200 safe" · 5 × 200 → 4 × 250 → 3 × 333 (toy numbers), bars go amber, then coral · then Payment amber, waiting requests fill Order's slots · name chips "cascading failure", "timeout" · memory tag "each failure pushes the next"

## S08 · What a timeout really says (ch. 06)
And that brings us back to your pizza. Order asks Payment for twenty dollars. Payment charges your card, and sends back: success. But the answer gets lost. Order waits, and the timeout runs out. What does Order know now? Only one thing: no answer came in time. Maybe the request never arrived. Maybe the payment failed. Maybe it's still being processed. Or maybe it worked, and only the answer got lost. A timeout doesn't mean, it failed. It means, I don't know.

> screen: Order and Payment only · request goes, "$20 charged" at Payment, the answer packet breaks apart halfway · timer ring at Order runs out · four "maybe" cards land as spoken · big line: "timeout = I don't know"

## S09 · Try again, safely
So is it safe to try again? On the phone, you'd say: I'm calling about order forty-two, did you get it? The shop checks its list. If forty-two is there, nobody makes a second pizza. Services can do the same. Before the first try, the app creates one unique number for this payment, and sends it along. If it has to try again, it sends the same number. Payment checks its records. I've seen this one, it's already paid. So it returns the saved answer, and doesn't charge you again. That number is called an idempotency key. And an operation is idempotent when doing it twice has the same effect as doing it once. But watch the detail that matters most. The number belongs to the payment, not to the tap. If every tap on Pay creates a new number, Payment sees two different payments. One pizza, paid for twice. Mystery solved.

> screen: the packet carries a small key tag "pay-42" · Payment's notebook: "pay-42 · $20 · paid" · the retry arrives with the same key, the row lights up, the saved answer returns, total stays $20 · then the wrong way: two taps, keys "a1" and "b2", two rows, total $40 (coral) · name chip "idempotency key" · memory tag "same payment, same key"

## S10 · Quick check (one flip card + think pause)
Quick check. The app sends a payment, and gets a timeout. It tries again, with the same key. This time, the answer is: success. How many times was the card charged? Pause and think. Once. Either the first try worked, and we got the saved answer, or the second try did the work. With the same key, both end the same way.

> screen: one FlipCard, "Pause & think" hold, then "Once"

## S11 · Same order, three answers (ch. 07)
There's a quieter problem too. In the pizza shop, you've paid at the counter, but your ticket hasn't reached the kitchen yet. Ask the counter, and your order is paid. Ask the kitchen, and they've never heard of you. Nobody is lying. The news just hasn't arrived. Our services keep their own data, so the same thing happens here. Payment says order forty-two is paid. Order says it's confirmed. Restaurant still says: pending. A moment later, the message arrives, and now all three agree. That's called eventual consistency: the parts can disagree for a while, but once every update has arrived, they match. For a status on a screen, a short delay is fine. For money, it often isn't. If you have twenty dollars left, two services must not both spend it. So the real question is: which data may be late, and which may not?

> screen: three boxes with "order 42" cards: Payment "paid", Order "confirmed", Restaurant "pending" (amber) · a message packet travels to Restaurant, its card flips to "confirmed" · name chip "eventual consistency" · then two columns "may be late: status, search" / "may not: your balance" · memory tag "late is not always wrong"

## S12 · Whose clock is right? (ch. 08)
Here's the strangest one. Computers can't even agree on what time it is. Every machine has its own clock, and clocks drift apart a little. That difference is called clock skew. Look at these logs. Order created, at five seconds past ten. Payment received, at three seconds past ten. So you paid before you ordered? No. Payment's clock is three seconds slow. By the correct time, the payment came at six seconds past ten, one second after the order. Computers correct this by asking time servers, with a protocol called N T P. That brings the clocks close together, but never perfectly equal. And when thousands of things happen every second, close isn't always enough. So don't trust timestamps alone to tell you what happened first. One simple fix is to number the steps of each order. One, created. Two, paid. Three, cooking. The numbers stay in order, even when the clocks don't.

> screen: Order and Payment boxes, each with a clock: 10:00:05 and 10:00:03 (toy numbers) · log lines in the wrong order, "paid before ordered?" · Payment's clock gets "+3 s" → 10:00:06, the lines swap · NTP: the clocks move close, a tiny gap stays · steps 1 · 2 · 3 · name chips "clock skew", "NTP" · memory tag "close is not equal"

## S13 · Real world (ch. 09)
Failure can travel in other ways too. On July second, 2019, Cloudflare, a company that sits in front of a huge number of websites, released one new security rule. Hidden in it was a search pattern that needed far too much computing. Their normal software releases went out in stages. But these rules could go everywhere at once, so the team could react quickly to attacks. Within seconds, the new rule was on their machines all over the world. Processors went to nearly one hundred percent, and websites behind Cloudflare showed errors. The outage lasted twenty-seven minutes. This time, the network was fine. The change itself was what spread. Having many machines doesn't protect you, if they all get the same mistake at the same moment. So release changes in small steps, and watch each step before the next one.

> screen: a grid of small server boxes · one rule card lands on all of them in one wave, bars jump to "≈100%" · "July 2, 2019 · 27 minutes" · then the better way: 1 box → a few → all, with a check between · the name as text, no logo · memory tag "same mistake, everywhere, at once"

## S14 · Interview corner (ch. 10)
Let's turn this into interview answers. Pause and try each one first. Question one: a request timed out. Did it fail? You can't know. It may have failed, or it may have worked, and only the answer got lost. So retry only when that's safe, for example with an idempotency key. Question two: what's the difference between a partial failure and a cascading failure? In a partial failure, one part is down, and the rest carry on. In a cascading failure, that one problem overloads the other parts, and they start to fail too.

> screen: 2 flip cards

## S15 · Recap: 3 things to remember
Let's wrap up with three things to remember. One: silence is not failure. A timeout only means, I don't know. Two: parts fail on their own, and failure can spread. So limit how long you wait, and keep spare room. Three: every machine has its own data and its own clock. So they won't always agree.

> screen: checklist with 3 ticks

## S16 · Outro
That's why distributed systems are hard: many computers, one job, and a network in between that sometimes goes quiet. Next time, we'll look at how engineers build systems that survive all this. Want to go deeper? Grab the free PDF guide, linked in the description. If this helped, give it a like, share it with a friend who's learning system design, and subscribe so you don't miss the next episode. See you next time.

> screen: outro-loop.mp4 background · "Thanks for watching" card · "Free PDF guide ↓" (timed) · Like · Share · **Subscribe** (pulse) · tail 240

---

**Chapters:** Hook · 01 The line goes dead · 02 One box becomes four · 03 Three ways to get silence · 04 Half broken · 05 When failure spreads · 06 What a timeout really says · Quick check · 07 Same order, three answers · 08 Whose clock is right? · 09 Real world · 10 Interview · Recap

**What changed from Asiri's script, and why**
- Clock example: "two seconds behind" would make both events happen at the same moment. Now the clock is three seconds slow, and the payment really comes one second after the order.
- Idempotency: added that the key is made before the first try, and that a retry must send the same key. A new key per tap is what causes the double charge.
- Timeout: added the fourth case, "still being processed".
- Distributed system: added that services are only one way to get there.
- Cascade: added the next step (3 × 333), so that the spreading is visible.
- Cloudflare: kept, but told as "a change that spread everywhere", because it was not a network failure. Added 27 minutes. No logo.
- Added: the pizza phone call, a quick check, two interview questions, the guide and Subscribe outro. One "next time" line is left, at the end.
- Order 1001 became order 42, which is easier to hear. The five boxes with Notification became the four that the voice names.

**Facts checked (2026-12-28)**
- Cloudflare, July 2 2019: one WAF rule with a regular expression that exhausted the CPU, global in seconds, no staged rollout for these rules, nearly 100% CPU, 27 minutes. https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019/
- Cascading failure: a failure that grows over time as a result of positive feedback. https://sre.google/sre-book/addressing-cascading-failures/
- Idempotency: same identifier = duplicate, and the service returns an equivalent answer. https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/
- Timeouts and limited retries. https://docs.aws.amazon.com/wellarchitected/latest/framework/rel05.html
- NTP version 4: https://datatracker.ietf.org/doc/rfc5905/
- Further reading: Designing Distributed Systems, Brendan Burns (O'Reilly).
- Toy numbers: 5 servers, 200 / 250 / 333 requests per second, $20, order 42, the clock times.
