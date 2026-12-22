# What Happens When Your Database Dies?

*A beginner's guide to database replication · UncodeDev Episode 04 companion notes*

You do not need any system design background for this. If you have written some code and used a shopping website, you are ready. We will use one everyday picture the whole way: **a class notebook that friends copy, line by line**.

---

## 1. The setup: one notebook

Maya takes great notes, and the whole class depends on her one notebook. That is a problem in two ways:

- Before the exam, **everyone wants to read it at the same time**.
- If she leaves it on the bus, **everything is gone**.

Many apps start the same way: many servers, maybe a cache, but behind them just **one database**. If it is busy, everyone waits. If it dies, the shop is closed.

Our example is a small shop that saves orders, numbered 1, 2, 3 and so on.

---

## 2. The fix: copy every line (replication)

Maya still writes the notes. Two friends, Leo and Sam, copy every line, in the same order. Now there are three notebooks.

![One primary, two replicas](images/1-copy.svg)

| In class | In the app |
|---|---|
| Maya's notebook | the **primary**: it takes every write |
| Leo's and Sam's copies | the **replicas**: they copy the primary |
| Copying line by line, in order | **replication** |

Same changes, same order, so all three end up with the same data.

One rule matters most: **only the primary takes writes.** If all three friends wrote their own notes, the notebooks would soon disagree.

You may also see the names **leader** and **followers**. They mean the same thing.

---

## 3. What you win: more readers

With three notebooks, three groups can study at once. In an app, writes go to the primary, and reads can go to the replicas.

![Reads spread out, writes do not](images/2-reads.svg)

In **toy numbers**, say one database can answer 1,000 reads a second:

| Setup | Reads per second | Who handles writes? |
|---|---|---|
| 1 database | 1,000 | the one database |
| 1 primary + 2 replicas | about 3,000 | still only the primary |

Writing does not get faster. Every new order goes through the primary, and every replica has to copy it too. **Replicas help you read more, not write more.**

---

## 4. The first catch: one line behind

Copying takes a moment. Maya has just written line 10, but Leo is still on line 9. That delay is called **replica lag**. It is often less than a second, but you can feel it.

![Replica lag](images/3-lag.svg)

1. You place order 10. It is saved on the primary.
2. You open "my orders". That page reads from a replica, which only has orders 1 to 9.
3. Your order is not there! You refresh, and now it is.

Nothing was lost. You read a copy that was one line behind.

**A common fix:** for a short time after a user writes something, read that user's own data from the primary. Everyone else can still use the replicas. Engineers call this **read your own writes**.

---

## 5. The big choice: wait, or don't wait?

When a new order comes in, when should the primary say "saved"?

**Class version:** Maya can keep writing without looking back, or stop after each line until her friends say "got it". If Sam falls asleep and she waits for everyone, the whole class stops.

![Asynchronous and synchronous](images/4-wait.svg)

| | Don't wait | Wait for all | Wait for one |
|---|---|---|---|
| Name | asynchronous | synchronous | often called semi-synchronous |
| "Saved" means | the primary has it | every replica has it | at least one replica has it |
| Speed | fast | slowest | in between |
| Primary dies right after "saved" | the last lines may be lost | the data is safe | safe, if that replica takes over |
| One replica gets stuck | no problem | all writes stop | the other replica can answer |

---

## 6. The primary dies: failover

It is two in the morning. The primary dies. Our shop did **not** wait for its replicas. What happens next is called **failover**, and it has three steps:

1. **Notice.** The other machines keep asking "are you there?" After several seconds of silence, they decide it is gone.
2. **Choose.** The replica that missed the least takes over.
3. **Switch.** It becomes the new primary, the app sends its writes there, and the other replica copies from it.

![Failover](images/5-failover.svg)

**So where is order 10?** The old primary said "saved", but it died before anyone copied that line. The customer saw "order confirmed", and the order is gone. It was not a bug. It was the price of not waiting.

---

## 7. The trap: two writers (split brain)

What if the old primary was not dead, and only its network cable was unplugged? It still thinks it is in charge. Now two databases accept orders. When the network is back, there are two different orders with the number 10. This is called **split brain**.

![Split brain](images/6-split.svg)

The fix is a strict rule: **only one writer at a time**.

- A new primary needs a yes from **more than half** of the machines. With 3 machines, that is 2. Two groups can never both have more than half.
- The old primary must be **shut out** before the new one starts writing. When it returns, it comes back as a replica.

---

## 8. Replication is not a backup

Someone deletes all the orders by mistake. What do the replicas do? They copy that too, usually within a second.

| What went wrong? | What saves you? |
|---|---|
| A machine dies | a **replica** |
| A person or a bug deletes data | a **backup** |

A backup is like a photo of the notebook from last night, kept in a drawer. It does not change when the notebook does. You want both.

---

## 9. Where you will meet this in real life

- **PostgreSQL** and **MySQL** both have replication built in. By default, both use the fast option: they do not wait.
- **Cloud databases** can do the failover for you. Amazon says a failover to the standby in RDS Multi-AZ typically takes 60 to 120 seconds.
- **GitHub, October 2018.** A network link was down for just **43 seconds**. A new primary was chosen on the other side of the country, and both sides ended up with writes that the other one did not have. GitHub chose to protect the data first, and the service was degraded for **24 hours and 11 minutes**. GitHub reported that no user data was lost.

---

## 10. Check yourself (interview style)

Try answering out loud before reading the answer.

**1. Synchronous or asynchronous replication: when would you pick each?**
Synchronous when losing a write is not okay, like payments. Asynchronous when speed matters more, and losing the last moment of data is acceptable.

**2. A user saves something, refreshes, and it is gone. What is happening?**
Probably replica lag: the read went to a replica that was behind. Read that user's own data from the primary for a short time after a write.

**3. Your database cannot keep up with writes. Will more replicas help?**
No. Every write still goes through the primary, and every replica has to copy it. Replicas only help with reads.

**4. The primary has orders 1 to 10, Replica 1 has 1 to 9, Replica 2 has 1 to 7. The primary dies for good. Who takes over, and what is lost?**
Replica 1, because it missed the least. Order 10 is lost. Replica 2 then copies orders 8 and 9 from the new primary.

---

## 11. One-minute recap

1. One database writes (the primary), and the replicas copy it. You get more reading power and a spare.
2. Copies can be a little behind. Waiting for them is safer, and not waiting is faster.
3. When the primary dies, the most complete copy takes over. Only one writes, and you still need backups.

## Words used in this guide

| Word | Meaning |
|---|---|
| Primary | The one database that takes all writes (also: leader). |
| Replica | A database that copies the primary (also: follower). |
| Replication | Sending every change to the copies, in the same order. |
| Replica lag | How far a copy is behind the primary. |
| Read your own writes | Users always see what they just saved. |
| Asynchronous / synchronous | Say "saved" at once and copy later / copy first, then say "saved". |
| Failover | A replica takes over when the primary dies. |
| Split brain | Two databases both think they are the primary. |
| Backup | A saved copy from an earlier time that does not follow new changes. |

## Want to go deeper?

- The PostgreSQL documentation, chapter *High Availability, Load Balancing, and Replication*.
- The MySQL Reference Manual, section *Semisynchronous Replication*.
- GitHub's *October 21 post-incident analysis* (2018), the full story of the 43 seconds.

---

*UncodeDev · @uncodedev · Watch the animated version on the channel, and subscribe for the next episode.*
