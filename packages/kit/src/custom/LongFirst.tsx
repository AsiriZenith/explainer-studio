// LongFirst: three papers of one prompt. The long document goes to the top, the question to the end; beside it, how much better the answers were in the tests.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { LONG, rowOrder, rowTop, type LongFirstProps } from './cakeModel';
import { paperTone } from './cakeThings';
import { mixHex } from './color';
import { bump, lerp } from './flowShared';
import { frameWindows } from './keyModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const LongFirst: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as LongFirstProps, f = useCurrentFrame(), c = usePalette(), L = LONG, G = L.gain, k0 = ramp(f, p.at, 20, EASE.out), g = p.gain;
  const before = rowOrder(p, -1), mid = rowOrder(p, p.topAt), end = rowOrder(p, p.endAt), t1 = soft(f, p.topAt, 34), t2 = soft(f, p.endAt, 34), gk = ramp(f, g.at, 20, EASE.out), up = soft(f, g.upAt, 40), nk = ramp(f, g.noteAt, 16, EASE.out), x0 = G.x + 110, x1 = G.x + G.w - 110 - G.bar, h1 = G.h * (1 + (g.percent / 100) * up) * gk;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {[...p.rows].sort((a, b) => Number(a.kind === 'ask') - Number(b.kind === 'ask')).map((r) => { const y = lerp(lerp(rowTop(before, r.kind), rowTop(mid, r.kind), t1), rowTop(end, r.kind), t2), h = L.h[r.kind], tone = paperTone(c, r.kind), move = r.kind === 'doc' ? Math.max(bump(f, p.topAt, 60), 0.6 * bump(f, p.lookAt, 50)) : r.kind === 'ask' ? bump(f, p.endAt, 60) : 0, n = r.kind === 'doc' ? 5 : 0, side = 46 * move + 424 * (1 - soft(f, g.at - 16, 26)); return (
          <g key={r.kind} opacity={k0} transform={`translate(${side.toFixed(2)} ${(30 * (1 - k0)).toFixed(2)})`}><rect x={L.x} y={y} width={L.w - 60} height={h} rx={24} fill={mixHex(c.surface, tone, 0.2 + 0.16 * move)} stroke={mixHex(tone, c.ink, 0.5 * move)} strokeWidth={6 + 3 * move} /><SvgText x={L.x + 48} y={y + (n ? 62 : h / 2 + 2)} size={L.size} weight={700} anchor="start" fill={c.ink} halo={false}>{r.name}</SvgText>
            {Array.from({ length: n }, (_, j) => <path key={j} d={`M ${L.x + 56} ${y + 132 + 50 * j} h ${(L.w - 180) * [1, 0.92, 0.97, 0.85, 0.6][j]}`} stroke={mixHex(tone, c.bg[2], 0.35)} strokeWidth={18} strokeLinecap="round" />)}
            {r.kind === 'ask' && <g transform={`translate(${L.x + L.w - 142} ${y + h / 2})`}><circle r={46} fill={c.bg[2]} stroke={tone} strokeWidth={6} /><SvgText x={0} y={4} size={62} weight={700} fill={tone} halo={false}>?</SvgText></g>}</g>); })}
        {gk > 0.01 && <g opacity={gk}><SvgText x={G.x + G.w / 2} y={L.y + 22} size={52} weight={700} fill={c.ink} halo={false}>{g.title}</SvgText><path d={`M ${G.x + 30} ${G.base} H ${G.x + G.w - 30}`} stroke={c.ink2} strokeWidth={8} strokeLinecap="round" />
          <rect x={x0} y={G.base - G.h * gk} width={G.bar} height={G.h * gk} rx={14} fill={mixHex(c.structure, c.bg[2], 0.45)} stroke={c.structure} strokeWidth={5} /><rect x={x1} y={G.base - h1} width={G.bar} height={h1} rx={14} fill={mixHex(c.active, c.bg[2], 0.3)} stroke={c.activeHi} strokeWidth={6} />
          <SvgText x={x0 + G.bar / 2} y={G.base + 44} size={42} weight={700} fill={c.ink2} halo={false}>question first</SvgText><SvgText x={x1 + G.bar / 2} y={G.base + 44} size={42} weight={700} fill={c.ink} halo={false}>question last</SvgText>
          {up > 0.01 && <g opacity={Math.min(1, 3 * up)}><path d={`M ${x0 + G.bar + 20} ${G.base - G.h} H ${x1 - 12}`} stroke={c.ink2} strokeWidth={5} strokeDasharray="14 12" /><SvgText x={x1 - 30} y={G.base - G.h - 70} size={62} weight={700} anchor="end" fill={c.activeHi} halo={false}>{`up to +${Math.round(g.percent * up)}%`}</SvgText></g>}
          {nk > 0.01 && <SvgText x={G.x + G.w / 2} y={G.base + 122} size={40} weight={700} fill={c.ink2} opacity={nk} halo={false}>{g.note}</SvgText>}</g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
