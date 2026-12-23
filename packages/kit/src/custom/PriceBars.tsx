// PriceBars: what a million tokens costs, one bar per model at true scale. Then output, the factor between the first and the last (the small bar fits so many times into
// the large one), and what one question and very many questions cost. Every amount is calculated.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, bump } from './flowShared';
import { PRICE, barOf, dayCents, factorOf, priceWindows, usd, type PriceProps } from './vehicleModel';
import { Vehicle } from './vehicles';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => priceWindows(props as unknown as PriceProps);

export const PriceBars: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as PriceProps, f = useCurrentFrame(), c = usePalette(), P = PRICE, B = P.bar, D = p.day, n = Math.round(factorOf(p)), last = p.rows.length - 1;
  const shown = ramp(f, p.factor.at, 14, EASE.out), fk = shown * (1 - ramp(f, D.until, 12, EASE.swift)), count = Math.min(n, Math.ceil(n * ramp(f, p.factor.at, p.factor.over, EASE.linear))), day = ramp(f, D.oneAt, 14, EASE.out) * (1 - ramp(f, D.until, 14, EASE.out)), many = ramp(f, D.manyAt, 14, EASE.out), run = ramp(f, D.manyAt + 6, 44, EASE.out), out = ramp(f, p.outputAt, 16, EASE.out);
  const date = Math.max(0, ...p.date.pulses.map((a) => bump(f, a, 50))), yOf = (i: number) => P.y + i * P.step;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: ramp(f, 0, 14, EASE.out) }}>
        <SvgText x={B.x} y={P.head} size={40} weight={600} anchor="start" fill={c.ink2} halo={false}>{p.unit}</SvgText>
        <g opacity={1 - day}><SvgText x={P.input} y={P.head} size={44} weight={700} anchor="end" fill={c.ink} halo={false}>input</SvgText>{out > 0.01 && <SvgText x={P.output} y={P.head} size={44} weight={700} anchor="end" fill={c.ink} opacity={out} halo={false}>output</SvgText>}</g>
        {day > 0.01 && [{ t: '1 question', o: 1 - many }, { t: `${D.questions.toLocaleString('en-US')} questions a day`, o: many }].map((x) => x.o > 0.01 && <SvgText key={x.t} x={P.output} y={P.head} size={44} weight={700} anchor="end" fill={c.activeHi} opacity={day * x.o} halo={false}>{x.t}</SvgText>)}
        {p.rows.map((r, i) => {
          const y = yOf(i), k = ramp(f, r.at, 16, EASE.out), g = ramp(f, r.at, 28, EASE.out), next = p.rows[i + 1], hot = f >= r.at && f < (next?.at ?? p.outputAt) ? 1 : 0, w = Math.max(6, barOf(p, r.input) * g), ends = i === 0 || i === last, dim = !ends ? 1 - 0.5 * fk * (1 - day) : 1, o5 = ramp(f, p.outputAt + 10 + i * 6, 26, EASE.out);
          return (
            <g key={r.name} opacity={(0.28 + 0.72 * k) * dim}>
              <g transform={`translate(${r.kind === 'crane' ? 206 : 196} ${y + 40}) scale(${{ bicycle: 0.56, van: 0.46, truck: 0.44, crane: 0.25 }[r.kind]})`}><Vehicle kind={r.kind} color={mixHex(c.structure, c.active, hot)} loadColor={c.ink2} load={0} /></g>
              <SvgText x={P.name} y={y} size={46} weight={700} anchor="start" fill={k > 0.5 ? c.claudeText : c.ink2} halo={false}>{r.name}</SvgText>
              {k > 0.01 && <>
                <rect x={B.x} y={y - B.h / 2} width={w} height={B.h} rx={Math.min(10, w / 2)} fill={mixHex(c.structure, c.active, Math.max(hot, ends ? fk : 0))} />
                {i === last && fk > 0.01 && Array.from({ length: Math.max(0, count - 1) }, (_, j) => <path key={j} d={`M ${B.x + (j + 1) * (B.w / n)} ${y - B.h / 2 + 2} v ${B.h - 4}`} stroke={c.bg[2]} strokeWidth={2.5} opacity={fk} />)}
                <g opacity={1 - day}>{r.from && <SvgText x={P.input - 172} y={y + 2} size={38} weight={600} anchor="end" fill={c.ink2} halo={false}>from</SvgText>}<SvgText x={P.input} y={y} size={56} weight={700} anchor="end" fill={mixHex(c.ink, c.activeHi, hot)} halo={false}>{usd(r.input)}</SvgText>
                  {out > 0.01 && r.from && <SvgText x={P.output - 184} y={y + 2} size={38} weight={600} anchor="end" fill={c.ink2} opacity={out} halo={false}>from</SvgText>}
                  {out > 0.01 && <SvgText x={P.output} y={y} size={56} weight={700} anchor="end" fill={mixHex(c.ink, c.activeHi, bump(f, p.outputAt + 10, 70))} opacity={out} halo={false}>{usd(r.input >= 100 ? Math.round((r.input + (r.output - r.input) * o5) / 100) * 100 : r.input + (r.output - r.input) * o5)}</SvgText>}</g>
                {day > 0.01 && <g opacity={day}><SvgText x={P.output} y={y} size={56} weight={700} anchor="end" fill={c.ink} opacity={1 - many} halo={false}>under 1 cent</SvgText><SvgText x={P.output} y={y} size={72} weight={700} anchor="end" fill={mixHex(c.ink, c.activeHi, ends ? 1 : 0)} opacity={many} halo={false}>{usd(Math.round((dayCents(p, r, D.questions) * run) / 100) * 100)}</SvgText></g>}
              </>}
            </g>
          );
        })}
        {fk > 0.01 && (() => { const x = 1112, y0 = yOf(0), y1 = yOf(last) - B.h / 2 - 12; return <g opacity={fk}><path d={`M ${B.x + 34} ${y0} H ${x} V ${y0 + 118} M ${x} ${y1 - 86} V ${y1}`} fill="none" stroke={c.activeHi} strokeWidth={5} {...ROUND} opacity={0.8} /><path d={`M ${x - 14} ${y1 - 16} L ${x} ${y1} L ${x + 14} ${y1 - 16}`} fill="none" stroke={c.activeHi} strokeWidth={5} {...ROUND} /><SvgText x={x} y={(y0 + y1) / 2 + 18} size={104} weight={700} fill={c.activeHi} halo={false}>{`× ${count}`}</SvgText></g>; })()}
        {day > 0.01 && <SvgText x={1824} y={P.y + last * P.step + 86} size={36} weight={600} anchor="end" fill={c.ink2} opacity={day} halo={false}>{D.label}</SvgText>}
        <SvgText x={96} y={P.head} size={42} weight={700} anchor="start" fill={mixHex(c.ink, c.activeHi, date)} opacity={ramp(f, p.date.at, 14, EASE.out)} halo={false}>{p.date.text}</SvgText>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
