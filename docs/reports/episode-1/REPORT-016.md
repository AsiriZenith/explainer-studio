# REPORT-016 — UncodeDev branding pass → EP01 v6

## 1. Intro choice: B (brand sting)
The logo reveal is the card's own entrance (ring sweep → U fades in → `</>` pops with the quiet pop SFX → mark settles left → wordmark + title follow; orbs drift to brand violet). It adds only +10 frames (0.33 s, budget 1.0 s). S02 has no narration, so nothing competes with the sting. Passes the natural test; option A (`branding.intro: card`) is one config line away. Previews: A was rendered from the earlier layout (before the final spacing tweaks); B before a 6-frame wordmark delay. Both use v6's audio slice, so A's preview includes B's pop.

## 2. Files to verify
- v6: `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\final\ep01-load-balancer-v6.mp4`
- `...\renders\preview\intro-optA.mp4`, `intro-optB.mp4`, `bug-on.png`
- `...\renders\final\youtube\thumbnail-1..3.png`, `thumbnails-preview.png`, `upload.md`, `captions-v6.en.srt`
- `D:\my-works\video-lab\explainer-episodes\_channel\` : `profile-800.png`, `watermark-150.png`, `banner-2560x1440.png`, `channel-art-preview.png`
- `D:\my-works\video-lab\explainer-studio\.cache\brand-check.png`

## 3. Timestamps in v6
Intro card 0:18.1–0:24.1 (sting reveal 0:18–0:20, title by ~0:20); outro S15 from 5:54.6 (shifted +0.33 s vs v5).

## 4. QA / commits
VO −13.9 LUFS; final −14.1 LUFS / −1.8 dBTP; BGM-only −29.4…−29.9; BGM under VO −43.3; no-VO momentary max −22.5 @ 76.4 s (not the intro; intro −22.7); margins 28.4–36.0 dB. 6:14.9, 11246 f. Chapters: 0:24 problem, 0:50, 1:18, 2:58, 3:34, 4:14, 4:41 (updated in upload.md). Outro card stays x<1200 (end-screen zone) and above y 880.
Not re-checked by eye: full camera/story checks beyond the build's own (they passed at build). Commits: `825d070` (docs prep), `fbe40a2` (branding). Step 0: TASK-015 engine changes were already committed (`a7cb9ec`).

## 5. Needs vector later
Source is a ~825 px raster; nothing upscaled >1.25×. Larger uses (4K, print, banner at >380 px mark) need an SVG. On light backgrounds the glow turns translucent (fine on our dark ones). Brand violet #563bfe is deeper/more saturated than ch.03 violet #8f7cf2; distinguishable, hues untouched.

## 6. Cleanup
Deleted: ep01-load-balancer-v4.mp4 (~152 MB), its manifest and captions-v4, stale `.cache` previews/logs. Kept v5.
Note: render cache hashes the whole kit, so any kit change re-renders all scenes + audio (~38 min); "re-render only S02/S15" was not possible.

## 7. Carried over (not attempted)
REPORT-015 leftovers: S09 ✗ delay/tag brushes, S08 tag brushes LB, S11 empty stage, S12 DNS end state, S03 DOWN marks/tint.

## Questions
1. Intro B or A? 2. Is YouTube's watermark enough, or enable the bug? 3. Want an SVG logo before EP02?
