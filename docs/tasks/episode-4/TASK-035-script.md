# EP04 Database Replication (v1): approved script

Approved by Asiri on 2026-12-23 (Sri Lanka time), together with the title. Source of truth for narration (the plain paragraphs) and on-screen notes (the `> screen:` lines) for TASK-035.
Changed on 2026-12-23 (Asiri): no PDF mention at the start, no references to earlier episodes (S03 only).
Do not reword the narration without asking Asiri (pronunciation fixes go in `lexicon.yaml` / `say:` / `asr:`, not here).

Title: **What Happens When Your Database Dies?**
Look: same as EP02 v4 and EP03 v2 (`crisp`, blue + green + black).
Voice: Kokoro af_heart 1.0, same calm pauses. Burned-in captions off, .srt only. US spelling.
Length: about 1,390 words, roughly 9 to 9.5 minutes.
Slot by the Tue/Fri/Sun plan: Sun Dec 27, 8:30 PM Sri Lanka time.

**One everyday picture the whole way: a class notebook.** Maya writes the notes. Leo and Sam copy them, line by line.
(Copying by hand instead of a photocopier: a photocopy happens once, but a replica keeps following, one line at a time. That also makes "one line behind" easy to see.)

| In class | In the app |
|---|---|
| Maya's notebook, the only one that gets new notes | Primary (takes every write) |
| Leo's and Sam's copies | Replicas (answer reads) |
| Copying line by line, in the same order | Replication |
| Leo is one line behind | Replica lag |
| Maya waits for a friend before the next line / doesn't wait | Synchronous / asynchronous |
| Maya's notebook is lost, Leo's copy becomes the main one | Failover |
| Two people both think they write the main notebook | Split brain |

One example the whole way: **a shop's orders, numbered 1 to 10. Order 10 is the mystery.**

---

## S01 · Hook (cold open)
It's two in the morning, and a shop's only database dies. The disk is gone. But one minute later, the shop is open again, and orders one to nine are all there. How? And there's a second mystery. Order number ten is missing. The customer even got a message that said "order confirmed." So where did it go? Both answers come from one simple idea, and you've seen it in every classroom.

> screen: database with rows 1-10, it goes dark · clock "2:00" → "2:01" · the shop is back with rows 1-9, row 10 is a dashed gap · a small "Order 10 confirmed ✓" message stays · last line: a notebook glows in · tag "where is order 10?"

## S02 · Channel intro (silent)
> channel-intro.mp4 + UncodeDev logo in the ring (same as EP01 to EP03)

## S03 · One notebook (ch. 01)
Welcome to episode four of UncodeDev's system design series. Today's topic is database replication. Let's start in a classroom. Maya takes great notes, and the whole class depends on her one notebook. That's a problem in two ways. Before the exam, everyone wants to read it at the same time. And if she leaves it on the bus, everything is gone. Many apps start the same way. As they grow, they add more servers, and maybe a cache, a small, fast store for answers they need again and again. But behind all that, there's still just one database. One notebook.

> screen: "EP 04 · Replication" badge (timed) · one notebook, many readers waiting · notebook fades out, "all gone" · then App servers → Cache ("fast store") → one Database, a ring around the single database · memory tag "one copy = one big risk"

## S04 · Copy every line (ch. 02)
So the class makes a plan. Maya still writes the notes. But two friends, Leo and Sam, sit next to her and copy every line, in the same order. Now there are three notebooks. Databases do the same. One database takes all the new data. It's called the primary. The others copy it, and they're called replicas. When order one comes in, the primary writes it down, and sends the change to both replicas. Then order two, then order three. Same changes, same order, so they all end up with the same data. That's called replication. And notice one rule: only Maya writes. If all three wrote their own notes, the notebooks would soon disagree.

> screen: Maya's notebook writes a line, the line travels to Leo and Sam · labels change: Maya → Primary, Leo → Replica 1, Sam → Replica 2 · orders 1, 2, 3 arrive one by one in all three · memory tag "one writes, the others copy"

