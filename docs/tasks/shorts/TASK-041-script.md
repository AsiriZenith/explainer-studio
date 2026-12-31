# Short 03: "Idempotency: How to Retry Without Paying Twice" (script by Asiri, 2026-12-31)

**The Voice column is Asiri's text, word for word.** It is approved when Asiri starts TASK-041. Do not change a word; say so in the report if something sounds wrong.
One idea only: **same payment attempt, same key, one charge.**
Full video: EP06 "Why Distributed Systems Are Hard: One Pizza, Paid Twice" (same pizza, same $20, same Order 42; Asiri sets the link in YouTube Studio).

Format: 1080 x 1920, 60 to 75 s, one file for YouTube Shorts and TikTok. Voice: Kokoro af_heart. 199 words.
Style (Asiri): calm motion graphics, rounded service boxes, simple animations.
No intro clip, no logo sting, no PDF mention, no Subscribe card, no burned-in captions.

## The fixed picture, top to bottom
1. **Phone** (the app): "Order 42 · 1 pizza · $20" and a Pay button.
2. **Payment Service**: a rounded box with a small notebook inside. A line in it is "key → result". The notebook is what makes it recognize a retry.
3. **Your bank**: a statement that lists the charges. This is the score of the whole video: one line of $20 is good, two lines are bad.

## Rows
| # | Voice | Picture | Big words |
|---|---|---|---|
| 1a | Imagine ordering one pizza for $20. | Phone with one pizza, $20. Moving from the first frame | 1 pizza, $20 |
| 1b | You tap Pay. Your bank processes the payment successfully. | Tap. A payment dot goes phone → service → bank. First $20 line, green tick | (none) |
| 1c | But something goes wrong. The response never reaches the app. | The answer dot starts back and fades out before the phone | (none) |
| 1d | You see a timeout. So, you tap Pay again. | "Timeout" on the phone; second tap, second dot | Timeout |
| 1e | And suddenly, you've paid twice! | Second $20 line lands on the statement, coral | Paid twice! |
| 2a | How can we prevent this? | Everything goes back to the start: empty statement, calm | (none) |
| 2b | Before sending the first payment request, the app creates a unique key for that payment attempt. | A key appears beside Order 42, before any dot moves | 1 key |
| 2c | Think of it like a unique reference number. For our order, let's use: `payment-order-42` | The key gets its label, large and in mono letters, then sits on the waiting request | payment-order-42 |
| 3a | Now, the first payment succeeds, but the response gets lost. | Dot with the key goes down, $20 lands, notebook writes "payment-order-42 → paid $20"; the answer fades out | (none) |
| 3b | When the app retries, it sends the exact same key. | Second dot, the same key on it, glowing | Same key |
| 3c | The Payment Service recognizes it. It knows this is the same payment attempt, not a new payment. | The key slides over the notebook line and they match | (none) |
| 3d | So instead of charging the customer again, it returns the original payment result. | "paid $20" goes back to the phone and arrives. Nothing goes to the bank. The statement still has one line | 1 charge |
| 4a | But what if the app generates a new key for the retry? | "What if…" marker. The first payment is already there (one line, one notebook entry); the retry gets a new key, `payment-order-43` | New key? |
| 4b | The Payment Service may see it as a completely new payment. | No match in the notebook: a second entry, and the second $20 line lands, coral | Paid twice |
| 4c | That's why keeping the same key matters. | The second key and the second line fade; the first key stays | (none) |
| 5a | This idea is called idempotency. | The word grows out of the key | IDEMPOTENCY |
| 5b | In simple words, repeating the same operation with the same identity should not create the same side effect again. | Three dots with the same key go in one after another; the statement stays at one line | (none) |
| 5c | Remember this: Same payment attempt. Same key. No duplicate charge. | Three short lines, each when its sentence is spoken | Same attempt / Same key / One charge |
| 5d | That's how we make payment retries safer. | Calm green end picture, then the small pill, then back to the first frame | Full video: UncodeDev (small pill) |

## Notes on the picture
- **Row 4: the phone still says "Order 42".** `payment-order-43` can look like a second order, so the card on the phone must stay the same and the new key gets a small label "new key, same order".
- Row 1 shows no key at all: the viewer should first wonder why it happened.
- In row 3 nothing travels to the bank the second time. That is the whole lesson.

## Upload text
YouTube title: Idempotency: How to Retry Without Paying Twice
YouTube: set Related video = EP06 "Why Distributed Systems Are Hard: One Pizza, Paid Twice".
YouTube description: You tap Pay, the app times out, you tap again. How does a payment service know it's the same payment? One key. #systemdesign #backend #programming
TikTok caption: You tapped Pay twice. Did you pay twice? One key decides. Full video on YouTube: UncodeDev #systemdesign #backend #programming #softwareengineer
Cover: later.
