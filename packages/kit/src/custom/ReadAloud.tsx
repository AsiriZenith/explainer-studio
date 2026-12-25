// ReadAloud: a cook reads the whole prompt aloud before every soup. One recipe is fine. With a hundred the paper runs out of the picture, and the soup gets cold.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { Cook, StockPot } from './cookThings';
import { ALOUD, aloudWindows, recipesAt, type ReadAloudProps } from './cookModel';
import { ROUND, bump, lerp } from './flowShared';
import { Badge, Bubble } from './hotelThings';
import { DishArt } from './searchThings';
import type { Dish } from './searchModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => aloudWindows(props as unknown as ReadAloudProps);
const DISHES: Dish[] = ['pot', 'rice', 'fish', 'egg', 'mushroom', 'bread'];

export const ReadAloud: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ReadAloudProps, f = useCurrentFrame(), c = usePalette(), G = ALOUD, S = G.strip, cream = creamOf(c), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), n = recipesAt(p, f), pk = on(p.paper.at, 20), out = ramp(f, p.many.at, Math.max(20, (p.many.until - p.many.at) * 0.7), EASE.smooth), read = on(p.readAt, 14), w = lerp(S.cell + 60, S.right - S.x, out) * pk;
  // while the number grows the paper runs through; later it moves as somebody reads
  const run = ramp(f, p.many.at, p.many.until - p.many.at, EASE.smooth) * S.cell * 9 + Math.max(0, f - p.readAt) * 1.6, first = Math.floor(run / S.cell), cold = on(p.soup.coldAt, 30), mouth = { x: G.cook.x + 96, y: G.floor - 404 * G.cook.s + 40 }, many = n > 1;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <defs><clipPath id="aloud"><rect x={S.x + 4} y={S.y + 4} width={Math.max(1, w - 8)} height={S.h - 8} /></clipPath></defs>
        <path d={`M 96 ${G.floor} H 1824`} stroke={c.structure} strokeWidth={9} {...ROUND} />
        {/* the soup waits */}
        <StockPot x={G.pot.x} y={G.floor - 4} s={G.pot.s} cook={on(p.soup.at) * (1 - cold)} f={f} opacity={on(p.soup.at, 18)} />
        {/* the paper with the recipes */}
        {pk > 0.01 && <g {...ROUND}><rect x={S.x} y={S.y} width={w} height={S.h} rx={10} fill={cream} stroke={mixHex(c.structure, c.activeHi, bump(f, p.paper.at, 40))} strokeWidth={7} /><g clipPath="url(#aloud)">{Array.from({ length: 9 }, (_, i) => { const j = first + i, x = S.x + 128 + j * S.cell - run, here = f >= p.oneAt && (j === 0 || f >= p.many.at) ? 1 : 0, look = read * (i === (S.cell - (run % S.cell) > S.cell / 2 ? 0 : 1) ? 1 : 0); return here < 0.01 ? null : <g key={j} opacity={j === 0 && !many ? on(p.oneAt) : 1}>{look > 0.01 && <rect x={x - 90} y={S.y + 14} width={180} height={S.h - 28} rx={14} fill={c.active} opacity={0.35 * look} />}<DishArt x={x} y={S.y + 66} s={0.62} dish={DISHES[j % 6]} /><path d={`M ${x - 68} ${S.y + 138} h 136 M ${x - 68} ${S.y + 168} h 104 M ${x - 68} ${S.y + 198} h 122`} stroke={c.bg[2]} strokeWidth={12} opacity={0.36} /><path d={`M ${x + 98} ${S.y + 24} V ${S.y + S.h - 24}`} stroke={c.bg[2]} strokeWidth={4} strokeDasharray="8 10" opacity={0.35} /></g>; })}</g>
          {/* the roll at its end */}<rect x={S.x + w - 22} y={S.y - 12} width={44} height={S.h + 24} rx={22} fill={mixHex(cream, c.structure, 0.35)} stroke={c.structure} strokeWidth={7} opacity={1 - out} /></g>}
        <Badge x={S.x + w} y={S.y - 4} is="ok" k={ramp(f, p.okAt, 14, EASE.overshoot) * (1 - on(p.many.at, 8))} r={42} />
        <Cook x={G.cook.x} y={G.floor - 2} s={G.cook.s} side={1} arm={0.5 * pk + 0.08 * read * Math.sin(f / 6)} happy={0.9 - 0.9 * on(p.many.at + 20, 30)} opacity={on(p.cook.at, 16)} />
        {/* read aloud */}
        {read > 0.01 && [0, 1, 2].map((i) => { const u = ((f - p.readAt) / 40 + i / 3) % 1; return <path key={i} d={`M ${mouth.x + 30 + 90 * u} ${mouth.y - 20 - 40 * u} Q ${mouth.x + 54 + 110 * u} ${mouth.y} ${mouth.x + 30 + 90 * u} ${mouth.y + 20 + 40 * u}`} fill="none" stroke={c.activeHi} strokeWidth={9} opacity={read * Math.sin(Math.PI * u)} {...ROUND} />; })}
        <Bubble x={G.idea.x} y={G.idea.y} w={G.idea.w} h={G.idea.h} size={G.idea.size} line={56} lines={[p.idea.text]} k={ramp(f, p.idea.at, 16, EASE.overshoot) * (1 - on(p.idea.until, 10))} by="guest" tone="n" tail={{ x: mouth.x + 14, y: mouth.y - 14 }} />
        {n > 0 && <g opacity={on(p.oneAt, 14)}><SvgText x={1150} y={G.count.y} size={G.count.size} weight={700} fill={n >= p.many.count ? c.activeHi : c.ink} halo={false}>{n}<tspan fontSize={64} fill={c.ink2}>{`\u00a0\u00a0${n === 1 ? p.unit.one : p.unit.many}`}</tspan></SvgText></g>}
        <SvgText x={S.x + Math.min(w / 2, 600)} y={S.y + S.h + 62} size={46} weight={700} fill={c.ink} opacity={pk} halo={false}>{p.paper.name}</SvgText>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