## S05 · More readers
The first win is reading. With three notebooks, three groups can study at once. In an app, most of the work is often reading: people look at many products before they buy one. So writes go to the primary, and reads can go to the replicas. In toy numbers, say one database can answer a thousand reads a second. Add two replicas, and all three together can answer about three thousand. But writing doesn't get faster. Every new order still goes through the primary, and every replica has to copy it too. So remember: replicas help you read more, not write more.

> screen: from here on one fixed picture: App on the left, Primary on top, Replica 1 and Replica 2 below · one write arrow to the primary, many read arrows spread out · "1,000 reads/s" → "3,000 reads/s" (toy numbers) · the write arrow stays single · memory tag "more reads, not more writes"

## S06 · One line behind (ch. 03)
Now, the first catch. Copying takes a moment. Maya has just written line ten, but Leo is still on line nine. If you read Leo's notebook right now, line ten isn't there. That small delay is called replica lag. It's often less than a second, but you can feel it. You place an order, and it's saved on the primary. You open "my orders," and that page reads from a replica. Your order isn't there! You refresh, and now it is. Nothing was lost. You just read a copy that was one line behind. A common fix is simple: for a short time after you write something, read your own data from the primary. Everyone else can still use the replicas.

> screen: primary has 10 rows, replica 1 has 9 · "my orders" page is empty, refresh, order 10 appears · then the fix: the user's read arrow turns to the primary · memory tag "just wrote it? read from the primary"

## S07 · Wait, or don't wait? (ch. 04)
Here's the big choice. When a new order comes in, when should the primary say "saved"? Option one: write it down, say "saved" right away, and let the replicas catch up. Maya keeps writing, and doesn't look back. It's fast. But if her notebook disappears at that moment, the last line may exist nowhere else. That's called asynchronous replication. Option two: wait. Maya writes a line, and doesn't move on until her friends say, "got it." Now the line is safe in more than one place. But every line takes longer. And if Sam falls asleep, the whole class stops. That's called synchronous replication. Many teams choose the middle: wait for just one friend. One extra copy is safe, and one slow replica can't stop everything.

> screen: Option 1: write, "saved ✓" at once, the copies arrive late · reset · Option 2: write, two "got it" replies come back, then "saved ✓"; replica 2 goes quiet and the write hangs · reset · Middle: first "got it" is enough · memory tags "don't wait = fast", "wait = safe"

## S08 · Quick check (one flip card + think pause)
Quick check. The primary waits for one replica before it says "saved." It saves order ten, says "saved," and one second later, it dies. Is order ten lost? Pause and think. No. At least one replica already has it. We just have to make sure that replica is the one that takes over.

> screen: one FlipCard, "Pause & think" hold, then "No, one replica has it"

## S09 · The primary dies (ch. 05)
Back to two in the morning. Our shop used the fast option: don't wait. The primary dies. What happens now? Step one: notice. The other machines keep asking, "are you there?" After several seconds of silence, they decide it's gone. Step two: choose. Replica one has orders one to nine. Replica two is slower, and only has one to eight. So replica one takes over, because it missed the least. Step three: switch. Replica one becomes the new primary, the app sends its writes there, and replica two starts copying from it. That's called failover, and that's how the shop was back in a minute. And order ten? The old primary said "saved," but it died before anyone copied that line. That's our missing order. It wasn't a bug. It was the price of not waiting.

> screen: "are you there?" pings, no answer · rows: Replica 1 = 1-9, Replica 2 = 1-8 · steps 1 notice, 2 choose, 3 switch land as spoken · Replica 1 gets the Primary label, Replica 2 fills in row 9 · the dark old primary shows the only row 10 · memory tag "the most complete copy takes over"

## S10 · Two writers
There's a trap here. What if the old primary wasn't dead? Maybe only its network cable was unplugged. Now it comes back, and still thinks it's in charge. So two databases accept new orders. One writes an order for a shoe as number ten. The other writes a hat as number ten. Which one is right? It's Maya and Leo, both writing the main notebook in different rooms. This is called split brain. The fix is a strict rule: only one writer at a time. A new primary needs a yes from more than half of the machines, and the old one must be shut out before the new one starts writing. When it returns, it comes back as a replica.

