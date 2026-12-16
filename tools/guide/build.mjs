#!/usr/bin/env node
// Companion guide build (TASK-025): <episode>/companion/*-guide.md (+ images/) -> <episode>/<slug>-guide.html + .pdf (+ .fragment.html for the website).
//   node tools/guide/build.mjs <episode id | path>
// Markdown -> HTML with `marked` (no pandoc needed). Fonts: Source Sans 3 (body) + JetBrains Mono (code) from @fontsource, embedded as base64
// @font-face (the HTML is self-contained; never a system font). Inline SVG images get the page font. PDF: the headless Chrome Remotion already
// downloaded (packages/studio/node_modules/.remotion/chrome-headless-shell), driven by puppeteer-core (TASK-028): A4, branded header + footer on every page.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { episodeDir, REPO } from '../lib/episodes-dir.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(here, 'package.json'));
const { marked } = require('marked');
const puppeteer = require('puppeteer-core');

// ── brand (packages/kit/src/theme/tokens.ts: teal, BRAND.violet) ───────────────────────────────────────────
export const GUIDE_CSS = (fonts, { page } = { page: true }) => `
${fonts}
:root { --teal: #0fa88c; --teal-soft: #e6f6f2; --violet: #563bfe; --violet-soft: #efecff; --ink: #14161c; --ink2: #4a5060; --rule: #d8dde6; }
* { box-sizing: border-box; }
${page ? '@page { size: A4; }' : ''}
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font-family: "Source Sans 3", "Guide Symbols", sans-serif; font-size: 10.6pt; line-height: 1.52; color: var(--ink); font-kerning: normal; font-variant-ligatures: common-ligatures; letter-spacing: 0; word-spacing: 0; }
h1 { font-size: 27pt; line-height: 1.12; font-weight: 700; margin: 0 0 4pt; letter-spacing: -0.01em; }
h1 + p { color: var(--violet); font-size: 11pt; margin: 0 0 14pt; }
h2 { font-size: 15.5pt; line-height: 1.22; font-weight: 700; margin: 22pt 0 9pt; padding-bottom: 5pt; border-bottom: 2.2pt solid var(--teal); break-after: avoid; }
h3 { font-size: 12pt; margin: 14pt 0 5pt; break-after: avoid; }
p { margin: 0 0 8pt; orphans: 3; widows: 3; }
strong { font-weight: 700; }
a { color: var(--violet); text-decoration: none; }
hr { border: 0; border-top: 1pt solid var(--rule); margin: 16pt 0; }
ul, ol { margin: 0 0 9pt; padding-left: 19pt; }
li { margin: 0 0 3pt; }
li::marker { color: var(--violet); font-weight: 700; }
blockquote { margin: 10pt 0; padding: 8pt 13pt; border-left: 3.5pt solid var(--violet); background: var(--violet-soft); border-radius: 0 6pt 6pt 0; break-inside: avoid; }
blockquote p:last-child { margin-bottom: 0; }
code { font-family: "JetBrains Mono", "Guide Symbols", monospace; font-size: 0.86em; background: #f0f2f6; padding: 0.5pt 3.2pt; border-radius: 3pt; letter-spacing: 0; }
pre { font-family: "JetBrains Mono", "Guide Symbols", monospace; font-size: 8pt; line-height: 1.5; background: #f4f5f9; border: 1pt solid var(--rule); border-left: 3.5pt solid var(--teal); border-radius: 6pt; padding: 9pt 12pt; margin: 8pt 0 10pt; white-space: pre-wrap; overflow-wrap: anywhere; break-inside: avoid; }
pre code { background: none; padding: 0; font-size: inherit; }
table { border-collapse: collapse; width: 100%; margin: 8pt 0 12pt; font-size: 9.8pt; break-inside: avoid; }
th { text-align: left; background: var(--teal-soft); border-bottom: 1.6pt solid var(--teal); font-weight: 700; }
th, td { padding: 5.5pt 9pt; border: 0.7pt solid var(--rule); vertical-align: top; }
tr { break-inside: avoid; }
p:has(+ p > figure.img), p:has(+ figure.img) { break-after: avoid; }
p:has(> figure.img) { margin: 0; break-inside: avoid; }
figure.img { margin: 10pt 0 12pt; text-align: center; break-inside: avoid; }
figure.img svg, figure.img img { max-width: 100%; max-height: 105mm; width: auto; height: auto; }
em { font-style: italic; }
.arr { width: 0.95em; height: 0.95em; vertical-align: -0.13em; }
pre .arr { width: 1ch; height: 1em; vertical-align: -0.15em; }
`;

