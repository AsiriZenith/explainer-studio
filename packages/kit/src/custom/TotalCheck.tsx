// TotalCheck: an invoice with a price before tax and a price after tax. The form holds the wrong one, in perfect shape. A few lines of normal code add the prices up and find it.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { CodeBot } from './bankThings';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { TOTAL, invoiceSum, sumText, type TotalCheckProps } from './formModel';
import { Badge } from './hotelThings';
import { frameWindows } from './keyModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props, 34);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const TotalCheck: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as TotalCheckProps, f = useCurrentFrame(), c = usePalette(), I = TOTAL.paper, B = TOTAL.box, H = TOTAL.check, s = invoiceSum(p), cream = creamOf(c), dark = c.bg[2], k0 = ramp(f, p.at, 20, EASE.out), rows = [...p.items.map((x) => ({ n: x.name, v: x.price, at: p.at, sum: true, key: false })), { n: p.words.before, v: s.before, at: p.beforeAt, sum: false, key: true }, { n: p.words.tax, v: p.tax, at: p.at, sum: true, key: false }, { n: p.words.after, v: s.after, at: p.afterAt, sum: false, key: true }], rh = 104, y0 = I.y + 188, picked = rows.findIndex((r) => r.key && r.v === p.pick.value);
  const fly = soft(f, p.pick.at, 30), shape = ramp(f, p.shape.at, 14, EASE.overshoot), wrong = ramp(f, p.wrong.at, 14, EASE.overshoot), ck = ramp(f, p.check.at, 20, EASE.out), sum = sumText(p), typed = sum.slice(0, Math.round(sum.length * ramp(f, p.check.sumAt + 8, 44, EASE.linear))), diff = ramp(f, p.check.totalAt, 14, EASE.overshoot), yr = ramp(f, p.year.at, 16, EASE.out), yok = ramp(f, p.year.at + 26, 14, EASE.overshoot), found = soft(f, p.findAt, 24), fixed = found > 0.5, no = wrong * (1 - found), v = fixed ? s.after : p.pick.value, low = 219 * (1 - soft(f, p.check.at - 14, 26)), vx = B.x + 622, vy = B.y + B.h / 2 + 2 + low, add = bump(f, p.check.sumAt, 80);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {/* the invoice */}
        <g opacity={k0} transform={`translate(${(-70 * (1 - k0)).toFixed(2)} 0)`} {...ROUND}><path d={`M ${I.x} ${I.y + 20} Q ${I.x} ${I.y} ${I.x + 20} ${I.y} H ${I.x + I.w - 20} Q ${I.x + I.w} ${I.y} ${I.x + I.w} ${I.y + 20} V ${I.y + I.h - 26} ${Array.from({ length: 10 }, () => `l ${-I.w / 20} 26 l ${-I.w / 20} -26`).join(' ')} Z`} fill={cream} stroke={c.structure} strokeWidth={7} /><rect x={I.x + 36} y={I.y + 40} width={212} height={68} rx={14} fill={c.structure} /><SvgText x={I.x + 142} y={I.y + 76} size={44} weight={700} fill="#ffffff" halo={false}>Invoice</SvgText>{bump(f, p.year.at, 90) > 0.01 && <rect x={I.x + 286} y={I.y + 40} width={I.w - 308} height={68} rx={14} fill={mixHex(cream, c.active, 0.55)} opacity={bump(f, p.year.at, 90)} />}<SvgText x={I.x + I.w - 36} y={I.y + 76} size={40} weight={700} anchor="end" fill={dark} opacity={0.75} halo={false}>{p.year.date}</SvgText>
          {rows.map((r, i) => { const y = y0 + i * rh, hot = Math.max(r.key ? bump(f, r.at, 60) : 0, r.sum ? add : 0, i === picked ? bump(f, p.pick.at - 6, 40) : 0, r.v === s.after && r.key ? Math.max(bump(f, p.check.totalAt, 60), bump(f, p.findAt, 60)) : 0), key = r.key ? ramp(f, r.at, 14, EASE.out) : 1; return <g key={r.n}>{r.key && <path d={`M ${I.x + 36} ${y - rh / 2 + 4} h ${I.w - 72}`} stroke={dark} strokeWidth={4} opacity={0.35} />}{hot > 0.01 && <rect x={I.x + 22} y={y - 45} width={I.w - 44} height={90} rx={16} fill={mixHex(cream, c.active, 0.55)} opacity={hot} />}<SvgText x={I.x + 44} y={y + 2} size={I.size} weight={700} anchor="start" fill={dark} opacity={r.key ? 0.45 + 0.55 * key : 0.75} halo={false}>{r.n}</SvgText><SvgText x={I.x + I.w - 44} y={y + 2} size={I.size + (r.key ? 6 : 0)} weight={700} anchor="end" fill={dark} opacity={r.key ? 0.45 + 0.55 * key : 0.75} halo={false}>{`$${r.v}`}</SvgText></g>; })}</g>
        {/* the form */}
        <g opacity={k0} transform={`translate(${(70 * (1 - k0)).toFixed(2)} ${low.toFixed(2)})`}><rect x={B.x} y={B.y} width={B.w} height={B.h} rx={28} fill={cream} stroke={c.structure} strokeWidth={7} /><SvgText x={B.x + 48} y={B.y + B.h / 2 + 2} size={72} weight={700} anchor="start" fill={dark} halo={false}>total</SvgText><rect x={B.x + 270} y={B.y + 48} width={420} height={B.h - 96} rx={20} fill="#ffffff" stroke={no > 0.4 ? c.fail : mixHex(c.structure, c.active, found)} strokeWidth={9} strokeDasharray={no > 0.4 ? '20 14' : undefined} /></g>
        {fly > 0.01 && <SvgText x={lerp(I.x + I.w - 44, vx + 6, fly)} y={lerp(y0 + picked * rh, vy, fly) - 70 * Math.sin(Math.PI * fly)} size={lerp(58, 122, fly)} weight={700} anchor="end" fill={dark} opacity={Math.abs(1 - 2 * found)} halo={false}>{`$${v}`}</SvgText>}
        {[[shape, p.shape.text, true, 0], [wrong, p.wrong.text, fixed, 1]].map(([k, t, ok, i]) => (k as number) > 0.01 && <g key={i as number} opacity={Math.min(1, k as number)}><Badge x={B.x + 758} y={B.y + low + 80 + 104 * (i as number)} is={ok ? 'ok' : 'fail'} k={k as number} r={36} /><SvgText x={B.x + 812} y={B.y + low + 82 + 104 * (i as number)} size={50} weight={700} anchor="start" fill={dark} halo={false}>{t as string}</SvgText></g>)}
        {/* a few lines of normal code */}
        {ck > 0.01 && <g opacity={ck} transform={`translate(0 ${(40 * (1 - ck)).toFixed(2)})`}><rect x={H.x} y={H.y} width={H.w} height={H.h} rx={28} fill={c.surface} stroke={mixHex(c.structure, c.activeHi, bump(f, p.code.at, 80))} strokeWidth={7} /><CodeBot x={H.x + 156} y={H.y + 112} s={0.74} hot={Math.max(add, bump(f, p.year.at, 60), bump(f, p.code.at, 80), bump(f, p.findAt, 50))} /><SvgText x={H.x + 156} y={H.y + 346} size={46} weight={700} fill={c.ink2} halo={false}>{p.check.name}</SvgText>
          <SvgText x={H.x + 316} y={H.y + 92} size={H.size} weight={700} mono anchor="start" fill={c.ink} halo={false}>{typed}</SvgText>
          {diff > 0.01 && <g opacity={Math.min(1, diff)}><SvgText x={H.x + 316} y={H.y + 196} size={52} weight={700} anchor="start" fill={fixed ? c.activeHi : c.fail} halo={false}>{fixed ? `form says ${s.after}` : `but the form says ${p.pick.value}`}</SvgText><Badge x={H.x + H.w - 66} y={H.y + 194} is={fixed ? 'ok' : 'fail'} k={diff} r={42} /></g>}
          {yr > 0.01 && <g opacity={yr}><path d={`M ${H.x + 316} ${H.y + 256} H ${H.x + H.w - 36}`} stroke={c.structure} strokeWidth={4} opacity={0.6} /><SvgText x={H.x + 316} y={H.y + 324} size={52} weight={700} anchor="start" fill={c.ink} halo={false}>{`year ${p.year.value}: possible`}</SvgText><Badge x={H.x + H.w - 66} y={H.y + 322} is="ok" k={yok} r={42} /></g>}</g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
