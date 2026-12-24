// ThreeRoads: a picture travels from your app into the request on three roads: written out as text, as a link, as a file that is already there. Then two limits: no name for a face, and only about right when it counts.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { ROADS, dotsIn, roadsWindows, type ThreeRoadsProps } from './pictureModel';
import { SharpArt, Ticket } from './pictureThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => roadsWindows(props as unknown as ThreeRoadsProps);
const B64 = '/9j/4AAQSkZJRgABAQAASABIAAD/2wBDAAoHBwgHBgoICAgLCgoLDhgQDg0NDh0V';

export const ThreeRoads: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ThreeRoadsProps, f = useCurrentFrame(), c = usePalette(), A = ROADS.app, Q = ROADS.req, on = ramp(f, p.at, 18, EASE.out), L = p.limits, lim = L ? ramp(f, L.at, 22, EASE.smooth) : 0, x0 = A.x + A.w, x1 = Q.x, lane = (i: number) => ROADS.lane.y + i * ROADS.lane.step;
  const dots = React.useMemo(() => (L ? dotsIn(L.dots.count, 300, 250, 17) : []), [L?.dots.count]);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {lim < 0.99 && <g opacity={on * (1 - lim)} transform={`translate(0 ${(-40 * lim).toFixed(2)})`}>
          {p.roads.map((r, i) => { const k = ramp(f, r.at, 16, EASE.out), y = lane(i) + 56, u = ramp(f, r.at + 6, 64, EASE.smooth), half = r.icon === 'text' ? 250 : r.icon === 'link' ? 205 : 120, x = lerp(x0 + half - 40, x1 - half - 50, u), hot = bump(f, r.at, 70); return (
            <g key={i} opacity={0.28 + 0.72 * k}>
              <path d={`M ${x0} ${y} H ${x1}`} stroke={mixHex(c.structure, c.activeHi, hot)} strokeWidth={8} strokeDasharray="26 20" strokeDashoffset={-f * 1.4 * k} opacity={0.7} />
              {k > 0.01 && <g opacity={k}><SvgText x={x0 + 40} y={y - 72} size={ROADS.name} weight={700} anchor="start" fill={c.ink} halo={false}>{r.name}</SvgText><SvgText x={x1 - 40} y={y - 72} size={ROADS.type} weight={600} anchor="end" mono fill={c.code.string} halo={false}>{`"${r.type}"`}</SvgText>
                {r.icon === 'ticket' ? <Ticket x={x} y={y} text="file_…" s={1} hot={hot} /> : <g transform={`translate(${x.toFixed(2)} ${y})`}><rect x={-half} y={-34} width={2 * half} height={68} rx={16} fill={c.bg[2]} stroke={mixHex(c.structure, c.activeHi, hot)} strokeWidth={6} />{r.icon === 'text' ? <SvgText x={0} y={1} size={34} weight={600} mono fill={c.ink} halo={false}>{`${B64.slice(Math.floor(u * 40), Math.floor(u * 40) + 20)}…`}</SvgText> : <><path d="M -168 6 a 16 16 0 0 1 0 -22 l 10 -10 a 16 16 0 0 1 22 22 M -146 -6 a 16 16 0 0 1 0 22 l -10 10 a 16 16 0 0 1 -22 -22" fill="none" stroke={c.activeHi} strokeWidth={6} {...ROUND} transform="translate(0 0)" /><SvgText x={26} y={1} size={36} weight={600} mono fill={c.ink} halo={false}>https://…</SvgText></>}</g>}
              </g>}
            </g>); })}
          <rect x={A.x} y={ROADS.top} width={A.w} height={ROADS.h} rx={30} fill={c.surface} stroke={c.structure} strokeWidth={6} /><SvgText x={A.x + A.w / 2} y={ROADS.top + 62} size={44} weight={700} fill={c.ink} halo={false}>{p.app}</SvgText><g transform={`translate(${A.x + 35} ${ROADS.top + 256})`}><SharpArt picture={p.picture} s={220} id="roadsArt" /><rect width={220} height={220} fill="none" stroke={c.ink2} strokeWidth={5} /></g>
          <rect x={Q.x} y={ROADS.top} width={Q.w} height={ROADS.h} rx={30} fill={mixHex(c.surface, c.activeSoft, 0.5 * Math.max(0, ...p.roads.map((r) => bump(f, r.at + 60, 34))))} stroke={c.structure} strokeWidth={6} /><SvgText x={Q.x + Q.w / 2} y={ROADS.top + 62} size={44} weight={700} fill={c.ink} halo={false}>{p.request}</SvgText>
          {p.roads.map((r, i) => { const k = ramp(f, r.at + 62, 16, EASE.out), y = lane(i) - 14, s = 140; return k <= 0.01 ? null : <g key={i} opacity={k} transform={`translate(${Q.x + (Q.w - s) / 2} ${y})`}><SharpArt picture={p.picture} s={s} id={`roadsIn${i}`} /><rect width={s} height={s} fill="none" stroke={c.activeHi} strokeWidth={6} /></g>; })}
          {p.formats && p.formats.items.map((t, i) => { const n = p.formats!.items.length, k = ramp(f, p.formats!.at + 14 * i, 14, EASE.overshoot), wd = 250; return k <= 0.01 ? null : <g key={t} opacity={Math.min(1, k)} transform={`translate(${960 + (i - (n - 1) / 2) * (wd + 40)} ${ROADS.fmt.y}) scale(${(0.8 + 0.2 * k).toFixed(4)})`}><rect x={-wd / 2} y={-42} width={wd} height={84} rx={20} fill={c.activeSoft} stroke={c.active} strokeWidth={5} /><SvgText x={0} y={2} size={ROADS.fmt.size} weight={700} fill={c.ink} halo={false}>{t}</SvgText></g>; })}
        </g>}
        {L && lim > 0.01 && [L.face, L.dots].map((q, i) => { const k = ramp(f, L.at + 8 + 12 * i, 18, EASE.out), C = ROADS.card, a = ramp(f, q.at, 14, EASE.out), z = ramp(f, q.answerAt, 16, EASE.out); return k <= 0.01 ? null : (
          <g key={i} opacity={k} transform={`translate(${C.x[i]} ${(C.y + (1 - k) * 30).toFixed(2)})`}><rect width={C.w} height={C.h} rx={30} fill={c.surface} stroke={mixHex(c.structure, c.activeHi, bump(f, q.answerAt, 44))} strokeWidth={6} />
            {i === 0 ? <g transform={`translate(${C.w / 2 - 170} 150)`}><SharpArt picture={{ art: 'face', total: '' }} s={340} id="roadsFace" /><rect width={340} height={340} fill="none" stroke={c.ink2} strokeWidth={6} /></g>
              : <g transform={`translate(${C.w / 2 - 170} 150)`} fill="none" stroke={c.ink} strokeWidth={7} {...ROUND}><path d="M 20 0 H 320 M 40 0 V 36 Q 0 56 0 100 V 300 Q 0 340 40 340 H 300 Q 340 340 340 300 V 100 Q 340 56 300 36 V 0" fill={mixHex(c.structure, c.bg[2], 0.82)} />{dots.map((d, j) => { const g = ramp(f, L.dots.at + (j % 24), 14, EASE.out); return g <= 0 ? null : <circle key={j} cx={20 + d.x} cy={68 + d.y - (1 - g) * 60} r={15} fill={[c.active, c.structure, c.code.keyword][j % 3]} stroke={c.bg[2]} strokeWidth={3} opacity={g} />; })}</g>}
            <SvgText x={C.w / 2} y={84} size={50} weight={700} fill={c.ink} opacity={a} halo={false}>{q.ask}</SvgText><g opacity={z}><rect x={C.w / 2 - 300} y={544} width={600} height={96} rx={24} fill={c.claudeSoft} stroke={c.claude} strokeWidth={5} /><SvgText x={C.w / 2} y={594} size={50} weight={700} fill={c.ink} halo={false}>{q.answer}</SvgText></g>
          </g>); })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
