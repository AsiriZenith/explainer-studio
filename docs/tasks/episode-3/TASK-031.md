# TASK-031 — EP03 Caching Strategies: outro Subscribe fix (EP01/EP02 too), "vivid" look, longer script, Gate B draft → Gate C final

Status: Part 1–2 done (REPORT-031), Part 3 waits for `storyboard/APPROVED` · Depends on: REPORT-030 · Report: `docs/reports/episode-3/REPORT-031.md` (Part 1–2), `REPORT-031-final.md` (Part 3)
Read first: `CLAUDE.md`, `docs/README.md`, `docs/WORKFLOW.md`, `docs/tasks/TEMPLATE-gate-B.md`, `docs/tasks/TEMPLATE-gate-C.md`,
`docs/claude-project/LESSONS-EP01.md`, `docs/claude-project/LESSONS-EP02.md`, `docs/reports/episode-3/REPORT-030.md`,
every `docs/reports/**/REPORT-*-feedback.md` (newest wins), `D:\my-works\video-lab\explainer-episodes\ep03-caching\renders\review\NOTES.md`.

One task, two runs: **Part 1 + Part 2** now (stop at the Gate B draft); **Part 3** in the same task when the user writes `storyboard/APPROVED`.

## Decisions (user, 2026-12-17, after watching the Gate A preview)

> "Reduce the mist vibe … need more colorful vibe. Others are OK. Add the Subscribe button at the end. Mention the PDF (we provide
> it for every video). More than 6 min, longer than the first two episodes. Clearly mention that this is episode 03.
> Specially consider a more colorful vibe, attractive."

- CacheFlow layout, story and the three preview scenes are **approved** (apart from the look).
- Claude chat defaults for the REPORT-030 questions (the user may override in feedback):
  1. Title / `guide_title`: **"The Speed Trick Every Big App Uses (and Its Catch)"**.
  2. Length: target **≈ 7:45–8:15** (EP01 6:19, EP02 7:04), by adding words (below), not by slowing the voice (speed stays 1.0).
  3. BGM: keep `calm-lofi-ambient`.
  4. CacheFlow: keep this variant; no simpler variant needed.
- Burned-in captions stay **off** (`captions: off` on every scene); the `.srt` is the only caption track.

## Part 1 — BUG: the outro lost its Subscribe pill (EP01 v9/v10 and EP02 v1?/v2 are affected)

Claude chat checked the last frames: EP01 **v8** ends with Like · Share · Subscribe; **v9 and v10** end with only **Like · Share**
(EP02 v2 the same). The specs still list four actions (`doc` with `until`, `like`, `share`, `bell` Subscribe), so the
Outro / `GlowOrbIntro` outro layout drops the 4th action since the PDF pill was added (TASK-025/027).
1. Find and fix the cause in the kit (Outro / GlowOrbIntro `actions` layout with a timed `until` pill). Add a test: 4 actions with one
   `until` → after `until`, exactly Like, Share, Subscribe are visible and all three sit inside the card; Subscribe stays to the end.
2. Add an automatic check to render QA / `studio review`: grab the **last frame** of every final export and fail if fewer than 3 outro pills are
   visible (or check from the timeline: every non-`until` action is visible at the last frame).
3. Re-export **EP01 v11** and **EP02 v3** re-rendering **only the outro scene** (scene-scoped render from TASK-029; audio unchanged),
   no burned-in captions, same SRT. Verify the last frame of each shows three pills (save the frames to `renders\review\`).
   Update both `youtube\upload.md` files to the new file names. **EP01 goes live Sun Dec 20 and EP02 Wed Dec 23**: do this part first; the user re-uploads the new files.
4. Cleanup: list v9/v10 (EP01) and v1/v2 (EP02) with sizes; delete only after the user says so (v8 can go too).

## Part 2 — EP03 Gate B (full-size draft)

### 2a. New look preset `vivid` (default for EP03 on; EP01 classic and EP02 crisp unchanged)

The user found `crisp` still misty and dull. Gate A frames show: a dark base with a hazy glow blob at the top, every box the same blue
outline on near-black, values in pale teal, grey labels, lots of empty stage. Make it **clean, colorful and bright**, not hazy:
- **Background:** no key-light haze blob and no grain; vignette ≤ 0.2; a clean deep navy → indigo gradient (brand violet `#563BFE`
  in a corner glow is fine, but sharp, not foggy). No chapter "wash" over content.
- **Color identity per part, filled, not only outlined:** App = brand violet, Cache = teal/cyan, Database = sky blue (or gold `#e2c43c`).
  Boxes get a soft filled gradient of their hue (≈ 15–25 % fill) + a bright 3 px border + a gentle outer glow. Key/value cards get a
  light tinted fill of the cache hue; values in bright white/yellow. Header label "NN / TITLE" uses the chapter hue.
