# EP03 remake (v2) — approved script

Approved by Asiri on 2026-12-22. Source of truth for narration (the plain paragraphs) and on-screen notes (the `> screen:` lines) for TASK-034.
Do not reword the narration without asking Asiri (pronunciation fixes go in `lexicon.yaml` / `say:` / `asr:`, not here).

---

Title stays: **The Speed Trick Every Big App Uses (and Its Catch)**
Look: same as EP02 v4 (`look: crisp`, blue + green + black), chosen by Asiri 2026-12-22.
Length: about 1,360 words, roughly 9 minutes (EP02 v4: 1,246 words, 8:38).
Voice: Kokoro af_heart 1.0, same calm pauses as EP02 v4. Burned-in captions off, .srt only. US spelling.
Intro: series channel intro clip + logo, replaces the episode title card.
Outro: outro loop background, "Thanks for watching" card + Like · Share · **Subscribe** pills drawn by the engine.

**One everyday picture the whole way: the fridge at home and the store down the road** (same as the PDF guide).

| In the kitchen | In the app |
|---|---|
| The store: has everything, but it's a trip | Database (50 ms, toy number) |
| The fridge: small and close | Cache (1 ms, toy number) |
| Milk is there / not there | Hit / miss |
| Old milk | Stale data |
| The date on the carton | Time to live (TTL) |
| Full fridge: toss what you haven't touched for longest | LRU eviction |
| Everyone drives to the store at once | Stampede |

One product the whole way: a **shoe, $40 → $35**.

What changes vs v1:
1. Hook is the mystery first ("the price changed, but shoppers still see the old one"), no jargon.
2. Every idea starts in the kitchen, then moves to the app, then gets its name. One memory tag per idea on screen.
3. Stale data gets two scenes (the problem, then the two fixes), because it is "the catch" in the title.
4. New **Quick check** in the middle. The dense comparison table in Real world is gone.
5. Recap = 3 things to remember, not 6.

---

## S01 · Hook (cold open)
A shop drops the price of its shoes, from forty dollars to thirty-five. The new price is saved. Everything looks right. But shoppers open the page, and still see forty. They refresh. Still forty. Nothing crashed, and nobody made a typo. This is the side effect of a trick that almost every big app uses to feel fast. And you already use the same trick at home. It's your fridge.

> screen: price tag flips $40 → $35 in the shop's database · a shopper's page still says $40, refresh, still $40 · last line: a simple fridge glows in · tag "saved $35, still shows $40?"

## S02 · Channel intro (silent)
> channel-intro.mp4 + UncodeDev logo in the ring (same as EP01 v12 and EP02 v4)

## S03 · The fridge idea (ch. 01)
Welcome to episode three of UncodeDev's system design series. Like every episode, this one comes with a free PDF guide, linked in the description. Today's topic is caching. Let's start in the kitchen. You want a glass of milk. The store down the road has plenty, but driving there for every glass would be silly. So you buy a carton once, and keep it in the fridge. The next glass takes seconds. Apps do the same thing. The store is the database. It holds everything, but every trip takes time. The fridge is the cache: a small, fast place, close by, that keeps copies of things we already fetched. In toy numbers, a trip to the database takes fifty milliseconds. The cache answers in one.

> screen: "EP 03 · Caching" badge + "Free PDF guide ↓" pill (timed) · home, fridge and store in one line, a dot makes the long trip, then the short one · the labels change: store → database, fridge → cache · "50 ms" vs "1 ms" (toy numbers) · memory tag "keep a copy close by"

## S04 · Hits and misses (ch. 02)
Let's watch it work. Our shop's cache starts empty. A shopper asks for the shoe. The app looks in the cache first, and it isn't there. That's called a miss. So the app makes the long trip to the database, and brings back the price: forty dollars. The next shopper asks for the shoe too. This time, it's in the cache. That's called a hit, and it's fast. Then someone asks for a hat. That's new, so it's a miss. Then the shoe again: another hit. Four requests, two hits. That share is called the hit ratio, and here it's fifty percent. The higher it gets, the fewer trips we make.

> screen: one fixed picture from here on: App → Cache → Database · tokens shoe, shoe, hat, shoe · grey MISS, teal HIT · counter "hits 2 / 4" → "hit ratio 50%"

## S05 · Cache-aside
Look at what the app did on that first miss. One: check the cache. Two: if it's not there, read the database. Three: put a copy in the cache. Four: return the answer. It's just what you do at home. Check the fridge, go to the store, fill the fridge, pour the milk. This pattern is called cache-aside, and it's the most common way to use a cache. The nice part is that the cache only fills with things people actually ask for. The downside? A brand-new cache is empty, like a new fridge. Engineers call that a cold cache. The first few requests are slow, until it warms up.

> screen: numbers 1-2-3-4 land on the arrows as they are spoken · small kitchen echo line "fridge → store → fill → pour" · empty dashed cache with a "COLD" tag, then it fills · memory tag "check the fridge first"

## S06 · The catch: old milk (ch. 03)
Now, the catch. The shop changes the price in the database to thirty-five dollars. But remember, the cache holds a copy. And nobody told the copy. It still says forty. So every hit is fast, and wrong. That's the mystery from the start. It's like the milk at the back of your fridge. The store has fresh milk today, but yours is still last week's carton. An old copy like this is called stale data.

> screen: database flips to $35, the cache card keeps $40 and gets a grey "OLD" tag · a shopper gets $40 · memory tag "fast, but old"

