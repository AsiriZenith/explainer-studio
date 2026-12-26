// HookPosts: one road from the side with three places for a hook: the barrier before the tool, a log book after it, a list of checks at the end. The car of Claude drives through all of them.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { POSTS, postsWindows, postsX, type HookPostsProps, type PostName } from './crossModel';
import { SideGate, SideLand, SideVan, ToolHouse } from './crossThings';
import { Check, ROUND, bump } from './flowShared';
import { Badge } from './hotelThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => postsWindows(props as unknown as HookPostsProps);

export const HookPosts: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as HookPostsProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len);
  const P = POSTS, X = P.xs, G = P.ground, N = P.plate, cream = creamOf(c), x = postsX(p, f), go1 = ramp(f, p.before.okAt - 14, 24, EASE.smooth), shut1 = 1 - go1, go2 = ramp(f, p.end.openAt - 8, 24, EASE.smooth), work = f >= p.tool.goAt + 34 && f < p.tool.doneAt ? 1 : 0;
  const Plate = (q: { x: number; n: PostName }) => { const k = on(q.n.at), h = hot(q.n.at, 70); return <g opacity={0.3 + 0.7 * k}><path d={`M ${q.x} ${N.y + N.h} V ${N.y + N.h + 60}`} stroke={mixHex(c.structure, c.activeHi, k)} strokeWidth={7} strokeDasharray="4 16" {...ROUND} /><rect x={q.x - N.w / 2} y={N.y} width={N.w} height={N.h} rx={22} fill={mixHex(c.surface, c.active, 0.26 * Math.max(h, 0.5 * k))} stroke={mixHex(c.structure, c.activeHi, Math.max(h, 0.7 * k))} strokeWidth={7 + 3 * h} /><SvgText x={q.x} y={N.y + 46} size={N.size} weight={800} halo={false}>{q.n.name}</SvgText><SvgText x={q.x} y={N.y + 97} size={N.code} weight={600} mono fill={mixHex(c.ink2, c.activeHi, k)} halo={false}>{q.n.code}</SvgText></g>; };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on(p.at)}><SideLand f={f} ground={G} moon={false} top={250} />
          <Plate x={X.before} n={p.before} /><Plate x={X.after + 6} n={p.after} /><Plate x={X.end} n={p.end} />
          <ToolHouse x={X.tool} y={G} name={p.tool.name} back f={f} lit={0.5 + 0.5 * work} s={0.8} />
          {/* the log book on its stand */}
          <g {...ROUND}><path d={`M ${X.after + 6} ${G} V 592`} stroke={mixHex(c.structure, c.ink, 0.3)} strokeWidth={17} /><rect x={X.after - 144} y={360} width={300} height={228} rx={14} fill={cream} stroke={mixHex(c.structure, c.activeHi, hot(p.after.at, 70))} strokeWidth={8} /><path d={`M ${X.after - 104} 366 V 582`} stroke={mixHex(cream, c.structure, 0.5)} strokeWidth={5} />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={X.after - 126} cy={392 + 42 * i} r={7} fill={c.bg[2]} />)}{p.after.rows.map((t, i) => { const k = ramp(f, p.after.rowAt[i], 20, EASE.smooth), y = 410 + 62 * i; return <g key={i}><clipPath id={`row${i}`}><rect x={X.after - 96} y={y - 30} width={252 * k} height={60} /></clipPath><g clipPath={`url(#row${i})`}><SvgText x={X.after - 88} y={y} size={38} weight={700} anchor="start" fill={c.bg[2]} halo={false}>{t}</SvgText></g>{k > 0 && k < 1 && <path d={`M ${X.after - 90 + 240 * k} ${y + 12} l 34 -54 l 17 11 l -34 54 l -21 8 Z`} fill={mixHex(c.active, c.bg[2], 0.2)} stroke={c.bg[2]} strokeWidth={5} />}</g>; })}</g>
          {/* the list at the end */}
          <g {...ROUND}><rect x={X.end - 30} y={360} width={250} height={228} rx={14} fill={cream} stroke={mixHex(c.structure, c.activeHi, hot(p.end.at, 70))} strokeWidth={8} /><path d={`M ${X.end + 96} 592 V ${G}`} stroke={mixHex(c.structure, c.ink, 0.3)} strokeWidth={17} />{p.end.list.map((t, i) => { const y = 410 + 62 * i, k = on(p.end.checkAt[i]); return <g key={i}><rect x={X.end - 10} y={y - 21} width={42} height={42} rx={8} fill={mixHex(cream, c.active, 0.4 * k)} stroke={c.bg[2]} strokeWidth={5} />{k > 0.01 && <g opacity={k}><Check x={X.end + 8} y={y} s={0.9} w={9} color={mixHex(c.active, c.bg[2], 0.5)} /></g>}<SvgText x={X.end + 48} y={y + 1} size={38} weight={700} anchor="start" fill={c.bg[2]} halo={false}>{t}</SvgText></g>; })}</g>
          <SideVan id="posts" x={x} y={G} s={P.s} text={p.car.text} turn={x * 1.6} brake={Math.max(shut1, f >= p.end.goAt + 26 ? 1 - go2 : 0)} bob={work ? 2 * Math.sin(f / 2) : 0} />
          <ToolHouse x={X.tool} y={G} name={p.tool.name} f={f} run={work} hot={work * 0.8} s={0.8} />
          <SideGate x={X.before} y={G} s={0.86} f={f} up={go1} blink={shut1 > 0.5 ? 1 : 0} hot={Math.max(hot(p.before.at, 70), hot(p.before.okAt, 40))} len={150} /><SideGate x={X.end - 110} y={G} s={0.86} f={f} up={go2} blink={f >= p.end.goAt && go2 < 0.5 ? 1 : 0} hot={Math.max(hot(p.end.at, 70), hot(p.end.openAt, 50))} len={150} />
          <Badge x={X.before - 112} y={G - 288} is="ok" k={on(p.before.okAt)} r={36} /><Badge x={X.end + 212} y={366} is="ok" k={on(p.end.openAt)} r={42} /></g>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
