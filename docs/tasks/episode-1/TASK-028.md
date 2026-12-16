# TASK-028 — Guides: branded PDFs, new titles, publish EP01 guide + update EP02 on the guides site

Status: todo · Depends on: nothing (if TASK-027 is still running, finish it first: both touch the EP01 folder) · Report: `docs/reports/episode-1/REPORT-028.md`
Numbering: this guide task lives in `episode-1/` with TASK-027. **EP03 now starts at TASK-029** in `episode-3/`.

Read first: `CLAUDE.md`, `docs/README.md`, `docs/reports/episode-2/REPORT-025.md` (how `studio guide` / `publish-guide` were built),
`tools/guide/build.mjs`, `tools/guide/publish.mjs`.

## Goal

Both companion guides were rewritten and rebuilt in Claude chat and **approved by the user (2026-12-16)**. They are already on disk:

| Episode | Approved PDF (do not overwrite) | Markdown (source) |
|---|---|---|
| EP01 | `explainer-episodes\ep01-load-balancer\load-balancer-guide.pdf` (9 pages) | `ep01-load-balancer\companion\load-balancer-guide.md` + `images\*.svg` |
| EP02 | `explainer-episodes\ep02-consistent-hashing\consistent-hashing-guide.pdf` (9 pages) | `ep02-consistent-hashing\companion\consistent-hashing-guide.md` + `images\*.svg` |

User decisions (2026-12-16):
1. **No code section** in any guide, now or later (already removed from both .md files).
2. **Branding on every PDF page**: header = channel mark badge + "UncodeDev | <guide title>" + "@uncodedev" with a teal rule; footer = "The systems behind the code · N / total". **No site address in the footer** (user removed it).
3. **New titles** (these are also the YouTube titles):
   - EP01: **What Happens When 1 Million Users Hit Your Server?** (subtitle in the guide: "A beginner's guide to load balancers")
   - EP02: **The Hashing Trick That Lets Big Systems Scale** (subtitle: "A beginner's guide to consistent hashing")
4. Publish the EP01 guide to the site at `/ep01/`; update `/ep02/` to the new PDF and title. The user pushes; you only commit locally.

## Step 1 — `studio guide`: branded header/footer (so future builds match)

In `tools/guide/build.mjs`, replace the `--print-to-pdf` spawn with `puppeteer-core` (add it to `tools/guide/package.json`),
launched with the same Remotion `chrome-headless-shell` from `chromePath()`. Use:

```js
await page.pdf({ path: pdfOut, format: 'A4', printBackground: true, displayHeaderFooter: true,
  headerTemplate: header, footerTemplate: footer,
  margin: { top: '24mm', bottom: '20mm', left: '17mm', right: '17mm' } });
```

- The CSS `@page` rule keeps only `size: A4` (no margins; puppeteer owns them).
- `title` in the header = the guide's `# H1` text (HTML-escaped).
- Badge: `packages/kit/public/brand/mark-noring.png` drawn on a dark (`#0b0e16`) circle, 112 px PNG, inlined as a data URL, shown at 20×20 px.
- Header/footer templates (copy as is; the chat build used exactly this):

```js
const font = "font-family:'Source Sans 3','Liberation Sans',sans-serif;";
const header = `<div style="${font} width:100%; margin:0 17mm; padding-bottom:5px; border-bottom:1.5px solid #1fb89a; display:flex; align-items:center; font-size:9px; color:#4b5563; -webkit-print-color-adjust:exact;">
  <img src="${badge}" style="width:20px;height:20px;margin-right:7px;">
  <span style="font-weight:700;color:#14161c;font-size:10.5px;">Uncode<span style="color:#563bfe;">Dev</span></span>
  <span style="margin:0 7px;color:#9ca3af;">|</span><span>${title}</span>
  <span style="margin-left:auto;color:#563bfe;font-weight:600;">@uncodedev</span></div>`;
const footer = `<div style="${font} width:100%; margin:0 17mm; padding-top:5px; border-top:1px solid #e1e4ea; display:flex; font-size:8.5px; color:#6b7280;">
  <span style="margin-left:auto;">The systems behind the code · <b style="color:#14161c;"><span class="pageNumber"></span> / <span class="totalPages"></span></b></span></div>`;
```

Header/footer templates cannot load web fonts; if Source Sans 3 is not installed on Windows, Liberation Sans/Arial fallback is fine.

Test it by building both guides **to a temp folder** (not over the approved PDFs), render page 1 and 2 of each to PNG and check: badge
visible, title right, footer has no site address, 9 pages each (±1 is OK, say so). Put the PNGs in the report folder or describe them.

## Step 2 — `publish-guide --keep-pdf`

Add a `--keep-pdf` option to `publish-guide` (and `studio.py publish-guide`): build the HTML/fragment as usual, but **do not rebuild
the PDF**; copy the existing `<episode>/<slug>.pdf` to the site as is. Fail with a clear message if that PDF is missing.
Use `--keep-pdf` for both episodes in this task so the user-approved PDFs ship byte-identical (check with a hash in the report).

## Step 3 — guide titles for the site

Do **not** change `title:` in `episode.yaml` (the video build may use it). Add a new optional field and use it in `publish.mjs`
(fallback order: `guide_title` → `title`):

- `ep01-load-balancer\episode.yaml`:
  - `guide_title: "What Happens When 1 Million Users Hit Your Server?"`
  - `guide_summary: "Load balancers explained with one picture, a busy restaurant: round robin, least connections, health checks and more, with numbers you can check by hand."`
- `ep02-consistent-hashing\episode.yaml`:
  - `guide_title: "The Hashing Trick That Lets Big Systems Scale"` (keep the existing `guide_summary`)

## Step 4 — publish

```
python tools/studio.py publish-guide ep01-load-balancer --keep-pdf
python tools/studio.py publish-guide ep02-consistent-hashing --keep-pdf
```

Check in `D:\my-works\video-lab\uncodedev-guides`: `guides.json` has 2 entries (EP02 first), home page shows both cards with the new
titles, `ep01/index.html` + `ep01/load-balancer-guide.pdf` exist, the online pages have no code section, images show, relative links
work. Open both pages locally in a browser and look at them once.

Commit locally in `uncodedev-guides` (message: "Add EP01 guide, update EP02 guide (new titles, branded PDFs)"). **Do not push**;
write the exact push command for the user in the report. Commit the `explainer-studio` code changes too (no push).

## Step 5 — report

`docs/reports/episode-1/REPORT-028.md`: what changed, PDF hashes (approved vs site copy), page checks, local site check,
the push command, and the two links: https://uncodedev-org.github.io/ep01/ and https://uncodedev-org.github.io/ep02/.
Also update `docs/README.md` status (EP03 starts at TASK-029).
