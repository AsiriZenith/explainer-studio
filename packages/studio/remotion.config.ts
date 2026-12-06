import fs from 'node:fs';
import path from 'node:path';
import { Config } from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer('angle');

// One studio project renders any episode: EPISODE=<id> selects it (REMOTION_EPISODE is what the bundle sees).
// Episode data is reached through the alias @episode -> <episodes dir>/<EPISODE>/build (written by tools/studio/stage.mjs);
// episode audio + kit fonts/sfx/bgm are served from <episode>/build/public (pass --public-dir; the render scripts do).
const episode = process.env.EPISODE || process.env.REMOTION_EPISODE;
if (!episode) throw new Error('Set EPISODE=<episode id> (e.g. ep01-load-balancer) before running remotion in packages/studio.');
process.env.REMOTION_EPISODE = episode;
// Same rule as tools/lib/episodes-dir.mjs (not imported: Remotion bundles this file as CJS, no import.meta):
// env EXPLAINER_EPISODES_DIR, else <repo>/../explainer-episodes. Remotion runs with cwd = packages/studio.
const episodesRoot = path.resolve(process.env.EXPLAINER_EPISODES_DIR || path.join(process.cwd(), '..', '..', '..', 'explainer-episodes'));
const episodePath = path.join(episodesRoot, episode);
if (!fs.existsSync(episodePath)) throw new Error(`Episode folder not found: ${episodePath} (set EXPLAINER_EPISODES_DIR?)`);
const build = path.join(episodePath, 'build');

// Shared code lives in ../kit/src (imported by relative path). Its files must resolve react / remotion to
// THIS project's copies, never to ../kit/node_modules: two React or Remotion instances break hooks and
// the frame context.
const here = process.cwd();
const own = (m: string) => path.join(here, 'node_modules', m);
Config.overrideWebpackConfig((config) => ({
  ...config,
  resolve: {
    ...config.resolve,
    alias: {
      ...(config.resolve?.alias ?? {}),
      '@episode': build,
      react: own('react'),
      'react-dom': own('react-dom'),
      'react/jsx-runtime': own('react/jsx-runtime'),
      remotion: own('remotion'),
      '@remotion/fonts': own('@remotion/fonts'),
    },
  },
}));
