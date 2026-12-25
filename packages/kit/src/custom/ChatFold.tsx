// ChatFold: a chat grows out of its frame, the old part folds into one summary, the desk is clean again. Then the summary stands large: everything on it is true, and the first rule is missing.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { Sheet } from './deskThings';
import { ROUND, bump, lerp } from './flowShared';
import { Badge, Clerk } from './hotelThings';
import { FOLD, foldWindows, messagesAt, summaryLines, type ChatFoldProps } from './sessionModel';
import { ChatBar, RuleCard, Slip } from './sessionThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => foldWindows(props as unknown as ChatFoldProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const ChatFold: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ChatFoldProps, f = useCurrentFrame(), c = usePalette(), F = FOLD, R = F.frame, N = p.note, cream = creamOf(c);
  const n = messagesAt(p, f), in0 = ramp(f, 0, 18, EASE.out), g = soft(f, p.fold.at, p.fold.until - p.fold.at), full = ramp(f, p.fullAt, 14, EASE.out) * (1 - g), x = R.x + 32, w = R.w - 64, y0 = R.y + 24, folded = F.full - F.kept, noteY = y0 + F.note / 2, step = (F.full - F.start) / Math.max(1, p.grow.until - p.grow.at);
  /** the frame at which message i (from 0, after the rule) came */
  const born = (i: number) => (i < F.start ? 0 : i < F.full ? p.grow.at + (i - F.start + 1) / step - 1 : p.more[i - F.full].at);
  const yOf = (i: number) => { const a = y0 + F.first + 14 + i * F.step; return i < folded ? lerp(a, noteY - F.bar / 2, g) : lerp(a, y0 + F.note + 18 + (i - folded) * F.step, g); };
  const big = soft(f, N.at, 28), nm = soft(f, p.name.then.at, 18), nn = soft(f, N.then.at, 18), ls = summaryLines(N.text), miss = ramp(f, N.missAt, 16, EASE.out), clean = soft(f, p.fold.at + 6, 30), sheets = Math.min(7, 1 + Math.floor(n / 1.6)), D = F.desk, fall = soft(f, N.missAt, 34);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {/* the chat */}
        <g opacity={in0}><rect x={R.x} y={R.y} width={R.w} height={R.h} rx={26} fill={c.surface} stroke={full > 0.4 ? c.fail : mixHex(c.structure, c.ok, ramp(f, p.okAt, 16, EASE.out) * (1 - big))} strokeWidth={8} strokeDasharray={full > 0.4 ? '24 16' : undefined} {...ROUND} />
          <RuleCard x={x + 250} y={lerp(y0 + F.first / 2, noteY, g)} w={500} h={F.first - 6} text={p.rule} size={44} s={1 - 0.5 * g} opacity={1 - g} hot={bump(f, 6, 60)} />
          {Array.from({ length: n }, (_, i) => <ChatBar key={i} x={x} y={yOf(i)} w={w} h={F.bar} i={i} k={(i < F.start ? 1 : ramp(f, born(i), 10, EASE.out)) * (i < folded ? 1 - g : 1)} />)}
          {g > 0.3 && <Slip x={R.x + R.w / 2} y={noteY} w={w} h={F.note} opacity={ramp(g, 0.3, 0.5, EASE.out)} />}
          <Badge x={R.x + R.w - 4} y={R.y + R.h + 4} is="fail" k={full} r={48} />
          {/* every request carries all of it */}
          {p.sends.map((a) => { const t = soft(f, a, 34), h = Math.min(R.h, F.first + 24 + n * F.step); return t <= 0 || t >= 1 ? null : <rect key={a} x={lerp(R.x, F.claude.x - 120, t)} y={lerp(R.y, F.claude.y - 60, t)} width={lerp(R.w, 200, t)} height={lerp(h, 150, t)} rx={26} fill={c.active} fillOpacity={0.24} stroke={c.active} strokeWidth={9} opacity={Math.min(1, 4 * (1 - t))} />; })}</g>
        {/* what it is called */}
        <g opacity={1 - big}><SvgText x={F.name.x} y={F.name.y - 16 * nm} size={F.name.size} weight={700} fill={c.ink} opacity={ramp(f, p.name.at, 16, EASE.out) * (1 - nm)} halo={false}>{p.name.name}</SvgText><SvgText x={F.name.x} y={F.name.y + 16 * (1 - nm)} size={F.name.size} weight={700} fill={c.activeHi} opacity={nm} halo={false}>{p.name.then.name}</SvgText></g>
        {/* Claude's desk: papers pile up, then one note lies there */}
        <Clerk x={lerp(F.claude.x, F.small.x, big)} y={lerp(F.claude.y, F.small.y, big)} s={lerp(F.claude.s, F.small.s, big)} m={1} opacity={in0} worry={Math.max(full, miss)} look={-0.8} />
        <g opacity={in0 * (1 - big)} {...ROUND}>
          {Array.from({ length: sheets }, (_, i) => { const q = [-250, 210, -60, 300, 90, -170, 0][i], t = clean, k = 1 - t; return k <= 0.01 ? null : <Sheet key={i} x={D.x + q} y={D.y - 60 - 26 * (i % 3) - 40 * t} w={150} h={190} tilt={[-9, 12, 4, -14, 7, -3, 15][i]} seed={i} opacity={k * (i < 1 ? 1 : ramp(f, born(Math.min(F.full - 1, Math.floor(i * 1.6))), 10, EASE.out))} />; })}
          {clean > 0.01 && <Slip x={D.x} y={D.y - 72} w={230} h={140} opacity={clean} />}
          <rect x={D.x - D.w / 2} y={D.y} width={D.w} height={36} rx={14} fill={mixHex(c.structure, c.ink, 0.3)} stroke={c.structure} strokeWidth={6} /><path d={`M ${D.x - D.w / 2 + 60} ${D.y + 40} v 70 M ${D.x + D.w / 2 - 60} ${D.y + 40} v 70`} stroke={c.structure} strokeWidth={16} />
          <Badge x={D.x + D.w / 2 - 30} y={D.y - 60} is="ok" k={ramp(f, p.cleanAt + 8, 14, EASE.overshoot) * (1 - big)} r={52} /></g>
        {/* the summary, large */}
        {big > 0.01 && <g opacity={big} transform={`translate(${(-90 * (1 - big)).toFixed(2)} 0)`} {...ROUND}><rect x={F.big.x} y={F.big.y} width={F.big.w} height={F.big.h} rx={22} fill={cream} stroke={mixHex(c.structure, c.activeHi, bump(f, N.at + 10, 50))} strokeWidth={8} /><path d={`M ${F.big.x + 45} ${F.big.y + 116} h ${F.big.w - 90}`} stroke={c.structure} strokeWidth={6} />
          <SvgText x={F.big.x + F.big.w / 2} y={F.big.y + 64 - 14 * nn} size={56} weight={700} fill={mixHex(c.structure, c.bg[2], 0.4)} opacity={1 - nn} halo={false}>{N.name}</SvgText><SvgText x={F.big.x + F.big.w / 2} y={F.big.y + 64 + 14 * (1 - nn)} size={56} weight={700} fill={mixHex(c.active, c.bg[2], 0.5)} opacity={nn} halo={false}>{N.then.name}</SvgText>
          {ls.map((l, i) => { const before = ls.slice(0, i).join(' ').length, all = N.text.length, k = ramp(f, N.textAt, 90, EASE.linear) * all - before; return k <= 0 ? null : <SvgText key={i} x={F.big.x + 45} y={F.big.y + 182 + i * F.big.line} size={F.big.size} weight={700} anchor="start" fill={c.bg[2]} halo={false}>{l.slice(0, Math.round(k))}</SvgText>; })}
          <Badge x={F.big.x + F.big.w - 6} y={F.big.y + 10} is="ok" k={ramp(f, N.trueAt, 14, EASE.overshoot) * (1 - miss)} r={54} />
          {miss > 0.01 && <rect x={F.big.x + 40} y={F.big.y + F.big.h - 136} width={F.big.w - 80} height={96} rx={16} fill="none" stroke={c.fail} strokeWidth={8} strokeDasharray="22 15" opacity={miss} />}<Badge x={F.big.x + F.big.w / 2} y={F.big.y + F.big.h - 88} is="fail" k={ramp(f, N.missAt + 10, 14, EASE.overshoot)} r={42} /></g>}
        {fall > 0.01 && <RuleCard x={R.x + R.w / 2 + 6} y={lerp(noteY + 40, R.y + R.h + 26, fall)} w={520} h={96} text={p.rule} size={46} lost={Math.min(1, 2 * fall)} opacity={Math.min(1, 3 * fall)} turn={-5 * fall} />}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
