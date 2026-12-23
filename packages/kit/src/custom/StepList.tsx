// StepList — kit item, adapted from list-reveal (demos/ui-entrance/list-reveal/ListReveal.tsx). Two modes:
//   list       the chapter overview (S05): "1  Round robin … take turns"
//   checklist  the recap (S14): each item lands, its box ticks 6f later
//
// KEPT (card parameters): per item a 24f entrance — scale 0.82 → 1 + translateY 44 → 0 + focus blur 8px → 0 with the soft-back bezier(0.3,1.18,0.5,1)
// (~1.5% overshoot, just "latches" the landing frame); the number / tick follows 2f later; AND a second, unrelated layer: the whole list drifts
// at a constant, very slow speed for the whole scene ("the picture breathes") — the two motions are an order of magnitude apart in speed.
// ADAPTED: the card staggers items 10f apart on a clock; here each item lands on ITS NARRATION WORD (`at`), so the stagger is the narration's.
// (list mode) Before its word an item is a faint empty slot (number only) — the list's shape is visible, its content is not (no quiet stretches before
// "round robin" is spoken, and nothing is shown before it is said). The drift is 0.12 px/f (the card: 0.8) because scenes here run 15–30 s.
// The newest item is outlined in teal, earlier ones settle to the blue structure colour.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, bezier, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { VIVID } from '../theme/tokens';
import { useVivid } from '../theme/look';
import { usePalette } from '../theme/palette';
import type { CustomTimeline } from './timeline';
import { mixHex as mixHexA } from './color';

export type StepListItem = { no?: string; title: string; gist?: string; at: number; /** TASK-033: an icon in place of the number */ icon?: 'fire' };
/** a small flame (gold: "hot", not a failure) */
const FIRE = 'M12 2c1 3.5 5 5.5 5 10.5a5 5 0 0 1-10 0c0-2.2 1-3.6 2.2-4.7.2 1.6.9 2.7 2 3.2-.4-3.1.1-6.2.8-9zM12 21a2.6 2.6 0 0 1-2.6-2.6c0-1.6 1.3-2.5 2.6-4 1.3 1.5 2.6 2.4 2.6 4A2.6 2.6 0 0 1 12 21z';
export type StepListProps = { mode: 'list' | 'checklist'; items: StepListItem[]; pulses?: number[] };

const SOFT_BACK = bezier(0.3, 1.18, 0.5, 1);
export const STEP_ENTER = 24;
const DRIFT_PX_PER_FRAME = 0.12;
export const CHECKLIST_MAX_RISE = 24;
/** TASK-033: a long list scene (EP02 S12, 43 s) drifted 144 px up into the chapter label; row 1 now stops below it */
export const LIST_MAX_RISE = 60;
export const WHITE_LIST_CENTRE = 560;

const Tick: React.FC<{ k: number; color: string }> = ({ k, color }) => (
  <svg width={34} height={34} viewBox="0 0 34 34"><path d="M 7 17.5 L 14 24.5 L 27 9.5" fill="none" stroke={color} strokeWidth={4.4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} /></svg>
);

/** Activity windows (TASK-018, lint): each item's landing (24f + number) and, in checklist mode, its box + tick. The slow drift does not count as activity. */
export const timeline: CustomTimeline = (props) => {
  const { mode, items } = props as unknown as StepListProps;
  const { pulses } = props as unknown as StepListProps;
  return [...items.map((it) => ({ from: it.at, to: it.at + STEP_ENTER + (mode === 'checklist' ? 16 : 2) })), ...(pulses ?? []).map((a) => ({ from: a, to: a + 24 }))];
};

