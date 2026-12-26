// ThreeRides: the empty van, the camper and a tour bus in one row, each with a sign who does the work. Three questions choose one of them. At the end the camper drives on the screen of your computer, inside a fence.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { RIDES, ridesWindows, vanWidth, type ThreeRidesProps } from './vanModel';
import { CamperVan, LoopSign, TourBus, VanPart, WoodFence } from './vanThings';
import { Skyline } from './taxiThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => ridesWindows(props as unknown as ThreeRidesProps);

export const ThreeRides: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ThreeRidesProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 50) => bump(f, at, len);
  const G = RIDES, K = G.card, cream = creamOf(c), home = ramp(f, p.home.at, 34, EASE.smooth), away = 1 - ramp(f, p.home.at, 12, EASE.smooth), W = vanWidth(G.L, G.s), pick = p.rides.reduce((b, r, i) => (f >= r.pickAt ? i : b), -1), pickAt = pick >= 0 ? p.rides[pick].pickAt : 0, asked = p.rides.reduce((b, r, i) => (f >= r.ask.at ? i : b), -1), safe = on(p.safe.at, 34), roll = f >= p.home.at ? f * 3.4 : 0, S = { x: 480, y: 166, w: 960, h: 620 }, sway = 34 * Math.sin((f - p.home.at) / 26) * home;
  const dim = (i: number) => (asked < 0 ? 0 : (asked === i ? 0 : 0.45) * on(p.rides[Math.max(0, asked)].ask.at) * (1 - home));
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={away}><Skyline y={G.y} opacity={0.9} /><path d={`M 0 ${G.y} H 1920`} stroke={c.structure} strokeWidth={9} /></g>
        {/* the screen of your computer */}
        {home > 0.01 && <g opacity={home} {...ROUND}><rect x={S.x} y={S.y} width={S.w} height={S.h} rx={30} fill={c.bg[2]} stroke={c.ink} strokeWidth={12} /><clipPath id="ride-screen"><rect x={S.x + 8} y={S.y + 8} width={S.w - 16} height={S.h - 16} rx={24} /></clipPath><g clipPath="url(#ride-screen)"><Skyline y={G.y - 34} opacity={0.8} /><path d={`M ${S.x} ${G.y - 34} H ${S.x + S.w}`} stroke={c.structure} strokeWidth={9} /></g><path d={`M ${S.x - 90} ${S.y + S.h + 14} H ${S.x + S.w + 90} L ${S.x + S.w + 50} ${S.y + S.h + 58} H ${S.x - 50} Z`} fill={mixHex(c.structure, c.bg[2], 0.35)} stroke={c.ink} strokeWidth={9} /><SvgText x={960} y={906} size={50} weight={750}>{p.home.text}</SvgText></g>}
        {p.rides.map((r, i) => {
          const x = G.xs[i], won = pick === i ? on(pickAt) : 0, z = Math.max(hot(r.nameAt, 60), hot(r.pickAt, 70)), mine = r.kind === 'camper', a = mine ? 1 : away, d = dim(i), enter = r.kind === 'bus' ? ramp(f, r.at, 50, EASE.out) : on(r.at), bx = r.kind === 'bus' ? lerp(2000, x - (700 * G.s) / 2, enter) : x - W / 2 + (mine ? sway : 0), y = mine ? G.y - 34 * home : G.y;
          return <g key={r.kind} opacity={a}>
            {r.kind === 'bus' ? <TourBus id="tour" x={bx} y={y} s={G.s} f={f} turn={(bx - x) * 1.2} engine={enter} hot={z} you={{ hair: 'short', tone: 'a', k: on(p.relaxAt, 22) }} opacity={(f >= r.at ? 1 : 0) * (1 - d)} />
              : <CamperVan id={`ride-${r.kind}`} camper={mine} x={bx} y={y} s={G.s} L={G.L} f={f} lit={mine ? 0.9 : 0.35} engine={mine ? 1 : 0} hot={z} turn={mine ? roll : 0} driver={{ hair: 'short', tone: 'a', k: 1 }} opacity={enter * (1 - d)}>{mine ? <><g transform="translate(24 0)"><VanPart kind="bed" L={G.L} f={f} /></g><VanPart kind="stove" L={G.L} f={f} /></> : <LoopSign x={G.L / 2 + 6} y={-280} s={1.8} turn={f * 2.4} color={c.active} w={10} />}</CamperVan>}
            <g opacity={away * (1 - d)}><SvgText x={x} y={G.y + 58} size={G.sign} weight={700} fill={c.ink2} opacity={on(r.kind === 'bus' ? p.relaxAt : r.at + 8)}>{r.sign}</SvgText><SvgText x={x} y={G.y + 128} size={G.name} weight={750} fill={mixHex(c.ink, c.activeHi, Math.max(z, won))} opacity={on(r.nameAt)}>{r.name}</SvgText>
              {/* its question */}
              {f >= r.ask.at - 2 && <g opacity={on(r.ask.at)} transform={`translate(0 ${(-22 * (1 - on(r.ask.at))).toFixed(1)})`} {...ROUND}><rect x={x - K.w / 2} y={K.y} width={K.w} height={K.h} rx={24} fill={mixHex(c.surface, c.activeSoft, Math.max(won, 0.5 * on(r.pickAt)))} stroke={mixHex(c.structure, c.activeHi, Math.max(hot(r.ask.at, 60), on(r.pickAt)))} strokeWidth={7} /><path d={`M ${x - 20} ${K.y + K.h + 2} l 20 22 l 20 -22`} fill={mixHex(c.structure, c.activeHi, on(r.pickAt))} />{r.ask.lines.map((l, j) => <SvgText key={l} x={x} y={K.y + K.h / 2 + (j - (r.ask.lines.length - 1) / 2) * 58 + 3} size={K.size} weight={700} halo={false}>{l}</SvgText>)}<Badge x={x + K.w / 2 - 8} y={K.y + 6} is="ok" k={on(r.pickAt)} r={38} /></g>}
            </g></g>;
        })}
        {/* the fence around it */}
        {home > 0.01 && <g><WoodFence x0={S.x + 66} x1={S.x + S.w - 66} y={S.y + S.h - 30} h={92} k={safe} hot={hot(p.safe.at, 70)} />{safe > 0.01 && <g opacity={safe} transform={`translate(0 ${(-24 * (1 - safe)).toFixed(1)})`}><rect x={960 - 190} y={188} width={380} height={84} rx={20} fill={c.activeSoft} stroke={mixHex(c.active, c.activeHi, hot(p.safe.at, 80))} strokeWidth={8} /><SvgText x={960} y={233} size={50} weight={750} halo={false}>{p.safe.text}</SvgText></g>}</g>}
        {/* what runs for you in the bus */}
        {(() => { const o = 1 - on(p.askAt - 10, 14); return o <= 0.01 ? null : <g opacity={o} {...ROUND}>{p.runs.map((t, i) => { const x = G.xs[2] + (i ? 152 : -152), a = on(t.at); return <g key={t.text} opacity={a} transform={`translate(0 ${(24 * (1 - a)).toFixed(1)})`}><rect x={x - 146} y={164} width={292} height={78} rx={20} fill={c.claudeSoft} stroke={c.claude} strokeWidth={6} /><SvgText x={x} y={205} size={35} weight={700} halo={false}>{t.text}</SvgText></g>; })}<g opacity={on(p.api.at)}><path d={`M ${G.xs[1] + 210} 312 H ${G.xs[2] - 156}`} stroke={c.active} strokeWidth={9} strokeDasharray="3 19" /><circle cx={G.xs[1] + 170} cy={312} r={34} fill={cream} stroke={c.active} strokeWidth={6} /><path d={`M ${G.xs[1] + 154} 322 q 16 14 32 0 M ${G.xs[1] + 159} 304 v .1 M ${G.xs[1] + 181} 304 v .1`} fill="none" stroke={c.bg[2]} strokeWidth={7} /><rect x={G.xs[2] - 146} y={276} width={292} height={74} rx={20} fill={c.activeSoft} stroke={mixHex(c.active, c.activeHi, hot(p.api.at, 60))} strokeWidth={6} /><SvgText x={G.xs[2]} y={315} size={40} weight={750} halo={false}>{p.api.text}</SvgText></g></g>; })()}
        {inOut(f, p.askAt, p.rides[0].ask.at) > 0.01 && [0, 1, 2].map((i) => <SvgText key={i} x={G.xs[i]} y={240} size={120} weight={750} fill={c.activeHi} opacity={inOut(f, p.askAt + 5 * i, p.rides[0].ask.at)}>?</SvgText>)}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
