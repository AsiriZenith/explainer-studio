// UsageMeter: the two usage numbers of prompt caching, request by request. Healthy: written once, then read. Stuck: written every time, read stays at zero.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { USAGE, usageOf, usageWindows, type UsageProps } from './cachingModel';
import { num } from './cachingModel';
import { mixHex } from './color';
import { Check, Cross, lerp } from './flowShared';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => usageWindows(props as unknown as UsageProps);

export const UsageMeter: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as UsageProps, f = useCurrentFrame(), c = usePalette(), U = USAGE, S = p.stuck, turn = S ? ramp(f, S.at, 24, EASE.smooth) : 0, bad = S ? ramp(f, S.failAt, 16, EASE.out) : 0, n = p.requests.length, bottom = U.y + n * U.row;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <SvgText x={U.x} y={U.head - 86} size={50} weight={700} mono anchor="start" fill={c.ink} opacity={ramp(f, p.titleAt, 16, EASE.out)} halo={false}>{p.title}</SvgText>
        <SvgText x={1824} y={U.head - 86} size={36} weight={600} anchor="end" fill={c.ink2} opacity={ramp(f, p.writeAt, 16, EASE.out)} halo={false}>{p.label}</SvgText>
        {p.cols.map((col, j) => { const k = ramp(f, col.at, 16, EASE.out), fail = j === 1 ? bad : 0; return (
          <g key={col.field}>
            <g opacity={k}><SvgText x={U.col[j]} y={U.head + 4} size={54} weight={700} anchor="start" fill={fail > 0.4 ? c.fail : c.activeHi} halo={false}>{col.name}</SvgText><SvgText x={U.col[j]} y={U.head + 62} size={U.size} weight={600} mono anchor="start" fill={c.ink} halo={false}>{col.field}</SvgText></g>
            {p.requests.map((r, i) => {
              const a = usageOf(p, i, false), b = usageOf(p, i, true), key = j ? 'read' : 'written', grow = ramp(f, (j ? p.readAt : p.writeAt) + i * 6, 26, EASE.out), v = lerp(a[key] * grow, b[key], turn), seen = ramp(f, (j ? p.readAt : p.writeAt) + i * 6, 14, EASE.out), y = U.y + i * U.row, W = U.w - 20, ok = j === 1 && i > 0 ? seen * (1 - turn) : 0;
              return <g key={r}><rect x={U.col[j]} y={y} width={W} height={U.bar} rx={16} fill={c.surface} stroke={fail > 0.4 ? c.fail : c.structure} strokeWidth={4} strokeDasharray={fail > 0.4 ? '16 11' : undefined} opacity={ramp(f, i * 5, 16, EASE.out)} />{v > 1 && <rect x={U.col[j] + 7} y={y + 7} width={Math.max(20, ((W - 14) * v) / p.tokens)} height={U.bar - 14} rx={11} fill={j ? c.active : mixHex(c.structure, c.surface, 0.3)} />}<SvgText x={U.col[j] + 28} y={y + U.bar / 2 + 1} size={46} weight={700} anchor="start" fill={fail > 0.4 ? c.fail : j && v > p.tokens * 0.25 ? c.bg[2] : c.ink} opacity={seen} halo={false}>{num(turn < 0.5 ? a[key] : b[key])}</SvgText>{ok > 0.01 && <g opacity={ok}><Check x={U.col[j] + W - 48} y={y + U.bar / 2} s={1.1} w={9} color={c.bg[2]} /></g>}{fail > 0.01 && <g opacity={fail}><Cross x={U.col[j] + W - 48} y={y + U.bar / 2} s={1.05} w={9} /></g>}</g>;
            })}
          </g>
        ); })}
        {p.requests.map((r, i) => <SvgText key={r} x={U.x} y={U.y + i * U.row + U.bar / 2 + 1} size={44} weight={700} anchor="start" fill={c.ink} opacity={ramp(f, i * 5, 16, EASE.out)} halo={false}>{r}</SvgText>)}
        {S && f >= S.textAt && <SvgText x={U.col[1]} y={bottom + 34} size={52} weight={700} anchor="start" fill={c.ink} opacity={ramp(f, S.textAt, 16, EASE.out)} halo={false}>{S.text}</SvgText>}
        {p.foot && <SvgText x={U.x} y={bottom + 116} size={38} weight={600} anchor="start" fill={c.ink2} opacity={ramp(f, 20, 16, EASE.out)} halo={false}>{p.foot}</SvgText>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