export const StepList: React.FC<{ sceneFrames: number; props: Record<string, unknown> }> = ({ sceneFrames, props }) => {
  const f = useCurrentFrame();
  const vivid = useVivid();
  const c = usePalette();
  const { mode, items, pulses = [] } = props as unknown as StepListProps;
  const pu = pulses.map((a) => (f - a) / 24).find((x) => x >= 0 && x < 1);
  const pulse = pu === undefined ? 0 : Math.sin(Math.PI * pu);
  const check = mode === 'checklist';
  const rowH = check ? 96 : 120;
  const gap = check ? 16 : 24;
  // white (TASK-A02): the rows are centred on the page (the drift ends there); the old looks keep their place
  const oldTop = check ? 190 : 232, rows = items.length * rowH + (items.length - 1) * gap;
  const top = c.white ? Math.max(oldTop, Math.round(WHITE_LIST_CENTRE - rows / 2) + (check ? CHECKLIST_MAX_RISE : LIST_MAX_RISE) / 2) : oldTop;
  const width = check ? 1560 : 1380;
  // the recap's rows start right under the "Recap" label: its drift stops before row 1 can reach the header (TASK-014)
  const drift = Math.max(check ? -CHECKLIST_MAX_RISE : -LIST_MAX_RISE, 10 - DRIFT_PX_PER_FRAME * Math.min(f, sceneFrames));
  const newest = items.reduce((n, it, i) => (it.at <= f ? i : n), -1);
  return (
    <div style={{ position: 'absolute', left: (1920 - width) / 2, top, width, transform: `translateY(${drift.toFixed(2)}px)` }}>
      {items.map((it, i) => {
        const landed = f >= it.at;
        const lin = ramp(f, it.at, STEP_ENTER, EASE.linear);
        const p = SOFT_BACK(lin);
        const pNo = SOFT_BACK(ramp(f, it.at + 2, STEP_ENTER, EASE.linear));
        const isNewest = i === newest;
        const col = vivid ? (isNewest ? VIVID.cache : VIVID.app) : isNewest ? c.active : c.structure;
        const box_ = c.white ? c.ok : c.active; // white: a tick is always green, the newest row is orange
        const ghost = !landed;
        if (check && ghost) return null; // TASK-012: the recap has no empty checkbox rows; each row (box + text) appears when its sentence is spoken
        const tick = ramp(f, it.at + 6, 10, EASE.out);
        const box = ramp(f, it.at + 6, 6, EASE.out);
        const no = it.no ?? String(i + 1);
        return (
          <div key={i} style={{
            position: 'absolute', left: 0, top: i * (rowH + gap), width, height: rowH, borderRadius: 26, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 26, padding: '0 38px 0 30px',
            background: ghost ? 'transparent' : c.white ? (isNewest && pulse > 0 ? mixHexA(c.bg[0], c.activeSoft, pulse) : c.surface) : vivid ? `linear-gradient(180deg, ${alpha(col, 0.28)} 0%, ${alpha(col, 0.12)} 100%), #0a1030` : `linear-gradient(180deg, ${alpha(c.surface2, 0.96)} 0%, ${alpha(c.surface, 0.97)} 100%)`,
            border: ghost ? `2.5px dashed ${c.white ? c.structure : alpha(c.ink3, 0.4)}` : c.white ? `4px solid ${col}` : `3px solid ${alpha(col, isNewest ? 1 : 0.62)}`,
            boxShadow: ghost || c.white ? undefined : `0 16px 36px -16px ${alpha(c.shadow, 0.9)}${isNewest ? `, 0 0 ${(30 + 36 * pulse).toFixed(0)}px ${alpha(c.active, 0.18 + 0.5 * pulse)}` : ''}`,
            filter: landed && lin < 1 ? `blur(${((1 - EASE.out(lin)) * 8).toFixed(2)}px)` : undefined,
            opacity: ghost ? 1 : Math.min(1, lin * 2.2),
            transform: landed ? `translateY(${((1 - p) * 44).toFixed(2)}px) scale(${(0.82 + 0.18 * p).toFixed(4)})` : undefined, transformOrigin: '30% 50%',
          }}>
            {check ? (
              <div style={{
                width: 52, height: 52, borderRadius: 14, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box',
                border: `3px solid ${box > 0 ? box_ : alpha(c.ink3, 0.55)}`, background: alpha(box_, (c.white ? 1 : 0.92) * box),
              }}>{box > 0 && <Tick k={tick} color={c.bg[1]} />}</div>
            ) : (
              <div style={{
                width: 64, flex: 'none', fontFamily: FONT.mono, fontSize: 52, fontWeight: 700, color: ghost ? alpha(c.ink3, 0.6) : c.activeText, textAlign: 'center',
                transform: landed ? `scale(${(0.72 + 0.28 * pNo).toFixed(4)})` : undefined,
              }}>{it.icon === 'fire' && !ghost
                ? <svg width={54} height={54} viewBox="0 0 24 24" style={{ verticalAlign: 'middle' }}><path d={FIRE} fill={c.white ? c.active : '#e2c43c'} fillRule="evenodd" /></svg>
                : no}</div>
            )}
            {landed && (
              <>
                <div style={{ fontFamily: FONT.sans, fontSize: check ? 46 : 60, fontWeight: 650, letterSpacing: '-0.015em', color: c.ink, whiteSpace: 'nowrap' }}>{it.title}</div>
                {it.gist && (
                  <div style={{ marginLeft: 'auto', fontFamily: FONT.sans, fontSize: 40, fontWeight: 450, color: c.ink2, whiteSpace: 'nowrap', opacity: ramp(f, it.at + 4, 16, EASE.out), transform: `translateX(${((1 - ramp(f, it.at + 4, 16, EASE.out)) * 14).toFixed(2)}px)` }}>{it.gist}</div>
                )}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
};
