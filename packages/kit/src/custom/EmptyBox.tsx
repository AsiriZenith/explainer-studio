// EmptyBox: a box with a red star must be filled in, but the invoice has no date. A person writes anything, a model invents a date that looks normal. Then the form allows an empty box.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { monoWidth } from '../theme/textWidth';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { APPLE_RED } from './exampleThings';
import { ROUND, bump, lerp } from './flowShared';
import { EMPTY, showValue, type EmptyBoxProps } from './formModel';
import { FormSheet, Pencil } from './formThings';
import { Badge, Clerk, Person } from './hotelThings';
import { frameWindows } from './keyModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const EmptyBox: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as EmptyBoxProps, f = useCurrentFrame(), c = usePalette(), I = EMPTY.paper, F = EMPTY.form, W = EMPTY.writer, K = p.code, cream = creamOf(c), dark = c.bg[2], M = p.made;
  const ck = ramp(f, K.at, 18, EASE.out) * (1 - soft(f, K.until - 6, 20)), pk = ramp(f, K.partAt, 16, EASE.out), before = K.text.slice(0, K.text.indexOf(K.part)), cw = monoWidth(K.text, EMPTY.code.size), cx0 = 960 - cw / 2, px = cx0 + monoWidth(before, EMPTY.code.size), pw = monoWidth(K.part, EMPTY.code.size);
  const fk = ramp(f, p.form.at, 20, EASE.out), ik = ramp(f, p.paper.at, 20, EASE.out), hole = ramp(f, p.paper.emptyAt, 16, EASE.out), wk = ramp(f, p.writer.at, 18, EASE.out), ask = ramp(f, p.writer.askAt, 14, EASE.overshoot) * (1 - ramp(f, p.writer.writeAt, 12, EASE.out)), m = soft(f, p.writer.claudeAt, 24), fixed = soft(f, p.fix.at, 20), none = ramp(f, p.fix.emptyAt, 16, EASE.out), fail = ramp(f, M.failAt, 14, EASE.overshoot) * (1 - soft(f, p.fix.keepAt, 16));
  const wrote = ramp(f, p.writer.writeAt + 6, 24, EASE.linear), wiped = soft(f, M.at - 14, 12), made = ramp(f, M.at, 28, EASE.linear), gone = soft(f, p.fix.keepAt, 18), text = f < M.at - 2 ? p.writer.text.slice(0, Math.round(p.writer.text.length * wrote)) : f < p.fix.emptyAt - 2 ? M.text.slice(0, Math.round(M.text.length * made)) : 'none', vk = f < M.at - 2 ? 1 - wiped : f < p.fix.emptyAt - 2 ? 1 - gone : none;
  const rowH = (F.h - 120) / 3, boxY = F.y + 108 + rowH * 2 + rowH * 0.66, writing = (f >= p.writer.writeAt - 6 && f < p.writer.writeAt + 40) || (f >= M.at - 10 && f < M.at + 36), pen = Math.max(bump(f, p.writer.writeAt - 8, 52), bump(f, M.at - 10, 52)) > 0.02 ? 1 : 0, tip = F.x + 62 + 270 * (f < M.at - 12 ? wrote * 0.45 : made), good = ramp(f, p.ends.goodAt, 18, EASE.out), bad = ramp(f, p.ends.badAt, 18, EASE.out), last = p.fields.length - 1;
  const row = (y: number, name: string, value: string | null, k: number) => <g key={name} opacity={k}><SvgText x={I.x + 44} y={y} size={EMPTY.size} weight={700} anchor="start" fill={dark} opacity={0.72} halo={false}>{name}</SvgText>{value !== null ? <SvgText x={I.x + 44} y={y + 66} size={EMPTY.value} weight={700} anchor="start" fill={dark} halo={false}>{value}</SvgText> : <rect x={I.x + 36} y={y + 34} width={I.w - 72} height={74} rx={14} fill={mixHex(cream, c.active, 0.22 * bump(f, p.paper.emptyAt, 70))} stroke={hole > 0.4 ? mixHex(c.structure, c.active, bump(f, p.paper.emptyAt, 70)) : 'none'} strokeWidth={6} strokeDasharray="18 14" opacity={hole} />}</g>;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {/* the last field of the code */}
        {ck > 0.01 && <g opacity={ck} transform={`translate(0 ${(-120 * soft(f, K.until - 6, 20)).toFixed(2)})`} style={{ fontVariantLigatures: 'none' }}><rect x={cx0 - 70} y={EMPTY.code.y - 120} width={cw + 140} height={240} rx={30} fill={c.surface} stroke={c.structure} strokeWidth={6} />{pk > 0.01 && <rect x={px - 18} y={EMPTY.code.y - 66} width={pw + 36} height={132} rx={20} fill={c.activeSoft} stroke={c.active} strokeWidth={7} opacity={pk} />}<SvgText x={cx0} y={EMPTY.code.y + 2} size={EMPTY.code.size} weight={600} mono anchor="start" fill={c.ink} halo={false}>{before}</SvgText><SvgText x={px} y={EMPTY.code.y + 2} size={EMPTY.code.size} weight={700} mono anchor="start" fill={mixHex(c.ink, c.activeHi, pk)} halo={false}>{K.part}</SvgText></g>}
        {/* the invoice: two values and an empty place */}
        {ik > 0.01 && <g opacity={ik} transform={`translate(${(-70 * (1 - ik)).toFixed(2)} 0)`} {...ROUND}><path d={`M ${I.x} ${I.y + 20} Q ${I.x} ${I.y} ${I.x + 20} ${I.y} H ${I.x + I.w - 20} Q ${I.x + I.w} ${I.y} ${I.x + I.w} ${I.y + 20} V ${I.y + I.h - 26} ${Array.from({ length: 10 }, () => `l ${-I.w / 20} 26 l ${-I.w / 20} -26`).join(' ')} Z`} fill={cream} stroke={c.structure} strokeWidth={7} /><rect x={I.x + 40} y={I.y + 36} width={272} height={70} rx={14} fill={c.structure} /><SvgText x={I.x + 176} y={I.y + 73} size={46} weight={700} fill="#ffffff" halo={false}>Invoice</SvgText>{p.fields.map((x, i) => row(I.y + 172 + i * 172, x.name, x.value === null ? null : showValue(x.value), 1))}</g>}
        {/* the form with its last box */}
        <g transform={`translate(${(lerp(960 - F.x - F.w / 2, 0, soft(f, p.paper.at - 10, 28)) + 70 * (1 - fk)).toFixed(2)} 0)`}><FormSheet x={F.x} y={F.y} w={F.w} h={F.h} title="Form" head={96} size={EMPTY.size} value={EMPTY.value} opacity={fk} rows={p.fields.map((x, i) => i < last ? { name: x.name, value: x.value === null ? '' : showValue(x.value), valueK: ramp(f, p.paper.at + 20 + 10 * i, 16, EASE.out) } : { name: x.name, star: ramp(f, p.form.starAt, 14, EASE.overshoot) * (1 - fixed), note: fixed > 0.5 ? { text: p.fix.may, k: 2 * fixed - 1, tone: mixHex(c.active, dark, 0.45) } : { text: p.form.must, k: ramp(f, p.form.starAt + 8, 14, EASE.out) * (1 - 2 * fixed), tone: APPLE_RED }, hot: Math.max(bump(f, p.form.boxAt, 46), bump(f, p.fix.keepAt, 46), 0.8 * good, writing ? 0.5 : 0), edge: fail > 0.4 ? c.fail : undefined, dash: fail > 0.4, value: text, valueK: vk, valueColor: f >= p.fix.emptyAt - 2 ? mixHex(c.structure, dark, 0.45) : dark })} />
          <Badge x={F.x + F.w - 8} y={boxY} is="fail" k={fail} r={46} /><Badge x={F.x + F.w - 8} y={boxY} is="ok" k={ramp(f, p.fix.emptyAt + 10, 14, EASE.overshoot)} r={46} /></g>
        {pen > 0 && <Pencil x={tip} y={boxY + 18 + 5 * Math.sin(f / 2.2)} s={0.9} opacity={Math.min(1, 3 * Math.max(bump(f, p.writer.writeAt - 8, 52), bump(f, M.at - 10, 52)))} />}
        {/* who writes */}
        <Person x={W.x} y={W.y + 30 * (1 - wk)} s={W.s} hair="dev" tone="b" happy={0.1} opacity={wk * (1 - m)} /><Clerk x={W.x} y={W.y} s={W.s} m={1} opacity={m} look={writing ? 1 : 0} worry={fail} />
        {ask > 0.01 && <g opacity={Math.min(1, ask)} transform={`translate(${W.x} 716) scale(${(0.7 + 0.3 * ask).toFixed(3)}) rotate(${(5 * Math.sin(f / 11)).toFixed(2)})`}><circle r={72} fill={dark} stroke={c.activeHi} strokeWidth={8} /><SvgText x={0} y={5} size={102} weight={700} fill={c.activeHi} halo={false}>?</SvgText></g>}
        <SvgText x={W.x} y={700} size={44} weight={700} fill={c.ink2} opacity={ramp(f, M.fineAt, 14, EASE.out) * (1 - soft(f, p.fix.at - 8, 14))} halo={false}>{M.fine}</SvgText>
        {/* worth more */}
        {good > 0.01 && [[good, 'none', 1], [bad, M.text, 0]].map(([k, t, ok], i) => (k as number) > 0.01 && <g key={i} opacity={k as number} transform={`translate(${W.x} ${lerp(720, 690 + 116 * i, 1) + 24 * (1 - (k as number))})`}><rect x={-206} y={-46} width={412} height={92} rx={18} fill={ok ? c.activeSoft : mixHex(c.fail, dark, 0.8)} stroke={ok ? c.ok : c.fail} strokeWidth={6} strokeDasharray={ok ? undefined : '18 13'} /><SvgText x={-26} y={2} size={52} weight={700} fill={ok ? c.ink : c.ink2} halo={false}>{t as string}</SvgText><Badge x={162} y={0} is={ok ? 'ok' : 'fail'} k={k as number} r={30} /></g>)}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