const FONT_FILES = [
  ['Source Sans 3', 400, 'normal', '@fontsource/source-sans-3/files/source-sans-3-latin-400-normal.woff2'],
  ['Source Sans 3', 400, 'italic', '@fontsource/source-sans-3/files/source-sans-3-latin-400-italic.woff2'],
  ['Source Sans 3', 600, 'normal', '@fontsource/source-sans-3/files/source-sans-3-latin-600-normal.woff2'],
  ['Source Sans 3', 700, 'normal', '@fontsource/source-sans-3/files/source-sans-3-latin-700-normal.woff2'],
  ['Source Sans 3', 700, 'italic', '@fontsource/source-sans-3/files/source-sans-3-latin-700-italic.woff2'],
  ['JetBrains Mono', 400, 'normal', '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2'],
  ['JetBrains Mono', 700, 'normal', '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2'],
  // arrows, maths and star symbols the Source Sans latin subset lacks (→ ↻ ★ ≈ ÷): Noto Sans Symbols 2, only for these ranges
  ['Guide Symbols', '400 700', 'normal', '@fontsource/noto-sans-symbols-2/files/noto-sans-symbols-2-math-400-normal.woff2', 'U+2190-21FF,U+2200-22FF,U+27C0-27FF'],
  ['Guide Symbols', '400 700', 'normal', '@fontsource/noto-sans-symbols-2/files/noto-sans-symbols-2-symbols-400-normal.woff2', 'U+2300-27BF'],
  // Latin Extended (accents, rare punctuation)
  ['Source Sans 3', 400, 'normal', '@fontsource/source-sans-3/files/source-sans-3-latin-ext-400-normal.woff2', 'U+0100-02BA,U+1E00-1EFF,U+2020,U+20A0-20AB,U+20AD-20CF,U+2113,U+2C60-2C7F,U+A720-A7FF'],
];

/** @font-face block with the fonts embedded (`base64`) or linked as `<prefix><file>` (website: copied by publish-guide) */
export function fontFaces({ base64 = true, prefix = '' } = {}) {
  const out = [];
  for (const [family, weight, style, mod, range] of FONT_FILES) {
    let file;
    try { file = require.resolve(mod); } catch { continue; } // a subset the package does not ship: skipped
    const src = base64 ? `data:font/woff2;base64,${fs.readFileSync(file).toString('base64')}` : `${prefix}${path.basename(file)}`;
    out.push(`@font-face{font-family:"${family}";font-weight:${weight};font-style:${style};font-display:block;src:url(${src}) format("woff2");${range ? `unicode-range:${range};` : ''}}`);
  }
  return out.join('\n');
}
export const fontFileList = () => FONT_FILES.flatMap(([, , , mod]) => { try { return [require.resolve(mod)]; } catch { return []; } });

/** inline an svg so its text uses the page fonts; strips the xml bits that are only for standalone files */
function inlineSvg(svg) {
  return svg
    .replace(/<\?xml[^>]*\?>/g, '')
    .replace(/\sxmlns:c2pa="[^"]*"/g, '')
    .replace(/font-family="[^"]*"/g, `font-family="'Source Sans 3', 'Guide Symbols', sans-serif"`)
    .replace(/\swidth="\d+"\s+height="\d+"/, '')
    .trim();
}

/** markdown -> body html (figures for images; svg inlined) */
export function renderBody(md, imgDir) {
  const renderer = new marked.Renderer();
  renderer.image = ({ href, text }) => {
    const file = path.join(imgDir, href);
    if (!fs.existsSync(file)) throw new Error(`guide image not found: ${href} (looked in ${imgDir})`);
    const inner = /\.svg$/i.test(href) ? inlineSvg(fs.readFileSync(file, 'utf8')) : `<img src="data:image/${path.extname(href).slice(1).replace('jpg', 'jpeg')};base64,${fs.readFileSync(file).toString('base64')}" alt="${text}">`;
    return `<figure class="img" role="img" aria-label="${text.replace(/"/g, '&quot;')}">${inner}</figure>`;
  };
  // the fonts have no arrow glyph: draw → as a tiny inline svg (no system-font fallback); ↻ (only in a figure caption) is dropped
  const ARROW = '<svg class="arr" viewBox="0 0 24 24" role="img" aria-label="to"><path d="M3.5 12h16M13.5 5.5 20 12l-6.500 6.500" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  return marked.parse(md, { renderer, gfm: true, breaks: false }).replace(/→/g, ARROW).replace(/\s*↻/g, '');
}

const chromePath = () => {
  const root = path.join(REPO, 'packages', 'studio', 'node_modules', '.remotion', 'chrome-headless-shell');
  for (const plat of fs.existsSync(root) ? fs.readdirSync(root) : []) {
    const dir = path.join(root, plat);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const sub of fs.readdirSync(dir)) {
      for (const exe of ['chrome-headless-shell.exe', 'chrome-headless-shell']) {
        const p = path.join(dir, sub, exe);
        if (fs.existsSync(p)) return p;
      }
    }
  }
  throw new Error("Remotion's chrome-headless-shell not found; run `npx remotion browser ensure` in packages/studio");
};

