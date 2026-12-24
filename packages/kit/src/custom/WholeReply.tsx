// WholeReply: a reply is more than its text. First only the text block goes into the folder ✗ and the others stay behind; then the whole reply travels as it came ✓, and the folder is ready
// for the next turn.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { WHOLE, slotY, wholeWindows, wholeY, type WholeReplyProps } from './hotelModel';
import { Badge } from './hotelThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => wholeWindows(props as unknown as WholeReplyProps);

export const WholeReply: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as WholeReplyProps, f = useCurrentFrame(), c = usePalette(), W = WHOLE, F = W.folder, B = W.block, bw = W.w - 2 * W.pad, on = ramp(f, 0, 18, EASE.out);
  const a = ramp(f, p.only.at, W.go, EASE.smooth), bad = ramp(f, p.only.failAt, 14, EASE.out) * (1 - ramp(f, p.all.at, 12, EASE.swift)), back = ramp(f, p.all.at, 12, EASE.swift), ok = ramp(f, p.all.okAt, 16, EASE.out);
  const block = (i: number, x: number, y: number, o: number, key: string) => { const b = p.blocks[i], hot = Math.max(0, ...b.pulses.map((q) => bump(f, q, 50))); return o <= 0.01 ? null : (
    <g key={key} opacity={o} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}>
      <rect width={bw} height={B.h} rx={22} fill={mixHex(c.claudeSoft, c.claude, 0.22 * hot)} stroke={hot > 0.1 ? c.ink : c.claude} strokeWidth={5 + 3 * hot} />
      <SvgText x={30} y={50} size={40} weight={700} mono anchor="start" fill={c.claudeText} halo={false}>{b.type}</SvgText><SvgText x={30} y={110} size={38} weight={600} anchor="start" fill={c.ink} halo={false}>{b.text}</SvgText>
    </g>
  ); };
  const tab = F.tab, fEdge = bad > 0.4 ? c.fail : mixHex(c.active, c.ok, ok);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on} transform={`translate(${(1 - on) * -40} 0)`}>
          <rect x={W.x} y={W.y} width={W.w} height={W.h} rx={30} fill={c.surface} stroke={c.claude} strokeWidth={6} /><SvgText x={W.x + W.pad} y={W.y + 52} size={42} weight={700} mono anchor="start" fill={c.claudeText} halo={false}>{p.title}</SvgText>
          {p.blocks.map((_, i) => block(i, W.x + W.pad, wholeY(i), i === p.only.block ? 1 - 0.65 * a * (1 - back) : 1 - 0.45 * bad, `l${i}`))}
        </g>
        <g opacity={on} transform={`translate(${(1 - on) * 40} 0)`}>
          <path d={`M ${F.x} ${F.y + F.h - 26} V ${F.y - 50} Q ${F.x} ${F.y - 76} ${F.x + 26} ${F.y - 76} H ${F.x + 330} L ${F.x + 384} ${F.y} H ${F.x + F.w - 26} Q ${F.x + F.w} ${F.y} ${F.x + F.w} ${F.y + 26} V ${F.y + F.h - 26} Q ${F.x + F.w} ${F.y + F.h} ${F.x + F.w - 26} ${F.y + F.h} H ${F.x + 26} Q ${F.x} ${F.y + F.h} ${F.x} ${F.y + F.h - 26} Z`} fill={mixHex(c.surface, c.activeSoft, 0.55)} stroke={fEdge} strokeWidth={7} strokeDasharray={bad > 0.4 ? '22 15' : undefined} {...ROUND} />
          <SvgText x={F.x + 30} y={F.y - 30} size={42} weight={700} mono anchor="start" fill={c.activeHi} halo={false}>{p.folder}</SvgText>
          {[0, 1, 2].map((i) => <rect key={i} x={F.x + (F.w - bw) / 2} y={slotY(i) - tab + 20} width={bw} height={B.h} rx={22} fill="none" stroke={c.ink3} strokeWidth={4} strokeDasharray="14 12" opacity={0.6 * (1 - ok)} />)}
        </g>
        <path d={`M ${W.x + W.w + 40} ${W.y + W.h / 2 + 20} H ${F.x - 46} m -26 -26 l 26 26 l -26 26`} fill="none" stroke={mixHex(c.structure, c.active, Math.max(bump(f, p.only.at, 40), bump(f, p.all.at, 50), 0.7 * ok))} strokeWidth={11} opacity={on} {...ROUND} />
        {p.blocks.map((_, i) => {
          const from = { x: W.x + W.pad, y: wholeY(i) }, to = { x: F.x + (F.w - bw) / 2, y: slotY(i) - tab + 20 }, k = ramp(f, p.all.at + 10 + i * 4, W.go, EASE.smooth);
          return <React.Fragment key={i}>{i === p.only.block && a > 0.01 && back < 1 && block(i, lerp(from.x, to.x, a), lerp(from.y, to.y, a), 1 - back, 'one')}{f >= p.all.at + 10 && block(i, lerp(from.x, to.x, k), lerp(from.y, to.y, k), Math.min(1, k * 4), 'all')}</React.Fragment>;
        })}
        <Badge x={F.x + F.w - 14} y={F.y + 6} is={bad > 0 ? 'fail' : 'ok'} k={Math.max(bad, ok)} r={50} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
