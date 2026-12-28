# LESSONS — EP06 Distributed Systems (TASK-039)

New rules that came out of this episode. The defaults in `LESSONS-EP05.md` still hold (no PDF mention at the start, every video complete on its own).

## The look (Asiri's wish, 2026-12-28; draft approved 2026-12-29)
- **Box diagrams on `stage: navy`**: soft filled boxes, a strong edge, one icon, one status line. Only the active box glows.
- **A color belongs to a thing, or to a meaning, never to both.** Four services have four colors for the whole video. Mint, amber and coral mean OK, waiting and failure, always with a word or an icon.
- **Amber is not a small failure.** "pending" and a slow Payment are amber; coral is only for what really broke.
- The size of the text decides the size of the box. Body text stays at 28 px or more.

## Story and picture
- **The everyday picture and the system picture share their places.** The phone stands in the same spot in the pizza story and on the service map, so the phone line becomes the network line without an explanation.
- **A tag must be true for everything on screen at that moment.** "all green ≠ all working" stood beside a red Payment box and read as a contradiction. "healthy ≠ working" is closer to the voice ("a healthy service isn't the same as a working business"). Check every tag against the whole frame, not only against the sentence.
- **The hook asks, a later scene answers in the same words.** "1 pizza, paid twice?" in S01, "2 taps, 2 keys, 2 payments" in S09. Nothing in S01 hints at the answer.
- **Label the wrong way from its first to its last frame.** Two similar runs (right, then wrong) are easy to mix up.
- **Show why something stops.** The waiting requests stopped at a timeout, but a viewer missed it until "timeout: 5 of 10 places free" stood there.
- **Toy numbers say so on screen**, and they must agree with each other in every frame, not only at the anchors.

## Engine
- `services/simulate.ts` decides what arrives, who knows it, what is charged and what each server carries. The `expect:` checks pin the claims (200 / 250 / 333, $20 and $40, 10:00:05 and 10:00:03).
- **Checks see only what they are asked.** The clocks were 2 s apart instead of 3 s between the checked moments, and a fresh-eyes reviewer found it. A clock is now always "true time + its own error", and a test samples the frames in between.
- In `ServiceMap` tags, the accent `word` counts from 0 and "≠" is a word: "healthy ≠ working" → `word: 2`.
- A new look for one episode goes in as an opt-in scene key with its own palette. Then 111 stills of EP01 to EP05 matched the old engine exactly.

## Voice
- idempotency → `idem-potency`, idempotent → `idem-potent`; "live together" → `liv together`; "2019" → `twenty nineteen`.
- "A database with" at the start of a sentence came out as "a dair-base"; `A data-base with` fixes that phrase only.
- A voice file that peaks at 0.0 dB is not clipped by itself. In S08 and S09 it was one and two single samples; the takes stayed.

## Pipeline
- **Measure the true peak of the exported mp4, not only the setting.** The limiter ran at 48 kHz and did not see peaks between two samples: −1.1 dBTP with a target of −1.5. It now runs at 4× the sample rate (`normalise` in `tools/studio/render.mjs`); EP06 is at −1.8 dBTP and −14.1 LUFS.
- **A change of one on-screen tag at approval needs no second draft:** a full-size still, then the final.
- A fresh-eyes reviewer who gets frames only, and three plain questions, finds what checks cannot: contradictions, unexplained stops, flat or empty places.
