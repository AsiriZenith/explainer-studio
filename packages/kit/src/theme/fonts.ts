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

/**
 * Root cause of the 28 s "Loading font Inter 400 ... was called but not cleared" stalls (TASK-029 follow-up). Remotion clears a handle's
 * timeout in continueRender() only while the handle is still in window.remotion_delayRenderHandles, and that list is reset after this
 * module-level delayRender() has run. The fonts load in ~80 ms, but the timeout stayed armed and fired in any render tab that lived
 * longer than it (Remotion reloads a tab about every 100 frames; half-size chunks were short enough to escape). Cleared here by hand;
 * the 8 s timeout is now only a safety net for a real load failure.
 */
const dropLeftoverTimer = (handle: number) => {
  const w = window as unknown as { remotion_delayRenderTimeouts?: Record<number, { timeout: ReturnType<typeof setTimeout> } | undefined> };
  const t = w.remotion_delayRenderTimeouts?.[handle];
  if (t) {
    clearTimeout(t.timeout);
    delete w.remotion_delayRenderTimeouts![handle];
  }
};

/** Idempotent; call once at module level of the entry (Root.tsx). */
export const loadSeriesFonts = (opts: { skip?: boolean } = {}) => {
  // skip: audio-only renders (input prop audioOnly) never draw a frame, and a font delayRender retry there shifts the VO late
  if (opts.skip) return Promise.resolve();
  if (!loaded) {
    loaded = Promise.all(
      FILES.map((f) => {
        const handle = delayRender(`Loading font ${f.family} ${f.weight} (${f.file})`, { retries: 3, timeoutInMilliseconds: 8000 });
        const face = new FontFace(f.family, `url(${staticFile(`fonts/${f.file}`)}) format('woff2')`, { weight: f.weight, style: 'normal' });
        return face
          .load()
          .then((loadedFace) => {
            document.fonts.add(loadedFace);
            continueRender(handle);
            dropLeftoverTimer(handle);
          })
          .catch((err) => cancelRender(err));
      }),
    );
  }
  return loaded;
};
