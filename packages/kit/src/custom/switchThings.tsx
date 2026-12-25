// Things of lesson 4.2, flat lines: a light switch, a pointing hand, a hall lamp, a pump that hums, a water heater, a shower, a set dinner table, a hotel bed, small signs, and the pictures beside a tool in code. For use in other components. Orange only for Claude.
import React from 'react';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { Key } from './bankThings';
import { creamOf } from './cakeThings';
import type { SwitchPicName } from './codeModel';
import { mixHex } from './color';
import { waterOf } from './doorThings';
import { place } from './exampleThings';
import { ROUND, lerp } from './flowShared';
import { Badge } from './hotelThings';
import type { LabelIcon, TripIcon, WallIcon } from './switchModel';
import { SvgText } from './zonesShared';

type At = { x: number; y: number; s?: number; opacity?: number };

/** a light switch on the wall, its middle at (x, y), 124 × 176. `on` 0..1 = pressed; `hot` = teal edge; `bad` = failure */
export const WallSwitch: React.FC<At & { on?: number; hot?: number; bad?: number; dim?: number }> = ({ x, y, s = 1, opacity = 1, on = 0, hot = 0, bad = 0, dim = 0 }) => {
  const c = usePalette(), cream = mixHex(creamOf(c), c.bg[2], 0.62 * dim), edge = bad > 0.4 ? c.fail : mixHex(mixHex(c.structure, c.ink, 0.35), c.activeHi, hot), top = lerp(0, 1, on);
  return opacity <= 0.01 ? null : (
    <g opacity={opacity} transform={place(x, y, s)} {...ROUND}><rect x={-62} y={-88} width={124} height={176} rx={20} fill={cream} stroke={edge} strokeWidth={8 + 4 * Math.max(hot, bad)} strokeDasharray={bad > 0.4 ? '18 13' : undefined} />
      <rect x={-33} y={-56} width={66} height={112} rx={12} fill={mixHex(cream, c.bg[2], 0.3)} stroke={c.bg[2]} strokeWidth={6} /><rect x={-27} y={lerp(-50, 2, top)} width={54} height={48} rx={8} fill={mixHex(mixHex(cream, c.ink, 0.5), c.active, 0.85 * on)} stroke={c.bg[2]} strokeWidth={4} />
      <path d="M -46 -72 v .1 M 46 72 v .1" stroke={c.bg[2]} strokeWidth={9} opacity={0.4} /></g>);
};
/** a hand that points up, its fingertip at (x, y); neutral skin, teal sleeve */
export const PointHand: React.FC<At> = ({ x, y, s = 1, opacity = 1 }) => {
  const c = usePalette(), skin = mixHex(c.soft, c.ink, 0.3); return opacity <= 0.01 ? null : (
    <g opacity={opacity} transform={place(x, y, s, -8)} stroke={c.ink} strokeWidth={7} {...ROUND}><path d="M -16 14 a 16 16 0 0 1 32 0 V 78 Q 54 74 60 96 Q 66 130 48 168 H -30 Q -58 132 -62 108 Q -58 88 -38 102 L -16 116 Z" fill={skin} /><path d="M 16 78 V 104 M 38 82 V 106" fill="none" strokeWidth={5} /><rect x={-40} y={164} width={98} height={64} rx={10} fill={mixHex(c.active, c.surface, 0.42)} /></g>);
};
/** a lamp that hangs from the ceiling at (x, y - 88); `on` throws light down to `floor` */
export const HallLamp: React.FC<{ x: number; y: number; on: number; floor: number; spread?: number }> = ({ x, y, on, floor, spread = 420 }) => {
  const c = usePalette(), warm = creamOf(c); return <g {...ROUND}>{on > 0.01 && <path d={`M ${x - 74} ${y + 6} L ${x - spread} ${floor} H ${x + spread} L ${x + 74} ${y + 6} Z`} fill={warm} opacity={0.17 * on} />}
    <path d={`M ${x} ${y - 88} V ${y - 46}`} stroke={c.ink} strokeWidth={7} /><circle cx={x} cy={y + 10} r={22} fill={mixHex(c.surface, warm, on)} stroke={c.ink} strokeWidth={6} /><path d={`M ${x - 84} ${y + 8} Q ${x - 74} ${y - 50} ${x} ${y - 50} Q ${x + 74} ${y - 50} ${x + 84} ${y + 8} Z`} fill={mixHex(c.structure, c.bg[2], 0.3)} stroke={c.ink} strokeWidth={7} /></g>;
};
/** a pump in the cellar, its middle at (x, y), 250 wide; `run` = it hums and shakes a little */
export const Pump: React.FC<At & { run: number; f: number }> = ({ x, y, s = 1, opacity = 1, run, f }) => {
  const c = usePalette(), sh = 2.4 * run * Math.sin(f * 1.7), e = mixHex(c.ink2, c.activeHi, run); return opacity <= 0.01 ? null : (
    <g opacity={opacity} transform={place(x + sh, y, s)} stroke={e} strokeWidth={7} {...ROUND}><path d="M -124 74 H 124 M -84 74 V 52 M 84 74 V 52" fill="none" strokeWidth={10} /><rect x={-108} y={-46} width={150} height={98} rx={18} fill={mixHex(c.structure, c.bg[2], 0.45)} /><path d="M -80 -22 V 28 M -56 -22 V 28 M -32 -22 V 28" fill="none" opacity={0.6} />
      <circle cx={62} cy={2} r={52} fill={mixHex(c.structure, c.bg[2], 0.25)} /><g transform={`translate(62 2) rotate(${(run > 0.05 ? f * 11 : 20) % 360})`}><path d="M 0 -30 V 30 M -30 0 H 30" strokeWidth={9} /></g></g>);
};
/** arcs of sound around (x, y) */
export const Hum: React.FC<At & { f: number }> = ({ x, y, s = 1, opacity = 1, f }) => { const c = usePalette(); return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s)} fill="none" stroke={c.activeHi} strokeWidth={8} {...ROUND}>{[0, 1, 2].flatMap((i) => { const u = ((f / 34 + i / 3) % 1), r = 26 + 74 * u; return [1, -1].map((d) => <path key={`${i}${d}`} d={`M ${d * (110 + r * 0.7)} ${-r * 0.62} Q ${d * (110 + r * 1.2)} 0 ${d * (110 + r * 0.7)} ${r * 0.62}`} opacity={Math.sin(Math.PI * u)} />); })}</g>; };
/** a water heater that lies on its side, its middle at (x, y), 300 wide; `on` = the small fire under it burns */
export const WaterHeater: React.FC<At & { on: number; hot?: number; bad?: number }> = ({ x, y, s = 1, opacity = 1, on, hot = 0, bad = 0 }) => {
  const c = usePalette(), e = bad > 0.4 ? c.fail : mixHex(c.ink, c.activeHi, hot), v = c.code.keyword; return opacity <= 0.01 ? null : (
    <g opacity={opacity} transform={place(x, y, s)} stroke={e} strokeWidth={8} {...ROUND}><rect x={-150} y={-70} width={300} height={104} rx={52} fill={mixHex(c.structure, c.bg[2], 0.5)} strokeDasharray={bad > 0.4 ? '20 14' : undefined} /><path d="M -96 34 V 78 M 96 34 V 78" fill="none" /><path d="M -84 -40 H 60" stroke={c.ink} opacity={0.3} />
      {on > 0.02 ? [-34, 0, 34].map((d) => <path key={d} transform={`translate(${d} 78) scale(${on.toFixed(3)})`} d="M -13 0 Q -17 -16 0 -34 Q 17 -16 13 0 Z" fill={v} stroke="none" />) : <path d="M -44 74 H 44" stroke={c.ink3} />}</g>);
};
/** a shower: the head hangs at (x, y), water falls `len` far. `cold` 0..1: violet warm steam against pale cold drops and a snow star */
export const Shower: React.FC<At & { run: number; cold: number; f: number; len: number }> = ({ x, y, s = 1, opacity = 1, run, cold, f, len }) => {
  const c = usePalette(), wt = mixHex(waterOf(c), c.ink, 0.5 * cold); return opacity <= 0.01 ? null : <g opacity={opacity} {...ROUND}>
    {run > 0.01 && Array.from({ length: 21 }, (_, i) => { const u = (f / 22 + i * 0.381) % 1, dx = -78 + ((i * 47) % 157), yy = y + 34 + (len - 34) * u; return <path key={i} d={`M ${x + dx * (1 + 0.24 * u)} ${yy} v ${20 + (i % 3) * 7}`} stroke={wt} strokeWidth={7} opacity={run * 0.9 * Math.min(1, 4 * (1 - u))} />; })}
    <g transform={place(x, y, s)} stroke={c.ink} strokeWidth={8}><path d="M 176 -92 H 60 Q 0 -92 0 -36" fill="none" strokeWidth={18} /><path d="M -96 18 Q -84 -36 0 -36 Q 84 -36 96 18 Z" fill={mixHex(c.structure, c.bg[2], 0.35)} /></g></g>;
};
export const SnowStar: React.FC<At & { color?: string }> = ({ x, y, s = 1, opacity = 1, color }) => { const c = usePalette(); return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s)} fill="none" stroke={color ?? c.ink} strokeWidth={7} {...ROUND}>{[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M 0 -34 V 34 M -11 -26 L 0 -15 L 11 -26 M -11 26 L 0 15 L 11 26" /></g>)}</g>; };

/** a dinner table for two, the middle of its foot at (x, y), 420 wide and about 190 high. `set` 0..1 = plates and glasses, `candle` = the light burns, `card` = the small stand-up sign */
export const DinnerTable: React.FC<At & { set: number; candle?: number; hot?: number; card?: { text: string; k: number; is?: 'ok' }; f?: number }> = ({ x, y, s = 1, opacity = 1, set, candle = 1, hot = 0, card, f = 0 }) => {
  const c = usePalette(), cloth = mixHex(creamOf(c), c.structure, 0.22), e = mixHex(c.ink, c.activeHi, hot), chair = mixHex(c.structure, c.bg[2], 0.3); return opacity <= 0.01 ? null : (
    <g opacity={opacity} transform={place(x, y, s)} stroke={e} strokeWidth={7} {...ROUND}>
      {[-1, 1].map((d) => <g key={d} stroke={c.ink}><path d={`M ${d * 204} -6 V -86 H ${d * 146} V -6`} fill="none" /><path d={`M ${d * 204} -86 V -190`} strokeWidth={13} stroke={chair} /><path d={`M ${d * 204} -190 V -88`} fill="none" strokeWidth={5} opacity={0.4} /></g>)}
      <path d="M -10 -110 V -8 M -48 -4 H 48" fill="none" strokeWidth={13} /><path d="M -152 -126 H 152 L 128 -62 Q 96 -76 64 -62 Q 32 -76 0 -62 Q -32 -76 -64 -62 Q -96 -76 -128 -62 Z" fill={cloth} stroke={e} />
      {set > 0.01 && <g opacity={set}>{[-1, 1].map((d) => <g key={d}><path d={`M ${d * 92 - 36} -134 h 72`} strokeWidth={11} stroke={c.ink} /><path d={`M ${d * 48} -132 v -20 M ${d * 48 - 13} -176 h 26 q 0 26 -13 26 q -13 0 -13 -26 Z`} fill={mixHex(c.code.keyword, c.surface, 0.35)} stroke={c.ink} strokeWidth={5} /></g>)}</g>}
      {candle > 0.01 && set > 0.01 && <g opacity={set}><path d="M 0 -132 V -178" stroke={c.ink} strokeWidth={13} /><path transform={`translate(0 -186) scale(1 ${(1 + 0.08 * Math.sin(f / 5)).toFixed(3)})`} d="M -9 0 Q -12 -14 0 -30 Q 12 -14 9 0 Z" fill={creamOf(c)} stroke="none" /></g>}
      {card && card.k > 0.01 && <g opacity={Math.min(1, card.k)} transform={`translate(0 ${(-28 * (1 - card.k)).toFixed(2)})`}><rect x={-122} y={-118} width={244} height={66} rx={14} fill={c.bg[2]} stroke={card.is === 'ok' ? c.ok : c.activeHi} strokeWidth={6} /><g stroke="none"><SvgText x={0} y={-84} size={44} weight={700} fill={c.ink} halo={false}>{card.text}</SvgText></g></g>}
    </g>);
};
/** a hotel bed from the side, the middle of its foot at (x, y), 360 wide */
export const HotelBed: React.FC<At & { gone?: number; hot?: number }> = ({ x, y, s = 1, opacity = 1, gone = 0, hot = 0 }) => {
  const c = usePalette(), e = gone > 0.5 ? c.fail : mixHex(c.ink, c.activeHi, hot), dash = gone > 0.5 ? '18 13' : undefined, fill = (h: string) => mixHex(h, c.bg[2], 0.75 * gone); return opacity <= 0.01 ? null : (
    <g opacity={opacity} transform={place(x, y, s)} stroke={e} strokeWidth={7} strokeDasharray={dash} {...ROUND}><path d="M -178 0 V -146 Q -178 -160 -164 -160 H -152 V 0 M 178 0 V -74" fill="none" strokeWidth={11} /><rect x={-156} y={-62} width={334} height={34} rx={8} fill={fill(mixHex(c.structure, c.bg[2], 0.3))} /><rect x={-146} y={-104} width={88} height={42} rx={16} fill={fill(creamOf(c))} /><path d="M -56 -62 V -84 Q -54 -102 -30 -102 H 156 Q 176 -100 176 -62 Z" fill={fill(mixHex(c.code.keyword, c.surface, 0.3))} /></g>);
};
/** a room key with a number tag, its middle at (x, y) */
export const RoomKey: React.FC<At & { no: string; gone?: number; hot?: number }> = ({ x, y, s = 1, opacity = 1, no, gone = 0, hot = 0 }) => { const c = usePalette(), k = mixHex(mixHex(c.active, c.activeHi, hot), mixHex(c.structure, c.bg[2], 0.5), gone); return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s)} {...ROUND}>{hot > 0.02 && gone < 0.5 && <circle cx={10} cy={14} r={104} fill={c.active} opacity={0.2 * hot} />}<path d="M -44 28 Q -54 50 -44 62" fill="none" stroke={c.ink2} strokeWidth={6} /><rect x={-84} y={60} width={82} height={56} rx={14} fill={mixHex(c.surface, c.bg[2], 0.5 * gone)} stroke={gone > 0.5 ? c.ink3 : c.ink} strokeWidth={6} /><SvgText x={-43} y={90} size={36} weight={700} fill={gone > 0.5 ? c.ink2 : c.ink} halo={false}>{no}</SvgText><Key x={0} y={0} s={1} color={k} turn={-10} /></g>; };
export const MoonDisc: React.FC<At> = ({ x, y, s = 1, opacity = 1 }) => { const c = usePalette(), m = mixHex(c.structure, c.ink, 0.5); return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s)} fill={m}><path d="M 6 -62 a 62 62 0 1 0 54 92 a 50 50 0 0 1 -54 -92 Z" />{[[-150, -60, 5], [140, -76, 6], [-110, 70, 4], [170, 40, 4], [90, -20, 3], [-190, 20, 3]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} opacity={0.7} />)}</g>; };

