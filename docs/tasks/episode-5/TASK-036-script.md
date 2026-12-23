# EP05 Database Sharding (v1): approved script

Approved by Asiri on 2026-12-23, together with the title. Source of truth for narration (the plain paragraphs) and on-screen notes (the `> screen:` lines) for TASK-036.
Changed on 2026-12-23 after Asiri watched the draft: no PDF mention at the start, and no references to earlier episodes (S03, S06, S09, S11).
Do not reword the narration without asking Asiri (pronunciation fixes go in `lexicon.yaml` / `say:` / `asr:`, not here).

Title: **Your Database Is Full. Now What?**
Look: same as EP02 v4, EP03 v2 and EP04 (`crisp`, blue + green + black).
Voice: Kokoro af_heart 1.0, same calm pauses. Burned-in captions off, .srt only. US spelling.
Length: about 1,430 words, roughly 9:45 to 10 minutes (EP04 was 1,390 words, 9:34).
Slot by the Tue/Fri/Sun plan: Tue Dec 29, 8:30 PM Sri Lanka time.

**One everyday picture the whole way: a shop's paper receipts, kept in drawers.**
(Receipts instead of a class notebook split by subject: the receipts *are* the shop's orders, so the everyday picture and the app show the same thing. "Which drawer?" is also exactly the question sharding has to answer.)

| In the shop | In the app |
|---|---|
| One full drawer of receipts | One database that can't hold or write any more |
| Three drawers, different receipts in each | Three shards |
| The rule that says which drawer | Shard key |
| December: everyone at drawer 3 | Hot shard |
| Opening every drawer to add up today's sales | Query across all shards |
| Small folders, moved whole to a new drawer | Logical shards, resharding |

One example the whole way: **the same shop as EP04, now with customers Maya (4), Leo (5) and Sam (6). The mystery: three databases, so why is only one of them busy?**

---

## S01 · Hook (cold open)
It's December, and a shop's database is full. So the team does the obvious thing. They split the orders across three databases. Now each one should do a third of the work. But the next morning, the first database is almost asleep. So is the second. And the third one is drowning. Three machines, and the shop is just as slow as before. The data was split evenly. So what went wrong? The answer is hiding in a drawer full of paper receipts.

> screen: one full database → splits into three · three load bars: 2 almost empty, the 3rd full (coral) · last line: a drawer of receipts glows in · tag "3 databases, 1 busy?"

## S02 · Channel intro (silent)
> channel-intro.mp4 + UncodeDev logo in the ring (same as EP01 to EP04)

## S03 · One full drawer (ch. 01)
Welcome to episode five of UncodeDev's system design series. Today's topic is database sharding. Picture a small shop that keeps every paper receipt in one drawer. At first, that's perfect. But the shop grows. The drawer gets full, and only one person can file receipts at a time, so a line forms. What if we just make copies of the drawer? Apps do that with a busy database. The copies are called replicas, and they share the reading. But they don't help here. A copy of a full drawer is just another full drawer. And every new receipt still has to go into every copy. Copies help you read more. They don't give you more space, and they don't help you write more.

> screen: "EP 05 · Sharding" badge (timed) · one drawer fills up, a line of new receipts waits · then two copies appear, all three just as full (label "replicas") · memory tag "a copy of full is still full"

## S04 · Split, don't copy (ch. 02)
So instead of copying the drawer, the shop splits it. Three drawers, and each one holds different receipts. Now there's three times the space, and three people can file at once. Databases can do the same. We cut the data into pieces, and put each piece on its own machine. Each piece is called a shard, and the idea is called sharding. In toy numbers, say one database can save a thousand orders a second. With three shards, and the work spread evenly, that's about three thousand. But remember those words: spread evenly. That's where our shop went wrong.

> screen: one drawer's receipts deal out into three drawers · labels change: Drawer 1/2/3 → Shard 1/2/3 · "1,000 orders/s" → "about 3,000 orders/s" (toy numbers) · "if spread evenly" gets underlined · memory tag "copies = same data, shards = different data"

## S05 · The December mistake (ch. 03)
Somebody had to choose a rule: which receipt goes in which drawer? The shop picked the month. January to April in drawer one. May to August in drawer two. September to December in drawer three. Four months each. It looks perfectly fair. But now it's December. Every new receipt says December, so every single one goes to drawer three. Everyone is in line at one drawer, and nobody is at the other two. That's called a hot shard, and that's our mystery. The old data was split evenly, but the new work wasn't. The month was a bad choice for the rule. And that rule has a name: the shard key. It's the most important choice in sharding.

> screen: three drawers labeled Jan–Apr, May–Aug, Sep–Dec, equally full · new "Dec" receipts all fly to drawer 3, its load bar goes coral, the other two stay idle · name chips "hot shard", then "shard key: month" · memory tag "even data is not even work"

## S06 · A better key (ch. 04)
Let's try a different rule: the customer number. We count off, the way a gym teacher splits a class into teams. Customer one goes to drawer one, two to drawer two, three to drawer three, and four starts again at drawer one. Maya is customer four, so all her receipts live in drawer one. Leo is five: drawer two. Sam is six: drawer three. Now it's December again. Orders come from many different customers, so all three drawers stay busy. And there's a bonus. When Maya opens "my orders," the app goes straight to drawer one. One question, one drawer. Real systems often run the number through a hash function first, to mix things up. And if one customer is huge, their drawer will still be busier. No key is perfect, but this one is much better.

> screen: from here on one fixed picture: App on the left, Shard 1, 2, 3 on the right · customers count off 1-2-3-1-2-3 · Maya 4 → 1, Leo 5 → 2, Sam 6 → 3 · December orders spread, three even load bars · "my orders" read goes to one shard only · name chip "shard key: customer" · memory tag "one customer, one drawer"

## S07 · The price
But every key has a price. The owner asks, "how much did we sell today?" Today's receipts are in all three drawers now. So the app has to ask every shard, wait for all of them, and add up the answers. If one shard is slow, the whole answer is slow. When we split by month, that same question needed just one drawer. So the key makes some questions easy, and others hard. How do you choose? Look at what your app does all day. In our shop, thousands of customers open "my orders." The owner asks for the total once in a while. So we make the common question easy, and accept that the rare one takes more work.

> screen: "Sales today?" arrow fans out to all 3 shards, three partial sums return, the slowest one last, then the total · side by side: "my orders → 1 shard, all day" / "sales today → 3 shards, sometimes" · memory tag "make the common question easy"

## S08 · Quick check (one flip card + think pause)
Quick check. Our shop is split by customer number. Someone wants the ten best-selling shoes this week. How many shards does the app have to ask? Pause and think. All three. Any customer could have bought those shoes, so the answer is spread across every drawer.

> screen: one FlipCard, "Pause & think" hold, then "All three"

## S09 · Adding a drawer (ch. 05)
The shop keeps growing, and three drawers aren't enough. We add a fourth. If we count off again, one, two, three, four, we get a nasty surprise: almost everyone moves. Out of customers one to twelve, nine change drawers. So here's a trick. On day one, don't put receipts straight into drawers. Put them into twelve small folders first, by customer number. Customer thirteen goes back to folder one. Then put four folders in each drawer. When drawer four arrives, each old drawer hands over one folder. That's it. Three folders move, and nine stay where they are. A customer never changes folder. Only the folder changes drawer. The app just keeps a small list: which folder is in which drawer. Moving data to new shards is called resharding. It's still careful work, because the shop stays open while folders move. But the move stays small.

> screen: 12 customer dots, count off by 3 → by 4, "9 of 12 moved" · reset · 12 folders, 4 per drawer · Drawer 4 slides in, folders 10, 11 and 12 move, "3 of 12 moved" · the small list updates · name chip "resharding" · memory tag "move folders, not receipts"

## S10 · One job, two drawers
There's one more trap. Maya sends Leo ten dollars of store credit. Maya is in drawer one, and Leo is in drawer two. So we take ten dollars from Maya, and then add ten to Leo. But what if shard two goes down right between those steps? Maya paid, and Leo got nothing. Inside one database, this is easy. A transaction makes sure that both steps happen, or neither does. Across two shards, that promise is much harder to keep. There are ways to do it, but they're slower and more complex. So the first rule is simple: keep things that change together in the same shard. That's another reason to file an order, and everything in it, under its customer.

> screen: Maya's card on Shard 1: $30 → $20 · Shard 2 goes dark before Leo's +$10 lands, "$10 ?" hangs between them · reset · both cards inside one database, a ring around both steps "both, or neither" · memory tag "changes together, lives together"

## S11 · Do this last
Does every app need sharding? No. Most should try simpler things first. Make slow queries faster. Add a cache, a small, fast store for answers you need again and again. Move to a bigger machine. Too many reads? Add replicas, those full copies of the database. Shard when one machine can't hold the data, or can't keep up with the writes, but plan for it before you're in trouble. And remember, shards are not copies. If drawer two is lost, a third of the customers lose their orders. So each shard usually gets replicas of its own. Split for size. Copy for safety. Big systems do both.

> screen: ladder, steps land as spoken: Faster queries → Cache "fast store" → Bigger machine → Replicas "full copies" → Sharding · then 3 shards, each with a small copy behind it · memory tag "split for size, copy for safety"

## S12 · Real world (ch. 06)
This is a real path. YouTube started with one main database, and added replicas for reads. Then the writes became too much for one machine, so they had to shard. In 2010, engineers there created Vitess, a tool that helps the app find the right shard. Today it's open source. Notion used the folder trick. In 2021, they split their data by workspace, into 480 small pieces, on 32 databases. That's fifteen pieces on each. Two years later, those databases were getting too busy. So Notion went to 96 machines, with just five pieces on each. Same 480 pieces, new homes. And their users barely noticed.

> screen: YouTube line: one database → replicas → shards, "2010 · Vitess" · then Notion: grid of 480 tiny squares, "32 databases × 15" → "96 databases × 5", the count 480 never changes · no logos

## S13 · Interview corner (ch. 07)
Let's turn this into interview answers. Pause and try each one first. Question one: what's the difference between replication and sharding? Replication puts the same data on several machines, for safety and more reads. Sharding puts different data on each machine, for more space and more writes. Question two: how do you choose a shard key? Pick one that spreads the work evenly, and lets your most common question go to a single shard. Question three: you sharded by date, and one shard is overloaded. Why? All the new data has today's date, so every write goes to the same shard. Pick a key that spreads new writes, like the customer.

> screen: 3 flip cards

## S14 · Recap: 3 things to remember
Let's wrap up with three things to remember. One: replicas hold the same data, and shards hold different data. Two: the shard key decides everything. Spread the work, and keep your most common question on one shard. Three: start with many small folders, so adding a machine moves only a few of them. And shard only when simpler fixes aren't enough.

> screen: checklist with 3 ticks

## S15 · Outro
That's database sharding: how a full drawer becomes three, and why the rule for splitting it matters so much. Want to go deeper? Grab the free PDF guide, linked in the description. If this helped, give it a like, share it with a friend who's learning system design, and subscribe so you don't miss the next episode. See you next time.

> screen: outro-loop.mp4 background · "Thanks for watching" card · "Free PDF guide ↓" (timed) · Like · Share · **Subscribe** (pulse) · tail 240 (the default from EP04 on)

---

**Chapters:** Hook · 01 One full drawer · 02 Split, don't copy · 03 The December mistake · 04 A better key · Quick check · 05 Adding a drawer · 06 Real world · 07 Interview · Recap

**Facts checked (2026-12-23)**
- MongoDB: if the shard key always increases (like a date), new inserts go to one shard, which becomes the write bottleneck. Queries without the shard key are sent to all shards. https://www.mongodb.com/docs/manual/core/sharding-choose-a-shard-key/
- YouTube: a primary plus replicas first; then write traffic was too high for the primary, so they sharded. Vitess was created in 2010. https://vitess.io/docs/overview/history/
- Notion 2021: split by workspace ID, 480 logical shards on 32 databases, 15 each. The switch took five minutes of planned maintenance. https://notion.com/blog/sharding-postgres-at-notion
- Notion 2023: 32 → 96 databases, 15 → 5 pieces on each (96 × 5 = 480, our multiplication). Notion saw no reports of downtime; at worst about a second of a "saving" spinner. https://www.notion.com/blog/the-great-re-shard
- Toy numbers: 1,000 / 3,000 orders per second, 12 folders, customer numbers, store credit amounts.
