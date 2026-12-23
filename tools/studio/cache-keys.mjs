// Render-cache keys (TASK-017): a scene re-renders only if something it actually uses changed.
//
// Scene key  = sha1 of the named PARTS below (kept in cache.json so `--explain-cache` can say which one changed):
//   spec     the resolved built scene (spec + alignment) without `start`, `vo`, `sfx` (video chunks are rendered --muted)
//   next     (mask-wipe only) the NEXT scene's frame-0 view: the outgoing chunk draws it inside the wipe
//   code     content hash of every kit module the scene can reach: TS import graph (relative imports, transitively) from the scene's
//            root components (ROOTS below, chosen from scene type / custom component / wipe / bug). A barrel (index.ts) pulls in everything it
//            re-exports: a false MISS is fine, a false HIT is a bug.
//   tokens   theme tokens it reads: tokens.ts is hashed per used symbol/property (COLORS.teal, BRAND, chapterHue …), not as a file,
//            so adding/changing an unrelated token does not re-render every scene
//   assets   files under packages/kit/public named by a staticFile('…') literal in those modules (fonts, brand PNGs)
//   glue     studio SceneRenderer/Root/kit.ts/config/package.json (they wire every scene), render settings, ENGINE_CACHE_VERSION
//
// Audio key  = sha1 of: the audio timeline (per scene: start, frames, vo, sfx; bgm; voSpans), the audio files it plays (VO wavs, the
//   SFX wavs used, the BGM bed), the audio modules (kit/src/audio/**), glue, loudness targets. A visual-only change does not touch it.
//
// Safety net: every symbol SceneRenderer imports from ./kit is resolved to its file; one that no root covers (and that is not
// audio-only) is added to EVERY scene's roots, with a warning, so a new import cannot silently become a false HIT.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { REPO } from '../lib/episodes-dir.mjs';

/** Bump to invalidate every cached chunk and the audio master (escape hatch: pipeline/ffmpeg changes the keys cannot see). */
export const ENGINE_CACHE_VERSION = 1;

const KIT = path.join(REPO, 'packages', 'kit');
const KIT_SRC = path.join(KIT, 'src');
const KIT_PUBLIC = path.join(KIT, 'public');
const STUDIO = path.join(REPO, 'packages', 'studio');
const TOKENS = path.join(KIT_SRC, 'theme', 'tokens.ts');

const sha = (s) => crypto.createHash('sha1').update(s).digest('hex');
const short = (s) => sha(s).slice(0, 12);
const rel = (p) => path.relative(REPO, p).replace(/\\/g, '/');
const read = (p) => fs.readFileSync(p, 'utf8');
const readNorm = (p) => read(p).replace(/\r\n/g, '\n'); // CRLF checkout must not change a key

const requireTs = createRequire(path.join(STUDIO, 'package.json'));
const ts = requireTs('typescript');

// ---------------------------------------------------------------- roots (files relative to packages/kit/src)
const COMMON = ['stage/SeriesStage.tsx', 'captions/SentenceCaptions.tsx', 'captions/cues.ts', 'theme/fonts.ts', 'fixtures/Polish.tsx', 'fixtures/Look.tsx'];
const GRAPH = ['network/index.ts', 'network/DnsSpread.tsx', 'network/TraceCallout.tsx', 'camera/GraphCamera.tsx', 'emphasis/MarkerKeyText.tsx', 'chapter/ChapterTitle.tsx',
  'chapter/GrowIn.tsx', 'pills/PillDeal.tsx', 'pills/CornerPills.tsx', 'stamp/TitleStamp.tsx'];
const WIPE = ['transitions/MaskWipe.tsx'];
const BUG = ['brand/bug.tsx'];
/** modules SceneRenderer imports that only make sound (the chunks are rendered muted) or only help the build: not video dependencies */
const AUDIO_ONLY = new Set(['audio/BgmBed.tsx', 'audio/bgmLoop.ts', 'audio/ducking.ts', 'audio/sfx.ts', 'audio/SfxLayer.tsx']);
/** non-visual: ok to be in no root */
const NON_VISUAL = new Set(['scenario/scenarios-json.ts', 'spec/build.ts', 'timing/beats.ts']);
const AUDIO_ROOTS = ['audio/BgmBed.tsx', 'audio/SfxLayer.tsx', 'audio/sfx.ts', 'audio/ducking.ts', 'audio/bgmLoop.ts'];

