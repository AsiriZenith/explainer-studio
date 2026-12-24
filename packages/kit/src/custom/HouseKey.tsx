// HouseKey: a key without a name, and the house it opens. Whoever holds the key walks in, and the owner gets the bill.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { Key } from './bankThings';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { ROUND, bump, lerp } from './flowShared';
import { Person } from './hotelThings';
import { HOUSE, frameWindows, type HouseKeyProps } from './keyModel';
import { House } from './keyThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props as unknown as HouseKeyProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const HouseKey: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as HouseKeyProps, f = useCurrentFrame(), c = usePalette();
  const K = HOUSE.key, S = HOUSE.stranger, B = HOUSE.bill, kk = ramp(f, p.key.at, 20, EASE.overshoot), hk = ramp(f, p.house.at, 24, EASE.out), tk = ramp(f, p.tag.at, 16, EASE.out), sk = ramp(f, p.stranger.at, 20, EASE.out), take = soft(f, p.stranger.takeAt, 22), walk = soft(f, p.stranger.walkAt, HOUSE.walk), inside = ramp(f, p.stranger.inAt + 8, 18, EASE.out), open = soft(f, p.stranger.inAt - 14, 18), bk = ramp(f, p.bill.at, 18, EASE.out), hot = Math.max(0, ...p.bill.pulses.map((a) => bump(f, a, 44)));
  const px = lerp(S.x, HOUSE.x - 190, walk), hand = { x: px + 196 * S.s, y: HOUSE.base - (404 - 118) * S.s }, kx = lerp(K.x, hand.x, take), ky = lerp(K.y, hand.y - 10, take), ks = lerp(K.s, 0.8, take), fit = p.house.fitsAt === undefined ? 0 : ramp(f, p.house.fitsAt, 34, EASE.smooth), fitOn = fit * (1 - ramp(f, p.stranger.at - 12, 14, EASE.out)), lock = { x: HOUSE.x + 24 * HOUSE.s, y: HOUSE.base - 126 * HOUSE.s }, sway = 4 * Math.sin(f / 17) * (1 - take);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M 96 ${HOUSE.base} H 1824`} stroke={c.ink2} strokeWidth={7} strokeLinecap="round" opacity={hk} />
        <House x={HOUSE.x} y={HOUSE.base + (1 - hk) * 40} s={HOUSE.s} opacity={hk} lit={inside} open={open} hot={bump(f, p.stranger.inAt - 20, 40)} />
        {inside > 0.01 && (() => { const wx = HOUSE.x + 214 * HOUSE.s, wy = HOUSE.base - 241 * HOUSE.s; return <g opacity={inside}><clipPath id="houseGuest"><rect x={wx - 68} y={wy - 64} width={136} height={128} /></clipPath><g clipPath="url(#houseGuest)"><Person x={wx + 4 * Math.sin(f / 12)} y={wy + 4} s={0.42} hair="short" tone="n" happy={0.9} /></g></g>; })()}
        {fitOn > 0.01 && (() => { const d = `M ${K.x + 270} ${K.y - 20} C ${K.x + 520} ${K.y - 20} ${lock.x - 330} ${lock.y} ${lock.x - 40} ${lock.y}`; return <g opacity={fitOn} fill="none" stroke={c.activeHi} strokeWidth={9} {...ROUND}><clipPath id="keyFits"><rect x={K.x + 260} y={0} width={(lock.x - K.x - 260) * fit} height={1080} /></clipPath><path d={d} strokeDasharray="4 22" clipPath="url(#keyFits)" /><circle cx={lock.x + 22} cy={lock.y} r={lerp(20, 52, fit)} opacity={fit} /></g>; })()}
        <SvgText x={HOUSE.name.x} y={HOUSE.name.y} size={HOUSE.name.size} weight={700} fill={c.activeHi} opacity={ramp(f, p.key.at + 8, 16, EASE.out) * (1 - sk)} halo={false}>{p.key.name}</SvgText>
        <Walker x={px - 60 * (1 - sk)} y={HOUSE.base} s={S.s} hair="short" tone="n" side={1} arm={take} step={walk > 0 && walk < 1 ? f / 3.2 : 0} happy={0.7} opacity={sk * (1 - inside)} />
        <g opacity={1 - inside}><g transform={`rotate(${sway.toFixed(2)} ${kx.toFixed(1)} ${(ky - 60).toFixed(1)})`}>
          {tk > 0.01 && <g opacity={tk * (1 - take)}><path d={`M ${kx - 88} ${ky - 58} Q ${kx - 40} ${ky - 150} ${kx + 30} ${ky - 138}`} fill="none" stroke={c.ink2} strokeWidth={6} {...ROUND} /><g transform={`rotate(6 ${kx + 130} ${ky - 128})`}><path d={`M ${kx + 28} ${ky - 128} l 34 -40 h 200 v 80 h -200 Z`} fill={mixHex(c.ink, c.structure, 0.1)} stroke={c.structure} strokeWidth={6} strokeLinejoin="round" /><SvgText x={kx + 160} y={ky - 126} size={40} weight={700} fill={c.bg[2]} halo={false}>{p.tag.text}</SvgText></g></g>}
          <Key x={kx} y={ky} s={ks * kk + 0.001} hot={Math.max(bump(f, p.key.at + 6, 50), bump(f, p.stranger.takeAt, 50))} turn={lerp(-10, -24, take)} opacity={Math.min(1, 2 * kk)} /></g></g>
        {bk > 0.01 && <g opacity={bk} transform={`translate(0 ${((1 - bk) * -40).toFixed(2)})`}><path d={`M ${B.x} ${B.y + B.h} V ${B.y + 16} Q ${B.x} ${B.y} ${B.x + 16} ${B.y} H ${B.x + B.w - 16} Q ${B.x + B.w} ${B.y} ${B.x + B.w} ${B.y + 16} V ${B.y + B.h} ${Array.from({ length: 16 }, () => 'l -12.5 -16 l -12.5 16').join(' ')} Z`} fill={mixHex(c.ink, c.structure, 0.1)} stroke={mixHex(c.structure, c.activeHi, hot)} strokeWidth={6 + 3 * hot} strokeLinejoin="round" /><SvgText x={B.x + B.w / 2} y={B.y + 66} size={B.size} weight={700} fill={c.bg[2]} halo={false}>{p.bill.name}</SvgText><path d={`M ${B.x + 24} ${B.y + 120} h ${B.w - 48}`} stroke={c.ink3} strokeWidth={5} strokeDasharray="4 13" strokeLinecap="round" />
          {[0.6, 0.9, 0.45, 0.75, 1].map((w, i) => { const k = ramp(f, p.bill.at + 10 + 9 * i, 12, EASE.out), y = B.y + 172 + i * 74; return <g key={i} opacity={k}><path d={`M ${B.x + 34} ${y} h ${170 * w}`} stroke={mixHex(c.bg[2], c.ink3, 0.5)} strokeWidth={17} strokeLinecap="round" /><SvgText x={B.x + B.w - 32} y={y + 1} size={56} weight={700} anchor="end" fill={c.bg[2]} halo={false}>$</SvgText></g>; })}</g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
