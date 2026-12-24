// PromptMatch: two prompts, compared row by row from the top, the way the cache does it. The first difference ends the match; every request writes one more copy.
// Then the rows change their order: what never changes goes first, and the same rows match.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { MATCH, matchTops, matchWindows, prefix, type MatchProps } from './cachingModel';
import { mixHex } from './color';
import { OpenBook, RowSign } from './deskThings';
import { Check, Cross, ROUND, bump, lerp } from './flowShared';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => matchWindows(props as unknown as MatchProps);

export const PromptMatch: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as MatchProps, f = useCurrentFrame(), c = usePalette(), M = MATCH, ids = p.rows.map((r) => r.id), y0 = matchTops(p.rows, ids), y1 = matchTops(p.rows, p.after), mv = ramp(f, p.moveAt, M.move, EASE.smooth), undo = 1 - ramp(f, p.moveAt - 6, 16, EASE.swift);
  const first = prefix(p.rows, ids), exact = Math.max(0, ...p.exactAt.map((a) => bump(f, a, 44))), scan = f >= p.startAt && f < p.startAt + 60 ? ramp(f, p.startAt, 40, EASE.out) * (1 - ramp(f, p.startAt + 46, 14, EASE.swift)) : 0, X = M.cache, good = ramp(f, p.good.at, 18, EASE.out);
  const midX = (M.x[0] + M.w + M.x[1]) / 2, box = ramp(f, p.copies.at[0] - 26, 26, EASE.smooth), shift = 236 * (1 - box);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g transform={`translate(${shift} 0)`}>
        {[0, 1].map((s) => { const k = ramp(f, s * 10, 18, EASE.out); return <SvgText key={s} x={M.x[s] + 8} y={M.y - 36} size={42} weight={700} anchor="start" fill={c.ink} opacity={k} halo={false}>{p.names[s]}</SvgText>; })}
        {p.rows.map((r, i) => {
          const h = r.tall ? M.tall : M.h, y = lerp(y0[r.id], y1[r.id], mv), dead = i > first ? ramp(f, p.deadAt + (i - first - 1) * 7, 16, EASE.out) * undo : 0, bad = i === first ? ramp(f, p.diffAt, 14, EASE.out) * undo : 0, ok = r.okAt !== undefined ? ramp(f, r.okAt, 14, EASE.out) : 0, hot = Math.max(r.a === r.b ? exact * 0.8 : 0, ...r.hot.map((a) => bump(f, a, 50)), 0), lift = i === 0 ? bump(f, p.moveAt, M.move + 6) : 0;
          return (
            <g key={r.id} opacity={1 - 0.62 * dead}>
              {[0, 1].map((s) => { const k = ramp(f, s * 10 + i * 4, 18, EASE.out), at = s ? r.bAt : r.aAt, tk = at === undefined ? 1 : ramp(f, at, 14, EASE.out); return (
                <g key={s} opacity={k} transform={`translate(${M.x[s] + lift * (s ? 14 : -14)} ${y + (1 - k) * 30})`}>
                  <rect width={M.w} height={h} rx={18} fill={mixHex(mixHex(c.surface, c.activeSoft, Math.max(ok, hot * 0.7)), c.bg[1], dead * 0.6)} stroke={bad > 0.4 ? c.fail : mixHex(c.structure, c.active, Math.max(ok, hot))} strokeWidth={5 + 2 * Math.max(bad, hot)} strokeDasharray={bad > 0.4 ? '18 12' : undefined} />
                  {r.tall ? <OpenBook x={140} y={h / 2} w={102} h={156} open={1} hot={Math.max(ok, hot)} /> : <RowSign icon={r.icon} x={52} y={h / 2} s={1.05} color={bad > 0.4 ? c.fail : mixHex(c.ink2, c.activeHi, Math.max(ok, hot))} />}
                  <SvgText x={r.tall ? 266 : 98} y={h / 2 + 1} size={r.tall ? 46 : M.size} weight={700} anchor="start" fill={c.ink} opacity={tk} halo={false}>{s ? r.b : r.a}</SvgText>{tk < 1 && <SvgText x={98} y={h / 2 + 1} size={M.size + 6} weight={700} anchor="start" fill={c.ink2} opacity={1 - tk} halo={false}>?</SvgText>}
                </g>
              ); })}
              {bad > 0.01 && <g opacity={bad} transform={`translate(${midX} ${y + h / 2})`}><circle r={40} fill={c.bg[2]} stroke={c.fail} strokeWidth={5} /><path d="M -17 -8 h 34 M -17 9 h 34 M 11 -23 L -11 24" stroke={c.fail} strokeWidth={7} fill="none" {...ROUND} /></g>}
              {ok > 0.01 && <g opacity={ok} transform={`translate(${midX} ${y + h / 2}) scale(${0.75 + 0.25 * ok})`}><circle r={38} fill={c.bg[2]} stroke={c.ok} strokeWidth={5} /><Check x={0} y={1} s={1.05} w={8} /></g>}
            </g>
          );
        })}
        {(() => { const row = p.rows[first + 1], dead = ramp(f, p.deadAt + 6, 16, EASE.out) * undo, Q = M.pill; return !row || dead <= 0.01 ? null : M.x.map((x) => <g key={x} opacity={dead} transform={`translate(${x + M.w - Q.w - 16} ${y0[row.id] + (row.tall ? M.tall : M.h) / 2})`}><rect y={-Q.h / 2} width={Q.w} height={Q.h} rx={Q.h / 2} fill={c.bg[2]} stroke={c.ink2} strokeWidth={4} /><SvgText x={Q.w / 2} y={1} size={Q.size} weight={700} fill={c.ink} halo={false}>{p.deadText}</SvgText></g>); })()}
        {scan > 0.01 && <g opacity={scan}><path d={`M ${midX} ${M.y - 66} V ${M.y + 160 * ramp(f, p.startAt, 40, EASE.out)} m -22 -24 l 22 24 l 22 -24`} stroke={c.active} strokeWidth={11} fill="none" {...ROUND} /></g>}
        </g>
        <g opacity={box}>
          <SvgText x={X.x + X.w / 2} y={M.y - 36} size={42} weight={700} fill={c.ink} halo={false}>{p.copies.title}</SvgText>
          <rect x={X.x} y={M.y} width={X.w} height={620} rx={26} fill={c.bg[1]} stroke={mixHex(c.structure, c.active, good)} strokeWidth={5} />
          {p.copies.at.map((a, i) => { const k = ramp(f, a, 18, EASE.out) * undo, e = ramp(f, p.copies.extra.at + i * 4, 14, EASE.out); return k <= 0.01 ? null : <g key={i} opacity={k} transform={`translate(${X.x + 118 + (1 - k) * -90} ${M.y + 100 + i * 142})`}><OpenBook x={0} y={0} w={72} h={104} open={1} /><SvgText x={106} y={1} size={48} weight={700} anchor="start" fill={c.ink} opacity={e} halo={false}>{p.copies.extra.text}</SvgText></g>; })}
          {f >= p.copies.read.at && undo > 0.01 && <g opacity={ramp(f, p.copies.read.at, 16, EASE.out) * undo}><rect x={X.x + 22} y={M.y + 514} width={X.w - 44} height={82} rx={18} fill={c.bg[2]} stroke={c.fail} strokeWidth={5} strokeDasharray="16 11" /><Cross x={X.x + 66} y={M.y + 555} s={0.95} w={8} /><SvgText x={X.x + 100} y={M.y + 556} size={40} weight={700} anchor="start" fill={c.ink} halo={false}>{p.copies.read.text}</SvgText></g>}
          {good > 0.01 && <g opacity={good}><OpenBook x={X.x + X.w / 2} y={M.y + 250} w={132 * (0.9 + 0.1 * good)} h={200} open={1} hot={1} /><Check x={X.x + 80} y={M.y + 450} s={1.1} w={9} /><SvgText x={X.x + 118} y={M.y + 452} size={44} weight={700} anchor="start" fill={c.ok} halo={false}>{p.good.text}</SvgText></g>}
        </g>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