## S07 · Two fixes
There are two simple fixes, and many apps use both. Fix one: put a date on the carton. Every copy gets a time limit, say sixty seconds. When the time is up, the copy is thrown away. The next request is a miss, so the app fetches the new price: thirty-five. That's called a time to live, or T T L. Fix two: don't wait for the date. The moment the app changes the price in the database, it also deletes the copy in the cache. Again, the next request is a miss, and it brings back thirty-five. Why delete the copy, instead of changing it? Because two changes at the same moment can finish in the wrong order, and leave the old price behind. Deleting is simpler, and safer. The next read just gets the truth from the database.

> screen: Fix 1: a ring around the $40 card runs down, the card fades, next read loads $35 · replay · Fix 2: the write goes to the database, the card is deleted at once, next read loads $35 · memory tags "1 · put a date on it", "2 · toss it when it changes"

## S08 · Quick check (one flip card + think pause)
Quick check. The price changes in the database. The copy in the cache has a time to live of sixty seconds, and nobody deletes it. How long could shoppers keep seeing the old price? Pause and think. Up to sixty seconds. If the copy was saved just before the change, it stays for nearly the full minute. A shorter time limit means fresher prices, but more trips to the database.

> screen: one FlipCard, "Pause & think" hold, then "Up to 60 seconds"

## S09 · Fresh from the start (ch. 04)
So far, the cache fills when someone reads. There's another way: fill it when someone writes. Imagine that every time the store gets fresh milk, a carton is delivered to your fridge too. In our app, the new price goes to the cache and the database together. That's called write-through. The next shopper gets thirty-five right away. The price you pay is that every change is now two writes, so writing is slower. And you may store things nobody ever asks for. There's a faster, riskier cousin, called write-back. The app writes to the cache now, and the database gets it later. But if the cache crashes in between, that change is lost.

> screen: one write splits into two arrows, both cards flip to $35 together, "2 writes" · then write-back: one solid arrow to the cache, one dashed late arrow to the database · memory tag "deliver to both"

## S10 · The full fridge (ch. 05)
There's one more problem. A fridge is small. When it's full and you come home with more food, something has to go. What do you throw out? Probably the thing you haven't touched for the longest time. A cache does the same. Fast memory is limited, so when the cache is full, it removes one item to make room. That's called eviction. And the most common rule for choosing is the one you just used at home: least recently used, or L R U.

> screen: a 3-shelf fridge fills up, a new item waits at the door, the dusty one at the back leaves · the shelves become 3 cache slots · memory tag "longest untouched goes first"

## S11 · LRU, step by step
Let's try it. Our cache has three slots. Shoppers ask for a shoe, then a hat, then a bag. Now it's full, and the shoe is the oldest. Then someone asks for the shoe again. That's a hit, and the shoe moves to the front, because it was just used. So now, the hat is the oldest. Next, someone asks for a cap. It's not here, and there's no room. Who leaves? The hat. The cap takes a place at the front. And the shoe stays, because someone used it again. Popular things keep themselves in the cache.

> screen: 3 slots, newest on the left · bag · hat · shoe → shoe · bag · hat → cap · shoe · bag · a pointer "oldest" under the last slot · hat slides out grey

## S12 · Real world (ch. 06)
Once you know the idea, you see caches everywhere. Your browser keeps images from pages you visited. A C D N, a content delivery network, keeps copies of files on servers near you. And shared cache servers, like Redis and Memcached, sit between the app and the database. With many of those, consistent hashing, from episode two, decides which one holds the shoe. One last danger. Imagine a big family, and the milk runs out. Everyone notices at the same moment, and everyone drives to the store. That happens to apps too. A very popular copy expires, and thousands of requests hit the database at once. That's called a cache stampede. The fix is what any family would do: send one person, and let the others wait.

> screen: 3 small cards (Browser · CDN near you · Redis / Memcached "← EP02") · then many arrows rush to the database (red), then one arrow goes and the rest wait · memory tag "send one, others wait"

## S13 · Interview corner (ch. 07)
Let's turn this into interview answers. Pause and try each one first. Question one: cache-aside or write-through, when would you pick each? Cache-aside when there are many reads, and slightly old data is okay. Write-through when the next read must see the new value, and slower writes are fine. Question two: how do you keep users from seeing stale data? Delete the copy when the data changes, and add a time to live as a safety net. Question three: a cache holds three items, and the reads are A, B, C, B, D. With L R U, which one leaves? A. B was used again, so A is the one untouched for the longest time.

> screen: 3 flip cards

## S14 · Recap: 3 things to remember
Let's wrap up with three things to remember. One: a cache is your app's fridge, a small, fast copy, close by. A hit is fast, and a miss means a trip to the database. Two: copies get old. Put a time limit on them, and delete them when the data changes. Three: a cache is small. When it's full, the item untouched for the longest time leaves first.

> screen: checklist with 3 ticks

## S15 · Outro
That's caching: the speed trick every big app uses, and now you know its catch. Want to go deeper? Grab the free PDF guide, linked in the description. If this helped, give it a like, share it with a friend who's learning system design, and subscribe so you don't miss the next episode. See you next time.

> screen: outro-loop.mp4 background · "Thanks for watching" card · "Free PDF guide ↓" (timed) · Like · Share · **Subscribe** (pulse) · ≥ 20 s end-screen space

---

**Chapters:** Hook · 01 The fridge idea · 02 Hits and misses · 03 The catch: old data · Quick check · 04 Fresh from the start · 05 The full fridge · 06 Real world · 07 Interview · Recap
