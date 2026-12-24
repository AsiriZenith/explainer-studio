// ReceiptProof: Claude talks in the app, and the receipt under it is filled line by line from your own database, never from Claude's sentence.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { RECEIPT, receiptWindows, sayLines, type ReceiptProofProps } from './bankModel';
import { interWidth } from '../theme/textWidth';
import { mixHex } from './color';
import { Check, ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Clerk } from './hotelThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => receiptWindows(props as unknown as ReceiptProofProps);

export const ReceiptProof: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ReceiptProofProps, f = useCurrentFrame(), c = usePalette(), A = RECEIPT.claude, P = RECEIPT.phone, B = RECEIPT.bubble, S = RECEIPT.slip, D = RECEIPT.data, most = (xs: number[]) => Math.max(0, ...xs.map((a) => bump(f, a, 50)));
  const ak = ramp(f, p.claude.at, 20, EASE.out), rk = ramp(f, p.receipt.at, 24, EASE.out), dk = ramp(f, p.data.at, 20, EASE.out), ah = most(p.claude.pulses), rh = most(p.receipt.pulses), L = sayLines(p.claude.says), rows = [...p.receipt.rows, p.receipt.status], last = rows.length - 1, h = S.head + rows.length * S.row + 50, dh = Math.max(most(p.data.pulses), ...rows.map((r) => bump(f, r.at, 34))), done = ramp(f, p.receipt.status.at + RECEIPT.fly, 14, EASE.out), paper = mixHex(c.ink, c.structure, 0.08), no = p.notFrom ? inOut(f, p.notFrom.at, p.notFrom.until) : 0, zig = Array.from({ length: 16 }, (_, i) => `l ${-S.w / 32} -18 l ${-S.w / 32} 18`).join(' ');
  const rowY = (i: number) => S.y + S.head + 34 + i * S.row + (i === last ? 14 : 0);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <rect x={P.x} y={P.y} width={P.w} height={P.h} rx={46} fill={c.surface} stroke={c.ink} strokeWidth={8} opacity={ak} /><path d={`M ${P.x + P.w / 2 - 46} ${P.y + 30} h 92`} stroke={c.ink2} strokeWidth={9} strokeLinecap="round" opacity={ak} />
        <Clerk x={A.x} y={A.y + (1 - ak) * 30 - 8 * ah} s={A.s + 0.05 * ah} m={1} look={1} opacity={ak} /><SvgText x={A.x} y={RECEIPT.name} size={RECEIPT.size} weight={700} fill={c.claudeText} opacity={ak} halo={false}>{p.claude.name}</SvgText>
        {(() => { const bh = L.length * B.line + 2 * B.pad; return <g opacity={ramp(f, p.claude.at + 12, 16, EASE.out)}><path d={`M ${B.x + 8} ${B.y + 34} L ${A.x + 132} ${A.y - 50} L ${B.x + 8} ${B.y + 84}`} fill={c.claudeSoft} stroke={c.claude} strokeWidth={5} {...ROUND} /><rect x={B.x} y={B.y} width={B.w} height={bh} rx={26} fill={mixHex(c.claudeSoft, c.claude, 0.2 * ah)} stroke={c.claude} strokeWidth={5 + 4 * ah} />{L.map((l, i) => <SvgText key={i} x={B.x + B.pad + 8} y={B.y + B.pad + (i + 0.5) * B.line} size={B.size} weight={700} anchor="start" fill={c.ink} halo={false}>{l}</SvgText>)}</g>; })()}
        {rk > 0.01 && <g opacity={rk} transform={`translate(0 ${((1 - rk) * 60).toFixed(2)})`}><path d={`M ${S.x} ${S.y + h} V ${S.y + 18} Q ${S.x} ${S.y} ${S.x + 18} ${S.y} H ${S.x + S.w - 18} Q ${S.x + S.w} ${S.y} ${S.x + S.w} ${S.y + 18} V ${S.y + h} ${zig} Z`} fill={paper} stroke={mixHex(c.structure, done > 0.4 ? c.ok : c.activeHi, Math.max(rh, done))} strokeWidth={6 + 5 * rh} strokeLinejoin="round" /><SvgText x={S.x + S.w / 2} y={S.y + 46} size={50} weight={700} fill={c.bg[2]} halo={false}>{p.receipt.title}</SvgText><path d={`M ${S.x + 34} ${S.y + S.head} h ${S.w - 68}`} stroke={c.ink3} strokeWidth={5} strokeDasharray="4 13" strokeLinecap="round" /></g>}
        {rows.map((r, i) => { const y = rowY(i) + 8, k = ramp(f, r.at, 12, EASE.out), u = ramp(f, r.at + 2, RECEIPT.fly, EASE.smooth), vx = S.x + S.w - 40 - (i === last ? 56 : 0), vw = interWidth(r.value, S.size, 700); return <g key={i}><SvgText x={S.x + 40} y={y} size={S.size} weight={600} anchor="start" fill={mixHex(c.bg[2], c.ink3, 0.35)} opacity={k} halo={false}>{r.label}</SvgText>
          {k > 0.01 && u < 1 && <g opacity={Math.min(1, 2 * k)} transform={`translate(${lerp(D.x, vx - vw / 2, u).toFixed(2)} ${(lerp(D.y + 190, y, u) - 40 * Math.sin(Math.PI * u)).toFixed(2)})`}><rect x={-vw / 2 - 24} y={-36} width={vw + 48} height={72} rx={18} fill={c.activeSoft} stroke={c.activeHi} strokeWidth={5} /><SvgText x={0} y={2} size={S.size} weight={700} fill={c.ink} halo={false}>{r.value}</SvgText></g>}
          {u >= 1 && <SvgText x={vx} y={y} size={S.size} weight={700} anchor="end" fill={c.bg[2]} halo={false}>{r.value}</SvgText>}{i === last && done > 0.01 && <g opacity={done}><circle cx={S.x + S.w - 58} cy={y} r={27} fill={c.bg[2]} /><Check x={S.x + S.w - 60} y={y + 2} s={0.85} w={7} /></g>}</g>; })}
        {dk > 0.01 && <g opacity={dk} transform={`translate(0 ${((1 - dk) * 30).toFixed(2)})`} stroke={mixHex(c.structure, c.activeHi, dh)} strokeWidth={8 + 3 * dh} fill={mixHex(mixHex(c.structure, c.bg[2], 0.62), c.activeSoft, dh)} {...ROUND}><path d={`M ${D.x - D.w / 2} ${D.y} V ${D.y + D.h} Q ${D.x - D.w / 2} ${D.y + D.h + 50} ${D.x} ${D.y + D.h + 50} T ${D.x + D.w / 2} ${D.y + D.h} V ${D.y} Z`} /><ellipse cx={D.x} cy={D.y} rx={D.w / 2} ry={48} />{[1, 2].map((i) => <path key={i} fill="none" d={`M ${D.x - D.w / 2} ${D.y + (i * D.h) / 3} Q ${D.x - D.w / 2} ${D.y + (i * D.h) / 3 + 50} ${D.x} ${D.y + (i * D.h) / 3 + 50} T ${D.x + D.w / 2} ${D.y + (i * D.h) / 3}`} />)}</g>}
        <SvgText x={D.x} y={RECEIPT.name} size={RECEIPT.size} weight={700} fill={c.activeHi} opacity={dk} halo={false}>{p.data.name}</SvgText>
        {no > 0.01 && <g opacity={no}><path d={`M ${A.x + 60} ${A.y + 176} Q ${A.x + 120} 700 ${S.x - 14} 700`} fill="none" stroke={c.fail} strokeWidth={9} strokeDasharray="20 16" strokeLinecap="round" /><Badge x={A.x + 206} y={694} is="fail" k={no} r={40} /></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
