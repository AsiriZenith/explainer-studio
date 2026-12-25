// BarList (TASK-A04): named bars that grow on their words. `keep` leaves a few lit and shows their sum, counted from the rows and never typed in.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { barLayout, barSizes, barWindows, keptSum, type BarListProps } from './barModel';
import { mixHex } from './color';
import { Abs, Band } from './whiteShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => barWindows(props as unknown as BarListProps);

export const BarList: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as BarListProps, f = useCurrentFrame(), c = usePalette(), l = barLayout(p), BARS = barSizes(p);
  const newest = p.rows.reduce((n, r, i) => (r.at <= f ? i : n), -1), keep = p.keep ? ramp(f, p.keep.at, 18, EASE.out) : 0, sum = p.keep ? ramp(f, p.keep.textAt, 18, EASE.out) : 0;
  const kept = (p.keep?.rows ?? []).map((i) => l.rows[i - 1]), text: React.CSSProperties = { fontFamily: FONT.sans, whiteSpace: 'nowrap', lineHeight: `${BARS.h}px`, height: BARS.h };
  const y0 = kept.length ? Math.min(...kept.map((r) => r.y)) - BARS.h / 2 : 0, y1 = kept.length ? Math.max(...kept.map((r) => r.y)) + BARS.h / 2 : 0;
  return (
    <>
      {p.title && <Abs x={p.large ? BARS.x : BARS.barX} y={l.titleY} opacity={ramp(f, 0, 16, EASE.out)} style={{ ...text, fontSize: BARS.size, fontWeight: 600, color: c.ink2 }}>{p.title}</Abs>}
      {l.rows.map((r, i) => {
        const k = ramp(f, r.at, 16, EASE.out), g = ramp(f, r.at + 2, 24, EASE.out), mine = p.keep?.rows.includes(i + 1), hot = keep > 0 ? (mine ? keep : 0) : i === newest ? 1 : 0, dim = keep > 0 && !mine ? 1 - 0.5 * keep : 1;
        return (
          <React.Fragment key={i}>
            <Abs x={BARS.x} y={r.y - BARS.h / 2} w={BARS.labelW} opacity={k * dim} style={{ ...text, textAlign: 'right', fontSize: BARS.size, fontWeight: 600, color: c.ink }}>{r.label}</Abs>
            <Abs x={BARS.barX} y={r.y - BARS.h / 2} w={Math.max(6, r.w * g)} h={BARS.h} opacity={k * dim} style={{ background: mixHex(c.structure, c.active, hot), borderRadius: 10 }} />
            <Abs x={BARS.barX + Math.max(6, r.w * g) + 20} y={r.y - BARS.h / 2} opacity={k * dim} style={{ ...text, fontFamily: FONT.mono, fontSize: BARS.value, fontWeight: 700, color: hot > 0.5 ? c.activeHi : c.ink }}>{r.value}{p.unit}</Abs>
          </React.Fragment>
        );
      })}
      {p.keep && sum > 0.01 && (
        <>
          <Abs x={BARS.sumX - 60} y={y0} w={26} h={y1 - y0} opacity={sum} style={{ border: `6px solid ${c.active}`, borderLeft: 'none', borderRadius: '0 18px 18px 0' }} />
          <Abs x={BARS.sumX} y={(y0 + y1) / 2 - 78} opacity={sum} style={{ fontFamily: FONT.sans, whiteSpace: 'nowrap' }}>
            <div style={{ fontFamily: FONT.mono, fontSize: BARS.sum, fontWeight: 700, lineHeight: '100px', color: c.activeHi }}>{keptSum(p)}{p.unit}</div>
            <div style={{ fontSize: 38, fontWeight: 600, lineHeight: '50px', color: c.ink }}>{p.keep.text}</div>
          </Abs>
        </>
      )}
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
