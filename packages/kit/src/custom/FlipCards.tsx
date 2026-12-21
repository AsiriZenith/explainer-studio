// FlipCards — kit item, adapted from card-flip-reveal (demos/transition/card-flip-reveal/CardFlipReveal.tsx). SEMANTIC flip: the front is a
// question, the back is its answer — the flip itself is the answer to "so?".
//
// KEPT (card parameters / pitfalls): per card 4f anticipation (−10°) → 16f accelerating flip to 194° (bezier 0.55,0,0.3,1) → physical spring back
// to 180° (damping 15, stiffness 190); the card lifts off the ground while turning (translateZ up to 60px, perspective 1600); both faces use
// backface-visibility hidden; each face darkens with its angle off the key light and a narrow edge light sweeps across at 60–120°.
// The two faces are a semantic pair (a question and ITS answer) — the card's pitfall.
// ADAPTED: the card staggers three flips 12f apart on a clock; here each card flips on its narration word, and BEFORE it flips it is asked
// (`focus`): the card brightens. THINK-HOLD CUE (REPORT-010): during a scene `hold` the focused card pulses and "Pause & think" + 3 countdown dots
// (1 dot per second of the hold) appear under the row — the video's silence is made visible. Dark look: the answer face is a teal-tinted dark
// card (no light segments in the series).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, bezier, mix, ramp } from '../fixtures/Polish';
import { alpha, springAt } from '../fixtures/Look';
import { COLORS, VIVID } from '../theme/tokens';
import { useCrisp, useVivid } from '../theme/look';
import type { CustomTimeline } from './timeline';

export type FlipCardsProps = {
  cards: Array<{ eyebrow: string; question: string; answer: string; focus: number; flip: number; /** the answer as lines that each appear on their sentence (a visible beat per answer sentence); overrides `answer` on the card */ lines?: Array<{ text: string; at: number }> }>;
  cueText: string;
};
export type SceneHold = { at: number; frames: number; cue: 'pause' | 'none' };

const PRE = 4;
const FLIP = 16;
const PEAK = 194;
const flipEase = bezier(0.55, 0, 0.3, 1);

/** Flip angle (deg) of a card whose flip starts at `start` (4f anticipation → 16f flip → spring settle). Pure (tested). */
export const flipAngleAt = (f: number, start: number): number => {
  if (f < start) return 0;
  if (f < start + PRE) return -10 * ramp(f, start, PRE, EASE.out);
  if (f < start + PRE + FLIP) return mix(-10, PEAK, ramp(f, start + PRE, FLIP, flipEase));
  return PEAK - (PEAK - 180) * springAt(f, start + PRE + FLIP, { damping: 15, stiffness: 190 });
};

const FaceLight: React.FC<{ angle: number }> = ({ angle }) => {
  const c = Math.abs(Math.cos((angle * Math.PI) / 180));
  const band = Math.max(0, 1 - Math.abs(angle - 90) / 34);
  const pos = mix(-20, 120, Math.min(1, Math.max(0, (angle - 56) / 68)));
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: (1 - c) * 0.5 }} />
      {band > 0.01 && <div style={{ position: 'absolute', inset: 0, opacity: band * 0.45, background: `linear-gradient(100deg, rgba(255,255,255,0) ${pos - 12}%, rgba(255,255,255,0.9) ${pos}%, rgba(255,255,255,0) ${pos + 12}%)` }} />}
    </>
  );
};

/** Activity windows (TASK-018, lint): card entrance, "asked" focus, the flip with its spring settle and answer fade-in. Think-holds come from the scene's `holds`. */
export const timeline: CustomTimeline = (props) => {
  const { cards } = props as unknown as FlipCardsProps;
  return cards.flatMap((c, i) => [
    { from: i * 6, to: i * 6 + 16 },
    { from: c.focus, to: c.focus + 14 },
    { from: c.flip, to: c.flip + PRE + FLIP + 26 },
    ...(c.lines ?? []).map((l) => ({ from: Math.max(l.at, c.flip + PRE + FLIP - 2), to: Math.max(l.at, c.flip + PRE + FLIP - 2) + 14 })),
  ]);
};

