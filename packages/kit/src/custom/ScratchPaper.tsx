// ScratchPaper: a person at a table gets a question, writes on scratch paper, answers. On a word the person becomes a language model (neutral) or Claude (orange),
// and the paper gets its real name. The writing can be crossed out, disappear (the block arrives empty) and come back as a summary.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { FONT, EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { monoWidth } from '../theme/textWidth';
import { mixHex } from './color';
import { Check, Cross, ROUND, bump, inOut, lerp } from './flowShared';
import { ANSWER, DESK_Y, NEAR, SHEET, SLIDE, WHO, WRITE_F, answerLines, nameLines, scratchWindows, sheetType, type ScratchPaperProps, type Who } from './scratchModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => scratchWindows(props as unknown as ScratchPaperProps);

const Figure: React.FC<{ p: ScratchPaperProps; f: number; writing: number }> = ({ p, f, writing }) => {
  const c = usePalette(), w = p.who, k = ramp(f, w.at, 20, EASE.out), m = w.then ? ramp(f, w.then.at, 24, EASE.smooth) : 0, robot = (x: Who) => (x === 'friend' ? 0 : 1), orange = (x: Who) => (x === 'claude' ? 1 : 0);
  const r = lerp(robot(w.kind), w.then ? robot(w.then.kind) : robot(w.kind), m), o = lerp(orange(w.kind), w.then ? orange(w.then.kind) : orange(w.kind), m), line = mixHex(mixHex(c.ink, c.structure, r), c.claude, o), fill = mixHex(c.soft, c.claudeSoft, o), text = mixHex(c.ink, c.claudeText, o);
  const x = WHO.x, y = WHO.head, think = Math.max(0, ...p.thinks.map((a) => bump(f, a, 60))), hot = Math.max(0, ...p.pulses.filter((q) => q.part === 'who').map((q) => bump(f, q.at, 44))), blink = f % 97 > 92 ? 0.15 : 1, look = 9 * writing, nod = 6 * writing;
  return k <= 0.01 ? null : (
    <g opacity={k} transform={`translate(0 ${(1 - k) * 40})`}>
      {[0, 1, 2].map((j) => <circle key={j} cx={x + 132 + j * 36} cy={y - 44 - j * 27} r={9 + j * 5} fill={line} opacity={think * (0.35 + 0.65 * Math.max(0, Math.sin(f * 0.2 - j * 0.9)))} />)}
      <g stroke={mixHex(line, c.activeHi, hot)} strokeWidth={6} {...ROUND}>
        <rect x={x - 34} y={y + 90} width={68} height={90} fill={fill} />
        <path d={`M ${x - 165} ${DESK_Y} V ${lerp(660, 582, r)} Q ${x - 165} ${lerp(570, 552, r)} ${x - lerp(80, 130, r)} ${lerp(566, 550, r)} H ${x + lerp(80, 130, r)} Q ${x + 165} ${lerp(570, 552, r)} ${x + 165} ${lerp(660, 582, r)} V ${DESK_Y} Z`} fill={fill} />
        <g transform={`translate(${nod} ${nod})`}>
          <rect x={x - 100} y={y - 70} width={200} height={lerp(204, 180, r)} rx={lerp(100, 42, r)} fill={fill} />
          {r < 0.99 && <path d={`M ${x - 98} ${y + 16} C ${x - 104} ${y - 96} ${x + 104} ${y - 96} ${x + 98} ${y + 16} C ${x + 60} ${y - 40} ${x - 30} ${y - 10} ${x - 98} ${y + 16} Z`} fill={line} opacity={1 - r} />}
          {r > 0.01 && <g opacity={r}><path d={`M ${x} ${y - 70} v -14`} /><circle cx={x} cy={y - 94} r={11} fill={fill} /></g>}
          {[-40, 40].map((d) => <g key={d} transform={`translate(${x + d + look} ${y + 40 + look * 0.6})`} stroke="none"><ellipse rx={12} ry={12 * blink} fill={line} /></g>)}
          <path d={`M ${x - 24 + look} ${y + 82} q 24 14 48 0`} fill="none" />
        </g>
      </g>
      {[{ n: w.name, o: 1 - m, dy: -14 * m }, { n: w.then?.name, o: m, dy: 14 * (1 - m) }].map((q, i) => q.n && q.o > 0.01 ? nameLines(q.n).map((t, j, all) => <SvgText key={`${i}-${j}`} x={x} y={lerp(716, 690, r) + (j - (all.length - 1) / 2) * WHO.line + q.dy} size={WHO.size} weight={700} fill={text} opacity={q.o} halo={false}>{t}</SvgText>) : null)}
    </g>
  );
};

