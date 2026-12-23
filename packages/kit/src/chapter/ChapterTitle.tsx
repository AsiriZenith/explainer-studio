// ChapterTitle — kit #2, typography · title-demote-to-label (style A), ported from
// demos/typography/title-demote-to-label/TitleDemoteToLabel.tsx for the dark series look.
//
// KEPT (card parameters / pitfalls):
//   - reveal: title rises char by char out of a mask line (TextReveal 'rise', 16f per char, 1.6f stagger);
//     mono eyebrow "CHAPTER NN" tracks in (0.30em → 0.18em) and fades out 6f after take-off
//   - stand ≥ 18f after the reveal (default 20f) with a 1.5% slow push — never demote an unread title
//   - ONE continuous 26f tween, asymmetric in-out bezier(0.6, 0, 0.18, 1): scale + position on the same curve,
//     transform-origin left-centre, centring translate(-50%) unwound in step with the tween
//   - directional motion blur by flight velocity (SpeedBlur amount 0.2, max 12), zero at rest
//   - the "NN /" prefix wipes in from the left 20f into the demotion (12f) and takes over from the eyebrow
//   - content may start growing 12f into the demotion (`CHAPTER_CONTENT_DELAY`), nothing else moves on the path
//   - labels are replaced, never stacked (one ChapterTitle per chapter; S05→S08 reuse it with `sub`)
// ADAPTED: dark look (ink → ink2 while demoting, teal mono prefix instead of the paper look's vermilion
//   full stop); the label end state is the series convention "NN / TITLE" 40px caps (REPORT-004-feedback Q4, was 36) tracking 0.08em at
//   (96, 64) (storyboard README), so the hero is 180px caps and demotes to scale 0.2 (card typical 0.22).
//   Optional sub-label "· 3 · Least connections" (40px teal) wipes in after the label (decision D19).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, SpeedBlur, bezier, mix, ramp } from '../fixtures/Polish';
import { TextReveal, rgbOf } from '../fixtures/Look';
import { LAYOUT, TYPE_ROLES } from '../theme/tokens';
import { usePalette } from '../theme/palette';
import { useSceneHue, useVivid } from '../theme/look';

import { CHAPTER_CONTENT_DELAY, DEMOTE_FRAMES, chapterDemoteAt, chapterRevealFrames } from './timing';

export { CHAPTER_CONTENT_DELAY, DEMOTE_FRAMES, chapterDemoteAt, chapterRevealFrames };
const DEMOTE_EASE = bezier(0.6, 0, 0.18, 1);
const HERO = 180;
const HERO_MAX_W = 1640; // hero must clear both screen edges
/** Hero size that fits `title` in HERO_MAX_W (measured: caps Inter bold + 0.08em tracking ≈ 0.66 em per char). */
export const heroSizeFor = (title: string) => Math.min(HERO, Math.floor(HERO_MAX_W / Math.max(1, title.length * 0.66)));
const LABEL = TYPE_ROLES.sectionLabel.size; // 36
const TRACK = '0.08em';
const PREFIX_W = Math.round(118 * (LABEL / 36)); // "02 /" in JetBrains Mono at the label size + gap (118 at 36px)
const SLOT = { x: LAYOUT.sectionLabel.x + PREFIX_W, y: LAYOUT.sectionLabel.y + 22 }; // left-centre anchor of the label
const SLOT_NO_PREFIX = { x: LAYOUT.sectionLabel.x, y: SLOT.y }; // a label without a chapter number (S14 "Recap")
const CENTRE = { x: 960, y: 520 };

const mixHex = (a: string, b: string, t: number) => {
  const A = rgbOf(a).split(',').map(Number);
  const B = rgbOf(b).split(',').map(Number);
  return `rgb(${A.map((x, i) => Math.round(mix(x, B[i], t))).join(',')})`;
};

export type ChapterTitleProps = {
  no: string;
  title: string;
  /** Frame the hero title starts rising. */
  reveal?: number;
  /** Frame the demotion starts. Default: reveal + rise + 20f stand. */
  demote?: number;
  /** Already demoted from the first frame (chapter carried over from an earlier scene). */
  settled?: boolean;
  sub?: string;
  subAt?: number;
};

