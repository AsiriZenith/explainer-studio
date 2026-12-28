# Why Distributed Systems Are Hard: One Pizza, Paid Twice

*A beginner's guide to distributed systems · UncodeDev Episode 06 companion notes*

You do not need any system design background for this. If you have written some code and ordered food online, you are ready. We will use one everyday picture the whole way: **ordering a pizza by phone**.

---

## 1. The setup: the line goes dead

You tap Pay in a food delivery app. The app says "payment timed out". You tap Pay again, and your card is charged twice. The app was working, the payment service was working, and your card was fine. Only one small message got lost.

Now do the same thing by phone. You call the pizza shop, order one pizza, and read out your card number. Then the line goes dead. **Did they hear you?**

- Maybe they are already making your pizza.
- Maybe they heard nothing at all.

From your side, both sound the same: silence. That silence is the heart of this guide.

---

## 2. One box becomes four

On day one, the app is one program with one database. That is called a **monolith**, and for a small app it is a great choice. When the app grows, a team may split it into **services** that run on their own machines and keep their own data.

![One program becomes four services](images/1-boxes.svg)

A **distributed system** is a group of separate computers that work together over a network. Services are only one way to get there. A database with a copy on a second machine counts too.

| You get | You pay with |
|---|---|
| Each part can grow alone | Messages that can get lost |
| Teams can ship on their own | Parts that fail on their own |
| Work spread over many machines | Data and clocks that don't always agree |

Look at the lines between the boxes. **Every line is a phone call.**

---

## 3. Three ways to get silence

Inside one program, a function call has no trip to make. Between two services, a message has to travel there, and the answer has to travel back. That can go wrong in three places.

![Three failures that look the same](images/2-three-silences.svg)

In your code, a network call can look just like a function call. It never behaves like one.

---

## 4. Half broken: partial failure

The shop's card machine breaks. The oven is hot, the phone works, and the driver is waiting. The shop is not closed, but it is not really open either.

In the app, Payment goes down while the other services keep running. That is a **partial failure**: some parts fail, and the rest carry on. Delivery is healthy, but it has nothing new to deliver, because no new order can get past payment.

So ask two different questions:

| Question | What it tells you |
|---|---|
| Is each service running? | The health of the boxes |
| Can a customer still get a pizza? | The health of the business |

---

## 5. When failure spreads: cascading failure

Five servers run the Order service. Each one can safely handle 200 requests a second, and 1,000 arrive every second. Then one server dies.

![The same work on fewer servers](images/3-cascade.svg)

| Servers left | Requests for each | Over the safe limit |
|---|---|---|
| 5 | 1,000 ÷ 5 = 200 | 0% |
| 4 | 1,000 ÷ 4 = 250 | 25% |
| 3 | 1,000 ÷ 3 ≈ 333 | about 67% |

Every failure makes the next one more likely. That is a **cascading failure**.

A slow service can cause one too. If Payment gets slow, Order's requests pile up while they wait, until Order has no room left. It is like a shop with every phone line full of people on hold. So good systems **keep spare room** and **never wait forever**. The longest time you are willing to wait is called a **timeout**.

---

## 6. What a timeout really says

Order asks Payment for $20 and hears nothing before the timeout. What could have happened?

| What happened | Was the card charged? |
|---|---|
| The request never arrived | No |
| The payment failed | No |
| It is still being processed | Not yet, but maybe soon |
| It worked, and only the answer got lost | **Yes** |

A timeout does not mean "it failed". **It means "I don't know".**

---

## 7. Try again, safely: the idempotency key

On the phone, you would say: "I'm calling about order 42. Did you get it?" The shop checks its list, and nobody makes a second pizza.

Services do the same with an **idempotency key**:

1. **Before the first try**, the app creates one unique number for this payment.
2. It sends that number with the request.
3. If it has to try again, it sends **the same number**.
4. Payment finds the number in its records. It returns the saved answer, and does not charge again.

![New keys charge twice, one key charges once](images/4-key.svg)

An operation is **idempotent** when doing it twice has the same effect as doing it once.

