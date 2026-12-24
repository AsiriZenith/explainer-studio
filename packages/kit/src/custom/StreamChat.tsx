// StreamChat: somebody on the left, a chat window on the right. An answer can come at once after a long wait (the clock counts), flow in word by word, or break off in the middle: then half of
// its drawing is missing too. The left top place holds one thing at a time: the clock, the streaming switch, or a card (a log, what the SDK does). An unfinished answer can run again.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { mixHex } from './color';
import { Check, ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Bubble, Person, toneOf } from './hotelThings';
import { SCHAT, answerLines, charsAt, heartAt, secondsAt, streamChatWindows, type ChatAct, type StreamChatProps } from './radioModel';
import { Heart, StopClock } from './radioThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => streamChatWindows(props as unknown as StreamChatProps);

export const StreamChat: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as StreamChatProps, f = useCurrentFrame(), c = usePalette(), P = SCHAT.panel, L = SCHAT.left, on = ramp(f, 0, 18, EASE.out);
  const cur = p.acts.reduce((b, a, i) => (f >= a.at ? i : b), 0), tone = p.people.find((x) => x.hair !== 'dev')?.tone ?? 'b', edgeQ = toneOf(c, tone);
  const act = (a: ChatAct, i: number) => {
    const k = ramp(f, a.at, 18, EASE.out) * (a.until !== undefined ? 1 - ramp(f, a.until, 12, EASE.swift) : 1); if (k <= 0.01) return null;
    const closed = a.closeAt !== undefined ? ramp(f, a.closeAt, 16, EASE.swift) : 0, q = ramp(f, a.ask.at, 14, EASE.out), qw = interWidth(a.ask.text, SCHAT.size, 600) + 64, qx = P.x + P.w - P.pad - qw, y0 = P.y + P.bar + 26, ay = y0 + SCHAT.askH + 26;
    const chars = charsAt(a, f), got = ramp(f, a.answer.at, 12, EASE.out), again = a.again && f >= a.again.at, bad = a.answer.failAt !== undefined && !again ? ramp(f, a.answer.failAt, 14, EASE.out) : 0, ok = a.ok ? ramp(f, a.ok.at, 14, EASE.out) : 0;
    let left = chars; const lines = answerLines(a.answer.text).map((l) => { const t = l.slice(0, Math.max(0, left)); left -= l.length + 1; return { t, end: left < 0 && left + l.length + 1 >= 0 }; });
    const x = P.x + P.pad, h = SCHAT.answer.h, top = ay + (h - lines.length * SCHAT.line) / 2, beat = a.beatAt !== undefined ? 1 + 0.07 * (bump(f, a.beatAt, 16) + bump(f, a.beatAt + 30, 16) + bump(f, a.beatAt + 60, 16)) : 1, fy = ay + h + 18, press = a.button ? bump(f, a.button.pressAt, 14) : 0;
    const lab = a.label && !(a.ok && f >= a.ok.at) ? { t: a.label.text, k: ramp(f, a.label.at, 14, EASE.out) * (again ? 1 - ramp(f, a.again!.at, 12, EASE.swift) : 1), is: 'fail' as const } : a.ok ? { t: a.ok.text, k: ok, is: 'ok' as const } : null;
    return (
      <g key={i} opacity={k * (1 - 0.85 * closed)} transform={a.photo ? `translate(${((1 - ramp(f, a.at, 22, EASE.out)) * 260).toFixed(1)} 0) rotate(${(-1.6 * ramp(f, a.at, 22, EASE.out)).toFixed(2)} ${P.x + P.w / 2} ${P.y + P.h / 2})` : undefined}>
        {a.photo && <><rect x={P.x - 4} y={P.y - 2} width={P.w + 8} height={P.h + 4} rx={12} fill={mixHex(c.ink, c.structure, 0.12)} /><rect x={P.x + 20} y={P.y + 22} width={P.w - 40} height={P.h - 44} rx={8} fill={c.surface} /></>}
        <g transform={a.photo ? `translate(${P.x + P.w / 2} ${P.y + P.h / 2}) scale(0.94) translate(${-P.x - P.w / 2} ${-P.y - P.h / 2 - 26})` : undefined}>
          <g opacity={q} transform={`translate(0 ${(1 - q) * 18})`}><rect x={qx} y={y0} width={qw} height={SCHAT.askH} rx={28} fill={mixHex(c.surface, edgeQ, 0.26)} /><SvgText x={qx + 32} y={y0 + SCHAT.askH / 2 + 1} size={SCHAT.size} weight={600} anchor="start" fill={c.ink} halo={false}>{a.ask.text}</SvgText></g>
          {q > 0.5 && got < 1 && <g opacity={(1 - got) * q} fill={c.ink2}>{[0, 1, 2].map((d) => <circle key={d} cx={x + 40 + d * 40} cy={ay + 50} r={11} opacity={0.35 + 0.65 * Math.max(0, Math.sin((f - d * 7) / 9))} />)}</g>}
          {got > 0.01 && <g opacity={got}>
            <rect x={x} y={ay} width={SCHAT.answer.w} height={h} rx={28} fill={mixHex(c.claudeSoft, c.surface, 0.5 * bad)} stroke={bad > 0.4 ? c.fail : ok > 0.4 ? c.ok : c.claude} strokeWidth={bad > 0.4 || ok > 0.4 ? 7 : 4} strokeDasharray={bad > 0.4 ? '20 14' : undefined} />
            {lines.map((l, j) => l.t && <SvgText key={j} x={x + 34} y={top + SCHAT.line * (j + 0.5) + 1} size={SCHAT.size} weight={600} anchor="start" fill={c.ink} halo={false}>{l.t}</SvgText>)}
            {lines.map((l, j) => l.end && l.t && a.answer.cut && !again && <path key={`e${j}`} d={`M ${x + 34 + interWidth(l.t, SCHAT.size, 600) + 14} ${top + SCHAT.line * j + 4} v ${SCHAT.line - 8}`} stroke={bad > 0.1 ? c.fail : c.ink2} strokeWidth={7} strokeDasharray="10 9" />)}
            <Heart id={`sch${i}`} x={x + SCHAT.answer.w - SCHAT.heart.w / 2 - 12} y={ay + h / 2 + 10} s={1.04} k={heartAt(a, chars)} broken={bad} ok={ok} beat={beat} />
            <Badge x={x + SCHAT.answer.w - 16} y={ay + 14} is={ok > 0 ? 'ok' : 'fail'} k={Math.max(bad, ok)} r={36} />
          </g>}
          {lab && lab.k > 0.01 && (() => { const tw = interWidth(lab.t, 42, 700) + 116; return <g opacity={lab.k} transform={`translate(${x} ${fy + (1 - lab.k) * 14})`}><rect width={tw} height={72} rx={36} fill={c.bg[2]} stroke={lab.is === 'ok' ? c.ok : c.fail} strokeWidth={5} strokeDasharray={lab.is === 'ok' ? undefined : '14 11'} />{lab.is === 'ok' ? <Check x={42} y={36} s={0.95} w={8} /> : <path d="M 32 26 l 20 20 M 52 26 l -20 20" stroke={c.fail} strokeWidth={8} {...ROUND} />}<SvgText x={78} y={37} size={42} weight={700} anchor="start" fill={c.ink} halo={false}>{lab.t}</SvgText></g>; })()}
          {a.button && (() => { const bk = ramp(f, a.button.at, 14, EASE.out) * (again ? 1 - ramp(f, a.again!.at, 12, EASE.swift) : 1), tw = interWidth(a.button.text, 42, 700) + 132, bx = x + SCHAT.answer.w - tw / 2; return bk <= 0.01 ? null : <g opacity={bk} transform={`translate(${bx} ${fy + 36}) scale(${(1 - 0.08 * press).toFixed(3)})`}><rect x={-tw / 2} y={-36} width={tw} height={72} rx={22} fill={mixHex(c.activeSoft, c.active, 0.25 + 0.5 * press)} stroke={c.active} strokeWidth={5} /><path d="M 16 -10 a 19 19 0 1 0 3 14 M 18 -22 v 13 h -13" transform={`translate(${-tw / 2 + 44} 2)`} fill="none" stroke={c.ink} strokeWidth={6} {...ROUND} /><SvgText x={-tw / 2 + 84} y={1} size={42} weight={700} anchor="start" fill={c.ink} halo={false}>{a.button.text}</SvgText></g>; })()}
        </g>
      </g>
    );
  };
  const a = p.acts[cur], shut = a.closeAt !== undefined && f >= a.closeAt ? ramp(f, a.closeAt, 18, EASE.swift) : 0, photo = a.photo ? ramp(f, a.at, 16, EASE.out) : 0, card = p.card, ck = card ? inOut(f, card.at, card.until) : 0, tg = p.toggle, tk = tg ? inOut(f, tg.at, tg.until) : 0, tOn = tg ? ramp(f, tg.onAt, 14, EASE.smooth) : 0;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on * (1 - 0.8 * photo) * (1 - 0.6 * shut)}>
          <rect x={P.x} y={P.y} width={P.w} height={P.h} rx={30} fill={c.surface} stroke={c.structure} strokeWidth={5} /><path d={`M ${P.x} ${P.y + P.bar} h ${P.w}`} stroke={c.structure} strokeWidth={5} />
          <SvgText x={P.x + P.pad} y={P.y + P.bar / 2 + 1} size={42} weight={700} anchor="start" fill={c.ink} halo={false}>{p.title}</SvgText>
          {p.claude && (() => { const tw = interWidth(p.claude, 36, 700) + 44; return <g transform={`translate(${P.x + P.w - 104 - tw} ${P.y + P.bar / 2})`}><rect y={-30} width={tw} height={60} rx={20} fill={c.claudeSoft} stroke={c.claude} strokeWidth={4} /><SvgText x={tw / 2} y={1} size={36} weight={700} fill={c.claudeText} halo={false}>{p.claude}</SvgText></g>; })()}
          <path d={`M ${P.x + P.w - 66} ${P.y + 32} l 28 28 m 0 -28 l -28 28`} stroke={mixHex(c.ink2, c.ink, shut)} strokeWidth={7 + 4 * shut} {...ROUND} />
        </g>
        {p.acts.map(act)}
        {p.acts.map((x, i) => x.clock && <StopClock key={i} x={L.cx} y={SCHAT.top.y} r={SCHAT.clock.r} size={SCHAT.clock.size} sec={secondsAt(x.clock, f)} max={x.clock.marks[x.clock.marks.length - 1].s} k={inOut(f, x.clock.at, x.clock.until)} />)}
        {tg && tk > 0.01 && <g opacity={tk} transform={`translate(${L.cx} ${SCHAT.top.y})`}><SvgText x={0} y={-76} size={56} weight={700} fill={mixHex(c.ink2, c.ink, tOn)} halo={false}>{tg.text}</SvgText><rect x={-115} y={-28} width={230} height={116} rx={58} fill={mixHex(c.soft, c.active, 0.75 * tOn)} stroke={mixHex(c.ink3, c.activeHi, tOn)} strokeWidth={6} /><circle cx={lerp(-57, 57, tOn)} cy={30} r={43} fill={c.ink} /></g>}
        {card && ck > 0.01 && (() => { const C = SCHAT.card, rows = card.rows.length, t = card.title ? 74 : 0, rh = (C.h - t) / rows; return (
          <g opacity={ck} transform={`translate(0 ${(1 - ck) * -20})`}>
            <rect x={L.x} y={C.y} width={L.w} height={C.h} rx={24} fill={c.surface} stroke={c.structure} strokeWidth={5} />{card.title && <><SvgText x={L.x + C.pad} y={C.y + 38} size={40} weight={600} mono anchor="start" fill={c.ink2} halo={false}>{card.title}</SvgText><path d={`M ${L.x} ${C.y + t} h ${L.w}`} stroke={c.structure} strokeWidth={4} opacity={0.6} /></>}
            {card.rows.map((r, i) => { const y = C.y + t + rh * (i + 0.5), k = ramp(f, r.at, 14, EASE.out), v = ramp(f, r.valueAt, 14, EASE.out), hot = bump(f, r.valueAt, 50); return <g key={i}><SvgText x={L.x + C.pad} y={y} size={C.size} weight={600} anchor="start" fill={c.ink} opacity={k} halo={false}>{r.key}</SvgText><SvgText x={L.x + L.w - C.pad - (r.is === 'ok' ? 58 : 0)} y={y} size={C.size} weight={700} anchor="end" fill={r.is === 'active' ? c.activeHi : mixHex(c.ink, c.ok, r.is === 'ok' ? 0.4 : hot)} opacity={v} halo={false}>{r.value}</SvgText>{r.is === 'ok' && <g opacity={v}><Check x={L.x + L.w - C.pad - 24} y={y} s={0.95} w={8} /></g>}{i > 0 && <path d={`M ${L.x + C.pad} ${C.y + t + rh * i} h ${L.w - 2 * C.pad}`} stroke={c.structure} strokeWidth={3} opacity={0.4 * k} />}</g>; })}
          </g>
        ); })()}
        {p.people.map((x, i) => {
          const k = inOut(f, x.at, x.until), m = x.moods.reduce((b, q, j) => (f >= q.at ? j : b), -1), prev = m > 0 ? x.moods[m - 1].happy : 0.4, happy = m < 0 ? 0.4 : lerp(prev, x.moods[m].happy, ramp(f, x.moods[m].at, 16, EASE.out)), fr = x.friends ? inOut(f, x.friends.at, x.friends.until) : 0, away = x.until !== undefined ? ramp(f, x.until, 14, EASE.swift) : 0, S = SCHAT.person;
          const says = x.says && f >= x.says.at ? <Bubble x={L.cx} y={SCHAT.top.y} w={interWidth(x.says.text, 50, 700) + 70} h={110} k={inOut(f, x.says.at, x.says.until)} lines={[x.says.text]} size={50} line={56} by="guest" tone={x.tone} tail={{ x: L.cx + 24, y: S.y - 158 }} /> : null;
          return k <= 0.01 ? null : <g key={i} opacity={k} transform={`translate(${((1 - ramp(f, x.at, 22, EASE.out)) * -140 - away * 160).toFixed(1)} 0)`}>
            {fr > 0.01 && [-1, 1].map((d) => <Person key={d} x={L.cx + d * lerp(120, 218, fr)} y={S.y + 60} s={0.84} hair={d < 0 ? 'short' : 'long'} tone={d < 0 ? 'a' : 'n'} happy={1} opacity={fr} />)}
            <Person x={L.cx} y={S.y} s={S.s} hair={x.hair} tone={x.tone} happy={happy} /><SvgText x={L.cx} y={S.y + 188} size={46} weight={700} fill={c.ink} halo={false}>{x.name}</SvgText>{says}
          </g>;
        })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
