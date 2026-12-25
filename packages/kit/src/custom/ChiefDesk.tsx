// ChiefDesk: the fourth pattern. A storm behind the window that nobody planned for; the chief decides the tasks now, they fly to three empty desks, the answers come back and become one page.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { CHIEF, FLOOR, chiefWindows, clockAt, deskTop, type ChiefDeskProps } from './newsModel';
import { NewsDesk, NewsPage, NewsRoom, PlateSwap, WallClock, arcAt } from './newsThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => chiefWindows(props as unknown as ChiefDeskProps);

export const ChiefDesk: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ChiefDeskProps, f = useCurrentFrame(), c = usePalette(), on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), hot = (at: number | undefined, len = 46) => (at === undefined ? 0 : bump(f, at, len));
  const G = CHIEF, H = p.chief, V = CHIEF.window, cl = p.claudeAt === undefined ? 0 : ramp(f, p.claudeAt, 22, EASE.smooth), storm = ramp(f, p.storm.at - 6, 26, EASE.smooth), flash = Math.max(0, ...p.storm.flashesAt.map((a) => bump(f, a, 9) + 0.8 * bump(f, a + 12, 10))), top = deskTop(G.s), wt = deskTop(1), from = { x: G.x + 150, y: top - 170 }, page = { x: G.page.x, y: top - 14 - G.page.h / 2 }, ok = on(p.answer.okAt), got = p.workers.filter((w) => f >= w.backAt + G.fly).length;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <NewsRoom f={f} id="chief" windows={[{ x: V.x, w: V.w }]} y={V.y} h={V.h} storm={storm} flash={Math.min(1, flash)} />
        <WallClock x={G.clock.x} y={G.clock.y} r={G.clock.r} min={clockAt(p.clock, f)} hot={hot(p.clock.at, 60)} text="right" opacity={1} />
        {/* lines that are drawn only now */}
        {p.workers.map((w, i) => { const x = G.workers[i], k = ramp(f, w.at - 4, 18, EASE.smooth), n = hot(p.news.at + 24 + 8 * i, 70), a = from, b = { x: x - 30, y: wt - 236 }, m = { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - 60 - 26 * i }; return <path key={x} d={`M ${a.x} ${a.y} Q ${m.x} ${m.y} ${b.x} ${b.y}`} fill="none" stroke={mixHex(c.active, c.activeHi, n)} strokeWidth={8 + 3 * n} strokeDasharray="4 19" opacity={k} {...ROUND} />; })}
        <NewsDesk x={G.x} s={G.s} w={G.w} who={2} claude={cl} look={0.9} hot={Math.max(hot(H.at, 50), H.then ? hot(H.then.at, 50) : 0)} name={<PlateSwap x={G.x} s={G.s} name={H.name} k={on(H.at)} then={H.then?.name} t={H.then ? on(H.then.at, 20) : 0} />}>
          <NewsPage x={page.x} y={page.y} w={G.page.w} h={G.page.h} written={got / p.workers.length} ok={ok} opacity={on(p.workers[0].backAt)} hot={hot(p.answer.at, 40)} /></NewsDesk>
        <Badge x={page.x + G.page.w / 2} y={page.y - G.page.h / 2} is="ok" k={ok} r={40} />
        {/* three desks that do not know their task yet */}
        {G.workers.map((x, i) => { const w = p.workers[i], given = on(w.at + G.fly - 8, 14), t = w.then ? on(w.then.at, 20) : 0, n = hot(p.news.at + 30 + 8 * i, 60), h = Math.max(hot(w.at + G.fly - 8, 50), n, w.then ? hot(w.then.at, 50) : 0); return <g key={x}><NewsDesk x={x} w={G.ww} who={[1, 3, 4][i]} claude={cl} look={-0.7} hot={h} lamp={0.45 + 0.55 * given} name={<><PlateSwap x={x} name={w.task} k={given} then={w.then?.name} t={t} />{given < 0.99 && <SvgText x={x} y={wt + 98} size={60} weight={700} fill={c.ink2} opacity={1 - given} halo={false}>?</SvgText>}</>} /></g>; })}
        {/* the tasks fly over, the answers fly back */}
        {p.workers.map((w, i) => { const b = { x: G.workers[i], y: wt + 60 }, t = ramp(f, w.at, G.fly, EASE.smooth), u = ramp(f, w.backAt, G.fly, EASE.smooth), q = arcAt(from, b, 120, t), r = arcAt({ x: b.x + 90, y: wt - 60 }, page, 130, u); return <g key={i}>{f >= w.at && t < 0.999 && <g transform={`translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) scale(${lerp(1, 0.9, t).toFixed(3)})`} opacity={Math.min(1, 5 * t + 0.3)}><rect x={-128} y={-40} width={256} height={80} rx={20} fill={c.activeSoft} stroke={c.activeHi} strokeWidth={6} /><SvgText x={0} y={2} size={44} weight={700} halo={false}>{w.task}</SvgText></g>}
          {f >= w.at + G.fly && u < 0.999 && <NewsPage x={u > 0 ? r.x : b.x + 100} y={u > 0 ? r.y : wt - 62} w={90} h={112} written={ramp(f, w.at + G.fly, 60, (z) => z)} opacity={on(w.at + G.fly)} hot={u > 0 ? 0.8 : 0} />}</g>; })}
        {/* nobody planned for it */}
        {inOut(f, p.wonder.at, p.wonder.until) > 0.01 && <g opacity={inOut(f, p.wonder.at, p.wonder.until)}><circle cx={G.x + 168} cy={top - 262} r={54} fill={c.surface} stroke={c.ink2} strokeWidth={7} strokeDasharray="15 11" /><SvgText x={G.x + 168} y={top - 259} size={68} weight={750} halo={false}>?</SvgText></g>}
        {/* the news comes in to the chief; the lines to the desks light up after it */}
        {f >= p.news.at && (() => { const k = ramp(f, p.news.at, 26, EASE.smooth), a = { x: V.x + 200, y: V.y + 120 }, b = { x: G.x + 142, y: top - 268 }, m = { x: (a.x + b.x) / 2, y: V.y + 158 }; return <g opacity={k * (1 - 0.3 * on(p.news.at + 80))} stroke={c.activeHi} strokeWidth={12} fill="none" {...ROUND}><path d={`M ${a.x} ${a.y} Q ${m.x} ${m.y} ${b.x} ${b.y}`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} /><path d={`M ${b.x + 14} ${b.y - 40} L ${b.x} ${b.y} L ${b.x + 44} ${b.y + 8}`} opacity={k > 0.8 ? 1 : 0} /></g>; })()}
        <path d={`M 0 ${FLOOR} H 1920`} stroke={c.structure} strokeWidth={9} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
