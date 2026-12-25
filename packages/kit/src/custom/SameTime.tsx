// SameTime: the third pattern. Three desks, three clocks that run together: first three parts that snap into one page, then the same question for all three, and a vote.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { SAME, deskTop, sameWindows, type SameTimeProps } from './newsModel';
import { NewsDesk, NewsPage, NewsRoom, PlateSwap, WallClock } from './newsThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => sameWindows(props as unknown as SameTimeProps);

export const SameTime: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as SameTimeProps, f = useCurrentFrame(), c = usePalette(), on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), hot = (at: number | undefined, len = 46) => (at === undefined ? 0 : bump(f, at, len));
  const G = SAME, W = G.whole, Q = p.question, A = G.ask, cl = p.claudeAt === undefined ? 0 : ramp(f, p.claudeAt, 22, EASE.smooth), run = ramp(f, p.run.at, p.run.until - p.run.at, (t) => t), top = deskTop(G.s), join = (i: number) => ramp(f, p.page.at + 5 * i, 26, EASE.smooth), recall = p.page.again === undefined ? 0 : inOut(f, p.page.again.at, p.page.again.until), whole = Math.max(on(p.page.at + 6, 20) * (1 - ramp(f, p.page.until, 14, EASE.out)), recall), ask = on(Q.at, 18) * (1 - recall), col = (i: number) => W.x + (i - 1) * 194, res = on(p.result.at), again = ramp(f, Q.copiesAt, p.votes[0].at - Q.copiesAt, (t) => t);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <NewsRoom f={f} id="same" windows={[{ x: 96, w: 500 }, { x: 1324, w: 500 }]} h={210} lamps={[]} dim={0.4} />
        {/* one page out of three parts */}
        {whole > 0.01 && <g opacity={whole}><rect x={W.x - W.w / 2} y={W.y - W.h / 2} width={W.w} height={W.h} rx={14} fill={mixHex(creamOf(c), c.structure, 0.12)} stroke={on(p.page.at + 34) > 0.5 ? c.ok : c.structure} strokeWidth={8} /><SvgText x={W.x} y={W.y - W.h / 2 + 42} size={46} weight={750} fill={c.bg[2]} halo={false}>{p.page.title}</SvgText></g>}
        {G.xs.map((x, i) => { const d = p.desks[i], h = Math.max(hot(d.at, 46), d.then ? hot(d.then.at, 50) : 0, hot(p.run.at, 50), hot(p.votes[i].at, 40)), v = on(p.votes[i].at, 14), fly = join(i), px = x + 142, py = top - 14 - G.page.h / 2, copy = ramp(f, Q.copiesAt + 5 * i, 24, EASE.smooth), t0 = 540 + 30 * run + 20 * (Q.copiesAt <= f ? again : 0); return <g key={x}>
          <NewsDesk x={x} s={G.s} w={G.w} who={i + 1} claude={cl} look={0} hot={h} ok={0} name={<PlateSwap x={x} s={G.s} name={d.name} k={on(d.at) * (1 - (d.then ? 0 : ask))} then={d.then?.name} t={d.then ? on(d.then.at, 20) * (1 - recall) : 0} />} />
          <WallClock x={x - 150} y={top - 190} r={50} min={t0} text="none" hot={Math.max(hot(p.run.at, 60), hot(Q.copiesAt, 40))} opacity={on(p.run.at)} />
          {f >= d.at && (f < p.page.until + 20 || recall > 0.01) && <NewsPage x={lerp(px, col(i), fly)} y={lerp(py, W.y + 38, fly)} w={lerp(G.page.w, 176, fly)} h={lerp(G.page.h, 138, fly)} written={ramp(f, d.at, Math.max(20, p.page.at - d.at - 6), (t) => t)} picture={i === 0} hot={Math.max(hot(d.at, 46), hot(p.page.at + 5 * i, 40))} opacity={Math.max(on(d.at) * (1 - ramp(f, p.page.until, 14, EASE.out)), recall)} />}
          {/* the same headline on every desk */}
          {copy > 0.01 && <g opacity={copy * (1 - recall)} transform={`translate(${lerp(A.x, px, copy).toFixed(1)} ${lerp(A.y, py + 34, copy).toFixed(1)})`}><rect x={-78} y={-62} width={156} height={124} rx={12} fill={creamOf(c)} stroke={v > 0.4 ? (p.votes[i].yes ? c.ok : c.ink2) : c.structure} strokeWidth={7} /><path d="M -52 -26 H 52" stroke={c.bg[2]} strokeWidth={16} strokeLinecap="round" /><path d="M -52 8 H 52 M -52 34 H 20" stroke={c.bg[2]} strokeWidth={9} opacity={0.45} strokeLinecap="round" /></g>}
          <Badge x={px + 62} y={py - 58} is={p.votes[i].yes ? 'ok' : 'fail'} k={v * (1 - recall)} r={52} /></g>; })}
        <Badge x={W.x + W.w / 2} y={W.y - W.h / 2} is="ok" k={on(p.page.at + 34) * whole} r={44} />
        {/* one question for all three */}
        {ask > 0.01 && <g opacity={ask} transform={`translate(0 ${(-24 * (1 - ask)).toFixed(1)})`} {...ROUND}><rect x={A.x - A.w / 2} y={A.y - A.h / 2} width={A.w} height={A.h} rx={24} fill={creamOf(c)} stroke={res > 0.4 ? c.ok : mixHex(c.structure, c.activeHi, hot(Q.at, 60))} strokeWidth={8} /><g stroke="none"><SvgText x={A.x} y={A.y - 42} size={60} weight={750} fill={c.bg[2]} halo={false}>{Q.headline}</SvgText><SvgText x={A.x} y={A.y + 48} size={46} weight={650} fill={mixHex(c.bg[2], c.structure, 0.3)} opacity={on(Q.copiesAt - 0) * (1 - res)} halo={false}>{Q.text}</SvgText><SvgText x={A.x} y={A.y + 48} size={56} weight={750} fill={mixHex(c.bg[2], c.active, 0.35)} opacity={res} halo={false}>{p.result.text}</SvgText></g><Badge x={A.x + A.w / 2 - 6} y={A.y - A.h / 2 + 6} is="ok" k={res} r={46} /></g>}
        {inOut(f, p.run.at, p.page.at) > 0.01 && <path d={`M ${G.xs[0] - 150} ${top - 262} H ${G.xs[2] - 150}`} stroke={c.active} strokeWidth={7} strokeDasharray="4 20" opacity={0.8 * inOut(f, p.run.at, p.page.at)} {...ROUND} />}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
