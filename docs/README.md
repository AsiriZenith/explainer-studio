# docs/ — Explainer video engine (on top of video-shotcraft, vendored at `vendor/video-shotcraft/`)

Goal: produce **5–8 minute English explainer videos** for junior/mid software engineers and
CS undergrads (interview-prep angle), built in Remotion, using video-shotcraft shot recipes
as the motion vocabulary. Several shot recipes are combined into one video.

This is **v0** of our own process. We will refine it after the first episode.

## Folder map

```
explainer-studio/                       (git: engine only)
├── CLAUDE.md, README.md
├── vendor/video-shotcraft/             # upstream git submodule (read-only)
├── docs/                               # process, tasks, reports
│   ├── README.md                       # this file
│   ├── WORKFLOW.md                     # our explainer pipeline (overrides SKILL.md process)
│   ├── HANDOVER.md                     # YOUR guide: what you write/provide per episode, commands
│   ├── CHANNEL.md                      # channel brief + branding switches (TASK-016)
│   ├── VOICE.md                        # local narration: settings, lexicon, speech check, audition — TASK-013
│   ├── STORYBOARD-PLAYBOOK.md          # how Claude proposes a storyboard (spec, anchors, rules, gate) — TASK-008
│   ├── claude-project/                 # knowledge pack for the claude.ai Project "UncodeDev" (TASK-018): instructions, context, capabilities, lessons, kickoff, upload list
│   ├── tasks/episode-N/                # TASK-XXX.md — one executable spec per step (per episode folder)
│   └── reports/episode-N/              # REPORT-XXX.md — Claude Code's output per task (+ -feedback.md decisions); reports/README.md = template; shorts: tasks/shorts/, reports/shorts/
├── packages/
│   ├── kit/                            # shared components: theme, fonts, timing, NetworkGraph …; tests + test/fixtures
│   └── studio/                         # ONE Remotion project; EPISODE=<id>; SceneRenderer reads build/scenes.json
├── tools/                              # studio.py (new / voice / intake / align / build / render / export / make / review / guide) · templates/ · lib/ (episode folder rule) · studio/ (stage, run, build, render, audio-mix, qa, review, export)
└── trials/                             # one-off experiments (e.g. glow-orb-ambient)

D:\my-works\video-lab\explainer-episodes\   (NOT git; env EXPLAINER_EPISODES_DIR; default ../explainer-episodes)
├── _channel/                           # banner, profile picture, watermark
├── ai/claude-course/                   # claude-course-MM-LL-slug/ (lessons, same inside as an episode) + _full-course/ (course.yaml, final/, queue-log.md)
├── shorts/                             # short-NN-slug/ (vertical shorts, same inside as an episode, no chapters; made on branch `shorts` only)
└── system-design/ep01-load-balancer/   # … to ep05-database-sharding/
    ├── episode.yaml                    # id, title, series, chapters, voice note, fps, size
    ├── BRIEF.md                        # human-written: topic, audience, goals, outline
    ├── script/                         # per-scene script files (TASK-007)
    ├── audio/                          # S04.wav, S08.wav (+ source/ originals)
    ├── storyboard/                     # README index + one file per scene (notes + ```scene spec) + decisions.md; APPROVED = the gate
    ├── legacy/                         # script.md, narration.txt, frags.md (history only)
    ├── build/                          # generated: public/ (staged fonts, audio), scenarios.json, bundle
    └── renders/                        # scenes/ (cached chunks), audio/, qa/, final/ (YouTube export), <id>.mp4
