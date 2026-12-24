// GradeDesk: a teacher, thirty essays and one long rule book, seen from above. First the book is opened, read and closed for every essay; then it is read once and stays open.
// On their words the names change: rule book, essays and teacher become the handbook, the questions and Claude.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { GRADE, gradeState, gradeWindows, type GradeDeskProps } from './cachingModel';
import { mixHex } from './color';
import { OpenBook, Sheet } from './deskThings';
import { Check, ROUND, bump, lerp } from './flowShared';
import { interWidth } from '../theme/textWidth';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => gradeWindows(props as unknown as GradeDeskProps);

const Name: React.FC<{ x: number; y: number; f: number; n: { name: string; at: number; then?: { name: string; at: number } }; size?: number; to?: string; from?: string }> = ({ x, y, f, n, size = 42, to, from }) => {
  const c = usePalette(), k = n.then ? ramp(f, n.then.at, 20, EASE.smooth) : 0, o = ramp(f, n.at, 16, EASE.out);
  return <>{k < 1 && <SvgText x={x} y={y - 14 * k} size={size} weight={700} fill={from ?? c.ink} opacity={o * (1 - k)} halo={false}>{n.name}</SvgText>}{n.then && k > 0.01 && <SvgText x={x} y={y + 14 * (1 - k)} size={size} weight={700} fill={to ?? c.activeHi} opacity={k} halo={false}>{n.then.name}</SvgText>}</>;
};

