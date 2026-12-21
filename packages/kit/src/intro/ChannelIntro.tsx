// ChannelIntro (TASK-032) — the channel intro: ONE intro for every episode (no episode title, runtime or topics).
//   clip  = brand/intro/channel-intro.mp4 (the user's AI-made clip, 1920×1080 @ 30: a teal → violet network; a ring ≈ 366 px wide forms at the
//           frame centre at ≈ 5.0–5.6 s and holds still to the end). It has no text and no logo by design: from ≈ 5.6 s (clip time) the real
//           logo mark (mark-noring.png) fades and scales into the ring, then the wordmark "UncodeDev" and the tagline land below it, crisp.
//           The clip is muted: the scene's own `swell` SFX plays (the direct ffmpeg mixer never mixes video audio).
//   logo  = fallback when the clip is not on disk: the logo-only sting (ring draws, U fades in, </> pops) on the series stage, same lockup.
// Deterministic: everything is a function of the frame.
import React from 'react';
import { AbsoluteFill, Freeze, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { COLORS } from '../theme/tokens';
import { BrandMark, Wordmark, WORDMARK_ASPECT } from '../brand/BrandMark';
import { SeriesStage } from '../stage/SeriesStage';

/** the clip's ring (measured on the 1080p frame at 7.8 s): centre and outer diameter in px */
export const INTRO_RING = { cx: 960, cy: 540, d: 366 } as const;
/** clip time (s) at which the ring is complete and the logo starts to land */
export const INTRO_LOGO_CLIP_S = 5.6;
/** mark-noring.png drawn at this size (px, square canvas): the glyph stays inside the ring's inner edge */
export const INTRO_MARK_SIZE = 270;
export const INTRO_WORDMARK_W = 560;

export type ChannelIntroProps = {
  /** clip intro: start in the clip (s), scene length (frames), clip length (s). Missing = the logo-only fallback. */
  clip?: { from: number; frames: number; durationS: number };
  tagline?: string;
};

/** scene frame at which the logo starts (clip: on the ring's completion; fallback: the sting's own timing) */
export const channelIntroLogoAt = (clip: ChannelIntroProps['clip'], fps = 30): number =>
  clip ? Math.max(0, Math.round((INTRO_LOGO_CLIP_S - clip.from) * fps)) : 8;

/** activity windows for the empty-stage lint and tests: clip plays all through; logo, wordmark and tagline entrances */
export const channelIntroTimes = (clip: ChannelIntroProps['clip'], fps = 30) => {
  const logo = channelIntroLogoAt(clip, fps);
  return clip ? { logo, wordmark: logo + 14, tagline: logo + 26 } : { logo, wordmark: 58, tagline: 72 };
};

const IntroClip: React.FC<{ clip: NonNullable<ChannelIntroProps['clip']> }> = ({ clip }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const from = Math.round(clip.from * fps);
  // the clip's last decodable frame (relative to `from`); past it the picture holds still (the ring is static there anyway)
  const last = Math.max(0, Math.floor((clip.durationS - clip.from) * fps) - 2);
  // literal path: the render cache hashes this file (tools/studio/cache-keys.mjs looks for staticFile('…') literals)
  const video = <OffthreadVideo src={staticFile('brand/intro/channel-intro.mp4')} trimBefore={from} muted style={{ width: '100%', height: '100%' }} />;
  return <AbsoluteFill>{f <= last ? video : <Freeze frame={last}>{video}</Freeze>}</AbsoluteFill>;
};

export const ChannelIntro: React.FC<ChannelIntroProps> = ({ clip, tagline = 'The systems behind the code.' }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = channelIntroTimes(clip, fps);
  const R = INTRO_RING;

  // clip: the mark fades + scales (0.8 → 1) into the ring; fallback: the sting draws its own ring
  const markK = ramp(f, t.logo, 20, EASE.out);
  const wordK = ramp(f, t.wordmark, 16, EASE.out);
  const tagK = ramp(f, t.tagline, 16, EASE.out);
  const wordW = INTRO_WORDMARK_W;
  const wordTop = R.cy + R.d / 2 + 52;
  const tagTop = wordTop + wordW / WORDMARK_ASPECT + 34;

  const lockup = (
    <>
      {/* a soft dark bed under the text so the lines of the clip never cross the letters (does not touch the ring) */}
      <div style={{
        position: 'absolute', left: R.cx - 560, width: 1120, top: wordTop - 40, height: tagTop - wordTop + 130, opacity: Math.max(wordK, tagK) * 0.9,
        background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${alpha('#02060a', 0.78)} 0%, ${alpha('#02060a', 0.5)} 55%, ${alpha('#02060a', 0)} 100%)`,
      }} />
      <div style={{ position: 'absolute', left: R.cx - wordW / 2, top: wordTop, opacity: wordK, transform: `translateY(${((1 - wordK) * 14).toFixed(2)}px)` }}>
        <Wordmark width={wordW} style={{ filter: 'drop-shadow(0 0 14px rgba(2,6,10,0.8)) drop-shadow(0 2px 3px rgba(2,6,10,0.7))' }} />
      </div>
      <div style={{
        position: 'absolute', left: 0, right: 0, top: tagTop, textAlign: 'center', fontFamily: FONT.sans, fontSize: 42, fontWeight: 500, letterSpacing: '0.01em',
        color: COLORS.ink, opacity: tagK, transform: `translateY(${((1 - tagK) * 12).toFixed(2)}px)`, textShadow: `0 2px 18px ${alpha('#02060a', 0.95)}`, whiteSpace: 'nowrap',
      }}>{tagline}</div>
    </>
  );

  if (clip) {
    const s = 0.8 + 0.2 * markK;
    return (
      <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
        <IntroClip clip={clip} />
        <Img src={staticFile('brand/mark-noring.png')} style={{
          position: 'absolute', left: R.cx - INTRO_MARK_SIZE / 2, top: R.cy - INTRO_MARK_SIZE / 2, width: INTRO_MARK_SIZE, height: INTRO_MARK_SIZE,
          opacity: markK, transform: `scale(${s.toFixed(4)})`, transformOrigin: '50% 50%',
        }} />
        {lockup}
      </AbsoluteFill>
    );
  }
  // fallback: logo-only sting on the series stage (BrandMark size: ring of the same width as the clip's)
  const size = Math.round(R.d / 0.86);
  return (
    <SeriesStage>
      <div style={{ position: 'absolute', left: R.cx - size / 2, top: R.cy - size / 2 }}>
        <BrandMark size={size} ringAt={t.logo} uAt={t.logo + 10} codeAt={t.logo + 22} />
      </div>
      {lockup}
    </SeriesStage>
  );
};
