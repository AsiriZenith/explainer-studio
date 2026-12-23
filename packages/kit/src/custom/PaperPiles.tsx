// PaperPiles: two questions, one below the other, and how many sheets of thinking each one gets. Either Claude stands between question and pile and decides,
// or two meters (time, money) grow with the pile. The number of sheets, the height and the meters all come from the same number.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { wrapInter } from '../theme/textWidth';
import { mixHex } from './color';
import { PILES, pileCols, pilesWindows, sheetsAt, type PaperPilesProps } from './effortModel';
import { Check, ROUND, bump, lerp } from './flowShared';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => pilesWindows(props as unknown as PaperPilesProps);

export const PaperPiles: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as PaperPilesProps, f = useCurrentFrame(), c = usePalette(), P = PILES, X = pileCols(p), top = Math.max(...p.rows.map((r) => r.sheets));
  const busy = Math.max(0, ...p.rows.map((r) => (f >= r.sheetsAt && f < r.sheetsAt + r.over ? 1 : 0))), rowOf = p.rows.reduce((v, r, i) => lerp(v, i, ramp(f, r.at + 4, 16, EASE.smooth)), 0), bot = p.bot, think = bot ? Math.max(busy, ...bot.thinkAt.map((a) => bump(f, a, 44))) : 0;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: ramp(f, 0, 18, EASE.out) }}>
        {p.rows.map((r, i) => {
          const y = P.y[i], g = y + P.h - 62, k = ramp(f, r.at, 18, EASE.out), n = sheetsAt(r, f), a = ramp(f, r.answerAt, 18, EASE.out), hot = Math.max(0, ...r.pulses.map((x) => bump(f, x, 44))), q = P.q, lines = wrapInter(r.q, q.size, q.w - (r.mail ? 150 : 60), 700), done = ramp(f, r.sheetsAt + r.over, 14, EASE.out);
          if (k <= 0.01) return null;
          const qy = y + (r.level ? 92 : 60), qh = 170;
          return (
            <g key={i} opacity={k} transform={`translate(${(1 - k) * -40} 0)`}>
              {r.level && <SvgText x={q.x + 4} y={y + 46} size={48} weight={700} mono anchor="start" fill={c.activeHi} halo={false}>{`effort: ${r.level}`}</SvgText>}
              <rect x={q.x} y={qy} width={q.w} height={qh} rx={26} fill={c.user} stroke={c.active} strokeWidth={4} />
              {r.mail && <g transform={`translate(${q.x + 74} ${qy + qh / 2})`} stroke={c.ink} strokeWidth={5} fill="none" {...ROUND}><rect x={-42} y={-30} width={84} height={60} rx={8} /><path d="M -40 -26 L 0 6 L 40 -26" /></g>}
              {lines.map((t, j) => <SvgText key={j} x={r.mail ? q.x + 136 : q.x + q.w / 2} y={qy + qh / 2 + (j - (lines.length - 1) / 2) * 54} size={q.size} weight={700} anchor={r.mail ? 'start' : 'middle'} fill={c.ink} halo={false}>{t}</SvgText>)}
              <path d={`M ${X.pile - 20} ${g} h ${P.w + 40}`} stroke={c.ink3} strokeWidth={6} {...ROUND} />
              {Array.from({ length: n }, (_, j) => { const land = ramp(f, r.sheetsAt + (j + 0.5) * (r.over / r.sheets), 9, EASE.out); return <rect key={j} x={X.pile + ((j * 7 + i * 3) % 5) * 5} y={g - 5 - (j + 1) * P.sheet - (1 - land) * 60} width={P.w - 20} height={P.sheet - 3} rx={3} fill={mixHex(mixHex(c.ink, c.structure, j % 2 ? 0.42 : 0.12), c.activeHi, 0.55 * hot)} />; })}
              {p.bot && done <= 0.01 && n === 0 && <SvgText x={X.pile + P.w / 2} y={g + 36} size={42} weight={700} fill={c.ink2} halo={false}>paper?</SvgText>}
              {(done > 0.01 || n > 0) && <SvgText x={X.pile + P.w / 2} y={g + 36} size={42} weight={700} fill={mixHex(c.ink, c.activeHi, hot)} opacity={r.sheets ? 1 : done} halo={false}>{r.sheets ? `${n} sheet${n === 1 ? '' : 's'}` : 'no paper'}</SvgText>}
              {p.meters && (() => { const o = ramp(f, p.meters.at, 18, EASE.out), glow = Math.max(0, ...p.meters.pulses.map((x) => bump(f, x, 40))), w = 300; return <g opacity={o}>{[p.meters.time, p.meters.money].map((t, j) => <g key={t} transform={`translate(${X.meters} ${y + 74 + j * 118})`}><SvgText x={0} y={0} size={42} weight={700} anchor="start" fill={mixHex(c.ink, c.activeHi, glow)} halo={false}>{t}</SvgText><rect x={0} y={30} width={w} height={40} rx={12} fill={c.soft} /><rect x={0} y={30} width={Math.max(14, (w * n) / top)} height={40} rx={12} fill={mixHex(c.structure, c.active, 0.4 + 0.6 * glow)} /></g>)}</g>; })()}
              {a > 0.01 && <g opacity={a} transform={`translate(${(1 - a) * 30} 0)`}><rect x={X.answer} y={qy} width={P.a.w} height={qh} rx={26} fill={c.claudeSoft} stroke={c.claude} strokeWidth={5} /><SvgText x={X.answer + 36} y={qy + qh / 2 + 2} size={P.a.size} weight={700} anchor="start" fill={c.ink} halo={false}>{r.answer}</SvgText><Check x={X.answer + P.a.w - 58} y={qy + qh / 2} s={1.2} w={9} /></g>}
            </g>
          );
        })}
        {bot && (() => { const k = ramp(f, bot.at, 20, EASE.out), x = X.bot, y = 500, look = (rowOf - 0.5) * 18 * ramp(f, p.rows[0].at, 14, EASE.out), blink = f % 97 > 92 ? 0.15 : 1; return (
          <g opacity={k}>
            {[0, 1, 2].map((j) => <circle key={j} cx={x + 56 + j * 26} cy={y - 190 - j * 28} r={8 + j * 5} fill={c.claudeText} opacity={think * (0.35 + 0.65 * Math.max(0, Math.sin(f * 0.2 - j * 0.9)))} />)}
            <g stroke={c.claude} strokeWidth={6} {...ROUND}>
              <path d={`M ${x} ${y - 124} v -34`} /><circle cx={x} cy={y - 170} r={12} fill={c.claudeSoft} />
              <rect x={x - 104} y={y - 124} width={208} height={164} rx={42} fill={c.claudeSoft} />
              {[-42, 42].map((d) => <g key={d} transform={`translate(${x + d} ${y - 52})`}><ellipse rx={23} ry={23 * blink} fill={c.bg[2]} /><circle cy={look} r={9 * blink} fill={c.claudeText} stroke="none" /></g>)}
              <path d={`M ${x - 24} ${y + 4} q 24 12 48 0`} fill="none" />
              <rect x={x - 124} y={y + 54} width={248} height={92} rx={22} fill={c.claudeSoft} />
            </g>
            <SvgText x={x} y={y + 102} size={46} weight={700} fill={c.claudeText} halo={false}>{bot.name}</SvgText>
          </g>); })()}
        {p.label && <SvgText x={1824} y={1010} size={32} weight={600} anchor="end" fill={c.ink2} halo={false}>{p.label}</SvgText>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
