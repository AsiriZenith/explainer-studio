// TitleStamp — kit item, adapted from paper-title-card (demos/typography/paper-title-card/PaperTitleCard.tsx).
//
// KEPT (card parameters): the line is pressed in word by word — word i starts at at + 4 + 4·i, 9f, bezier(0.2,0.75,0.3,1), scale 1.28 → 1 +
// blur 7px → 0 + opacity (the letterpress recipe); exactly ONE accent word per line (italic + tone colour — two accents = no accent);
// a short underline in the accent tone closes the line (scaleX 0 → 1 over 18f, starting 12f after the last word lands).
// ADAPTED: the card is a paper-white title card; here the line sits on the dark series look, ink (off-white) text, no paper background, and
// the graph behind is dimmed by the SceneRenderer (`dimGraph`). Serif → Inter (series font). No tail fade: the stamp stays to the end of its scene.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, bezier, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { usePalette } from '../theme/palette';

const PRESS = bezier(0.2, 0.75, 0.3, 1);
export const STAMP_WORD_STEP = 4;
export const STAMP_WORD_FRAMES = 9;

export type TitleStampProps = {
  text: string;
  /** frame the first word starts pressing in */
  at: number;
  /** index of the one accent word */
  accentWord?: number;
  tone?: 'coral' | 'teal';
  /** TASK-032: `bottom` = a short memory tag centred in the bottom band (y ≈ 900–1000; captions are off, nodes stay above y 860) */
  place?: 'center' | 'top-right' | 'bottom';
  size?: number;
  /** TASK-034: `accent` draws the underline under the accent word (default: centred under the line, as in EP01 / EP02) */
  underlineAt?: 'center' | 'accent';
};

/** Frame the last word has landed (the underline follows). */
export const stampLandedAt = (text: string, at: number) => at + 4 + STAMP_WORD_STEP * (text.split(/\s+/).length - 1) + STAMP_WORD_FRAMES;

export const TitleStamp: React.FC<TitleStampProps> = ({ text, at, accentWord, tone = 'coral', place = 'center', size: sizeIn, underlineAt = 'center' }) => {
  const size = sizeIn ?? (place === 'bottom' ? 60 : 120);
  const f = useCurrentFrame();
  const c = usePalette();
  if (f < at) return null;
  const words = text.split(/\s+/);
  // a newline in `text` forces a line break (no orphan word); word indices and timing are unchanged
  const breaks = new Set<number>();
  text.split('\n').reduce((n, line) => { const m = n + line.trim().split(/\s+/).length; breaks.add(m); return m; }, 0);
  const toneCol = tone === 'coral' ? c.fail : c.active;
  const landed = stampLandedAt(text, at);
  const underline = ramp(f, landed - 6, 18, bezier(0.3, 0, 0.2, 1));
  // `bottom` is laid out like `center` (centred line, centred underline), only in the bottom band
  const center = place === 'center' || place === 'bottom';
  const box: React.CSSProperties = place === 'center'
    ? { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingBottom: 90 }
    : place === 'bottom'
      ? { position: 'absolute', left: 0, right: 0, bottom: 62, display: 'flex', justifyContent: 'center' }
      : { position: 'absolute', right: 96, top: 92, width: 780, display: 'flex', justifyContent: 'flex-end' };
  const small = place === 'bottom';
  return (
    <div style={box}>
      <div style={{ textAlign: center ? 'center' : 'right' }}>
        <div style={{
          fontFamily: FONT.sans, fontSize: size, fontWeight: 700, lineHeight: 1.12, letterSpacing: '-0.02em', color: c.ink,
          display: 'flex', flexWrap: 'wrap', justifyContent: center ? 'center' : 'flex-end', columnGap: '0.26em',
          textShadow: c.white ? undefined : `0 4px 30px ${alpha(c.shadow, 0.9)}`,
        }}>
          {words.map((w, i) => {
            const t = ramp(f, at + 4 + STAMP_WORD_STEP * i, STAMP_WORD_FRAMES, PRESS);
            const accent = i === accentWord;
            return (
              <React.Fragment key={i}>
              <span style={{
                display: 'inline-block', opacity: t, transform: `scale(${(1.28 - 0.28 * t).toFixed(4)})`, filter: t < 1 ? `blur(${((1 - t) * 7).toFixed(2)}px)` : undefined,
                fontStyle: accent && !c.white ? 'italic' : 'normal', color: accent && !c.white ? toneCol : undefined, ...(accent && underlineAt === 'accent' ? { position: 'relative' as const } : {}),
              }}>{w}{accent && underlineAt === 'accent' && <span style={{ position: 'absolute', left: 0, right: 0, bottom: -12, height: c.white ? 8 : 5, borderRadius: c.white ? 0 : 4, background: toneCol, transform: `scaleX(${underline.toFixed(4)})`, boxShadow: c.white ? undefined : `0 0 18px ${alpha(toneCol, 0.5)}` }} />}</span>
              {breaks.has(i + 1) && i + 1 < words.length && <span style={{ flexBasis: '100%', height: 0 }} />}
              </React.Fragment>
            );
          })}
        </div>
        <div style={{
          visibility: underlineAt === 'accent' && (accentWord !== undefined || (c.white && small)) ? 'hidden' : undefined, // keeps the line where it was; white (TASK-A02): no accent word = no underline
          height: center && !small ? 7 : 5, width: small ? 150 : center ? 240 : 150, borderRadius: 4, background: toneCol, marginTop: small ? 12 : center ? 30 : 14, marginLeft: center ? 'auto' : 'auto', marginRight: center ? 'auto' : 0,
          transform: `scaleX(${underline.toFixed(4)})`, transformOrigin: center ? '50% 50%' : '100% 50%', boxShadow: c.white ? undefined : `0 0 18px ${alpha(toneCol, 0.5)}`,
        }} />
      </div>
    </div>
  );
};
export const _ease = EASE;
