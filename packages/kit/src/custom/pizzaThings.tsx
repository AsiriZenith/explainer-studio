// PizzaShare (TASK-040): the drawings. The pizza (crust, cheese, tinted slices, users' data), the three friends who become servers, the particle burst.
// Original drawings; A teal, B blue, C gold as on the EP02 clock; coral only for the overloaded server.
import React from 'react';
import { alpha } from '../fixtures/Look';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { COLORS } from '../theme/tokens';
import { FINE, SERVERS, THIN } from '../pizza/model';
import { CLOCK_COLORS } from './clockModel';
import { mixHex } from './color';
import { atOf, type Paint, type PizzaShareProps } from './pizzaModel';

export const TINT = [CLOCK_COLORS.teal, CLOCK_COLORS.blue, CLOCK_COLORS.gold] as const;
export const CALM = '#2ee6a8';
const CHEESE = '#f1dfb0', CRUST = '#c98a45', CRUST_DARK = '#8a5527', SAUCE = '#a9712f', DARK = '#03100f';
const TAU = Math.PI * 2;
export const angle = (u: number) => u * TAU - Math.PI / 2;
export const rnd = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7 + 74.7) * 43758.5453; return v - Math.floor(v); };

/** a ring piece from turn a to turn b (0 … 1, clockwise from 12), radius r0 … r1 */
const piece = (a: number, b: number, r0: number, r1: number) => {
  const p = (u: number, r: number) => `${(Math.cos(angle(u)) * r).toFixed(2)} ${(Math.sin(angle(u)) * r).toFixed(2)}`, big = b - a > 0.5 ? 1 : 0;
  if (b - a >= 0.999) return `M${p(0, r1)} A${r1} ${r1} 0 1 1 ${p(0.5, r1)} A${r1} ${r1} 0 1 1 ${p(0, r1)} Z` + (r0 > 0.5 ? ` M${p(0, r0)} A${r0} ${r0} 0 1 0 ${p(0.5, r0)} A${r0} ${r0} 0 1 0 ${p(0, r0)} Z` : '');
  return r0 > 0.5 ? `M${p(a, r1)} A${r1} ${r1} 0 ${big} 1 ${p(b, r1)} L${p(b, r0)} A${r0} ${r0} 0 ${big} 0 ${p(a, r0)} Z` : `M0 0 L${p(a, r1)} A${r1} ${r1} 0 ${big} 1 ${p(b, r1)} Z`;
};

