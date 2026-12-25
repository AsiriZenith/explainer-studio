// TwoWays: the cookbook and the library side by side. The cookbook gets its real name, and all of its pages go into the prompt.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { ROUND, bump, lerp } from './flowShared';
import { Badge, Clerk } from './hotelThings';
import { DISHES, WAYS, waysWindows, type TwoWaysProps } from './searchModel';
import { Bookcase, DishArt, PieceCard } from './searchThings';
import { PageFan } from './ThinCookbook';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => waysWindows(props as unknown as TwoWaysProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const TwoWays: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as TwoWaysProps, f = useCurrentFrame(), c = usePalette(), W = WAYS, k = ramp(f, p.at, 20, EASE.out), hot = soft(f, p.left.hotAt, 20), go = soft(f, p.pour.at - 20, 30), named = soft(f, p.left.then.at, 18), Q = W.sheet, G = W.pages, n = p.pour.pages, step = (p.pour.until - p.pour.at) / Math.max(1, n), rows = Math.ceil(n / G.cols), gw = G.cols * G.w + (G.cols - 1) * G.gap, gx = Q.x + (Q.w - gw) / 2, gy = Q.y + Q.head + (Q.h - Q.head - rows * G.h - (rows - 1) * G.gap) / 2, full = ramp(f, p.pour.until + 24, 16, EASE.overshoot);
  const tile = (x: number, on: number, id: string, art: React.ReactNode, name: React.ReactNode) => <g {...ROUND}><clipPath id={id}><rect x={x + 6} y={W.y + 6} width={W.w - 12} height={W.h - 122} rx={24} /></clipPath><rect x={x} y={W.y} width={W.w} height={W.h} rx={30} fill={mixHex(c.surface, c.activeSoft, 0.7 * on)} stroke={mixHex(c.structure, c.activeHi, on)} strokeWidth={7 + 4 * bump(f, p.left.hotAt, 50) * on} /><g clipPath={`url(#${id})`}>{art}</g>{name}</g>, ny = W.y + W.h - 58;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={k}>{tile(W.left, hot, 'ways-l', <g transform={`translate(${W.left + W.w / 2} ${W.y + 268}) scale(0.62) translate(-1200 -${560 + 40 * bump(f, p.left.hotAt, 50)})`}><PageFan dishes={[...DISHES]} right="rice" open={0.86} /></g>, <><SvgText x={W.left + W.w / 2} y={ny - 16 * named} size={W.name.size} weight={700} fill={c.ink} opacity={1 - named} halo={false}>{p.left.name}</SvgText><SvgText x={W.left + W.w / 2} y={ny + 16 * (1 - named)} size={W.name.size} weight={700} fill={c.activeHi} opacity={named} halo={false}>{p.left.then.name}</SvgText></>)}</g>
        <g opacity={ramp(f, p.right.at, 20, EASE.out) * (1 - 0.6 * hot) * (1 - go)} transform={`translate(${(260 * go).toFixed(2)} 0)`}>{tile(W.right, 0, 'ways-r', <g transform={`translate(${W.right + 34} ${W.y + 40}) scale(0.72) translate(-96 -190)`}><Bookcase w={780} k={1} /><Walker x={1010} y={862} s={0.86} hair="long" tone="a" happy={0.7} side={-1} arm={0.3 + 0.2 * Math.sin(f / 12)} /></g>, <SvgText x={W.right + W.w / 2} y={ny} size={W.name.size} weight={700} fill={c.ink} halo={false}>{p.right.name}</SvgText>)}</g>
        {go > 0.01 && <g opacity={go} transform={`translate(${(80 * (1 - go)).toFixed(2)} 0)`} {...ROUND}><rect x={Q.x} y={Q.y} width={Q.w} height={Q.h} rx={24} fill={c.surface} stroke={mixHex(c.structure, c.activeHi, Math.min(1, full))} strokeWidth={8} /><path d={`M ${Q.x} ${Q.y + Q.head} H ${Q.x + Q.w}`} stroke={c.structure} strokeWidth={5} /><SvgText x={Q.x + Q.w / 2} y={Q.y + Q.head / 2 + 3} size={56} weight={700} fill={c.ink} halo={false}>{p.pour.name}</SvgText><Clerk {...W.claude} m={1} look={-1} opacity={ramp(f, p.claudeAt, 18, EASE.out)} /></g>}
        {Array.from({ length: n }, (_, i) => { const t = soft(f, p.pour.at + i * step, 26); if (t <= 0.01) return null; const x0 = W.left + W.w / 2 + ((i % 5) - 2) * 90, y0 = W.y + 190, x1 = gx + (i % G.cols) * (G.w + G.gap), y1 = gy + Math.floor(i / G.cols) * (G.h + G.gap), s = 1 + 0.5 * Math.sin(Math.PI * t); return <g key={i} transform={`translate(${lerp(x0, x1, t).toFixed(1)} ${(lerp(y0, y1, t) - 110 * Math.sin(Math.PI * t)).toFixed(1)}) scale(${s.toFixed(3)})`}><PieceCard x={0} y={0} w={G.w} h={G.h} seed={i} hot={1 - t} />{i === 4 && <DishArt x={G.w / 2} y={G.h / 2} s={0.36} dish="rice" />}</g>; })}
        <Badge x={Q.x + Q.w - 8} y={Q.y + 8} is="ok" k={full} r={48} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
