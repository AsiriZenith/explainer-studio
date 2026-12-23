# LESSONS — EP05 Database Sharding (TASK-036)

New rules that came out of this episode. The way of working is still the one in `LESSONS-EP02.md` § v4 remake, plus `LESSONS-EP04.md`.

## Defaults from EP05 on (Asiri, 2026-12-23)
- **No PDF mention and no PDF pill at the start of a video.** The guide is named only in the outro (voice + timed pill), in the description and in the pinned comment. This replaces the welcome-line rule in `LESSONS-EP01.md`. The "EP NN · <topic>" badge stays.
- **Every video is complete on its own.** Explain a term in a few words where it is needed ("a cache, a small, fast store for answers you need again and again"). Never "we covered this in episode X", and no "← EPnn" labels on screen.
- A light "to go deeper, watch our video on X" is fine once in a while, at most once in a video.
- The description must not say that other episodes are needed first.

## Story and picture
- **Same places, new names (again).** Drawer 1, 2, 3 and Shard 1, 2, 3 use the same slots. The cards also say "drawer N" in small letters, because the voice keeps saying "drawer".
- **The picture must agree with the sentence at that moment.** "Even data is not even work" stood over 4 / 4 / 12 receipts. Letting the new receipts step back while the voice talks about the old ones fixed it.
- **A caveat without a picture is better without a label.** "A huge customer = a busier shard" over three equal bars said the opposite. The voice alone was enough.
- **Say it when the picture goes back.** Four drawers became three again between two scenes. "A smaller example: three drawers", "the same job again" and "back to two shards" are short and enough.
- **Show two examples of a container.** One customer in a folder looked like a new icon; customers 1 and 13 in folder 1 showed what a folder is.
- **Name the loss.** "$10 is missing" was clearer than the hanging "+$10 ?" alone.
- **An order of steps needs words.** A stair makes the last step look like the best one. "Try these first" and "last" fixed that.
- **One colour, one meaning.** The split drawers were green for a moment, like the copies one scene earlier. Now copies are green and originals and shards are blue.

## Engine
- `sharding/simulate.ts` decides who goes where; the `expect:` checks pin the claims ("exactly 9 of 12 move", "no customer changes folder", "both or neither").
- A label must appear on the word that names it, and its ring only on the things it names (S03: "replicas" = the two copies, not the original).

## Voice
- "database" alone in a short sentence came out as "dare base"; the lexicon entry `dayta base` fixes that sentence only.
- Vitess needs `vih-tess`, resharding `re-sharding`.
- Limit 180 wpm: S07 has 183 and was accepted.
- **Whisper can stretch the first word of a sentence back into the pause.** In S09, "When" was placed 0.8 s too early, so Drawer 4 arrived before the folders were filed. The story check stopped the build. Fix: anchor on the next word with a small offset ("drawer four arrives @-3").

## Pipeline
- **Narration changes at approval do not need a second draft** when they touch few scenes: new takes for those scenes only, full-size stills, then the final. Keep a copy of the approved draft to compare the unchanged scenes.
- Two browsers rendering stills at the same time can crash once; run the failed one again before looking for a bug.