export const ScratchPaper: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ScratchPaperProps, f = useCurrentFrame(), c = usePalette(), S = SHEET, A = ANSWER, paper = mixHex(c.ink, c.structure, 0.1), dark = c.bg[2];
  const sheet = p.sheets.filter((s) => f >= s.at && (s.outAt === undefined || f < s.outAt + SLIDE)).at(-1), cur = sheet?.lines.filter((l) => f >= l.at && f < l.at + WRITE_F + 10).at(-1), writing = cur ? Math.min(1, (f - cur.at) / 5) * (1 - ramp(f, cur.at + WRITE_F, 10, EASE.linear)) : 0;
  const claude = p.who.kind === 'claude' || (p.who.then?.kind === 'claude' && f >= p.who.then.at), edge = claude ? c.claude : c.structure, soft = claude ? c.claudeSoft : c.surface, pulse = (part: string) => Math.max(0, ...p.pulses.filter((q) => q.part === part).map((q) => bump(f, q.at, 44)));
  const ans = p.answers.filter((a) => f >= a.at).at(-1), aOut = ans?.until !== undefined ? 1 - ramp(f, ans.until, 12, EASE.swift) : 1, aHot = pulse('answer'), nm = p.answerNameThen ? ramp(f, p.answerNameThen.at, 18, EASE.smooth) : 0, fr = p.frame ? ramp(f, p.frame.at, 20, EASE.out) : 0;
  const near = p.sheets.length ? 1 - Math.max(0, ...p.sheets.map((s) => ramp(f, s.at - 14, 24, EASE.smooth) * (s.outAt === undefined ? 1 : 1 - ramp(f, s.outAt + 10, 26, EASE.smooth)))) : 0, T = sheet ? sheetType(sheet) : { size: 40, line: 92 }, LS = T.size, rules = Math.ceil((S.h - S.top - 60) / T.line);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: ramp(f, 0, 18, EASE.out) }}>
        {fr > 0.01 && <g opacity={fr}><rect x={S.x - 40} y={158} width={1856 - S.x + 40} height={DESK_Y - 158 - 4} rx={30} fill="none" stroke={c.claude} strokeWidth={5} strokeDasharray="4 14" strokeLinecap="round" /><SvgText x={1826} y={204} size={44} weight={700} mono anchor="end" fill={c.claudeText} halo={false}>{p.frame!.text}</SvgText></g>}
        <Figure p={p} f={f} writing={writing} />
        <path d={`M 60 ${DESK_Y} H 1860`} stroke={c.ink3} strokeWidth={8} {...ROUND} />
        {p.asks.map((a, i) => { const o = f >= a.at ? inOut(f, a.at, a.until) : 0; return o <= 0.01 ? null : <g key={i} opacity={o} transform={`translate(0 ${(1 - ramp(f, a.at, 16, EASE.out)) * -20})`}><rect x={76} y={164} width={460} height={98} rx={28} fill={c.user} stroke={c.active} strokeWidth={4} /><path d="M 270 262 l 30 26 l 30 -26" fill={c.user} stroke={c.active} strokeWidth={4} {...ROUND} /><SvgText x={306} y={215} size={52} weight={700} fill={c.ink} halo={false}>{a.text}</SvgText></g>; })}
        {sheet && (() => {
          const s = sheet, k = ramp(f, s.at, SLIDE, EASE.out), out = s.outAt !== undefined ? ramp(f, s.outAt, SLIDE, EASE.swift) : 0, blank = s.blankAt !== undefined ? ramp(f, s.blankAt, 24, EASE.smooth) : 0, sum = s.summary ? ramp(f, s.summary.at, 16, EASE.out) : 0, hot = pulse('sheet'), nk = s.name ? ramp(f, s.nameAt ?? s.at, 16, EASE.out) : 0;
          return (
            <g opacity={Math.min(1, k * 1.3) * (1 - out)} transform={`translate(${-0 + out * 260} ${(1 - k) * 160 + out * 420}) rotate(${(-1.2 * k + 9 * out).toFixed(2)} ${S.x + S.w / 2} ${S.y + S.h / 2})`}>
              <rect x={S.x + 10} y={S.y + 12} width={S.w} height={S.h} rx={14} fill={c.bg[2]} opacity={0.5} />
              <rect x={S.x} y={S.y} width={S.w} height={S.h} rx={14} fill={paper} stroke={mixHex(paper, c.active, hot)} strokeWidth={9} />
              {Array.from({ length: rules }, (_, j) => <path key={j} d={`M ${S.x + 28} ${S.y + S.top + 34 + j * T.line} h ${S.w - 56}`} stroke={dark} strokeWidth={3} opacity={0.13} />)}
              {s.name && nk > 0.01 && <SvgText x={S.x + 34} y={S.y + 54} size={48} weight={700} mono anchor="start" fill={dark} opacity={nk} halo={false}>{s.name}</SvgText>}
              {s.lines.map((l, j) => {
                if (f < l.at) return null;
                const w = monoWidth(l.text, LS), t = ramp(f, l.at, WRITE_F, EASE.linear), y = S.y + S.top + j * T.line, st = l.strikeAt !== undefined ? ramp(f, l.strikeAt, 14, EASE.out) : 0, ok = l.okAt !== undefined ? ramp(f, l.okAt, 14, EASE.out) : 0, id = `sp${p.sheets.indexOf(s)}-${j}`;
                return (
                  <g key={j} opacity={1 - blank}>
                    <clipPath id={id}><rect x={S.x + 30} y={y - 40} width={w * t + 4} height={80} /></clipPath>
                    <text x={S.x + 34} y={y} fontSize={LS} fontWeight={600} fontFamily={FONT.mono} dominantBaseline="central" fill={dark} opacity={1 - 0.45 * st} clipPath={`url(#${id})`}>{l.text}</text>
                    {st > 0.01 && <><path d={`M ${S.x + 30} ${y} h ${w * st}`} stroke={mixHex(c.fail, dark, 0.25)} strokeWidth={7} {...ROUND} /><g opacity={st}><Cross x={S.x + w + 74} y={y} s={1} w={9} color={mixHex(c.fail, dark, 0.25)} /></g></>}
                    {ok > 0.01 && <g opacity={ok}><Check x={S.x + w + 74} y={y} s={1.05} w={9} color={mixHex(c.active, dark, 0.45)} /></g>}
                  </g>
                );
              })}
              {blank > 0.01 && s.blankText && <g opacity={blank * (1 - sum)}><SvgText x={S.x + S.w / 2} y={S.y + S.h / 2} size={52} weight={700} mono fill={dark} halo={false}>{s.blankText}</SvgText></g>}
              {s.summary && sum > 0.01 && s.summary.lines.map((t, j) => <SvgText key={j} x={S.x + 34} y={S.y + S.top + j * T.line} size={LS} weight={600} mono anchor="start" fill={dark} opacity={ramp(f, s.summary!.at + j * 8, 16, EASE.out)} halo={false}>{t}</SvgText>)}
              {cur && writing > 0.01 && (() => { const j = s.lines.indexOf(cur), t = ramp(f, cur.at, WRITE_F, EASE.linear), x = S.x + 36 + monoWidth(cur.text, LS) * t, y = S.y + S.top + 18 + j * T.line + 4 * Math.sin(f * 1.7); return <g opacity={writing} transform={`translate(${x} ${y}) rotate(38)`} stroke={dark} strokeWidth={4} {...ROUND}><path d="M 0 0 L -13 -30 H 13 Z" fill={paper} /><rect x={-13} y={-150} width={26} height={120} fill={c.active} /></g>; })()}
            </g>
          );
        })()}
        <g transform={`translate(${-NEAR * near} 0)`}>
        <SvgText x={A.x + 6} y={A.y - 40} size={46} weight={700} mono={nm > 0.5 && p.answerNameThen !== undefined} anchor="start" fill={claude ? c.claudeText : c.ink2} opacity={nm > 0 && nm < 1 ? Math.abs(nm * 2 - 1) : 1} halo={false}>{nm > 0.5 ? p.answerNameThen!.name : p.answerName}</SvgText>
        {(() => { const mark = ans?.markAt !== undefined ? ramp(f, ans.markAt, 14, EASE.out) * aOut : 0, bad = ans?.is === 'fail' && mark > 0.3, l = ans ? answerLines(ans) : null; let word = 0; return (
          <g>
            <rect x={A.x} y={A.y} width={A.w} height={A.h} rx={28} fill={soft} stroke={bad ? c.fail : ans?.is === 'ok' && mark > 0.3 ? c.ok : mixHex(edge, c.activeHi, aHot)} strokeWidth={6} strokeDasharray={bad ? '18 13' : undefined} />
            {!ans || aOut < 0.01 ? <SvgText x={A.x + A.w / 2} y={A.y + A.h / 2} size={90} weight={700} fill={c.ink3} halo={false}>?</SvgText> : null}
            {ans && l && aOut > 0.01 && l.lines.map((t, j) => {
              const y = A.y + A.h / 2 + (j - (l.lines.length - 1) / 2) * (l.size * 1.3), k = ramp(f, ans.at, 16, EASE.out);
              if (!ans.pieces) return <SvgText key={j} x={A.x + 40} y={y + (1 - k) * 14} size={l.size} weight={700} anchor="start" fill={c.ink} opacity={k * aOut} halo={false}>{t}</SvgText>;
              const words = t.split(' ').map((x) => ({ x, k: ramp(f, ans.at + word++ * ans.every, 12, EASE.out) }));
              return <text key={j} x={A.x + 40} y={y} fontSize={l.size} fontWeight={700} fontFamily={FONT.sans} dominantBaseline="central" fill={c.ink} opacity={aOut}>{words.map((q, n) => <tspan key={n} fillOpacity={q.k}>{(n ? ' ' : '') + q.x}</tspan>)}</text>;
            })}
            {ans && mark > 0.01 && <g opacity={mark}>{ans.is === 'fail' ? <Cross x={A.x + A.w - 58} y={A.y + A.h / 2} s={1.4} w={10} /> : <Check x={A.x + A.w - 60} y={A.y + A.h / 2} s={1.35} w={10} />}</g>}
          </g>); })()}
        </g>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
