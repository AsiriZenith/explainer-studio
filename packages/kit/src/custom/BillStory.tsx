// BillStory: a shop front (awning, window, the bot's chat inside) and a printer that lets the bills out, one per day. For every lesson about cost.
// The answers are orange (Claude wrote them); questions and bills are not. A bill is not a failure, so nothing is rose.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { BILL, PRINT_F, SHOP, SHOP_MOVE_F, billDiff, billWindows, type BillStoryProps } from './billModel';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { fmtInt } from './officeModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => billWindows(props as unknown as BillStoryProps);
const LINE_W = [1, 0.92, 0.97, 0.7, 0.88, 0.6];

export const BillStory: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as BillStoryProps, f = useCurrentFrame(), c = usePalette(), enter = ramp(f, 0, 18, EASE.out), S = SHOP, inner = S.x + 40, n = 10, step = (S.w + 40) / n;
  const cut = p.shrink ? ramp(f, p.shrink.at, 30, EASE.smooth) : 0, note = p.note ? ramp(f, p.note.at, 18, EASE.out) : 0, short = p.shrink ? ramp(f, p.shrink.textAt, 16, EASE.out) : 0;
  // the shop stands alone in the middle until the first bill arrives
  const dx = (960 - S.x - S.w / 2) * (1 - ramp(f, p.bills[0].at - SHOP_MOVE_F, SHOP_MOVE_F, EASE.smooth));
  const pulse = Math.max(0, ...p.pulses.map((a) => bump(f, a, 40)));
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: enter }}>
        <path d={`M 60 ${S.y + S.h} H 1860`} stroke={c.ink3} strokeWidth={5} {...ROUND} />
        <g transform={`translate(${dx.toFixed(2)} 0)`}>
        <rect x={S.x} y={S.y + 40} width={S.w} height={S.h - 40} rx={10} fill={c.surface} stroke={c.structure} strokeWidth={6} />
        {/* the awning: stripes with round ends */}
        {Array.from({ length: n }, (_, i) => { const x = S.x - 20 + i * step; return <path key={i} d={`M ${x} ${S.y} H ${x + step} V ${S.y + S.awning} A ${step / 2} 28 0 0 1 ${x} ${S.y + S.awning} Z`} fill={i % 2 ? c.soft : mixHex(c.structure, c.surface, 0.45)} stroke={c.structure} strokeWidth={5} {...ROUND} />; })}
        <SvgText x={S.x + S.w / 2} y={S.y + 48} size={S.title} weight={700} fill={c.ink}>{p.shop}</SvgText>
        {p.chats.map((q, i) => {
          const y = S.chatY + i * S.rowH, k = ramp(f, q.at, 14, EASE.out), a = ramp(f, q.at + 14, 14, EASE.out), full = q.lines * S.line + 36, h = lerp(full, Math.ceil(q.lines * (p.shrink?.keep ?? 1)) * S.line + 36, cut), ay = y + 66, right = S.x + S.w - 40;
          return (
            <g key={i}>
              <g opacity={k}><rect x={right - 290} y={y - 14} width={290} height={62} rx={20} fill={c.user} /><path d={`M ${right - 262} ${y + 17} h ${i ? 226 : 180}`} stroke={c.ink} strokeWidth={9} {...ROUND} opacity={0.85} /></g>
              <g opacity={a}>
                <rect x={inner} y={ay} width={S.bubbleW} height={h} rx={22} fill={c.claudeSoft} stroke={c.claude} strokeWidth={5} />
                {Array.from({ length: q.lines }, (_, j) => { const w = ramp(f, q.at + 18 + j * 5, 14, EASE.out), gone = j >= q.lines * (p.shrink?.keep ?? 1) ? 1 - Math.min(1, cut * 2) : 1; return <path key={j} d={`M ${inner + 32} ${ay + 18 + (j + 0.5) * S.line} h ${(S.bubbleW - 64) * LINE_W[(j + i) % LINE_W.length] * w}`} stroke={c.claudeText} strokeWidth={9} {...ROUND} opacity={0.9 * gone * Math.min(1, w * 4)} />; })}
              </g>
            </g>
          );
        })}
        {p.likes.map((a, i) => { const t = (f - a) / 50, x = inner + S.bubbleW + 70 + (i % 2) * 70; return t <= 0 || t >= 1 ? null : <path key={i} transform={`translate(${x} ${520 - 110 * EASE.out(t)}) scale(2.1)`} d="M 0 9 C -14 -1 -9 -13 0 -6 C 9 -13 14 -1 0 9 Z" fill={c.activeHi} opacity={Math.min(1, 5 * t, 3 * (1 - t))} />; })}
        {p.note && note > 0.01 && (() => { const w = interWidth(p.note.text, 42, 700) + 44, x = S.x + S.w - w - 24, y = 424; return ( // Maya's instruction to the bot, pinned on the window
          <g opacity={note} transform={`translate(0 ${(1 - note) * -40})`}><rect x={x} y={y} width={w} height={96} rx={14} fill={c.activeSoft} stroke={c.active} strokeWidth={5} /><circle cx={x + w / 2} cy={y} r={10} fill={c.active} /><SvgText x={x + w / 2} y={y + 50} size={42} weight={700} fill={c.ink} halo={false}>{p.note.text}</SvgText></g>
        ); })()}
        {p.shrink && short > 0.01 && <g opacity={short}><SvgText x={S.x + S.w - 184} y={712} size={40} weight={700} fill={c.claudeText} halo={false}>{p.shrink.text}</SvgText></g>}
        </g>
        {p.bills.map((b, i) => {
          const x = BILL.x[i], k = ramp(f, b.at, PRINT_F, EASE.smooth), amount = ramp(f, b.amountAt, 26, EASE.out), from = i ? p.bills[i - 1].dollars : 0, h = BILL.h * k, y = BILL.slotY + 26, id = `bill${i}`, teeth = 10, tw = BILL.w / teeth;
          return (
            <g key={i}>
              <clipPath id={id}><rect x={x - 10} y={y} width={BILL.w + 20} height={BILL.h + 40} /></clipPath>
              <g clipPath={`url(#${id})`}>
                {k > 0.01 && (
                  <g transform={`translate(0 ${h - BILL.h})`}>
                    <path d={`M ${x} ${y} V ${y + BILL.h} ${Array.from({ length: teeth }, () => `l ${tw / 2} 18 l ${tw / 2} -18`).join(' ')} V ${y} Z`} fill={c.ink} />
                    <SvgText x={x + BILL.w / 2} y={y + 74} size={BILL.title} weight={700} fill={c.bg[2]} halo={false}>{b.title}</SvgText>
                    <path d={`M ${x + 36} ${y + 130} H ${x + BILL.w - 36} M ${x + 36} ${y + 330} H ${x + BILL.w - 36}`} stroke={c.bg[2]} strokeWidth={5} strokeDasharray="14 12" />
                    {[0, 1, 2].map((j) => <path key={j} d={`M ${x + 40} ${y + 180 + j * 50} h ${[150, 120, 170][j]} M ${x + BILL.w - 110} ${y + 180 + j * 50} h 70`} stroke={c.bg[0]} strokeWidth={9} opacity={0.4} {...ROUND} />)}
                    <SvgText x={x + BILL.w / 2} y={y + 404} size={BILL.amount * (1 + 0.06 * pulse)} weight={700} mono fill={c.bg[2]} opacity={Math.min(1, amount * 3)} halo={false}>{`$${fmtInt(lerp(from, b.dollars, amount))}`}</SvgText>
                  </g>
                )}
              </g>
              <rect x={x - 18} y={BILL.slotY - 22} width={BILL.w + 36} height={50} rx={14} fill={c.soft} stroke={mixHex(c.structure, c.active, bump(f, b.at, PRINT_F + 10))} strokeWidth={6} opacity={i ? ramp(f, b.at - 8, 12, EASE.out) : ramp(f, p.bills[0].at - 14, 12, EASE.out)} />
            </g>
          );
        })}
        {p.diff && f >= p.diff.at && (() => { const k = ramp(f, p.diff.at, 20, EASE.out), d = billDiff(p), a = BILL.x[0] + BILL.w / 2, b = BILL.x[1] + BILL.w / 2, y = 742; return (
          <g opacity={k}><path d={`M ${a} ${y - 8} V ${y + 26} H ${lerp(a, b, k)} V ${y - 8}`} fill="none" stroke={c.active} strokeWidth={6} {...ROUND} /><SvgText x={(a + b) / 2} y={y + 72} size={60} weight={700} fill={c.activeHi} halo={false}>{`only ${d < 0 ? '−' : '+'}$${fmtInt(Math.abs(d))}`}</SvgText></g>
        ); })()}
        {p.label && <SvgText x={1824} y={92} size={34} weight={600} anchor="end" fill={c.ink2} halo={false}>{p.label}</SvgText>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
