// Bundled series fonts (OFL; licences in public/fonts/). Loaded with the browser FontFace API behind one
// delayRender per file — deterministic and offline. TASK-004: replaced @remotion/fonts loadFont(), whose
// delayRender has no retries: on this machine a font load in a render tab occasionally never settles
// (hang, not slowness: 88 s and 148 s timeouts at frames 1064 / 1812), which failed the whole render.
// With `retries`, Remotion reloads the tab and re-renders the frame instead.
// Inter v4.1 (rsms/inter), JetBrains Mono v2.304 (JetBrains/JetBrainsMono).
import { cancelRender, continueRender, delayRender, staticFile } from 'remotion';

const FILES: Array<{ family: string; file: string; weight: string }> = [
  { family: 'Inter', file: 'Inter-Regular.woff2', weight: '400' },
  { family: 'Inter', file: 'Inter-Medium.woff2', weight: '500' },
  { family: 'Inter', file: 'Inter-SemiBold.woff2', weight: '600' },
  { family: 'Inter', file: 'Inter-Bold.woff2', weight: '700' },
  { family: 'Inter', file: 'Inter-ExtraBold.woff2', weight: '800' },
  { family: 'JetBrains Mono', file: 'JetBrainsMono-Regular.woff2', weight: '400' },
  { family: 'JetBrains Mono', file: 'JetBrainsMono-Medium.woff2', weight: '500' },
  { family: 'JetBrains Mono', file: 'JetBrainsMono-SemiBold.woff2', weight: '600' },
  { family: 'JetBrains Mono', file: 'JetBrainsMono-Bold.woff2', weight: '700' },
];

let loaded: Promise<unknown> | null = null;

/** Idempotent; call once at module level of the entry (Root.tsx). */
export const loadSeriesFonts = (opts: { skip?: boolean } = {}) => {
  // skip: audio-only renders (input prop audioOnly) never draw a frame, and a font delayRender retry there shifts the VO late
  if (opts.skip) return Promise.resolve();
  if (!loaded) {
    loaded = Promise.all(
      FILES.map((f) => {
        const handle = delayRender(`Loading font ${f.family} ${f.weight} (${f.file})`, { retries: 3, timeoutInMilliseconds: 30000 });
        const face = new FontFace(f.family, `url(${staticFile(`fonts/${f.file}`)}) format('woff2')`, { weight: f.weight, style: 'normal' });
        return face
          .load()
          .then((loadedFace) => {
            document.fonts.add(loadedFace);
            continueRender(handle);
          })
          .catch((err) => cancelRender(err));
      }),
    );
  }
  return loaded;
};
