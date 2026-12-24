// TwoPrompts: a shop with its emails, a first prompt that asks for something "good", three questions about it, and a second prompt in four parts. No magic word; at the end the signs become numbers.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { TWO, TWO_LARGE, type TwoPromptsProps } from './cakeModel';
import { Mail, PartSign } from './cakeThings';
import { mixHex } from './color';
import { Bakery, SignText } from './doorThings';
import { Cross, ROUND, bump, lerp } from './flowShared';
import { Person } from './hotelThings';
import { interWidth, wrapInter } from '../theme/textWidth';
import { Bicycle } from './vehicles';
import { frameWindows } from './keyModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const TwoPrompts: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as TwoPromptsProps, f = useCurrentFrame(), c = usePalette(), T = TWO, L = T.left, R = T.right, H = T.head;
  const shop = ramp(f, p.shop.at, 20, EASE.out) * (1 - soft(f, p.shop.until - 10, 20)), fk = ramp(f, p.first.at, 20, EASE.out), typed = Math.round(p.first.text.length * ramp(f, p.first.writeAt, 38, EASE.linear)), steps = soft(f, p.stepsAt, 40), sk = ramp(f, p.second.at, 22, EASE.out), old = soft(f, p.second.at, 24), asksOut = soft(f, p.wand.at - 14, 16), wand = ramp(f, p.wand.at, 18, EASE.out) * (1 - soft(f, p.colleague.at - 12, 14)), no = ramp(f, p.wand.noAt, 12, EASE.out), col = ramp(f, p.colleague.at, 20, EASE.out), num = soft(f, p.numbersAt, 18);
  const lw = lerp(1000, L.w, old), lx = lerp(460, L.x, old), first = wrapInter(p.first.text, T.first.size, L.w - 70, 700), rowH = (R.h - H.h) / 4, fail = Math.max(0, ...p.asks.map((a) => ramp(f, a.at, 14, EASE.out)));
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {shop > 0.01 && <g opacity={shop}><path d="M 96 864 H 1824" stroke={c.ink2} strokeWidth={8} strokeLinecap="round" /><Bakery x={1040} y={172} sign={<SignText name={p.shop.name} />} loaves={0} /><g transform="translate(1238 606) scale(0.82)"><Bicycle color={c.ink} /></g>
          {p.shop.mails.map((a, i) => { const t = soft(f, a, 40), k = ramp(f, a, 8, EASE.out) * (1 - ramp(f, a + 34, 8, EASE.out)); return <Mail key={i} x={lerp(180, 1520, t)} y={560 - 120 * i - 150 * Math.sin(Math.PI * t)} s={1.5 - 0.5 * t} turn={-14 + 22 * t} opacity={k} hot={0.6} />; })}</g>}
        {fk > 0.01 && <g opacity={fk * (1 - 0.35 * old)} transform={`translate(${(lx + lw / 2).toFixed(2)} ${L.y}) scale(${lerp(TWO_LARGE, 1, old).toFixed(4)}) translate(${(-lx - lw / 2).toFixed(2)} ${-L.y})`}><rect x={lx} y={L.y} width={lw} height={L.h} rx={26} fill={c.surface} stroke={fail > 0.4 && old < 0.5 ? c.fail : c.structure} strokeWidth={6} strokeDasharray={fail > 0.4 && old < 0.5 ? '22 15' : undefined} /><path d={`M ${lx} ${L.y + H.h} h ${lw}`} stroke={c.structure} strokeWidth={5} /><SvgText x={lx + 36} y={L.y + H.h / 2 + 2} size={H.size} weight={700} anchor="start" fill={c.ink2} halo={false}>{p.first.title}</SvgText>
          {first.map((l, i) => { const y = L.y + H.h + (L.h - H.h) / 2 + (i - (first.length - 1) / 2) * T.first.line, x0 = lx + lw / 2 - interWidth(l, T.first.size, 700) / 2, at = l.split(' ').indexOf(p.first.word); const before = at > 0 ? `${l.split(' ').slice(0, at).join(' ')} ` : '', w = interWidth(p.first.word, T.first.size, 700); return <g key={i}>{at >= 0 && fail > 0.01 && <rect x={x0 + interWidth(before, T.first.size, 700) - 6} y={y - 38} width={w + 12} height={76} rx={14} fill={mixHex(c.surface, c.fail, 0.35)} stroke={c.fail} strokeWidth={4} opacity={fail} />}<SvgText x={x0} y={y + 2} size={T.first.size} weight={700} anchor="start" fill={c.ink} halo={false}>{l.slice(0, Math.max(0, typed - first.slice(0, i).reduce((a, q) => a + q.length + 1, 0)))}</SvgText></g>; })}</g>}
        {p.asks.map((a, i) => { const k = ramp(f, a.at, 16, EASE.overshoot) * (1 - asksOut), w = interWidth(a.text, T.ask.size, 700) + 84, x = lerp([520, 960, 1400][i], L.x + L.w / 2, old), y = lerp([700, 796, 700][i], T.ask.y + T.ask.h / 2 + i * T.ask.step, old); return k <= 0.01 ? null : <g key={i} opacity={Math.min(1, k)} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${((0.8 + 0.2 * k) * lerp(1.3, 1, old)).toFixed(3)})`}><rect x={-w / 2} y={-T.ask.h / 2} width={w} height={T.ask.h} rx={T.ask.h / 2} fill={c.surface} stroke={c.fail} strokeWidth={5} strokeDasharray="16 12" /><SvgText x={0} y={3} size={T.ask.size} weight={700} fill={c.ink} halo={false}>{a.text}</SvgText></g>; })}
        {wand > 0.01 && <g opacity={wand} transform={`translate(${L.x + L.w / 2} 690) rotate(${(-10 + 8 * Math.sin(f / 12) * (1 - no)).toFixed(2)})`} stroke={c.ink} strokeWidth={8} {...ROUND}><path d="M -110 90 L 60 -50" strokeWidth={30} /><path d="M 26 -22 L 60 -50" stroke={c.bg[2]} strokeWidth={16} /><path d="M 104 -140 L 116 -106 L 152 -104 L 124 -82 L 134 -48 L 104 -68 L 74 -48 L 84 -82 L 56 -104 L 92 -106 Z" fill={c.code.keyword} strokeWidth={6} /></g>}
        {wand > 0.01 && no > 0.01 && <g opacity={wand * no}><circle cx={L.x + L.w / 2} cy={690} r={150} fill="none" stroke={c.ink2} strokeWidth={11} strokeDasharray="26 18" /><Cross x={L.x + L.w / 2 + 130} y={800} s={1.9} w={13} color={c.ink2} /></g>}
        {col > 0.01 && <g opacity={col}><Person x={L.x + L.w / 2} y={650} s={1.1} hair="dev" tone="b" happy={0.95} /></g>}
        {sk > 0.01 && <g opacity={sk} transform={`translate(${(60 * (1 - sk)).toFixed(2)} 0)`}><rect x={R.x} y={R.y} width={R.w} height={R.h} rx={26} fill={c.surface} stroke={c.active} strokeWidth={6} /><path d={`M ${R.x} ${R.y + H.h} h ${R.w}`} stroke={c.active} strokeWidth={5} /><SvgText x={R.x + 36} y={R.y + H.h / 2 + 2} size={H.size} weight={700} anchor="start" fill={c.ink2} halo={false}>{p.second.title}</SvgText>
          {steps > 0.01 && <path d={`M ${R.x + 84} ${R.y + H.h + rowH / 2} V ${lerp(R.y + H.h + rowH / 2, R.y + H.h + rowH * 3.5, steps)}`} stroke={c.active} strokeWidth={12} strokeLinecap="round" />}
          {p.second.parts.map((q, i) => { const k = ramp(f, q.at, 18, EASE.out), y = R.y + H.h + rowH * (i + 0.5), next = p.second.parts[i + 1]?.at ?? p.wand.at, hot = Math.max(k * (1 - ramp(f, next, 16, EASE.out)), bump(f, p.colleague.at + 9 * i, 44), bump(f, p.numbersAt + 8 * i, 44)), ls = wrapInter(q.text, T.part.size, T.part.text, 700); return k <= 0.01 ? null : <g key={i} opacity={k}><rect x={R.x + 12} y={y - rowH / 2 + 8} width={R.w - 24} height={rowH - 16} rx={18} fill={c.activeSoft} opacity={0.9 * hot} /><PartSign x={R.x + 84} y={y} sign={q.sign} no={{ n: i + 1, k: num }} s={0.9 + 0.12 * hot} />{ls.map((l, j) => <SvgText key={j} x={R.x + 166} y={y + (j - (ls.length - 1) / 2) * T.part.line + 2} size={T.part.size} weight={700} anchor="start" fill={c.ink} halo={false}>{l}</SvgText>)}</g>; })}</g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