export const ChapterTitle: React.FC<ChapterTitleProps> = ({ no, title, reveal = 0, demote, settled = false, sub, subAt = 0 }) => {
  const frame = useCurrentFrame();
  const vivid = useVivid(), sceneHue = useSceneHue();
  const c = usePalette();
  const accent = vivid ? sceneHue ?? c.activeText : c.activeText; // vivid: "NN / TITLE" in the chapter hue (TASK-031)
  const hero = heroSizeFor(title);
  const LABEL_SCALE = LABEL / hero;
  const demoteAt = demote ?? chapterDemoteAt(title, reveal);
  const f = settled ? demoteAt + 60 : frame;
  if (!settled && f < reveal) return null;

  const hasNo = no !== '';
  const SLOT_ = hasNo ? SLOT : SLOT_NO_PREFIX;
  const demAt = (x: number) => ramp(x, demoteAt, DEMOTE_FRAMES, DEMOTE_EASE);
  const dem = demAt(f);
  const v = demAt(f + 0.5) - demAt(f - 0.5);
  const hold = ramp(f, reveal + 14, Math.max(1, demoteAt - reveal - 14), EASE.linear);
  const scale = mix(1 + 0.015 * hold, LABEL_SCALE, dem);
  const x = mix(CENTRE.x, SLOT_.x, dem);
  const y = mix(CENTRE.y, SLOT_.y, dem);
  const eyebrowIn = ramp(f, reveal, 16, EASE.out);
  const eyebrowOut = ramp(f, demoteAt, 6, EASE.exit);
  const numIn = ramp(f, demoteAt + 20, 12, EASE.out);
  const ink = mixHex(c.ink, c.ink2, dem);
  const subIn = sub ? ramp(frame, subAt, 14, EASE.out) : 0;

  return (
    <>
      {/* "NN /" prefix: wipes in from the left before the label lands */}
      {hasNo && <div style={{
        position: 'absolute', left: LAYOUT.sectionLabel.x, top: SLOT.y, transform: 'translateY(-50%)',
        fontFamily: FONT.mono, fontSize: LABEL, fontWeight: 600, color: accent, whiteSpace: 'nowrap',
        clipPath: `inset(-10px ${((1 - numIn) * 100).toFixed(1)}% -10px 0)`, opacity: numIn,
      }}>
        {no} <span style={{ color: c.ink3 }}>/</span>
      </div>}
      <SpeedBlur vx={v * (SLOT_.x - CENTRE.x)} vy={v * (SLOT_.y - CENTRE.y)} amount={0.2} max={12}>
        <div style={{
          position: 'absolute', left: x, top: y,
          transform: `translate(${(-(1 - dem) * 50).toFixed(3)}%, -50%) scale(${scale.toFixed(4)})`,
          transformOrigin: 'left center', whiteSpace: 'nowrap',
        }}>
          <div style={{
            position: 'absolute', left: 6, top: -58, fontFamily: FONT.mono, fontSize: 34, fontWeight: 600, textTransform: 'uppercase',
            letterSpacing: `${(0.3 - 0.12 * eyebrowIn).toFixed(3)}em`, color: accent,
            opacity: (hasNo ? 1 : 0) * eyebrowIn * (1 - eyebrowOut), whiteSpace: 'nowrap',
          }}>
            Chapter {no}
          </div>
          <div style={{
            fontFamily: FONT.sans, fontSize: hero, fontWeight: 700, letterSpacing: TRACK, textTransform: 'uppercase',
            color: ink, lineHeight: 1.05,
          }}>
            {settled ? title : <TextReveal text={title} start={reveal} by="char" variant="rise" each={16} gap={1.6} />}
            {sub && subIn > 0 && (
              // inline after the label, inside the scaled box: sizes are divided by the label scale so it renders
              // at 40px and follows the real label width (it only appears once the label has landed)
              <span style={{
                display: 'inline-block', marginLeft: 18 / LABEL_SCALE, fontSize: TYPE_ROLES.subLabel.size / LABEL_SCALE, fontWeight: 600,
                letterSpacing: 0, textTransform: 'none', color: accent, verticalAlign: 'baseline',
                transform: `translateX(${((1 - subIn) * -16) / LABEL_SCALE}px)`,
                clipPath: `inset(-40% ${((1 - subIn) * 100).toFixed(1)}% -40% 0)`, opacity: Math.min(1, subIn * 1.4),
              }}>
                · {sub}
              </span>
            )}
          </div>
        </div>
      </SpeedBlur>
    </>
  );
};
