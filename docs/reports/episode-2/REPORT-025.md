# REPORT-025 — EP02: last fixes, PDF guide line in the outro, guide build tool, GitHub Pages guides site, upload package
Task: docs/tasks/episode-2/TASK-025.md · Date: 2026-12-16 · Status: done (awaiting your review; `storyboard/APPROVED` not written, nothing pushed anywhere)

## Summary
- EP02 fixes done (S09, S13, S03, S10, S11), `look: crisp` is now the default for new episodes. `tsc` 0 errors, kit tests 174 → **175** (+1 Outro test).
- New command `python tools/studio.py guide <episode>` builds the PDF/HTML from `companion\*-guide.md`; the EP02 guide was rebuilt with it (9 pages, only our fonts).
- New static site folder `D:\my-works\video-lab\uncodedev-guides\` (own `git init`, 2 local commits, no remote) + `python tools/studio.py publish-guide <episode>`.
- Upload package `renders\final\youtube\upload.md` (3 titles, description with the PDF link, pinned comment, checklist) + text-overlay thumbnails on your neon ring picture.

## 1. Fixes (done / open)
Done:
1. **S09:** bars now run 28/38/34 → weighted 26/27/47 with a teal **"2× points"** tag on Server 3's bar (`bar_tag`, new HashZones prop) and are gone from "That is a bit like weighted round robin" on; the crash and the end of the scene show no totals. `expect: arc_share` still passes (build ran the story checks).
2. **S13:** new sentence before the ask: *"Want to go deeper? Grab the free PDF guide, linked in the description."* Voice regenerated (same settings), intake OK, aligned 54/54 words, **179 wpm** (was 189; the sentence adds time). The pill **"Free PDF guide ↓"** (new `doc` icon, new `until` option) lands on **"Want to go deeper"** and leaves on "give it a like". **Deviation:** I did not land it on "PDF guide" as the task suggested: that left the card empty for 5.0–5.6 s (lint limit 4.5 s); on "Want to go deeper" the gap is 3.5 s. It sits in its own slot centred left of x = 1200 (end-screen area stays free), the Like/Share/Subscribe row is unchanged. Outro now accepts 3–4 pills.
3. **S03:** the edge to the server that left now fades with its card (to 35 %, same as the card); the "moved 3 / 4" counter moved above the badge pills and is drawn on top of them (no overlap, checked at 0:26 and 0:33 of the clip).
4. **S11:** crisp cards are 620 px high (was 560), the last answer line of A2/A3 now has ≈ 90 px to the card bottom (was touching, "keys" was clipped). Classic look unchanged.
5. **S10:** the "Complexity / hash ring" cell appears 24 frames after "Mod N is simple" (it was blank for ≈ 3 s while the row was in focus). The "sorted" and "data" underlines still land on their own words later.

Open (not fixed, your call): S10 "only one arc" vs many small arcs with vnodes (wording, not a bug); ch.05 glow reads olive to the reviewer; S04 / S09 labels touching the hatching and the dull ch.03 pie; S04 ring a bit empty; remaining 3.0–4.5 s empty-stage warnings are listed in the build output (S01, S03, S04–S07, S10, S11 — no new ones). The S10 narration-vs-table timing of "There are costs" (the cell now shows before it is said) is a deliberate trade-off.

## 2. Guide tool
- Command: `python tools/studio.py guide ep02-consistent-hashing` → `ep02-consistent-hashing\consistent-hashing-guide.pdf` + `.html` (self-contained, fonts base64-embedded) + `.fragment.html` (body for the site). Code: `tools/guide/build.mjs` (+ `package.json`: `marked`, `@fontsource/source-sans-3`, `@fontsource/jetbrains-mono`, `@fontsource/noto-sans-symbols-2`, `yaml`; run `npm install` once in `tools/guide/`). No pandoc on this machine, so the Node library `marked` is used. PDF = Remotion's own `chrome-headless-shell --print-to-pdf` (A4, page numbers via `@page`).
- **Fonts** (`pdffonts` is not installed; I listed them with PyMuPDF `page.get_fonts()`): `SourceSans3-Regular`, `-Bold`, `-Italic`, `JetBrainsMono-Regular`, `-Bold`, `NotoSansSymbols2-Regular` (only the ★ in two figures). **No system fonts** (the Claude-chat PDF had LiberationSans, Arial, DejaVu, Courier). Source Sans 3 shows as "…ExtraLight…" in the PDF: that is the internal name of Fontsource's variable-font files, the weights used are Regular / Bold / Italic.
- **Pages: 9** (Claude-chat PDF: 10). Tables, code and figures are kept together (no row or figure split across pages); one heading + one line can still end a page (page 3).
- **Differences to the Claude-chat PDF:** body 10.6 pt Source Sans 3 (same family, now embedded), code in JetBrains Mono, violet quote boxes and violet list markers, teal heading rules (same idea, brand colours), inline SVG figures use the guide font (no letter-spacing gaps), the `→` in the hash table and code block is drawn as a small SVG arrow (neither Source Sans 3 nor JetBrains Mono's Latin subsets has the glyph), the `↻` after "walk clockwise" in figure 1 is dropped. Figures are not clipped; text is identical.
- The old Claude-chat PDF stays in `companion\` (not touched); a copy of the version before rebuilding was kept only in the scratchpad.

## 3. Guides site (prepared, not pushed)
```
D:\my-works\video-lab\uncodedev-guides\      (git init, branch main, 2 local commits, no remote)
├── index.html · README.md · guides.json · .nojekyll
├── ep02\index.html · ep02\consistent-hashing-guide.pdf
└── assets\ site.css · fonts.css · mark.png · fonts\*.woff2 (10 files, same fonts as the PDF)
```
- Plain static, relative links only (works on `https://uncodedev.github.io/` and `https://<user>.github.io/uncodedev-guides/`), no JS, no trackers, no cookies. Dark crisp page, the guide on a light reading sheet; tables scroll sideways on phones.
- `python tools/studio.py publish-guide <episode>` builds the guide, copies the PDF, regenerates `index.html` + `epNN/index.html` from `guides.json` (env `GUIDES_SITE_DIR` overrides the folder). Card summary = `guide_summary` in `episode.yaml` (added to the EP02 file and the template).
- Screenshots: `renders\review-task025\site\` `index-desktop.png`, `index-phone.png`, `ep02-desktop.png`, `ep02-phone.png`.
- **Your GitHub steps** (also in the site's `README.md`): 1. Create a free GitHub **organization `uncodedev`** (site = `https://uncodedev.github.io/`) or use your personal account (site = `https://<username>.github.io/uncodedev-guides/`). 2. Create a **public** repo: `uncodedev.github.io` for the organization route, `uncodedev-guides` for a personal account; no README / .gitignore. 3. In `D:\my-works\video-lab\uncodedev-guides`: `git remote add origin <url>`, `git branch -M main`, `git push -u origin main`. 4. Repo → Settings → Pages → Deploy from a branch → `main` / root → Save (live in about a minute). 5. Tell me the URL; descriptions use `<site>/ep02/`.