- **Icons** in the boxes: App = shoppers/browser icon (replace the word "shoppers" with 2–3 small user icons), Cache = lightning bolt,
  Database = cylinder. Simple line icons from the kit or inline SVG (no paid assets).
- **Motion accents:** a hit = teal flash + small spark; a request token = a glowing pill with a short trail; a new card lands with a pop.
- **Use the stage:** boxes ≈ 20 % bigger, centered vertically; less empty black.
- Grey stays for `MISS` / `OLD` / evicted (neutral, not failure); coral only for real failure; no red/orange tints.
- Chapter hues for 07 and 08 must exist and differ from their neighbours; brighten all chapter hues in `vivid`.
- Apply `vivid` to every component EP03 uses: CacheFlow, CompareTable, FlipCards, StepList, Outro, intro sting, chapter cards.
- **Before full voice:** render 4 stills (S01, S06, S09, S11) in `crisp` and `vivid` side by side into `renders\review\look-compare.png`
  and look at them yourself at 1080p (LESSONS-EP02: judge on full-size). Iterate once if any still looks hazy or grey. Continue with `vivid`;
  the user judges in the draft.

### 2b. Script changes (then full voice)

1. **Episode number:** S02 intro card shows **"Episode 03"** (the `episode` pill of the intro). S03 opens with a short line, e.g.
   "Welcome to episode three of UncodeDev's system design series." plus a small "EP 03" badge on screen for that sentence.
2. **PDF guide, early mention** (in addition to the S13 outro line + pill): one sentence in S03 after the welcome, e.g. "Like every episode,
   this one comes with a free PDF guide, linked in the description." Show the same "Free PDF guide ↓" pill (timed) on that sentence.
3. **Length:** reach ≈ 1,350–1,400 narration words (REPORT-030: 1,138 ≈ 6:50). Add, plainly and with a new visual beat per added sentence:
   S03 +25 (welcome + PDF + why the database is slow), S05 +15 (what "cold" means for the first shoppers), S08 +20 (why memory is limited),
   S10 +20 (browser and CDN cache example with the shoe page), S11 back to ≈ 170 (one more beat per answer). Report the new totals.
4. S11 lone "A": add a `say:` if Kokoro reads it as the article; lexicon for Redis, Memcached, C D N, L R U, T T L (REPORT-030 list).
5. Title: set `guide_title` to the decided title.

### 2c. Draft

1. Storyboard all 13 scenes (`docs/STORYBOARD-PLAYBOOK.md`), `captions: off` on each. Add beats where REPORT-030 listed empty-stage warnings.
2. `.venv\Scripts\python tools/studio.py make ep03-caching --until draft` (full size).
3. Check the last frame shows Like · Share · Subscribe (Part 1 check).
4. Fresh-eyes check on the whole draft → `renders\review\fresh-eyes.md`; fix what it names (one round).
5. `renders\review\watch.md`: `mm:ss — what to check` (vivid look on each chapter, the episode-03 line, both PDF mentions, outro pills,
   any pace > 180 wpm). Fix the cosmetic review-page header ("Gate B — draft" vs gate) if quick.

**Gate B: stop.** Report `REPORT-031.md` (short: Summary, Decisions, Problems, Questions, **Watch these**, Cleanup; plus the Part 1 results
and the look-compare still). The user watches the draft and writes `storyboard/APPROVED` (or notes in `NOTES.md`).

## Part 3 — Gate C final (run only after `storyboard/APPROVED` exists)

1. Apply any `NOTES.md` fixes (scene-scoped re-render only).
2. `make ep03-caching --until final`: final render, −14 LUFS master, export `renders\final\ep03-caching-v1.mp4` (no burned-in captions),
   SRT for YouTube (not next to the mp4), chapters incl. Recap, `youtube\upload.md` (title, description with the guide link
   `https://uncodedev-org.github.io/ep03/` on line 2, pinned comment, tags, upload slot **Sun Dec 27 2026, 10 AM ET = 8:30 PM SL** (twice weekly: EP02 Wed Dec 23)), thumbnails per `thumbnails.json`.
3. Publish the guide only if `companion\caching-guide.md` exists by then (it is written in Claude chat); otherwise say so.
4. `docs/claude-project/LESSONS-EP03.md` (new rules, incl. the outro check and `vivid`), `ENGINE-CAPABILITIES.md` (vivid + outro check), `README.md`.
5. Commit. Do not push. Report `REPORT-031-final.md` with **Watch these** and **Cleanup** (sizes before deleting).
