// CodeRoute: a few lines of code, and under them the ground they stand for. Either rails: every line is a station the train reaches, and each station can be tested alone. Or a trail: a goal, a few tools, a loop of rounds, no route to read, and a fence with a limit.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { monoWidth } from '../theme/textWidth';
import { tokenizeCode } from './codeModel';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { ROUTE, roundsAt, routeFit, routeWindows, type CodeRouteProps } from './mountainModel';
import { FarMountains, Flag, Guide, RailCar, Rails, StationHouse } from './mountainThings';
import { ToolSign } from './toolThings';
import { Abs, Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => routeWindows(props as unknown as CodeRouteProps);

export const CodeRoute: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as CodeRouteProps, f = useCurrentFrame(), c = usePalette(), G = ROUTE, P = G.panel, size = routeFit(p.lines, monoWidth) ?? 40, lh = size * G.lineH, h = p.lines.length * lh + 2 * P.pad, tokens = tokenizeCode(p.lines, 'python'), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), cur = p.focus.reduce((b, x, i) => (f >= x.at ? i : b), -1), now = cur >= 0 ? p.focus[cur] : undefined, prev = cur > 0 ? p.focus[cur - 1] : undefined, k = now ? on(now.at, 12) : 0;
  const lit = (no: number) => (now?.lines.includes(no) ? k : 0) + (prev?.lines.includes(no) ? 1 - k : 0), any = (now?.lines.length ? k : 0) + (prev?.lines.length ? 1 - k : 0), top = P.top + h, R = p.rails, T = p.trail;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <FarMountains y={G.floor} f={f} opacity={0.75} />
        {R && (() => { const xs = [-160, ...G.stations.map((x) => x + 60)], v = R.ridesAt.reduce((a, r) => a + ramp(f, r - 24, 26, EASE.smooth), 0), i = Math.min(2, Math.floor(v)), out = ramp(f, R.routeAt, 46, EASE.smooth), x = lerp(xs[i], xs[i + 1], v - i) + 760 * out, y = () => G.rail; return <g>
          <Rails x0={-20} x1={1940} y={y} k={ramp(f, R.at, 30, EASE.smooth)} hot={bump(f, R.routeAt, 60)} />
          {G.stations.map((sx, j) => { const a = on(R.ridesAt[j] - 6), t = on(R.testsAt[j], 14), z = Math.max(bump(f, R.ridesAt[j] - 6, 40), bump(f, R.testsAt[j], 34)); return <g key={sx} opacity={0.35 * on(R.at) + 0.65 * a}><StationHouse x={sx} y={G.rail + 2} s={G.station * (1 + 0.05 * z)} lit={a} hot={z} id={`route-${j}`} claude={j === 0 ? a : 0} look={Math.sin(f / 20)} /><SvgText x={sx} y={G.rail + 58} size={40} weight={700} mono fill={mixHex(c.ink, c.activeHi, z)}>{R.names[j]}</SvgText><Badge x={sx + 128} y={G.rail - 262} is="ok" k={t} r={38} /></g>; })}
          {[2, 1, 0].map((j) => <RailCar key={j} x={x - 158 * j} y={G.rail} s={G.train} kind={j === 0 ? 'loco' : 'mail'} way={x} />)}</g>; })()}
        {T && (() => { const n = roundsAt(T, f), q = G.ring, loop = on(T.loopAt), a = ((f - T.loopAt) / 40) * Math.PI * 2 * (f < T.loopAt ? 0 : 1), stop = f >= T.countUntilAt, bx = q.x + (loop && !stop ? 150 * Math.sin(a / 2) : 0), dir: 1 | -1 = !loop || stop || Math.cos(a / 2) >= 0 ? 1 : -1, fence = on(T.fenceAt, 30), hid = on(T.hiddenAt), pad = on(T.padAt, 20), cy = top + 60, tools = [['find', 1], ['mail', 1], ['money', 0], ['trash', 0]] as const, keep = on(T.bagAt); return <g>
          {/* a small meadow with a soft ground, where the agent walks */}
          <path d={`M 330 ${G.floor} Q 640 ${G.floor - 34} 950 ${G.floor} Z`} fill={mixHex(c.bg[1], c.active, 0.2 + 0.25 * pad)} opacity={on(T.at)} />
          <path d={`M 1240 ${G.floor} Q 1400 ${G.floor - 40} 1500 ${G.floor - 150} Q 1566 ${G.floor - 200} 1650 ${G.floor - 120} Q 1720 ${G.floor - 30} 1880 ${G.floor} Z`} fill={mixHex(c.bg[1], c.structure, 0.32)} stroke={mixHex(c.structure, c.ink, 0.2)} strokeWidth={6} opacity={on(T.at)} {...ROUND} />
          <Flag x={1566} y={G.floor - 172} s={0.92} f={f} hot={bump(f, T.goalAt, 60)} opacity={0.3 * on(T.at) + 0.7 * on(T.goalAt)} /><SvgText x={1566} y={G.floor + 46} size={44} weight={700} fill={mixHex(c.ink, c.activeHi, bump(f, T.goalAt, 60))} opacity={on(T.goalAt)}>goal</SvgText>
          {/* the route nobody can read yet */}
          <g opacity={hid}><path d={`M 960 ${G.floor - 22} Q 1060 ${G.floor - 100} 1160 ${G.floor - 40} T 1450 ${G.floor - 110}`} fill="none" stroke={c.ink2} strokeWidth={9} strokeDasharray="3 24" {...ROUND} />{[1064, 1196, 1330].map((x, i) => <SvgText key={x} x={x} y={G.floor - 130 - 14 * (i % 2)} size={76} weight={700} fill={c.ink2} opacity={on(T.hiddenAt + 12 * i)}>?</SvgText>)}</g>
          <Guide x={bx} y={G.floor + 2} s={0.42} claude={1} side={dir} step={loop && !stop ? f / 3.6 : 0} opacity={on(T.at)} />
          {/* the fence */}
          {fence > 0.01 && <g opacity={Math.min(1, 2 * fence)} stroke={mixHex(c.ink, c.activeHi, bump(f, T.fenceAt, 60))} strokeWidth={9} {...ROUND}><path d={`M 300 ${G.floor - 58} H ${lerp(300, 1864, fence)} M 300 ${G.floor - 22} H ${lerp(300, 1864, fence)}`} />{Array.from({ length: 24 }, (_, i) => 300 + 68 * i).filter((x) => x <= lerp(300, 1864, fence) + 1).map((x) => <path key={x} d={`M ${x} ${G.floor} V ${G.floor - 84}`} strokeWidth={13} />)}</g>}
          {/* the rounds */}
          {loop > 0.01 && <g opacity={loop}><circle cx={196} cy={G.floor - 128} r={88} fill={c.surface} stroke={mixHex(c.structure, c.bg[2], 0.3)} strokeWidth={14} /><path d={`M 196 ${G.floor - 216} A 88 88 0 ${n / T.max > 0.5 ? 1 : 0} 1 ${(196 + 88 * Math.sin(2 * Math.PI * Math.min(0.9999, n / T.max))).toFixed(2)} ${(G.floor - 128 - 88 * Math.cos(2 * Math.PI * Math.min(0.9999, n / T.max))).toFixed(2)}`} fill="none" stroke={stop ? c.ok : c.active} strokeWidth={14} {...ROUND} /><SvgText x={196} y={G.floor - 126} size={80} weight={700} halo={false}>{n}</SvgText><SvgText x={196} y={G.floor + 46} size={44} weight={700}>{stop ? 'stop' : 'rounds'}</SvgText></g>}
          {/* the tools: the ones it needs stay */}
          {tools.map(([sign, need], i) => { const x = 452 + 126 * i, o = need ? on(T.toolsAt + 8 * i) : inOut(f, T.bagAt - 6, undefined), off = need ? 0 : on(T.bagAt + 16); return o <= 0.01 ? null : <g key={sign} opacity={o * (1 - 0.2 * off)}><circle cx={x} cy={cy} r={44} fill={need ? c.activeSoft : c.surface} stroke={need ? mixHex(c.active, c.activeHi, Math.max(bump(f, T.toolsAt, 50), bump(f, T.bagAt, 50))) : c.ink3} strokeWidth={6 + 2 * keep * need} strokeDasharray={need ? undefined : '14 11'} />{sign === 'find' || sign === 'mail' ? <ToolSign x={x} y={cy} s={1} sign={sign} color={c.ink} /> : sign === 'money' ? <SvgText x={x} y={cy + 2} size={56} weight={700} fill={c.ink2} halo={false}>$</SvgText> : <path d={`M ${x - 20} ${cy - 14} h 40 M ${x - 8} ${cy - 24} h 16 M ${x - 15} ${cy - 12} l 4 36 h 22 l 4 -36`} fill="none" stroke={c.ink2} strokeWidth={7} {...ROUND} />}{off > 0.01 && <path d={`M ${x - 34} ${cy + 34} L ${lerp(x - 34, x + 34, off)} ${lerp(cy + 34, cy - 34, off)}`} stroke={c.ink2} strokeWidth={9} {...ROUND} />}</g>; })}
        </g>; })()}
        <path d={`M 72 ${G.floor + 12} H 1848`} stroke={c.structure} strokeWidth={9} {...ROUND} opacity={R ? 0.45 : 1} />
      </svg>
      <Abs x={P.x} y={P.top} w={P.w} h={h} opacity={on(p.codeAt)} style={{ background: c.surface, border: `5px solid ${c.structure}`, borderRadius: 26, overflow: 'hidden' }}>
        {p.lines.map((_, i) => { const o = lit(i + 1); return <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: P.pad - 5 + i * lh, height: lh }}><div style={{ position: 'absolute', inset: 0, background: c.activeSoft, opacity: o }} /><div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 13, background: c.active, opacity: o }} /><div style={{ position: 'absolute', left: 40, top: 0, height: lh, display: 'flex', alignItems: 'center', whiteSpace: 'pre', fontFamily: FONT.mono, fontSize: size, fontWeight: 500, fontVariantLigatures: 'none', opacity: 1 - 0.45 * any * (1 - o) }}>{tokens[i].map((t, j) => <span key={j} style={{ color: c.code[t.k], fontWeight: t.k === 'keyword' ? 700 : 500 }}>{t.t}</span>)}</div></div>; })}
      </Abs>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}><SvgText x={P.x + P.w - 8} y={P.top - 32} size={G.noteSize} weight={600} anchor="end" fill={c.ink2} opacity={on(p.codeAt + 10)} halo={false}>{p.note}</SvgText></svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
