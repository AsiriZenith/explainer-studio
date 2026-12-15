// dev helper (TASK-021): render named stills of Dev-EP02-Preview with one bundle. Usage: node scripts/ep02-stills.mjs <outDir> <A|B> <name=frame,name=frame,...>
import path from 'node:path';
import fs from 'node:fs';
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
const [out, variant, list] = process.argv.slice(2);
const props = JSON.parse(fs.readFileSync(path.join(out, `props-${variant}.json`), 'utf8'));
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const comp = await selectComposition({ serveUrl, id: 'Dev-EP02-Preview', inputProps: props });
for (const item of list.split(',')) {
  const [name, frame] = item.split('=');
  await renderStill({ composition: comp, serveUrl, output: path.join(out, `${variant}-${name}.png`), frame: +frame, inputProps: props });
  console.log('ok', name, frame);
}