## 4. Upload package
`D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\final\youtube\upload.md` (draft until the final export; chapter times are from the draft build). Titles (≤ 70 characters):
1. Consistent Hashing Explained Simply | System Design Interview (61) — recommended
2. Consistent Hashing: Hash Ring and Virtual Nodes Explained (57)
3. What Is Consistent Hashing? System Design Interview Basics (58)

The description's line 2 is **"Free PDF guide: https://uncodedev.github.io/ep02/"** (placeholder, the organization route; replace if your URL differs). It also has the pinned comment, 10 tags, English (United States) for video and captions, not made for kids, Education, end screen, playlist "System Design · Interview Prep", schedule Sunday 10:00 AM ET (8:30 PM Sri Lanka in US winter time, 7:30 PM in summer time), CC0 music/SFX credits as EP01.
**Thumbnails:** `thumbnails.json` entries may now carry `background: <path>` (text-overlay mode: our tool adds the mark, a left scrim and the text on your picture; no diagram). Test run with your `Neon_Consistent_Hashing_Ring.png`: `thumbnail-1.png` (CONSISTENT HASHING) and `thumbnail-2.png` (ADD A SERVER WITHOUT CHAOS), `thumbnails-preview.png`, in the same `youtube\` folder (851 / 872 KB, under the 2 MB limit).

## 5. Render check
Built with `--draft` (the draft flag only affects the build; the clips are **full size 1920×1080**). Chunks S03, S09 and S13 were rendered first, S10 and S11 after their fixes. Clip: 3:25.8, −14.1 LUFS, −1.7 dBFS.

## Decisions made (and why)
- S13 pill on "Want to go deeper" instead of "PDF guide" (empty-stage lint, see 1.2).
- Arrows drawn as SVG instead of finding a font that has them: the Fontsource Latin subsets do not include `→`, and a system fallback would break "no system fonts".
- Rendered S10 as well (the task named four scenes) because its Complexity cell was one of the fixes.
- A stray `studio.py` call while the render was running printed a harmless `PermissionError` from the temp cleanup; the render was not affected.

## Problems / risks found
- A full-size scene render still re-runs the audio master (≈ 25 min for the whole episode: several passes over 12 735 frames); every S13 voice change shifts all later offsets, so this repeats for the final render.
- I killed my own first review render once (S11 fix came after it started) and restarted it; no other process was touched.
- The guide PDF is not byte-stable (Chrome writes a creation date), so `git` shows the PDF as modified after each `publish-guide`.

## Questions for the creative director
1. Is the pill on "Want to go deeper" OK, or do you want it on "PDF guide" anyway (accepting a 5 s empty card)?
2. Site address: GitHub organization `uncodedev` (→ `https://uncodedev.github.io/`) or a personal account?
3. Use thumbnail 1 (CONSISTENT HASHING), or other words?