export const GradeDesk: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as GradeDeskProps, f = useCurrentFrame(), c = usePalette(), G = GRADE, D = G.desk, st = gradeState(p, f), k = ramp(f, 0, 20, EASE.out), hk = ramp(f, p.helper.at, 20, EASE.out), m = p.helper.then ? ramp(f, p.helper.then.at, 22, EASE.smooth) : 0;
  const E = G.essay, left = p.count - st.done - (p.next && f >= p.next.at ? 1 : 0), pileK = ramp(f, p.pile.at, 14, EASE.out), bookK = ramp(f, p.book.at, 20, EASE.out), hl = mixHex(c.ink, c.claude, m), hf = mixHex(c.soft, c.claudeSoft, m), hx = G.head.x, hy = G.head.y;
  const stay = p.once.stay ? ramp(f, p.once.stay.at, 16, EASE.out) : 0, keep = p.keep ? ramp(f, p.keep.at, 18, EASE.out) : 0, bookHot = Math.max(0.6 * stay, keep, p.next ? bump(f, p.next.sameAt, 50) : 0), again = f >= p.again.at && f < p.once.openAt - 24, no = f >= p.noAt ? ramp(f, p.noAt, 24, EASE.out) * (1 - ramp(f, p.once.openAt - 24, 12, EASE.swift)) : 0;
  // the essay that is being graded: from the pile to the slot, then to the done pile
  const trip = (t: number, len: number) => { const a = ramp(t, 0, len, EASE.smooth), b = ramp(t, len + 10, len, EASE.smooth); return { x: b > 0 ? lerp(G.slot.x, G.done.x, b) : lerp(G.pile.x, G.slot.x, a), mark: ramp(t, len, 8, EASE.out) }; };
  let active: { x: number; mark: number } | null = null;
  if (f >= p.first.gradeAt && f < p.first.gradeAt + 2 * G.slide + 10) active = trip(f - p.first.gradeAt, G.slide);
  else if (again && f < p.again.at + p.again.over) active = { x: G.slot.x, mark: 0 };
  const run = f >= p.once.gradeAt && st.done < (p.next ? p.count - 1 : p.count), phase = run ? ((f - p.once.gradeAt) % p.once.every) / p.once.every : 0;
  const nx = p.next, nk = nx ? ramp(f, nx.at, 26, EASE.smooth) : 0, go = nx ? ramp(f, nx.goAt, 26, EASE.smooth) : 0, same = nx ? ramp(f, nx.sameAt, 16, EASE.out) : 0, cSize = 60, cText = `${p.readText} ${st.read}×`, B = G.book;
  /** the finished essays and their count leave when Claude takes over: the next thing is a new story */ const old = p.next && p.helper.then ? 1 - m : 1;
  const pile = (x: number, n: number, mark: number, o: number) => <g opacity={o}>{Array.from({ length: Math.min(12, Math.ceil(n / 2.5)) }, (_, i) => <Sheet key={i} x={x - i * 2.4} y={G.pile.y - i * G.sheet} w={E.w} h={E.h} seed={i} tilt={(((i * 37) % 7) - 3) * 0.5} mark={i === Math.min(12, Math.ceil(n / 2.5)) - 1 ? mark : 0} />)}</g>;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {hk > 0.01 && <g opacity={hk} transform={`translate(0 ${(1 - hk) * -30})`} stroke={hl} strokeWidth={6} {...ROUND}>
          <rect x={hx - 150} y={hy + 32} width={300} height={104} rx={lerp(48, 26, m)} fill={hf} /><rect x={hx - 48} y={hy - 46} width={96} height={86} rx={lerp(46, 22, m)} fill={hf} />
          <path d={`M ${hx - 46} ${hy - 6} Q ${hx - 44} ${hy - 50} ${hx} ${hy - 46} Q ${hx + 44} ${hy - 50} ${hx + 46} ${hy - 6} Q ${hx} ${hy - 26} ${hx - 46} ${hy - 6} Z`} fill={hl} strokeWidth={3} opacity={1 - m} />
          {m > 0.01 && <g opacity={m}><path d={`M ${hx} ${hy - 46} v -14`} fill="none" /><circle cx={hx} cy={hy - 64} r={6} fill={hl} stroke="none" /><circle cx={hx - 19} cy={hy - 4} r={7} fill={hl} stroke="none" /><circle cx={hx + 19} cy={hy - 4} r={7} fill={hl} stroke="none" /></g>}
        </g>}
        <g opacity={k} transform={`translate(0 ${(1 - k) * 40})`}>
          <rect x={D.x} y={D.y} width={D.w} height={D.h} rx={24} fill={c.surface} stroke={c.structure} strokeWidth={7} />
        </g>
        <Name x={hx} y={hy + 88} f={f} n={p.helper} size={40} to={c.claudeText} />
        {pileK > 0.01 && pile(G.pile.x, left, 0, pileK)}
        {st.done > 0 && old > 0.01 && pile(G.done.x, st.done, 1, old)}
        {bookK > 0.01 && <g opacity={bookK} transform={`translate(0 ${(1 - bookK) * -60})`}>
          {bookHot > 0.01 && <rect x={B.x - B.w - 26} y={D.y + 12} width={2 * B.w + 52} height={B.y + B.h / 2 + 24 - D.y - 12} rx={24} fill={c.activeSoft} stroke={c.active} strokeWidth={5} opacity={bookHot * (st.fresh ? 1 : 0)} />}
          <OpenBook x={B.x} y={B.y} w={B.w} h={B.h} open={st.open} page={st.page} hot={bookHot} />
        </g>}
        {active && <Sheet x={active.x} y={G.slot.y} w={E.w} h={E.h} seed={2} mark={active.mark} />}
        {run && <Sheet x={phase < 0.5 ? lerp(G.pile.x, G.slot.x, EASE.smooth(phase * 2)) : lerp(G.slot.x, G.done.x, EASE.smooth(phase * 2 - 1))} y={G.slot.y} w={E.w} h={E.h} seed={st.done} mark={phase > 0.42 ? 1 : 0} />}
        {nx && nk > 0.01 && <g><Sheet x={lerp(G.pile.x, G.slot.x, nk)} y={G.slot.y} w={E.w} h={E.h} seed={4} hot={same} mark={go} />{same > 0.01 && <path d={`M ${B.x + B.w - 40} ${B.y + 130} H ${lerp(B.x + B.w - 40, G.slot.x - E.w / 2 - 26, go)}`} stroke={c.active} strokeWidth={12} {...ROUND} opacity={go > 0.01 ? 1 : 0} />}{go > 0.6 && <path d={`M ${G.slot.x - E.w / 2 - 48} ${B.y + 108} l 24 22 l -24 22`} fill="none" stroke={c.active} strokeWidth={12} {...ROUND} opacity={(go - 0.6) / 0.4} />}</g>}
        <Name x={lerp(G.pile.x, G.slot.x, nk)} y={G.label} f={f} n={p.pile} /><Name x={B.x} y={G.label} f={f} n={p.book} />
        {p.once.stay && stay > 0.01 && <g opacity={stay * (1 - (p.keep ? ramp(f, p.keep.at, 12, EASE.swift) : 0))}><SvgText x={B.x} y={G.desk.y + 44} size={40} weight={700} fill={c.activeHi} halo={false}>{p.once.stay.text}</SvgText></g>}
        {p.keep && keep > 0.01 && <SvgText x={B.x} y={G.desk.y + 44} size={40} weight={700} fill={c.activeHi} opacity={keep} halo={false}>{p.keep.text}</SvgText>}
        {st.read > 0 && <g><SvgText x={G.counter.x} y={G.counter.y} size={cSize} weight={700} anchor="start" fill={st.fresh ? c.activeHi : c.ink} opacity={1 - 0.45 * no} halo={false}>{cText}</SvgText>{no > 0.01 && <path d={`M ${G.counter.x - 8} ${G.counter.y + 4} h ${(interWidth(cText, cSize, 700) + 16) * no}`} stroke={c.ink} strokeWidth={8} {...ROUND} />}</g>}
        {pileK > 0.01 && <SvgText x={1824} y={G.counter.y} size={cSize} weight={700} anchor="end" fill={c.ink} opacity={pileK * old} halo={false}>{`${st.done + (go > 0.9 ? 1 : 0)} of ${p.count} done`}</SvgText>}
        {p.gains.map((g, i) => { const o = ramp(f, g.at, 16, EASE.out), w = p.gains.map((x) => interWidth(x.text, 50, 700) + 150), gap = 40, x0 = 960 - (w.reduce((a, b) => a + b, 0) + gap * (w.length - 1)) / 2 + w.slice(0, i).reduce((a, b) => a + b + gap, 0); return o <= 0.01 ? null : <g key={g.text} opacity={o} transform={`translate(${x0} ${G.gain + (1 - o) * 20})`}><rect y={-42} width={w[i]} height={84} rx={42} fill={c.activeSoft} stroke={c.ok} strokeWidth={5} /><Check x={56} y={0} s={1.05} w={8} /><SvgText x={98} y={1} size={50} weight={700} anchor="start" fill={c.ink} halo={false}>{g.text}</SvgText></g>; })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
