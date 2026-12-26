// ParcelMap: somebody waits at a door while the calendar turns; then the street shrinks into a map with cities as lights. A tracking page grows beside it, the van takes the wrong road to the north, and the long way back.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Bubble } from './hotelThings';
import { MAP, ROADS, parcelWindows, tripK, tripsOf, truckAt, type ParcelMapProps } from './traceModel';
import { Courier, DarkStreet, ParcelVan, SmallHouse, edgeOf } from './traceThings';
import { interWidth } from '../theme/textWidth';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => parcelWindows(props as unknown as ParcelMapProps);
const path = (r: ReadonlyArray<{ x: number; y: number }>) => r.map((q, i) => `${i ? 'L' : 'M'} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(' ');
/** a city from above: a few lights around its middle */
const City: React.FC<{ x: number; y: number; n: number; f: number; hot?: number; bad?: number; name?: string; dx?: number; dy?: number }> = ({ x, y, n, f, hot = 0, bad = 0, name, dx = 0, dy = 74 }) => { const c = usePalette(), cream = creamOf(c); return <g>{hot > 0.01 && <circle cx={x} cy={y} r={58 + 8 * Math.sin(f / 9)} fill={bad > 0.5 ? c.fail : c.active} opacity={0.24 * hot} />}{Array.from({ length: n }, (_, i) => { const a = i * 2.4, r = 9 * Math.sqrt(i) * 1.5; return <rect key={i} x={x + r * Math.cos(a) - 6} y={y + 0.72 * r * Math.sin(a) - 6} width={12} height={12} rx={3} fill={mixHex(cream, bad > 0.5 ? c.fail : c.activeHi, 0.6 * hot)} opacity={0.55 + 0.35 * Math.abs(Math.sin(i * 1.7 + f / 40))} />; })}{name && <SvgText x={x + dx} y={y + dy} size={42} weight={700} anchor={dx ? 'start' : 'middle'} fill={bad > 0.5 ? c.ink : hot > 0.4 ? c.activeHi : c.ink}>{name}</SvgText>}</g>; };

export const ParcelMap: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ParcelMapProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len), sm = (at: number, len = 26) => ramp(f, at, len, EASE.smooth);
  const cream = creamOf(c), G = 868, z = sm(p.openAt - 6, 34), street = 1 - z, L = MAP.list, trips = tripsOf(p), t = truckAt(p, f), k = trips.map((q) => tripK(q, f)), wrong = on(p.wrongAt), flip = sm(p.today.at, 18), called = on(p.driver.at - 22), van = sm(p.driver.at - 40, 36), rowH = (L.h - L.head - 20) / 5, moving = trips.some((q) => f > q.from && f < q.to), land = mixHex(c.bg[1], c.structure, 0.17), tw = interWidth(p.call.text, 48, 700) + 80, dw = interWidth(p.driver.text, 48, 700) + 80;
  const dash = (n: string, q: number, color: string, o = 1, w = 9, d = '4 20') => q <= 0.005 ? null : <path d={path(ROADS[n as keyof typeof ROADS].slice(0, Math.max(2, Math.ceil(q * 24) + 1)))} stroke={color} strokeWidth={w} strokeDasharray={d} fill="none" opacity={o} {...ROUND} />;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {/* the map */}
        {z > 0.01 && <g opacity={z} transform={`translate(${MAP.home.x} ${MAP.home.y}) scale(${lerp(2.6, 1, z).toFixed(4)}) translate(${-MAP.home.x} ${-MAP.home.y})`}>
          <path d="M 60 420 Q 40 330 160 300 Q 260 280 330 214 Q 420 130 560 150 Q 700 96 850 130 Q 1010 140 1050 250 Q 1140 350 1110 480 Q 1150 640 1070 760 Q 1050 900 900 930 Q 700 960 560 910 Q 380 930 280 830 Q 130 800 110 680 Q 40 560 60 420 Z" fill={land} stroke={mixHex(c.structure, c.bg[2], 0.35)} strokeWidth={7} />
          <path d="M 150 420 Q 300 470 420 400 T 700 420 T 1060 380 M 330 700 Q 470 660 560 720 T 800 660 T 1040 700" stroke={mixHex(land, c.structure, 0.35)} strokeWidth={6} fill="none" opacity={0.7} {...ROUND} />{[[300, 350, 5], [430, 780, 6], [960, 420, 5], [700, 480, 4], [240, 690, 4], [980, 640, 6], [500, 250, 4]].map(([x, y, n]) => <City key={x} x={x} y={y} n={n} f={f} />)}
          <g transform="translate(116 236)" {...ROUND}><path d="M 0 60 V -44 M -20 -20 L 0 -50 L 20 -20" stroke={edgeOf(c)} strokeWidth={9} fill="none" /><SvgText x={0} y={-82} size={46} weight={750} halo={false}>N</SvgText></g>
          {/* the roads */}
          {dash('right', on(p.southAt - 8, 30), edgeOf(c), 0.75)}{dash('first', k[0], c.activeHi, 1, 12, '1 0')}{dash('wrong', k[1], wrong > 0.4 ? c.fail : c.activeHi, 1, 12, wrong > 0.4 ? '26 18' : '1 0')}{dash('back', k[2], c.activeHi, 0.9)}
          <City x={MAP.shop.x} y={MAP.shop.y} n={7} f={f} hot={on(p.stops[0].at) * (1 - 0.7 * on(p.stops[1].at))} /><City x={MAP.center.x} y={MAP.center.y} n={12} f={f} hot={Math.max(on(p.stops[1].at) * (1 - 0.7 * on(p.stops[2].at)), wrong)} name={p.cities.center} dy={76} /><City x={MAP.north.x} y={MAP.north.y} n={14} f={f} hot={on(p.stops[2].at)} bad={wrong} name={p.cities.north} dx={104} dy={-44} />
          <circle cx={MAP.home.x} cy={MAP.home.y - 24} r={66} fill={c.active} opacity={0.14 + 0.26 * hot(p.southAt, 80)} /><SmallHouse x={MAP.home.x} y={MAP.home.y} s={0.16} hot={hot(p.southAt, 80)} /><SvgText x={MAP.home.x} y={MAP.home.y + 44} size={42} weight={750}>{p.cities.home}</SvgText>
          {f >= trips[0].from - 16 && <ParcelVan x={t.x} y={t.y + 16} s={0.4} dir={t.dx >= 0 ? 1 : -1} turn={moving ? f * 12 : 0} bad={t.road === 'wrong' && wrong > 0.4 && f < p.stops[3].at - 12 ? 1 : 0} opacity={on(trips[0].from - 16)} />}<Badge x={(MAP.center.x + MAP.north.x) / 2 - 96} y={420} is="fail" k={wrong} r={44} /><Badge x={MAP.home.x - 76} y={MAP.home.y - 80} is="ok" k={on(trips[2].to)} r={34} />
        </g>}
        {/* the street: somebody waits */}
        {street > 0.01 && <g opacity={Math.min(1, street * 1.4)} transform={`translate(${MAP.home.x} ${MAP.home.y}) scale(${lerp(0.3, 1, street).toFixed(4)}) translate(${-MAP.home.x} ${-MAP.home.y})`}><g opacity={on(p.at, 20)}><DarkStreet f={f} moon={{ x: 1800, y: 230 }} /><SmallHouse x={1530} y={G} s={1.16} on={1} />
          <Walker x={1130} y={G + 34} s={0.96} hair="long" tone="a" side={-1} happy={lerp(0.5, -0.8, on(p.today.at))} arm={0.9 * inOut(f, p.call.at - 6, p.driver.at + 40)} />{inOut(f, p.call.at - 6, p.driver.at + 40) > 0.3 && <rect x={924} y={G + 34 - 0.96 * 330} width={34} height={64} rx={8} fill={c.bg[2]} stroke={c.ink} strokeWidth={6} />}</g>
          {/* the calendar */}
          <g opacity={on(p.due.at - 8)} transform={`translate(270 ${346 + 20 * (1 - on(p.due.at - 8))})`} {...ROUND}><rect x={-160} y={-120} width={320} height={270} rx={22} fill={cream} stroke={mixHex(c.structure, c.activeHi, hot(p.due.at, 40))} strokeWidth={8} /><path d="M -160 -56 V -98 Q -160 -120 -138 -120 H 138 Q 160 -120 160 -98 V -56 Z" fill={mixHex(c.structure, c.bg[2], 0.3)} /><path d="M -84 -140 v 44 M 84 -140 v 44" stroke={c.ink} strokeWidth={13} /><g transform={`translate(0 48) scale(1 ${Math.max(0.04, Math.abs(Math.cos(Math.PI * flip))).toFixed(3)})`}><SvgText x={0} y={2} size={112} weight={800} fill={c.bg[2]} halo={false}>{flip > 0.5 ? p.today.text : p.due.text}</SvgText></g><Badge x={150} y={-110} is="fail" k={on(p.today.at + 16)} r={42} /></g>
          <ParcelVan x={lerp(-300, 290, van)} y={G + 34} s={1.24} turn={van < 1 ? 700 * van : 700} opacity={called} /><Courier x={690} y={G + 34} s={0.96} side={1} opacity={on(p.driver.at - 10)} happy={0.4} />
          <Bubble x={1000} y={300} w={tw} h={102} k={inOut(f, p.call.at, p.driver.at - 8)} lines={[p.call.text]} size={48} line={58} by="guest" tone="a" tail={{ x: 1110, y: 420 }} /><Bubble x={760} y={320} w={dw} h={102} k={inOut(f, p.driver.at, p.openAt)} lines={[p.driver.text]} size={48} line={58} by="guest" tone="b" tail={{ x: 700, y: 410 }} /></g>}
        {/* the tracking page */}
        {(() => { const o = on(p.openAt + 6); return o <= 0.01 ? null : <g opacity={o} transform={`translate(${(60 * (1 - o)).toFixed(1)} 0)`} {...ROUND}><rect x={L.x} y={L.y} width={L.w} height={L.h} rx={28} fill={c.surface} stroke={c.structure} strokeWidth={7} /><SvgText x={L.x + 40} y={L.y + 56} size={52} weight={750} anchor="start" halo={false}>{p.title}</SvgText><path d={`M ${L.x + 4} ${L.y + L.head} h ${L.w - 8}`} stroke={c.structure} strokeWidth={5} />
          {p.stops.map((s, i) => { const y = L.y + L.head + 10 + rowH * i, q = on(s.at), bad = i === 2 ? wrong : 0, ok = i === 2 ? 0 : on(s.at + 10); return <g key={i}>{i > 0 && <path d={`M ${L.x + 52} ${y - rowH / 2 + 26} V ${y + rowH / 2 - 26}`} stroke={mixHex(c.structure, c.activeHi, q)} strokeWidth={6} opacity={0.35 + 0.65 * q} />}<rect x={L.x + 92} y={y + 7} width={L.w - 112} height={rowH - 14} rx={16} fill={bad > 0.4 ? mixHex(c.bg[2], c.fail, 0.26) : mixHex(c.surface, c.activeSoft, 0.9 * hot(s.at, 70))} stroke={bad > 0.4 ? c.fail : 'none'} strokeWidth={6} strokeDasharray="22 15" opacity={q} />
            <circle cx={L.x + 52} cy={y + rowH / 2} r={bad > 0.4 || ok > 0.4 ? 0 : 15} fill={q > 0.5 ? c.activeHi : c.bg[2]} stroke={c.structure} strokeWidth={5} /><Badge x={L.x + 52} y={y + rowH / 2} is={i === 2 ? 'fail' : 'ok'} k={i === 2 ? bad : ok} r={27} /><g opacity={q}><SvgText x={L.x + 112} y={y + rowH / 2 + 2} size={L.size} weight={750} anchor="start" fill={c.activeHi} halo={false}>{s.day}</SvgText><SvgText x={L.x + 232} y={y + rowH / 2 + 2} size={L.size} weight={700} anchor="start" halo={false}>{s.text}</SvgText></g></g>; })}</g>; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
