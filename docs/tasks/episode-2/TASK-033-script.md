# EP02 remake (v4) — approved script

Approved by Asiri on 2026-12-21. Source of truth for narration (the plain paragraphs) and on-screen notes (the `> screen:` lines) for TASK-033.
Saved verbatim; do not reword the narration without asking Asiri (pronunciation fixes go in `lexicon.yaml` / `asr:`, not here).

---

Title stays: The Hashing Trick That Lets Big Systems Scale · Look: same as EP02 v3 (blue + green + black, same motion graphics).
Voice: Kokoro af_heart 1.0, calmer pauses like EP01 v12. Burned-in captions off, .srt only. US spelling.
Intro: series channel intro clip (brand/intro/channel-intro.mp4) + logo, replaces the episode title card.
Outro: brand/outro/outro-loop.mp4 background, card + Like · Share · Subscribe pill drawn by the engine.

Two everyday pictures: (1) Counting off in gym class (1,2,3,1,2,3) = hash mod N; add a fourth team, everyone re-counts, almost everyone changes team. (2) A clock (same as the PDF guide) = the hash ring, "walk clockwise to the next server". Bonus: unlucky spots = three friends sharing a pizza, one gets ten slices.
Same six people the whole way: Alice 1, Bob 3, Chen 5, Dina 8, Farah 9, Eli 11. Servers A 2, B 6, C 10, D joins at 4.
Length: ~1,250 words, ~8:00-8:30.

## S01 · Hook (cold open)
Your website is getting busy, so you do the sensible thing. You add one more server to help. And a minute later, the whole site gets slower. Pages hang. The database is drowning. How can adding help make things worse? Big systems run into this every day. And the fix is a small, clever idea you can draw on a clock.
> screen: servers + database, a 4th server slides in, then requests flood the database (red) · tag "added help, got slower?"

## S02 · Channel intro (silent)
> channel-intro.mp4 + UncodeDev logo in the ring (same as EP01 v12)

## S03 · The setup (ch. 01)
Welcome to episode two of UncodeDev's system design series. Like every episode, this one comes with a free PDF guide, linked in the description. In episode one, we spread users across many servers. Today, a harder question: when your data is spread across many machines, how do you know which one has it? Let's keep it small. Our website has three cache servers: A, B and C. A cache is a small, fast store that keeps answers we already looked up, so we don't have to ask the slow database again. Every saved item has a name we look it up by. That's called a key. Today, our keys are just six people: Alice, Bob, Chen, Dina, Eli and Farah. So when a request for Bob arrives, which cache should we ask?
> screen: "EP 02" badge + "Free PDF guide ↓" pill (timed) · 3 cache boxes A B C · 6 name chips · question "Bob → which cache?"

## S04 · Counting off (ch. 02)
Think of a gym teacher splitting a class into teams. Everyone counts off: one, two, three, one, two, three. Simple, and fair. Computers do almost the same thing. First, a hash function turns a name into a number. Same name, same number, every time. Then we divide that number by how many servers we have, and keep the remainder. That's called hash mod N. With three servers, the remainder is always zero, one or two, so it points to A, B or C.
> screen: kids counting 1-2-3 (simple dots) · hash machine "Bob → 3" · "3 ÷ 3, remainder 0 → A" · memory tag "count off"

## S05 · Why it breaks
Now the site grows, and we add a fourth server, D. Back in the gym, the teacher says: we need four teams now, so count off again. One, two, three, four. Look what happens. Almost everyone ends up on a different team. Our users do the same. With four servers, five of our six people now point to a different cache. That cache has never seen them. There's nothing there. That's called a cache miss, so each of those requests runs to the slow database, all at the same moment. That's the slowdown from the start. We added a server to help, and made things worse.
> screen: 6-row table, ÷3 vs ÷4, five rows flash "moved" · "5 of 6 moved" · database turns red · memory tag "re-count = everyone moves"

## S06 · The clock (ch. 03)
So here's the trick. Stop counting off. Use a clock instead. First, we put each server on the clock, using a hash of its name. A lands at two, B at six, and C at ten. Then we put each person at their own hour: Alice at one, Bob at three, and so on. Now, one simple rule: each person walks clockwise until they meet a server. That server is theirs. Alice walks from one to two: server A. Bob walks from three to six: server B. Eli is at eleven, so he goes past twelve and comes around to A. So each server looks after the hours just before it. That's it. That's consistent hashing: a clock, and "walk clockwise to the next server." Engineers call this clock a hash ring.
> screen: one clean 12-hour clock · server pins A/B/C · name dots walk clockwise (Alice, Bob, Eli shown) · hours tint to their server's color · memory tag "walk clockwise"

