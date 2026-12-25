// NewsOffice: the everyday picture. A newspaper office at nine in the evening: first one person with six jobs and two piles, then five desks with one job each, papers between them, and over them the five ways to connect desks.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, bump, inOut } from './flowShared';
import { Badge } from './hotelThings';
import { FIVE, FLOOR, OFFICE, clockAt, deskTop, officeWindows, type NewsOfficeProps } from './newsModel';
import { JobSign, NewsDesk, NewsPage, NewsRoom, PatternArt, Plate, WallClock, arcAt } from './newsThings';
import { Band } from './whiteShared';
import { creamOf } from './cakeThings';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => officeWindows(props as unknown as NewsOfficeProps);

export const NewsOffice: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as NewsOfficeProps, f = useCurrentFrame(), c = usePalette(), on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), hot = (at: number | undefined, len = 46) => (at === undefined ? 0 : bump(f, at, len));
  const G = OFFICE, S = p.solo, Q = G.solo, lampK = f < p.lampsAt ? 0 : f < p.lampsAt + 5 ? 0.5 : f < p.lampsAt + 8 ? 0.25 : 1, away = ramp(f, S.awayAt, 24, EASE.smooth), solo = 1 - away, min = clockAt(p.clock, f), late = p.clock.moves.length ? Math.max(...p.clock.moves.map((m) => bump(f, m.at, m.until - m.at + 30))) : 0, wall = 1 - ramp(f, p.patternsAt[0] - 14, 14, EASE.out), done = S.jobs.filter((j) => f >= j.at).length, top = deskTop(Q.s), P = S.page, bad = on(P.failAt), pk = on(P.at) * (1 - away);
  const walk = p.patternsAt.map((_, i) => hot(p.walkAt + 11 * i, 34)), flying = f >= p.pathsAt ? 1 - ramp(f, p.patternsAt[0] - 14, 14, EASE.out) : 0;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <NewsRoom f={f} id="office" lamps={[1130, 1720]} lampK={lampK} dim={1 - wall} />
        <WallClock x={G.clock.x} y={G.clock.y} r={G.clock.r} min={min} hot={Math.max(hot(p.clock.at, 60), late)} opacity={on(p.clock.at, 20) * wall} /><SvgText x={G.clock.x} y={G.clock.y + G.clock.r + 104} size={42} weight={700} fill={mixHex(c.ink2, c.activeHi, hot(p.goal.at, 60))} opacity={inOut(f, p.goal.at, S.at + 8)}>{p.goal.text}</SvgText>
        {/* one person, all jobs */}
        {solo > 0.01 && <g transform={`translate(0 ${(40 * away).toFixed(1)})`}><NewsDesk x={960} s={Q.s} w={Q.w / Q.s} who={1} lamp={lampK} there={on(S.at)} happy={0.7 - 0.13 * done - 0.2 * late} opacity={solo}>
          {S.jobs.map((j, i) => { const side = i % 2 ? 1 : -1, row = Math.floor(i / 2), k = ramp(f, j.at - 4, 14, EASE.out), x = 960 + side * Q.dx + [0, 12, -8][row] * side, y = top - 52 - row * (Q.card.h - 6) - 90 * (1 - k); return <g key={j.text} opacity={Math.min(1, k * 1.6)} transform={`translate(${x} ${y.toFixed(1)}) rotate(${[-1.6, 2, -2.4][row] * side})`}><rect x={-Q.card.w / 2} y={-Q.card.h / 2} width={Q.card.w} height={Q.card.h} rx={10} fill={creamOf(c)} stroke={mixHex(c.structure, c.activeHi, hot(j.at, 34))} strokeWidth={7} /><SvgText x={0} y={2} size={Q.card.size} weight={750} fill={c.bg[2]} halo={false}>{j.text}</SvgText></g>; })}
        </NewsDesk></g>}
        {pk > 0.01 && <g opacity={pk} transform={`translate(0 ${(30 * (1 - pk)).toFixed(1)}) rotate(3 ${G.page.x} ${G.page.y})`}><rect x={G.page.x - G.page.w / 2} y={G.page.y - G.page.h / 2} width={G.page.w} height={G.page.h} rx={12} fill={creamOf(c)} stroke={bad > 0.4 ? c.fail : c.structure} strokeWidth={8} strokeDasharray={bad > 0.4 ? '18 13' : undefined} {...ROUND} /><SvgText x={G.page.x} y={G.page.y - 146} size={46} weight={750} fill={c.bg[2]} halo={false}>{P.name}</SvgText><path d={`M ${G.page.x - 136} ${G.page.y - 110} h 272`} stroke={c.bg[2]} strokeWidth={6} opacity={0.5} />
          {P.words.map((w, i) => <SvgText key={i} x={G.page.x} y={G.page.y - 56 + 70 * i} size={58} weight={750} fill={i === P.wrong ? mixHex(c.bg[2], c.fail, 0.55 * bad) : c.bg[2]} halo={false}>{w}</SvgText>)}<path d={`M ${G.page.x - 130} ${G.page.y + 158} h 220`} stroke={c.bg[2]} strokeWidth={12} opacity={0.35} strokeLinecap="round" /><Badge x={G.page.x + G.page.w / 2 - 6} y={G.page.y - G.page.h / 2 + 4} is="fail" k={bad} r={44} /></g>}
        {/* five desks, one job each */}
        {FIVE.xs.map((x, i) => { const n = p.desks.names[i], k = ramp(f, p.desks.at + 6 * i, 18, EASE.out), h = Math.max(hot(n.at, 40), hot(p.desks.pulseAt, 40)); return <g key={x} transform={`translate(0 ${(50 * (1 - k)).toFixed(1)})`}><NewsDesk x={x} who={i} w={FIVE.w} opacity={k * (1 - 0.7 * on(p.patternsAt[0] - 14))} hot={h} lamp={0.6 + 0.6 * h} name={<Plate x={x} text={n.name} k={on(n.at)} />}><g opacity={on(n.at) * (1 - 0.7 * on(p.patternsAt[0] - 14))}><rect x={x + 62} y={deskTop(1) - 78} width={78} height={74} rx={8} fill={creamOf(c)} stroke={c.structure} strokeWidth={5} /><JobSign x={x + 101} y={deskTop(1) - 41} s={0.86} sign={n.sign} color={c.bg[2]} /></g></NewsDesk></g>; })}
        {/* papers between the desks */}
        {flying > 0.01 && <g opacity={flying}>{FIVE.xs.slice(1).map((x, i) => { const t = ((f - p.pathsAt - 9 * i) % 40) / 40, a = { x: FIVE.xs[i] + 40, y: FLOOR - 398 }, b = { x: x - 40, y: FLOOR - 398 }; if (f < p.pathsAt + 9 * i) return null; const q = arcAt(a, b, 36, t), draw = ramp(f, p.pathsAt + 9 * i, 16, EASE.smooth); return <g key={x}><path d={`M ${a.x} ${a.y} Q ${(a.x + b.x) / 2} ${a.y - 72} ${b.x} ${b.y}`} fill="none" stroke={c.active} strokeWidth={7} strokeDasharray="3 19" opacity={draw} {...ROUND} /><NewsPage x={q.x} y={q.y} w={54} h={66} written={1} tilt={10 * Math.sin(t * 6)} /></g>; })}</g>}
        {/* the five ways to connect them */}
        {FIVE.xs.map((x, i) => { const k = ramp(f, p.patternsAt[i], 16, EASE.overshoot), I = G.icon; return k <= 0.01 ? null : <g key={x} opacity={Math.min(1, k * 1.5)} transform={`translate(${x} ${I.y}) scale(${(0.8 + 0.2 * k + 0.05 * walk[i]).toFixed(3)})`}><rect x={-I.w / 2} y={-I.h / 2} width={I.w} height={I.h} rx={24} fill={mixHex(c.surface, c.activeSoft, walk[i])} stroke={mixHex(c.structure, c.activeHi, Math.max(walk[i], hot(p.patternsAt[i], 30)))} strokeWidth={7} /><PatternArt x={8} y={2} s={1.02} i={i} t={f + 9 * i} /></g>; })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
