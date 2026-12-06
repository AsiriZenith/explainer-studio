#!/usr/bin/env node
// Node half of `studio build` (tools/studio.py build collects the inputs and the gate; this runs the kit's TS build).
//   node tools/studio/build.mjs <input.json> <out dir>      → <out>/scenes.json, <out>/timeline.md ; exit 1 + errors on stdout JSON
//   node tools/studio/build.mjs --schema <out.json>          → writes the scene-spec JSON Schema
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { REPO } from '../lib/episodes-dir.mjs';
import { cleanRepoTmp, useRepoTmp } from '../lib/tmp.mjs';

const tmp = useRepoTmp();
const require = createRequire(path.join(REPO, 'packages', 'kit', 'package.json'));
const esbuild = require('esbuild');
const bundle = path.join(tmp, `studio-build-${process.pid}.mjs`);
try {
  await esbuild.build({
    entryPoints: [path.join(REPO, 'tools', 'studio', 'build-entry.ts')], bundle: true, platform: 'node', format: 'esm',
    outfile: bundle, jsx: 'automatic', logLevel: 'error', nodePaths: [path.join(REPO, 'packages', 'kit', 'node_modules')],
    banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" },
  });
  const mod = await import(pathToFileURL(bundle).href);
  if (process.argv[2] === '--schema') {
    fs.writeFileSync(process.argv[3], JSON.stringify(mod.specJsonSchema(), null, 1) + '\n');
    console.log(`wrote ${process.argv[3]}`);
  } else {
    const [inputPath, outDir] = process.argv.slice(2);
    const res = mod.buildEpisode(JSON.parse(fs.readFileSync(inputPath, 'utf8')));
    if (res.ok) {
      fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(path.join(outDir, 'scenes.json'), JSON.stringify(res.scenes, null, 1) + '\n');
      fs.writeFileSync(path.join(outDir, 'timeline.md'), res.timeline + '\n');
    }
    console.log(JSON.stringify({ ok: res.ok, errors: res.errors, warnings: res.warnings, pending: res.pending ?? [], totalFrames: res.scenes?.totalFrames }));
    process.exitCode = res.ok ? 0 : 1;
  }
} finally {
  cleanRepoTmp();
}
