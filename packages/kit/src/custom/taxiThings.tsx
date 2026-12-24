// Things of lesson 2.4, flat lines: a taxi with a passenger and a driver, and what stands beside the road where it stops. For use in other components.
// The taxi is light and neutral, never yellow: yellow would look like Claude's orange. Orange is the driver only, when he is Claude.
import React from 'react';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { OpenBook } from './deskThings';
import { ROUND, lerp } from './flowShared';
import type { Hair, Tone } from './hotelModel';
import { Clerk, Person } from './hotelThings';
import type { Place } from './taxiModel';
import { SvgText } from './zonesShared';

const Wheel: React.FC<{ x: number; turn: number }> = ({ x, turn }) => { const c = usePalette(); return <g transform={`translate(${x} -44) rotate(${turn.toFixed(2)})`}><circle r={44} fill={c.bg[2]} stroke={c.ink} strokeWidth={8} /><circle r={21} fill={c.soft} stroke={c.ink} strokeWidth={5} /><path d="M 0 -20 V 20 M -20 0 H 20" stroke={c.ink} strokeWidth={4} /></g>; };
/** stands on (x, y) = the road under its middle, drives to the right. `look` 0 = the passenger reads, 1 = looks up; `m` 0..1 = the driver becomes Claude */
export const Taxi: React.FC<{ x: number; y: number; s: number; turn: number; roof: string; roofThen?: string; rk?: number; m: number; look: number; happy?: number; rider: { hair: Hair; tone: Tone }; id?: string; opacity?: number }> = ({ x, y, s, turn, roof, roofThen, rk = 0, m, look, happy = 0.5, rider, id = 'taxi', opacity = 1 }) => {
  const c = usePalette(), body = mixHex(c.structure, c.ink, 0.5), dark = c.bg[2], glass = mixHex(c.structure, dark, 0.72), rear = 'M -148 -172 L -118 -264 H -16 V -172 Z', front = 'M 8 -172 V -264 H 82 L 138 -172 Z', flip = Math.abs(Math.cos(Math.PI * rk));
  return opacity <= 0.01 ? null : (
    <g opacity={opacity} transform={`translate(${x.toFixed(2)} ${y}) scale(${s})`}>
      <defs><clipPath id={`${id}R`}><path d={rear} /></clipPath><clipPath id={`${id}F`}><path d={front} /></clipPath></defs>
      <path d="M -40 -284 v -12 M 10 -284 v -12" stroke={c.ink} strokeWidth={8} />
      <g transform={`translate(-16 -326) scale(1 ${Math.max(0.04, flip).toFixed(3)})`}><rect x={-98} y={-34} width={196} height={66} rx={16} fill={mixHex(dark, c.activeSoft, rk)} stroke={rk > 0.5 ? c.active : c.ink} strokeWidth={6} /><SvgText x={0} y={1} size={46} weight={700} fill={rk > 0.5 ? c.activeHi : c.ink} halo={false}>{rk > 0.5 && roofThen ? roofThen : roof}</SvgText></g>
      <path d="M -236 -60 V -128 Q -236 -160 -204 -164 L -168 -168 L -134 -274 Q -130 -286 -116 -286 H 80 Q 92 -286 100 -276 L 164 -168 L 214 -156 Q 238 -148 238 -124 V -60 Q 238 -44 222 -44 H -220 Q -236 -44 -236 -60 Z" fill={body} stroke={c.ink} strokeWidth={7} {...ROUND} />
      <path d={rear} fill={glass} /><path d={front} fill={glass} />
      <g clipPath={`url(#${id}R)`}>
        <g transform={`rotate(${lerp(10, -3, look).toFixed(2)} -84 -170)`}><Person x={-84} y={lerp(-206, -214, look)} s={0.43} hair={rider.hair} tone={rider.tone} happy={happy} /></g>
        <OpenBook x={-76} y={lerp(-180, -132, look)} w={34} h={42} open={1} />
      </g>
      <g clipPath={`url(#${id}F)`}><Clerk x={62} y={-212} s={0.43} m={m} look={1} /></g>
      <path d={rear} fill="none" stroke={c.ink} strokeWidth={6} {...ROUND} /><path d={front} fill="none" stroke={c.ink} strokeWidth={6} {...ROUND} />
      {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-232 + 15.6 * i} y={-142 + (i % 2) * 15} width={15.6} height={15} fill={dark} opacity={0.85} />)}
      <path d="M -4 -168 V -50 M -52 -96 h 22 M 34 -96 h 22" stroke={c.ink} strokeWidth={5} {...ROUND} opacity={0.75} />
      <path d="M 218 -112 h 16 M -232 -104 h 14" stroke={dark} strokeWidth={12} {...ROUND} />
      <Wheel x={-140} turn={turn} /><Wheel x={144} turn={turn} />
    </g>
  );
};
/** what stands at a stop: (x, y) = the ground at its left end. `lit` 0..1 = it is the place we talk about, `open` = the gate, `bad` = the meter is empty, `t` = seconds (steam) */
export const PlaceArt: React.FC<{ place: Exclude<Place, 'sign'>; x: number; y: number; s: number; lit?: number; open?: number; bad?: number; value?: string; t?: number }> = ({ place, x, y, s, lit = 0, open = 0, bad = 0, value = '$0', t = 0 }) => {
  const c = usePalette(), line = mixHex(c.structure, c.ink, 0.25 + 0.6 * lit), wall = mixHex(c.structure, c.surface, 0.6 - 0.2 * lit), warm = mixHex(c.ink, c.structure, 0.12), dark = c.bg[2], red = mixHex(mixHex(c.fail, c.ink, 0.08), dark, 0.3 * (1 - lit)), st = { stroke: line, strokeWidth: 7, ...ROUND };
  return (
    <g transform={`translate(${x.toFixed(2)} ${y}) scale(${s})`}>
      {place === 'house' && <g {...st} fill={wall}><path d="M 226 -330 v -62 h 40 v 98" /><path d="M 26 -230 H 294 V 0 H 26 Z" /><path d="M -2 -222 L 160 -384 L 322 -222 Z" fill={mixHex(c.structure, dark, 0.35)} /><path d="M 196 0 V -136 Q 196 -150 210 -150 H 250 Q 264 -150 264 -136 V 0 Z" fill={mixHex(dark, warm, 0.75 * lit)} /><circle cx={250} cy={-70} r={5} fill={line} stroke="none" /><rect x={56} y={-176} width={100} height={92} rx={8} fill={mixHex(dark, warm, 0.85 * lit)} /><path d="M 106 -176 v 92 M 56 -130 h 100" strokeWidth={5} /><circle cx={160} cy={-282} r={24} fill={mixHex(dark, warm, 0.85 * lit)} /></g>}
      {place === 'bridge' && <g stroke={red} fill="none" {...ROUND}><path d="M 0 -52 Q 52 -110 86 -322 Q 170 -34 254 -322 Q 288 -110 340 -52" strokeWidth={9} /><path d="M 116 -226 V -30 M 143 -170 V -30 M 170 -150 V -30 M 197 -170 V -30 M 224 -226 V -30 M 52 -150 V -30 M 288 -150 V -30" strokeWidth={5} /><path d="M 86 -340 V 0 M 254 -340 V 0" strokeWidth={26} /><path d="M 0 -22 H 340" strokeWidth={22} /></g>}
      {place === 'meter' && <g {...st}><path d="M 92 -140 V -4 M 48 -4 H 136" strokeWidth={16} /><path d="M 12 -150 V -286 Q 12 -340 92 -340 Q 172 -340 172 -286 V -150 Q 172 -136 158 -136 H 26 Q 12 -136 12 -150 Z" fill={wall} stroke={bad > 0.4 ? c.fail : line} strokeDasharray={bad > 0.4 ? '17 13' : undefined} /><rect x={32} y={-304} width={120} height={78} rx={12} fill={dark} strokeWidth={5} stroke={bad > 0.4 ? c.fail : line} /><g stroke="none"><SvgText x={92} y={-264} size={56} weight={700} fill={c.ink} halo={false}>{value}</SvgText></g><path d="M 74 -182 h 36" strokeWidth={9} /></g>}
      {place === 'gate' && <g {...st}>{/* the arm turns around its post */}<g transform={`translate(218 -136) rotate(${(78 * open).toFixed(2)})`}><rect x={-206} y={-15} width={214} height={30} rx={13} fill={warm} stroke={mixHex(line, c.active, open)} strokeWidth={6} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M ${-186 + i * 48} -12 h 22 l -9 24 h -22 Z`} fill={mixHex(c.structure, dark, 0.35)} stroke="none" />)}</g><path d="M 198 0 V -148 Q 198 -168 218 -168 Q 238 -168 238 -148 V 0 Z" fill={wall} /><circle cx={218} cy={-136} r={8} fill={line} stroke="none" /><path d="M 178 0 H 258" strokeWidth={12} /></g>}
      {place === 'coffee' && <g {...st}><path d="M 214 0 V -196" strokeWidth={11} /><rect x={174} y={-290} width={80} height={96} rx={14} fill={mixHex(c.structure, dark, 0.3)} /><g stroke="none"><SvgText x={214} y={-241} size={62} weight={700} fill={c.ink} halo={false}>P</SvgText></g><path d="M 6 -30 H 162 M 30 -30 V 0 M 138 -30 V 0" strokeWidth={12} /><path d="M 126 -122 h 16 q 26 2 24 30 q -4 24 -34 22" fill="none" /><path d="M 32 -136 H 130 V -66 Q 130 -38 102 -38 H 60 Q 32 -38 32 -66 Z" fill={warm} />{[0, 1, 2].map((i) => { const q = 6 * Math.sin(t * 2.2 + i * 1.3); return <path key={i} d={`M ${54 + 27 * i} -154 q ${(-10 + q).toFixed(1)} -18 0 -34 q ${(10 + q).toFixed(1)} -16 0 -32`} fill="none" strokeWidth={6} opacity={0.35 + 0.65 * lit} />; })}</g>}
      {place === 'noway' && <g {...st}><path d="M 108 -150 V 0 M 74 -2 H 142" strokeWidth={13} /><circle cx={108} cy={-244} r={96} fill={mixHex(red, dark, 0.25)} stroke={c.ink} /><rect x={48} y={-262} width={120} height={36} rx={8} fill={c.ink} stroke="none" /></g>}
      {place === 'fork' && <g {...st}><path d="M 100 -170 V 0 M 66 -2 H 134" strokeWidth={13} /><path d="M 100 -340 L 196 -244 L 100 -148 L 4 -244 Z" fill={wall} strokeWidth={8} /><g stroke="none"><SvgText x={100} y={-242} size={104} weight={700} fill={c.ink} halo={false}>?</SvgText></g></g>}
    </g>
  );
};
/** hills and houses far away, in the colour of the night. It is wider than the frame, for a camera that moves */
export const Skyline: React.FC<{ y: number; opacity?: number; /** a moon and stars in the free sky */ moon?: boolean }> = ({ y, opacity = 1, moon }) => {
  const c = usePalette(), a = mixHex(c.bg[1], c.structure, 0.14), b = mixHex(c.bg[1], c.structure, 0.24), H = [120, 190, 84, 150, 230, 110, 176, 96, 210, 134, 88, 164, 240, 118, 190, 100, 150, 220, 92, 172];
  return <g opacity={opacity}>{moon && <g fill={mixHex(c.structure, c.ink, 0.5)}><path d="M 800 186 a 62 62 0 1 0 54 92 a 50 50 0 0 1 -54 -92 Z" opacity={0.75} />{[[1580, 250], [180, 240], [420, 188], [600, 270], [960, 226], [1090, 270], [1290, 184], [1760, 230], [1420, 330], [300, 350], [980, 350]].map(([a1, b1], i) => <circle key={i} cx={a1} cy={b1} r={i % 3 ? 4 : 6} opacity={0.5} />)}</g>}<path d={`M -900 ${y} V ${y - 150} Q -500 ${y - 330} -80 ${y - 190} T 720 ${y - 220} T 1500 ${y - 200} T 2300 ${y - 220} T 2900 ${y - 170} V ${y} Z`} fill={a} />{H.map((h, i) => <g key={i}><rect x={-860 + i * 184} y={y - h} width={92 + (i % 3) * 26} height={h} fill={b} />{[0, 1, 2, 3].map((j) => (h > 60 + j * 44 && (i * 7 + j * 3) % 4 !== 0 ? <rect key={j} x={-860 + i * 184 + 20 + ((i + j) % 2) * 34} y={y - h + 20 + j * 40} width={16} height={18} rx={3} fill={mixHex(c.structure, c.ink, 0.4)} opacity={0.5} /> : null))}</g>)}</g>;
};
