# Module 2, lesson 6: Errors, limits and retries

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-02-06-errors-limits-retries`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a small bakery with one door, and a crowd that keeps knocking.**

The mystery: **the API had a problem for one minute. The app was down for twenty. Who kept it down?**

---

## S01 · Hook
It's Monday morning. A thousand people open the same learning app. At nine o'clock, the API is overloaded for about one minute. That happens. The developer has even prepared for it: if a request fails, the code tries again. Right away. As often as it takes. One minute later, the API is fine again. But the app isn't. Five minutes. Ten minutes. Twenty minutes, and still nothing but errors. The problem outside is long gone. So who's keeping the app down?

> screen: a timeline from 9:00: a short rose block "1 minute" · below it the app's row stays rose for 20 minutes ✗ · code chip "failed? try again now!" · tag "who keeps it down?"

## S02 · Title card (silent, 4 seconds)
> screen: "Errors, limits and retries" · "Module 2 · Messages API"

## S03 · The bakery door
Picture a small bakery with one door. You knock, and the baker calls through the door. She might say, "You're at the wrong door." Or, "Your key doesn't fit." Or, "It's too full, please come back in five minutes." For the first two, knocking again won't help. Not once, not a hundred times. Something about you has to change. For the last one, waiting is exactly right. And that's the most important question about any error. Is it my mistake, or is it just a bad moment? Fix the first kind. Retry the second kind.

> screen: a drawn bakery with a door, a person knocks, speech cards come out: "wrong door", "wrong key", "too full, 5 minutes" · they sort themselves into two baskets: "Fix it" (rose) and "Wait, then retry" (teal)

## S04 · Reading the number
The API answers with a number. Four hundred: something in your request is wrong. Four oh one: your key isn't valid. Four oh three: you're not allowed to do that. Four oh four: that thing doesn't exist, often a typo in the model name. All of these go into the first basket. Fix them. Then there's four twenty-nine: you've reached a limit. Five hundred: something broke on the other side. And five twenty-nine: the API is overloaded, for everyone. Those go into the second basket. Wait, and try again. Every error also comes with a request ID. Save it. If you ever need help, that's the number support will ask for.

> screen: FlipCards or cards fall into the two baskets as spoken: 400, 401, 403, 404 → "Fix it" · 429, 500, 529 → "Wait, then retry" · a small ticket `request_id: req_…` goes into the log

## S05 · How limits work
Let's look at four twenty-nine more closely. Limits are counted per minute, in three ways: how many requests you send, how many tokens go in, and how many tokens come out. Think of a bucket of water with a small tap above it. Every request takes some water out. The tap fills it again, slowly, all the time. Take a little now and then, and it never runs dry. Take everything at once, and you have to wait. The answer usually tells you how long, in a header called retry after. And one nice detail: by default, tokens read from the cache don't count toward the input limit. So caching gives you more room, too.

> screen: a drawn bucket with a dripping tap: "refills all the time" · three gauges: requests, tokens in, tokens out · one big scoop empties it → 429 and a card `retry-after: 12` · a cached scoop passes by without taking water

## S06 · The mystery, solved
Now back to Monday morning. A thousand people are standing at the bakery door. It's full. Every one of them knocks again, immediately. And again. The baker can't bake anymore. She only answers the door. That's what the app did. Its own retries used up the limit. Every new try took the last water from the bucket. The fix has two parts. Wait longer after each failure: one second, two seconds, four, eight. That's called exponential backoff. And add a little randomness, so a thousand people don't all come back in the same second. Then stop after a few tries, and tell the user the truth.

> screen: the crowd at the door, knock waves pile up, the bucket stays empty ✗ · then the dots spread out along a time line 1 s, 2 s, 4 s, 8 s, each a little shifted ✓, the bucket fills · name chips "exponential backoff", "jitter"

## S07 · Let the SDK do it
Here's the good news. You don't have to build that yourself. The official SDK already retries for you: two times by default, with waiting, and it listens to retry after. You can change the number when you create the client. What's left for your code is the end of the story. What happens when the retries didn't help? For a limit, tell the user to try again in a moment. If there was no connection, say so. And for everything else, log the status and the request ID. One warning: a four twenty-nine can also mean your monthly spending cap is reached. Then no retry will help until it's raised, or a new month begins.

> screen: CodePanel, `max_retries` lights up, then each except line · a small card "monthly cap reached: retrying won't help"

```python
client = anthropic.Anthropic(max_retries=4)

try:
    reply = client.messages.create(
        model=MODEL, max_tokens=2000, messages=messages)
except anthropic.RateLimitError:
    show("Busy right now. Please try again in a moment.")
except anthropic.APIConnectionError:
    show("No connection.")
except anthropic.APIStatusError as error:
    log(error.status_code, error.request_id)
    show("Something went wrong.")
```

## S08 · Exam-style question (think pause)
Here's an exam-style question. After an update, every single request fails with error four hundred. The code retries each one five times. The team wants to fix it quickly. What's right? A: raise the retries to ten. B: read the error message, correct the request, and don't retry a four hundred. C: wait an hour, because the API must be overloaded. Pause and think. The answer is B. Four hundred means the request itself is wrong. The same letter to the wrong door stays wrong, even the tenth time. And if it's overloaded, the number is five twenty-nine.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: After an update, every request fails with error 400. The code retries each one five times. What's right?

## S09 · Recap
Three things to remember. One: ask whether it's your mistake or a bad moment. Fix the first, retry the second. Two: wait longer each time, add a little randomness, and give up after a few tries. Three: the SDK already does most of this, so don't add a second loop around it. The next Monday, the API had a bad minute again. The app was slow for a minute. And almost nobody noticed.

> screen: StepList checklist, 3 ticks · tail 60

---

## Checks and sources (2026-12-24)
- Status codes, request ID, SDK: 2 retries by default (3 attempts), connection errors, timeouts, 408, 409, 429 and 500 and above, `retry-after` first, otherwise backoff from 0.5 to 8 seconds: https://platform.claude.com/docs/en/api/errors
- 1, 2, 4, 8 seconds in S06 is an example, not the SDK's exact waiting times.
- Token bucket, requests / input / output per minute, cached reads do not count toward the default input limit, spend cap 429 without `retry-after`: https://platform.claude.com/docs/en/api/rate-limits
- Exception classes and `request_id`: https://platform.claude.com/docs/en/api/handle-errors . Newest SDKs also have `EnforcedSpendLimitReachedError` (before `RateLimitError`); small note on screen, only if it exists in the installed SDK.
- A 400 can also mean a spend limit that you set yourself was reached. The message says so. Not in the voice.
- 504 (timeout) also belongs to "wait, then retry"; for long answers use streaming. Small card on screen is fine.
