import path from 'node:path';
import { Config } from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer('angle');

// Shared code lives in ../_kit/src (imported by relative path). Its files must resolve react / remotion to
// THIS project's copies, never to ../_kit/node_modules: two React or Remotion instances break hooks and
// the frame context. Generated episode data is imported from docs/tools/ep01/scenarios.json.
const here = process.cwd();
const own = (m: string) => path.join(here, 'node_modules', m);
Config.overrideWebpackConfig((config) => ({
  ...config,
  resolve: {
    ...config.resolve,
    alias: {
      ...(config.resolve?.alias ?? {}),
      react: own('react'),
      'react-dom': own('react-dom'),
      'react/jsx-runtime': own('react/jsx-runtime'),
      remotion: own('remotion'),
      '@remotion/fonts': own('@remotion/fonts'),
    },
  },
}));
