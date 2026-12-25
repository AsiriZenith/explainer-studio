// RailsLaid: the mystery's solution. Three fixed steps, but a guide was sent out, saw an unknown name and wandered off. Then the trail turns grey, rails click in under it, a train of invoices rides through, and the one that fails the check takes a side track to a person or an agent.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Bubble } from './hotelThings';
import { DETOUR, LAID, RIDE, SIDE_WAY, headAt, laidWindows, onWay, savedAt, wayPath, type RailsLaidProps } from './mountainModel';
import { Envelope, FarMountains, Fir, Foot, Glow, Guide, RailCar, Rails, StationHouse } from './mountainThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => laidWindows(props as unknown as RailsLaidProps);

export const RailsLaid: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as RailsLaidProps, f = useCurrentFrame(), c = usePalette(), G = LAID, I = p.invoice, U = p.guide, on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len), cream = creamOf(c), grey = on(p.greyAt, 24), laid = ramp(f, p.lay.at, 40, EASE.smooth), y = () => G.rail;
  const u = ramp(f, U.walkAt, U.walkUntilAt - U.walkAt, (t) => t), g = onWay(DETOUR, u), walking = u > 0.001 && u < 0.999, away = ramp(f, U.awayAt, 26, EASE.smooth), side: 1 | -1 = onWay(DETOUR, Math.min(1, u + 0.02)).x >= g.x - 0.5 ? 1 : -1, feet = Math.floor(u * 26), ik = on(I.at, 20) * (1 - on(I.until, 16)), odd = Math.max(on(I.oddAt), 0), gone = 1 - on(p.lay.at + 6, 22);
  const head = headAt(p, f), riding = f >= p.ride.at && f < p.ride.until + 10, saved = savedAt(p, f), O = p.odd, slide = ramp(f, O.at, Math.max(24, O.failAt - O.at), EASE.smooth), down = ramp(f, O.failAt + 10, 46, EASE.smooth), failed = on(O.failAt), q = onWay(SIDE_WAY, down), ox = down > 0.001 ? q.x : lerp(-120, G.side.from, slide), oy = down > 0.001 ? q.y : G.rail;
  const V = I, W = G.invoice, station = (i: number) => ({ k: on(p.lay.stationsAt[i], 20), h: Math.max(hot(p.lay.stationsAt[i], 40), hot(p.steps[i].at, 40)) });
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <FarMountains y={G.rail + 10} moon={{ x: 1130, y: 200 }} f={f} />
        {/* the hill the guide wanders on */}
        <path d={`M 0 ${G.floor} V 520 Q 420 ${G.rail - 20} 960 ${G.rail + 10} T 1920 ${G.rail - 10} V ${G.floor} Z`} fill={mixHex(c.bg[1], c.structure, 0.2)} /><path d={`M 0 ${G.rail + 24} H 1920`} stroke={mixHex(c.structure, c.bg[2], 0.45)} strokeWidth={6} />
        {([[110, 830, 1.3], [236, 770, 1], [330, 846, 1.1], [560, 800, 1.2], [676, 842, 0.9], [800, 812, 0.8], [930, 838, 1.25], [1120, 846, 1.1, 1], [1240, 790, 1, 1], [1420, 838, 1.3, 1], [1600, 780, 1, 1], [1740, 844, 1.2, 1], [1856, 800, 1.1, 1]] as const).map(([x, ty, s, away1]) => <Fir key={x} x={x} y={ty} s={s} opacity={away1 ? 1 - on(O.at - 16, 20) : 1} />)}
        {/* rails, first only thought of */}
        <path d={`M 72 ${G.rail + 3} H 1848`} stroke={c.activeHi} strokeWidth={8} strokeDasharray="4 22" opacity={on(p.ghostAt) * (1 - laid)} {...ROUND} />
        <Rails x0={-20} x1={1940} y={y} k={laid} hot={hot(p.lay.at + 30, 50)} />
        {/* the side track and the ones who can think */}
        <g opacity={on(O.at - 10, 20)}><path d={wayPath(SIDE_WAY, 0, 0.92)} fill="none" stroke={mixHex(c.structure, c.ink, 0.1)} strokeWidth={26} strokeDasharray="8 26" /><path d={wayPath(SIDE_WAY, 0, 0.92)} fill="none" stroke={mixHex(cream, c.activeHi, hot(O.failAt + 10, 60))} strokeWidth={8} {...ROUND} /></g>
        {G.stations.map((x, i) => { const s = station(i), n = p.steps[i]; return <g key={x}><g transform={`translate(0 ${(-60 * (1 - s.k)).toFixed(1)})`}><StationHouse x={x} y={G.rail + 2} s={G.station} lit={s.k} hot={s.h} opacity={s.k} id={`laid-${i}`} claude={i === 0 ? s.k : 0} look={Math.sin(f / 20)} /></g><circle cx={x} cy={G.rail + 3} r={17} fill={c.bg[2]} stroke={mixHex(c.ink, c.activeHi, s.h)} strokeWidth={7} opacity={on(n.at) * (1 - s.k)} /><SvgText x={x} y={G.name + 8} size={52} weight={700} fill={mixHex(c.ink, c.activeHi, s.h)} opacity={on(n.at)}>{n.name}</SvgText></g>; })}
        {/* Tuesday's trail */}
        {Array.from({ length: feet }, (_, i) => { const z = onWay(DETOUR, (i + 0.5) / 26), d = i % 2 ? 9 : -9; return <Foot key={i} x={z.x - Math.sin(z.a) * d} y={z.y + Math.cos(z.a) * d} a={z.a} s={1.3} color={mixHex(c.activeHi, c.ink3, grey)} opacity={(1 - 0.45 * grey) * gone} />; })}
        <Guide x={g.x + 0} y={g.y + 6 - 0} s={G.guide} claude={1} side={side} step={walking ? f / 3.6 : 0} arm={0.55 + 0.25 * Math.sin(f / 9) * bump(f, U.lookAt, 70)} opacity={on(U.at) * (1 - away)} />
        <SvgText x={g.x} y={g.y - 262} size={42} weight={700} opacity={inOut(f, U.at, U.walkAt + 6)}>{U.name}</SvgText>
        <Bubble x={G.thought.x} y={G.thought.y} w={G.thought.w} h={G.thought.h} size={G.thought.size} line={50} k={inOut(f, p.thought.at, p.thought.until)} lines={[p.thought.text]} by="thought" tail={{ x: g.x + 44, y: g.y - 186 }} />
        {/* Tuesday's invoice with the name nobody knows */}
        {ik > 0.01 && <g opacity={ik} transform={`translate(0 ${(-30 * (1 - ik)).toFixed(1)})`} {...ROUND}><rect x={W.x - W.w / 2} y={W.y - W.h / 2} width={W.w} height={W.h} rx={14} fill={cream} stroke={mixHex(c.structure, c.activeHi, hot(V.at))} strokeWidth={7} /><g stroke="none"><SvgText x={W.x} y={W.y - W.h / 2 + 44} size={40} weight={700} fill={c.bg[2]} halo={false}>Invoice</SvgText></g><path d={`M ${W.x - 110} ${W.y + 24} h 120 M ${W.x + 64} ${W.y + 24} h 46 M ${W.x - 110} ${W.y + 70} h 90 M ${W.x + 64} ${W.y + 70} h 46 M ${W.x + 30} ${W.y + 122} h 80`} stroke={c.bg[2]} strokeWidth={13} opacity={0.45} /><rect x={W.x - 134} y={W.y - 90} width={268} height={76} rx={14} fill={odd > 0.5 ? c.activeSoft : mixHex(cream, c.structure, 0.25)} stroke={odd > 0.5 ? c.activeHi : 'none'} strokeWidth={6} />{odd > 0.02 ? <g stroke="none"><SvgText x={W.x} y={W.y - 51} size={40} weight={700} opacity={odd} halo={false}>{V.company}</SvgText></g> : <path d={`M ${W.x - 104} ${W.y - 52} h 170`} stroke={c.bg[2]} strokeWidth={16} opacity={0.5} />}</g>}
        {/* the train of invoices */}
        {riding && <g>{Array.from({ length: p.ride.count }, (_, i) => <RailCar key={i} x={head - RIDE.gap * (i + 1)} y={G.rail} s={1.1} kind="mail" way={head} />)}<RailCar x={head} y={G.rail} s={1.1} kind="loco" way={head} /></g>}
        {saved > 0 && <g opacity={on(p.ride.at)}><rect x={G.saved.x - 150} y={G.saved.y - 56} width={300} height={112} rx={26} fill={c.surface} stroke={c.ok} strokeWidth={6} /><Envelope x={G.saved.x - 84} y={G.saved.y} s={0.72} /><SvgText x={G.saved.x + 16} y={G.saved.y + 2} size={70} weight={700} halo={false}>{saved}</SvgText><Badge x={G.saved.x + 96} y={G.saved.y} is="ok" k={1} r={34} /></g>}
        {/* the one that fails the check */}
        {f >= O.at && <g><RailCar x={ox} y={oy} s={1.1} kind="mail" way={ox} bad={failed} turn={down > 0.02 && down < 0.9 ? (q.a * 57.3) : 0} /><Badge x={ox} y={oy - 146} is="fail" k={failed} r={34} /></g>}
        <Walker x={G.helpX[0] + 30 * (1 - on(O.person.at, 22))} y={G.floor} s={0.42} hair="long" tone="b" side={-1} arm={0.4 * on(O.person.at + 10)} happy={0.7} opacity={on(O.person.at)} /><SvgText x={G.helpX[0]} y={G.floor + 46} size={46} weight={700} opacity={on(O.person.at)} halo={false}>{O.person.name}</SvgText>
        <Glow x={G.helpX[1]} y={G.floor - 110} r={130} k={0.7 * on(O.agent.at)} color={c.claude} /><Guide x={G.helpX[1] + 30 * (1 - on(O.agent.at, 22))} y={G.floor} s={0.42} claude={1} side={-1} opacity={on(O.agent.at)} /><SvgText x={G.helpX[1]} y={G.floor + 46} size={46} weight={700} opacity={on(O.agent.at)} halo={false}>{O.agent.name}</SvgText>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
