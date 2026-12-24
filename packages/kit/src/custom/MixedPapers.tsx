// MixedPapers: rules, a long document and an email go into one prompt. Their strips are shuffled and lose their colours, and Claude has to find out which part is which.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { MIX, mixed, stripsOf, type MixedPapersProps } from './cakeModel';
import { OrderNote, paperTone } from './cakeThings';
import { mixHex } from './color';
import { bump, lerp } from './flowShared';
import { Clerk } from './hotelThings';
import { frameWindows } from './keyModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const MixedPapers: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as MixedPapersProps, f = useCurrentFrame(), c = usePalette(), L = MIX.left, S = MIX.sheet, T = MIX.strip, K = MIX.claude;
  const sk = ramp(f, p.sheet.at, 20, EASE.out), all = stripsOf(p.papers), to = mixed(all.length), mix = soft(f, p.mixAt, 34), ck = ramp(f, p.claude.at, 20, EASE.out), lost = ramp(f, p.claude.lostAt, 16, EASE.overshoot), scan = f >= p.claude.at + 10 ? Math.floor((f - p.claude.at - 10) / 7) % all.length : -1;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={sk}><rect x={S.x} y={S.y} width={S.w} height={S.h} rx={28} fill={c.surface} stroke={mixHex(c.structure, c.activeHi, bump(f, p.mixAt, 50))} strokeWidth={7} /><SvgText x={S.x + S.w / 2} y={S.y + 46} size={46} weight={700} fill={c.ink} halo={false}>{p.sheet.name}</SvgText></g>
        {p.papers.map((q, i) => { const k = ramp(f, q.at, 18, EASE.out), tone = paperTone(c, q.kind), y = L.y + i * (L.h + L.gap); return k <= 0.01 ? null : <g key={q.kind} opacity={k * (1 - 0.45 * mix)} transform={`translate(${(-50 * (1 - k)).toFixed(2)} 0)`}><OrderNote x={L.x} y={y} w={L.w} h={L.h} size={L.size} line={60} top={56} edge={tone} lines={[{ text: q.name }]}>{Array.from({ length: q.kind === 'doc' ? 4 : 2 }, (_, j) => <path key={j} d={`M 40 ${108 + (q.kind === 'doc' ? 24 : 42) * j} h ${(L.w - 90) * [1, 0.8, 0.92, 0.6][j]}`} stroke={mixHex(tone, c.bg[2], 0.35)} strokeWidth={q.kind === 'doc' ? 12 : 18} strokeLinecap="round" />)}</OrderNote></g>; })}
        {all.map((q, i) => { const a = p.papers[q.p].at + 12 + 4 * q.i, t = soft(f, a, 26), from = L.y + q.p * (L.h + L.gap) + 110, slot = lerp(i, to[i], mix), y = T.y + slot * T.step, tone = mixHex(paperTone(c, q.kind), c.ink2, mix), w = (S.w - 100) * [0.96, 0.8, 1, 0.7, 0.88][(q.i + q.p) % 5], hot = scan === to[i] && mix > 0.9 ? 1 : 0; return t <= 0.01 ? null : <rect key={i} x={lerp(L.x + 60, S.x + 50 + 34 * Math.sin(Math.PI * mix) * (i % 2 ? 1 : -1), t)} y={lerp(from, y, t)} width={lerp(200, w, t)} height={T.h} rx={14} fill={mixHex(c.surface, tone, 0.55)} stroke={hot ? c.activeHi : tone} strokeWidth={hot ? 7 : 4} opacity={Math.min(1, 3 * t)} />; })}
        {ck > 0.01 && <g opacity={ck}><Clerk x={K.x} y={K.y} s={K.s} m={1} look={-1} worry={lost} /></g>}
        {lost > 0.01 && [[-220, -150, 0], [170, -190, 6], [232, -20, 12]].map(([dx, dy, d], i) => { const k = ramp(f, p.claude.lostAt + d, 14, EASE.overshoot); return k <= 0.01 ? null : <g key={i} opacity={Math.min(1, k)} transform={`translate(${K.x + dx} ${K.y + dy}) scale(${(0.7 + 0.3 * k).toFixed(3)}) rotate(${(7 * Math.sin(f / 11 + i)).toFixed(2)})`}><circle r={46} fill={c.bg[2]} stroke={c.ink2} strokeWidth={6} /><SvgText x={0} y={4} size={62} weight={700} fill={c.ink} halo={false}>?</SvgText></g>; })}
        {ck > 0.01 && <SvgText x={K.x} y={836} size={56} weight={700} fill={c.claudeText} opacity={ck} halo={false}>Claude</SvgText>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
