# Your Database Is Full. Now What?

*A beginner's guide to database sharding · UncodeDev Episode 05 companion notes*

You do not need any system design background for this. If you have written some code and used a shopping website, you are ready. We will use one everyday picture the whole way: **a shop that keeps its paper receipts in drawers**.

---

## 1. The setup: one full drawer

A small shop keeps every receipt in one drawer. At first, that is perfect. Then the shop grows, and there are two problems:

- The drawer is **full**. New receipts do not fit.
- Only one person can file receipts at a time, so **a line forms**.

A database on one machine hits the same two limits: too much data, or too many writes.

**Would copies help?** Many apps keep extra copies of a busy database, called **replicas**. But a copy of a full drawer is just another full drawer, and every new receipt still has to go into every copy. Copies help you read more. They do not give you more space, and they do not help you write more.

---

## 2. The fix: split, don't copy (sharding)

The shop splits the drawer into three. Each drawer holds **different** receipts. Now there is three times the space, and three people can file at once.

![Copies hold the same data, shards hold different data](images/1-split.svg)

| In the shop | In the app |
|---|---|
| One drawer out of three | a **shard**: one piece of the data, on its own machine |
| Splitting the receipts | **sharding** |
| The rule that says which drawer | the **shard key** |

In **toy numbers**, say one database can save 1,000 orders a second. Three shards can save about 3,000, but **only if the work is spread evenly**. That is the hard part.

---

## 3. The December mistake: a hot shard

Somebody has to choose the rule. Our shop picked the **month**: four months in each drawer. It looks perfectly fair.

![Split by month](images/2-month.svg)

But now it is December. Every new receipt says December, so every single one goes to drawer 3. The other two drawers do nothing. A shard that gets far more work than the others is called a **hot shard**.

The old data was split evenly. The new work was not. **Even data is not even work.**

---

## 4. A better key: the customer

New rule: use the **customer number**, and count off. Customer 1 goes to drawer 1, 2 to drawer 2, 3 to drawer 3, and 4 starts again at drawer 1.

![Split by customer](images/3-customer.svg)

In December, orders come from many different customers, so all three drawers stay busy. There is also a bonus: all of Maya's receipts are in one drawer. When she opens "my orders", the app asks one shard only.

Two honest notes:

- Real systems often run the number through a **hash function** first, to mix things up.
- If one customer is huge, their shard will still be busier. No key is perfect.

---

## 5. The price: some questions get harder

The owner asks: "How much did we sell today?" Today's receipts are in all three drawers now. The app has to ask every shard, wait for all of them, and add up the answers. If one shard is slow, the whole answer is slow.

![One shard or every shard](images/4-questions.svg)

| Question | Split by month | Split by customer |
|---|---|---|
| Save a new order in December | always drawer 3 (hot) | spread over all drawers |
| Show Maya's orders from the whole year | ask all 3 | ask 1 |
| Total sales today | ask 1 | ask all 3 |

Every key makes some questions easy and others hard. So look at what your app does all day, and **make the common question easy**.

---

## 6. Adding a drawer: move folders, not receipts

Three drawers are not enough any more, so we add a fourth. If we count off again with four, **9 of the first 12 customers change drawers**. Almost everyone moves, just to add one drawer.

The trick is to prepare on day one. Do not put receipts straight into drawers. Put them into **12 small folders** first, by customer number (customer 13 goes back to folder 1). Then put four folders in each drawer.

![Moving folders](images/5-folders.svg)

When drawer 4 arrives, each old drawer hands over one folder. Three folders move, and nine stay. **A customer never changes folder. Only the folder changes drawer.** The app keeps a small list that says which folder is in which drawer.

Engineers call the folders **logical shards** and the drawers **physical shards**. Moving data to new shards is called **resharding**. It is still careful work, because the shop stays open while the folders move.

---

## 7. The trap: one job, two drawers

