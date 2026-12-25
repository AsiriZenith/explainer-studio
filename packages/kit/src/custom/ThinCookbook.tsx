// ThinCookbook: one thin book. All its pages open like a fan, a look runs over every one of them, and the right page cannot be missed.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { Cloud } from './exampleThings';
import { ROUND, bump, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { FAN, fanWindows, type ThinCookbookProps } from './searchModel';
import { DishArt } from './searchThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => fanWindows(props as unknown as ThinCookbookProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

/** the pages of a cookbook as a fan; `open` 0..1, `seen(i)` 0..1 = the look is on page i, `found` 0..1 = the right page comes up */
export const PageFan: React.FC<{ dishes: ThinCookbookProps['dishes']; right: ThinCookbookProps['wish']['dish']; open: number; seen?: (i: number) => number; found?: number; pulse?: number }> = ({ dishes, right, open, seen = () => 0, found = 0, pulse = 0 }) => {
  const c = usePalette(), F = FAN, n = dishes.length, R = dishes.indexOf(right), cream = creamOf(c), order = [...dishes.keys()].sort((a, b) => (a === R ? 1 : b === R ? -1 : a - b));
  return <>{(found > 0.02 ? order : [...dishes.keys()]).map((i) => { const a = (i - (n - 1) / 2) * F.turn * open, r = (a * Math.PI) / 180, mine = i === R, up = mine ? found : 0, rr = F.r + 34 * seen(i) + 62 * up, x = F.pivot.x + rr * Math.sin(r), y = F.pivot.y - rr * Math.cos(r), h = Math.max(seen(i) * (1 - found), up), s = 1 + 0.16 * up + 0.03 * pulse * up; return <g key={i} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(a * (1 - 0.6 * up)).toFixed(2)}) scale(${s.toFixed(4)})`} {...ROUND}><rect x={-F.card.w / 2} y={-F.card.h / 2} width={F.card.w} height={F.card.h} rx={14} fill={cream} stroke={mixHex(c.structure, c.activeHi, h)} strokeWidth={6 + 5 * h} /><DishArt x={0} y={-56} s={0.94} dish={dishes[i]} steam={up} /><path d={`M ${-F.card.w / 2 + 32} 62 h ${F.card.w - 64} M ${-F.card.w / 2 + 32} 96 h ${F.card.w - 100} M ${-F.card.w / 2 + 32} 130 h ${F.card.w - 78}`} stroke={c.bg[2]} strokeWidth={10} opacity={0.3} />{!mine && found > 0.01 && <rect x={-F.card.w / 2 - 6} y={-F.card.h / 2 - 6} width={F.card.w + 12} height={F.card.h + 12} rx={18} fill={c.bg[2]} opacity={0.62 * found} />}<Badge x={F.card.w / 2 - 6} y={-F.card.h / 2 + 6} is="ok" k={up} r={42} /></g>; })}</>;
};

export const ThinCookbook: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ThinCookbookProps, f = useCurrentFrame(), c = usePalette(), F = FAN, n = p.dishes.length, start = ramp(f, 0, 18, EASE.out), wk = ramp(f, p.wish.at, 18, EASE.overshoot), ask = ramp(f, p.wish.askAt, 14, EASE.overshoot), bk = ramp(f, p.book.at, 22, EASE.out), open = soft(f, p.fanAt, 34), look = ramp(f, p.lookAt, Math.max(1, p.until - p.lookAt), EASE.linear) * (n + 0.4) - 0.7, found = soft(f, p.foundAt, 22), pulse = Math.max(0, ...p.pulses.map((a) => bump(f, a, 44)));
  const cover = 1 - soft(f, p.fanAt - 4, 22), B = F.book;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M 96 ${F.floor} H 1824`} stroke={c.structure} strokeWidth={9} {...ROUND} opacity={start} />
        <Walker x={F.person.x} y={F.floor} s={F.person.s} hair="long" tone="b" side={1} arm={0.5 * open} happy={0.45 + 0.5 * found} opacity={start} />
        <Cloud {...F.cloud} k={wk} tail={{ x: F.person.x + 96, y: 448 }} id="cook-wish"><DishArt x={ask > 0 ? lerp(0, -76, ask) : 0} y={4} s={1.05} dish={p.wish.dish} steam={0.8} />{ask > 0.01 && <g opacity={Math.min(1, ask)} transform="translate(104 4)" fill="none" stroke={c.ink} strokeWidth={9} {...ROUND}><circle r={56} /><path d={`M 0 0 V -32 M 0 0 l ${(26 * Math.sin(f / 14)).toFixed(1)} ${(-26 * Math.cos(f / 14)).toFixed(1)}`} /><path d="M -12 -72 h 24" /></g>}</Cloud>
        {f >= p.fanAt - 2 && <PageFan dishes={p.dishes} right={p.wish.dish} open={open} seen={(i) => Math.max(0, 1 - Math.abs(look - i) * 1.1)} found={found} pulse={pulse} />}
        {bk * cover > 0.01 && <g opacity={bk * cover} transform={`translate(${B.x} ${B.y + 60 * (1 - bk)}) rotate(${(-4 * cover).toFixed(2)})`} {...ROUND}><rect x={-B.w / 2 + 12} y={-B.h / 2 + 10} width={B.w} height={B.h} rx={14} fill={creamOf(c)} stroke={c.structure} strokeWidth={5} /><rect x={-B.w / 2} y={-B.h / 2} width={B.w} height={B.h} rx={16} fill={mixHex(c.code.keyword, c.bg[2], 0.42)} stroke={c.ink} strokeWidth={8} /><path d={`M ${-B.w / 2 + 34} ${-B.h / 2} V ${B.h / 2}`} stroke={c.ink} strokeWidth={5} opacity={0.6} /><SvgText x={14} y={-120} size={54} weight={700} fill={c.ink} halo={false}>{p.book.name}</SvgText><DishArt x={14} y={52} s={1.2} dish="pot" /></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
