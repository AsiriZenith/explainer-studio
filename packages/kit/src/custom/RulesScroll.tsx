// RulesScroll: an office. Claude reads and changes code; a sheet with ten rules hangs on the wall and three things work; every mistake adds a rule, the months fly by, the sheet runs over the floor; one ✓ after the other goes away; a banner in capital letters does not help.
import React from 'react';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { RunBot } from './errandThings';
import { ROUND, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { SHEET, TEAM, countAt, monthAt, scrollWindows, sheetParts, type RulesScrollProps } from './sitterModel';
import { OfficeWall, RuleSheet, useBeat } from './sitterThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => scrollWindows(props as unknown as RulesScrollProps);
const CODE = [[0, 0.5], [0, 0.72], [1, 0.6], [1, 0.8], [2, 0.44], [0, 0.56]];

export const RulesScroll: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as RulesScrollProps, { f, on, glow, sm } = useBeat(), c = usePalette(), cream = creamOf(c), P = TEAM.panel, C = TEAM.cal, B = TEAM.bot, Q = TEAM.person;
  const drop = sm(p.sheet.at, 30), n = f < p.count.at ? p.count.from * drop : countAt(p.count, f), parts = sheetParts(n), running = f >= p.count.at && f < p.count.until, list = on(p.sheet.linesAt - 6), read = Math.min(1, Math.max(0, (f - p.readAt) / 42)), change = sm(p.changeAt, 18), lost = p.checks.filter((q) => f >= q.lostAt).length;
  const month = monthAt({ from: p.months.from, to: p.months.to, at: p.count.at, until: p.count.until }, f), adds = [...p.mistakes.map((m) => m.addAt), ...(p.count.until > p.count.at ? [p.count.at + 14, p.count.at + 34, p.count.at + 52] : [])], arm = Math.max(0.2, ...adds.map((a) => glow(a, 36))), shake = p.mistakes.reduce((q, m) => q + glow(m.at, 26) * Math.sin(f * 1.4) * 5, 0), shout = on(p.shout.at, 14), fail = on(p.shout.failAt), w = interWidth(p.shout.text, TEAM.shout.size, 700) + 100, more = on(p.moreAt);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on(p.at, 20)}><OfficeWall />
          <RuleSheet n={n} title={p.title} hot={Math.max(running ? 0.8 : 0, ...p.mistakes.map((m) => glow(m.addAt + 16, 40)), 0.7 * glow(p.moreAt, 60))} dull={lost / 3} />
          {/* the calendar and the number of lines */}
          <g opacity={on(p.sheet.linesAt - 34)} transform={`translate(0 ${(-20 * (1 - on(p.sheet.linesAt - 34))).toFixed(1)})`} {...ROUND}><rect x={C.x} y={C.y} width={C.w} height={C.h} rx={22} fill={c.surface} stroke={mixHex(c.structure, c.activeHi, running ? 1 : glow(p.sheet.linesAt))} strokeWidth={7} /><path d={`M ${C.x + 4} ${C.y + 78} H ${C.x + C.w - 4}`} stroke={c.structure} strokeWidth={6} />{[0.22, 0.78].map((q) => <path key={q} d={`M ${C.x + C.w * q} ${C.y - 16} v 34`} stroke={c.ink2} strokeWidth={11} />)}</g>
          <g opacity={on(p.sheet.linesAt - 34)}><SvgText x={C.x + C.w / 2} y={C.y + 46} size={50} weight={700} fill={cream} halo={false}>{month}</SvgText><SvgText x={C.x + C.w / 2} y={C.y + 162} size={88} weight={800} fill={running || more > 0.5 ? c.activeHi : c.ink} opacity={list} halo={false}>{`${Math.round(n)} lines`}</SvgText></g>
          <Walker x={Q.x} y={SHEET.floor + 12} s={Q.s} hair="long" tone="a" side={-1} arm={arm} happy={lerp(0.7, -0.5, Math.max(lost / 3, fail))} />
          {adds.map((a, i) => { const t = sm(a, 22); return f < a || t >= 1 ? null : <rect key={i} x={lerp(700, 420, t) - 70} y={lerp(560, SHEET.y + parts.wall - 40, t) - 50 * Math.sin(Math.PI * t) - 17} width={140} height={34} rx={8} fill={mixHex(cream, c.active, 0.45)} stroke={c.activeHi} strokeWidth={5} />; })}
          {/* first the code that Claude works on, then the things that work */}
          <g opacity={on(p.at + 12)}><rect x={P.x} y={P.y} width={P.w} height={P.h} rx={26} fill={c.surface} stroke={mixHex(c.structure, c.activeHi, Math.max(glow(p.readAt, 50), glow(p.changeAt, 40)))} strokeWidth={7} /></g>
          <g opacity={on(p.at + 12) * (1 - list)}>{f >= p.readAt && read < 1 && <rect x={P.x + 20} y={P.y + 22 + read * 5 * 52} width={P.w - 40} height={48} rx={10} fill={c.active} opacity={0.35} />}{CODE.map(([ind, len], i) => { const mine = i === 3 ? change : 0; return <path key={i} d={`M ${P.x + 44 + ind * 44} ${P.y + 46 + i * 52} h ${(P.w - 190) * lerp(len, 0.52, mine)}`} stroke={mine > 0.5 ? c.activeHi : [c.code.keyword, c.code.string, c.ink2][i % 3]} strokeWidth={17} opacity={mine > 0.5 ? 1 : 0.75} {...ROUND} />; })}</g>
          <g opacity={list}>{p.checks.map((q, i) => { const y = P.y + 72 + i * P.row, gone = on(q.lostAt, 22), ok = on(q.okAt); return <g key={q.text}><SvgText x={P.x + 118} y={y + 2} size={P.size} weight={700} anchor="start" fill={mixHex(c.ink, c.ink3, gone)} halo={false}>{q.text}</SvgText><g opacity={1 - gone}><Badge x={P.x + 64} y={y} is="ok" k={ok} r={36} /></g>{gone > 0.01 && <g opacity={gone}><circle cx={P.x + 64} cy={y} r={32} fill="none" stroke={c.ink3} strokeWidth={6} strokeDasharray="12 10" /><SvgText x={P.x + 64} y={y + 3} size={44} weight={800} fill={c.ink2} halo={false}>?</SvgText></g>}</g>; })}</g>
          <RunBot x={B.x + shake} y={SHEET.floor + 10} s={B.s} look={f < p.sheet.at ? -0.6 : -1.4} worry={Math.max(lost > 0 ? 1 : 0, ...p.mistakes.map((m) => glow(m.at, 40)))} />
          {p.mistakes.map((m, i) => <Badge key={i} x={B.x + 124} y={556} is="fail" k={on(m.at, 8) * (1 - on(m.addAt + 24))} r={42} />)}
          {shout > 0.01 && <g opacity={shout} transform={`translate(${TEAM.shout.x} ${TEAM.shout.y}) rotate(-3) scale(${lerp(1.18, 1, shout).toFixed(3)})`}><rect x={-w / 2} y={-TEAM.shout.h / 2} width={w} height={TEAM.shout.h} rx={16} fill={fail > 0.5 ? mixHex(c.bg[2], c.fail, 0.3) : cream} stroke={fail > 0.5 ? c.fail : c.activeHi} strokeWidth={9} strokeDasharray={fail > 0.5 ? '28 18' : undefined} /><SvgText x={0} y={4} size={TEAM.shout.size} weight={800} fill={fail > 0.5 ? c.ink : c.bg[2]} halo={false}>{p.shout.text}</SvgText><Badge x={w / 2 - 6} y={-TEAM.shout.h / 2 + 4} is="fail" k={fail} r={48} /></g>}
        </g>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