Maya sends Leo $10 of store credit. Maya is in drawer 1, and Leo is in drawer 2.

| Step | Drawer 1 (Maya) | Drawer 2 (Leo) |
|---|---|---|
| Start | $30 | $5 |
| Take $10 from Maya | $20 | $5 |
| Drawer 2 goes down before the next step | $20 | still $5 |

Maya paid, and Leo got nothing. Inside one database, a **transaction** prevents this: both steps happen, or neither does. Across two shards, that promise is much harder to keep. There are ways to do it, but they are slower and more complex.

So the first rule is simple: **things that change together should live together.** File an order, and everything in it, under its customer.

---

## 8. Do this last

Most apps should try simpler things first:

| Problem | Try this first |
|---|---|
| Slow questions | faster queries and indexes |
| The same reads again and again | a cache: a small, fast store for repeated answers |
| One machine is too small | a bigger machine |
| Too many reads | replicas: full copies that share the reading |
| One machine can't hold the data, or can't keep up with the writes | **sharding** |

Plan for sharding before you are in trouble, because moving a database that is already struggling is much harder.

And remember: **shards are not copies.** If drawer 2 is lost, a third of the customers lose their orders. So each shard usually gets replicas of its own.

![Split and copy](images/6-both.svg)

---

## 9. Where you will meet this in real life

- **YouTube** started with one main database and added replicas for reads. Then the writes became too much for one machine, so they had to shard. In 2010, engineers there created **Vitess**, a tool that helps the app find the right shard. Today it is open source.
- **Notion** used the folder trick. In 2021 they split their data by workspace into **480 small pieces on 32 databases**, 15 on each. Two years later they went to **96 databases** with 5 pieces on each. The same 480 pieces, in new homes.
- **MongoDB** has sharding built in. Its manual warns about the December mistake: with a key that always grows, like a date, new data goes to one shard, and that shard becomes the bottleneck.

---

## 10. Check yourself (interview style)

Try answering out loud before reading the answer.

**1. What is the difference between replication and sharding?**
Replication puts the same data on several machines, for safety and more reads. Sharding puts different data on each machine, for more space and more writes.

**2. How do you choose a shard key?**
Pick one that spreads the work evenly, and lets your most common question go to a single shard.

**3. You sharded by date, and one shard is overloaded. Why?**
All the new data has today's date, so every write goes to the same shard. Pick a key that spreads new writes, like the customer.

**4. There are 12 folders in 3 drawers, and customer 17 places an order. Which folder, and which drawer?**
Folder 5, because after 12 we start again: 17 − 12 = 5. Counting off by three, folder 5 is in drawer 2. When drawer 4 arrives, folder 5 stays where it is (see the picture in part 6).

---

## 11. One-minute recap

1. Replicas hold the same data. Shards hold different data.
2. The shard key decides everything. Spread the work, and keep your most common question on one shard.
3. Start with many small folders, so adding a machine moves only a few of them. And shard only when simpler fixes are not enough.

## Words used in this guide

| Word | Meaning |
|---|---|
| Shard | One piece of the data, on its own machine. |
| Sharding | Splitting data into pieces across machines. |
| Shard key | The value that decides which shard a row goes to. |
| Hot shard | A shard that gets far more work than the others. |
| Hash function | Turns a value into a number, always the same one. |
| Cross-shard query | A question that has to ask several shards. |
| Logical / physical shard | A small folder of data / the machine it lives on. |
| Resharding | Moving data to new shards. |
| Transaction | Several steps that all happen, or none do. |
| Replica | A full copy of a database. |

## Want to go deeper?

- Notion's engineering blog: *Herding elephants: lessons learned from sharding Postgres at Notion* and *The Great Re-shard*.
- The MongoDB manual, page *Choose a Shard Key*.
- The Vitess documentation, page *History*.

---

*UncodeDev · @uncodedev · Watch the animated version on the channel, and subscribe for the next episode.*