const escHtml = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** channel mark on a dark circle, 112 px PNG as a data URL (drawn in the same headless Chrome) */
async function badgeDataUrl(browser) {
  const mark = fs.readFileSync(path.join(REPO, 'packages', 'kit', 'public', 'brand', 'mark-noring.png')).toString('base64');
  const page = await browser.newPage();
  await page.setViewport({ width: 112, height: 112, deviceScaleFactor: 1 });
  await page.setContent(`<body style="margin:0;background:transparent"><div style="width:112px;height:112px;border-radius:50%;background:#0b0e16;display:flex;align-items:center;justify-content:center"><img src="data:image/png;base64,${mark}" style="width:84px;height:84px"></div></body>`);
  const png = await page.screenshot({ omitBackground: true, type: 'png', clip: { x: 0, y: 0, width: 112, height: 112 } });
  await page.close();
  return `data:image/png;base64,${Buffer.from(png).toString('base64')}`;
}

/** @param {{outDir?: string, pdf?: boolean}} opts  outDir: write html/pdf there instead of the episode folder; pdf:false = html + fragment only (publish --keep-pdf) */
export async function buildGuide(episode, { outDir, pdf = true } = {}) {
  const dir = outDir ? path.resolve(outDir) : episodeDir(episode);
  const comp = path.join(episodeDir(episode), 'companion');
  const mds = fs.existsSync(comp) ? fs.readdirSync(comp).filter((f) => /-guide\.md$/.test(f)) : [];
  if (mds.length !== 1) throw new Error(`expected exactly one companion/*-guide.md in ${comp}, found ${mds.length}`);
  const slug = mds[0].replace(/\.md$/, '');
  const md = fs.readFileSync(path.join(comp, mds[0]), 'utf8');
  const title = (md.match(/^#\s+(.+)$/m) ?? [, slug])[1].trim();
  const body = renderBody(md, comp);
  const html = `<!doctype html>\n<html lang="en-US"><head><meta charset="utf-8"><title>${title}</title><style>${GUIDE_CSS(fontFaces({ base64: true }))}</style></head><body>${body}</body></html>\n`;
  fs.mkdirSync(dir, { recursive: true });
  const htmlOut = path.join(dir, `${slug}.html`);
  const pdfOut = path.join(dir, `${slug}.pdf`);
  fs.writeFileSync(htmlOut, html);
  fs.writeFileSync(path.join(dir, `${slug}.fragment.html`), body);
  if (pdf) {
    const tmpUserData = fs.mkdtempSync(path.join(process.env.TEMP ?? dir, 'guide-chrome-'));
    const browser = await puppeteer.launch({ executablePath: chromePath(), headless: 'shell', userDataDir: tmpUserData, args: ['--no-sandbox', '--disable-gpu'] });
    try {
      const badge = await badgeDataUrl(browser);
      const font = "font-family:'Source Sans 3','Liberation Sans',sans-serif;";
      const header = `<div style="${font} width:100%; margin:0 17mm; padding-bottom:5px; border-bottom:1.5px solid #1fb89a; display:flex; align-items:center; font-size:9px; color:#4b5563; -webkit-print-color-adjust:exact;">
  <img src="${badge}" style="width:20px;height:20px;margin-right:7px;">
  <span style="font-weight:700;color:#14161c;font-size:10.5px;">Uncode<span style="color:#563bfe;">Dev</span></span>
  <span style="margin:0 7px;color:#9ca3af;">|</span><span>${escHtml(title)}</span>
  <span style="margin-left:auto;color:#563bfe;font-weight:600;">@uncodedev</span></div>`;
      const footer = `<div style="${font} width:100%; margin:0 17mm; padding-top:5px; border-top:1px solid #e1e4ea; display:flex; font-size:8.5px; color:#6b7280;">
  <span style="margin-left:auto;">The systems behind the code · <b style="color:#14161c;"><span class="pageNumber"></span> / <span class="totalPages"></span></b></span></div>`;
      const page = await browser.newPage();
      await page.goto(`file:///${htmlOut.replace(/\\/g, '/')}`, { waitUntil: 'networkidle0' });
      await page.evaluate(() => document.fonts.ready);
      await page.pdf({ path: pdfOut, format: 'A4', printBackground: true, displayHeaderFooter: true, headerTemplate: header, footerTemplate: footer,
        margin: { top: '24mm', bottom: '20mm', left: '17mm', right: '17mm' } });
    } finally {
      await browser.close();
      fs.rmSync(tmpUserData, { recursive: true, force: true });
    }
    if (!fs.existsSync(pdfOut)) throw new Error(`PDF not written: ${pdfOut}`);
  }
  console.log(`${pdf ? `guide: ${pdfOut} (${(fs.statSync(pdfOut).size / 1024).toFixed(0)} KB)\n` : ''}guide: ${htmlOut}\nguide: ${path.join(dir, `${slug}.fragment.html`)} (body only, for the website)`);
  return { slug, title, pdfOut, htmlOut, fragment: path.join(dir, `${slug}.fragment.html`), dir };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [ep, ...rest] = process.argv.slice(2);
  if (!ep) { console.error('Usage: node tools/guide/build.mjs <episode id | path> [--out <dir>]'); process.exit(2); }
  const oi = rest.indexOf('--out');
  try { await buildGuide(ep, { outDir: oi >= 0 ? rest[oi + 1] : undefined }); } catch (e) { console.error(String(e.message ?? e)); process.exit(1); }
}
