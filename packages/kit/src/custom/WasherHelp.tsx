// WasherHelp: a washing machine shows an error code, its help assistant sits beside a tall pile of manual pages and says there is nothing about it. The page is in the pile. Without the pile: the good answer, the water runs off, the drum turns again.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { ROUND, bump, lerp } from './flowShared';
import { Badge, Bubble, Clerk } from './hotelThings';
import { WASH, group, washerWindows, type WasherHelpProps } from './searchModel';
import { creamOf } from './cakeThings';
import { PagePile, Washer } from './searchThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => washerWindows(props as unknown as WasherHelpProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const WasherHelp: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as WasherHelpProps, f = useCurrentFrame(), c = usePalette(), W = WASH, M = p.manual, X = p.washer.fixed, alone = !M, A = p.answer, w = alone ? W.alone : W.washer, ps = alone ? W.personAlone : W.person, cl = alone ? W.claudeAlone : W.claude, qb = alone ? W.askAlone : W.ask, ab = alone ? W.answerAlone : W.answer;
  const wk = ramp(f, p.washer.at, 22, EASE.out), code = ramp(f, p.washer.codeAt, 10, EASE.out) * (0.72 + 0.28 * Math.cos(Math.max(0, f - p.washer.codeAt) / 7)), drain = X ? soft(f, X.drainAt, 60) : 0, run = X ? ramp(f, X.runAt, 16, EASE.out) : 0, turning = X ? Math.max(0, f - X.runAt) : 0;
  const pk = ramp(f, p.customer.at, 20, EASE.out), ck = ramp(f, p.claude.at, 20, EASE.out), ak = ramp(f, A.at, 16, EASE.overshoot), bad = A.is === 'fail' ? ramp(f, A.markAt, 14, EASE.overshoot) : 0, good = A.is === 'ok' ? ramp(f, A.markAt, 14, EASE.overshoot) : 0, again = Math.max(0, ...A.pulses.map((a) => bump(f, a, 36)));
  const typed = (ls: Array<{ text: string; at: number }>) => ls.map((l) => l.text.slice(0, Math.round(l.text.length * ramp(f, l.at, 18, EASE.linear)))), bigger = p.tries[0] ? 0.12 * bump(f, p.tries[0].at, 70) : 0, by = W.floor - 254 * cl.s, body = by + 254 * cl.s;
  const mk = M ? soft(f, M.at, 46) : 0, g = M ? soft(f, M.page.at, 30) : 0, P = W.page, sy = M ? W.floor - ((W.floor - W.stack.top) * (M.count - M.page.no)) / M.count : 0, hot = M ? Math.max(0, ...M.page.pulses.map((a) => bump(f, a, 60))) : 0, wt = p.wait ? bump(f, p.wait.at, 70) : 0;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M 96 ${W.floor} H 1824`} stroke={c.structure} strokeWidth={9} {...ROUND} />
        <g transform={`translate(${(-120 * (1 - wk)).toFixed(2)} 0) translate(${(run * 2.4 * Math.sin(f * 1.3)).toFixed(2)} 0)`}><Washer x={w.x} base={W.floor} w={w.w} h={w.h} code={p.washer.code} codeK={code} time={X?.time} run={run} turn={turning * 5.2 + 5 * Math.sin(f / 16)} water={0.62 * (1 - drain) + 0.3 * run} wave={f / 9} opacity={wk} hot={0.7 * run} id="wash-drum" /></g>
        <Badge x={w.x + w.w - 6} y={W.floor - w.h - 20} is="ok" k={X ? ramp(f, X.runAt + 14, 14, EASE.overshoot) : 0} r={50} />
        {/* the assistant beside its pages */}
        {M && mk > 0.01 && <g><PagePile x={W.stack.x} base={W.floor} w={W.stack.w} h={(W.floor - W.stack.top) * mk} /><SvgText x={W.stack.x + W.stack.w / 2} y={W.stack.top - 40} size={W.stack.size} weight={700} fill={c.ink} opacity={mk} halo={false}>{`${group(M.count * mk)} ${M.unit}`}</SvgText></g>}
        <Clerk x={cl.x} y={body - 254 * (cl.s + bigger)} s={cl.s + bigger} m={1} opacity={ck} look={alone ? -1 : f < p.customer.at ? 0.9 : g > 0.5 ? 0.9 : -0.9} worry={0.9 * bad} />
        <Walker x={ps.x} y={W.floor} s={ps.s} hair={p.customer.hair} tone={p.customer.hair === 'long' ? 'b' : 'a'} side={-1} arm={drain > 0 && run < 0.5 ? 0.35 + 0.2 * Math.sin(f / 5) : 0} happy={run > 0.5 ? 0.95 : good > 0.5 ? 0.7 : 0.25 - 0.7 * bad} opacity={pk} />
        <Bubble {...qb} k={ramp(f, p.customer.lines[0].at - 6, 16, EASE.overshoot)} lines={typed(p.customer.lines)} by="guest" tone={p.customer.hair === 'long' ? 'b' : 'a'} tail={{ x: ps.x - 10, y: W.floor - 512 * ps.s }} />
        <g transform={`translate(${ab.x} ${ab.y}) scale(${(1 + 0.05 * again).toFixed(4)}) translate(${-ab.x} ${-ab.y})`}><Bubble {...ab} k={ak} lines={typed(A.lines)} by="claude" tail={{ x: cl.x, y: by - 140 * cl.s }} bad={bad} ok={good} /></g>
        {/* deep in the pile one page glows and comes out */}
        {M && g > 0.01 && <g {...ROUND}><path d={`M ${W.stack.x - 6} ${sy} H ${W.stack.x + W.stack.w + 6}`} stroke={c.activeHi} strokeWidth={14} opacity={Math.min(1, 3 * g) * (1 - ramp(g, 0.6, 0.4, EASE.linear))} />{g > 0.3 && (() => { const k = ramp(g, 0.3, 0.7, EASE.linear), x = lerp(W.stack.x, P.x, k), pw = lerp(W.stack.w, P.w, k), ph = P.h * k, y = lerp(sy, P.y, k); return <g><rect x={x} y={y} width={pw} height={ph} rx={16} fill={creamOf(c)} stroke={c.activeHi} strokeWidth={8 + 7 * hot} />{k > 0.98 && <><SvgText x={P.x + 40} y={P.y + 50} size={40} weight={700} anchor="start" fill={mixHex(c.structure, c.bg[2], 0.45)} halo={false}>{`page ${group(M.page.no)}`}</SvgText>{typed(M.page.lines).map((l, i) => <SvgText key={i} x={P.x + 40} y={P.y + 124 + i * P.line} size={P.size} weight={700} anchor="start" fill={c.bg[2]} halo={false}>{l}</SvgText>)}</>}</g>; })()}</g>}
        {/* what the team tries, and what it brings */}
        {p.tries.map((t, i) => { const k = ramp(f, t.at, 16, EASE.overshoot) * (p.tags[0] ? 1 - ramp(f, p.tags[0].at - 14, 12, EASE.swift) : 1), no = ramp(f, t.failAt, 14, EASE.overshoot), x = W.tries.xs[i] ?? 960; return k <= 0.01 ? null : <g key={i} opacity={Math.min(1, k)} transform={`translate(0 ${(14 * (1 - Math.min(1, k))).toFixed(2)})`} {...ROUND}><rect x={x - 260} y={W.tries.y - 44} width={520} height={88} rx={44} fill={c.surface} stroke={no > 0.5 ? c.fail : c.activeHi} strokeWidth={6} strokeDasharray={no > 0.5 ? '18 13' : undefined} /><SvgText x={x} y={W.tries.y + 3} size={W.tries.size} weight={700} fill={c.ink} halo={false}>{t.text}</SvgText><Badge x={x + 256} y={W.tries.y - 38} is="fail" k={no} r={34} /></g>; })}
        {p.wait && f >= p.wait.at && (() => { const u = soft(f, p.wait.at, 50), k = ramp(f, p.wait.at, 14, EASE.out), q = { x: 960, y: 940 }; return <g opacity={k} transform={`translate(${q.x} ${q.y}) scale(${(1 + 0.05 * wt).toFixed(3)})`} {...ROUND}><circle cx={-190} r={42} fill={c.surface} stroke={c.activeHi} strokeWidth={7} /><path d={`M -190 0 v -24 M -190 0 l ${(26 * Math.sin(u * 6.28 + 0.6)).toFixed(1)} ${(-26 * Math.cos(u * 6.28 + 0.6)).toFixed(1)}`} stroke={c.ink} strokeWidth={8} /><SvgText x={-124} y={3} size={52} weight={700} anchor="start" fill={c.ink} halo={false}>{p.wait!.text}</SvgText></g>; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