// ---------------------------------------------------------------- import graph
const EXTS = ['.ts', '.tsx', '/index.ts', '/index.tsx', '.json'];
const resolveRel = (from, spec) => {
  if (!spec.startsWith('.')) return null; // package imports: versions are in glue (package.json)
  const base = path.resolve(path.dirname(from), spec);
  if (fs.existsSync(base) && fs.statSync(base).isFile()) return base;
  for (const e of EXTS) if (fs.existsSync(base + e) && fs.statSync(base + e).isFile()) return base + e;
  return null;
};
const importsOf = (() => {
  const memo = new Map();
  return (file) => {
    if (memo.has(file)) return memo.get(file);
    const out = [];
    if (/\.tsx?$/.test(file)) {
      // runtime imports only: `import type` / `export type … from` vanish at compile time and cannot change pixels or sound
      const sf = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, false, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
      const specs = [];
      const visit = (n) => {
        if (ts.isImportDeclaration(n) && !n.importClause?.isTypeOnly && ts.isStringLiteral(n.moduleSpecifier)) specs.push(n.moduleSpecifier.text);
        else if (ts.isExportDeclaration(n) && !n.isTypeOnly && n.moduleSpecifier && ts.isStringLiteral(n.moduleSpecifier)) specs.push(n.moduleSpecifier.text);
        else if (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword && n.arguments[0] && ts.isStringLiteral(n.arguments[0])) specs.push(n.arguments[0].text);
        if (!ts.isImportDeclaration(n)) ts.forEachChild(n, visit);
      };
      visit(sf);
      for (const spec of specs) {
        const r = resolveRel(file, spec);
        if (r) out.push(r);
        else if (spec.startsWith('.')) out.push(`!unresolved:${file}:${spec}`);
      }
    }
    memo.set(file, out);
    return out;
  };
})();
const closure = (roots) => {
  const seen = new Set();
  const todo = roots.map((r) => path.join(KIT_SRC, r));
  while (todo.length) {
    const f = todo.pop();
    if (seen.has(f) || f.startsWith('!')) continue;
    if (!fs.existsSync(f)) throw new Error(`cache-keys: root ${rel(f)} does not exist (update ROOTS in tools/studio/cache-keys.mjs)`);
    seen.add(f);
    for (const i of importsOf(f)) todo.push(i);
  }
  return [...seen].sort();
};

