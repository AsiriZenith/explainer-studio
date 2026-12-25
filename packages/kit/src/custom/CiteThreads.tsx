// CiteThreads: a typed page number can be wrong. With citations on, the document is cut into numbered sentences, a thread runs from every claim to its sentence, and the quote is taken from there. A page about dogs has no place to point at.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { CITE, claimY, sentenceY, type CiteThreadsProps } from './groundModel';
import { NoDot, QuoteSlip, Scissors } from './groundThings';
import { Badge, Clerk } from './hotelThings';
import { frameWindows } from './keyModel';
import { Toggle } from './keyThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props, 34);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const CiteThreads: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as CiteThreadsProps, f = useCurrentFrame(), c = usePalette(), C = CITE, D = C.doc, A = C.answer, T = C.toggle, cream = creamOf(c), dark = c.bg[2];
  const tk = ramp(f, p.typed.at, 16, EASE.overshoot), wrong = ramp(f, p.typed.wrongAt, 14, EASE.overshoot), strike = soft(f, p.typed.outAt, 20), gone = soft(f, p.toggle.at - 12, 20), sk = ramp(f, p.toggle.at, 18, EASE.out), on = soft(f, p.toggle.onAt, 18), dk = soft(f, p.doc.at, 26), alone = 1 - soft(f, p.doc.at - 6, 28), cut = soft(f, p.doc.cutAt, 40), ak = ramp(f, p.answer.at, 18, EASE.out), real = bump(f, p.realAt, 60), no = soft(f, p.ghost.noAt, 26), gk = ramp(f, p.ghost.at, 16, EASE.overshoot);
  const n = p.doc.lines.length, hotOf = (i: number) => Math.max(0, ...p.answer.claims.filter((x) => x.no === i + 1).map((x) => ramp(f, x.threadAt + C.fly - 8, 14, EASE.out)));
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {/* a page number that the model types as normal text */}
        <Clerk {...C.claude} m={1} opacity={ramp(f, 0, 16, EASE.out) * (1 - gone)} look={0.8} worry={wrong} />
        {tk * (1 - gone) > 0.01 && <g opacity={Math.min(1, tk) * (1 - gone)} {...ROUND}><rect x={C.typed.x - C.typed.w / 2} y={C.typed.y - C.typed.h / 2} width={C.typed.w} height={C.typed.h} rx={30} fill={c.claudeSoft} stroke={wrong > 0.5 ? c.fail : c.claude} strokeWidth={8} strokeDasharray={wrong > 0.5 ? '22 16' : undefined} /><SvgText x={C.typed.x} y={C.typed.y + 4} size={C.typed.size} weight={700} fill={c.ink} halo={false}>{p.typed.text.slice(0, Math.round(p.typed.text.length * ramp(f, p.typed.at + 6, 22, EASE.linear)))}</SvgText>{strike > 0.01 && <path d={`M ${C.typed.x - 330} ${C.typed.y + 6} h ${660 * strike}`} stroke={c.fail} strokeWidth={14} />}<Badge x={C.typed.x + C.typed.w / 2 - 6} y={C.typed.y - C.typed.h / 2 + 6} is="fail" k={wrong} r={54} /></g>}
        {/* the switch */}
        {sk > 0.01 && <g opacity={sk} transform={`translate(${((960 - T.x - T.w / 2) * alone).toFixed(2)} ${((480 - T.y - T.h / 2) * alone).toFixed(2)}) translate(${T.x + T.w / 2} ${T.y + T.h / 2}) scale(${(1 + 0.45 * alone).toFixed(4)}) translate(${-T.x - T.w / 2} ${-T.y - T.h / 2})`} {...ROUND}><rect x={T.x} y={T.y} width={T.w} height={T.h} rx={24} fill={mixHex(c.surface, c.activeSoft, on)} stroke={mixHex(c.structure, c.activeHi, on)} strokeWidth={7} /><SvgText x={T.x + 44} y={T.y + T.h / 2 + 3} size={T.size} weight={700} anchor="start" fill={c.ink} halo={false}>{p.toggle.name}</SvgText><Toggle x={T.x + T.w - 116} y={T.y + T.h / 2} s={1.1} on={on} /></g>}
        {/* the document falls into sentences */}
        {dk > 0.01 && <g opacity={dk} transform={`translate(${(-120 * (1 - dk)).toFixed(2)} 0)`} {...ROUND}><rect x={D.x} y={D.y} width={D.w} height={D.h} rx={24} fill={mixHex(cream, c.surface, 0.94 * cut)} stroke={c.structure} strokeWidth={7} /><path d={`M ${D.x + 4} ${D.y + D.head} V ${D.y + 24} Q ${D.x + 4} ${D.y + 4} ${D.x + 24} ${D.y + 4} H ${D.x + D.w - 24} Q ${D.x + D.w - 4} ${D.y + 4} ${D.x + D.w - 4} ${D.y + 24} V ${D.y + D.head} Z`} fill={mixHex(c.structure, dark, 0.35)} /><SvgText x={D.x + D.w / 2} y={D.y + D.head / 2 + 4} size={52} weight={700} fill={c.ink} halo={false}>{p.doc.name}</SvgText>
          {p.doc.lines.map((l, i) => { const y = sentenceY(i), h = hotOf(i), k = ramp(cut, i / (n + 1), 1.4 / (n + 1)), r = real * (h > 0.5 ? 1 : 0); return <g key={i}><rect x={D.x + 24} y={y - 49} width={D.w - 48} height={98} rx={16} fill={mixHex(cream, c.active, 0.42 * h)} stroke={mixHex(c.structure, c.activeHi, h)} strokeWidth={5 + 4 * h + 4 * r} opacity={k} /><SvgText x={D.x + 46 + 70 * k} y={y + 3} size={D.size} weight={700} anchor="start" fill={dark} halo={false}>{l}</SvgText><NoDot x={D.x + 66} y={y} no={i + 1} r={D.no} hot={h} k={k} /></g>; })}
          {cut > 0.01 && cut < 0.99 && <Scissors x={D.x + D.w + 78} y={lerp(D.y + D.head, D.y + D.h - 30, cut)} s={1.15} cut={f / 3} turn={180} />}</g>}
        {/* the answer, its threads and its quotes */}
        {ak > 0.01 && <g opacity={ak} transform={`translate(0 ${(34 * (1 - ak)).toFixed(2)})`} {...ROUND}><rect x={A.x} y={A.y} width={A.w} height={A.h} rx={24} fill={c.claudeSoft} stroke={c.claude} strokeWidth={7} /><SvgText x={A.x + 40} y={A.y + 52} size={46} weight={700} anchor="start" fill={c.claudeText} halo={false}>{p.answer.name}</SvgText></g>}
        {p.answer.claims.map((x, i) => { const y = claimY(i), k = ramp(f, x.at, 20, EASE.linear), t = soft(f, x.threadAt, C.fly), q = soft(f, x.quoteAt, 32), sy = sentenceY(x.no - 1), x0 = A.x + 8, x1 = D.x + D.w - 22, mx = (x0 + x1) / 2, len = Math.abs(x0 - x1) + Math.abs(sy - y) * 1.1 + 60, tone = mixHex(c.active, c.activeHi, real); return <g key={i} {...ROUND}>
          <SvgText x={A.x + 62} y={y} size={A.size} weight={700} anchor="start" fill={c.ink} halo={false}>{x.text.slice(0, Math.round(x.text.length * k))}</SvgText>
          {t > 0.01 && <path d={`M ${x0} ${y} C ${mx} ${y} ${mx} ${sy} ${x1} ${sy}`} fill="none" stroke={tone} strokeWidth={9 + 5 * real} strokeDasharray={`${(len * t).toFixed(1)} ${len * 2}`} />}{t > 0.01 && <NoDot x={x0} y={y} no={x.no} r={32} hot={1} k={Math.min(1, 3 * t)} />}{t > 0.98 && <circle cx={x1} cy={sy} r={13} fill={c.activeHi} />}
          {f >= x.quoteAt && <QuoteSlip x={lerp(D.x + 90, A.x + 56, q)} y={lerp(sy - 47, y + 48, q)} w={A.w - 96} h={94} text={p.doc.lines[x.no - 1]} size={40} hot={Math.max(1 - q, 0.5 * real)} opacity={Math.min(1, 4 * q)} />}<Badge x={A.x + A.w - 42} y={y + 48} is="ok" k={ramp(f, x.quoteAt + 32, 14, EASE.overshoot)} r={34} /></g>; })}
        {/* a page about dogs looks for its place and finds none */}
        {gk > 0.01 && (() => { const G = C.ghost, up = soft(f, p.ghost.at, 24), y = 962; return <g opacity={Math.min(1, gk)} transform={`translate(${lerp(1300, 1000, up).toFixed(1)} ${y})`} {...ROUND}><rect x={-G.w / 2} y={-G.h / 2} width={G.w} height={G.h} rx={18} fill={mixHex(cream, dark, 0.55 * no)} stroke={no > 0.4 ? c.fail : c.structure} strokeWidth={7} strokeDasharray={no > 0.4 ? '18 13' : undefined} /><SvgText x={0} y={3} size={G.size} weight={700} fill={no > 0.4 ? c.ink : dark} halo={false}>{p.ghost.text}</SvgText><Badge x={G.w / 2 - 4} y={-G.h / 2 + 4} is="fail" k={ramp(f, p.ghost.noAt, 14, EASE.overshoot)} r={42} /></g>; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
