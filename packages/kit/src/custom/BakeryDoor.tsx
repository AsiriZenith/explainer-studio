// BakeryDoor: a small bakery with one door. Somebody knocks, the baker answers through a small window, and the answers fall into two baskets: fix it, or wait and knock again.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { DOOR, clamp01, doorWindows, doorX, type BakeryDoorProps } from './doorModel';
import { Bakery, Basket, DoorIconArt, Knock, SignText, Walker } from './doorThings';
import { bump, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => doorWindows(props as unknown as BakeryDoorProps);

export const BakeryDoor: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as BakeryDoorProps, f = useCurrentFrame(), c = usePalette(), H = DOOR.house, V = DOOR.visitor, C = DOOR.card, B = DOOR.basket, Q = DOOR.ask, on = ramp(f, p.at, 24, EASE.out), vk = ramp(f, p.visitor.at, 34, EASE.smooth), m = p.many;
  const dx = H.x + doorX(false), knockY = H.y + 470, inMany = m && f >= m.at && f < m.until, count = m ? Math.max(1, Math.round(1 + (m.count - 1) * clamp01((f - m.at - 10) / Math.max(1, m.until - m.at - 10)) ** 1.8)) : 0;
  const knocks = [...p.knocks, ...(m ? Array.from({ length: Math.ceil((m.until - m.at) / 11) }, (_, i) => m.at + i * 11) : [])], arm = Math.max(0, ...knocks.map((a) => bump(f, a - 6, inMany ? 11 : 20))), first = p.says[0]?.at ?? Infinity;
  const open = f < first ? 0 : ramp(f, first - 14, 12, EASE.out) * (m ? 1 - ramp(f, m.at - 10, 10, EASE.out) : 1) + (p.ask ? ramp(f, p.ask.fix.at - 12, 12, EASE.out) : 0), walk = vk > 0 && vk < 1 ? f / 3.2 : 0, side = (s: 'fix' | 'wait') => (s === 'fix' ? 0 : 1), hot = (s: 'fix' | 'wait') => Math.max(0, ...p.baskets.pulses.filter((x) => x.side === s).map((x) => bump(f, x.at, 44))), bk = ramp(f, p.baskets.at, 22, EASE.out);
  const inBasket = (i: number) => { const same = p.says.filter((s) => s.basket === p.says[i].basket), n = same.indexOf(p.says[i]), bx = B.x[side(p.says[i].basket)]; return { x: bx + B.w / 2 + (n - (same.length - 1) / 2) * 140, y: B.y - 44 }; };
  const card = (i: number, layer: 'back' | 'front') => { const s = p.says[i], k = ramp(f, s.at, 20, EASE.out), u = ramp(f, s.dropAt, 28, EASE.smooth), inside = u > 0.6; if (k <= 0.01 || (layer === 'back') !== inside) return null; const to = inBasket(i), w = lerp(C.w, 104, u), h = lerp(C.h, 104, u), x = lerp(lerp(dx + 60, C.x + C.w / 2, k), to.x, u), y = lerp(lerp(H.y + 420, C.y + i * C.step + C.h / 2, k), to.y, u) - 60 * Math.sin(Math.PI * u), edge = f < s.dropAt ? c.structure : s.basket === 'fix' ? c.fail : c.active; return (
    <g key={i} opacity={Math.min(1, k * 1.5)}><rect x={x - w / 2} y={y - h / 2} width={w * (0.4 + 0.6 * k)} height={h} rx={24} fill={mixHex(c.surface, edge, 0.16)} stroke={edge} strokeWidth={5} /><DoorIconArt x={x - w / 2 + lerp(76, 52, u)} y={y} icon={s.icon} s={lerp(1, 0.92, u)} />{u < 0.4 && <SvgText x={x - w / 2 + 140} y={y + 2} size={C.size} weight={700} anchor="start" fill={c.ink} opacity={ramp(f, s.at + 8, 12, EASE.out) * (1 - 2.5 * u)} halo={false}>{s.text}</SvgText>}</g>); };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M 96 ${DOOR.ground} H 1000`} stroke={c.ink2} strokeWidth={6} strokeLinecap="round" opacity={on} />
        <g transform={`translate(0 ${((1 - on) * 40).toFixed(2)})`}><Bakery x={H.x} y={H.y} sign={<SignText name={p.sign} />} open={open} happy={0.7} hot={inMany ? 0.5 * arm : arm} opacity={on} /></g>
        <Walker x={lerp(1120, V.x, vk)} y={DOOR.ground} s={V.s} hair="long" tone="a" arm={arm} step={walk} happy={m && f >= m.at ? 0.1 + 0.6 * (p.ask ? ramp(f, p.ask.wait.at, 20) : 0) : 0.6} opacity={Math.min(1, vk * 3)} />
        {knocks.map((a, i) => <Knock key={i} x={dx + 104} y={knockY} t={(f - a) / 24} />)}
        {m && f >= m.at && <g opacity={ramp(f, m.at, 12, EASE.out) * (1 - ramp(f, m.until + 40, 14, EASE.swift))}><SvgText x={V.x + 6} y={H.y + 190} size={84} weight={700} fill={c.ink}>{`${count} ×`}</SvgText><Badge x={V.x + 6} y={H.y + 276} is="fail" k={ramp(f, m.at + 8, 12, EASE.out)} r={34} /></g>}
        {(['fix', 'wait'] as const).map((s, i) => <Basket key={s} x={B.x[i]} y={B.y} w={B.w} h={B.h} back={112} name={p.baskets[s]} size={B.size} is={s} k={bk} hot={hot(s)}>{p.says.map((q, j) => (q.basket === s ? card(j, 'back') : null))}</Basket>)}
        {p.says.map((_, i) => card(i, 'front'))}
        {p.ask && (['fix', 'wait'] as const).map((s, i) => { const t = p.ask![s], k = ramp(f, t.at, 18, EASE.out), edge = s === 'fix' ? c.fail : c.active; return k <= 0.01 ? null : <g key={s} opacity={k} transform={`translate(0 ${((1 - k) * 24).toFixed(2)})`}><path d={`M ${B.x[i] + B.w / 2 - 24} ${Q.y + Q.h - 3} l 24 40 l 24 -40`} fill={mixHex(c.surface, edge, 0.2)} stroke={edge} strokeWidth={5} strokeLinejoin="round" /><rect x={B.x[i]} y={Q.y} width={B.w} height={Q.h} rx={26} fill={mixHex(c.surface, edge, 0.2)} stroke={edge} strokeWidth={5} /><path d={`M ${B.x[i] + B.w / 2 - 20} ${Q.y + Q.h - 2} h 40`} stroke={mixHex(c.surface, edge, 0.2)} strokeWidth={8} /><SvgText x={B.x[i] + B.w / 2} y={Q.y + Q.h / 2 + 2} size={Q.size} weight={700} fill={c.ink} halo={false}>{t.text}</SvgText></g>; })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