> screen: a cut line between the two sides · both have a "Primary" label, order 10 = shoe on one, hat on the other, "?" between them · then votes "2 of 3 ✓", the old one loses its label and becomes a replica · memory tag "only one writer"

## S11 · Not a backup
One more surprise. Replication is not a backup. Say someone deletes all the orders by mistake. What do the replicas do? They copy that too, usually within a second. If Maya crosses out a page, Leo and Sam cross it out as well. A replica protects you when a machine dies. A backup protects you when a person makes a mistake. It's like a photo of the notebook from last night, kept in a drawer. You want both.

> screen: "delete all" on the primary, the rows vanish on both replicas one after the other · a separate drawer card "Backup · last night" keeps its rows · two lines: "machine dies → replica", "someone makes a mistake → backup" · memory tag "copies copy mistakes too"

## S12 · Real world (ch. 06)
Where will you meet this? Almost everywhere. PostgreSQL and MySQL both have replication built in, and by default, both use the fast option: they don't wait. Cloud databases can do the failover for you. On Amazon RDS, a standard standby setup typically takes one to two minutes. And even experts find this hard. In 2018, a network link at GitHub was down for just forty-three seconds. A new primary was chosen on the other side of the country, and both sides ended up with writes that the other one didn't have. GitHub chose to protect the data first, and the service was degraded for about twenty-four hours. Forty-three seconds, and then a full day of careful repair.

> screen: 3 small cards (PostgreSQL · MySQL, "async by default" · Cloud failover, "typically 1-2 min") · then a US-shaped simple line with two dots, East and West, link cut "43 s" · each side has rows the other lacks · bar "about 24 hours"

## S13 · Interview corner (ch. 07)
Let's turn this into interview answers. Pause and try each one first. Question one: synchronous or asynchronous replication, when would you pick each? Synchronous when losing a write is not okay, like payments. Asynchronous when speed matters more, and losing the last moment of data is acceptable. Question two: a user saves something, refreshes, and it's gone. What's happening? Probably replica lag. The read went to a replica that was behind. Read that user's own data from the primary for a short time. Question three: your database can't keep up with writes. Will more replicas help? No. Every write still goes through the primary. Replicas only help with reads.

> screen: 3 flip cards

## S14 · Recap: 3 things to remember
Let's wrap up with three things to remember. One: one database writes, and the replicas copy. That gives you more reading power, and a spare when a machine dies. Two: copies can be a little behind. Waiting for them is safer, and not waiting is faster. Three: when the primary dies, the most complete copy takes over. But only one can write at a time, and you still need backups.

> screen: checklist with 3 ticks

## S15 · Outro
That's database replication: how a shop can lose its database at two in the morning, and open again a minute later. Want to go deeper? Grab the free PDF guide, linked in the description. If this helped, give it a like, share it with a friend who's learning system design, and subscribe so you don't miss the next episode. See you next time.

> screen: outro-loop.mp4 background · "Thanks for watching" card · "Free PDF guide ↓" (timed) · Like · Share · **Subscribe** (pulse) · ≥ 20 s end-screen space

---

**Chapters:** Hook · 01 One notebook · 02 Copy every line · 03 One line behind · 04 Wait or don't wait · Quick check · 05 The primary dies · 06 Real world · 07 Interview · Recap

**Facts checked (2026-12-22)**
- PostgreSQL: streaming replication is asynchronous by default, delay typically under one second if the standby keeps up. https://www.postgresql.org/docs/18/warm-standby.html
- MySQL: asynchronous by default; semisynchronous waits for at least one replica. https://dev.mysql.com/doc/refman/8.4/en/replication-semisync.html
- Amazon RDS Multi-AZ failover: typically 60 to 120 seconds. https://docs.aws.amazon.com/en_en/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.Failover.html
- GitHub, Oct 21 2018: 43 seconds without the link, 24 hours 11 minutes of degraded service, writes on each coast missing on the other. GitHub said no user data was lost, so the video must not say it was. https://github.blog/2018/10/30/oct21-post-incident-analysis/
- Toy numbers: 1,000 / 3,000 reads per second, orders 1 to 10, "one minute later".