## Effort log
Fixes + S13 voice ≈ 1 h (reusable: `bar_tag`, timed Outro pill, thumbnail background mode). Guide tool + site ≈ 1.5 h, all reusable for every future episode. Upload package ≈ 20 min (EP01 template reused). Waiting for renders ≈ 45 min.

## For you to verify
1. Review clips (one file, 1920×1080, with sound): `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\review-task025\review-S03-S09-S10-S11-S13.mp4` — S03 0:00–0:41 (look at 0:26–0:41: dashed edge to Server 3 faded with its card, "moved 3 / 4" above the pills), S09 0:41–1:17 (the "twice the points" beat ≈ 1:07: bars 26/27/47 + "2× points"; at the end no bars), S10 1:17–1:59 (the first row shows both cells early, no blank cell), S11 1:59–3:01 (all three answer cards after they flip, ≈ 2:50–3:00: last line well inside the card), S13 3:01–3:26 (pill "Free PDF guide ↓" at ≈ 3:06, gone before "like"; nothing at x ≥ 1200).
2. Listen to the S13 voice sentence, and for the pause setting your two earlier words: 2:40 "In this toy ring" and 5:25 "More points means more weight" (full draft v2: `...\renders\ep02-consistent-hashing-draft-v2.mp4`, unchanged by this task).
3. The rebuilt PDF: `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\consistent-hashing-guide.pdf` (compare with `...\companion\consistent-hashing-guide.pdf`). Good = same text, readable figures, no letter gaps.
4. Site screenshots: `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\review-task025\site\` (4 PNGs) or open `D:\my-works\video-lab\uncodedev-guides\index.html` in a browser.
5. Upload package: `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\final\youtube\upload.md`, thumbnails in the same folder.

## Cleanup
Deleted (listed with sizes first, as the task asked): `renders\scenes-draft` 5.8 MB, `renders\audio-draft` 75 MB, `renders\qa-draft` 8.7 MB, `renders\dev\old-asr-task024\` 20 KB (all in `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\`). A new draft render recreates the draft folders.
Kept: `renders\scenes\` (full-size chunks for the final render), `renders\dev\small-640-s10.png`, `renders\qa-look\`.
Project files to re-upload to the Claude Project: `ENGINE-CAPABILITIES.md` (guide tool, `bar_tag`, Outro `doc` pill, thumbnail background, crisp default), and tell the Project that guides are written in chat as `companion\<slug>-guide.md` + SVG images (see `docs/HANDOVER.md` § 7).

## Proposed next step
You review the clips above, write `storyboard/APPROVED`, create the GitHub repo/Pages and confirm the site URL. Then **TASK-026** = final (non-draft) build, full render, export (`studio export`), update `upload.md` with the real chapters and file name.
