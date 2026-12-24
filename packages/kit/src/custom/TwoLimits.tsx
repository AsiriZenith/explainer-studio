// TwoLimits: two ways for a reply to be cut off, side by side. Left your own limit (the meter is empty), right the model's limit (its whole desk is full and half of the reply hangs over the edge).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, bump } from './flowShared';
import { Badge } from './hotelThings';
import { LIMITS, limitsWindows, thousands, type LimitSide, type TwoLimitsProps } from './taxiModel';
import { Taxi } from './taxiThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => limitsWindows(props as unknown as TwoLimitsProps);

export const TwoLimits: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as TwoLimitsProps, f = useCurrentFrame(), c = usePalette(), { x: X, y: Y, w: W, h: H, desk: D } = LIMITS, both = bump(f, p.both, 44), cut = ramp(f, p.cut.at, 16, EASE.out), paper = mixHex(c.ink, c.structure, 0.1), dark = c.bg[2], full = ramp(f, p.right.fullAt, 26, EASE.smooth);
  const frame = (s: LimitSide, i: 0 | 1, art: React.ReactNode) => { const k = ramp(f, s.at, 18, EASE.out), x = X[i]; return k <= 0.01 ? null : (
    <g opacity={k} transform={`translate(${x} ${(Y + (1 - k) * 24).toFixed(2)})`}>
      <rect width={W} height={H} rx={30} fill={mixHex(c.surface, c.active, 0.2 * both)} stroke={cut > 0.4 ? c.fail : mixHex(c.structure, c.activeHi, both)} strokeWidth={6} strokeDasharray={cut > 0.4 ? '20 14' : undefined} />
      <SvgText x={W / 2} y={60} size={LIMITS.name} weight={700} mono fill={c.ink} opacity={ramp(f, s.nameAt, 14, EASE.out)} halo={false}>{s.name}</SvgText><SvgText x={W / 2} y={120} size={LIMITS.whose} weight={600} fill={c.ink2} opacity={ramp(f, s.whoseAt, 14, EASE.out)} halo={false}>{s.whose}</SvgText>{art}
      <g opacity={cut}><SvgText x={W / 2 - 30} y={H - 60} size={50} weight={700} fill={c.ink} halo={false}>{p.cut.text}</SvgText></g><Badge x={W / 2 + 118} y={H - 60} is="fail" k={cut} r={34} />
    </g>); };
  const cw = (D.w - 48) / 3, ch = (D.h - 44) / 2, seat = (i: number) => ({ x: D.x + 12 + (i % 3) * (cw + 12), y: D.y + 14 + Math.floor(i / 3) * (ch + 16) }), rp = seat(5), off = 100 * full;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {frame(p.left, 0, <>
          <rect x={150} y={176} width={W - 300} height={112} rx={22} fill={dark} stroke={c.fail} strokeWidth={6} strokeDasharray="18 13" /><SvgText x={190} y={233} size={42} weight={700} anchor="start" fill={c.ink2} halo={false}>{p.left.unit}</SvgText><SvgText x={W - 190} y={234} size={80} weight={700} anchor="end" fill={c.ink} halo={false}>{thousands(p.left.left)}</SvgText>
          <path d={`M 40 560 H ${W - 40}`} stroke={mixHex(c.structure, c.ink, 0.2)} strokeWidth={8} {...ROUND} /><path d={`M 70 584 H ${W - 60}`} stroke={c.structure} strokeWidth={6} strokeDasharray="44 36" opacity={0.6} /><Taxi x={W / 2} y={562} s={0.72} turn={0} roof="REPLY" m={1} look={1} rider={{ hair: 'long', tone: 'b' }} id="limitTaxi" />
        </>)}
        {frame(p.right, 1, <>
          <path d={`M ${D.x + 40} ${D.y + D.h} v 40 M ${D.x + D.w - 40} ${D.y + D.h} v 40`} stroke={mixHex(c.structure, c.ink, 0.2)} strokeWidth={20} /><rect x={D.x} y={D.y} width={D.w} height={D.h} rx={20} fill={mixHex(c.structure, dark, 0.62)} stroke={mixHex(mixHex(c.structure, c.ink, 0.2), c.fail, full)} strokeWidth={8} />
          {p.right.papers.map((q, i) => { const k = ramp(f, q.at, 16, EASE.out), s = seat(i); return k <= 0.01 ? null : <g key={i} opacity={k} transform={`translate(${s.x} ${(s.y - (1 - k) * 46).toFixed(2)})`}><rect width={cw} height={ch} rx={10} fill={paper} /><SvgText x={cw / 2} y={42} size={36} weight={700} fill={dark} halo={false}>{q.text}</SvgText><path d={`M 26 82 h ${cw - 52} M 26 108 h ${(cw - 52) * 0.8} M 26 134 h ${(cw - 52) * 0.5}`} stroke={dark} strokeWidth={8} opacity={0.32} {...ROUND} /></g>; })}
          {(() => { const k = ramp(f, p.right.fullAt - 10, 16, EASE.out); return k <= 0.01 ? null : <g opacity={k} transform={`translate(${(rp.x + off).toFixed(2)} ${(rp.y - (1 - k) * 40).toFixed(2)}) rotate(${(5 * full).toFixed(2)})`}><rect width={cw} height={ch} rx={10} fill={c.claudeSoft} stroke={c.claude} strokeWidth={6} /><SvgText x={cw / 2} y={42} size={36} weight={700} fill={c.ink} halo={false}>{p.reply}</SvgText><path d={`M 26 82 h ${cw - 52} M 26 108 h ${(cw - 52) * 0.8} M 26 134 h ${(cw - 52) * 0.25}`} stroke={c.claude} strokeWidth={8} {...ROUND} /></g>; })()}
        </>)}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