```

## The 3-gate workflow (EP03 onward)

Plan + preview (A) → Draft (B) → Final (C); details and the table in `WORKFLOW.md`. You steer from one page: after `studio make …` open
`<episode>\renders\review\index.html`, write notes in `renders\review\NOTES.md`, then tell Claude Code the gate is passed. Gate task skeletons: `docs/tasks/TEMPLATE-gate-A.md`, `-B.md`, `-C.md`.

```text
python tools/studio.py make  ep03-slug --until draft          # voice → intake → align → build → full-size draft → review (cached; re-run resumes)
python tools/studio.py make  ep03-slug --until draft --scenes S07   # one scene changed: only its chunk re-renders
python tools/studio.py make  ep03-slug --until final          # needs storyboard/APPROVED: final build + render + export + review
python tools/studio.py review ep03-slug                        # just rebuild the review page
```

## Series defaults

- **Upload days: Tue · Fri · Sun, 8:30 PM Sri Lanka time** (10:00 AM ET); user's decision 2026-12-21. EP02 v4 Tue 22 Dec, EP03 Fri 25 Dec. See `claude-project/PROJECT-CONTEXT.md`.

- **Burned-in captions are off for new episodes** (viewers get the CC `.srt` only). User's decision 2026-12-17, made for EP01 (v10). The kit default stays `captions: on`; set `captions: off` in the scene specs. `export` writes the SRT from the words either way.
- EP02 v2 (TASK-026B) also has no burned-in captions; v1 can be deleted after the v2 upload.

## AI course (Claude Developer, unofficial)

A second product on the same engine: short dark lessons (`look: night`) about building with Claude, later joined into one long video.
Tasks `docs/tasks/ai-course/TASK-A01.md` … (own numbers, A01 on), reports `docs/reports/ai-course/`. Lessons: `<episodes>\ai\claude-course\claude-course-MM-LL-slug\` (module, lesson, topic), course manifest: `<episodes>\ai\claude-course\_full-course\course.yaml`.
Rules for every lesson: `claude-project/LESSONS-AI-COURSE.md`.
The work happens in `explainer-studio` on `master`, like everything else (one engine folder since TASK-037).

```text
python tools/studio.py new claude-course-02-01-life-of-one-request      # lesson folder: look night, hook then title card, no intro, no outro
python tools/studio.py stills claude-course-02-01-life-of-one-request   # every scene as stills + contact sheets, no render: look here first
python tools/studio.py queue claude-course-02-02-a claude-course-02-03-b --until draft   # one lesson after the other, also overnight; log in ai\claude-course\_full-course\queue-log.md
python tools/studio.py course claude-developer --module 2   # join the finished lessons of one module (without --module: all)
```

## Old and new places (TASK-037, 2026-12-23)

Tasks and reports from before this date use the old places.

| Old | New |
|---|---|
| `explainer-studio-ai\` (branch `ai-course`) | `explainer-studio\` (`master`) |
| `explainer-episodes\epNN-slug\` | `explainer-episodes\system-design\epNN-slug\` |
| `explainer-episodes\ai-m02-l01-one-request\` | `explainer-episodes\ai\claude-course\claude-course-02-01-life-of-one-request\` |
| `explainer-episodes\_courses\claude-developer\` | `explainer-episodes\ai\claude-course\_full-course\` |
| lesson id `ai-mNN-lNN-slug` | `claude-course-MM-LL-slug` (the old pattern is refused) |

`_channel\` and `uncodedev-guides\` stay where they were. Commands take the id only, as before.

## How to run a task in Claude Code

Open a terminal in `D:\my-works\video-lab\explainer-studio` and start `claude`, then:

```text
Read CLAUDE.md and docs/README.md, then execute docs/tasks/episode-1/TASK-001.md.
```

When it finishes, read the report in `docs/reports/episode-N/`, give feedback / approve, then run the
next task. One task per session is fine — everything needed is in the files, not in chat.

## Task status

| Task | Purpose | Output | Gate | Status |
|------|---------|--------|------|--------|
| TASK-001 | Audit shot library for explainer use | REPORT-001 (+ REPORT-001-feedback) | Kit approved | **done** |
| TASK-002 | EP01 script + storyboard (+ NetworkGraph event schedules, kit build list) | script.md, storyboard/, REPORT-002 (+ feedback) | Approved with changes | **done** |
| TASK-002A | Persist storyboard tooling (`docs/tools/ep01/`) + apply REPORT-002 fixes | regenerated docs, REPORT-002A | — | **done** |
| TASK-002B | Make beat-linked props + sim inputs generated (VO re-time safe) | tools + regenerated docs, REPORT-002B | before TASK-004 | **done** |
| TASK-003 | NetworkGraph spike + shared kit foundation (`productions/_kit/`: theme, fonts, timing) | _kit project, dev MP4s, REPORT-003 | Approved (see feedback) | **done** |
| TASK-004 | EP01 vertical slice (intro + 2 core scenes, scratch VO) | productions/ep01-load-balancer, slice MP4, REPORT-004 | GO + adjust (see feedback) | **done** |
| TASK-004C | Move work into own repo `explainer-studio` (submodule vendor/video-shotcraft) | new repo, REPORT-004C | — | **done** |
| TASK-004B | Slice polish: graph camera focus, chapter tint, 40px label, BGM + SFX | slice v2, REPORT-004B | You compare v1 vs v2 | **done** (awaiting your comparison) |
| TASK-004A | NetworkGraph extensions (a) direct/queue/503, (b) IP-hash pool change, (c) LB failover | — | — | **moved into "EP01 complete"** (task file archived to `docs/tasks/episode-1/archive/`) |
| TASK-006 | Restructure: engine in git, episodes in `../explainer-episodes` (not git), single studio project | REPORT-006 | You approve | **done** (committed `7f35480`) |
| TASK-007 | Handover contract (`docs/HANDOVER.md`), `studio new/intake/align` (forced alignment) | REPORT-007 | You approve | **done** (approved; committed `41c8cc8`) |
| TASK-008 | Scene spec + SceneRenderer + storyboard playbook; EP01 slice as specs (v3) | REPORT-008 | You compare v3 vs v2 (visuals + BGM by ear) | **done** (awaiting your comparison) |
| TASK-009 | Chunked render + cache, audio master −14 LUFS, calm BGM, YouTube exports | REPORT-009 | You approve; pick the bed; create `storyboard/APPROVED` | **done** (committed `d9d10eb`; bed choice pending) |
| TASK-010 | EP01: intake/align all scenes + specs for remaining 12 + `storyboard/REVIEW.md` | REPORT-010 | You approve scenes (APPROVED) | **done** (approved: all) |
| TASK-011 | EP01 complete: kit components, full build, first full cut + review + export | REPORT-011 | You watch the full cut (+ pick the bed A/B by ear) | **done** (feedback: fix first) |
| TASK-012 | EP01 polish: subtitle sidecar, intro noise, BGM on final mix, legibility, small fixes → v3 | REPORT-012 | You watch v3 | **done** (awaiting your review of v3) |
| TASK-012A | (parked → archive; merged into TASK-014) | — | — | archived |
| TASK-013 | Local voice generation (Kokoro) + lexicon + speech check + voice audition | REPORT-013 | Voice: af_heart 1.0 | **done** |
| TASK-014 | EP01 v4: Kokoro voice, CTA outro, older fixes, cleanup | REPORT-014 | Approved (watched) | **done** |
| TASK-015 | EP01 final: UncodeDev branding, last fixes, music original, YouTube upload package → v5 | REPORT-015 | Accepted as baseline (see feedback) | **done** |
| TASK-016 | UncodeDev branding pass: logo assets, intro sting, outro logo, bug (off), thumbnails, channel art → v6 | REPORT-016 | Approved (v6 watched) | **done** |
| TASK-017 | Engine hardening: docs restructure (episode folders), render-cache granularity, intro/outro orb fix, label collisions, empty-stage lint → v7 | REPORT-017 | Approved (see feedback) | **done** |
| TASK-018 | EP01 close-out: tsc clean (+ `typecheck` in `build`), label obstacles (hash/cart chips), lint `timeline()` hook, v8, upload.md refresh, Claude Project knowledge pack | REPORT-018 | You review the pack + create the Project | **done** (awaiting your review) |
| TASK-019 | EP02 Consistent Hashing: scaffold, BRIEF, episode.yaml, script drafts S01–S13 (no voice/engine) | REPORT-019 | You review the scripts | **done** (awaiting your review) |
| TASK-020 | EP02: HashRing component (ring simulation + view + story checks) + script number fixes | REPORT-020 | You watch the preview and approve the look | **done** (awaiting your review) |
| TASK-021 | EP02: simpler consistent-hashing visuals — two variants (A Zones = pie, B Road = unrolled line) + temporary voice S04–S09 + two previews with a fresh-eyes check | REPORT-021 | You watch both previews: continue with A or B, or drop the topic for EP02 | **done** (awaiting your decision) |
| TASK-022 | EP02: HashZones (pie) as a spec scene type + review fixes, NetworkGraph moved-keys counter (S01/S03), full voice (S01, S03–S13) + intake + align | REPORT-022 | You pick the voice speed by ear (0.9 vs 1.0); then TASK-023 = storyboard + build + draft render of all 13 scenes | **done** (awaiting your review) |
| TASK-023 | EP02: voice at 1.0 + script trims, storyboard all 13 scenes, draft build + render (6:44), independent review | REPORT-023 | You watch the draft and write `storyboard/APPROVED` | **done** (awaiting your review) |
| TASK-024 | EP02: `look: crisp` preset (A/B stills), legibility pass, neutral miss/LEFT markers, S09 vnode labels, real sentence pauses, full-size draft v2 (6:59) + independent review | REPORT-024 | You watch draft v2 and write `storyboard/APPROVED` | **done** (awaiting your review) |
| TASK-025 | EP02: last fixes (S03/S09/S11/S13), outro PDF-guide line + pill, guide build tool (`studio guide`), GitHub Pages guides site (`uncodedev-guides`, `studio publish-guide`), upload package, `crisp` default | REPORT-025 | You approve S03/S09/S11/S13 and write `storyboard/APPROVED`; create the GitHub repo/Pages and confirm the site URL; then TASK-026 = final render + export | **done** (awaiting your review) |
| TASK-026 | EP02 final: non-draft build, full render (7:04.5, −14.1 LUFS), export v1, upload package, guide published to the site folder, LESSONS-EP02 | REPORT-026 | You verify and upload EP02; next episode starts at TASK-029 (`episode-3/`) | **done** (ready to upload) |
| TASK-027 | EP01: "free PDF guide" line + pill in the outro (S15), full EP01 re-render (kit changes), export v9, upload package (guide link, schedule), v6/v7 cleanup | REPORT-027 | You watch the v9 outro; then write the EP01 guide in Claude chat and `publish-guide ep01-load-balancer`; next task = TASK-028 (`episode-3/`) | **done** (awaiting your review) |
| TASK-028 | Guides: branded PDF header/footer (`puppeteer-core`), `publish-guide --keep-pdf`, `guide_title`, EP01 guide published to the site + EP02 updated (approved PDFs shipped byte-identical) | REPORT-028 | You push `uncodedev-guides`, then upload EP01 | **done** (awaiting your review) |
| TASK-026B | EP02: burned-in captions removed (all scenes `captions: off`), v2 export with the old Remotion mixer so audio is bit-identical to v1, upload.md (Wed 23 Dec 8:30 PM SL, one-line credits, end screen) | REPORT-026B | You watch a few spots of v2, then upload EP02 (scheduled Wed 23 Dec, 8:30 PM SL) | **done** (awaiting your review) |
| TASK-027B | EP01: burned-in captions removed (all scenes `captions: off`), export builds the SRT from the words, v10 + upload.md (re-upload steps, thumbnail 4, one-line credits, playlist) | REPORT-027B | You watch start / S09 / outro of v10, then re-upload on YouTube (v8/v9 deleted by you afterwards) | **done** (awaiting your review) |
| TASK-029 | Pipeline: `studio make` (one cached chain), direct ffmpeg audio mixer (default), full-size draft, `studio review` page, `align --scenes` merge, 3-gate workflow + gate templates | REPORT-029 (`docs/reports/pipeline/`) | You read the report and open the first review page; EP03 tasks start at TASK-030 | **done** (awaiting your review) |
| TASK-030 | EP03 Caching Strategies, Gate A: scaffold, BRIEF, `episode.yaml`, 13 scripts, `CacheFlow` (cache simulation + scene type + `expect:` checks), voiced full-size preview of S04/S06/S09, fresh-eyes check; `make --scenes` now works on a partial episode | REPORT-030 (`docs/reports/episode-3/`) | You read the scripts, watch the preview, notes in `renders\review\NOTES.md`, say "preview OK" | **done** (awaiting your review) |
| TASK-031 | EP03 Gate B: outro Subscribe-pill fix (EP01 v11, EP02 v3, `outro-check` in export), `look: vivid`, script to 1,299 words, full draft 8:12.6 | REPORT-031 (`docs/reports/episode-3/`) | You watch the draft, upload EP01 v11 / EP02 v3, write `storyboard/APPROVED` for Part 3 | **done** (Gate B passed; Part 3 = REPORT-031-final) |
| TASK-032 | EP01 remake v12: restaurant story, quick check, calmer pace, 3-point recap, EP02 teaser, channel intro clip, outro loop background, Subscribe check | REPORT-032 (`docs/reports/episode-1/`) | You watch the draft, then upload v12 (premiere Sun Dec 20, 8:30 PM) | **done** (v12 exported; upload Sun Dec 20) |
| TASK-033 | EP02 remake v4: gym count-off + one simple 12-hour clock (drops the HashZones pie), quick check, calmer pace, 3-point recap, channel intro clip, outro loop background, Subscribe check; approved script `docs/tasks/episode-2/TASK-033-script.md` | REPORT-033 (`docs/reports/episode-2/`) | You watch the draft and write `storyboard/APPROVED`; then final v4, upload Wed Dec 23, 8:30 PM SL | **done** (draft 8:38 approved by message 2026-12-21; final **v4** exported 8:38, Gate C report `REPORT-033-final.md`; upload Wed Dec 23, 8:30 PM SL, not uploaded) |
| TASK-034 | EP03 remake v2: one fridge story (fridge = cache, store = database), stale data in two scenes, quick check, calmer pace, 3-point recap, channel intro clip, outro loop background, `look: crisp`; approved script `docs/tasks/episode-3/TASK-034-script.md` | REPORT-034 (`docs/reports/episode-3/`) | You run it in Claude Code (Opus, high), watch the draft and approve; then final v2, upload Fri Dec 25, 8:30 PM SL | **done** (draft 9:15 approved by message 2026-12-23; final **v2** exported 9:15, Gate C report `REPORT-034-final.md`; upload Fri Dec 25, 8:30 PM SL, not uploaded) |
| TASK-035 | EP04 Database Replication, script to draft in one task: one class notebook (Maya writes, Leo and Sam copy), one fixed app picture, orders 1–10 ("where is order 10?"); new kit components `NotebookStory` and `ReplicaFlow` (`replication/simulate.ts` + `expect:` checks); approved PDF guide on the guides site | REPORT-035 (`docs/reports/episode-4/`) | You watch the draft and approve (`storyboard/APPROVED` or a message); then final, upload Sun Dec 27, 8:30 PM SL | **done** (draft approved 2026-12-23 with a shorter outro; final **v1** exported 9:34, Gate C report `REPORT-035-final.md`; **v2** exported 9:30, only S03 changed, `REPORT-035-v2.md`; upload v2 Sun Dec 27, 8:30 PM SL, not uploaded) |
| TASK-036 | EP05 Database Sharding, script to draft in one task: one shop's receipt drawers, one fixed app picture (Shard 1, 2, 3 in the places of the three drawers); new kit components `DrawerStory` and `ShardFlow` (`sharding/simulate.ts` + `expect:` checks); approved script `docs/tasks/episode-5/TASK-036-script.md` | REPORT-036 (draft), REPORT-036-final (`docs/reports/episode-5/`) | You push `uncodedev-guides`, make the thumbnails, watch the four changed scenes; upload Tue Dec 29, 8:30 PM SL | **done** (final v1, awaiting your review) |
| TASK-A01 | AI course engine setup: second folder + branch, `look: white` with a build guard, `CodePanel`, `FolderStory`, `ReplyCards`, `ExamCard`, `LessonCard`, lesson ids + template, `studio course` | REPORT-A01 (`docs/reports/ai-course/`) | You approve the 8 stills | **done** (approved) |
| TASK-A02 | Pilot lesson `ai-m02-l01-one-request` (6:40): white look fixes, `ChatWindow`, voice, 15 scenes, draft | REPORT-A02 (`docs/reports/ai-course/`) | You approve the draft | **done** (approved; look changed to dark in TASK-A03) |
| TASK-A03 | Dark course look `look: night`, 36 px letters, `studio stills`, `studio queue`, lesson template, pilot final v1 in the dark look, LESSONS-AI-COURSE | REPORT-A03 (`docs/reports/ai-course/`) | You watch the final | **final ready** (awaiting your review) |
| TASK-A04 | Module 0, two lessons (`claude-course-00-01-start-here`, `claude-course-00-02-what-a-model-does`) to draft in one run; `studio clean-lesson`; `CarStory`, `RoadMap`, `NextToken`, `BarList`, `FactCard`, `LibraryStory` | REPORT-A04 (`docs/reports/ai-course/`) | You watch both finals | **finals ready** (v1, 4:56 and 5:29; module 0 joined, 10:24; not uploaded) |
| TASK-037 | One engine folder again (`ai-course` merged into `master`), category folders in `explainer-episodes`, lesson names `claude-course-MM-LL-slug`, cleanup | REPORT-037 (`docs/reports/pipeline/`) | You read the report, push `master`, choose from the cleanup list | **done** (awaiting your review) |
| TASK-038 | First vertical short `short-01-one-waiter` (1080 × 1920, 33 s, "One waiter, 100 guests"), branch `shorts`: `short-NN-slug` ids + template, tall stills / QA / review / export, safe area in `packages/kit/src/theme/tall.ts`, `HostStory` (one take over all scenes) | REPORT-038, REPORT-038-final (`docs/reports/shorts/`) | You upload v1 (guide: `renders\final\youtube\upload.md`) | **v1 exported (0:33)**, ready to upload |
| TASK-040 | Short 02 `short-02-pizza` ("The pizza problem", EP02: unfair shares → virtual nodes → clock tease), tall `PizzaShare`, reusable shorts motion upgrade (kinetic words, beat transitions, SFX cues, loop ending); script `docs/tasks/shorts/TASK-040-script.md`; branch `shorts` | REPORT-040 (`docs/reports/shorts/`) | You upload v1 on Fri 1 Jan 2027 (guide: `renders\final\youtube\upload.md`) | **v1 exported (0:40)**, ready to upload |
| TASK-041 | Short 03 `short-03-pay-twice` ("Idempotency: How to Retry Without Paying Twice", EP06), tall `PayRetry` (phone, Payment Service with a notebook, bank statement; a small model decides every charge); script `docs/tasks/shorts/TASK-041-script.md`; branch `shorts` | REPORT-041, REPORT-041-final (`docs/reports/shorts/`) | You upload v1 on Sun 3 Jan 2027, after EP06 is public (guide: `renders\final\youtube\upload.md`) | **v1 exported (1:18)**, ready to upload |
| EP05 | Database Sharding (`ep05-database-sharding`), "Your Database Is Full. Now What?". Tasks/reports in `docs/tasks/episode-5/` and `docs/reports/episode-5/`. Status: **v1 exported (9:46), ready to upload Tue Dec 29, 8:30 PM SL** once the guides repo is pushed and the thumbnails are made | — | — | final |
| EP04 | Database Replication (`ep04-database-replication`, 9:30), "What Happens When Your Database Dies?". Tasks/reports in `docs/tasks/episode-4/` and `docs/reports/episode-4/`. Status: **v2 exported (9:30, S03 without the PDF line and episode references), ready to upload Sun Dec 27, 8:30 PM SL** once the guides repo is pushed and the thumbnails are made | — | — | ready to upload (v2) |
| EP03 | Caching Strategies (`ep03-caching`, ≈ 8 min). Tasks/reports in `docs/tasks/episode-3/` and `docs/reports/episode-3/`. TASK-030 = Gate A (scripts + CacheFlow preview); next TASK-031 = Gate B (full voice, storyboard, draft), TASK-032 = Gate C (final). TASK-034 = v2 remake (one fridge story; `FridgeStory`). Status: **v2 exported (9:15), ready to upload Fri Dec 25, 8:30 PM SL** as a new video | — | — | ready to upload (v2) |
| EP02 | Consistent Hashing (`ep02-consistent-hashing`, ≈ 8 min). Tasks/reports in `docs/tasks/episode-2/` and `docs/reports/episode-2/`. TASK-021 = simpler visuals (A/B previews; the user chose A "Zones"). TASK-022 = HashZones scene type + NetworkGraph moved-keys counter + full voice. TASK-023 = storyboard + draft build/render of all 13 scenes. TASK-025 = last fixes + guide + site + upload package. TASK-026 = final build, render, export. TASK-033 = v4 remake (counting off + one 12-hour clock; `CountOff`, `HashClock`). Status: **v4 exported (8:38), ready to upload Tue Dec 22, 8:30 PM SL** as a new video. Next episode starts at TASK-029 in `episode-3/` | — | — | ready to upload (v4) |

Decisions that override older docs: `reports/episode-1/REPORT-001-feedback.md`, `reports/episode-1/REPORT-002-feedback.md`, `reports/episode-1/REPORT-002A-feedback.md`, `reports/episode-1/REPORT-002B-feedback.md`, `reports/episode-1/REPORT-003-feedback.md`, `reports/episode-1/REPORT-004-feedback.md`, `reports/episode-1/REPORT-004B-feedback.md`, `reports/episode-1/REPORT-007-feedback.md`, `reports/episode-1/REPORT-015-feedback.md`.

## Repo

- Git repo `explainer-studio` (local; no remote yet). Upstream shot library is the submodule
  `vendor/video-shotcraft/` (read-only, pinned commit `4f563b9` (upstream origin/main; see REPORT-004C)).
- Submodule update policy: bump only via a task, and record the new commit in that task's report.
- Paths in reports before TASK-004C refer to the old layout (repo root = video-shotcraft).

## Naming conventions

- Tool/pipeline tasks live in `docs/tasks/pipeline/` (reports in `docs/reports/pipeline/`); numbering stays global. Gate templates: `docs/tasks/TEMPLATE-gate-*.md`.
- Tasks: `TASK-001.md` (number only). Reports: `REPORT-001.md` (same number as its task).
- **Task numbers stay global and sequential** across episodes. EP02's first task is TASK-019, not TASK-001.
- A task and its report go in the `episode-N/` folder of the episode that was in production when the task ran
  (engine-only tasks too). A report sits in the same `episode-N/` folder as its task.
- Feedback files (`REPORT-XXX-feedback.md`) are found with the recursive glob `docs/reports/**/REPORT-*-feedback.md`; newest wins.
- Episodes: `epNN-slug`. AI course lessons: `claude-course-MM-LL-slug`. Scenes: `storyboard/S01-slug.md`, `S02-slug.md` …
- Folders: `<episodes dir>/system-design/epNN-slug/`, `<episodes dir>/ai/claude-course/claude-course-MM-LL-slug/`. There is one Remotion project, `packages/studio/`; no per-episode projects.
