// KeepList: your own instructions for a summary. Each part that is spoken lights up in the text and lands as a line on the note; what nobody needs falls into a basket.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { monoWidth } from '../theme/textWidth';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { Clerk } from './hotelThings';
import { frameWindows } from './keyModel';
import { KEEP, keepCodeH, partSpots, type KeepListProps } from './sessionModel';
import { KeepSign } from './sessionThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props);

export const KeepList: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as KeepListProps, f = useCurrentFrame(), c = usePalette(), K = KEEP, C = K.code, N = K.note, B = K.bin, cream = creamOf(c), dark = c.bg[2];
  const ck = ramp(f, p.code.at, 20, EASE.out), nk = ramp(f, p.note.at, 20, EASE.out), ak = ramp(f, p.api.at, 18, EASE.out), bk = ramp(f, p.go.at, 18, EASE.out), h = keepCodeH(p.code.lines.length), y = (i: number) => C.y + C.pad + C.size / 2 + i * C.line, u = monoWidth('x', C.size), x0 = C.x + 50, last = p.keep.reduce((b, k, j) => (f >= k.at ? j : b), -1), going = f >= p.go.at;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={ck} transform={`translate(0 ${(-30 * (1 - ck)).toFixed(2)})`} style={{ fontVariantLigatures: 'none' }}><rect x={C.x} y={C.y} width={C.w} height={h} rx={24} fill={c.surface} stroke={c.structure} strokeWidth={6} />
          {p.keep.map((q, j) => { const k = ramp(f, q.at, 14, EASE.out) * (j === last && !going ? 1 : 0.45); return partSpots(p.code.lines, q.part).map((s) => <rect key={`${j}-${s.line}`} x={x0 + s.from * u - 8} y={y(s.line) - 29} width={s.len * u + 16} height={58} rx={12} fill={c.activeSoft} stroke={c.active} strokeWidth={j === last && !going ? 5 : 0} opacity={k} />); })}
          {p.code.lines.map((l, i) => <SvgText key={i} x={x0} y={y(i) + 2} size={C.size} weight={600} mono anchor="start" fill={c.code.string} halo={false}><tspan xmlSpace="preserve" style={{ whiteSpace: 'pre' }}>{l}</tspan></SvgText>)}</g>
        {/* the API writes the summary */}
        <Clerk x={lerp(K.claude.first, K.claude.x, ramp(f, p.go.at - 16, 26, EASE.smooth))} y={K.claude.y + 26 * (1 - ak)} s={K.claude.s} m={1} opacity={ak} look={going ? 0.4 : 1} />
        <g opacity={nk} transform={`translate(${(60 * (1 - nk)).toFixed(2)} 0)`} {...ROUND}><rect x={N.x} y={N.y} width={N.w} height={N.h} rx={22} fill={cream} stroke={c.structure} strokeWidth={7} /><SvgText x={N.x + N.w / 2} y={N.y + N.head / 2 + 6} size={48} weight={700} fill={mixHex(c.structure, dark, 0.4)} halo={false}>{p.note.title}</SvgText><path d={`M ${N.x + 40} ${N.y + N.head} h ${N.w - 80}`} stroke={c.structure} strokeWidth={5} />
          {p.keep.map((q, j) => { const k = ramp(f, q.at + 10, 18, EASE.out), yy = N.y + N.head + 52 + j * N.row; return k <= 0.01 ? <path key={j} d={`M ${N.x + 60} ${yy + 24} h ${N.w - 120}`} stroke={dark} strokeWidth={4} strokeDasharray="4 16" opacity={0.3} /> : <g key={j} opacity={k} transform={`translate(0 ${(-26 * (1 - k)).toFixed(2)})`}><rect x={N.x + 18} y={yy - 45} width={N.w - 36} height={90} rx={16} fill={c.active} opacity={0.3 * bump(f, q.at + 10, 60)} /><KeepSign x={N.x + 72} y={yy} s={1.08} icon={q.icon} /><SvgText x={N.x + 130} y={yy + 3} size={N.size} weight={700} anchor="start" fill={dark} halo={false}>{q.text}</SvgText></g>; })}</g>
        {/* what may go */}
        {bk > 0.01 && <g opacity={bk}><path d={`M ${B.x - B.w / 2} ${B.base - B.h} L ${B.x - B.w / 2 + 34} ${B.base} H ${B.x + B.w / 2 - 34} L ${B.x + B.w / 2} ${B.base - B.h}`} fill={mixHex(c.structure, c.bg[2], 0.7)} stroke="none" />{p.go.items.map((q, j) => { const k = ramp(f, q.at + 40, 12, EASE.out), x = B.x + (j - 1) * 84; return k > 0.01 && <g key={j} opacity={k} transform={`translate(${x} ${B.base - B.h + 26 + (j % 2 ? -12 : 6)}) rotate(${[-14, 9, 20][j]})`} {...ROUND}><path d="M -46 -30 L -8 -44 L 38 -34 L 50 6 L 30 44 L -24 46 L -50 14 Z" fill={mixHex(cream, c.ink3, 0.35)} stroke={c.ink3} strokeWidth={5} /><path d="M -26 -12 L 6 -20 L 22 2 M -20 20 L 14 24" fill="none" stroke={dark} strokeWidth={5} opacity={0.4} /></g>; })}</g>}
        {p.go.items.map((q, j) => { const k = ramp(f, q.at, 14, EASE.out), t = ramp(f, q.at + 22, 26, EASE.smooth), yy = lerp(K.go.y + 30, B.base - 90, t); return k <= 0.01 || t >= 1 ? null : <g key={q.text} opacity={k * (1 - Math.max(0, t * 3 - 2))} transform={`translate(${K.go.x} ${yy.toFixed(2)}) scale(${lerp(1, 0.55, t).toFixed(4)}) rotate(${(j % 2 ? 8 : -8) * t})`} {...ROUND}><rect x={-K.go.w / 2} y={-K.go.h / 2} width={K.go.w} height={K.go.h} rx={16} fill={mixHex(cream, c.ink3, 0.35)} stroke={c.ink3} strokeWidth={5} /><SvgText x={0} y={2} size={K.go.size} weight={700} fill={dark} halo={false}>{q.text}</SvgText></g>; })}
        {bk > 0.01 && <g opacity={bk} {...ROUND}><path d={`M ${B.x - B.w / 2 + 14} ${B.base - B.h + 86} H ${B.x + B.w / 2 - 14} L ${B.x + B.w / 2 - 34} ${B.base} H ${B.x - B.w / 2 + 34} Z`} fill={mixHex(c.structure, c.bg[2], 0.55)} /><path d={`M ${B.x - B.w / 2} ${B.base - B.h} L ${B.x - B.w / 2 + 34} ${B.base} H ${B.x + B.w / 2 - 34} L ${B.x + B.w / 2} ${B.base - B.h} Z`} fill="none" stroke={c.structure} strokeWidth={8} /><SvgText x={B.x} y={B.base - 64} size={44} weight={700} fill={c.ink} halo={false}>{p.go.title}</SvgText></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