/** where the pizza is in its story at frame f, drawn around (0, 0). `R` radius, `r0` inner radius (0 = a whole pizza, > 0 = the clock's rim), `food` 1 → 0 as it becomes the clock */
export const Pizza: React.FC<{ p: PizzaShareProps; paints: Paint[][]; f: number; R: number; r0: number; food: number; side: number }> = ({ p, paints, f, R, r0, food, side }) => {
  const cutAt = atOf(p, 'cut'), recutAt = atOf(p, 'recut'), dataAt = atOf(p, 'data'), thin = f >= recutAt, n = thin ? FINE : FINE / THIN;
  const spring = (at: number, d = 16) => ramp(f, at, d, EASE.overshoot);
  const place = (i: number) => {
    const j = thin ? i : i * THIN, big = Math.floor(j / THIN), mid = angle((big + 0.5) / 12), own = angle((i + 0.5) / n);
    const g1 = 15 * spring(cutAt + big * 1.6) * food, g2 = thin ? 9 * spring(recutAt + i * 0.55, 14) * food : 0;
    return { j, g1, dx: Math.cos(mid) * g1 + Math.cos(own) * g2, dy: Math.sin(mid) * g1 + Math.sin(own) * g2 };
  };
  return (
    <g>
      {/* the side of the pizza first, under every top */}
      {side > 0.5 && Array.from({ length: n }, (_, i) => { const q = place(i); return <path key={i} d={piece(i / n, (i + 1) / n, r0, R)} transform={`translate(${q.dx.toFixed(2)} ${(q.dy + side).toFixed(2)})`} fill={CRUST_DARK} opacity={food} />; })}
      {Array.from({ length: n }, (_, i) => {
        const { j, g1, dx, dy } = place(i), a = i / n, b = (i + 1) / n;
        // the tint sweeps over the slice: the last finished colour below, the next one growing from the slice's first edge
        const done = [...paints[j]].reverse().find((q) => q.at + q.dur <= f), next = paints[j].find((q) => q.at <= f && f < q.at + q.dur);
        const k = next ? ramp(f, next.at, next.dur, EASE.smooth) : 0, fill = (o: number | null | undefined) => (o === null || o === undefined ? CHEESE : mixHex(TINT[o], CHEESE, 0.06));
        const rIn = R - Math.min(R - r0, 30), shape = piece(a, b, r0, R);
        const layer = (o: number | null | undefined, to: number) => (
          <>
            <path d={piece(a, to, r0, R)} fill={fill(o)} fillRule="evenodd" />
            {food > 0.01 && <path d={piece(a, to, rIn, R)} fill={o === null || o === undefined ? CRUST : mixHex(CRUST, TINT[o], 0.45)} opacity={food} />}
          </>
        );
        return (
          <g key={`${n}-${i}`} transform={`translate(${dx.toFixed(2)} ${dy.toFixed(2)})`}>
            {layer(done?.owner, b)}
            {next && k > 0.001 && layer(next.owner, a + (b - a) * k)}
            <path d={shape} fill="none" stroke={food > 0.5 ? alpha(SAUCE, g1 > 1 || thin ? 0.85 : 0) : alpha(DARK, 0.55)} strokeWidth={thin ? 1.2 : 2.5} fillRule="evenodd" />
            {/* toppings, then the users' data: two little people per thin slice */}
            {food > 0.01 && Array.from({ length: THIN }, (_, c) => (thin && c ? null : c)).filter((c): c is number => c !== null).map((c) => {
              const t = thin ? j : j + c, u = (t + 0.5) / FINE, at = (r: number, du = 0) => ({ x: Math.cos(angle(u + du)) * r, y: Math.sin(angle(u + du)) * r });
              const data = ramp(f, dataAt, 1, EASE.linear), pep = at(R * (0.5 + 0.2 * rnd(t, 1)));
              return (
                <g key={c} opacity={food}>
                  {t % 3 === 1 && <circle cx={pep.x} cy={pep.y} r={thin ? 15 : 22} fill="#b9452f" opacity={0.9 * (1 - data * ramp(f, dataAt, 16, EASE.out))} />}
                  {data > 0 && [0.46, 0.72].map((rr, m) => {
                    const pop = spring(dataAt + 4 + ((t * 7 + m * 11) % 36), 12), q = at(R * (rr + 0.06 * rnd(t, m + 2)), (rnd(t, m + 4) - 0.5) / 90), y = q.y + 2.5 * Math.sin(f / 9 + t + m * 2);
                    return pop > 0.01 ? <g key={m} transform={`translate(${q.x.toFixed(1)} ${y.toFixed(1)}) scale(${(1.05 * pop).toFixed(3)})`}><circle cy={-7} r={7} fill={DARK} opacity={0.78} /><path d="M-11 11 Q-11 1 0 1 Q11 1 11 11 Z" fill={DARK} opacity={0.78} /></g> : null;
                  })}
                </g>
              );
            })}
          </g>
        );
      })}
      {/* a soft light that moves over the cheese */}
      {food > 0.01 && <ellipse cx={-R * 0.3 + 26 * Math.sin(f / 31)} cy={-R * 0.38 + 14 * Math.cos(f / 37)} rx={R * 0.42} ry={R * 0.26} fill="url(#pizzaShine)" opacity={food} />}
    </g>
  );
};

