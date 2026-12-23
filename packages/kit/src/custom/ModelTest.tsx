// ModelTest: 100 real examples as small sheets, two models, the same examples for both. How many are right is counted from the sheets; time and cost are bars.
// With row names it shows a change of model: better in general, but one kind of task got worse.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { mixHex } from './color';
import { Check, ROUND, bump, lerp } from './flowShared';
import { TEST, gridOf, isWrong, rightOf, testWindows, type TestProps } from './vehicleModel';
import { Vehicle } from './vehicles';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => testWindows(props as unknown as TestProps);

export const ModelTest: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as TestProps, f = useCurrentFrame(), c = usePalette(), T = TEST, P = T.panel, g = gridOf(p), N = T.cols * T.rows, few = p.few, col = p.collect, glow = Math.max(0, ...p.pulses.map((a) => bump(f, a, 44)));
  const gridH = g.line * T.rows, countY = g.y + gridH + 58, side0 = p.sides[0].at;
  const sheet = (x: number, y: number, s: number, o: { k?: number; ans?: number; done?: boolean; wrong?: boolean; grey?: number }, key: React.Key) => { const w = s * 0.86, u = s / 38; return (
    <g key={key} opacity={o.k ?? 1}><rect x={x} y={y} width={w} height={w} rx={w * 0.18} fill={o.wrong ? c.surface : o.done ? mixHex(c.activeSoft, c.active, 0.35) : c.soft} stroke={o.wrong ? c.fail : mixHex(o.done ? c.active : c.structure, c.activeHi, glow)} strokeWidth={Math.max(2, 2.6 * u)} strokeDasharray={o.wrong ? `${5 * u} ${4 * u}` : undefined} />
      {!o.done && <path d={`M ${x + w * 0.22} ${y + w * 0.34} h ${w * 0.56} M ${x + w * 0.22} ${y + w * 0.62} h ${w * 0.3}`} stroke={c.ink2} strokeWidth={Math.max(2, 2.6 * u)} {...ROUND} />}
      {!o.done && (o.ans ?? 0) > 0.01 && <circle cx={x + w * 0.74} cy={y + w * 0.66} r={w * 0.13 * o.ans!} fill={c.ok} />}
      {o.wrong && <path d={`M ${x + w * 0.3} ${y + w * 0.3} l ${w * 0.4} ${w * 0.4} m 0 ${-w * 0.4} l ${-w * 0.4} ${w * 0.4}`} stroke={c.fail} strokeWidth={3.4 * u} {...ROUND} />}</g>); };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {few && f < few.noAt + 60 && (() => { const out = col ? 1 - ramp(f, col.at - 12, 12, EASE.swift) : 1, no = ramp(f, few.noAt, 18, EASE.out), h = ramp(f, few.happyAt, 16, EASE.overshoot); return out <= 0.01 ? null : <g opacity={out}>
          {[0, 1, 2].map((i) => { const k = ramp(f, few.at + i * 9, 16, EASE.out); return <g key={i} opacity={k * (1 - 0.45 * no)} transform={`translate(${430 + i * 270} ${380 + (1 - k) * 40})`}><rect width={220} height={260} rx={22} fill={c.surface} stroke={c.structure} strokeWidth={6} /><path d="M 40 60 h 140 M 40 104 h 96" stroke={c.ink2} strokeWidth={9} {...ROUND} />{f >= few.tickAt + i * 10 && <g opacity={ramp(f, few.tickAt + i * 10, 12, EASE.out)}><Check x={106} y={186} s={1.7} w={12} color={mixHex(c.ok, c.ink2, no)} /></g>}</g>; })}
          <g opacity={ramp(f, few.at + 20, 16, EASE.out) * (1 - 0.45 * no)} transform={`translate(1370 510) scale(${0.92 + 0.08 * h})`} stroke={c.ink} strokeWidth={9} fill="none" {...ROUND}><circle r={92} fill={c.surface} /><path d={`M -32 -26 v 6 M 32 -26 v 6 M -46 ${28 - 10 * h} Q 0 ${28 + 44 * h} 46 ${28 - 10 * h}`} /></g>
          <path d={`M 380 700 L ${380 + 1120 * no} ${700 - 380 * no}`} stroke={c.ink} strokeWidth={14} opacity={no > 0.01 ? 1 : 0} {...ROUND} />
          <SvgText x={946} y={790} size={60} weight={700} fill={c.ink} opacity={ramp(f, few.at + 10, 16, EASE.out) * (1 - no)} halo={false}>{few.ask}</SvgText><SvgText x={946} y={790} size={60} weight={700} fill={c.ink} opacity={no} halo={false}>{few.mark}</SvgText>
        </g>; })()}
        {col && f >= col.at && f < side0 + 30 && (() => { const m = 1 - ramp(f, side0, 14, EASE.swift), a = ramp(f, col.answersAt, 16, EASE.out); return m <= 0.01 ? null : <g opacity={m}>
          <SvgText x={960} y={250} size={60} weight={700} fill={c.ink} opacity={ramp(f, col.at, 16, EASE.out)} halo={false}>{col.text}</SvgText>
          {Array.from({ length: N }, (_, i) => { const x = i % T.cols, y = Math.floor(i / T.cols), k = ramp(f, col.at + i * 0.42, 12, EASE.out); return sheet(T.big.x + x * T.big.cell + 4, T.big.y + y * T.big.cell - (1 - k) * 60, T.big.cell, { k, ans: ramp(f, col.answersAt + x * 1.2, 12, EASE.out) }, i); })}
          <g opacity={a}><circle cx={980 - interWidth(col.answers, 50, 700) / 2 - 34} cy={724} r={13} fill={c.ok} /><SvgText x={980} y={726} size={50} weight={700} fill={c.ok} halo={false}>{col.answers}</SvgText></g>
        </g>; })()}
        {p.sides.map((s, i) => {
          const k = ramp(f, s.at, 20, EASE.out); if (k <= 0.01) return null;
          const gone = s.gone ? ramp(f, s.gone.at, 16, EASE.out) : 0, W = p.winner, win = W ? ramp(f, W.at, 18, EASE.out) : 0, mine = W?.side === i ? win : 0, lose = W && W.side !== i ? win : 0, done = Math.min(N, Math.max(0, Math.floor(((f - s.runAt) / s.over) * N))), ck = f >= p.countAt || p.rows.length ? ramp(f, p.rows.length ? s.runAt : p.countAt, 16, EASE.out) : 0;
          const seen = Array.from({ length: N }, (_, j) => j).filter((j) => j < done && !isWrong(s, Math.floor(j / T.cols), j % T.cols)).length, shown = p.rows.length ? seen : Math.round(rightOf(s) * ramp(f, p.countAt, 26, EASE.out)), flag = p.flag && i === 1 ? ramp(f, p.flag.at, 16, EASE.out) : 0, h = p.meters ? P.h : gridH + g.y + 190;
          return (
            <g key={s.name} opacity={k * (1 - 0.5 * gone) * (1 - 0.42 * lose)} transform={`translate(${P.x[i]} ${P.y + (1 - k) * 40})`}>
              <rect width={P.w} height={h} rx={28} fill={mixHex(c.surface, c.activeSoft, 0.7 * mine)} stroke={mixHex(c.structure, mine > 0 ? c.active : c.structure, mine)} strokeWidth={5 + 3 * mine} strokeDasharray={gone > 0.5 ? '16 12' : undefined} />
              <g transform={`translate(${s.kind === 'crane' ? 112 : 110} 116) scale(${{ bicycle: 0.46, van: 0.4, truck: 0.36, crane: 0.19 }[s.kind]})`}><Vehicle kind={s.kind} color={mixHex(c.structure, c.active, mine)} loadColor={c.ink2} load={s.kind === 'crane' ? 1 : 0} /></g>
              <SvgText x={214} y={76} size={48} weight={700} anchor="start" fill={c.ink} halo={false}>{s.name}</SvgText>
              {s.gone && gone > 0.01 && <SvgText x={P.w - 36} y={76} size={44} weight={700} anchor="end" fill={c.ink2} opacity={gone} halo={false}>{s.gone.text}</SvgText>}
              {p.rows.map((r, y) => <SvgText key={r} x={36} y={g.y + y * g.line + 15} size={34} weight={600} anchor="start" fill={p.flag?.row === y && flag > 0.5 ? c.fail : c.ink} halo={false}>{r}</SvgText>)}
              {Array.from({ length: N }, (_, j) => { const x = j % T.cols, y = Math.floor(j / T.cols), d = j < done; return sheet(g.x + x * g.cell, g.y + y * g.line, g.cell, { done: d, wrong: d && isWrong(s, y, x), ans: 1 }, j); })}
              {flag > 0.01 && <rect x={22} y={g.y + p.flag!.row * g.line - 14} width={P.w - 44} height={g.line - 2} rx={12} fill="none" stroke={c.fail} strokeWidth={5} strokeDasharray="12 9" opacity={flag} />}
              {ck > 0.01 && <SvgText x={40} y={countY} size={56} weight={700} anchor="start" fill={flag > 0.5 ? c.ink : mixHex(c.ink, c.ok, done >= N ? 1 : 0)} opacity={ck} halo={false}>{`${shown} of ${N} right`}</SvgText>}
              {flag > 0.01 && <SvgText x={40} y={countY + 68} size={46} weight={700} anchor="start" fill={c.fail} opacity={flag} halo={false}>{p.flag!.text}</SvgText>}
              {mine > 0.01 && <g opacity={mine}><SvgText x={P.w - 104} y={countY} size={48} weight={700} anchor="end" fill={c.activeHi} halo={false}>{W!.text}</SvgText><Check x={P.w - 62} y={countY} s={1.2} w={9} /></g>}
              {p.meters && [{ n: 'time', v: s.time!, at: p.meters.timeAt }, { n: 'cost', v: s.cost!, at: p.meters.costAt }].map((m, j) => { const o = ramp(f, m.at, 14, EASE.out), y = countY + 104 + j * 104, v = lerp(0, m.v, ramp(f, m.at + 4, 34, EASE.out)); return o <= 0.01 ? null : <g key={m.n} opacity={o}><SvgText x={40} y={y} size={48} weight={700} anchor="start" fill={c.ink} halo={false}>{m.n}</SvgText><rect x={T.meter.x} y={y - 26} width={T.meter.w + 50} height={52} rx={12} fill={c.soft} /><rect x={T.meter.x} y={y - 26} width={Math.max(6, (T.meter.w + 50) * v)} height={52} rx={Math.min(12, (T.meter.w + 50) * v * 0.5)} fill={mixHex(c.structure, c.active, i === (W?.side ?? 1) ? 1 : 0)} /></g>; })}
            </g>
          );
        })}
        <SvgText x={1824} y={1010} size={36} weight={600} anchor="end" fill={c.ink2} opacity={ramp(f, col?.at ?? side0, 16, EASE.out)} halo={false}>{p.label}</SvgText>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
