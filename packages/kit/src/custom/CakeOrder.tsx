// CakeOrder: a short note, a brilliant new baker, a wonderful cake with three floors, and a party of five-year-olds. The note got everything it asked for.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { ORDER, PARTY, TIERS_AT, tickLines, type CakeOrderProps } from './cakeModel';
import { Baker, Children, OrderNote, PartyTable, TallCake, VanillaCake, berryOf } from './cakeThings';
import { ROUND, bump, lerp } from './flowShared';
import { Bakery, SignText, Walker } from './doorThings';
import { Badge } from './hotelThings';
import { frameWindows } from './keyModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const CakeOrder: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as CakeOrderProps, f = useCurrentFrame(), c = usePalette(), O = ORDER, N = PARTY.note, T = PARTY.table, ticks = tickLines(p.note.lines, p.checks.length);
  const street = ramp(f, p.person.at, 20, EASE.out) * (1 - soft(f, p.note.moveAt - 4, 20)), big = ramp(f, p.note.at, 22, EASE.out), mv = soft(f, p.note.moveAt, 30), nx = lerp(lerp(O.lena.x - 60, O.big.x, big), N.x, mv), ny = lerp(lerp(500, O.big.y, big), N.y, mv), ns = lerp(0.2 + 0.8 * big, N.w / O.big.w, mv);
  const inn = ramp(f, p.baker.at, 22, EASE.out), party = soft(f, p.party.at - 8, 30), cs = lerp(O.cake.s, O.small, party), cx = lerp(O.cake.x, PARTY.cakeX, party), floors = [p.cake.at, ...p.cake.floorsAt].map((a) => ramp(f, a, 18, EASE.overshoot)), fail = ramp(f, p.party.failAt, 14, EASE.out), wish = ramp(f, p.person.wishAt, 18, EASE.out) * (1 - ramp(f, p.note.at, 12, EASE.out)), table = Math.max(inn, party);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {street > 0.01 && <g opacity={street}><path d="M 96 864 H 1824" stroke={c.ink2} strokeWidth={8} strokeLinecap="round" /><Bakery x={O.shop.x} y={O.shop.y} s={O.shop.s} sign={<SignText name={p.shop.name} />} hot={bump(f, p.shop.at, 50)} opacity={1 - 0.6 * big} /><Walker x={O.lena.x} y={O.lena.base} s={O.lena.s} hair="long" tone="a" happy={0.8} arm={0.5 * big} side={1} opacity={1 - 0.6 * big} />
          {wish > 0.01 && <g opacity={wish}>{[[596, 420, 15], [650, 380, 24]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill={c.surface} stroke={c.ink2} strokeWidth={5} />)}<rect x={650} y={170} width={360} height={250} rx={110} fill={c.surface} stroke={c.ink2} strokeWidth={5} /><VanillaCake x={830} base={394} s={0.62} berries={ramp(f, p.person.wishAt + 8, 34, EASE.linear)} /></g>}</g>}
        {table > 0.01 && <g>{inn * (1 - party) > 0.01 && <Baker x={O.baker.x} y={O.baker.y + 40 * (1 - inn)} s={O.baker.s} opacity={inn * (1 - party)} happy={0.75 + 0.25 * bump(f, p.cake.shineAt, 60)} badge={{ text: p.baker.badge.text, k: ramp(f, p.baker.badge.at, 14, EASE.overshoot) }} />}
          {[0, 1, 2].map((i) => { const t = bump(f, p.baker.starAt + 7 * i, 46), [x, y] = [[566, 560], [636, 640], [590, 720]][i]; return t <= 0.01 ? null : <path key={i} d={`M ${x} ${y - 30 * t} v ${60 * t} M ${x - 30 * t} ${y} h ${60 * t}`} stroke={c.activeHi} strokeWidth={8} strokeLinecap="round" />; })}
          <Children f={f} k={(i) => ramp(f, i ? p.party.guestsAt + 3 * (i - 1) : p.party.at + 6, 18, EASE.overshoot)} happy={lerp(0.7, -0.5, fail)} age={{ text: p.party.age, k: ramp(f, p.party.at + 14, 20, EASE.out) }} />
          <PartyTable k={table} /><TallCake x={cx} base={T.y + 4} s={cs} k={floors} hot={bump(f, p.cake.shineAt, 70)} />
          {floors[0] > 0.01 && [0, 1, 2, 3].map((i) => { const t = bump(f, p.cake.shineAt + 8 * i, 44), [x, y] = [[800, 330], [1390, 250], [860, 560], [1420, 640]][i]; return t <= 0.01 ? null : <path key={i} d={`M ${x} ${y - 38 * t} v ${76 * t} M ${x - 38 * t} ${y} h ${76 * t}`} stroke={c.activeHi} strokeWidth={9} strokeLinecap="round" />; })}
          {p.cake.parts.map((x, i) => { const k = ramp(f, x.at, 14, EASE.out) * (1 - ramp(f, p.cake.shineAt, 16, EASE.out)), y = T.y + O.cake.s * TIERS_AT[i].y, x0 = O.cake.x + (O.cake.s * TIERS_AT[i].w) / 2; return k <= 0.01 ? null : <g key={i} opacity={k}><path d={`M ${x0 + 14} ${y} H ${lerp(x0 + 14, O.part.x - 22, k)}`} stroke={berryOf(c)} strokeWidth={6} {...ROUND} /><circle cx={x0 + 6} cy={y} r={9} fill={berryOf(c)} /><SvgText x={O.part.x} y={y + 2} size={O.part.size} weight={700} anchor="start" fill={c.ink} halo={false}>{x.text}</SvgText></g>; })}
          {fail > 0.01 && <g opacity={fail}><rect x={PARTY.cakeX - 182} y={T.y - 316} width={364} height={310} rx={26} fill="none" stroke={c.fail} strokeWidth={6} strokeDasharray="22 15" /><Badge x={PARTY.cakeX + 182} y={T.y - 306} is="fail" k={fail} r={42} /></g>}</g>}
        {big > 0.01 && <g transform={`translate(${nx.toFixed(2)} ${ny.toFixed(2)}) scale(${ns.toFixed(4)})`}><OrderNote x={0} y={0} w={O.big.w} h={O.big.h} size={O.big.size} line={O.big.line} opacity={Math.min(1, 2 * big)} hot={bump(f, p.askAt, 60)} lines={p.note.lines.map((t, i) => ({ text: t, typed: ramp(f, p.note.writeAt[i], Math.max(14, Math.round(t.length * 1.1)), EASE.linear), ok: ticks.includes(i) ? ramp(f, p.checks[ticks.indexOf(i)], 14, EASE.overshoot) : 0 }))} /></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
