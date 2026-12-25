// PageLine: a pile of pages grows beside a line. Under the line everything goes in, over the line somebody has to search. The pile is drawn at true scale.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { Badge, Clerk } from './hotelThings';
import { LINE, group, lineWindows, pileHeight, type PageLineProps } from './searchModel';
import { PagePile, SearchBot } from './searchThings';
import { interWidth } from '../theme/textWidth';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => lineWindows(props as unknown as PageLineProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const PageLine: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as PageLineProps, f = useCurrentFrame(), c = usePalette(), L = LINE, k = ramp(f, p.at, 20, EASE.out), ask = ramp(f, p.askAt, 14, EASE.overshoot) * (1 - soft(f, p.simpleAt - 8, 14)), simple = soft(f, p.simpleAt, 20), lk = soft(f, p.line.at, 34), tk = ramp(f, p.line.tokensAt, 16, EASE.out), pk = ramp(f, p.line.pagesAt, 16, EASE.out), grow = ramp(f, p.pile.at, Math.max(1, p.pile.until - p.pile.at), EASE.swift), put = soft(f, p.putAt, 40), free = ramp(f, p.free.at, 16, EASE.out), ok = ramp(f, p.free.okAt, 14, EASE.overshoot);
  const n = p.pile.pages * grow, h = pileHeight(p, n), px = lerp(L.pile.x, 960, put), lowX = lerp(L.name.x, 470, put), a = `${group(p.line.tokens)} tokens`, b = `about ${group(p.line.pages)} pages`, S = L.label.size, aw = interWidth(a, S, 700), bw = interWidth(b, S, 700), full = aw + 70 + bw, w = lerp(aw, full, pk) + 80, lx = L.pile.x;
  const row = (x: number, y: number, name: string, at: number, on: number, off: number) => <g opacity={ramp(f, at, 18, EASE.out) * (1 - 0.6 * off)}><SvgText x={x} y={y} size={L.name.size} weight={700} anchor={put > 0.01 && y > L.y ? 'middle' : 'start'} fill={mixHex(c.ink, c.activeHi, on)} halo={false}>{name}</SvgText></g>;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <rect x={96} y={L.y} width={1728} height={L.floor - L.y} rx={18} fill={c.active} opacity={0.05 * k + 0.09 * simple} />
        <path d={`M 96 ${L.floor} H 1824`} stroke={c.structure} strokeWidth={9} {...ROUND} opacity={k} />
        <path d={`M 96 ${L.y} H ${96 + 1728 * Math.max(0.0001, lk)}`} stroke={c.active} strokeWidth={9} strokeDasharray="26 18" {...ROUND} opacity={lk > 0 ? 1 : 0} />
        {row(L.name.x, L.y - 150, p.high.name, p.high.at, 0, Math.max(0.6 * simple, free))}
        <SearchBot x={L.lens.x} y={L.lens.y} s={1.15} opacity={ramp(f, p.high.at, 18, EASE.out) * (1 - 0.5 * Math.max(0.5 * simple, free))} tilt={8 * Math.sin(f / 18) * (1 - free)} />{free > 0.01 && <path d={`M ${L.lens.x - 120} ${L.lens.y + 104} L ${L.lens.x - 120 + 240 * free} ${L.lens.y + 104 - 208 * free}`} stroke={c.ink2} strokeWidth={16} {...ROUND} />}
        {/* a pile at true scale; then it goes to Claude as a whole */}
        {(() => { const big = ramp(f, p.low.at, 18, EASE.out), hot = Math.max(bump(f, p.putAt, 60), 0.9 * put); return <g opacity={big}><PagePile x={px} base={L.floor} w={L.pile.w} h={Math.max(26, h)} hot={hot} />{grow > 0.01 && <SvgText x={px + L.pile.w / 2} y={L.floor - h - 40} size={50} weight={700} fill={c.ink} halo={false}>{`${p.pile.name}: ${group(n)}`}</SvgText>}</g>; })()}
        {put < 0.5 ? row(L.name.x, 700, p.low.name, p.low.at, simple, 2 * put * 1.6) : <SvgText x={lowX} y={700} size={L.name.size} weight={700} fill={c.activeHi} opacity={2 * put - 1} halo={false}>{p.low.name}</SvgText>}
        <Clerk {...L.claude} m={1} look={-0.9} opacity={put} /><Badge x={px + L.pile.w - 4} y={L.floor - h / 2} is="ok" k={ok} r={52} />
        {ask > 0.01 && [[1400, L.y - 146], [1400, 700]].map(([x, y]) => <g key={y} opacity={Math.min(1, ask)} transform={`translate(${x - (y < 400 ? 60 : 0)} ${y}) scale(${(0.6 + 0.4 * ask).toFixed(4)})`}><circle r={52} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={7} /><SvgText x={0} y={3} size={74} weight={700} fill={c.activeHi} halo={false}>?</SvgText></g>)}
        {tk > 0.01 && <g opacity={tk} {...ROUND}><rect x={lx} y={L.y - 52} width={w} height={104} rx={52} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={7} /><SvgText x={lx + 40} y={L.y + 4} size={S} weight={700} anchor="start" fill={c.ink} halo={false}>{a}</SvgText><g opacity={pk}><path d={`M ${lx + 40 + aw + 35} ${L.y - 26} v 52`} stroke={c.active} strokeWidth={6} /><SvgText x={lx + 40 + aw + 70} y={L.y + 4} size={S} weight={700} anchor="start" fill={c.activeHi} halo={false}>{b}</SvgText></g></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