// ---------------------------------------------------------------- theme tokens, per symbol / property
const tokenTable = (() => {
  let memo = null;
  return () => {
    if (memo) return memo;
    const text = readNorm(TOKENS);
    const sf = ts.createSourceFile(TOKENS, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
    const syms = new Map(); // name → { text, props: Map(prop → text) | null }
    for (const st of sf.statements) {
      if (ts.isVariableStatement(st)) {
        for (const d of st.declarationList.declarations) {
          if (!ts.isIdentifier(d.name)) continue;
          let init = d.initializer;
          while (init && (ts.isAsExpression(init) || ts.isSatisfiesExpression?.(init) || ts.isParenthesizedExpression(init))) init = init.expression;
          let props = null;
          if (init && ts.isObjectLiteralExpression(init)) {
            props = new Map();
            for (const p of init.properties) props.set(p.name ? p.name.getText(sf).replace(/^['"]|['"]$/g, '') : p.getText(sf), p.getText(sf));
          }
          syms.set(d.name.text, { text: st.getText(sf), props });
        }
      } else if ((ts.isFunctionDeclaration(st) || ts.isTypeAliasDeclaration(st) || ts.isInterfaceDeclaration(st)) && st.name) {
        syms.set(st.name.text, { text: st.getText(sf), props: null });
      }
    }
    const names = [...syms.keys()];
    const mentions = (t) => names.filter((n) => new RegExp(`\\b${n}\\b`).test(t));
    memo = { syms, mentions };
    return memo;
  };
})();

/** which token symbols/props a module reads: Map(symbol → Set(prop) | 'all') */
const tokenUsage = (file, into) => {
  if (file === TOKENS) return;
  const text = read(file);
  if (!/theme\/tokens|\.\/tokens/.test(text)) return;
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const local = new Map(); // local name → exported token name
  for (const st of sf.statements) {
    if (!ts.isImportDeclaration(st) || !ts.isStringLiteral(st.moduleSpecifier)) continue;
    if (resolveRel(file, st.moduleSpecifier.text) !== TOKENS) continue;
    const nb = st.importClause?.namedBindings;
    if (!nb) { into.set('*', 'all'); continue; }
    if (ts.isNamespaceImport(nb)) { into.set('*', 'all'); continue; }
    for (const el of nb.elements) local.set(el.name.text, (el.propertyName ?? el.name).text);
  }
  if (!local.size) return;
  const mark = (sym, prop) => {
    const cur = into.get(sym);
    if (cur === 'all') return;
    if (prop === null) into.set(sym, 'all');
    else (cur ?? into.set(sym, new Set()).get(sym)).add(prop);
  };
  const visit = (n) => {
    if (ts.isImportSpecifier(n)) return;
    if (ts.isPropertyAccessExpression(n) && ts.isIdentifier(n.expression) && local.has(n.expression.text)) { mark(local.get(n.expression.text), n.name.text); return; }
    if (ts.isIdentifier(n) && local.has(n.text)) {
      const p = n.parent;
      if (!(ts.isPropertyAccessExpression(p) && p.name === n) && !(ts.isPropertyAssignment(p) && p.name === n)) mark(local.get(n.text), null);
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
};
const tokenParts = (files) => {
  const use = new Map();
  for (const f of files) tokenUsage(f, use);
  const { syms, mentions } = tokenTable();
  const parts = {}; // label → hash
  const all = use.get('*') === 'all';
  const want = new Map(all ? [...syms.keys()].map((k) => [k, 'all']) : [...use]);
  // a token whose source mentions another token pulls that one in whole
  for (let changed = true; changed;) {
    changed = false;
    for (const [name, what] of [...want]) {
      const s = syms.get(name);
      if (!s) continue;
      const srcText = what === 'all' || !s.props ? s.text : [...what].map((p) => s.props.get(p) ?? '').join('\n');
      for (const m of mentions(srcText)) if (m !== name && want.get(m) !== 'all') { want.set(m, 'all'); changed = true; }
    }
  }
  for (const [name, what] of [...want].sort((a, b) => a[0].localeCompare(b[0]))) {
    const s = syms.get(name);
    if (!s) continue;
    if (what === 'all' || !s.props) parts[name] = short(s.text);
    else for (const p of [...what].sort()) parts[`${name}.${p}`] = short(s.props.get(p) ?? `missing:${p}`);
  }
  return parts;
};

// ---------------------------------------------------------------- assets
const assetParts = (files) => {
  const out = {};
  const addFile = (t) => { if (fs.statSync(t).isFile() && !/\.(md|txt)$/i.test(t)) out[rel(t)] = short(fs.readFileSync(t).toString('latin1')); };
  for (const f of files) {
    for (const m of read(f).matchAll(/staticFile\(\s*[`'"]([^`'"$]+)/g)) {
      const p = path.join(KIT_PUBLIC, m[1]);
      if (m[1].endsWith('/') && fs.existsSync(p)) for (const n of fs.readdirSync(p)) addFile(path.join(p, n)); // `fonts/${…}` → the whole folder
      else if (fs.existsSync(p)) addFile(p);
    }
  }
  return out;
};

// ---------------------------------------------------------------- glue
/** files whose text changed without any effect on a picture: new hash → the hash that finished chunks were made with. Any later edit gets its own hash again. */
const SAME_PICTURE = { '33ba3f457157': '98f1359d83d5' }; // TASK-037: remotion.config.ts only finds the episode folder in another way
const glueParts = () => {
  const g = {};
  for (const f of [path.join(STUDIO, 'src', 'SceneRenderer.tsx'), path.join(STUDIO, 'src', 'Root.tsx'), path.join(STUDIO, 'src', 'kit.ts'), path.join(STUDIO, 'src', 'index.ts'),
    path.join(STUDIO, 'remotion.config.ts'), path.join(STUDIO, 'package.json'), path.join(STUDIO, 'package-lock.json')]) { const h = short(readNorm(f)); g[rel(f)] = SAME_PICTURE[h] ?? h; }
  g['ENGINE_CACHE_VERSION'] = String(ENGINE_CACHE_VERSION);
  return g;
};

// ---------------------------------------------------------------- roots for a scene + coverage safety net
const customFile = (name) => {
  const reg = path.join(KIT_SRC, 'custom', 'registry.ts');
  const sf = ts.createSourceFile(reg, read(reg), ts.ScriptTarget.Latest, true);
  for (const st of sf.statements) {
    if (ts.isImportDeclaration(st) && st.importClause?.namedBindings && ts.isNamedImports(st.importClause.namedBindings))
      for (const el of st.importClause.namedBindings.elements) if (el.name.text === name) return rel0(resolveRel(reg, st.moduleSpecifier.text));
  }
  return null;
};
const rel0 = (p) => path.relative(KIT_SRC, p).replace(/\\/g, '/');

/** files reached by SceneRenderer's ./kit imports that no root list covers (and that are not audio/non-visual) */
const uncovered = (() => {
  let memo = null;
  return () => {
    if (memo) return memo;
    const sr = path.join(STUDIO, 'src', 'SceneRenderer.tsx');
    const kitTs = path.join(STUDIO, 'src', 'kit.ts');
    const sym2file = new Map();
    const ksf = ts.createSourceFile(kitTs, read(kitTs), ts.ScriptTarget.Latest, true);
    const starFiles = [];
    for (const st of ksf.statements) {
      if (!ts.isExportDeclaration(st) || !st.moduleSpecifier) continue;
      const f = resolveRel(kitTs, st.moduleSpecifier.text);
      if (!f) continue;
      if (!st.exportClause) starFiles.push(f);
      else if (ts.isNamedExports(st.exportClause)) for (const e of st.exportClause.elements) sym2file.set(e.name.text, f);
    }
    const covered = new Set([...COMMON, ...GRAPH, ...WIPE, ...BUG, 'intro/GlowOrbIntro.tsx', 'intro/ChannelIntro.tsx', 'chapter/ChapterTitle.tsx', 'chapter/GrowIn.tsx', 'custom/registry.ts'].flatMap((r) => closure([r]).map((f) => rel0(f))));
    const sf = ts.createSourceFile(sr, read(sr), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const extra = new Set();
    for (const st of sf.statements) {
      if (!ts.isImportDeclaration(st) || !ts.isStringLiteral(st.moduleSpecifier) || st.moduleSpecifier.text !== './kit') continue;
      for (const el of st.importClause?.namedBindings?.elements ?? []) {
        const name = (el.propertyName ?? el.name).text;
        const f = sym2file.get(name);
        if (!f) { // `export * from` in kit.ts (network barrel): covered when that barrel is a root
          if (!starFiles.some((sfile) => covered.has(rel0(sfile)))) extra.add(`?${name}`);
          continue;
        }
        const r = rel0(f);
        if (!covered.has(r) && !AUDIO_ONLY.has(r) && !NON_VISUAL.has(r)) extra.add(r);
      }
    }
    memo = [...extra].filter((e) => !e.startsWith('?')).sort();
    memo.unresolved = [...extra].filter((e) => e.startsWith('?'));
    return memo;
  };
})();

const rootsFor = (scene, ctx) => {
  const r = new Set(COMMON);
  const add = (...x) => x.forEach((y) => r.add(y));
  if (scene.type === 'intro') add(scene.intro?.brand === 'clip' || scene.intro?.brand === 'logo' ? 'intro/ChannelIntro.tsx' : 'intro/GlowOrbIntro.tsx'); // TASK-032: clip intro
  else if (scene.type === 'chapter') add('chapter/ChapterTitle.tsx');
  else if (scene.type === 'custom') {
    add('chapter/ChapterTitle.tsx', 'chapter/GrowIn.tsx');
    const f = customFile(scene.custom?.component);
    if (f) add(f); else add('custom/registry.ts', ...fs.readdirSync(path.join(KIT_SRC, 'custom')).filter((n) => /\.tsx?$/.test(n)).map((n) => `custom/${n}`)); // unknown component → all
  } else if (scene.type === 'graph') add(...GRAPH);
  else add(...GRAPH, 'intro/GlowOrbIntro.tsx', 'intro/ChannelIntro.tsx', 'chapter/ChapterTitle.tsx'); // unknown scene type: everything
  if (scene.transitionOut?.type === 'mask-wipe') add(...WIPE);
  if (ctx.bug) add(...BUG);
  for (const e of uncovered()) add(e);
  return [...r];
};

// ---------------------------------------------------------------- public API
/** the next scene's frame-0 view (what a mask-wipe draws inside the outgoing chunk) */
const frameZero = (s) => {
  const g = s.graph;
  return {
    type: s.type, chapter: s.chapter, hue: s.hue, intro: s.intro, chapterCard: s.chapterCard, custom: s.custom,
    graph: g && {
      nodes: g.nodes, edges: g.edges, sim: g.sim, show: g.show, badges: g.badges, settleAt: g.settleAt,
      camera: g.camera.filter((k) => k.at < 30), keyText: g.keyText && g.keyText.start < 5 ? g.keyText : null,
      trace: g.trace && g.trace.start < 5 ? g.trace : null, sub: g.sub && g.sub.at < 5 ? g.sub : null,
    },
  };
};

const codeOf = (roots) => {
  const files = closure(roots);
  const code = {};
  for (const f of files) if (f !== TOKENS) code[rel(f)] = short(readNorm(f));
  return { files, code };
};

/** → { hash, parts: { spec, next, code:{file:hash}, tokens:{name:hash}, assets:{file:hash}, glue:{…}, settings } } */
export function sceneKey(data, scene, settingsKey) {
  const all = data.scenes;
  const i = all.indexOf(scene);
  const nextScene = scene.transitionOut?.type === 'mask-wipe' ? all[i + 1] : null;
  const bug = data.channel?.branding?.bug?.enabled ? data.channel.branding.bug : null;
  const roots = new Set(rootsFor(scene, { bug }));
  if (nextScene) for (const r of rootsFor(nextScene, { bug })) roots.add(r);
  const { files, code } = codeOf([...roots]);
  const { start, vo, sfx, ...video } = scene; void start; void vo; void sfx;
  const parts = {
    spec: short(JSON.stringify(video)),
    next: nextScene ? short(JSON.stringify(frameZero(nextScene))) : null,
    // TASK-016: the optional burned-in bug depends on the scene's absolute start and the other scenes' types; when it is off nothing changes
    bug: bug ? short(JSON.stringify([bug, scene.start, all.map((x) => [x.type, x.start, x.frames, x.chapter?.intro, x.chapter?.demoteAt, x.custom?.component])])) : null,
    code, tokens: tokenParts(files), assets: assetParts(files), glue: glueParts(), settings: short(settingsKey),
    // TASK-024: the episode look (episode.yaml `look`); present only for a non-classic look, so classic episodes keep their keys
    ...(data.look ? { look: data.look } : {}),
  };
  return { hash: sha(JSON.stringify(parts)), parts };
}

/** audio pass key. `voHashes`: sha of each scene's VO wav. */
export function audioKey(data, voHashes, sfxFiles, bgmFile, loudness) {
  const { files, code } = codeOf(AUDIO_ROOTS);
  const sfxDir = path.join(KIT_PUBLIC, 'audio', 'sfx');
  const used = [...new Set(sfxFiles)].sort();
  const assets = {};
  for (const n of used) { const p = path.join(sfxDir, n); if (fs.existsSync(p)) assets[`sfx/${n}`] = short(fs.readFileSync(p).toString('latin1')); }
  if (bgmFile && fs.existsSync(bgmFile)) assets[`bgm/${path.basename(bgmFile)}`] = short(fs.readFileSync(bgmFile).toString('latin1'));
  const timeline = {
    episode: { fps: data.episode.fps, totalFrames: data.totalFrames },
    bgm: data.bgm, voSpans: data.voSpans,
    scenes: data.scenes.map((s) => ({ id: s.id, start: s.start, frames: s.frames, vo: s.vo, sfx: s.sfx })),
  };
  const parts = {
    timeline: short(JSON.stringify(timeline)), vo: short(JSON.stringify(voHashes)), code, tokens: tokenParts(files), assets,
    glue: glueParts(), loudness: short(JSON.stringify(loudness)),
    stage: short(readNorm(path.join(REPO, 'tools', 'studio', 'stage.mjs'))), // BGM bed conversion
  };
  return { hash: sha(JSON.stringify(parts)), parts };
}

/** list what differs between a stored parts object and the current one → ['spec', 'code: network/NetworkGraph.tsx', …] */
export function diffParts(old, cur) {
  const out = [];
  const cmp = (a, b, label) => {
    if (a && b && typeof a === 'object' && typeof b === 'object') {
      for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (a[k] !== b[k]) out.push(`${label}: ${k}${a[k] === undefined ? ' (new dependency)' : b[k] === undefined ? ' (dropped)' : ''}`);
    } else if (a !== b) out.push(label);
  };
  for (const k of Object.keys(cur)) cmp(old?.[k], cur[k], k);
  return out;
}

export const coverageWarnings = () => [
  ...uncovered().map((f) => `SceneRenderer imports ${f}, which no cache root covers: counted as a dependency of every scene (add it to ROOTS in tools/studio/cache-keys.mjs)`),
  ...(uncovered().unresolved ?? []).map((n) => `could not resolve ${n.slice(1)} imported by SceneRenderer`),
];
