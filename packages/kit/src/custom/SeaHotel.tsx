// SeaHotel: a hotel by the sea in the dark, cut open. The room is small, the window shows half a sea and a wall, and the dog sleeps in a bed of its own.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { DogBed, DarkSea } from './errandThings';
import { GROUND, SEA, seaWindows, type SeaHotelProps } from './errandModel';
import { creamOf } from './cakeThings';
import { ROUND, bump } from './flowShared';
import { Badge, Person } from './hotelThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => seaWindows(props as unknown as SeaHotelProps);

export const SeaHotel: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as SeaHotelProps, f = useCurrentFrame(), c = usePalette(), on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), hot = (at: number | undefined, len = 46) => (at === undefined ? 0 : bump(f, at, len));
  const H = SEA.house, R = SEA.room, V = SEA.window, k = on(p.at, 24), cream = creamOf(c), wall = mixHex(c.structure, c.bg[2], 0.45), room = mixHex(c.bg[1], cream, 0.13), sm = on(p.small.at), vw = on(p.view.at), y0 = GROUND, breath = 3 * Math.sin(f / 24), ay = 420;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <DarkSea id="end" x={0} w={1920} y={520} beach={720} bottom={1080} f={f} moon={0.16} />
        <g opacity={k} transform={`translate(0 ${(30 * (1 - k)).toFixed(1)})`} {...ROUND}>
          <path d={`M ${H.x - 34} ${H.y + 62} L ${H.x + 60} ${H.y - 26} H ${H.x + H.w - 60} L ${H.x + H.w + 34} ${H.y + 62} Z`} fill={mixHex(c.structure, c.bg[2], 0.25)} stroke={c.ink} strokeWidth={7} /><rect x={H.x} y={H.y + 62} width={H.w} height={y0 - H.y - 62} fill={wall} stroke={c.ink} strokeWidth={8} />
          <rect x={H.x + H.w / 2 - 230} y={H.y - 74} width={460} height={96} rx={18} fill={c.bg[2]} stroke={mixHex(c.active, c.activeHi, 0.5 + 0.5 * Math.sin(f / 16))} strokeWidth={7} /><SvgText x={H.x + H.w / 2} y={H.y - 23} size={64} weight={750} fill={cream} halo={false}>{p.name}</SvgText>
          <rect x={R.x} y={R.y} width={R.w} height={y0 - R.y} fill={room} stroke={c.ink} strokeWidth={7} /><path d={`M ${R.x + 40} ${y0 - 4} L ${R.x + 200} ${R.y + 60} H ${R.x + 380} L ${R.x + 560} ${y0 - 4} Z`} fill={cream} opacity={0.05} />
          {/* a window: half a sea, a wall, a pipe */}
          <clipPath id="so-so"><rect x={V.x} y={V.y} width={V.w} height={V.h} /></clipPath><g clipPath="url(#so-so)"><rect x={V.x} y={V.y} width={V.w} height={V.h} fill={c.bg[2]} /><rect x={V.x} y={V.y + 110} width={V.w} height={90} fill={mixHex(c.bg[1], c.structure, 0.55)} />{[0, 1].map((i) => <path key={i} d={`M ${V.x + 14 + 8 * Math.sin(f / 20 + i)} ${V.y + 136 + i * 28} q 14 -11 28 0 t 28 0 t 28 0`} fill="none" stroke={mixHex(c.structure, c.ink, 0.5)} strokeWidth={5} />)}<g stroke={c.bg[2]} strokeWidth={4}>{Array.from({ length: 28 }, (_, i) => { const r = Math.floor(i / 4), q = i % 4; return <rect key={i} x={V.x + 130 + q * 48 - (r % 2) * 24} y={V.y + r * 28} width={48} height={28} fill={mixHex(c.ink2, c.bg[2], 0.45)} />; })}</g><path d={`M ${V.x + 236} ${V.y - 10} V ${V.y + 210}`} stroke={c.ink2} strokeWidth={18} /></g><rect x={V.x} y={V.y} width={V.w} height={V.h} rx={6} fill="none" stroke={mixHex(c.ink, c.activeHi, hot(p.view.at, 60))} strokeWidth={10} /><path d={`M ${V.x + V.w / 2} ${V.y} V ${V.y + V.h} M ${V.x - 14} ${V.y + V.h + 6} h ${V.w + 28}`} stroke={c.ink} strokeWidth={8} />
          <SvgText x={V.x - 30} y={V.y + V.h / 2} size={SEA.size} weight={700} anchor="end" opacity={vw} halo={false}>{p.view.text}</SvgText>
          {/* how small it is */}
          <g opacity={sm} stroke={c.activeHi} strokeWidth={8} fill="none"><path d={`M ${R.x + 24} ${ay} h ${156 * sm} m -26 -20 l 26 20 l -26 20 M ${R.x + 556} ${ay} h ${-156 * sm} m 26 -20 l -26 20 l 26 20`} /></g><SvgText x={R.x + 290} y={ay + 3} size={SEA.size} weight={700} opacity={sm} halo={false}>{p.small.text}</SvgText>
          {/* four people in one bed */}
          <path d={`M ${SEA.bed - 326} ${y0} V 618 M ${SEA.bed + 326} ${y0} V 618`} stroke={c.ink} strokeWidth={18} /><rect x={SEA.bed - 326} y={628} width={652} height={120} rx={18} fill={mixHex(c.structure, c.bg[2], 0.3)} stroke={c.ink} strokeWidth={6} />{([['long', 'a', 0.56], ['short', 'n', 0.42], ['long', 'b', 0.42], ['short', 'b', 0.56]] as const).map(([hair, tone, s], i) => <Person key={i} x={SEA.bed - 225 + i * 150} y={690 + (s < 0.5 ? 14 : 0) + breath * (i % 2 ? 1 : -1)} s={s} hair={hair} tone={tone} happy={0.8} />)}<path d={`M ${SEA.bed - 320} 772 Q ${SEA.bed} ${748 + breath} ${SEA.bed + 320} 772 V 828 H ${SEA.bed - 320} Z`} fill={mixHex(c.code.keyword, c.surface, 0.35)} stroke={c.ink} strokeWidth={7} />
        </g>
        {hot(p.dog.at, 80) > 0.01 && <circle cx={SEA.dog} cy={760} r={196} fill={c.active} opacity={0.22 * hot(p.dog.at, 80)} />}<DogBed x={SEA.dog} y={y0 - 4} s={0.98} k={on(p.dog.at, 20)} f={f} hot={hot(p.dog.at, 80)} opacity={k} /><Badge x={SEA.dog - 150} y={664} is="ok" k={on(p.dog.okAt)} r={48} />
        <path d={`M ${H.x - 40} ${y0} H 1920`} stroke={c.ink} strokeWidth={8} opacity={0.5 * k} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
