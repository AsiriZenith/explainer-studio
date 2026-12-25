// NamedPlug: the plug gets its real name. The people who know the calendar build one plug for it; every app has the same socket, and the plug fits all of them.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { ROUND, bump, lerp } from './flowShared';
import { NAMED, namedWindows, type NamedPlugProps } from './plugModel';
import { AppIcon, PlugHead, ServiceArt, SocketSide } from './plugThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => namedWindows(props as unknown as NamedPlugProps);

export const NamedPlug: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as NamedPlugProps, f = useCurrentFrame(), c = usePalette(), G = NAMED, on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out));
  const open = on(p.short.ats[0]?.at, 20), pk = on(p.plug.at, 26), ak = on(p.appsAt, 20), speak = Math.max(0, ...G.app.ys.map((_, i) => bump(f, p.speakAt + 7 * i, 44))), use = (i: number) => ramp(f, p.useAt + 9 * i, 26, EASE.smooth), P = G.plug, B = G.cal, A = G.app, start = on(p.service.at, 20);
  // before the plug has a job it hangs in the middle, large, beside its socket
  const lead = 1 - ramp(f, p.service.at - 6, 24, EASE.smooth), meet = 0.5 - 0.5 * Math.cos(Math.min(1, Math.max(0, (f - p.short.at) / 60)) * Math.PI);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <SvgText x={960} y={G.head.y} size={G.head.size} weight={700} fill={c.activeHi} opacity={on(p.short.at) * (1 - open)} halo={false}>{p.short.name}</SvgText>
        {open > 0.01 && <SvgText x={960} y={G.head.y} size={G.head.words} weight={700} opacity={open} halo={false}><tspan fill={c.activeHi}>{p.short.name}</tspan>{p.short.words.map((w, i) => <tspan key={i} fillOpacity={on(p.short.ats[i].at, 12)}>{(i ? ' ' : '\u00a0\u00a0\u00a0')}<tspan fill={c.activeHi}>{w[0]}</tspan>{w.slice(1)}</tspan>)}</SvgText>}
        <SvgText x={960} y={G.note.y} size={G.note.size} weight={600} fill={c.ink2} halo={false}>{p.notes.map((n, i) => <tspan key={i} fillOpacity={on(n.at, 14)}>{(i ? '\u00a0\u00a0·\u00a0\u00a0' : '') + n.text}</tspan>)}</SvgText>
        <path d={`M 96 ${G.floor} H 1824`} stroke={c.structure} strokeWidth={9} {...ROUND} />
        {/* first only the two shapes */}
        {lead > 0.01 && <g opacity={lead} {...ROUND}><path d={`M 96 596 H ${lerp(420, 700, meet)}`} stroke={c.ink2} strokeWidth={24} /><PlugHead x={lerp(640, 984, meet)} y={596} s={2.3} hot={meet} /><SocketSide x={990} y={596} s={2.3} hot={meet} /><path d="M 1170 596 H 1824" stroke={mixHex(c.structure, c.activeHi, meet)} strokeWidth={24} />{meet > 0.99 && [0, 1, 2, 3, 4].map((i) => { const u = ((f - p.short.at - 60) / 130 + i / 5) % 1; return <circle key={i} cx={lerp(110, 1810, u)} cy={596} r={9} fill={c.ink} opacity={u > 0.36 && u < 0.64 ? 0 : 0.9 * ramp(f, p.short.at + 60, 20, EASE.out)} />; })}</g>}
        {/* the calendar and the people who know it */}
        {start > 0.01 && <g opacity={start}><path d={`M ${B.x} ${B.y + 120} V ${G.floor - 6} M ${B.x - 90} ${G.floor - 6} H ${B.x + 90}`} stroke={c.ink} strokeWidth={15} {...ROUND} /><ServiceArt x={B.x} y={B.y} s={2.05 + 0.08 * bump(f, p.service.at, 34)} kind="calendar" hot={bump(f, p.service.at, 40)} />
          {G.people.map((x, i) => <Walker key={i} x={x} y={G.floor} s={0.62} hair={i ? 'dev' : 'long'} tone={i ? 'a' : 'b'} side={i ? -1 : 1} arm={0.5 + 0.5 * bump(f, p.plug.at - 10, 60)} happy={0.8} opacity={ramp(f, p.peopleAt + 8 * i, 16, EASE.out)} />)}</g>}
        {/* the plug they build, once */}
        {pk > 0.01 && <g {...ROUND}><path d={`M ${B.x + 122} ${B.y - 70} C ${B.x + 254} ${B.y - 140} ${P.x - 246} ${P.y} ${P.x - 190} ${P.y}`} fill="none" stroke={mixHex(c.ink2, c.activeHi, 0.4)} strokeWidth={17} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - pk} opacity={pk} />
          {/* it goes to every app */}{A.ys.map((y, i) => { const k = use(i), x1 = A.x - 2; return k <= 0.01 ? null : <g key={i} opacity={Math.min(1, 3 * k)}><path d={`M ${P.x + 6} ${P.y} C ${P.x + 160} ${P.y} ${lerp(P.x + 60, x1 - 300, k)} ${lerp(P.y, y, k)} ${lerp(P.x + 60, x1 - 108, k)} ${lerp(P.y, y, k)}`} fill="none" stroke={c.activeHi} strokeWidth={10} /><PlugHead x={lerp(P.x + 90, x1 - 4, k)} y={lerp(P.y, y, k)} s={0.98} hot={0.6} /></g>; })}
          <PlugHead x={P.x} y={P.y} s={P.s * (0.5 + 0.5 * pk) * (1 + 0.08 * bump(f, p.plug.wasAt, 36))} hot={Math.max(0.4, bump(f, p.plug.at, 50))} opacity={pk} /></g>}
        <g opacity={pk}><SvgText x={P.x - 60} y={P.y - 122} size={56} weight={700} fill={c.activeHi} halo={false}>{p.plug.name}</SvgText><SvgText x={P.x - 60} y={P.y + 126} size={46} weight={650} fill={c.ink2} opacity={on(p.plug.wasAt)} halo={false}>= {p.plug.was}</SvgText></g>
        {/* the apps, each with the same socket */}
        {p.apps.map((a, i) => { const y = A.ys[i], k = ramp(f, p.appsAt + 6 * i, 18, EASE.out), inn = ramp(f, p.useAt + 9 * i + 24, 12, EASE.out), h = Math.max(speak * 0.8, bump(f, p.useAt + 9 * i + 24, 40), bump(f, p.socket.wasAt, 40)); return <g key={i} opacity={Math.max(0.3 * start, k * ak)}><rect x={A.x + 30} y={y - A.h / 2} width={A.w - 30} height={A.h} rx={20} fill={mixHex(c.surface, c.activeSoft, 0.3 + 0.7 * inn)} stroke={mixHex(c.structure, c.activeHi, Math.max(h, 0.8 * inn))} strokeWidth={7} /><SocketSide x={A.x} y={y} s={1.06} hot={Math.max(h, inn)} /><AppIcon x={A.x + 158} y={y} s={1.04} sign={a.sign} /><SvgText x={A.x + 222} y={y + 2} size={44} weight={700} anchor="start" halo={false}>{a.name}</SvgText></g>; })}
        <SvgText x={B.x} y={G.name} size={46} weight={700} opacity={start} halo={false}>{p.service.name}</SvgText>
        <SvgText x={A.x + A.w / 2} y={G.name} size={46} weight={700} opacity={on(p.socket.at)} halo={false}><tspan fill={c.activeHi}>{p.socket.name}</tspan><tspan fill={c.ink2} fillOpacity={on(p.socket.wasAt)}>{`\u00a0\u00a0= ${p.socket.was}`}</tspan></SvgText>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
