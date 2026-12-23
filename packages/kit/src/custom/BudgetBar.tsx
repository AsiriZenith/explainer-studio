// BudgetBar: max_tokens as one bar at true scale. Thinking fills it first, then the answer. Then the limit moves in: the same thinking takes everything,
// and there is no room for the answer. Whether it fits is computed (effortModel).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { BUDGET, budgetWindows, budgetX, type BudgetBarProps } from './effortModel';
import { Cross, ROUND, bump, lerp } from './flowShared';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => budgetWindows(props as unknown as BudgetBarProps);
const nf = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export const BudgetBar: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as BudgetBarProps, f = useCurrentFrame(), c = usePalette(), B = BUDGET, s = p.small;
  const shrink = ramp(f, s.at, B.slide, EASE.smooth), lim = lerp(p.limit, s.limit, shrink), W = budgetX(p, lim), empty = ramp(f, s.at - 14, 14, EASE.swift), second = f >= s.at;
  const fillT = second ? ramp(f, s.fillAt, B.fill, EASE.smooth) * Math.min(p.thinking.tokens, s.limit) : ramp(f, p.thinking.at, B.fill, EASE.smooth) * p.thinking.tokens * (1 - empty), ans = second ? 0 : ramp(f, p.answer.at, 24, EASE.smooth) * p.answer.tokens * (1 - empty);
  const lost = ramp(f, s.lostAt, 22, EASE.out), hot = Math.max(0, ...p.pulses.map((a) => bump(f, a, 44))), lk = ramp(f, p.limitAt, 18, EASE.out), paid = ramp(f, p.paid.at, 20, EASE.out) * (1 - empty), wT = budgetX(p, fillT), wA = budgetX(p, ans), total = p.thinking.tokens + p.answer.tokens, aw = budgetX(p, p.answer.tokens), y = B.y;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: ramp(f, 0, 18, EASE.out) }}>
        <g opacity={0.35 + 0.65 * lk}><SvgText x={B.x + 4} y={y - 66} size={52} weight={700} mono anchor="start" fill={mixHex(c.ink, c.activeHi, Math.max(hot, bump(f, s.at, 50)))} halo={false}>{`${p.param} = ${second && shrink > 0.99 ? s.limit : Math.round(lim / 100) * 100}`}</SvgText></g>
        <rect x={B.x} y={y} width={W} height={B.h} rx={24} fill={c.surface} stroke={c.structure} strokeWidth={6} />
        {wT > 6 && <g>
          <rect x={B.x + 6} y={y + 6} width={Math.max(0, wT - 12)} height={B.h - 12} rx={18} fill={c.claudeSoft} stroke={c.claude} strokeWidth={4} />
          {wT > 420 && <><SvgText x={B.x + wT / 2} y={y + 100} size={54} weight={700} fill={c.claudeText} halo={false}>thinking</SvgText><SvgText x={B.x + wT / 2} y={y + 168} size={44} weight={700} fill={c.ink} halo={false}>{`${nf(fillT)} tokens`}</SvgText></>}
        </g>}
        {wA > 6 && <g><rect x={B.x + wT} y={y + 6} width={Math.max(0, wA - 6)} height={B.h - 12} rx={18} fill={c.claude} />{wA > aw * 0.9 && <><SvgText x={B.x + wT + aw / 2 - 3} y={y + 100} size={48} weight={700} fill={c.bg[2]} halo={false}>answer</SvgText><SvgText x={B.x + wT + aw / 2 - 3} y={y + 168} size={44} weight={700} fill={c.bg[2]} halo={false}>{nf(ans)}</SvgText></>}</g>}
        {/* the edge of the limit */}
        <path d={`M ${B.x + W} ${y - 34} V ${y + B.h + 34}`} stroke={mixHex(c.ink, c.activeHi, bump(f, s.at, 60))} strokeWidth={10} {...ROUND} />
        {paid > 0.01 && <g opacity={paid}><path d={`M ${B.x + 8} ${y + B.h + 34} v 26 H ${B.x + 8 + (budgetX(p, total) - 16) * paid} v -26`} fill="none" stroke={c.ink} strokeWidth={6} {...ROUND} /><SvgText x={B.x + budgetX(p, total) / 2} y={y + B.h + 112} size={52} weight={700} fill={c.ink} halo={false}>{`${nf(total * paid)} ${p.paid.text}`}</SvgText></g>}
        {lost > 0.01 && (() => { const x = B.x + budgetX(p, s.limit) + 60 + (1 - lost) * -50; return (
          <g opacity={lost}>
            <rect x={x} y={y + 6} width={aw + 60} height={B.h - 12} rx={18} fill="none" stroke={c.fail} strokeWidth={6} strokeDasharray="20 14" />
            <SvgText x={x + (aw + 60) / 2} y={y + 92} size={48} weight={700} fill={c.ink2} halo={false}>answer</SvgText><Cross x={x + (aw + 60) / 2} y={y + 172} s={1.4} w={11} />
            <SvgText x={x + aw + 110} y={y + 98} size={44} weight={600} mono anchor="start" fill={c.ink} halo={false}>stop_reason:</SvgText><SvgText x={x + aw + 110} y={y + 166} size={48} weight={700} mono anchor="start" fill={c.fail} halo={false}>{`"${s.reason}"`}</SvgText>
          </g>); })()}
        <SvgText x={1824} y={y - 62} size={34} weight={600} anchor="end" fill={c.ink2} halo={false}>{p.label}</SvgText>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