/** a coin, 60 wide */
export const Penny: React.FC<At> = ({ x, y, s = 1, opacity = 1 }) => { const c = usePalette(); return opacity <= 0.01 ? null : <g opacity={Math.min(1, opacity)} transform={place(x, y, s)}><circle r={30} fill={creamOf(c)} stroke={c.bg[2]} strokeWidth={4} /><circle r={21} fill="none" stroke={c.bg[2]} strokeWidth={4} opacity={0.6} /><SvgText x={0} y={2} size={30} weight={700} fill={c.bg[2]} halo={false}>$</SvgText></g>; };

/** a table or a room as a small sign, about 84 wide */
export const WantIcon: React.FC<At & { icon: WallIcon | TripIcon; color?: string; w?: number }> = ({ x, y, s = 1, opacity = 1, icon, color, w = 7 }) => { const c = usePalette(), k = color ?? c.ink; return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s)} fill="none" stroke={k} strokeWidth={w} {...ROUND}>
  {icon === 'table' ? <><circle cx={0} cy={0} r={22} /><circle cx={0} cy={0} r={11} strokeWidth={w * 0.7} /><path d="M -40 30 V -4 M -48 -28 V -12 Q -48 -4 -40 -4 Q -32 -4 -32 -12 V -28 M -40 -28 V -6 M 40 30 V -28 Q 28 -16 30 2 H 40" /></>
    : icon === 'room' || icon === 'stay' ? <><path d="M -42 28 V -26 M -42 14 H 42 V 28 M 42 14 V 4 Q 42 -8 30 -8 H -4 V 14" /><circle cx={-22} cy={-2} r={9} /></>
    : icon === 'guest' ? <><circle cx={0} cy={-14} r={16} /><path d="M -32 30 Q -30 8 0 8 Q 30 8 32 30 Z" /></>
    : <><path d="M -26 -32 H 26 V 32 L 13 23 L 0 32 L -13 23 L -26 32 Z" /><path d="M -12 -14 H 12 M -12 2 H 12" /></>}</g>; };
