// FirstDay: the baker becomes Claude, the note becomes the prompt. A colleague on the first day knows the world, but not your company. Then the test: would a person understand this prompt?
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { DAY, type FirstDayProps } from './cakeModel';
import { Baker, Globe, OrderNote } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { Badge, Person, SwapName } from './hotelThings';
import { frameWindows } from './keyModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const FirstDay: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as FirstDayProps, f = useCurrentFrame(), c = usePalette(), D = DAY, W = D.who, B = D.box, T = D.test, P = D.paper;
  const m = p.who.then ? soft(f, p.who.then.at, 22) : 0, day = soft(f, p.badge.at - 10, 24), test = soft(f, p.test.at - 6, 30), wk = ramp(f, p.world.at, 20, EASE.overshoot) * (1 - test), give = soft(f, p.test.giveAt, 34), lost = ramp(f, p.test.lostAt, 16, EASE.overshoot), too = ramp(f, p.test.tooAt, 16, EASE.overshoot), read = ramp(f, p.test.readAt, 40, EASE.linear) * (1 - lost), wx = lerp(W.x, T.claude, test), wy = lerp(W.y, T.y, test), ws = lerp(W.s, T.s, test);
  const px = lerp(P.x + P.w / 2, T.paper, test), py = lerp(P.y + P.h / 2, 480, test), pk = Math.max(ramp(f, p.paper.at, 20, EASE.out) * (1 - soft(f, p.world.at - 18, 18)), test), ps = lerp(1, 0.72, test), gx = lerp(px, T.person + 338, give);
  const ask = (x: number, y: number, k: number) => k <= 0.01 ? null : <g opacity={Math.min(1, k)} transform={`translate(${x} ${y}) scale(${(0.7 + 0.3 * k).toFixed(3)}) rotate(${(5 * Math.sin(f / 11)).toFixed(2)})`}><circle r={64} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={7} /><SvgText x={0} y={5} size={88} weight={700} fill={c.activeHi} halo={false}>?</SvgText></g>;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {test > 0.01 && <g opacity={test}><Person x={T.person} y={T.y} s={T.s} hair="dev" tone="b" happy={0.6 - 1.2 * lost} /><SvgText x={T.person} y={D.name.y} size={D.name.size} weight={700} fill={c.ink} halo={false}>{p.test.person}</SvgText>{ask(T.person + 150, 214, lost)}{ask(T.claude + 150, 214, too)}</g>}
        <Baker x={wx} y={wy} s={ws} opacity={ramp(f, p.who.at, 20, EASE.out)} m={m} hat={1 - day} worry={too} look={test > 0.5 ? -1 : wk > 0.2 ? 0.8 : 0} badge={{ text: p.badge.text, k: ramp(f, p.badge.at, 16, EASE.overshoot) * (1 - test) }} /><SwapName x={wx} y={D.name.y} f={f} n={p.who} size={D.name.size} to={c.claudeText} ramp={soft} />
        {pk > 0.01 && <g opacity={pk} transform={`translate(${(gx - (P.w * ps) / 2).toFixed(2)} ${(py - (P.h * ps) / 2 - 40 * Math.sin(Math.PI * give)).toFixed(2)}) scale(${ps.toFixed(4)})`}><OrderNote x={0} y={0} w={P.w} h={P.h} size={50} line={74} lines={[]} hot={bump(f, p.paper.then?.at ?? 0, 60)}>{[0.86, 0.62, 0.78, 0.5, 0.7, 0.4].map((l, i) => { const on = read > 0 && Math.floor(read * 6) === i; return <path key={i} d={`M 64 ${104 + 72 * i} h ${(P.w - 128) * l}`} stroke={on ? c.active : c.bg[2]} strokeWidth={on ? 24 : 18} strokeLinecap="round" opacity={on ? 1 : 0.45} />; })}</OrderNote></g>}
        {pk > 0.01 && test < 0.5 && <g opacity={pk}><SwapName x={P.x + P.w / 2} y={D.name.y} f={f} n={p.paper} size={D.name.size} ramp={soft} /></g>}
        {test > 0.5 && <SvgText x={px} y={D.name.y} size={D.name.size} weight={700} fill={c.activeHi} opacity={(2 * test - 1) * (1 - give)} halo={false}>{p.paper.then?.name ?? p.paper.name}</SvgText>}
        {wk > 0.01 && <g opacity={Math.min(1, wk)}><Globe x={D.world.x} y={D.world.y} r={D.world.r} turn={f / 260} k={wk} /><SvgText x={D.world.x} y={D.world.y + D.world.r + 62} size={52} weight={700} fill={c.ink} halo={false}>{p.world.text}</SvgText><Badge x={D.world.x + 136} y={D.world.y - 140} is="ok" k={ramp(f, p.world.at + 18, 14, EASE.out)} r={42} /></g>}
        {p.unknown.map((x, i) => { const k = ramp(f, x.at, 16, EASE.out) * (1 - test), y = B.y + i * (B.h + B.gap); return k <= 0.01 ? null : <g key={i} opacity={k} transform={`translate(${(40 * (1 - k)).toFixed(2)} 0)`}><rect x={B.x} y={y} width={B.w} height={B.h} rx={24} fill={mixHex(c.structure, c.bg[2], 0.78)} stroke={c.ink2} strokeWidth={6} strokeDasharray="22 15" /><SvgText x={B.x + 46} y={y + B.h / 2 + 2} size={B.size} weight={700} anchor="start" fill={c.ink} halo={false}>{x.text}</SvgText><g transform={`translate(${B.x + B.w - 78} ${y + B.h / 2})`} stroke={c.ink2} strokeWidth={8} fill="none" {...ROUND}><path d="M -22 -8 V -28 a 22 22 0 0 1 44 0 V -8" /><rect x={-36} y={-8} width={72} height={56} rx={10} fill={c.bg[2]} /><path d="M 0 14 v 12" /></g></g>; })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
