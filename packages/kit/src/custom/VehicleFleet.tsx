// VehicleFleet: bicycle, van, truck and crane side by side. First the load, then the vehicle that fits it; later each one gets the name of a model and one short line.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, bump } from './flowShared';
import { FLEET, fleetWindows, fleetX, gistLines, type FleetProps } from './vehicleModel';
import { Vehicle } from './vehicles';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => fleetWindows(props as unknown as FleetProps);

export const VehicleFleet: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as FleetProps, f = useCurrentFrame(), c = usePalette(), F = FLEET, glow = Math.max(0, ...p.pulses.map((a) => bump(f, a, 44)));
  const start = (i: number) => p.items[i].modelAt ?? 1e9, naming = p.items.filter((_, i) => f >= start(i)).length - 1, last = p.items.at(-1)!;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M ${960 - 864 * ramp(f, 0, 20, EASE.out)} ${F.ground} H ${960 + 864 * ramp(f, 0, 20, EASE.out)}`} stroke={c.ink3} strokeWidth={6} {...ROUND} />
        {p.items.map((x, i) => {
          const load = ramp(f, x.loadAt, 20, EASE.out), on = ramp(f, x.at, x.kind === 'crane' ? 30 : 24, EASE.out), next = p.items[i + 1], first = f < start(0) && on > 0.5 && !(next && f >= next.loadAt) && f < last.at + 50 ? 1 : 0;
          const act = x.modelAt !== undefined ? bump(f, x.modelAt, 70) : 0, act2 = x.gistAt !== undefined ? bump(f, x.gistAt, 50) : 0, hot = Math.max(first, naming === i ? 1 : 0, glow), m = x.modelAt !== undefined ? ramp(f, x.modelAt, 18, EASE.out) : 0, dim = naming >= 0 && naming !== i ? (naming > i ? 0.7 : 0.5) + 0.5 * glow : 1;
          const X = fleetX(i), s = F.s[x.kind], ride = x.kind === 'crane' ? 0 : 16 * Math.max(act, act2), P = F.plate, lines = x.gist ? gistLines(x.gist) : [], gk = x.gistAt !== undefined ? ramp(f, x.gistAt, 16, EASE.out) : 0, color = mixHex(c.structure, c.active, hot);
          return (
            <g key={x.kind} opacity={Math.min(1, dim)}>
              <g transform={`translate(${X + ride} ${F.ground - 3}) scale(${s})`}><Vehicle kind={x.kind} color={color} loadColor={mixHex(c.ink2, c.ink, hot)} on={on} load={load} lift={x.kind === 'crane' ? Math.max(ramp(f, x.at + 26, 34, EASE.smooth) * 0.5, 0.5 * Math.max(act, act2) + 0.5 * on) : 1} turn={ride * 5 + (1 - on) * -80} /></g>
              {load > 0.01 && m < 0.99 && <g opacity={1 - m}><SvgText x={X} y={P.y + 34} size={44} weight={600} fill={c.ink2} opacity={load} halo={false}>{x.load}</SvgText><SvgText x={X} y={P.y + 96} size={54} weight={700} fill={mixHex(c.ink, c.activeHi, first)} opacity={on} halo={false}>{x.name}</SvgText></g>}
              {m > 0.01 && x.model && <g opacity={m} transform={`translate(${X} ${P.y + P.h / 2}) scale(${0.9 + 0.1 * m})`}><rect x={-P.w / 2} y={-P.h / 2} width={P.w} height={P.h} rx={20} fill={p.claude ? c.claudeSoft : c.surface} stroke={p.claude ? c.claude : c.structure} strokeWidth={5} /><SvgText x={0} y={2} size={50} weight={700} fill={p.claude ? c.claudeText : c.ink} halo={false}>{x.model}</SvgText></g>}
              {gk > 0.01 && lines.map((t, j) => <SvgText key={j} x={X} y={F.gist.y + j * F.gist.line + (1 - gk) * 14} size={F.gist.size} weight={600} fill={c.ink} opacity={gk} halo={false}>{t}</SvgText>)}
            </g>
          );
        })}
        {p.date && f >= p.date.at && <SvgText x={1824} y={960} size={40} weight={600} anchor="end" fill={mixHex(c.ink2, c.activeHi, bump(f, p.date.at, 60))} opacity={ramp(f, p.date.at, 16, EASE.out)} halo={false}>{p.date.text}</SvgText>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
