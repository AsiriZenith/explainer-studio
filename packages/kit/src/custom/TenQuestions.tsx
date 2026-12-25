// TenQuestions: ten real questions go to Claude, and Claude picks a switch for each. Some land on the wrong one. The label is written again, the same Claude is asked again, and the ✗ become ✓.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { monoWidth } from '../theme/textWidth';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { Pencil } from './formThings';
import { Badge, Clerk } from './hotelThings';
import { TEN, boxAt, rightAt, tenWindows, type TenQuestionsProps } from './switchModel';
import { WallSwitch, WantIcon } from './switchThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => tenWindows(props as unknown as TenQuestionsProps);

export const TenQuestions: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as TenQuestionsProps, f = useCurrentFrame(), c = usePalette(), G = TEN, B = G.box, P = G.plate, cream = creamOf(c), dark = c.bg[2], ck = ramp(f, p.claude.at, 20, EASE.out), mouth = { x: G.claude.x, y: G.floor - 254 * G.claude.s - 10 }, fix = ramp(f, p.fixAt, 24, EASE.smooth), n = p.wants.length, right = rightAt(p, f);
  const toolOf = (want: string) => Math.max(0, p.tools.findIndex((t) => t.icon === want)), fly = 34;
  // a question flies to Claude and on to the switch that Claude picks
  const trip = (i: number, at: number, tool: number, key: string, bad: boolean) => { const t = (f - at) / fly; if (t <= 0 || t >= 1) return null; const b = boxAt(i), sy = G.sw.ys[tool], u = EASE.smooth(Math.min(1, t * 2)), v = EASE.smooth(Math.max(0, t * 2 - 1)), x = t < 0.5 ? lerp(b.x, mouth.x, u) : lerp(mouth.x, G.sw.x - 60, v), y = t < 0.5 ? lerp(b.y, mouth.y, u) : lerp(mouth.y, sy, v); return <g key={key}><circle cx={x} cy={y} r={30} fill={bad ? mixHex(c.surface, c.fail, 0.5) : mixHex(c.surface, c.active, 0.6)} stroke={bad ? c.fail : c.activeHi} strokeWidth={6} strokeDasharray={bad ? '12 9' : undefined} /><WantIcon x={x} y={y} s={0.46} icon={p.wants[i]} w={9} /></g>; };
  const presses = (tool: number) => Math.max(0, ...p.wants.map((w, i) => { const wrong = p.wrong.includes(i + 1), to = wrong ? 1 - toolOf(w) : toolOf(w); return to === tool ? bump(f, p.pickAt + i * 5 + fly - 6, 16) : 0; }), ...p.wrong.map((q, j) => (toolOf(p.wants[q - 1]) === tool ? bump(f, p.againAt + 12 * j + 24, 24) : 0)));
  const done = f >= p.againAt + 26 + 12 * (p.wrong.length - 1);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M 96 ${G.floor} H 1824`} stroke={c.structure} strokeWidth={9} {...ROUND} opacity={ck} />
        <SvgText x={G.title.x} y={G.title.y} size={G.title.size} weight={700} opacity={ramp(f, p.questionsAt, 14, EASE.out)} halo={false}>{p.title}</SvgText>
        {p.wants.map((w, i) => {
          const b = boxAt(i), o = ramp(f, p.questionsAt + i * 3, 14, EASE.overshoot), wrong = p.wrong.indexOf(i + 1), mk = ramp(f, p.markAt + i * G.every, 12, EASE.overshoot), healed = wrong >= 0 ? ramp(f, p.againAt + 26 + 12 * wrong, 12, EASE.overshoot) : 0, bad = wrong >= 0 && mk > 0.4 && healed < 0.4, good = mk > 0.4 && !bad, e = bad ? c.fail : good ? c.ok : c.structure;
          return <g key={i} opacity={Math.min(1, o)}><path d={`M ${b.x + 26} ${b.y + B.h / 2 - 6} l 20 20 l 2 -22`} fill={mixHex(c.surface, e, 0.3)} stroke={e} strokeWidth={5} {...ROUND} /><rect x={b.x - B.w / 2} y={b.y - B.h / 2} width={B.w} height={B.h} rx={22} fill={mixHex(c.surface, e, 0.24)} stroke={e} strokeWidth={6} strokeDasharray={bad ? '15 11' : undefined} /><WantIcon x={b.x} y={b.y} s={0.94} icon={w} />{wrong >= 0 ? <><Badge x={b.x + B.w / 2 - 4} y={b.y - B.h / 2 + 6} is="fail" k={mk * (1 - healed)} r={26} /><Badge x={b.x + B.w / 2 - 4} y={b.y - B.h / 2 + 6} is="ok" k={healed} r={26} /></> : <Badge x={b.x + B.w / 2 - 4} y={b.y - B.h / 2 + 6} is="ok" k={mk} r={24} />}</g>;
        })}
        <Clerk x={G.claude.x} y={G.floor - 254 * G.claude.s} s={G.claude.s} m={1} look={f >= p.pickAt ? 0.9 : -0.7} worry={0} opacity={ck} />
        {f >= p.markAt && <g><SvgText x={G.score.x} y={G.score.y} size={G.score.size} weight={700} fill={done ? c.ok : c.ink} halo={false}>{`${right} of ${n}`}</SvgText><SvgText x={G.score.x} y={G.score.y + 62} size={42} weight={650} fill={c.ink2} halo={false}>right</SvgText></g>}
        {p.model && f >= p.model.at && (() => { const k = ramp(f, p.model.at, 14, EASE.out), w = p.model.text.length * 23 + 56, y = G.model.y; return <g opacity={k}><rect x={G.model.x - w / 2} y={y - 36} width={w} height={72} rx={36} fill={c.bg[2]} stroke={c.ink3} strokeWidth={5} strokeDasharray="14 11" /><SvgText x={G.model.x} y={y + 2} size={G.model.size} weight={650} fill={c.ink2} halo={false}>{p.model.text}</SvgText><path d={`M ${G.model.x - w / 2 + 20} ${y + 3} h ${(w - 40) * ramp(f, p.model.at + 8, 14, EASE.out)}`} stroke={c.ink2} strokeWidth={6} {...ROUND} /></g>; })()}
        {/* two switches with their labels */}
        {p.tools.map((t, i) => { const y = G.sw.ys[i], on = presses(i), changed = t.before !== t.after, u = Math.min(1, Math.max(0, (f - p.fixAt - 10 * i - 8) / 26)), hot = Math.max(on, changed ? bump(f, p.fixAt, 60) : 0), tw = monoWidth(t.after, P.size); return <g key={i} opacity={ck}><WallSwitch x={G.sw.x} y={y} s={G.sw.s} on={on} hot={on} /><rect x={P.x} y={y - P.h / 2} width={P.w} height={P.h} rx={22} fill={cream} stroke={mixHex(c.structure, c.activeHi, hot)} strokeWidth={8 + 4 * hot} />
          {changed ? <><SvgText x={P.x + 34} y={y + 2} size={P.size} weight={700} mono anchor="start" fill={dark} opacity={1 - Math.min(1, fix * 3)} halo={false}>{t.before}</SvgText><clipPath id={`tq-${i}`}><rect x={P.x + 20} y={y - 60} width={(tw + 24) * u} height={120} /></clipPath><g clipPath={`url(#tq-${i})`}><SvgText x={P.x + 34} y={y + 2} size={P.size} weight={700} mono anchor="start" fill={dark} halo={false}>{t.after}</SvgText></g>{u > 0 && u < 1 && <Pencil x={P.x + 40 + tw * u} y={y + 22 + 6 * Math.sin(f * 1.3)} s={0.66} />}</> : <SvgText x={P.x + 34} y={y + 2} size={P.size} weight={700} mono anchor="start" fill={dark} halo={false}>{t.after}</SvgText>}
          <WantIcon x={P.x + P.w - 66} y={y + P.h / 2 + 62} s={0.96} icon={t.icon} color={c.ink2} /><path d={`M ${P.x + 34} ${y + P.h / 2 + 44} h ${P.w - 190} M ${P.x + 34} ${y + P.h / 2 + 82} h ${(P.w - 190) * 0.62}`} stroke={mixHex(c.structure, c.activeHi, changed ? fix : 0)} strokeWidth={13} opacity={0.2 + 0.7 * (changed ? fix : 0)} {...ROUND} /></g>; })}
        {p.wants.map((w, i) => { const wrong = p.wrong.includes(i + 1), to = wrong ? 1 - toolOf(w) : toolOf(w); return trip(i, p.pickAt + i * 5, to, `a${i}`, wrong); })}{p.wrong.map((q, j) => trip(q - 1, p.againAt + 12 * j - 6, toolOf(p.wants[q - 1]), `b${q}`, false))}
        <SvgText x={G.claude.x} y={892} size={48} weight={700} fill={c.claudeText} opacity={ck} halo={false}>{p.claude.name}</SvgText>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
