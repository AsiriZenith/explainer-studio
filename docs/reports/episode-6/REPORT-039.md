# REPORT-039 — EP06 Distributed Systems (Gate B draft)
Task: docs/tasks/episode-6/TASK-039.md · Date: 2026-12-28 · Status: partial (steps 0–6 done; **stopped at Gate B**, waiting for Asiri)

## Summary
- Draft rendered: **11:45** (21,142 f), 16 scenes, `look: crisp`, `captions: off`, −14.1 LUFS / −1.1 dBTP. Intro and outro clips were present, no fallback used.
- Three new kit components: `ServiceMap` (the one fixed picture: Order, Payment, Restaurant, Delivery), `PizzaCall` (phone and pizza shop) and `ServerGrid` (Cloudflare). They stand on a new dark blue background, `stage: navy`.
- All story checks from the task pass. Loads, charges, records and log order come from a small simulation (`packages/kit/src/services/`), never placed by hand.
- A fresh-eyes reviewer (frames only) answered all three questions correctly: why the pizza was paid for twice, what a timeout means, why three servers are worse off than five. The hook does not give it away. One fix round done, 13 of 16 scenes re-rendered; I checked the fixes on frames of the new video, without a second fresh-eyes pass.
- Kit tests: 1,032 passed, 1 skipped. Typecheck: 0 errors. Outro last-frame check: 3 pills, complete.
- **EP01–EP05 look the same:** 111 stills, old engine against new engine, all an exact match.
- **PDF guide: step skipped.** Its status line still says "draft, waiting for Asiri's review", so nothing was published to the guides site.

## Decisions
1. **`stage: navy` is an addition**, only allowed with `look: crisp`. It has its own palette, so the shared one is untouched. Chapter hues 08, 09 and 10 are new; 01–07 are as they were.
2. **Colors with a meaning:** mint = OK, amber = slow or waiting, coral = a real failure. The build stops if a coral or amber status has no reason in the simulation.
3. **The phone stands in the same place** in the pizza story and on the service map: the phone line becomes the network line.
4. **S12: both clocks run 3 s apart until the correction, then 0.3 s apart.** The 0.3 s is my number; the script says only "never perfectly equal".
5. **S07: "timeout: 5 of 10 places free"** shows why the waiting stops. The reviewer missed it.
6. **Card texts are shortened** in the interview and the quick check. The voice is unchanged.

## Problems
- **"all green ≠ all working" (03:56) stands beside a red Payment box.** The reviewer read it as a contradiction. The words are in your approved script, so I left them (question 1).
- **I cannot listen.** The speech check (Whisper) differed on some scenes. One was a real mistake: "a database" sounded like "a dair-base"; fixed in `lexicon.yaml`. The rest look like spellings and are recorded as `asr:` in S01, S03, S05, S08, S09, S11, S13 and S14. In S05 Whisper skipped the word "Silence", but it is in the audio. Not a word of the script changed.
- **The S08 and S09 voice files peak at 0.0 dB.** Please listen there for crackle. The draft peaks at −1.1 dBTP; the target for the final is −1.5.
- **Shorter than planned:** 11:45, not 12 to 13 minutes. Nothing was cut. No scene is above 180 wpm (fastest: S10 174, S05 and S15 171).
- Left as they are: the lower half of the recap and answer cards is empty (shared layout); the recap does not mention the key (approved text); the header "What a timeout really says" stays on during S09 (chapters come from the task).
- `chapters.txt` is made at export, so it comes with the final.

## Questions
1. 03:56: keep "all green ≠ all working", or change it to "healthy ≠ working"? That is closer to the voice: "a healthy service isn't the same as a working business".
2. Do you approve the draft for the final render?
3. Do you approve the PDF guide?
4. Which upload date?

## For you to verify
- Draft: `D:\my-works\video-lab\explainer-episodes\system-design\ep06-distributed-systems\renders\ep06-distributed-systems-draft.mp4`. Good = you can follow it without stopping, and the dark blue look feels right.
- Watch list with times: `D:\my-works\video-lab\explainer-episodes\system-design\ep06-distributed-systems\renders\review\watch.md`
- Fresh-eyes notes: `D:\my-works\video-lab\explainer-episodes\system-design\ep06-distributed-systems\renders\review\fresh-eyes.md`
- Last frame: `D:\my-works\video-lab\explainer-episodes\system-design\ep06-distributed-systems\renders\review\ep06-draft-lastframe.png`. Good = Like, Share and Subscribe are complete.
- To approve: write `D:\my-works\video-lab\explainer-episodes\system-design\ep06-distributed-systems\storyboard\APPROVED`, or say so in a message.

## Watch these
Open `D:\my-works\video-lab\explainer-episodes\system-design\ep06-distributed-systems\renders\review\index.html`. Key moments:
00:00 hook · 01:07 the line goes dead · 01:55 one box becomes four · 02:53 three ways to get silence · 03:56 "all green ≠ all working" · 04:16 five servers · 05:38 "timeout = I don't know" · 05:59 the right way, $20 · 06:32 the wrong way, $40 · 07:29 one order, three answers · 08:30 the clock is corrected · 09:32 Cloudflare · 11:09 end screen.

## Cleanup
No project file was deleted. Safe to delete after approval:
- this episode: `renders\audio-draft` 517 MB, `renders\review\all-scenes` 476 MB, `renders\scenes-draft` 34 MB, `renders\qa-draft` 27 MB, `renders\review\fresh-eyes-frames` 16 MB
- `D:\my-works\video-lab\explainer-studio\.cache\look-regression\`, the folders `ep06old`, `ep06old2`, `ep06old3`, `ep06new`, `ep06new2`, `ep06new3`: 396 MB
- `C:\Users\Dell\AppData\Local\Temp\claude\s\757200949133\scratchpad` 81 MB (my scripts, contact sheets, a copy of the old engine). I removed only my own two folder links to `node_modules` from that copy.

The unfinished AI lesson 6.1 work is saved in local commit `9f93b78`, as step 0 asks. Everything for EP06 in the repo is uncommitted. Nothing was pushed or uploaded.