export const FlipCards: React.FC<{ sceneFrames: number; props: Record<string, unknown>; holds?: SceneHold[] }> = ({ props, holds = [] }) => {
  const f = useCurrentFrame();
  const { cards, cueText } = props as unknown as FlipCardsProps;
  const n = cards.length;
  const crisp = useCrisp();
  const vivid = useVivid();
  const CARD_HUES = [VIVID.app, VIVID.cache, VIVID.db, '#ffd23f'];
  // TASK-032: a single card (EP01 S10 "Quick check") is a wide centred card; 2–4 cards unchanged
  const CW = n === 1 ? 960 : n >= 4 ? 410 : crisp ? 560 : 520;
  const CH = vivid ? 700 : crisp ? 620 : 560; // crisp: 4-line answers (TASK-025) keep >= 24 px to the card bottom
  const GAP = 48;
  const x0 = (1920 - (CW * n + GAP * (n - 1))) / 2;
  const y0 = vivid ? 200 : 188; // vivid: taller cards, centred (the stage was empty below)
  const hold = holds.find((h) => h.cue === 'pause' && f >= h.at && f < h.at + h.frames);
  const holdK = hold ? ramp(f, hold.at, 10, EASE.out) * (1 - ramp(f, hold.at + hold.frames - 8, 8, EASE.out)) : 0;
  return (
    <>
      {cards.map((c, i) => {
        const angle = flipAngleAt(f, c.flip);
        const entered = ramp(f, i * 6, 16, EASE.out);
        const focusK = ramp(f, c.focus, 14, EASE.out);
        // asked or already flipped = bright; waiting = dim
        const bright = Math.max(focusK, f >= c.flip ? 1 : 0);
        const pulse = hold && c.focus <= hold.at && hold.at <= c.flip ? 1 + 0.012 * Math.sin((f - hold.at) / 5) : 1;
        const lift = Math.max(0, Math.sin((Math.min(180, Math.max(0, angle)) * Math.PI) / 180));
        const land = c.flip + PRE + FLIP;
        const ans = ramp(f, land - 2, 14, EASE.out);
        return (
          <div key={i} style={{
            position: 'absolute', left: x0 + i * (CW + GAP), top: y0, width: CW, height: CH, perspective: 1600,
            opacity: entered * mix(crisp ? 0.7 : 0.5, 1, bright), transform: `translateY(${((1 - entered) * 28).toFixed(2)}px) scale(${pulse.toFixed(4)})`,
          }}>
            <div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `translateZ(${(lift * 60).toFixed(2)}px) rotateY(${angle.toFixed(3)}deg)` }}>
              {/* front: the question */}
              <div style={{
                position: 'absolute', inset: 0, backfaceVisibility: 'hidden', borderRadius: 32, overflow: 'hidden', boxSizing: 'border-box', padding: '40px 38px',
                background: vivid ? `linear-gradient(180deg, ${alpha(CARD_HUES[i % 4], 0.3)} 0%, ${alpha(CARD_HUES[i % 4], 0.12)} 100%), #0a1030` : `linear-gradient(180deg, ${alpha(COLORS.surface2, 0.98)} 0%, ${alpha(COLORS.surface, 0.99)} 100%)`,
                border: `3px solid ${alpha(vivid ? CARD_HUES[i % 4] : focusK > 0.5 ? COLORS.teal : COLORS.blueSoft, 0.2 + 0.7 * bright)}`,
                boxShadow: `0 30px 60px -24px ${alpha(COLORS.shadow, 0.95)}${focusK > 0.1 ? `, 0 0 ${(46 * focusK).toFixed(0)}px ${alpha(COLORS.teal, 0.22 * focusK)}` : ''}`,
              }}>
                <div style={{ fontFamily: FONT.mono, fontSize: 40, fontWeight: 700, color: vivid ? CARD_HUES[i % 4] : COLORS.teal }}>{c.eyebrow}</div>
                <div style={{ fontFamily: FONT.sans, fontSize: 48, fontWeight: 650, lineHeight: 1.18, letterSpacing: '-0.015em', color: COLORS.ink, marginTop: 28 }}>{c.question}</div>
                <FaceLight angle={angle} />
              </div>
              {/* back: the answer */}
              <div style={{
                position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', borderRadius: 32, overflow: 'hidden', boxSizing: 'border-box', padding: '40px 38px',
                background: vivid ? `linear-gradient(180deg, ${alpha(CARD_HUES[i % 4], 0.36)} 0%, ${alpha(CARD_HUES[i % 4], 0.16)} 100%), #0a1030` : `linear-gradient(180deg, ${alpha('#0f4a47', 0.98)} 0%, ${alpha('#0a2f33', 0.99)} 100%)`, border: `3px solid ${vivid ? CARD_HUES[i % 4] : COLORS.teal}`,
                boxShadow: `0 30px 60px -24px ${alpha(COLORS.shadow, 0.95)}, 0 0 50px ${alpha(COLORS.teal, 0.2)}`,
              }}>
                <div style={{ fontFamily: FONT.mono, fontSize: 40, fontWeight: 700, color: COLORS.tealHi }}>A{c.eyebrow.replace(/\D/g, '')}</div>
                {c.lines?.length ? (
                  <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 20 }}>
                    {c.lines.map((ln, li) => {
                      const k = ramp(f, Math.max(ln.at, land - 2), 14, EASE.out);
                      return <div key={li} style={{ fontFamily: FONT.sans, fontSize: crisp ? 44 : 40, fontWeight: crisp ? 600 : 560, lineHeight: 1.2, letterSpacing: '-0.01em', color: COLORS.ink, opacity: k, transform: `translateY(${((1 - k) * 14).toFixed(2)}px)` }}>{ln.text}</div>;
                    })}
                  </div>
                ) : (
                  <div style={{ fontFamily: FONT.sans, fontSize: 44, fontWeight: 560, lineHeight: 1.24, letterSpacing: '-0.01em', color: COLORS.ink, marginTop: 28, opacity: ans, transform: `translateY(${((1 - ans) * 14).toFixed(2)}px)` }}>{c.answer}</div>
                )}
                <FaceLight angle={180 - angle} />
              </div>
            </div>
          </div>
        );
      })}
      {/* think-hold cue */}
      {hold && holdK > 0.01 && (() => {
        const dots = Math.max(1, Math.round(hold.frames / 30));
        const asked = cards.reduce((best, c, ci) => (c.focus <= f && c.focus >= (cards[best]?.focus ?? -1) ? ci : best), 0);
        const cueX = x0 + asked * (CW + GAP) + CW / 2; // under the card being asked, not the row centre
        const lit = Math.min(dots, Math.floor(((f - hold.at) / hold.frames) * dots) + 1);
        return (
          <div style={{ position: 'absolute', left: cueX, top: y0 + CH + 40, display: 'flex', justifyContent: 'center', opacity: holdK, transform: `translateX(-50%) translateY(${((1 - holdK) * 10).toFixed(2)}px)` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 26, height: 66, padding: '0 38px', borderRadius: 33, background: alpha(COLORS.surface, 0.94), border: `2.5px solid ${COLORS.teal}` }}>
              <div style={{ fontFamily: FONT.sans, fontSize: 40, fontWeight: 650, color: COLORS.ink, whiteSpace: 'nowrap' }}>{cueText}</div>
              <div style={{ display: 'flex', gap: 12 }}>
                {Array.from({ length: dots }, (_, i) => (
                  <div key={i} style={{ width: 18, height: 18, borderRadius: 9, background: i < lit ? COLORS.teal : alpha(COLORS.ink3, 0.5), boxShadow: i < lit ? `0 0 14px ${alpha(COLORS.teal, 0.7)}` : undefined }} />
                ))}
              </div>
            </div>
          </div>
        );
      })()}
    </>
  );
};
