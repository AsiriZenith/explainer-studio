// ContractStory: a person, a long contract, and an app that shows a summary of it. The summary has a row for almost everything; one thing is missing, and a tag on the reply knows why. Later a bill comes.
// The same picture ends the lesson: the app shows one line more, and the bill runs down to zero.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Person } from './hotelThings';
import { CONTRACT, billAt, contractWindows, money, type ContractStoryProps } from './taxiModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => contractWindows(props as unknown as ContractStoryProps);

export const ContractStory: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ContractStoryProps, f = useCurrentFrame(), c = usePalette(), S = CONTRACT.sheet, P = CONTRACT.panel, Q = CONTRACT.person, R = CONTRACT.row, L = CONTRACT.bill, on = ramp(f, 0, 18, EASE.out), paper = mixHex(c.ink, c.structure, 0.1), dark = c.bg[2];
  let happy = p.person.moods[0]?.happy ?? 0.5; for (const m of p.person.moods.slice(1)) happy = lerp(happy, m.happy, ramp(f, m.at, 18, EASE.smooth));
  const ck = ramp(f, p.contract.at, 20, EASE.out), grow = p.contract.growAt !== undefined ? ramp(f, p.contract.growAt, 50, EASE.smooth) : 1, sign = (p.contract.signAt !== undefined ? ramp(f, p.contract.signAt, 30, EASE.smooth) : 1) * (p.contract.unsignAt !== undefined ? 1 - ramp(f, p.contract.unsignAt, 30, EASE.smooth) : 1), fee = ramp(f, p.contract.fee.at, 18, EASE.out), read = p.contract.readAt !== undefined && f >= p.contract.readAt && f < p.contract.readAt + 40 ? (f - p.contract.readAt) / 40 : -1;
  const ak = ramp(f, p.app.at, 20, EASE.out), ask = p.app.askAt !== undefined ? ramp(f, p.app.askAt, 34, EASE.smooth) : 1, b = p.bill, bk = b ? ramp(f, b.at, 18, EASE.out) : 0, zero = b?.zeroAt !== undefined ? ramp(f, b.zeroAt + 40, 20, EASE.out) : 0, by = R.y + p.rows.length * R.step, warn = p.warn ? ramp(f, p.warn.at, 16, EASE.out) : 0, wh = p.warn ? Math.max(0, ...p.warn.pulses.map((a) => bump(f, a, 40)), bump(f, p.warn.at, 40)) : 0, ek = p.empty ? inOut(f, p.empty.at, p.empty.until) : 0;
  const T = CONTRACT.secret, q = p.secret, tk = q ? ramp(f, q.at, 18, EASE.out) : 0, th = q ? Math.max(0, ...q.pulses.map((a) => bump(f, a, 40))) : 0, open = q?.open ? ramp(f, q.open.at, 20, EASE.smooth) : 0, tx = P.x + P.w - T.w - 40, ty = P.y + P.h - T.h / 2 - 66;
  const lines = Array.from({ length: 11 }, (_, i) => ({ y: S.y + 122 + i * 34, l: [0.96, 0.84, 1, 0.7, 0.92, 0.8, 0.98, 0.88, 0.6, 0.94, 0.76][i] })), feeY = S.y + 410;
  const mid = (P.x + P.w - S.x - S.w) / 2 * (1 - ramp(f, p.app.at - 10, 34, EASE.smooth)); // alone in the middle until the app comes
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g transform={`translate(${mid.toFixed(2)} 0)`}>
        <g opacity={on}><Person x={Q.x} y={Q.y} s={Q.s} hair={p.person.hair} tone={p.person.tone} happy={happy} />{bk < 0.5 && <SvgText x={Q.x} y={Q.y + 278} size={48} weight={700} fill={c.ink} opacity={1 - 2 * bk} halo={false}>{p.person.name}</SvgText>}</g>
        {b && bk > 0.01 && <g opacity={Math.min(1, bk * 1.5)} transform={`translate(${L.x + L.w / 2} ${L.y + L.h / 2 - (1 - bk) * 150}) rotate(${(-3 * bk).toFixed(2)})`}>
          <path d={`M ${-L.w / 2} ${-L.h / 2} H ${L.w / 2} V ${L.h / 2 - 16} ${Array.from({ length: 8 }, (_, i) => `l ${-L.w / 16} 16 l ${-L.w / 16} -16`).join(' ')} Z`} fill={mixHex(paper, c.surface, 0.35 * zero)} stroke={zero > 0.5 ? c.ok : c.fail} strokeWidth={7} strokeDasharray={zero > 0.5 ? undefined : '18 13'} strokeLinejoin="round" />
          <SvgText x={0} y={-L.h / 2 + 46} size={42} weight={700} fill={dark} halo={false}>BILL</SvgText><SvgText x={0} y={8} size={78} weight={700} fill={dark} halo={false}>{money(billAt(p, f))}</SvgText><SvgText x={0} y={82} size={36} weight={700} fill={mixHex(dark, paper, 0.18)} opacity={ramp(f, b.titleAt, 14, EASE.out)} halo={false}>{b.title}</SvgText>
          <Badge x={L.w / 2 - 6} y={-L.h / 2 + 4} is={zero > 0.5 ? 'ok' : 'fail'} k={zero > 0.5 ? zero : bk * (1 - zero)} r={38} />
        </g>}
        {ck > 0.01 && <g opacity={ck} transform={`translate(0 ${((1 - ck) * 30).toFixed(2)})`}>
          {[5, 4, 3, 2, 1].map((i) => <rect key={i} x={S.x + i * 7 * grow} y={S.y + i * 9 * grow} width={S.w} height={S.h} rx={10} fill={mixHex(paper, c.bg[1], 0.16 + 0.07 * i)} stroke={mixHex(paper, c.bg[1], 0.6)} strokeWidth={3} opacity={grow} />)}
          <rect x={S.x} y={S.y} width={S.w} height={S.h} rx={10} fill={paper} stroke={mixHex(paper, c.bg[1], 0.5)} strokeWidth={5} /><SvgText x={S.x + S.w / 2} y={S.y + 58} size={42} weight={700} fill={dark} halo={false}>{p.contract.title}</SvgText>
          <path d={lines.filter((l) => l.y < feeY - 36 || l.y > feeY + 50).map((l) => `M ${S.x + 34} ${l.y} h ${(S.w - 68) * l.l}`).join(' ')} stroke={dark} strokeWidth={9} opacity={0.32} fill="none" {...ROUND} />
          <path d={`M ${S.x + 34} ${feeY} h ${(S.w - 68) * 0.9} M ${S.x + 34} ${feeY + 34} h ${(S.w - 68) * 0.55}`} stroke={dark} strokeWidth={9} opacity={0.32 * (1 - fee)} fill="none" {...ROUND} />
          {fee > 0.01 && <g opacity={fee}><rect x={S.x + 14} y={feeY - 32} width={S.w - 28} height={98} rx={12} fill={mixHex(paper, c.active, 0.45)} stroke={c.active} strokeWidth={6} /><SvgText x={S.x + S.w / 2} y={feeY - 4} size={38} weight={700} fill={dark} halo={false}>{p.contract.fee.text}</SvgText><SvgText x={S.x + S.w / 2} y={feeY + 40} size={40} weight={700} fill={dark} halo={false}>{money(p.contract.fee.value)}</SvgText></g>}
          <path d={`M ${S.x + 34} ${S.y + S.h - 46} h ${S.w - 68}`} stroke={dark} strokeWidth={5} opacity={0.6} /><path d={`M ${S.x + 74} ${S.y + S.h - 62} c 20 -60 44 -60 34 -8 c 14 -44 40 -46 34 -4 c 18 -34 44 -34 40 0 c 24 -46 50 -40 42 -4 q 34 -10 60 -18`} fill="none" stroke={mixHex(c.structure, dark, 0.4)} strokeWidth={8} {...ROUND} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - sign} opacity={sign > 0.01 ? 1 : 0} />
          {read >= 0 && <rect x={S.x + 12} y={S.y + 90 + (S.h - 220) * read} width={S.w - 24} height={52} rx={10} fill={c.claude} opacity={0.42 * Math.sin(Math.PI * Math.min(1, read * 1.02))} />}
        </g>}
        </g>
        {ak > 0.01 && <g opacity={ak} transform={`translate(${((1 - ak) * 50).toFixed(2)} 0)`}>
          <rect x={P.x} y={P.y} width={P.w} height={P.h} rx={30} fill={c.surface} stroke={c.structure} strokeWidth={5} /><path d={`M ${P.x} ${P.y + P.bar} h ${P.w}`} stroke={c.structure} strokeWidth={5} /><SvgText x={P.x + P.pad} y={P.y + P.bar / 2 + 1} size={42} weight={700} anchor="start" fill={c.ink} halo={false}>{p.app.title}</SvgText><SvgText x={P.x + P.w - P.pad} y={P.y + P.bar / 2 + 1} size={36} weight={700} anchor="end" fill={c.claudeText} halo={false}>{p.app.claude}</SvgText>
          {p.app.askAt !== undefined && f >= p.app.askAt && ask < 0.99 && <g opacity={Math.min(1, 6 * ask) * (1 - Math.max(0, ask - 0.75) * 4)} transform={`translate(${lerp(S.x + S.w / 2, P.x + P.w / 2, ask).toFixed(1)} ${(S.y + 260 - 60 * Math.sin(Math.PI * ask)).toFixed(1)}) scale(${lerp(0.8, 0.45, ask).toFixed(3)})`}><rect x={-S.w / 2} y={-240} width={S.w} height={480} rx={14} fill={paper} stroke={c.active} strokeWidth={9} /><path d="M -150 -170 h 300 M -150 -110 h 240 M -150 -50 h 290 M -150 10 h 200 M -150 70 h 300 M -150 130 h 250" stroke={dark} strokeWidth={12} opacity={0.35} {...ROUND} /></g>}
          {p.rows.map((r, i) => { const k = ramp(f, r.at, 16, EASE.out), y = R.y + i * R.step; return k <= 0.01 ? null : <g key={i} opacity={k} transform={`translate(0 ${((1 - k) * 16).toFixed(2)})`}><rect x={P.x + P.pad} y={y} width={P.w - 2 * P.pad} height={R.h} rx={18} fill={mixHex(c.claudeSoft, c.claude, 0.25 * bump(f, r.at, 36))} stroke={c.claude} strokeWidth={4} /><SvgText x={P.x + P.pad + 34} y={y + R.h / 2 + 1} size={R.size} weight={700} anchor="start" fill={c.ink} halo={false}>{r.text}</SvgText><Badge x={P.x + P.w - P.pad - 50} y={y + R.h / 2} is="ok" k={k} r={29} /></g>; })}
          {p.empty && ek > 0.01 && <g opacity={ek}><rect x={P.x + P.pad} y={by} width={P.w - 2 * P.pad} height={R.h} rx={18} fill="none" stroke={c.ink3} strokeWidth={5} strokeDasharray="16 14" /><SvgText x={P.x + P.w / 2} y={by + R.h / 2 + 1} size={44} weight={600} fill={c.ink2} halo={false}>{p.empty.text}</SvgText></g>}
          {p.warn && warn > 0.01 && <g opacity={warn} transform={`translate(0 ${((1 - warn) * 16).toFixed(2)})`}><rect x={P.x + P.pad - 8 * wh} y={by - 4 * wh} width={P.w - 2 * P.pad + 16 * wh} height={R.h + 8 * wh} rx={18} fill={mixHex(c.bg[2], c.fail, 0.16)} stroke={c.fail} strokeWidth={6} strokeDasharray="18 13" /><g transform={`translate(${P.x + P.pad + 48} ${by + R.h / 2})`}><path d="M 0 -25 L 28 23 H -28 Z M 0 -8 V 7 M 0 15 V 15.5" fill="none" stroke={c.ink} strokeWidth={6} {...ROUND} /></g><SvgText x={P.x + P.pad + 92} y={by + R.h / 2 + 1} size={CONTRACT.warn} weight={700} anchor="start" fill={c.ink} halo={false}>{p.warn.text}</SvgText></g>}
          {p.status && (() => { const k = ramp(f, p.status.at, 16, EASE.out); return <SvgText x={P.x + P.pad} y={ty + 2} size={40} weight={700} anchor="start" fill={c.ink2} opacity={k} halo={false}>{p.status.text}</SvgText>; })()}
          {q && tk > 0.01 && <g opacity={tk} transform={`translate(${tx + T.w / 2} ${ty}) scale(${((open > 0 && open < 1 ? Math.max(0.04, Math.abs(Math.cos(Math.PI * open))) : 1) * (open < 0.5 ? 0.62 : 1)).toFixed(3)} 1)`}>
            <path d={`M ${-T.w / 2 + 40} ${-T.h / 2} H ${T.w / 2} V ${T.h / 2} H ${-T.w / 2 + 40} L ${-T.w / 2} 0 Z`} fill={mixHex(c.bg[2], c.activeSoft, th)} stroke={open > 0.5 ? c.fail : mixHex(c.ink2, c.activeHi, th)} strokeWidth={6 + 3 * th} strokeDasharray={open > 0.5 ? '18 13' : undefined} strokeLinejoin="round" /><circle cx={-T.w / 2 + 42} cy={0} r={9} fill={c.surface} stroke={c.ink2} strokeWidth={4} />
            {open > 0.5 ? <><SvgText x={6} y={2} size={42} weight={700} mono fill={c.ink} halo={false}>{q.open!.text}</SvgText><Badge x={T.w / 2 - 6} y={-T.h / 2 + 2} is="fail" k={open} r={28} /></> : <g transform="scale(1.6 1)"><SvgText x={12} y={3} size={64} weight={700} fill={mixHex(c.ink2, c.activeHi, th)} halo={false}>?</SvgText></g>}
          </g>}
        </g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
