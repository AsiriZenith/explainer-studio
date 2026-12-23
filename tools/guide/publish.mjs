#!/usr/bin/env node
// publish-guide (TASK-025): build the episode's guide, copy it into the static guides site and regenerate the site pages.
//   node tools/guide/publish.mjs <episode id> [--keep-pdf]
// --keep-pdf (TASK-028): do not rebuild the PDF; copy the existing <episode>/<slug>.pdf as is (user-approved PDF ships byte-identical).
// Site folder: env GUIDES_SITE_DIR, else <episodes dir>/../uncodedev-guides. Plain static files, relative links only (works as
// https://uncodedev-org.github.io/ (live) and as https://<user>.github.io/uncodedev-guides/), no trackers, no cookies, no JS.
// The site keeps `guides.json` (one entry per episode); index.html and epNN/index.html are generated from it + the guide fragment.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { episodeDir, episodesRoot, REPO } from '../lib/episodes-dir.mjs';
import { buildGuide, fontFaces, fontFileList } from './build.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(here, 'package.json'));
const YAML = require('yaml');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const siteDir = () => path.resolve(process.env.GUIDES_SITE_DIR || path.join(episodesRoot(), '..', 'uncodedev-guides'));

const PAGE = ({ title, desc, root, body, cls }) => `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#070b10">
<link rel="icon" href="${root}assets/mark.png" type="image/png">
<link rel="stylesheet" href="${root}assets/fonts.css">
<link rel="stylesheet" href="${root}assets/site.css">
</head>
<body class="${cls}">
<header class="top"><a class="brand" href="${root}"><img src="${root}assets/mark.png" alt="" width="44" height="44"><span><b>Uncode</b><i>Dev</i></span></a><span class="tag">Free study guides</span></header>
${body}
<footer class="foot"><p>UncodeDev · The systems behind the code. · <a href="https://www.youtube.com/@uncodedev">YouTube @uncodedev</a></p><p class="small">No trackers, no cookies. Guides are free to read, download and share.</p></footer>
</body>
</html>
`;

function indexPage(guides) {
  const cards = guides.map((g) => `<article class="card">
  <p class="eyebrow">Episode ${esc(g.no)} · ${esc(g.series)}</p>
  <h2>${esc(g.title)}</h2>
  <p>${esc(g.summary)}</p>
  <p class="actions"><a class="btn" href="${esc(g.dir)}/">Read online</a><a class="btn ghost" href="${esc(g.dir)}/${esc(g.pdf)}" download>Download PDF</a></p>
</article>`).join('\n');
  return PAGE({
    title: 'UncodeDev · Free study guides', desc: 'Free beginner-friendly study guides that go with the UncodeDev system design videos.', root: '', cls: 'home',
    body: `<main><section class="hero"><h1>Free study guides</h1><p>One guide for every video: plain words, one everyday picture, small numbers you can check by hand. Read it here or download the PDF.</p></section>
<section class="grid">
${cards}
</section></main>`,
  });
}

function guidePage(g, fragment) {
  return PAGE({
    title: `${g.title} · UncodeDev guide`, desc: g.summary, root: '../', cls: 'guide',
    body: `<main><p class="crumb"><a href="../">‹ All guides</a></p>
<div class="bar"><p class="eyebrow">Episode ${esc(g.no)} · ${esc(g.series)}</p><a class="btn" href="${esc(g.pdf)}" download>Download PDF</a></div>
<article class="paper">
${fragment}
</article>
<p class="end"><a class="btn" href="${esc(g.pdf)}" download>Download the PDF</a> <a class="btn ghost" href="../">More guides</a></p></main>`,
  });
}

export async function publishGuide(episode, { keepPdf = false } = {}) {
  // TASK-A01: the site has one page per system design episode (epNN); a course lesson would land on /ep00/
  if (!/^ep\d+/.test(path.basename(episodeDir(episode)))) throw new Error(`publish-guide: ${path.basename(episodeDir(episode))} is not an epNN episode; the guides site has no place for course lessons yet`);
  const built = await buildGuide(episode, { pdf: !keepPdf });
  if (keepPdf && !fs.existsSync(built.pdfOut)) throw new Error(`--keep-pdf: the approved PDF is missing: ${built.pdfOut} (build it with \`studio guide\` or drop --keep-pdf)`);
  const ed = episodeDir(episode);
  const ep = YAML.parse(fs.readFileSync(path.join(ed, 'episode.yaml'), 'utf8'));
  const no = (ep.id.match(/^ep(\d+)/) ?? [, '00'])[1].padStart(2, '0');
  const site = siteDir();
  if (!fs.existsSync(site)) throw new Error(`Guides site folder not found: ${site} (create it first or set GUIDES_SITE_DIR)`);
  const dir = `ep${no}`;
  const guide = { ep: ep.id, no, dir, title: ep.guide_title ?? ep.title ?? built.title, series: ep.series ?? '', summary: ep.guide_summary ?? `A beginner guide to ${ep.title}.`, pdf: path.basename(built.pdfOut) };

  // manifest (episode order: EP01 first)
  const mf = path.join(site, 'guides.json');
  const list = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf, 'utf8')) : [];
  const guides = [...list.filter((x) => x.ep !== guide.ep), guide].sort((a, b) => Number(a.no) - Number(b.no));
  fs.writeFileSync(mf, JSON.stringify(guides, null, 2) + '\n');

  // assets: fonts (same ones as the PDF), css, logo
  const assets = path.join(site, 'assets');
  fs.mkdirSync(path.join(assets, 'fonts'), { recursive: true });
  for (const f of fontFileList()) fs.copyFileSync(f, path.join(assets, 'fonts', path.basename(f)));
  fs.writeFileSync(path.join(assets, 'fonts.css'), fontFaces({ base64: false, prefix: 'fonts/' }) + '\n');
  fs.copyFileSync(path.join(here, 'site', 'site.css'), path.join(assets, 'site.css'));
  for (const f of ['mark.png']) {
    const src = path.join(here, 'site', f);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(assets, f));
  }

  // the guide
  fs.mkdirSync(path.join(site, dir), { recursive: true });
  fs.copyFileSync(built.pdfOut, path.join(site, dir, guide.pdf));
  fs.writeFileSync(path.join(site, dir, 'index.html'), guidePage(guide, fs.readFileSync(built.fragment, 'utf8')));
  fs.writeFileSync(path.join(site, 'index.html'), indexPage(guides));
  fs.writeFileSync(path.join(site, '.nojekyll'), '');
  console.log(`published: ${path.join(site, dir)} (${guides.length} guide(s) on the site)\nlink for the description: https://uncodedev-org.github.io/${dir}/`);
  return { site, dir, guide };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ep = process.argv[2];
  if (!ep) { console.error('Usage: node tools/guide/publish.mjs <episode id> [--keep-pdf]'); process.exit(2); }
  try { await publishGuide(ep, { keepPdf: process.argv.includes('--keep-pdf') }); } catch (e) { console.error(String(e.message ?? e)); process.exit(1); }
}
