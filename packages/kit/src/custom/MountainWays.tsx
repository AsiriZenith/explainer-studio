// MountainWays: two ways over one mountain at dark. Left a small train on its rails, three stations, the same time every day. Right a guide with a lamp, around the snow, over another bridge, up to the summit. Later the train is a workflow and the guide is an agent (Claude), and at the end the guide finds something on the top.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { InvoiceCard } from './formThings';
import { Badge, SwapName } from './hotelThings';
import { Flag, Guide, MountainScene, PlankBridge, RailCar, Rails, SnowHeap, StationHouse } from './mountainThings';
import { PATH_WAY, RAIL, WAYS, guideAlong, onWay, placeU, railTurn, railX, railY, trainStop, trainTime, wayPath, waysCamera, waysWindows, type MountainWaysProps } from './mountainModel';
import { Magnify, Wrench } from './plugThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => waysWindows(props as unknown as MountainWaysProps);

export const MountainWays: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as MountainWaysProps, f = useCurrentFrame(), c = usePalette(), G = WAYS, on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), hot = (at: number | undefined, len = 46) => (at === undefined ? 0 : bump(f, at, len));
  const cam = waysCamera(p.focus, f, (a, b, d) => ramp(a, b, d, EASE.smooth)), all = Math.max(0, ...p.pulses.map((a) => hot(a, 50))), T = p.train, U = p.guide, run = trainStop(p, f), tx = railX(run.v), arrived = (stop: number) => { const m = T.moves.find((q) => q.to >= stop); return m === undefined ? undefined : m.to === stop ? m.until - 8 : m.at + ((m.until - m.at) * stop) / m.to; };
  const gd = guideAlong(p, f), gu = gd.v, g = onWay(PATH_WAY, gu), ahead = onWay(PATH_WAY, Math.min(1, gu + 0.012)), side: 1 | -1 = ahead.x > g.x + 0.5 ? 1 : -1, cl = U.claudeAt === undefined ? 0 : ramp(f, U.claudeAt, 22, EASE.smooth), u0 = placeU(U.start), broken = ramp(f, p.bridge.breakAt, 20, EASE.smooth), second = on(p.bridge.secondAt, 20), think = (U.toolsAt === undefined || f < U.toolsAt ? 1 : ramp(f, U.toolsAt + 62, 10, EASE.out)) * Math.max(0, ...U.thinks.map((k) => inOut(f, k.at, k.until))), end = p.find ? on(p.find.at, 18) : 0, gorge = G.gorge;
  const seen = { rails: 1 - Math.max(0, Math.min(1, (cam.x - 960) / 140)), path: 1 - Math.max(0, Math.min(1, (960 - cam.x) / 140)) };
  const board = (B: { x: number; y: number; w: number; h: number }, k: number, caption: string, text: string, ok: number, open = 0) => (k <= 0.01 ? null : <g opacity={k} {...ROUND}><rect x={B.x - B.w / 2} y={B.y - B.h / 2} width={B.w} height={B.h} rx={22} fill={c.surface} stroke={ok > 0.4 ? c.ok : mixHex(c.structure, c.activeHi, open)} strokeWidth={6} /><SvgText x={B.x} y={B.y - 46} size={36} weight={650} fill={c.ink2} halo={false}>{caption}</SvgText><SvgText x={B.x - 34 * ok} y={B.y + 28} size={84} weight={700} mono fill={c.ink} halo={false}>{text}</SvgText><Badge x={B.x + B.w / 2 - 58} y={B.y + 26} is="ok" k={ok} r={34} /></g>);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={ramp(f, -8, 20, EASE.out)} transform={`translate(960 540) scale(${cam.z.toFixed(4)}) translate(${(-cam.x).toFixed(2)} ${(-cam.y).toFixed(2)})`}>
          <MountainScene f={f} />
          {/* the summit, and the last stop far below it */}
          <Flag x={1238} y={208} s={0.62} f={f} hot={Math.max(hot(p.goalAt, 70), end)} ok={end} />
          <Rails x0={-60} x1={RAIL.end + 40} y={railY} hot={Math.max(all, hot(p.names.rails.then?.at))} />
          <Flag x={RAIL.stops[4] + 62} y={railY(RAIL.stops[4]) + 2} s={0.86} f={f + 9} ok={on(arrived(4))} hot={hot(arrived(4))} />
          {RAIL.stations.map((x, i) => { const a = arrived(i + 1), n = p.stations.names[i], lit = Math.max(on(a), T.moves.length ? 0 : 0.6), h = Math.max(hot(a), hot(n?.at), hot(p.stations.claudeAt === undefined ? undefined : p.stations.claudeAt + 8 * i)); return <g key={x} opacity={on(p.stations.at - 8 + 6 * i, 14)}><StationHouse x={x - 8} y={railY(x) + 2} s={0.8} lit={lit} hot={h} claude={p.stations.claudeAt === undefined || !p.stations.claudeIn.includes(i + 1) ? 0 : ramp(f, p.stations.claudeAt + 8 * i, 20, EASE.out)} id={`ways-st-${i}`} />{n && <SvgText x={x - 4} y={railY(x) + 50} size={44} weight={700} fill={mixHex(c.ink, c.activeHi, h)} opacity={on(n.at)}>{n.name}</SvgText>}{T.okAt !== undefined && <Badge x={x + 66} y={railY(x) - 150} is="ok" k={a === undefined ? 0 : on(Math.max(a, T.okAt))} r={26} />}</g>; })}
          {[T.cars, T.cars, 'loco' as const].map((kind, i, a) => { const x = tx - (a.length - 1 - i) * 96; return <RailCar key={i} x={x} y={railY(x)} s={0.82} kind={kind} turn={railTurn(x)} way={x} hot={0.5 * hot(p.names.rails.at)} opacity={on(T.at)} />; })}
          {/* the path: planned in dots, walked as a light line */}
          <path d={wayPath(PATH_WAY, 0, u0)} fill="none" stroke={c.ink2} strokeWidth={6} opacity={0.35} {...ROUND} />
          <path d={`M 1590 752 L 1408 726 L 1220 694 M 1080 664 Q 1100 626 1236 580 L 1392 556 L 1530 500`} fill="none" stroke={c.ink2} strokeWidth={6} strokeDasharray="4 17" opacity={0.55 * on(U.at)} {...ROUND} />
          <SnowHeap {...G.snow} s={0.92} opacity={on(p.snowAt, 18)} hot={hot(p.snowAt)} />
          <PlankBridge x={gorge.x} y={566} w={128} broken={broken} hot={hot(p.bridge.at)} opacity={on(p.bridge.at, 12)} />
          <PlankBridge x={gorge.x + 6} y={446} w={92} hot={Math.max(hot(p.bridge.secondAt, 60), 0.35 * second)} opacity={second} />
          <path d={wayPath(PATH_WAY, u0, gu)} fill="none" stroke={mixHex(c.activeHi, c.claude, 0)} strokeWidth={9} opacity={0.85} {...ROUND} />
          {gu < 0.995 && <path d={wayPath(PATH_WAY, gu + 0.02, Math.min(1, gu + 0.02 + 0.07 * think))} fill="none" stroke={cl > 0.5 ? c.claude : c.activeHi} strokeWidth={10} strokeDasharray="2 18" {...ROUND} />}
          <Guide x={g.x} y={g.y + 4} s={G.guide} claude={cl} side={side} step={gd.moving ? f / 3.6 : 0} happy={0.7} arm={0.5 + 0.25 * think} opacity={on(U.at, 14)} />
          {think > 0.01 && <g opacity={think} transform={`translate(${(g.x + 6).toFixed(1)} ${(g.y - 262).toFixed(1)})`} {...ROUND}><circle r={36} fill={c.bg[2]} stroke={cl > 0.5 ? c.claude : c.activeHi} strokeWidth={6} /><g stroke="none"><SvgText x={0} y={2} size={48} weight={700} fill={c.ink} halo={false}>?</SvgText></g></g>}
          {U.toolsAt !== undefined && [0, 1].map((i) => { const k = ramp(f, U.toolsAt! + 10 * i, 22, EASE.smooth), out = 1 - ramp(f, U.toolsAt! + 48, 14, EASE.smooth); return k * out <= 0.01 ? null : <g key={i} opacity={Math.min(1, 2 * k) * out} transform={`translate(${(g.x + (i ? 62 : -62)).toFixed(1)} ${(g.y - 262 - 40 * (1 - k)).toFixed(1)})`}><circle r={44} fill={c.activeSoft} stroke={c.activeHi} strokeWidth={6} />{i ? <Magnify x={-6} y={-6} s={0.62} /> : <Wrench x={0} y={0} s={0.56} turn={28} />}</g>; })}
          {p.notes.map((n) => <SvgText key={n.text} {...G.note[n.place]} size={G.note.size} weight={700} fill={c.ink} opacity={inOut(f, n.at, n.until)}>{n.text}</SvgText>)}
          {T.clock && board(G.boardL, on(T.clock.at) * seen.rails, T.clock.doneAt === undefined || f >= T.clock.doneAt ? T.clock.caption : 'on the way', trainTime(run.v), on(T.clock.doneAt), run.moving ? 0.5 : 0)}
          {U.clock && board(G.boardR, on(U.clock.at) * seen.path, U.clock.caption, '?', 0, 0.4 + 0.6 * hot(U.clock.at, 60))}
          {[['rails', G.name.rails] as const, ['path', G.name.path] as const].map(([k, x]) => { const n = p.names[k], late = on(n.gistThen?.at, 14), h = Math.max(all, hot(n.gistThen?.at, 60)); return <g key={k} opacity={seen[k]}><SwapName x={x} y={G.name.y} f={f} n={n} size={G.name.size} ramp={(a, b, d) => ramp(a, b, d, EASE.out)} />{n.gist && <SvgText x={x} y={G.gist.y} size={G.gist.size} weight={650} fill={c.ink2} opacity={on(n.gist.at) * (1 - late)} halo={false}>{n.gist.text}</SvgText>}{n.gistThen && <SvgText x={x} y={G.gist.y} size={G.gist.size} weight={700} fill={mixHex(c.ink, c.activeHi, h)} opacity={late} halo={false}>{n.gistThen.text}</SvgText>}</g>; })}
          {/* what the guide found: the same bill, twice */}
          {p.find && end > 0.01 && (() => { const B = G.find, t = ramp(f, p.find.at + 8, 26, EASE.out), m = ramp(f, p.find.at + 26, 30, EASE.smooth); return <g opacity={end} transform={`translate(0 ${(20 * (1 - end)).toFixed(1)})`} {...ROUND}><path d={`M ${B.x - B.w / 2 + 10} ${B.y + 40} L 1396 200 L ${B.x - B.w / 2 + 10} ${B.y + 86} Z`} fill={c.surface} stroke={c.claude} strokeWidth={6} /><rect x={B.x - B.w / 2} y={B.y - B.h / 2} width={B.w} height={B.h} rx={26} fill={c.surface} stroke={c.claude} strokeWidth={6} /><path d={`M ${B.x - B.w / 2 + 4} ${B.y + 44} V ${B.y + 82}`} stroke={c.surface} strokeWidth={12} /><InvoiceCard x={B.x - 100 * t} y={B.y - 32} w={210} h={250} s={0.56} no="7" /><InvoiceCard x={B.x + 100 * t} y={B.y - 32} w={210} h={250} s={0.56} no="7" /><g opacity={m}><SvgText x={B.x} y={B.y - 34} size={76} weight={700} fill={c.activeHi} halo={false}>=</SvgText></g><SvgText x={B.x} y={B.y + 84} size={48} weight={700} opacity={m} halo={false}>{p.find.text}</SvgText></g>; })()}
        </g>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
