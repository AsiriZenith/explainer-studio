// AppWeb: two houses, day and dark. Left three AI apps, right the systems they need, between them a web of lines. A small change breaks every line to one system; with one shared standard the same web sorts itself, and one wrench is enough.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { Badge, Person } from './hotelThings';
import { WEB, byHand, linesShown, pieces, repairsOf, roomL, webWindows, type AppWebProps } from './plugModel';
import { AppScreen, Magnify, Patch, PlugHead, ServiceArt, SocketSide, Wrench } from './plugThings';
import { Skyline } from './taxiThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => webWindows(props as unknown as AppWebProps);
const HAIR = ['long', 'short', 'dev'] as const, TONE = ['b', 'a', 'n'] as const;

export const AppWeb: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as AppWebProps, f = useCurrentFrame(), c = usePalette(), G = WEB, L = G.left, R = G.right, on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), nA = p.apps.length, nS = p.services.length;
  const dark = on(p.sky.darkAt, 40), light = on(p.sky.morningAt, 50), day = p.sky.start === 'day' ? (p.sky.morningAt !== undefined && p.sky.morningAt > (p.sky.darkAt ?? 0) ? Math.max(1 - dark, light) : 1 - dark) : light;
  const hub = on(p.hub?.at, 44), away = Math.min(1, hub * 2), rail = Math.max(0, hub * 2 - 1), C = p.change, chg = on(C?.at, 18), fixed = repairsOf(p) === 1, ok = on(p.repair?.okAt, 16), mx = G.rail.x, houseK = ramp(f, -8, 20, EASE.out);
  const mid = { x: L.x + L.w, w: R.x - L.x - L.w }, wall = mixHex(mixHex(c.structure, c.bg[2], 0.8), mixHex(c.bg[1], c.structure, 0.34), 0.25 + 0.75 * day), ground = mixHex(c.structure, c.bg[2], 0.45);
  const A = (i: number) => roomL(i, nA), S = (j: number) => roomL(j, nS), y0 = (i: number, j: number) => A(i).cy + (j - (nS - 1) / 2) * 30 * (1 - away), y1 = (i: number, j: number) => S(j).cy + (i - (nA - 1) / 2) * 30 * (1 - away);
  const shown = linesShown(p, f), lineAt = (i: number, j: number) => (p.lines ? p.lines.at + p.lines.every * (i * nS + j) : p.services[j].at + 6 + 5 * i);
  const spot = (i: number, j: number, t: number) => { const a = { x: mid.x, y: y0(i, j) }, b = { x: R.x, y: y1(i, j) }, m = { x: mx, y: (a.y + b.y) / 2 + 60 }, u = 1 - t; return { x: u * u * a.x + 2 * u * t * m.x + t * t * b.x, y: u * u * a.y + 2 * u * t * m.y + t * t * b.y }; };
  const E = p.count, eqOut = E?.until === undefined ? 1 : 1 - ramp(f, E.until, 14, EASE.swift), byPieces = E ? on(E.piecesAt, 14) : 0;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <defs><clipPath id="web-sky"><rect x={mid.x} y={G.top} width={mid.w} height={G.floor - G.top} /></clipPath></defs>
        {/* the sky between the houses */}
        <g opacity={houseK} clipPath="url(#web-sky)"><rect x={mid.x} y={G.top} width={mid.w} height={G.floor - G.top} fill={mixHex(c.structure, c.bg[1], 0.3)} opacity={0.34 * day} /><Skyline y={G.floor} opacity={0.75} />
          <g opacity={1 - day} fill={mixHex(c.structure, c.ink, 0.5)}><path transform="translate(852 222) scale(0.62)" d="M 6 -62 a 62 62 0 1 0 54 92 a 50 50 0 0 1 -54 -92 Z" />{[[660, 190], [742, 262], [1130, 196], [1010, 200], [1276, 320], [690, 420]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 2 ? 4 : 6} opacity={0.8} />)}</g>
          <g opacity={day * 0.9} transform={`translate(852 ${(218 + 220 * (1 - day)).toFixed(1)}) scale(0.72)`}><circle r={40} fill={creamOf(c)} /><path d={Array.from({ length: 8 }, (_, i) => { const q = (i * Math.PI) / 4; return `M ${(56 * Math.cos(q)).toFixed(1)} ${(56 * Math.sin(q)).toFixed(1)} L ${(72 * Math.cos(q)).toFixed(1)} ${(72 * Math.sin(q)).toFixed(1)}`; }).join(' ')} stroke={creamOf(c)} strokeWidth={8} {...ROUND} /></g></g>
        {/* the two houses */}
        <g opacity={houseK}>{[L, R].map((h, i) => <g key={i}><rect x={h.x} y={G.top} width={h.w} height={G.floor - G.top} fill={wall} stroke={c.ink} strokeWidth={8} /><path d={`M ${h.x - 18} ${G.top} H ${h.x + h.w + 18}`} stroke={c.ink} strokeWidth={14} {...ROUND} /></g>)}
          {Array.from({ length: nA - 1 }, (_, i) => <path key={i} d={`M ${L.x} ${A(i + 1).y} h ${L.w}`} stroke={c.ink} strokeWidth={7} />)}{Array.from({ length: nS - 1 }, (_, i) => <path key={i} d={`M ${R.x} ${S(i + 1).y} h ${R.w}`} stroke={c.ink} strokeWidth={7} />)}<path d={`M 78 ${G.floor} H 1842`} stroke={ground} strokeWidth={12} {...ROUND} /></g>
        {/* by hand: a line from every app to every system */}
        {away < 0.99 && p.apps.map((a, i) => p.services.map((_, j) => {
          const at = lineAt(i, j), k = ramp(f, at, 14, EASE.smooth); if (k <= 0.01) return null; const hit = C && !fixed && j === C.service - 1 && a.breakAt !== undefined, br = hit ? on(a.breakAt, 14) : 0, mend = hit && p.teams ? ramp(f, p.teams.fixAt + 12 * i, 16, EASE.out) : 0, gap = br * (1 - mend), fresh = Math.max(bump(f, at, 30), mend * bump(f, (p.teams?.fixAt ?? 0) + 12 * i, 40)), a0 = { x: mid.x, y: y0(i, j) }, b0 = { x: R.x, y: y1(i, j) }, my = (a0.y + b0.y) / 2 + 60;
          const col = gap > 0.3 ? c.fail : mixHex(mixHex(c.structure, c.ink, 0.25), c.activeHi, Math.max(fresh, 0.75 * mend)), o = (1 - away) * (C && !fixed && f > C.at + 60 && !hit ? 0.55 : 1);
          if (gap > 0.02) { const s1 = spot(i, j, 0.36), s2 = spot(i, j, 0.68); return <g key={`${i}${j}`} fill="none" stroke={c.fail} strokeWidth={8} strokeDasharray="20 13" opacity={o} {...ROUND}><path d={`M ${a0.x} ${a0.y} Q ${lerp((a0.x + s1.x) / 2, a0.x + 120, gap)} ${lerp(s1.y, a0.y - 8, gap)} ${lerp(s1.x, a0.x + 150, gap)} ${lerp(s1.y, a0.y + 100, gap)}`} /><path d={`M ${b0.x} ${b0.y} Q ${lerp((b0.x + s2.x) / 2, b0.x - 100 - 24 * i, gap)} ${lerp(s2.y, b0.y - 6, gap)} ${lerp(s2.x, b0.x - 120 - 36 * i, gap)} ${lerp(s2.y, b0.y + 110, gap)}`} /></g>; }
          const q = spot(i, j, 0.52); return <g key={`${i}${j}`} opacity={o}><path d={`M ${a0.x} ${a0.y} Q ${mx} ${my} ${b0.x} ${b0.y}`} fill="none" stroke={col} strokeWidth={6 + 3 * Math.max(fresh, mend)} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} {...ROUND} />{mend > 0.01 && p.teams && <Patch x={q.x - 60 + 60 * i} y={spot(i, j, 0.43 + 0.09 * i).y} s={(0.8 + 0.2 * mend) * (1 + 0.25 * bump(f, p.teams.waysAt + 8 * i, 40))} way={i} opacity={mend} />}</g>; }))}
        {/* one standard: a rail between the houses, plugs from the right, sockets from the left */}
        {p.hub && rail > 0.01 && <g opacity={rail} {...ROUND}><rect x={mx - 22} y={lerp(505, G.rail.y, rail)} width={44} height={G.rail.h * rail} rx={20} fill={mixHex(c.active, c.bg[2], 0.45)} stroke={c.activeHi} strokeWidth={7} />
          {p.apps.map((_, i) => { const k = on(p.hub!.appsAt + 8 * i, 16), y = A(i).cy, h = Math.max(bump(f, p.hub!.appsAt + 8 * i, 34), bump(f, p.calmAt ?? -99, 50), byPieces * bump(f, E?.piecesAt ?? -99, 50)); return <g key={`a${i}`} opacity={k}><path d={`M ${mid.x + 6} ${y} H ${mid.x + 74} M ${mid.x + 152} ${y} H ${mx - 24}`} stroke={mixHex(c.structure, c.activeHi, 0.4 + 0.6 * h)} strokeWidth={9} /><SocketSide x={mid.x + 148} y={y} s={0.94 + 0.08 * h} turn={180} hot={0.5 + 0.5 * h} no={E ? nS + i + 1 : undefined} /></g>; })}
          {p.services.map((_, j) => { const at = p.hub!.serversAt + 7 * j, k = on(at, 18), y = S(j).cy, me = C && fixed && j === C.service - 1, rep = me && p.repair ? on(p.repair.at, 14) : 0, h = Math.max(bump(f, at, 34), byPieces * bump(f, E?.piecesAt ?? -99, 50), me ? bump(f, C!.at, 50) : 0), px = lerp(1210, mx + 62, k); return <g key={`s${j}`} opacity={k}><path d={`M ${R.x} ${y} H ${px + 100}`} stroke={mixHex(c.structure, c.activeHi, 0.4 + 0.6 * h)} strokeWidth={9} /><PlugHead x={px} y={y} turn={180} s={1 + 0.1 * h} hot={Math.max(h, 0.35)} ok={me ? ok : 0} no={E ? j + 1 : undefined} />{me && p.repair && <><Wrench x={px + 200} y={y + 66 - 20 * Math.abs(Math.sin((f - p.repair.at) / 8)) * (1 - ok)} s={0.92} turn={-32 + 22 * Math.sin((f - p.repair.at) / 8) * (1 - ok)} opacity={rep} /><Badge x={px + 104} y={y - 48} is="ok" k={ramp(f, p.repair.okAt, 14, EASE.overshoot)} r={32} /></>}</g>; })}
          <g transform={`translate(${mx} 505)`}><rect x={-88} y={-37} width={176} height={74} rx={22} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={7} /><SvgText x={0} y={3} size={56} weight={700} fill={c.activeHi} halo={false}>{p.hub.name}</SvgText></g></g>}
        {/* the apps */}
        {p.apps.map((a, i) => { const q = A(i), k = ramp(f, a.at, 18, EASE.out), T = p.teams, br = on(a.breakAt, 12), mend = T && !fixed ? ramp(f, T.fixAt + 12 * i, 16, EASE.out) : 0, bad = br * (1 - mend), works = Math.max(on(p.worksAt, 14) * (1 - on(p.worksUntilAt, 12)), mend, on(p.calmAt === undefined ? undefined : p.calmAt + 6 * i, 14)), here = day, seek = T ? on(T.searchAt + 6 * i, 14) * (1 - on(T.fixAt, 12)) : 0, wr = T ? on(T.fixAt + 6 * i, 12) : 0, hy = q.y + q.h - 8 - 190 * G.person.s; return <g key={i} opacity={k}>
          <SvgText x={L.x + 30} y={q.y + 38} size={42} weight={700} anchor="start" halo={false}>{a.name}</SvgText><AppScreen x={G.screen.x} y={q.y + q.h / 2 + 22} w={G.screen.w} h={G.screen.h} sign={a.sign} hot={bump(f, a.at, 34)} bad={bad} ok={works} />
          <Person x={G.person.x} y={hy + 12 * (1 - here)} s={G.person.s} hair={HAIR[i % 3]} tone={TONE[i % 3]} happy={bad > 0.3 || seek > 0.3 ? 0 : 0.7} opacity={here} /><Magnify x={G.person.x + 84 + 16 * Math.sin(f / 9 + i)} y={hy + 40 + 12 * Math.cos(f / 9 + i)} s={0.74} opacity={seek} /><Wrench x={G.person.x + 92} y={hy + 40} s={0.76} turn={24 + 16 * Math.sin(f / 7 + i) * (1 - (T ? on(T.waysAt + 30, 20) : 0))} opacity={wr} />
          <Badge x={G.screen.x + G.screen.w / 2 + 10} y={q.y + q.h / 2 - 28} is={bad > 0.4 ? 'fail' : 'ok'} k={bad > 0.4 ? br : works} r={34} /></g>; })}
        {/* the systems */}
        {p.services.map((s, j) => { const q = S(j), k = ramp(f, s.at, 18, EASE.out), me = C && j === C.service - 1, pulse = me ? Math.max(bump(f, C!.at, 40), bump(f, C!.at + 34, 40)) : 0; return <g key={j} opacity={k}>{pulse > 0.01 && <rect x={R.x + 12} y={q.y + 12} width={R.w - 24} height={q.h - 24} rx={14} fill={c.activeSoft} stroke={c.activeHi} strokeWidth={6} opacity={pulse} />}<ServiceArt x={G.art} y={q.cy} s={1.02 + 0.08 * Math.max(pulse, bump(f, s.at, 30))} kind={s.kind} hot={Math.max(pulse, bump(f, s.at, 34))} /><SvgText x={G.name.x} y={q.cy - (me ? 26 : 0)} size={G.name.size} weight={700} anchor="start" halo={false}>{s.name}</SvgText>
          {me && <><SvgText x={G.name.x} y={q.cy + 30 - 16 * chg} size={G.name.field} weight={700} mono anchor="start" fill={c.ink2} opacity={1 - chg} halo={false}>{C!.was}</SvgText><SvgText x={G.name.x} y={q.cy + 30 + 16 * (1 - chg)} size={G.name.field} weight={700} mono anchor="start" fill={c.activeHi} opacity={chg} halo={false}>{C!.now}</SvgText></>}
          {me && p.repair?.person && <Person x={1766} y={q.y + q.h - 6 - 190 * 0.4} s={0.4} hair="dev" tone="a" happy={0.3 + 0.7 * ok} opacity={on(p.repair.person.at, 18)} />}</g>; })}
        {/* the count */}
        {E && eqOut > 0.01 && <g opacity={eqOut}>{byPieces < 0.99 && (() => { const k = on(E.timesAt, 14) * (1 - on(p.hub?.serversAt, 12)), sum = on(E.sumAt, 14); return <g opacity={k}><SvgText x={960} y={G.eq.y} size={G.eq.size} weight={700} halo={false}><tspan>{nA} × {nS}</tspan><tspan fill={c.activeHi} fillOpacity={0.25 + 0.75 * Math.max(sum, 0)}>{`\u00a0\u00a0=\u00a0\u00a0${shown || byHand(p)}`}</tspan><tspan fontSize={52} fill={c.ink2}>{'\u00a0\u00a0connections'}</tspan></SvgText></g>; })()}
          {p.hub && (() => { const k = on(p.hub.serversAt, 14), k2 = on(p.hub.appsAt, 14); return <g opacity={k}><SvgText x={960} y={G.eq.y} size={G.eq.size} weight={700} halo={false}><tspan>{nS}</tspan><tspan fontSize={52} fill={c.ink2}>{'\u00a0servers'}</tspan><tspan fillOpacity={k2}>{`\u00a0\u00a0+\u00a0\u00a0${nA}`}</tspan><tspan fontSize={52} fill={c.ink2} fillOpacity={k2}>{'\u00a0apps'}</tspan><tspan fill={c.activeHi} fillOpacity={byPieces}>{`\u00a0\u00a0=\u00a0\u00a0${pieces(p)}`}</tspan><tspan fontSize={52} fill={c.activeHi} fillOpacity={byPieces}>{'\u00a0pieces'}</tspan></SvgText></g>; })()}</g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
