// The four vehicles of lesson 1.4 (bicycle, van, truck, tower crane) and what they carry. Flat lines. Every drawing stands on (0, 0) = the ground under its middle.
import React from 'react';
import { usePalette } from '../theme/palette';
import { ROUND } from './flowShared';
import { SvgText } from './zonesShared';
import { BOX, CRANE, type MailIcon, type VehicleKind } from './vehicleModel';

export type Draw = { color: string; /** wheels, in degrees */ turn?: number };
const line = (color: string, w = 6) => ({ stroke: color, strokeWidth: w, fill: 'none', ...ROUND });

export const MailSign: React.FC<{ icon: MailIcon; x: number; y: number; s?: number; color: string }> = ({ icon, x, y, s = 1, color }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} {...line(color, 5)}>
    {icon === 'bill' && <path d="M 0 -22 V 22 M 12 -11 Q 0 -20 -9 -13 Q -16 -4 0 0 Q 16 4 9 13 Q 0 20 -12 11" />}
    {icon === 'box' && <path d="M -19 -12 H 19 V 18 H -19 Z M -19 -12 L -11 -20 H 11 L 19 -12 M 0 -12 V 0" />}
    {icon === 'back' && <path d="M -18 -6 H 8 Q 19 -6 19 5 Q 19 16 8 16 H -8 M -8 -17 L -19 -6 L -8 5" />}
  </g>
);
/** a letter, centred */
export const Letter: React.FC<{ x: number; y: number; s?: number; icon?: MailIcon; color: string; fill?: string }> = ({ x, y, s = 1, icon, color, fill }) => {
  const c = usePalette();
  return <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-52} y={-35} width={104} height={70} rx={8} fill={fill ?? c.soft} stroke={color} strokeWidth={5} />{icon ? <><path d="M -50 -30 L -24 -6 M 50 -30 L 24 -6" {...line(color, 4)} /><MailSign icon={icon} x={0} y={3} s={0.95} color={color} /></> : <path d="M -49 -30 L 0 6 L 49 -30" {...line(color, 5)} />}</g>;
};
const Wheel: React.FC<{ x: number; r: number; turn: number; color: string; spokes?: number; tyre?: number }> = ({ x, r, turn, color, spokes = 5, tyre = 7 }) => {
  const c = usePalette();
  return <g transform={`translate(${x} ${-r}) rotate(${turn.toFixed(2)})`}><circle r={r - tyre / 2} fill={c.surface} stroke={color} strokeWidth={tyre} />{Array.from({ length: spokes }, (_, i) => <path key={i} d={`M 0 0 V ${-r + tyre}`} transform={`rotate(${(360 / spokes) * i})`} {...line(color, 3)} />)}<circle r={r * 0.13} fill={color} /></g>;
};

