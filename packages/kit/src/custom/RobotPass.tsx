// RobotPass: no permanent key: the robot shows who it is and gets a pass that runs out. And most tests do not call Claude at all, they use a saved reply.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { Key } from './bankThings';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Clerk, Person } from './hotelThings';
import { PASS, passLeft, passWindows, type RobotPassProps } from './keyModel';
import { CiBot, PlaceSign } from './keyThings';
import { wrapInter } from '../theme/textWidth';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => passWindows(props as unknown as RobotPassProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const RobotPass: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as RobotPassProps, f = useCurrentFrame(), c = usePalette();
  const R = PASS.robot, D = PASS.desk, G = PASS.badge, A = PASS.claude, S = PASS.saved, N = PASS.gain, on = ramp(f, p.robot.at, 22, EASE.out), part = soft(f, p.tests.at - 12, 24), dk = ramp(f, p.desk.at, 22, EASE.out) * (1 - part), kk = ramp(f, p.key.at, 16, EASE.out), gone = soft(f, p.key.goneAt, 22), ik = ramp(f, p.id.at, 16, EASE.out), idFly = ramp(f, p.id.at + 4, PASS.fly, EASE.smooth), pk = ramp(f, p.pass.at, 24, EASE.out) * (1 - part), left = passLeft(p.pass, f), over = left <= 0 ? 1 : 0, rest = soft(f, p.tests.restAt, 24), ak = ramp(f, p.tests.at, 20, EASE.out), vk = ramp(f, p.saved.at, 22, EASE.out), hand = { x: R.x + 214 * R.s, y: R.y + 74 };
  const mid = 630 * (1 - soft(f, p.desk.at - 26, 26)), L = wrapInter(p.pass.valid, G.small, G.w - 110, 700), by = G.y - G.h / 2, r = 74, a = 2 * Math.PI * left, arc = left >= 0.999 ? `M 0 ${-r} A ${r} ${r} 0 1 1 -0.1 ${-r}` : `M 0 ${-r} A ${r} ${r} 0 ${left > 0.5 ? 1 : 0} 1 ${(r * Math.sin(a)).toFixed(2)} ${(-r * Math.cos(a)).toFixed(2)}`;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M ${96 + mid} ${R.y + 402} H ${600 + mid}`} stroke={c.ink2} strokeWidth={7} strokeLinecap="round" opacity={on} />
        {dk > 0.01 && <g opacity={dk} transform={`translate(${((1 - dk) * 60).toFixed(2)} 0)`}><Person x={D.x} y={D.y} s={D.s} hair="short" tone="n" happy={ramp(f, p.id.at + PASS.fly, 14, EASE.out)} /><rect x={D.x - 270} y={D.y + 190} width={540} height={212} rx={14} fill={mixHex(c.structure, c.bg[2], 0.6)} stroke={c.structure} strokeWidth={7} /><rect x={D.x - 300} y={D.y + 160} width={600} height={40} rx={14} fill={mixHex(c.structure, c.bg[2], 0.3)} stroke={c.ink} strokeWidth={6} /><SvgText x={D.x} y={D.y + 300} size={52} weight={700} fill={c.ink} halo={false}>{p.desk.name}</SvgText></g>}
        <CiBot x={R.x + mid} y={R.y + (1 - on) * 30} s={R.s} opacity={on} hot={Math.max(bump(f, p.pass.at + 12, 60), bump(f, p.saved.at, 50))} look={1} arm={Math.max(kk * (1 - gone), ik * (1 - part), vk)} sign={p.robot.name} />
        {kk > 0.01 && gone < 0.99 && <g opacity={kk * (1 - gone)} transform={`translate(${mid.toFixed(2)} ${(120 * gone).toFixed(2)})`}><Key x={hand.x + 90} y={hand.y - 20} s={1.7} turn={-14} color={f >= p.key.goneAt ? c.ink3 : undefined} /><Badge x={hand.x + 210} y={hand.y - 100} is="fail" k={ramp(f, p.key.goneAt - 16, 12, EASE.out)} r={44} /></g>}
        {ik > 0.01 && pk < 0.5 && part < 0.01 && <g opacity={ik * (1 - 2 * pk)} transform={`translate(${lerp(hand.x + 60, D.x - 250, idFly).toFixed(2)} ${(lerp(hand.y, D.y + 60, idFly) - 70 * Math.sin(Math.PI * idFly)).toFixed(2)}) rotate(${lerp(-8, 4, idFly).toFixed(2)})`}><rect x={-150} y={-94} width={300} height={188} rx={20} fill={mixHex(c.ink, c.structure, 0.1)} stroke={c.active} strokeWidth={7} /><rect x={-126} y={-62} width={104} height={120} rx={12} fill={mixHex(c.structure, c.bg[2], 0.5)} /><rect x={-112} y={-32} width={76} height={50} rx={14} fill={c.bg[2]} /><path d="M -90 -8 v .1 M -58 -8 v .1" stroke={c.activeHi} strokeWidth={15} strokeLinecap="round" /><SvgText x={62} y={-22} size={50} weight={700} fill={c.bg[2]} halo={false}>{p.id.text}</SvgText><path d="M 6 26 h 116 M 6 54 h 76" stroke={c.ink3} strokeWidth={9} strokeLinecap="round" /></g>}
        {pk > 0.01 && <g opacity={Math.min(1, 1.6 * pk)} transform={`translate(${lerp(D.x - 260, G.x, pk).toFixed(2)} ${lerp(D.y + 60, G.y, pk).toFixed(2)}) scale(${lerp(0.4, 1, pk).toFixed(4)}) translate(${-G.x} ${-G.y})`}><path d={`M ${G.x - 40} ${by + 14} L ${G.x - 110} ${by - 100} M ${G.x + 40} ${by + 14} L ${G.x + 110} ${by - 100}`} stroke={c.active} strokeWidth={14} {...ROUND} /><rect x={G.x - G.w / 2} y={by} width={G.w} height={G.h} rx={34} fill={mixHex(c.ink, c.structure, 0.08)} stroke={over ? c.ink3 : c.active} strokeWidth={9} /><path d={`M ${G.x - 36} ${by + 34} h 72`} stroke={c.bg[2]} strokeWidth={15} strokeLinecap="round" />
          <SvgText x={G.x} y={by + 104} size={G.size} weight={700} fill={c.bg[2]} halo={false}>{p.pass.text}</SvgText><g transform={`translate(${G.x} ${by + 262})`}><circle r={r} fill="none" stroke={mixHex(c.ink3, c.ink, 0.45)} strokeWidth={24} />{left > 0.001 && <path d={arc} fill="none" stroke={mixHex(c.active, c.bg[2], 0.25)} strokeWidth={24} />}<path d={`M 0 -34 V 0 L ${(26 * Math.sin(a)).toFixed(1)} ${(-26 * Math.cos(a)).toFixed(1)}`} fill="none" stroke={c.bg[2]} strokeWidth={9} {...ROUND} /></g>{L.map((l, i) => <SvgText key={i} x={G.x} y={by + 398 + i * 50} size={G.small} weight={700} fill={c.bg[2]} halo={false}>{l}</SvgText>)}</g>}
        {ak > 0.01 && <g opacity={ak}><g opacity={1 - 0.4 * rest}><Clerk x={A.x} y={A.y + 10 * rest} s={A.s} m={1} look={-1} asleep={rest} /></g><SvgText x={A.x} y={A.y + 306} size={52} weight={700} fill={c.claudeText} opacity={1 - 0.25 * rest} halo={false}>{p.tests.claude}</SvgText>{rest > 0.01 && [0, 1, 2].map((i) => <SvgText key={i} x={A.x + 116 + i * 38} y={A.y - 88 - i * 40 + 5 * Math.sin(f / 15 + i)} size={40 + 9 * i} weight={700} fill={c.ink2} opacity={rest * ramp(f, p.tests.restAt + 8 * i, 14, EASE.out)} halo={false}>z</SvgText>)}
          {inOut(f, p.tests.at + 8, p.tests.restAt) > 0.01 && <path d={`M ${hand.x + 50} ${A.y + 40} H ${A.x - 170}`} stroke={c.structure} strokeWidth={10} strokeDasharray="22 18" strokeLinecap="round" opacity={inOut(f, p.tests.at + 8, p.tests.restAt)} />}</g>}
        {vk > 0.01 && (() => { const x = S.x - S.w / 2, y = S.y - S.h / 2; return <g opacity={vk} transform={`translate(0 ${((1 - vk) * -50).toFixed(2)})`}><rect x={x} y={y} width={S.w} height={S.h} rx={26} fill={c.claudeSoft} stroke={c.claude} strokeWidth={7} /><SvgText x={S.x} y={y + 62} size={S.size} weight={700} fill={c.ink} halo={false}>{p.saved.text}</SvgText>{[0.86, 0.66, 0.78].map((w, i) => <path key={i} d={`M ${x + 48} ${y + 124 + i * 46} h ${(S.w - 96) * w * ramp(f, p.saved.at + 8 + 6 * i, 16, EASE.out)}`} stroke={c.claude} strokeWidth={15} strokeLinecap="round" opacity={0.75} />)}</g>; })()}
        {p.gains.map((g, i) => { const k = ramp(f, g.at, 16, EASE.out), x = N.x + i * (N.w + N.gap), hot = bump(f, g.at, 44); return k <= 0.01 ? null : <g key={i} opacity={k} transform={`translate(0 ${((1 - k) * 36).toFixed(2)})`}><rect x={x} y={N.y} width={N.w} height={N.h} rx={24} fill={mixHex(c.surface, c.activeSoft, 0.4 + 0.6 * hot)} stroke={mixHex(c.active, c.activeHi, hot)} strokeWidth={6 + 3 * hot} /><PlaceSign x={x + N.w / 2} y={N.y + 92} icon={g.icon} s={1.5} color={c.activeHi} /><SvgText x={x + N.w / 2} y={N.y + 200} size={N.size} weight={700} fill={c.ink} halo={false}>{g.text}</SvgText></g>; })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