/** the five questions of a good label, about 72 wide */
export const LabelSign: React.FC<At & { icon: LabelIcon; hot?: number }> = ({ x, y, s = 1, opacity = 1, icon, hot = 0 }) => { const c = usePalette(), k = mixHex(c.active, c.bg[2], 0.42), no = icon === 'whennot' || icon === 'limit'; return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s)} {...ROUND}><circle r={46} fill={mixHex(c.ink, c.active, 0.18 + 0.3 * hot)} stroke={k} strokeWidth={6} /><g fill="none" stroke={c.bg[2]} strokeWidth={7}>
  {icon === 'does' ? <path d="M -13 -20 L 21 0 L -13 20 Z" fill={c.bg[2]} /> : icon === 'when' || icon === 'whennot' ? <><circle r={24} /><path d="M 0 -14 V 1 L 10 8" /></> : icon === 'value' ? <><path d="M -10 -24 L -16 24 M 14 -24 L 8 24 M -24 -9 H 22 M -26 9 H 20" /></> : <path d="M -22 20 V -8 L 0 -26 L 22 -8 V 20 Z" />}
  {no && <path d="M -30 30 L 30 -30" stroke={mixHex(c.fail, c.bg[2], 0.15)} strokeWidth={9} />}</g></g>; };

/** pictures beside the code of one tool (CodePanel `pics`); `t` = frames since the picture came */
export const SwitchPic: React.FC<{ x: number; y: number; w: number; h: number; what: SwitchPicName; t: number }> = ({ x, y, w, what, t }) => {
  const c = usePalette(), k = (a: number, n = 16) => ramp(t, a, n, EASE.out), pop = (a: number) => ramp(t, a, 14, EASE.overshoot), cx = x + w / 2;
  if (what === 'freetable') { const g = k(14, 24); return <g><DinnerTable x={cx} y={y + 360} s={0.78} set={1 - g} candle={1 - g} f={t} card={{ text: g > 0.5 ? 'free' : 'reserved', k: 1, is: g > 0.5 ? 'ok' : undefined }} /><g transform={`translate(0 ${(-10 * g).toFixed(1)})`}><Badge x={cx} y={y + 122} is="ok" k={pop(34)} r={50} /></g></g>; }
  if (what === 'staysaway') return <g><DinnerTable x={cx} y={y + 360} s={0.78} set={1} f={t} />{[-1, 1].map((d) => <g key={d} opacity={k(8 + (d > 0 ? 10 : 0))}><circle cx={cx + d * 118} cy={y + 150} r={34} fill="none" stroke={c.ink2} strokeWidth={7} strokeDasharray="14 12" /><path d={`M ${cx + d * 118 - 48} ${y + 244} q 2 -46 48 -46 q 46 0 48 46`} fill="none" stroke={c.ink2} strokeWidth={7} strokeDasharray="14 12" /></g>)}</g>;
  if (what === 'roomstays') return <g><HotelBed x={cx} y={y + 356} s={0.86} hot={k(10)} /><RoomKey x={cx + 6} y={y + 104} s={0.92} no="12" hot={k(10)} /><Badge x={cx + 118} y={y + 176} is="ok" k={pop(20)} r={40} /></g>;
  if (what === 'otherswitch') { const g = k(8, 26); return <g {...ROUND}><WallSwitch x={x + 92} y={y + 210} s={0.88} dim={0.55 * g} /><WallSwitch x={x + w - 92} y={y + 210} s={0.88 + 0.12 * g} hot={g} on={k(34)} /><path d={`M ${x + 92} ${y + 104} Q ${cx} ${y + 6} ${x + w - 96} ${y + 96}`} fill="none" stroke={c.activeHi} strokeWidth={11} strokeDasharray={`${300 * g} 400`} />{g > 0.9 && <path d={`M ${x + w - 124} ${y + 86} L ${x + w - 95} ${y + 98} L ${x + w - 92} ${y + 66}`} fill="none" stroke={c.activeHi} strokeWidth={11} />}<WantIcon x={x + 92} y={y + 350} icon="table" s={0.9} opacity={1 - 0.4 * g} /><WantIcon x={x + w - 92} y={y + 350} icon="room" s={1} color={mixHex(c.ink, c.activeHi, g)} /></g>; }
  if (what === 'notheating') { const g = pop(8); return <g {...ROUND}><WallSwitch x={cx} y={y + 144} s={1.12} hot={0.6} /><path d={`M ${cx - 60} ${y + 236} V ${y + 282} M ${cx + 60} ${y + 236} V ${y + 282}`} stroke={c.ink2} strokeWidth={6} opacity={g} /><g opacity={Math.min(1, g)} transform={`rotate(${(5 * (1 - g)).toFixed(2)} ${cx} ${y + 280})`}><rect x={x + 26} y={y + 278} width={w - 52} height={116} rx={16} fill={creamOf(c)} stroke={c.active} strokeWidth={8} /><SvgText x={cx} y={y + 314} size={38} weight={700} fill={c.bg[2]} halo={false}>Not for</SvgText><SvgText x={cx} y={y + 360} size={38} weight={700} fill={c.bg[2]} halo={false}>the heating</SvgText></g></g>; }
  // strict: a value falls through a slot of its own shape
  if (what === 'wrongshape') { const g = Math.min(1, k(6, 18)), b = g >= 1 ? Math.abs(Math.sin((t - 24) / 9)) * 22 * Math.max(0, 1 - (t - 24) / 40) : 0; return <g {...ROUND}><path d={`M ${x + 24} ${y + 262} H ${cx - 52} V ${y + 300} H ${cx + 52} V ${y + 262} H ${x + w - 24} V ${y + 380} H ${x + 24} Z`} fill={mixHex(c.structure, c.bg[2], 0.5)} stroke={c.ink} strokeWidth={7} /><g transform={`translate(${cx} ${(lerp(y + 60, y + 178, g) - b).toFixed(2)})`}><rect x={-104} y={-52} width={208} height={104} rx={18} fill={mixHex(c.surface, c.fail, 0.26)} stroke={c.fail} strokeWidth={8} strokeDasharray="18 13" /><SvgText x={0} y={2} size={42} weight={700} fill={c.ink} halo={false}>soon?</SvgText></g><Badge x={x + w - 54} y={y + 92} is="fail" k={pop(26)} r={38} /></g>; }
  const date = what === 'dateslot', g = k(8, 30), cyy = lerp(y + 78, y + 306, g); return <g {...ROUND}>
    <g transform={`translate(${cx} ${cyy.toFixed(2)})`}>{date ? <><rect x={-92} y={-62} width={184} height={124} rx={16} fill={creamOf(c)} stroke={c.active} strokeWidth={8} /><path d="M -92 -22 H 92 M -44 -80 V -48 M 44 -80 V -48" stroke={c.active} strokeWidth={9} fill="none" /><SvgText x={0} y={22} size={44} weight={700} fill={c.bg[2]} halo={false}>Dec 25</SvgText></> : <><circle r={72} fill={creamOf(c)} stroke={c.active} strokeWidth={8} /><SvgText x={0} y={3} size={76} weight={700} fill={c.bg[2]} halo={false}>2</SvgText></>}</g>
    <path d={`M ${x + 24} ${y + 262} H ${cx - 104} V ${y + 368} H ${cx + 104} V ${y + 262} H ${x + w - 24} V ${y + 392} H ${x + 24} Z`} fill={mixHex(c.structure, c.bg[2], 0.5)} stroke={mixHex(c.ink, c.activeHi, g)} strokeWidth={7} /><Badge x={x + w - 54} y={y + 212} is="ok" k={pop(38)} r={40} /></g>;
};
