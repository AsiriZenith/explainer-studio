// RoadMap (TASK-A04): the course as a road with 10 stops. A stop lights up on its word and stays; `current` shows where the viewer is; `skip` hops over one stop. Reused at the start of later modules.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { ROAD, ROAD_LENGTH, ROAD_PULSE_F, litAt, roadLayout, roadWindows, type RoadMapProps } from './roadModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => roadWindows(props as unknown as RoadMapProps);

export const RoadMap: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as RoadMapProps, f = useCurrentFrame(), c = usePalette(), l = roadLayout(p);
  const enter = ramp(f, 0, 26, EASE.out);
  // the lit part of the road grows from stop to stop
  const lit = p.lit.reduce((d, x) => lerp(d, l.stops[x.stop].d, ramp(f, x.at, 20, EASE.smooth)), 0);
  const newest = p.lit.reduce((n, x) => (x.at <= f ? x.stop : n), -1), pulse = Math.max(0, ...p.pulses.map((a) => bump(f, a, ROAD_PULSE_F)));
  const cur = p.current ? ramp(f, p.current.at, 16, EASE.out) : 0, hop = p.skip ? ramp(f, p.skip.at, 26, EASE.smooth) : 0;
  const line = { fill: 'none', ...ROUND, pathLength: ROAD_LENGTH };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={enter}>
          <path d={l.path} {...line} stroke={c.structure} strokeWidth={ROAD.wide} opacity={0.55} />
          <path d={l.path} {...line} stroke={c.surface} strokeWidth={ROAD.wide - 8} />
          <path d={l.path} {...line} stroke={c.ink3} strokeWidth={5} strokeDasharray="26 24" opacity={0.7} />
          {lit > 1 && <path d={l.path} {...line} stroke={c.active} strokeWidth={10} strokeDasharray={`${lit.toFixed(1)} ${ROAD_LENGTH * 2}`} />}
        </g>
        {p.skip && hop > 0.01 && (() => {
          const a = l.stops[p.skip.stop - 1], b = l.stops[p.skip.stop + 1], r = ROAD.r + 8;
          const len = Math.abs(b.x - a.x) * 1.25;
          return <><path d={`M ${a.x} ${a.y - r} Q ${(a.x + b.x) / 2} ${a.y - 190} ${b.x} ${b.y - r}`} fill="none" stroke={c.activeHi} strokeWidth={8} strokeDasharray={`${(len * hop).toFixed(1)} ${len * 2}`} {...ROUND} />
            <path d={`M ${b.x - 34} ${b.y - r - 34} L ${b.x} ${b.y - r} L ${b.x - 44} ${b.y - r + 4}`} fill="none" stroke={c.activeHi} strokeWidth={8} opacity={Math.max(0, hop * 4 - 3)} {...ROUND} />
            <SvgText x={(a.x + b.x) / 2} y={a.y - 158} size={42} weight={600} fill={c.activeHi} opacity={hop} halo={false}>{p.skip.text}</SvgText></>;
        })()}
        {l.stops.map((s, i) => {
          const k = ramp(f, i * 2, 16, EASE.out), on = ramp(f, litAt(p, i), 16, EASE.out), here = p.current?.stop === i ? cur : 0, hot = i === newest ? 1 : 0, skipped = p.skip?.stop === i ? hop : 0, live = on * (1 - skipped);
          const edge = mixHex(c.structure, c.active, live), r = ROAD.r + 5 * bump(f, litAt(p, i), 24) + 5 * pulse * on;
          return (
            <g key={i} opacity={k}>
              {here > 0 && <circle cx={s.x} cy={s.y} r={ROAD.r + 16} fill="none" stroke={c.ink} strokeWidth={5} opacity={here} />}
              <circle cx={s.x} cy={s.y} r={r} fill={mixHex(c.surface, hot ? c.active : c.activeSoft, live)} stroke={edge} strokeWidth={6} />
              <SvgText x={s.x} y={s.y + 2} size={48} weight={700} mono fill={hot && live > 0.5 ? c.bg[0] : live > 0.5 ? c.ink : c.ink2} halo={false}>{String(i)}</SvgText>
              {s.lines.map((t, li) => <SvgText key={li} x={s.x} y={s.y + ROAD.nameY + 6 + li * ROAD.line} size={ROAD.name} weight={600} fill={mixHex(c.ink2, c.ink, live)} opacity={skipped > 0 ? 1 - 0.3 * skipped : 0.7 + 0.3 * on} halo={false}>{t}</SvgText>)}
              {here > 0 && <SvgText x={s.x} y={s.y - 92} size={ROAD.here} weight={600} fill={c.activeText} opacity={here} halo={false}>{p.current!.text}</SvgText>}
            </g>
          );
        })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
