// SentenceCaptions — series caption layer (WORKFLOW + storyboard README "Caption band"):
// sentence cues, 56px Inter 500 (aesthetic-rules Q11 ≥ 56px), ink at 85% with the current word at 100%,
// ≤ 2 lines, max width 1500px, centred in the band y 880–1040. Karaoke word-fill only on cues flagged by
// buildCues({ karaoke }) (REPORT-001-feedback #4: a few key lines only): unspoken words dim, spoken words full ink.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { COLORS, LAYOUT, TYPE_ROLES } from '../theme/tokens';
import { buildCues, type CueOptions, type TimedWord } from './cues';

const FADE = 6;

export const SentenceCaptions: React.FC<{ words: TimedWord[]; options?: CueOptions }> = ({ words, options }) => {
  const frame = useCurrentFrame();
  const cues = React.useMemo(() => buildCues(words, options), [words, options]);
  const cue = cues.find((c) => frame >= c.start && frame < c.end);
  if (!cue) return null;
  const inK = ramp(frame, cue.start, FADE, EASE.out);
  const outK = 1 - ramp(frame, cue.end - FADE, FADE, EASE.swift);
  const k = Math.min(inK, outK);
  let cur = -1;
  cue.words.forEach((w, i) => {
    if (w.f <= frame) cur = i;
  });
  const band = LAYOUT.captionBand;
  return (
    <div style={{
      position: 'absolute', left: (1920 - band.maxWidth) / 2, width: band.maxWidth, top: band.top, height: band.bottom - band.top,
      display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none',
    }}>
      <div style={{
        fontFamily: FONT.sans, fontSize: TYPE_ROLES.caption.size, fontWeight: TYPE_ROLES.caption.weight, lineHeight: 1.22,
        textAlign: 'center', letterSpacing: '-0.005em', opacity: k, transform: `translateY(${((1 - inK) * 8).toFixed(2)}px)`,
        textShadow: `0 2px 3px ${alpha(COLORS.shadow, 0.85)}, 0 0 28px ${alpha(COLORS.shadow, 0.75)}`, textWrap: 'balance',
      } as React.CSSProperties}>
        {cue.words.map((w, i) => {
          let a: number;
          if (cue.karaoke) a = i <= cur ? 0.4 + 0.6 * ramp(frame, w.f, 4, EASE.out) : 0.4;
          else a = i === cur ? 1 : 0.85;
          return (
            <React.Fragment key={i}>
              {i > 0 && ' '}
              <span style={{ color: alpha(COLORS.ink, a) }}>{w.w}</span>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
