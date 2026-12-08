// PillDeal — kit item, adapted from doc-park-left-pill-deal (demos/ui-entrance/doc-park-left-pill-deal/DocParkLeftPillDeal.tsx).
//
// KEPT (card parameters / pitfalls):
//   • the source is NOT faded out: it parks to the left (translateX + scale with transform-origin at the LEFT edge, so it never leaves the
//     frame's left side) and stays on screen — the conclusions on the right visibly grow out of it. Park window = inOutCubic.
//   • the park finishes BEFORE the first pill is dealt (no "still sliding while the pills are dealing")
//   • pills deal slowly, at the narration's pace, two curves per pill: opacity 6f out-quad (fast) + position/scale 11f outBack (slow, overshoots):
//     translateY 14 → 0, scale 0.94 → 1 — seen first, then "caught"
//   • EXACTLY three pills (the card's pitfall: a 4th does not fit the pacing); they stay on screen once dealt (a conclusion list that has formed)
// ADAPTED: the card parks a scrolling document; here it parks the NetworkGraph (the live simulation keeps running — "still being read"). The pill's
//   own caption (card: a per-pill sentence) is dropped: the scene's SentenceCaptions already carry the narration. White pills → dark surface pills
//   with a blue outline; a `coral` pill is the failure conclusion.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, bezier, mix, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { COLORS } from '../theme/tokens';

export const PARK_FRAMES = 24;
const IN_OUT_CUBIC = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const OUT_BACK = bezier(0.34, 1.56, 0.64, 1);

export type ParkSpec = { scale: number; widthPct: number };

/** Pure: the park transform at frame f. The anchor node (default: the server column x = 1620) lands at 72% of the parked width. */
export const PARK_LEFT_MARGIN = 48;
export const parkAt = (park: ParkSpec, startAt: number, f: number, anchorX = 1620, leftEdge?: number) => {
  const p = ramp(f, startAt, PARK_FRAMES, IN_OUT_CUBIC);
  const scale = mix(1, park.scale, p);
  const widthPx = (1920 * park.widthPct) / 100;
  const targetX = widthPx * 0.72;
  // TASK-012: the parked graph must keep its leftmost node (the clients) on screen: never push it past PARK_LEFT_MARGIN from the frame's left side
  const fit = leftEdge === undefined ? -Infinity : PARK_LEFT_MARGIN - leftEdge * park.scale;
  const tx = mix(0, Math.max(targetX - anchorX * park.scale, fit), p);
  return { p, scale, tx };
};

/** Frame the park starts: it must be complete before the first pill. */
export const parkStartFor = (firstPillAt: number) => Math.max(0, firstPillAt - PARK_FRAMES - 6);

export const ParkFrame: React.FC<{ park: ParkSpec; startAt: number; leftEdge?: number; children: React.ReactNode }> = ({ park, startAt, leftEdge, children }) => {
  const f = useCurrentFrame();
  const { scale, tx, p } = parkAt(park, startAt, f, 1620, leftEdge);
  if (p <= 0) return <>{children}</>;
  return (
    <div style={{ position: 'absolute', inset: 0, transformOrigin: '0% 50%', transform: `translateX(${tx.toFixed(2)}px) scale(${scale.toFixed(4)})` }}>{children}</div>
  );
};

export type Pill = { text: string; at: number; tone: 'blue' | 'coral' };

export const PillDeal: React.FC<{ pills: Pill[]; widthPct: number }> = ({ pills, widthPct }) => {
  const f = useCurrentFrame();
  const x0 = (1920 * widthPct) / 100 + 70;
  const H = 108;
  const GAP = 44;
  const y0 = 262;
  return (
    <>
      {pills.map((p, i) => {
        if (f < p.at) return null;
        const o = ramp(f, p.at, 6, EASE.out);
        const b = OUT_BACK(Math.min(1, Math.max(0, (f - p.at) / 11)));
        const col = p.tone === 'coral' ? COLORS.coral : COLORS.blueSoft;
        return (
          <div key={i} style={{
            position: 'absolute', left: x0, top: y0 + i * (H + GAP), height: H, padding: '0 46px 0 34px', borderRadius: H / 2, display: 'flex', alignItems: 'center', gap: 22, boxSizing: 'border-box', whiteSpace: 'nowrap',
            background: p.tone === 'coral' ? alpha(COLORS.coral, 0.14) : alpha(COLORS.surface, 0.94), border: `3px solid ${col}`, opacity: o,
            transform: `translateY(${((1 - b) * 14).toFixed(2)}px) scale(${(0.94 + 0.06 * b).toFixed(4)})`, transformOrigin: '0% 50%',
            boxShadow: `0 14px 40px -12px ${alpha(COLORS.shadow, 0.9)}${p.tone === 'coral' ? `, 0 0 36px ${alpha(COLORS.coral, 0.25)}` : ''}`,
          }}>
            <div style={{ width: 42, height: 42, borderRadius: 21, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', background: alpha(col, 0.2), border: `2.5px solid ${col}`, fontFamily: FONT.mono, fontSize: 28, fontWeight: 700, color: col }}>
              {p.tone === 'coral'
                ? <svg width={22} height={22} viewBox="-10 -10 20 20"><path d="M -7 -7 L 7 7 M 7 -7 L -7 7" stroke={col} strokeWidth={3.6} strokeLinecap="round" /></svg>
                : i + 1}
            </div>
            <div style={{ fontFamily: FONT.sans, fontSize: 46, fontWeight: 600, letterSpacing: '-0.015em', color: COLORS.ink }}>{p.text}</div>
          </div>
        );
      })}
    </>
  );
};