## S07 · Adding a server (ch. 04)
Now the real test. We add server D, and it lands at four. Everyone walks again. Bob, at three, used to walk all the way to B at six. Now he meets D at four first, so Bob moves. Everyone else? Same walk, same server. One person moved out of six. With counting off, it was five. D only takes the hours just before it, from one neighbor. Everyone else doesn't even notice.
> screen: D pin drops at 4 · only Bob's dot changes color · counter "1 of 6 moved" next to faded "5 of 6" · memory tag "only the neighbor moves"

## S08 · Removing a server
What if a server breaks? Back to A, B and C. Server B, at six, goes down. Bob and Chen used to stop at B. Now they just keep walking, and reach C at ten. Alice, Dina, Farah and Eli never visited B, so nothing changes for them. Only B's own people moved, to the next server along. Here's the big idea in one line. With counting off, a change moves almost everyone. With the clock, it moves only the neighbors: about one in N.
> screen: B pin greys out · Bob + Chen walk on to C · big line "Counting off: almost everyone moves · Clock: about 1 in N"

## S09 · Quick check (NEW, one flip card + think pause)
Quick check. You have ten cache servers on a ring, and you add one more. Roughly how many of your keys move? Pause and think. About one in eleven. Only the keys just before the new server move. With hash mod N, almost all of them would.
> screen: one FlipCard, "Pause & think" hold, then the answer

## S10 · Unlucky spots (ch. 05)
There's one catch. A server's spot comes from a hash, which is basically a random number. And random can be unlucky. Imagine A lands at one, B at two, and C at three. Now B and C each look after one hour, and A looks after the other ten. A is overloaded, while B and C sit around. It's like three friends sharing a pizza, and one of them gets ten slices.
> screen: clock with A/B/C bunched at 1-2-3 · A's color fills 10 hours · pizza icon "10 slices vs 1 vs 1"

## S11 · Virtual nodes
The fix is simple: give every server several spots on the clock. A gets three stickers, and so do B and C. A is still one machine. It just shows up in more than one place. These extra spots are called virtual nodes. With many small pieces, the luck evens out, and each server gets close to a fair share. You also get two bonuses. A bigger server can get more spots, so it takes more work. And when a server breaks, its people spread out to several neighbors, instead of all piling onto one.
> screen: 9 stickers (A, B, C × 3) around the clock · shares bar evens out · memory tag "more spots, fairer shares"

## S12 · Real world, and what it doesn't fix (ch. 06)
Where is this used? Almost anywhere data is spread across machines. Cache clusters, like Memcached. Databases like Cassandra, and Amazon's Dynamo, which also keep copies on the next servers around the ring, so losing one machine doesn't lose data. And load balancers that keep a user on the same server. That fixes the sticky session problem from episode one. But it doesn't fix everything. If one key is super popular, called a hot key, it still lives on one server. For that, you need extra copies, or a cache closer to the app. And moving data is still work. The clock just keeps the move small.
> screen: 3 small cards (Caches · Databases + copies · Load balancers "← EP01") · then "Not fixed: hot keys" with a fire icon

## S13 · Interview corner (ch. 07)
Let's turn this into interview answers. Pause and try each one first. Question one: why not just use hash mod N to pick a server? Because when N changes, almost every key moves. The cache goes cold all at once, and the database gets flooded. On a hash ring, only about one in N keys move. Question two: what are virtual nodes, and why do we need them? Each server gets several spots on the ring. That evens out the load, lets bigger servers take more, and spreads out a failed server's keys. Question three: does consistent hashing solve hot keys? No. One very popular key still lands on one server. You need copies, a local cache, or to split the key.
> screen: 3 flip cards

## S14 · Recap: 3 things to remember
Let's wrap up with three things to remember. One: counting off, hash mod N, moves almost every key when the number of servers changes. Two: on a clock, each key walks clockwise to the next server, so a change only moves the neighbors. Three: virtual nodes keep the shares fair, but hot keys still need their own fix.
> screen: checklist with 3 ticks

## S15 · Outro + next episode
That's consistent hashing: from a class that re-counts every time, to a clock where only the neighbors move. Want to go deeper? Grab the free PDF guide, linked in the description. Next episode, we'll look at caching: the speed trick every big app uses, and its catch. If this helped, give it a like, share it with a friend who's learning system design, and subscribe so you don't miss it. See you next time.
> screen: outro-loop.mp4 background · "Thanks for watching" card · "Free PDF guide ↓" (timed) · Like · Share · Subscribe (pulse) · >= 20 s end-screen space

Chapters: Hook · 01 The setup · 02 Counting off · 03 The clock trick · 04 Add and remove · Quick check · 05 Fair shares · 06 Real world · 07 Interview · Recap