/** friend (k = 0) or server box (k = 1), `flip` squeezes it while it changes. Drawn around (0, 0), about 190 px */
export const Member: React.FC<{ i: number; box: boolean; mood: 'happy' | 'sad' | 'calm'; hot: number; calm: number; load: number; f: number }> = ({ i, box, mood, hot, calm, load, f }) => {
  const id = TINT[i], body = mixHex(mixHex(id, CALM, calm), COLORS.coral, hot), blink = (((f + i * 37) % 80) + 80) % 80 < 4;
  return (
    <g>
      {(calm > 0.01 || hot > 0.01) && <circle r={128 + 8 * Math.sin(f / 8 + i)} fill="none" stroke={hot > 0.01 ? COLORS.coral : CALM} strokeWidth={8} opacity={0.75 * Math.max(hot, calm)} />}
      <circle r={150} fill={`url(#pizzaGlow${hot > 0.5 ? 'Hot' : i})`} opacity={0.55 + 0.25 * Math.sin(f / 13 + i * 2)} />
      {!box ? (
        <g>
          <path d="M-86 92 Q-86 22 0 22 Q86 22 86 92 Z" fill={id} />
          <circle cy={-30} r={60} fill="#f4d3b0" />
          <path d={['M-62 -40 Q-52 -102 4 -94 Q66 -92 62 -34 Q30 -72 -62 -40 Z', 'M-62 -26 Q-68 -98 0 -96 Q68 -98 62 -26 L48 -58 Q0 -76 -48 -58 Z', 'M-58 -52 Q-40 -108 26 -92 Q70 -76 60 -36 Q16 -44 -58 -52 Z'][i]} fill={['#3b2317', '#141a24', '#7a3b1c'][i]} />
          {[-22, 22].map((x) => <ellipse key={x} cx={x} cy={-30} rx={7} ry={blink ? 1.5 : 9} fill={DARK} />)}
          <path d={mood === 'sad' ? 'M-22 8 Q0 -10 22 8' : mood === 'happy' ? 'M-28 -6 Q0 34 28 -6 Z' : 'M-22 -2 Q0 18 22 -2'} fill={mood === 'happy' ? '#7a2b22' : 'none'} stroke={DARK} strokeWidth={6} strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <rect x={-88} y={-96} width={176} height={188} rx={22} fill={COLORS.surface2} stroke={body} strokeWidth={9} />
          {[-66, -22, 22].map((y, k) => (
            <g key={y}>
              <rect x={-64} y={y} width={128} height={30} rx={8} fill={alpha(body, k >= 3 - Math.ceil(load * 3) ? 0.85 : 0.2)} />
              <circle cx={46} cy={y + 15} r={6} fill={COLORS.ink} opacity={0.35 + 0.65 * Math.max(0, Math.sin(f / (hot > 0.5 ? 2 : 7) + k * 2 + i))} />
            </g>
          ))}
          <rect x={-64} y={66} width={128} height={8} rx={4} fill={alpha(body, 0.6)} />
        </g>
      )}
      <g transform="translate(70 66)">
        <rect x={-34} y={-34} width={68} height={68} rx={16} fill={id} stroke={COLORS.bg[2]} strokeWidth={5} />
        <text y={2} fontSize={46} fontWeight={800} fill={DARK} textAnchor="middle" dominantBaseline="central" fontFamily={FONT.sans}>{SERVERS[i]}</text>
      </g>
    </g>
  );
};

export const Defs: React.FC = () => (
  <defs>
    {[...TINT, COLORS.coral].map((c, i) => <radialGradient key={i} id={`pizzaGlow${i < 3 ? i : 'Hot'}`}><stop offset="0.35" stopColor={c} stopOpacity={0.45} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient>)}
    <radialGradient id="pizzaShadow"><stop offset="0.6" stopColor="#000" stopOpacity={0.55} /><stop offset="1" stopColor="#000" stopOpacity={0} /></radialGradient>
    <radialGradient id="pizzaShine"><stop offset="0" stopColor="#fff" stopOpacity={0.3} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></radialGradient>
  </defs>
);

/** a small burst of coral sparks, `u` = frames since it began */
export const Burst: React.FC<{ u: number }> = ({ u }) => (u < 0 || u > 30 ? null : (
  <g>{Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * TAU + rnd(i, 7), d = 70 + (90 + 90 * rnd(i, 8)) * EASE.out(Math.min(1, u / 30));
    return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d + 0.09 * u * u} r={(5 + 7 * rnd(i, 9)) * (1 - u / 30)} fill={COLORS.coral} />;
  })}</g>
));
