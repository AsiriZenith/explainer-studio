// LabelMaker: one switch and its label. The label is small and says almost nothing; it grows, and a pencil writes line after line: what, when, when not, each value, what it does not do.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { Pencil } from './formThings';
import { LABEL, labelWindows, type LabelMakerProps } from './switchModel';
import { LabelSign, WallSwitch } from './switchThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => labelWindows(props as unknown as LabelMakerProps);

export const LabelMaker: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as LabelMakerProps, f = useCurrentFrame(), c = usePalette(), G = LABEL, P = G.plate, cream = creamOf(c), dark = c.bg[2], n = p.rows.length;
  const sk = ramp(f, p.switchAt, 22, EASE.out), small = ramp(f, p.small.at, 16, EASE.out), g = ramp(f, p.growAt, 30, EASE.smooth), lk = ramp(f, p.lines.at, 16, EASE.out), written = p.rows.filter((r) => f >= r.at).length, hint = lk * (1 - ramp(f, (p.rows[0]?.at ?? 1e6) - 8, 12, EASE.out)), done = p.doneAt === undefined ? 0 : bump(f, p.doneAt, 60);
  const y0 = lerp(G.small.y, P.y, g), h = lerp(G.small.h, P.h, g), w = lerp(G.small.w, P.w, g), gap = (P.h - 40) / n, ry = (i: number) => P.y + 20 + gap * (i + 0.5), cur = p.rows[written - 1], u = cur ? Math.min(1, (f - cur.at) / G.write) : 0, tw = cur ? interWidth(cur.text, G.row.size, 700) : 0;
  const px = cur ? G.row.text + tw * u + 12 : P.x + P.w - 260, py = cur ? ry(written - 1) + 20 + (u < 1 ? 7 * Math.sin(f * 1.3) : 0) : P.y + P.h - 120;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={sk}><rect x={96} y={164} width={468} height={690} rx={24} fill={mixHex(c.bg[1], c.structure, 0.26)} stroke={mixHex(c.structure, c.ink, 0.1)} strokeWidth={7} /><WallSwitch x={G.sw.x} y={G.sw.y} s={G.sw.s} hot={0.35 + 0.65 * done} /><SvgText x={G.sw.x} y={722} size={58} weight={700} halo={false}>one tool</SvgText><path d={`M 240 768 H 420`} stroke={c.active} strokeWidth={9} {...ROUND} opacity={g} /></g>
        <path d={`M ${G.sw.x + 62 * G.sw.s + 10} ${G.sw.y} H ${P.x}`} stroke={c.activeHi} strokeWidth={12} opacity={small} {...ROUND} />
        <g opacity={small}><rect x={P.x} y={y0} width={w} height={h} rx={26} fill={cream} stroke={mixHex(c.structure, c.activeHi, Math.max(g * 0.6, done))} strokeWidth={8 + 5 * done} /><SvgText x={P.x + G.small.w / 2} y={G.small.y + G.small.h / 2 + 2} size={G.small.size} weight={700} fill={dark} opacity={1 - ramp(f, p.growAt, 12, EASE.out)} halo={false}>{p.small.text}</SvgText></g>
        {/* first the empty lines, then the words */}
        {hint > 0.01 && <g opacity={hint}>{Array.from({ length: p.lines.n }, (_, i) => { const o = ramp(f, p.lines.at + i * 6, 14, EASE.out), yy = P.y + 236 + i * 118; return <path key={i} d={`M ${P.x + 70} ${yy} h ${(P.w - 140) * [0.96, 0.82, 1, 0.6][i % 4] * o}`} stroke={dark} strokeWidth={22} opacity={0.2} {...ROUND} />; })}<SvgText x={P.x + P.w / 2} y={P.y + 112} size={60} weight={700} fill={dark} halo={false}>{p.lines.text}</SvgText></g>}
        {p.rows.map((r, i) => { const k = ramp(f, r.at, 12, EASE.overshoot), q = Math.min(1, Math.max(0, (f - r.at) / G.write)), hot = bump(f, r.at, 60); return f < r.at ? null : <g key={i}>{i > 0 && <path d={`M ${P.x + 40} ${ry(i) - gap / 2} h ${P.w - 80}`} stroke={dark} strokeWidth={4} opacity={0.16} />}<rect x={P.x + 18} y={ry(i) - gap / 2 + 8} width={P.w - 36} height={gap - 16} rx={16} fill={c.active} opacity={0.22 * hot} /><LabelSign x={G.row.icon} y={ry(i)} s={0.86 + 0.14 * k} icon={r.icon} hot={hot} /><clipPath id={`lm-${i}`}><rect x={G.row.text - 6} y={ry(i) - 60} width={(interWidth(r.text, G.row.size, 700) + 20) * q} height={120} /></clipPath><g clipPath={`url(#lm-${i})`}><SvgText x={G.row.text} y={ry(i) + 2} size={G.row.size} weight={700} anchor="start" fill={dark} halo={false}>{r.text}</SvgText></g></g>; })}
        <Pencil x={px} y={py} s={0.72} opacity={g * (1 - ramp(f, (p.rows[n - 1]?.at ?? 0) + G.write + 12, 14, EASE.out))} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