> The number belongs to the payment, not to the tap. If every tap creates a new number, Payment sees two different payments. That is how one pizza gets paid for twice.

---

## 8. Same order, three answers

You have paid at the counter, but your ticket has not reached the kitchen yet. Ask the counter, and your order is paid. Ask the kitchen, and they have never heard of you. Nobody is lying. The news just hasn't arrived.

| Service | Order 42, right now | A moment later |
|---|---|---|
| Payment | paid | paid |
| Order | confirmed | confirmed |
| Restaurant | **pending** | confirmed |

This is called **eventual consistency**: the parts can disagree for a while, but once every update has arrived, they match.

- **May be late:** the status on a screen, search results, reports.
- **May not be late:** money. If you have $20 left, two services must not both spend it.

---

## 9. Whose clock is right?

Every machine has its own clock, and clocks drift apart a little. The difference is called **clock skew**. (Three seconds is a toy number. Real gaps are usually much smaller.)

![Logs and correct time](images/5-clocks.svg)

Computers correct their clocks by asking time servers, with a protocol called **NTP**. That brings the clocks close together, but never perfectly equal. So don't trust timestamps alone to tell you what happened first. One simple fix is to **number the steps** of each order: 1 created, 2 paid, 3 cooking.

---

## 10. A real case: Cloudflare, July 2, 2019

Cloudflare sits in front of a huge number of websites. That day, it released one new security rule. A search pattern inside the rule needed far too much computing.

- Normal software releases went out in stages. These rules could go **everywhere at once**, so that the team could react quickly to attacks.
- Within seconds, the rule was on machines all over the world, and their processors went to nearly 100%.
- Websites behind Cloudflare showed errors. The outage lasted **27 minutes**.

The network was fine this time. The change itself was what spread. Many machines don't protect you if they all get the same mistake at the same moment. So release changes in small steps, and watch each step before the next one.

---

## 11. Check yourself (interview style)

Try answering out loud before reading the answer.

**1. A request timed out. Did it fail?**
You can't know. It may have failed, or it may have worked, and only the answer got lost. So retry only when that is safe, for example with an idempotency key.

**2. What is the difference between a partial failure and a cascading failure?**
In a partial failure, one part is down, and the rest carry on. In a cascading failure, that one problem overloads the other parts, and they start to fail too.

**3. Ten servers can each safely handle 100 requests a second, and 900 arrive. One server dies. Is that a problem?**
No. Nine servers share 900 requests, so each one gets 100. That is exactly the safe limit. If one more dies, eight servers get about 113 each, and that is too much.

**4. A log says "paid" at 10:00:03 and "created" at 10:00:05, from two different machines. What do you check first?**
The clocks. One of them may be slow or fast. Don't decide the order of events from timestamps alone.

---

## 12. One-minute recap

1. Silence is not failure. A timeout only means "I don't know".
2. Parts fail on their own, and failure can spread. Limit how long you wait, and keep spare room.
3. Every machine has its own data and its own clock, so they won't always agree.

## Words used in this guide

| Word | Meaning |
|---|---|
| Distributed system | Separate computers that work together over a network. |
| Monolith | An app that is built and run as one program. |
| Service | One part of an app that runs on its own. |
| Partial failure | Some parts fail while the rest carry on. |
| Cascading failure | One failure causes the next, and it spreads. |
| Timeout | The longest time you are willing to wait for an answer. |
| Idempotent | Doing it twice has the same effect as doing it once. |
| Idempotency key | A unique number that marks one operation, reused on every retry. |
| Eventual consistency | Parts may disagree for a while, then match once every update has arrived. |
| Clock skew | The difference between two machines' clocks. |
| NTP | Network Time Protocol, used to correct computer clocks. |

## Want to go deeper?

- Cloudflare's blog: *Details of the Cloudflare outage on July 2, 2019*.
- Google's *Site Reliability Engineering* book, chapter 22: *Addressing Cascading Failures*.
- Amazon Builders' Library: *Making retries safe with idempotent APIs*.
- *Designing Distributed Systems*, Brendan Burns (O'Reilly).

---

*UncodeDev · @uncodedev · Watch the animated version on the channel, and subscribe for the next episode.*
