# LESSONS: vertical shorts (TASK-038)

From `short-01-one-waiter` (33 s, 1080 × 1920, one file for YouTube Shorts and TikTok). These are lessons from making it; there are no viewer numbers yet. Fields: `ENGINE-CAPABILITIES.md`, "Vertical shorts". Branch: `shorts` only.

## What worked
- **One idea, one picture.** "A load balancer is the host at the restaurant door." Guests on top, host in the middle, waiters below. Things keep their places and change their names (waiter = server, guest = request, host = load balancer).
- **The first frame is already the story.** The crowd is moving and the big words are there at frame 0: no logo, no title card, no fade from black.
- **Trouble early.** The first orders should fall within about 3 seconds. In the first draft it took 4, and the fresh viewer would have left.
- **A simulation decides who goes where**, and `expect:` pins the claims (guests are lost without the host, three equal numbers with it, nobody new after the light goes off).
- **Coral only twice:** the overloaded server and the sick host.
- **The old name stays until the new one comes.** "Host" stands in the box until "Load balancer" replaces it; an empty box looked like a mistake.
- **Stopped must look stopped.** Things that only freeze look like a broken video. They turn grey and dashed, and the people who wait stay restless.

## Safe area
- One place: `packages/kit/src/theme/tall.ts`. Top 120, bottom 320, left 60, right 120 px. The apps draw their buttons and texts there.
- Background, crowd edges and falling things may go under it. Words, names and the main figures may not.
- The free bottom looks empty in a still. That is on purpose.
- Big words at least 64 px, names at least 44 px. Check them on frames of 360 px width.

## Pace: silent holds
- Voice speed stays 1.0. Kokoro reads short sentences at 220 to 250 words a minute, too fast for a limit of 180.
- Add short silent holds between the sentences: `holds: [{ after: "goes viral @+4", frames: 16, cue: none }]`. The picture goes on moving. 15 to 28 frames were enough; the calm scene got two of 22.
- The review page counts these holds as pauses. The intake table does not, so its warning about the pace may stay.
- Plan about 80 words for 33 seconds.
- Listen for words that run together: "home sick" became "homesick". A comma in `lexicon.yaml` fixes the voice; the script stays.

## One take
- One scene per row of the script (voice, sounds and notes stay per scene), but one timeline for the picture. No cut can be seen.
- Always build all scenes. `stills --scenes S04:90` works for looking at one moment.
- The last 12 frames flow into the first frame, so the short runs in a loop.
- Music: `bgm.start: 16` skips the quiet intro of the track; without it half of the short had almost no music.

## Before the draft goes to Asiri
Full-size stills first · safe area drawn over one still per scene · fresh eyes on frames only, without sound or script ("What is happening? What is a load balancer?") · one fix round.

## Motion quality (TASK-040, `short-02-pizza`, approved without changes)
Asiri (2026-12-30): shorts are how most people find the channel, so their motion must be clearly richer than Short 01's, and still calm.
- **Use the shorts motion kit** (`packages/kit/src/shorts/`): kinetic words, push-in camera with zoom / whip between beats, moving background, loop blend, three sounds.
- **One hero object** in the middle, with depth (tilt, side, shadow). Cuts part with a spring; colors sweep across, never swap in one frame.
- **Things leave softly.** A red state and counters that vanished in one frame at a re-cut looked like a jump: fade them over about 12 frames.
- **Show the rule, not only the result.** The fresh viewer had to guess why one friend got ten slices; arrows from spot to spot fixed it.
- **Numbers only when a colour has finished sweeping**, or a half-painted slice reads "0.33".
- **Measure the motion on the rendered draft:** static stretches, sudden jumps, and the difference between last and first frame (it must be like a normal frame step).
- **Everything must work before frame 0**, because the loop draws those frames: words, camera, blinking, particles.
- **Sounds:** whoosh on transitions, pop on words, click on cuts, at least 8 frames apart.
- **Sound off needs more than the big words:** a letter on each sharer and a count under it (10, 1, 1) carried the story.
- **Silent holds cost length.** 95 words came out at 39.7 s, not 35 s, once every row was at 180 words a minute or less. For a 35 s short, plan about 80 words.

## A story with a mistake in it (TASK-041, `short-03-pay-twice`, draft approved with two small changes)
- **Let a model decide the claim.** "Charged twice" and "one charge" come from a notebook that knows a key or does not; nothing is drawn by hand, so `expect:` can check every row.
- **Show a loss, do not only let things disappear.** The answer broke up and was gone; the fresh viewer did not know why. A small cross that stays on that place until the timeout tells it.
- **A name can say the wrong thing.** `payment-order-43` reads like a second order. The label "same order" has to be stronger than the name beside it. Ask the fresh viewer exactly this kind of question.
- **Words on screen follow the voice.** "Remember this" showed other words than were spoken; Asiri changed it: each line comes with its own sentence. Pin it with `expect: rule`.
- **Labels too, not only words, belong inside the safe area.** Count the outline as well.
- **A long explanation over a still picture** (8 s here): let the place that matters pulse softly, so the eye stays there.
- **Soft reset between "before" and "after":** everything goes back to the start in about 12 frames; a "What if…" frame stays from the first to the last frame of its part.
- **Something that is copied starts solid.** A copy that fades in over its original gives double text.
- **Pace again:** 195 words came out at 78 s with holds in every scene. For 60 s, plan about 150 words.

## What a next short needs
1. `git switch shorts`, then `studio new short-02-slug`.
2. An approved script: one idea, about 80 words, 5 to 7 rows, the big words for each row, and the full video it points to.
3. A storyboard with the `expect:` checks.
4. A tall picture. `HostStory` fits only crowd, host and waiters, `PizzaShare` only the pizza and three sharers, `PayRetry` only a payment that is sent again. Another idea needs a new tall kit component, and a line in `spec/oneTake.ts` and in `TALL_ONLY` (`spec/build.ts`). Wide components are refused.
5. The upload text, with the related video to link.
