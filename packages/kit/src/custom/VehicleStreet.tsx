// VehicleStreet: letters lie in a pile, three departments wait on the right. A tower crane carries one letter at a time, slowly; a bicycle does the same work.
// Cards under the street compare them (right, time, cost). Later the crane lifts a steel beam and the letters go by bicycle.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { Check, ROUND, bump, lerp } from './flowShared';
import { STREET, hookAt, pileLeft, ridesOf, streetWindows, type StreetProps } from './vehicleModel';
import { Beam, Bicycle, Crane, Letter, MailSign } from './vehicles';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => streetWindows(props as unknown as StreetProps);

export const VehicleStreet: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as StreetProps, f = useCurrentFrame(), c = usePalette(), S = STREET, g = S.ground, hook = hookAt(p, f), rides = ridesOf(p);
  const up = ramp(f, p.craneAt, 34, EASE.out), away = p.away ? ramp(f, p.away.at, 20, EASE.out) * (1 - ramp(f, p.away.back, 20, EASE.out)) : 0, craneOn = 1 - 0.72 * away, busy = hook.trip >= 0 || hook.beam ? 1 : 0;
  const icon = hook.trip >= 0 ? p.doors[p.trips[hook.trip]?.door ?? 0].icon : 'bill', pile = ramp(f, p.pileAt, 16, EASE.out);
  // a door shows its tick after the last delivery; when the bicycle takes over, the street starts again
  const tick = (d: number) => { const by = f >= (p.away?.at ?? 1e9) || p.stream ? 'bicycle' : 'crane', t = (by === 'bicycle' ? rides : p.trips.filter((x) => x.by === 'crane')).find((x) => x.door === d && f >= x.land); return t ? ramp(f, t.land, 14, EASE.overshoot) * (p.away ? 1 - ramp(f, p.away.back, 14, EASE.out) : 1) : 0; };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M ${960 - 864 * ramp(f, 0, 20, EASE.out)} ${g} H ${960 + 864 * ramp(f, 0, 20, EASE.out)}`} stroke={c.ink3} strokeWidth={6} {...ROUND} />
        {p.doors.map((d, i) => {
          const k = ramp(f, d.at, 18, EASE.out), x = S.doors[i], w = S.door.w, h = S.door.h, t = tick(i);
          return k <= 0.01 ? null : (
            <g key={d.name} opacity={k} transform={`translate(${x} ${g + (1 - k) * 40})`}>
              <rect x={-w / 2} y={-h} width={w} height={h} rx={14} fill={c.surface} stroke={mixHex(c.structure, c.active, t)} strokeWidth={6} />
              <SvgText x={0} y={-h + 42} size={42} weight={700} fill={c.ink} halo={false}>{d.name}</SvgText>
              <path d={`M -58 -4 V -166 H 58 V -4`} fill={c.bg[2]} stroke={c.structure} strokeWidth={5} {...ROUND} />
              <MailSign icon={d.icon} x={0} y={-118} s={1.35} color={mixHex(c.structure, c.ink, 0.5)} />
            </g>
          );
        })}
        {up > 0.01 && <g opacity={craneOn} transform={`translate(${S.mast} ${g})`}><Crane color={mixHex(c.structure, c.active, busy * (1 - away))} height={S.height} reach={S.reach} tail={S.tail} k={1.35} up={up} trolley={hook.x - S.mast} hook={hook.h}
          load={hook.trip >= 0 ? <Letter x={hook.x - S.mast} y={-hook.h + 38} icon={icon} color={c.ink} /> : hook.beam ? <g><path d={`M ${hook.x - S.mast} ${-hook.h} l -110 46 M ${hook.x - S.mast} ${-hook.h} l 110 46`} stroke={c.ink} strokeWidth={5} {...ROUND} /><Beam x={hook.x - S.mast} y={-hook.h + 66} w={420} color={c.ink} /></g> : undefined} /></g>}
        {p.beam && f < p.beam.at + (p.beam.land - p.beam.at) * 0.16 && <Beam x={800} y={g - 24} w={420} color={c.ink} />}
        {p.beam && f >= p.beam.land && <Beam x={S.doors[1]} y={g - S.door.h - 24} w={420} color={c.ink} />}
        {p.doors.map((d, i) => { const t = tick(i); return t <= 0.01 ? null : <g key={d.name} opacity={Math.min(1, t)} transform={`translate(${S.doors[i] + S.door.w / 2 - 2} ${g - S.door.h - 18}) scale(${0.7 + 0.3 * t})`}><circle r={33} fill={c.activeSoft} stroke={c.ok} strokeWidth={5} /><Check x={0} y={1} s={0.95} w={8} /></g>; })}
        {pile > 0.01 && <g>
          <SvgText x={S.pile} y={g - 250} size={42} weight={700} fill={c.ink} opacity={pile * (p.stream && pileLeft(p, f) === 0 ? 1 - ramp(f, p.stream.at + (S.letters - 1) * p.stream.every, 20, EASE.out) : 1)} halo={false}>{p.pile}</SvgText>
          {Array.from({ length: pileLeft(p, f) }, (_, i) => { const k = ramp(f, p.pileAt + i * 7, 14, EASE.out); return k <= 0.01 ? null : <g key={i} opacity={k}><Letter x={S.pile + [6, -8, 4, -4, 0][i]} y={g - 40 - i * 34 - (1 - k) * 70} icon={p.doors[i % 3].icon} color={mixHex(c.structure, c.ink, 0.4)} /></g>; })}
        </g>}
        {rides.map((t, i) => {
          const L = t.land - t.at, last = !p.stream && i === rides.length - 1 && p.away, out = last ? ramp(f, p.away!.back, 14, EASE.swift) : ramp(f, t.land + 3, 12, EASE.swift), k = ramp(f, t.at - 8, 8, EASE.out) * (1 - out);
          if (k <= 0.01) return null;
          const x = lerp(S.pile + 170, S.doors[t.door] - 90, ramp(f, t.at, L, EASE.smooth));
          return <g key={i} opacity={k} transform={`translate(${x} ${g}) scale(${S.bike})`}><Bicycle color={c.active} turn={((x - S.pile) / (64 * S.bike)) * 57.3} load={<Letter x={132} y={-194} s={0.9} icon={p.doors[t.door].icon} color={c.ink} />} /></g>;
        })}
        {p.cards.map((q, i) => {
          const k = ramp(f, q.at, 18, EASE.out), r = ramp(f, q.right, 14, EASE.overshoot), C = S.card, x = 96 + i * (C.w + C.gap), hot = Math.max(bump(f, q.time.at, 60), bump(f, q.cost.at, 60)), tv = q.time.value * ramp(f, q.time.at, 40, EASE.out), cv = q.cost.value * ramp(f, q.cost.at, q.cost.over, EASE.linear);
          return k <= 0.01 ? null : (
            <g key={q.title} opacity={k} transform={`translate(${x} ${C.y + (1 - k) * 24})`}>
              <rect width={C.w} height={C.h} rx={18} fill={c.surface} stroke={mixHex(c.structure, c.active, i ? 1 : hot)} strokeWidth={4} />
              <SvgText x={28} y={38} size={40} weight={700} anchor="start" fill={c.ink} halo={false}>{q.title}</SvgText>
              {r > 0.01 && <g opacity={Math.min(1, r)}><Check x={48} y={88} s={0.9} w={8} /><SvgText x={84} y={90} size={40} weight={700} anchor="start" fill={c.ok} halo={false}>right</SvgText></g>}
              {[{ n: 'time', v: tv, at: q.time.at }, { n: 'cost', v: cv, at: q.cost.at }].map((m, j) => { const o = ramp(f, m.at - 4, 12, EASE.out); return <g key={m.n} opacity={o} transform={`translate(490 ${38 + j * 50})`}><SvgText x={0} y={0} size={38} weight={600} anchor="start" fill={c.ink} halo={false}>{m.n}</SvgText><rect x={96} y={-15} width={236} height={30} rx={8} fill={c.soft} /><rect x={96} y={-15} width={Math.max(5, 236 * m.v)} height={30} rx={Math.min(8, 118 * m.v)} fill={i ? c.active : mixHex(c.structure, c.ink, 0.35)} /></g>; })}
            </g>
          );
        })}
        {p.label && <SvgText x={1824} y={1010} size={32} weight={600} anchor="end" fill={c.ink2} halo={false}>{p.label}</SvgText>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
