// RetryTimes: one dot = some people. All of them fail in the same second and come back after 1, 2, 4, 8 seconds, still together. Then everybody waits a little shorter or longer, the piles become flat and all of them fit through the door. Every pile is calculated (retryRun).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { TIMES, comma, lastSecond, retryRun, secondX, tellLines, timesWindows, type RetryTimesProps, type Spot } from './doorModel';
import { Check, bump, lerp } from './flowShared';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => timesWindows(props as unknown as RetryTimesProps);

export const RetryTimes: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as RetryTimesProps, f = useCurrentFrame(), c = usePalette(), T = TIMES, on = ramp(f, 0, 18, EASE.out), same = retryRun(p, false), wide = retryRun(p, true), sp = ramp(f, p.spread.at, 44, EASE.smooth), when = [p.first.at, ...p.waits.map((q) => q.at)], end = lastSecond(p), sum = p.waits.map((_, k) => p.waits.slice(0, k + 1).reduce((a, q) => a + q.seconds, 0));
  const roomH = (Math.ceil(p.room / T.cols)) * T.dot, lineY = T.base - roomH - 7, lk = ramp(f, p.line.at, 18, EASE.out), spot = (s: Spot) => ({ x: secondX(p, s.bin) + ((s.n % T.cols) - (T.cols - 1) / 2) * T.dot, y: T.base - 12 - Math.floor(s.n / T.cols) * T.dot }), done = when.filter((a) => f >= a + 12).length - 1, leftNow = Math.round(lerp(same.left[Math.max(0, done)], wide.left.at(-1)!, sp)) * p.per;
  const tell = ramp(f, p.tell.at, 18, EASE.out), stop = ramp(f, p.stop.at, 16, EASE.out), lines = tellLines(p.tell.text);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on}><path d={`M ${T.x - 30} ${T.base + 4} H ${T.x + T.w + 20}`} stroke={c.ink2} strokeWidth={6} strokeLinecap="round" />{Array.from({ length: Math.floor(end + 3) }, (_, s) => <path key={s} d={`M ${secondX(p, s)} ${T.base + 4} v 12`} stroke={c.ink2} strokeWidth={5} strokeLinecap="round" />)}{[0, ...sum].map((s, i) => <SvgText key={s} x={secondX(p, s)} y={T.base + 48} size={38} weight={700} fill={c.ink2} opacity={i === 0 ? 1 : ramp(f, when[i], 16, EASE.out)} halo={false}>{`${s} s`}</SvgText>)}</g>
        {lk > 0.01 && <g opacity={lk}><path d={`M ${T.x - 30} ${lineY} H ${T.x + T.w + 20}`} stroke={c.activeHi} strokeWidth={5} strokeDasharray="4 14" strokeLinecap="round" /><SvgText x={secondX(p, end - 3.6)} y={lineY - 34} size={40} weight={700} fill={c.activeHi} halo={false}>{p.line.text}</SvgText></g>}
        {Array.from({ length: p.waits.length + 1 }, (_, k) => Array.from({ length: p.dots }, (_, i) => { const a = same.spots[k][i], b = wide.spots[k][i]; if (!a && !b) return null; const from = k ? same.spots[k - 1][i] : null, u = k ? ramp(f, when[k] + 0.12 * i, 24, EASE.smooth) : ramp(f, when[0] + 0.15 * i, 16, EASE.out), A = a ? spot(a) : null, B2 = b ? spot(b) : null; if (u <= 0.001) return null;
          const start = from && a ? spot(from) : null, one = A ?? B2!, two = B2 ?? A!, hop = start && u < 1 ? Math.sin(Math.PI * u) * 110 : 0, x = lerp(start ? lerp(start.x, one.x, u) : one.x, two.x, sp), y = lerp(start ? lerp(start.y, one.y, u) : one.y + (k ? 0 : -40 * (1 - u)), two.y, sp) - hop, o = lerp(a ? Math.min(1, 3 * u) : 0, b ? 1 : 0, sp), ok = sp > 0.5 ? (b ?? a)!.ok : (a ?? b)!.ok, old = sp < 0.5 && k < done;
          return o <= 0.01 ? null : <circle key={`${k}-${i}`} cx={x} cy={y} r={6.4} fill={ok ? c.active : mixHex(c.surface, c.fail, 0.28)} stroke={ok ? c.activeHi : c.fail} strokeWidth={2.6} opacity={o * (ok ? 1 : Math.max(old ? 0 : 1 - sp, 0.45))} />; }))}
        {p.waits.map((q, k) => { const x0 = secondX(p, k ? sum[k - 1] : 0), x1 = secondX(p, sum[k]), u = ramp(f, q.at, 24, EASE.smooth), h = 70 + 16 * k, y0 = T.base - Math.max(...[k, k + 1].map((j) => Math.ceil(same.spots[j].filter(Boolean).length / T.cols))) * T.dot - 26; return u <= 0.01 ? null : <g key={k} opacity={u * lerp(1, 0.35, sp)}><path d={`M ${x0} ${y0} Q ${(x0 + x1) / 2} ${y0 - 2 * h} ${x1} ${y0}`} pathLength={1} strokeDasharray={`${u} 1`} fill="none" stroke={mixHex(c.structure, c.activeHi, bump(f, q.at, 40))} strokeWidth={7} strokeLinecap="round" /><SvgText x={(x0 + x1) / 2} y={y0 - h - 38} size={52 + 8 * bump(f, q.at, 40)} weight={700} fill={mixHex(c.ink, c.activeHi, bump(f, q.at, 50))}>{`${q.seconds} s`}</SvgText></g>; })}
        <SvgText x={T.x - 30} y={T.top} size={40} weight={700} anchor="start" fill={c.ink2} opacity={on} halo={false}>{p.unit}</SvgText>
        {(() => { const k = ramp(f, p.first.at + 10, 16, EASE.out) * (1 - tell); return k <= 0.01 ? null : <g opacity={k}><SvgText x={T.x + T.w + 20} y={T.top + 24} size={92} weight={700} anchor="end" fill={sp > 0.9 && leftNow === 0 ? c.ok : c.ink} halo={false}>{comma(leftNow)}</SvgText><SvgText x={T.x + T.w + 20} y={T.top + 96} size={40} weight={600} anchor="end" fill={c.ink2} halo={false}>{p.first.text}</SvgText>{leftNow === 0 && <Check x={T.x + T.w - 96} y={T.top + 26} s={1.4} w={11} />}</g>; })()}
        {stop > 0.01 && <g opacity={stop}><path d={`M ${secondX(p, end + 1.6)} ${T.base + 10} V ${T.base - 180}`} stroke={c.ink} strokeWidth={9} strokeLinecap="round" /><g transform={`translate(${secondX(p, end + 1.6)} ${T.base - 214}) scale(${(0.7 + 0.3 * stop).toFixed(3)})`}><path d="M -30 -72 H 30 L 72 -30 V 30 L 30 72 H -30 L -72 30 V -30 Z" fill={c.ink} stroke={c.structure} strokeWidth={8} strokeLinejoin="round" /><SvgText x={0} y={2} size={44} weight={700} fill={c.bg[2]} halo={false}>{p.stop.text}</SvgText></g></g>}
        {tell > 0.01 && (() => { const wd = 700, x = secondX(p, end + 1.6) - 170 - wd, y = T.top - 14, h = 56 * lines.length + 96, fill = mixHex(c.surface, c.active, 0.2); return <g opacity={tell} transform={`translate(0 ${((1 - tell) * 20).toFixed(2)})`}><path d={`M ${x + wd - 130} ${y + h - 4} L ${x + wd + 66} ${T.base - 296} L ${x + wd - 50} ${y + h - 4}`} fill={fill} stroke={c.active} strokeWidth={6} strokeLinejoin="round" /><rect x={x} y={y} width={wd} height={h} rx={28} fill={fill} stroke={c.active} strokeWidth={6} /><path d={`M ${x + wd - 124} ${y + h - 3} h 68`} stroke={fill} strokeWidth={9} /><SvgText x={x + wd / 2} y={y + 40} size={36} weight={600} fill={c.activeHi} halo={false}>{p.tell.when}</SvgText>{lines.map((l, i) => <SvgText key={i} x={x + wd / 2} y={y + 94 + i * 56} size={42} weight={700} fill={c.ink} halo={false}>{l}</SvgText>)}</g>; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
