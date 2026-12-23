// CornerPills (TASK-032, EP01 S03) — up to two small badges top-right over a graph scene, each from `at` until `until`: the "EP 01" badge and
// the timed "Free PDF guide ↓" pill on the welcome sentences. Same idea and size as CacheFlow's `pills` (EP03 S03), drawn for the classic look:
// blue = structure (episode badge), teal = the guide link (as the classic Outro's doc pill). Fixed slots (no reflow when one leaves).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { usePalette } from '../theme/palette';

export type CornerPill = { text: string; icon: 'doc' | 'none'; at: number; until: number };

export const CORNER_PILL = { right: 80, top: 64, h: 72, gap: 18, font: 36 } as const;
/** rough pill width at 36 px Inter 700 (used by tests and the label layout) */
export const cornerPillWidth = (p: Pick<CornerPill, 'text' | 'icon'>) => Math.round(p.text.length * 21 + (p.icon === 'doc' ? 112 : 64));
export const cornerPillK = (p: CornerPill, f: number) => ramp(f, p.at, 14, EASE.overshoot) * (1 - ramp(f, p.until, 12, EASE.swift));

const DOC = 'M6 3h8l4 4v14H6V3zm8 0v4h4M12 11v6m-3-3l3 3 3-3';

export const CornerPills: React.FC<{ pills: CornerPill[] }> = ({ pills }) => {
  const f = useCurrentFrame();
  const c = usePalette();
  return (
    <>
      {pills.map((p, i) => {
        const k = cornerPillK(p, f);
        if (k <= 0.01) return null;
        const hc = p.icon === 'doc' ? c.activeText : c.structure;
        return (
          <div key={i} style={{
            position: 'absolute', right: CORNER_PILL.right, top: CORNER_PILL.top + i * (CORNER_PILL.h + CORNER_PILL.gap), height: CORNER_PILL.h, boxSizing: 'border-box',
            display: 'flex', alignItems: 'center', gap: 14, padding: p.icon === 'doc' ? '0 34px 0 24px' : '0 32px', borderRadius: CORNER_PILL.h / 2,
            background: c.white ? (p.icon === 'doc' ? c.activeSoft : c.soft) : alpha(hc, 0.14), boxShadow: c.white ? undefined : `inset 0 0 0 3px ${alpha(hc, 0.9)}, 0 0 18px ${alpha(hc, 0.25)}`,
            fontFamily: FONT.sans, fontSize: CORNER_PILL.font, fontWeight: 700, color: c.ink, whiteSpace: 'nowrap',
            opacity: Math.min(1, k * 1.5), transform: `translateY(${((1 - Math.min(1, k)) * -18).toFixed(2)}px)`,
          }}>
            {p.icon === 'doc' && <svg width={44} height={44} viewBox="0 0 24 24" fill="none" stroke={hc} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round"><path d={DOC} /></svg>}
            {p.text}
          </div>
        );
      })}
    </>
  );
};
