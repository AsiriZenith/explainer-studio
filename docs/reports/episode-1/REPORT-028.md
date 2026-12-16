# REPORT-028 — Guides: branded PDFs, new titles, EP01 guide published, EP02 updated
Task: docs/tasks/episode-1/TASK-028.md · Date: 2026-12-16 · Status: done

## Summary
- `studio guide` now prints through `puppeteer-core` with the branded header/footer on every page (badge, "UncodeDev | <title>", @uncodedev, teal rule; footer "The systems behind the code · N / total", no site address).
- `publish-guide --keep-pdf` added; both guides were published with it, so the approved PDFs ship byte-identical (hashes below).
- New optional `guide_title` in `episode.yaml` (fallback `title`), used by the site; both set.
- Guides site: 2 guides (EP02 first), EP01 at `/ep01/`, EP02 updated. Committed locally, not pushed.

## 1. Branded header/footer (tools/guide/build.mjs)
`puppeteer-core` added to `tools/guide/package.json`; launched with Remotion's `chrome-headless-shell`. `@page` is now only `size: A4`; margins 24/20/17/17 mm come from `page.pdf`. The badge is `mark-noring.png` on a `#0b0e16` circle, drawn in the same Chrome, 112 px PNG data URL, shown at 20×20. Title = the `# H1`, HTML-escaped. Templates copied as given. `node tools/guide/build.mjs <ep> --out <dir>` builds into a folder (used for the test); `buildGuide` is now async with `{outDir, pdf}` options.
Test builds went to a temp folder (approved PDFs untouched). Page 1/2 PNGs: `D:\my-works\video-lab\explainer-episodes\_guide-test\` (`ep01-load-balancer-p1/p2.png`, `ep02-consistent-hashing-p1/p2.png`).
- Badge visible, correct title (EP01 "What Happens When 1 Million Users Hit Your Server?", EP02 "The Hashing Trick That Lets Big Systems Scale"), `@uncodedev` right, teal rule, footer without a site address.
- Pages: **EP02 9** (= approved 9), **EP01 8** (approved 9: ±1 allowed; the chat build breaks pages slightly differently). The shipped PDFs are the approved ones, so this only matters for future `studio guide` builds.
- Fonts: header/footer use Arial (Liberation/Arial fallback, as the task allows; web fonts do not load in header templates). Body fonts: Source Sans 3, JetBrains Mono, Noto Sans Symbols 2.

## 2. `--keep-pdf`
`publish.mjs [--keep-pdf]` and `studio.py publish-guide <ep> --keep-pdf`: builds html + fragment only, copies the existing `<episode>\<slug>.pdf`, fails with a clear message if it is missing.

## 3. Titles
`ep01-load-balancer\episode.yaml`: `guide_title` + `guide_summary` as specified. `ep02-consistent-hashing\episode.yaml`: `guide_title` (existing summary kept). `title:` unchanged.

## 4. Publish and checks
| PDF | Approved SHA-256 | Site copy SHA-256 |
|---|---|---|
| EP01 | e9d5109baeaee9b1197e27829aadf5696bcb00287e1f8a79d6d5b7235d615923 | identical |
| EP02 | 8b34ad933b04e90b660f5bb63cf4b6782714e6e326a0b64d81ef6c6f1f8927d8 | identical |

`guides.json`: 2 entries, EP02 first. Home page: both cards with the new titles (screenshot `_guide-test\site-home.png`). `ep01/index.html` + `ep01/load-balancer-guide.pdf` exist. Opened the three pages locally in headless Chrome: 0 broken images, 0 absolute links, SVG figures present (EP01 9, EP02 5), titles correct. EP01 page has no `<pre>`. EP02 has one `<pre>`: the "Alice → number" hashing illustration in the approved markdown, not a code section.
Note: `publish-guide` also regenerated `ep0N/<slug>.html` and `.fragment.html` in the episode folders (the .md is unchanged).

## 5. Commits and push
- `uncodedev-guides`: commit "Add EP01 guide, update EP02 guide (new titles, branded PDFs)" (local only).
- `explainer-studio`: code + docs commit "TASK-028: ..." (local only).
Push (you run it):
```
git -C D:\my-works\video-lab\uncodedev-guides push
```
(remote/branch as set up for the site repo `uncodedev-org/uncodedev-org.github.io`; if no upstream is set: `git -C D:\my-works\video-lab\uncodedev-guides push -u origin <branch>`.)
Links after the push: https://uncodedev-org.github.io/ep01/ · https://uncodedev-org.github.io/ep02/

## Decisions made (and why)
- Kept `--keep-pdf` for both episodes as the task says; the plain build is only for future guides.
- EP02's tiny text illustration stays (approved content).

## Problems / risks found
- `studio guide` on EP01 gives 8 pages instead of the chat build's 9; harmless today.
- Do not upload EP01 until the push is done and `/ep01/` opens (TASK-027's rule).

## Questions for the creative director
1. Should YouTube titles in `upload.md` (EP01, EP02) be switched to the new guide titles now? The task says they are the same titles; I did not edit `upload.md` (not in scope).

## Effort log
≈ 40 min; all reusable (header/footer, keep-pdf, guide_title).

## For you to verify
1. Page images: `D:\my-works\video-lab\explainer-episodes\_guide-test\` (`ep01-load-balancer-p1.png`, `ep02-consistent-hashing-p2.png`, `site-*.png`).
2. Site folder in a browser: `D:\my-works\video-lab\uncodedev-guides\index.html`, `ep01\index.html`, `ep02\index.html`.
3. PDFs: `D:\my-works\video-lab\uncodedev-guides\ep01\load-balancer-guide.pdf`, `...\ep02\consistent-hashing-guide.pdf`.

## Cleanup
Test builds in `_guide-test` removed (PDFs/html); PNG screenshots kept (small). Nothing else deleted.

## Next
You push the site, then upload EP01 (TASK-027 package). EP03 starts at TASK-029 (`episode-3/`).
