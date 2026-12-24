# Module 2, lesson 8: Settings, secrets and CI

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-02-08-settings-secrets-ci`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: the key to your house, and who has a copy of it.**

The mystery: **the API key was in the code by accident. It was deleted the same evening. Two days later, strangers were using it. How?**

---

## S01 · Hook
Ben is trying out a small idea on a Friday night. Just quickly, he pastes his API key into the code. It works. He saves it, and pushes the project to a public page. An hour later, he notices. Oh no, the key! He deletes the line, pushes again, and goes to bed. The key is gone. Anybody who opens the file sees nothing. On Sunday, he gets a message. His spending limit has been reached. Somebody has been using his key for two days. But he deleted it. So where did they find it?

> screen: a code file with a glowing key line · the line disappears, "deleted ✓" · then a spending meter runs to its limit ✗ · tag "it was deleted… right?"

## S02 · Title card (silent, 4 seconds)
> screen: "Settings, secrets and CI" · "Module 2 · Messages API"

## S03 · The key to your house
An API key is like the key to your house. It doesn't have your name on it. Whoever holds it can walk in, and you pay for what they use. Now, Ben's code is in Git. And Git is like a photo album. Every time you save a version, it takes a picture, and keeps it. Ben removed the key from today's picture. But last night's picture is still in the album, and on it, you can see the key very clearly. There are programs that do nothing but flip through public albums, looking for keys.

> screen: a drawn house key · a photo album flips: today's page without the key, back one page: the key, circled in rose ✗ · a small scanner beam moves over the pages · labels change: Album → Git history, Key → API key

## S04 · What to do when it happens
So deleting the line isn't enough. Even cleaning up the album isn't enough, because you don't know who has already made a copy. When a house key is lost, you change the lock. Here, that takes a minute. Open the Console, and disable the key. From that second on, every copy is worthless. Then create a new one, and put it in the right place. Do that first. Look for the reason afterwards. And there's a trick for next time: give a key an end date when you create it. Then even a forgotten copy stops working by itself.

> screen: three steps on a lock: "disable the old key" → all copies of the key turn grey · "create a new one" · "put it in the right place" · then a key with a small calendar "expires in 30 days"

## S05 · Three kinds of things
What is the right place? It helps to sort things into three groups. First, code. It's the same everywhere, and everybody on the team may see it. Second, settings. The model name, the maximum length, the web address. They're not secret, but they change between your laptop, the test system, and the real one. Keep them in one settings file, so you can switch a model without searching through the code. Third, secrets. Keys and passwords. They never go into the code, never into a prompt, and never into the browser or a mobile app, because everything you ship to a user can be read by that user.

> screen: items fly into three boxes: "Code" (functions), "Settings" (MODEL, MAX_TOKENS, URL), "Secrets" (key, password), the third with a lock · a phone app is opened and a key falls out ✗

## S06 · In code
And this is how it looks. The program asks its surroundings for the key. That's an environment variable. On your laptop, it can come from a small file named dot env. And that file goes on the ignore list, before your first commit, so Git never takes a picture of it. On a real server, the key comes from a secrets manager. You don't even have to pass it on. The SDK looks for a variable called "Anthropic API key" all by itself. So the code contains the model as a setting, and no key at all.

> screen: CodePanel app.py, then the two small files `.env` (key hidden) and `.gitignore` with the line `.env` · an album camera takes a picture: `.env` isn't on it ✓

```python
import os
import anthropic

MODEL = os.environ["CLAUDE_MODEL"]
MAX_TOKENS = int(os.environ.get("MAX_TOKENS", "2000"))

client = anthropic.Anthropic()   # reads ANTHROPIC_API_KEY
```

## S07 · The robot that tests your code
Then there's one more place that needs a key. CI, continuous integration. That's a robot that tests your project after every change. Don't put the key into its instructions, because those are saved in Git too. The service has a safe for this, for example GitHub Secrets. The instructions only say the name, and the robot gets the value when it runs. Even better: no permanent key at all. The robot shows who it is, and gets a pass that's only valid for a short time. That's called workload identity federation. And most tests don't need Claude at all. Use a saved reply for them. That's free, fast, and the same every time.

> screen: a drawn small robot checks code cards ✓ · a safe "GitHub Secrets" hands it a key · then instead of the key a visitor badge "valid for a short time" · a test runs with a "saved reply" card, coin counter stays at 0

```yaml
- run: pytest
  env:
    ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
```

## S08 · Exam-style question (think pause)
Here's an exam-style question. A developer finds an API key in an old commit of a public project. The current code doesn't contain it anymore. What should the team do first? A: nothing, because the key isn't in the code anymore. B: disable the key, and create a new one. C: make the project private. Pause and think. The answer is B. The old picture is still in the album, and someone may already have a copy. Making it private closes the album, but it doesn't take the copies back. Change the lock first.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: An API key is in an old commit of a public project, but not in today's code. What should the team do first?

## S09 · Recap
Three things to remember. One: if a key leaks, disable it first. Deleting the line doesn't help, because Git remembers. Two: keep code, settings, and secrets apart. Three: give your CI robot a secret from the safe, or better, a pass that expires. Ben has a new key now. It isn't in his code, it has an end date, and his Friday nights are a lot calmer.

> screen: StepList checklist, 3 ticks · tail 60

---

## Checks and sources (2026-12-24)
- Keys: environment variable `ANTHROPIC_API_KEY`, keep out of source control, client-side code and prompts, secrets manager, disable or delete a leaked key, expiration chosen at creation: https://platform.claude.com/docs/en/manage-claude/api-keys
- Workload identity federation: https://platform.claude.com/docs/en/manage-claude/workload-identity-federation
- GitHub Secrets and "never commit API keys": https://code.claude.com/docs/en/github-actions
- On your own computer you may not need a key at all (CLI sign-in). Small optional note in S06.
- A `.env` file is not read by Python on its own: a tool such as `python-dotenv` or the shell loads it. Small note on screen in S06.
- `CLAUDE_MODEL` and `MAX_TOKENS` are our own names. Only the key variable is known to the SDK.
- Never show a real-looking key: use `sk-ant-…` with dots.
- "spending limit has been reached": invented story, no amount.
