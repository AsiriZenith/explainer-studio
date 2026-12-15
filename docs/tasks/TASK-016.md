# TASK-016 — UncodeDev branding pass → EP01 v6 + channel art

Status: todo — run next · Depends on: REPORT-015-feedback.md · Report: `docs/reports/REPORT-016.md`

Read first: `CLAUDE.md`, `docs/README.md`, `docs/WORKFLOW.md`, `docs/CHANNEL.md`,
`docs/reports/REPORT-015-feedback.md` (newest wins).

## Goal

Add the UncodeDev logo to the episode, its thumbnails and the YouTube channel. Everything goes into reusable
engine pieces, so that every future episode gets the branding through `episode.yaml` config, with no
per-episode work. Output: EP01 **v6**, plus a channel-art package ready to upload.

## Step 0 — commit (before anything else)

Commit the uncommitted TASK-015 engine changes as one commit (`TASK-015: ...`). Do not push.

## Step 1 — logo assets (reusable, in git)

Source: `packages/kit/public/brand/source/UncodeDev.png` (1254×1254 RGB, near-black background ≈ #000007).
This file was already copied in by Claude chat; it is the original and must not be changed.

1. Write `packages/kit/scripts/brand-extract.(py|ts)`, which is **reproducible**: re-running it regenerates all derived files.
   - Make the near-black background transparent and **keep the glow**. Use "unscreen" extraction: alpha
     from the max channel with a small black floor, then un-premultiply the colour. Do not use a hard
     colour-key, because it gives a jagged edge and loses the ring glow.
   - Outputs in `packages/kit/public/brand/`:
     - `mark.png` — the U + `</>` + ring, cropped square with ~6% padding, transparent.
     - `mark-noring.png` — the U + `</>` only (for small sizes, where the thin ring turns into mush).
     - `wordmark.png` — "UncodeDev" text only, transparent, tight crop.
     - `lockup.png` — mark above wordmark (the full logo), transparent.
   - Check each output: put it on #000, on the abyss theme background, and on a mid-grey. There must be no
     dark halo or fringe on the grey. Save a contact sheet to `.cache/brand-check.png` (not in git).
2. Brand tokens in the theme: `brand.violet ≈ #563BFE` (sampled from "Dev") and `brand.white`.
   Check against `CHAPTER_HUES`, especially ch.03 violet `#8f7cf2`. If the brand violet looks like the
   ch.03 tint on screen, say so in the report. Do **not** change the chapter hues without asking.
3. Raster note: the source is an AI-generated raster, so the mark is ~650 px wide at most. That is fine
   for 1080p video and 800×800. Do not upscale beyond 1.25×. Anything needing more is listed in the report
   as "needs vector (SVG) later".

## Step 2 — branding config (episode.yaml, engine-level)

Extend the `channel:` block (zod schema plus defaults):

```yaml
channel:
  name: UncodeDev
  handle: "@uncodedev"
  tagline: "The systems behind the code."
  branding:
    intro: sting        # sting | card  (option B | option A)
    outro_logo: true
    bug:                # burned-in corner mark — FALLBACK, off by default
      enabled: false
      corner: top-right # keep away from captions and YouTube's watermark (bottom-right)
      size_px: 72
      opacity: 0.35
      hide_during: [intro, outro, chapter_title]
```

An episode without `branding` must still build, using the defaults.

## Step 3 — intro card (~0:18–0:23, after the S01 hook)

Redesign `GlowOrbIntro` (keep the old variant selectable for comparison). The hook (S01) stays first.
Do not change any narration or audio timing.

**Option B — brand sting (preferred, if it feels natural):**
- The logo reveal **is** the card's entrance, not a separate segment. Sequence:
  1. The ring draws itself (stroke sweep, ~0.4 s) while the existing orb glow shifts towards the brand violet.
  2. The U mark fades and scales in (0.92 → 1.0) inside the ring, then the `</>` pops (~0.3 s). Use the
     existing soft pop SFX — the user loves the SFX — kept quiet under the voice.
  3. The mark settles and moves left (or up). The "UncodeDev" wordmark and the episode title type or
     wipe in beside it. The series line becomes a small subtitle.
- Card total length: **≤ current length + 1.0 s**. The sting must sit over the existing S02 voice
  timeline, with no added silence.
- **Natural test.** Fall back to option A if any of these is true:
  - the sting draws attention away from what the voice says at that moment;
  - it reads as a pause or "channel intro";
  - it adds more than 1.0 s.

**Option A — static brand card:** mark (left) + "UncodeDev" + episode title, with the series line as a
subtitle. Same entrance as now, no extra time.

For both options:
- Render a **≤ 10 s preview** clip of the card section for each option:
  `renders/preview/intro-optA.mp4`, `intro-optB.mp4`.
- Make the chosen option the default. Explain the choice in REPORT-016 in 2–3 lines.
- Audio QA must still pass. Watch for the intro-noise issue from TASK-012: no swell above −20 LUFS momentary
  without voice.

## Step 4 — outro

Add `lockup.png` (or mark + name/handle text) to the outro card. Rules:
- Stay outside the end-screen safe zone (x 1200–1860, y 120–860, from REPORT-015).
- Captions stay below y 880.
- Nothing may overlap the end-screen elements in the window 6:00–6:14 (shifted if v6 changes length).

## Step 5 — burned-in bug component (built, OFF)

Implement the `bug` config from Step 2 as a kit component in `SceneRenderer`:
- fades in/out (0.5 s);
- hidden during intro, outro and chapter titles;
- uses `mark-noring.png` at small size.

Render **one still** with it enabled (`renders/preview/bug-on.png`, from a busy diagram scene such as S09) so the
user can see the fallback. The v6 export itself has the bug **disabled**.

## Step 6 — thumbnails

Add a small mark to `thumbnail-1..3.png`:
- top-left, ~90–110 px on 1280×720, ~0.9 opacity;
- keep it clear of the bottom-right (YouTube's timestamp) and away from the main title text.

Regenerate `thumbnails-preview.png`.

## Step 7 — channel art package

Output to `D:\my-works\video-lab\explainer-episodes\_channel\` (content, not git). The generator script
itself goes in git.

| File | Spec | Content |
|---|---|---|
| `profile-800.png` | 800×800, < 4 MB, shown as a **circle** | `mark.png` centred on the dark brand background; check it is circle-safe (nothing important outside the inscribed circle) |
| `watermark-150.png` | ≥ 150×150 (make 300×300), square, **< 1 MB**, transparent | `mark-noring.png`. Watermark for YouTube Studio → Branding → "Entire video" |
| `banner-2560x1440.png` | 2560×1440, < 6 MB | Dark abyss background with a subtle glow/grid. Mark + "UncodeDev" + tagline inside the central **1546×423** safe area. Optional: faint system-diagram lines outside the safe area (desktop/TV only) |
| `channel-art-preview.png` | — | Banner with the safe-area box drawn, plus the profile picture in a circle mask, for checking |

- Do not use a terminal-prompt `>_` motif (CHANNEL.md §10). The logo's `</>` is fine.
- Update `renders/final/youtube/upload.md` with a short "Channel setup (one-time)" section. List the steps in
  order: profile picture, banner, watermark (Customization → Branding → Video watermark → "Entire video").
  Use absolute Windows paths to the files.

## Step 8 — v6 render, QA, export

- Re-render only what changed: S02 (intro), S15 (outro), plus thumbnails. Use the audio cache where unchanged.
- Full QA as in TASK-015 (loudness, BGM margin, camera, story checks, end-screen zone).
- Export `ep01-load-balancer-v6.mp4` + `captions-v6.en.srt` + `chapters.txt`. If timing shifted, check the
  chapter timestamps.
- Fix the REPORT-015 minor leftovers only if each is cheap (≤ ~30 min). Otherwise list them as carried over.
- Commit (`TASK-016: ...`). Do not push.

## Step 9 — cleanup

- Delete `ep01-load-balancer-v4.mp4` (superseded; v5 was accepted as the content baseline).
- Keep v5 until v6 is approved.
- Delete stale previews and logs in `.cache/`.
- List everything deleted, with sizes.

## REPORT-016 must include

1. Intro choice: option A or B, and why (2–3 lines).
2. **Files to verify**, with absolute Windows paths:
   - v6 mp4;
   - `intro-optA.mp4` and `intro-optB.mp4`;
   - `bug-on.png`;
   - thumbnails and `thumbnails-preview.png`;
   - the `_channel\` files and `channel-art-preview.png`;
   - `.cache\brand-check.png`.
3. Timestamps to look at in v6: intro card, outro.
4. QA numbers; commits made.
5. A "needs vector later" note, if any.
6. A **Cleanup** section.
7. Questions for the user.