export const Bicycle: React.FC<Draw & { load?: React.ReactNode }> = ({ color, turn = 0, load }) => (
  <g>
    <Wheel x={-98} r={64} turn={turn} color={color} spokes={8} /><Wheel x={98} r={64} turn={turn} color={color} spokes={8} />
    {load}
    <path d="M -98 -64 L -12 -64 L 62 -164 L -46 -164 Z M -46 -164 L -12 -64 M -54 -188 L -46 -164 M 98 -64 L 56 -196 L 88 -204 M 98 -152 H 158 M 68 -158 L 98 -152" {...line(color, 9)} />
    <path d="M -82 -190 H -30" {...line(color, 14)} />
    <g transform={`translate(-12 -64) rotate(${(turn * 0.6).toFixed(2)})`}><circle r={14} {...line(color, 6)} /><path d="M 0 0 L 0 34 M -12 34 H 12 M 0 0 L 0 -34 M -12 -34 H 12" {...line(color, 6)} /></g>
  </g>
);
/** a plain wagon with a name: none of the four vehicles, so it can be any model */
export const Wagon: React.FC<Draw & { text: string; ink?: string }> = ({ color, turn = 0, text, ink }) => {
  const c = usePalette();
  return <g><rect x={-192} y={-212} width={384} height={174} rx={44} fill={c.surface} stroke={color} strokeWidth={8} /><SvgText x={0} y={-132} size={64} weight={700} fill={ink ?? c.ink} halo={false}>{text}</SvgText><Wheel x={-108} r={42} turn={turn} color={color} tyre={11} /><Wheel x={108} r={42} turn={turn} color={color} tyre={11} /></g>;
};
/** ten boxes fit; `boxes` of them are in */
export const Van: React.FC<Draw & { boxes?: number }> = ({ color, turn = 0, boxes = 0 }) => {
  const c = usePalette();
  return (
    <g>
      <path d="M -194 -44 V -208 Q -194 -222 -180 -222 H 66 Q 84 -222 96 -206 L 146 -138 L 184 -124 Q 196 -118 196 -104 V -44 Q 196 -36 188 -36 H -186 Q -194 -36 -194 -44 Z" fill={c.surface} stroke={color} strokeWidth={8} {...ROUND} />
      <path d="M 74 -198 Q 80 -196 86 -188 L 120 -140 H 74 Z" fill={c.soft} {...{ stroke: color, strokeWidth: 5, ...ROUND }} />
      <rect x={-176} y={-204} width={230} height={114} rx={8} fill={c.bg[2]} stroke={color} strokeWidth={4} />
      {Array.from({ length: boxes }, (_, i) => { const x = BOX.x + (i % 5) * BOX.step, y = BOX.y - Math.floor(i / 5) * BOX.step; return <Box key={i} x={x} y={y} color={c.ink2} />; })}
      <Wheel x={-108} r={42} turn={turn} color={color} tyre={11} /><Wheel x={118} r={42} turn={turn} color={color} tyre={11} />
    </g>
  );
};
export const Box: React.FC<{ x: number; y: number; color: string }> = ({ x, y, color }) => { const c = usePalette(); return <g><rect x={x} y={y - BOX.size} width={BOX.size} height={BOX.size} rx={4} fill={c.soft} stroke={color} strokeWidth={4} /><path d={`M ${x + BOX.size / 2} ${y - BOX.size} v 14`} {...line(color, 4)} /></g>; };
/** wardrobe, lamp, sofa: `k` 0..1, one after the other from above */
export const Furniture: React.FC<{ k: number; color: string }> = ({ k, color }) => {
  const c = usePalette(), part = (i: number) => Math.min(1, Math.max(0, k * 3 - i)), P: React.FC<{ i: number; children: React.ReactNode }> = ({ i, children }) => <g opacity={part(i)} transform={`translate(0 ${(1 - part(i)) * -46})`}>{children}</g>;
  return (
    <g fill={c.soft} stroke={color} strokeWidth={5} {...ROUND}>
      <P i={0}><rect x={-222} y={-246} width={84} height={162} rx={6} /><path d="M -180 -246 V -84 M -190 -170 v 16 M -170 -170 v 16" /></P>
      <P i={1}><path d="M -112 -84 H -76 M -94 -84 V -200 M -118 -200 L -108 -240 H -80 L -70 -200 Z" /></P>
      <P i={2}><path d="M -50 -92 V -140 Q -50 -152 -38 -152 Q -26 -152 -26 -140 V -126 H 46 V -140 Q 46 -152 58 -152 Q 70 -152 70 -140 V -92 Z M -26 -140 V -178 Q -26 -190 -14 -190 H 34 Q 46 -190 46 -178 V -140" /></P>
    </g>
  );
};
export const Truck: React.FC<Draw & { load?: React.ReactNode }> = ({ color, turn = 0, load }) => {
  const c = usePalette();
  return (
    <g>
      <rect x={-240} y={-268} width={330} height={194} rx={10} fill={c.bg[2]} stroke={color} strokeWidth={8} />
      {load}
      <path d="M 102 -74 V -206 Q 102 -216 112 -216 H 176 Q 188 -216 194 -204 L 226 -138 Q 230 -130 230 -120 V -48 H -240 V -74 Z" fill={c.surface} stroke={color} strokeWidth={8} {...ROUND} />
      <path d="M 134 -192 H 172 L 198 -138 H 134 Z" fill={c.soft} stroke={color} strokeWidth={5} {...ROUND} />
      {[-178, -86, 160].map((x) => <Wheel key={x} x={x} r={42} turn={turn} color={color} tyre={12} />)}
    </g>
  );
};
export const Beam: React.FC<{ x: number; y: number; w?: number; color: string }> = ({ x, y, w = 210, color }) => { const c = usePalette(); return <g transform={`translate(${x} ${y})`} fill={c.soft} stroke={color} strokeWidth={5} {...ROUND}><rect x={-w / 2 + 6} y={-12} width={w - 12} height={24} /><rect x={-w / 2} y={-22} width={w} height={11} rx={3} /><rect x={-w / 2} y={11} width={w} height={11} rx={3} /></g>; };
/** a tower crane on its mast. `trolley` = x of the hook from the mast, `hook` = height of the hook over the ground, `up` 0..1 = it grows out of the ground */
export const Crane: React.FC<{ color: string; height?: number; reach?: number; tail?: number; trolley: number; hook: number; up?: number; k?: number; load?: React.ReactNode }> = ({ color, height = CRANE.height, reach = CRANE.reach, tail = CRANE.tail, trolley, hook, up = 1, k = 1, load }) => {
  const c = usePalette(), h = height * up, w = CRANE.mast * k, n = Math.max(1, Math.round(h / (w * 1.15))), st = h / n, apex = h + 74 * k, jib = 26 * k, seg = 34 * k, m = Math.floor((reach - w / 2) / seg), L = Math.max(3, 6 * k), thin = Math.max(2.5, 4 * k);
  return (
    <g>
      <path d={`M ${-w} 0 H ${w}`} {...line(color, 12 * k)} />
      <path d={`M ${-w / 2} 0 V ${-h} M ${w / 2} 0 V ${-h}`} {...line(color, L)} />
      <path d={Array.from({ length: n }, (_, i) => `M ${-w / 2} ${-i * st} L ${w / 2} ${-(i + 1) * st} M ${w / 2} ${-i * st} L ${-w / 2} ${-(i + 1) * st}`).join(' ')} {...line(color, thin)} opacity={0.75} />
      <g opacity={Math.min(1, Math.max(0, up * 3 - 2))}>
        <path d={`M ${-tail} ${-h} H ${reach} M ${w / 2} ${-h - jib} H ${reach - seg} L ${reach} ${-h} M ${-w / 2} ${-h} L 0 ${-apex} L ${w / 2} ${-h} M 0 ${-apex} L ${-tail} ${-h} M 0 ${-apex} L ${reach * 0.62} ${-h - jib}`} {...line(color, L)} />
        <path d={Array.from({ length: m }, (_, i) => `M ${w / 2 + i * seg} ${-h} L ${w / 2 + (i + 0.5) * seg} ${-h - jib} L ${w / 2 + (i + 1) * seg} ${-h}`).join(' ')} {...line(color, thin)} opacity={0.75} />
        <rect x={-tail - 6 * k} y={-h - 4 * k} width={52 * k} height={56 * k} rx={6 * k} fill={c.surface} stroke={color} strokeWidth={L} />
        <rect x={w / 2 - 4 * k} y={-h + 6 * k} width={50 * k} height={54 * k} rx={8 * k} fill={c.surface} stroke={color} strokeWidth={L} />
        <rect x={trolley - 20 * k} y={-h - 2} width={40 * k} height={14 * k} rx={4} fill={color} />
        <path d={`M ${trolley} ${-h + 12 * k} V ${-hook - 22 * k}`} {...line(c.ink2, thin)} />
        {load}
        <path d={`M ${trolley} ${-hook - 22 * k} v ${10 * k} q ${11 * k} ${5 * k} 0 ${13 * k} q ${-9 * k} 0 ${-9 * k} ${-7 * k}`} {...line(color, L)} />
      </g>
    </g>
  );
};
/** the four side by side, each with its own load; `load` 0..1 how much of it is there, `on` 0..1 the vehicle itself */
export const Vehicle: React.FC<{ kind: VehicleKind; color: string; loadColor: string; turn?: number; on?: number; load?: number; lift?: number }> = ({ kind, color, loadColor, turn = 0, on = 1, load = 1, lift = 1 }) => {
  if (kind === 'crane') { const hook = 74 + 150 * lift; return <g transform="translate(-60 0)">{load > 0.01 && on < 0.6 && <g opacity={load}><Beam x={110} y={-24} color={loadColor} /></g>}{on > 0.01 && <Crane color={color} trolley={110} hook={hook} up={on} load={load > 0.01 && on >= 0.6 ? <g><path d={`M 110 ${-hook} L 40 ${-hook + 50} M 110 ${-hook} L 180 ${-hook + 50}`} {...line(loadColor, 4)} /><Beam x={110} y={-hook + 72} color={loadColor} /></g> : undefined} />}</g>; }
  const slide = (1 - on) * -90, drop = (1 - load) * -50;
  if (kind === 'bicycle') { const l = load > 0.01 ? <g opacity={load} transform={`translate(${-slide} ${drop})`}><Letter x={132} y={-194} s={0.86} color={loadColor} /></g> : null; return <g>{on < 0.02 ? l : <g transform={`translate(${slide} 0)`}><g opacity={on}><Bicycle color={color} turn={turn} /></g>{l}</g>}</g>; }
  if (kind === 'van') { const n = Math.round(load * 10); return <g>{on > 0.01 && <g opacity={on} transform={`translate(${slide} 0)`}><Van color={color} turn={turn} /></g>}{Array.from({ length: n }, (_, i) => <Box key={i} x={BOX.x + (i % 5) * BOX.step} y={BOX.y - Math.floor(i / 5) * BOX.step} color={loadColor} />)}</g>; }
  return <g>{on > 0.01 && <g opacity={on} transform={`translate(${slide} 0)`}><Truck color={color} turn={turn} /></g>}<Furniture k={load} color={loadColor} /></g>;
};
