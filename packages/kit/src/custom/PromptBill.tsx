// PromptBill: one prompt as a sheet (a small line on top, a large handbook, a question), a switch, Claude, and the bill. The line on top is covered first and turns out to be the
// time. Later the same picture is solved: the line travels to the end and the bill shrinks.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { BILLS, billRows, billWindows, clockText, money, slipCents, slipHeight, slipX, type PromptBillProps } from './cachingModel';
import { mixHex } from './color';
import { Face, OpenBook, RowSign, Sheet } from './deskThings';
import { Check, Cross, ROUND, bump, inOut, lerp } from './flowShared';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => billWindows(props as unknown as PromptBillProps);

export const PromptBill: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as PromptBillProps, f = useCurrentFrame(), c = usePalette(), S = BILLS.sheet, R = BILLS.row, T = BILLS.toggle, C = BILLS.claude, L = p.line, on = ramp(f, p.sheetAt, 20, EASE.out);
  const rows = billRows(L.moveAt === undefined ? 0 : (f - L.moveAt) / BILLS.move), x = S.x + S.pad, W = S.w - 2 * S.pad, bad = L.failAt !== undefined ? ramp(f, L.failAt, 16, EASE.out) * (L.moveAt === undefined ? 1 : 1 - ramp(f, L.moveAt, 14, EASE.out)) : 0, moving = L.moveAt === undefined ? 0 : bump(f, L.moveAt, BILLS.move + 10);
  const cover = 1 - ramp(f, L.coverUntil, 18, EASE.swift), hot = Math.max(ramp(f, L.hotAt, 14, EASE.out) * (1 - bad) * (L.moveAt === undefined ? 1 : 0), moving), book = Math.max(0, ...p.handbook.pulses.map((a) => bump(f, a, 44))), okB = p.handbook.okAt !== undefined ? ramp(f, p.handbook.okAt, 14, EASE.out) : 0;
  const q = p.questions.reduce((best, x2, i) => (f >= x2.at ? i : best), 0), sw = ramp(f, p.toggle.onAt, 14, EASE.smooth), swOk = p.toggle.okAt !== undefined ? ramp(f, p.toggle.okAt, 14, EASE.out) : 0, tk = ramp(f, p.toggle.at, 18, EASE.out), sec = L.seconds + Math.max(0, Math.floor((f - L.coverUntil) / 30));
  const cl = p.claude ? inOut(f, p.claude.at, p.claude.until) : 0, got = p.claude ? Math.max(0, ...p.sends.map((a) => bump(f, a + BILLS.fly - 6, 30))) : 0;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on} transform={`translate(0 ${(1 - on) * 40})`}>
          <rect x={S.x} y={S.y} width={S.w} height={S.h} rx={26} fill={c.surface} stroke={c.structure} strokeWidth={6} />
          <g transform={`translate(${x} ${rows.book})`}>
            <rect width={W} height={R.book} rx={18} fill={mixHex(c.soft, c.activeSoft, Math.max(book, okB * 0.6))} stroke={mixHex(c.structure, c.active, Math.max(book, okB))} strokeWidth={4} />
            <OpenBook x={184} y={R.book / 2} w={142} h={226} open={1} hot={Math.max(book, okB)} />
            <SvgText x={374} y={R.book / 2 - 46} size={52} weight={700} anchor="start" fill={c.ink} halo={false}>{p.handbook.text}</SvgText>
            <path d={`M 378 ${R.book / 2 + 12} h 260 M 378 ${R.book / 2 + 44} h 200`} stroke={c.ink3} strokeWidth={10} opacity={1 - okB} {...ROUND} />
            {okB > 0.01 && <g opacity={okB}><Check x={396} y={R.book / 2 + 34} s={1.1} w={9} /><SvgText x={438} y={R.book / 2 + 36} size={44} weight={700} anchor="start" fill={c.ok} halo={false}>{p.handbook.okText ?? ''}</SvgText></g>}
          </g>
          <g transform={`translate(${x} ${rows.ask})`}>
            <rect width={W} height={R.ask} rx={18} fill={c.user} stroke={c.active} strokeWidth={4} /><RowSign icon="chat" x={58} y={R.ask / 2} s={1.2} color={c.activeHi} />
            {p.questions.map((s, i) => { const k = i === q ? ramp(f, s.at, 14, EASE.out) : i === q - 1 ? 1 - ramp(f, p.questions[q].at, 10, EASE.out) : 0; return k <= 0.01 ? null : <SvgText key={s.text} x={112} y={R.ask / 2 + 1 + (i === q ? 1 - k : k - 1) * 22} size={42} weight={600} anchor="start" fill={c.ink} opacity={k} halo={false}>{s.text}</SvgText>; })}
          </g>
          <g transform={`translate(${x - W * 0.008 * moving} ${rows.line}) scale(${1 + 0.016 * moving})`}>
            <rect width={W} height={R.line} rx={18} fill={mixHex(c.bg[1], c.activeSoft, hot)} stroke={bad > 0.4 ? c.fail : mixHex(c.ink3, c.active, hot)} strokeWidth={4 + 3 * Math.max(hot, bad)} strokeDasharray={bad > 0.4 ? '18 12' : undefined} />
            <g opacity={1 - cover}><RowSign icon="clock" x={58} y={R.line / 2} s={1.35} color={bad > 0.4 ? c.fail : c.activeHi} sec={sec} /><SvgText x={112} y={R.line / 2 + 1} size={46} weight={700} anchor="start" fill={c.ink} halo={false}>{clockText(p, f)}</SvgText></g>
            {cover > 0.01 && <g opacity={cover} transform={`translate(${(1 - cover) * 160} 0)`}><rect x={10} y={10} width={W - 20} height={R.line - 20} rx={12} fill={mixHex(c.ink3, c.activeSoft, 0.6 * hot)} /><SvgText x={W / 2} y={R.line / 2 + 2} size={70} weight={700} fill={c.ink} halo={false}>{L.cover}</SvgText></g>}
            {bad > 0.01 && <g opacity={bad}><Cross x={W - 56} y={R.line / 2} s={1.3} w={9} /></g>}
          </g>
        </g>
        {tk > 0.01 && <g opacity={tk} transform={`translate(${BILLS.right.x} ${T.y - (1 - tk) * 24})`}>
          <rect width={BILLS.right.w} height={T.h} rx={26} fill={c.surface} stroke={mixHex(c.structure, c.active, Math.max(sw * 0.5, bump(f, p.toggle.onAt, 40)))} strokeWidth={6} />
          <SvgText x={36} y={T.h / 2 + 1} size={46} weight={700} anchor="start" fill={c.ink} halo={false}>{p.toggle.text}</SvgText>
          <g transform={`translate(410 ${T.h / 2})`}><rect x={0} y={-31} width={118} height={62} rx={31} fill={mixHex(c.soft, c.active, sw)} stroke={mixHex(c.ink2, c.active, sw)} strokeWidth={5} /><circle cx={lerp(31, 87, sw)} cy={0} r={21} fill={c.ink} /><SvgText x={138} y={1} size={44} weight={700} anchor="start" fill={sw > 0.5 ? c.activeHi : c.ink2} halo={false}>{sw > 0.5 ? 'on' : 'off'}</SvgText>{swOk > 0.01 && <g opacity={swOk}><Check x={222} y={0} s={0.95} w={8} /></g>}</g>
          {p.note && <g opacity={ramp(f, p.note.at, 14, EASE.out)}><SvgText x={BILLS.right.w - 34} y={T.h / 2 + 1} size={44} weight={700} anchor="end" fill={c.ink} halo={false}>{p.note.text}</SvgText></g>}
        </g>}
        {cl > 0.01 && <g opacity={cl}>
          <path d={`M ${S.x + S.w + 30} ${C.y + C.h / 2} H ${C.x - 46}`} stroke={c.structure} strokeWidth={7} fill="none" strokeDasharray="4 18" {...ROUND} /><path d={`M ${C.x - 56} ${C.y + C.h / 2 - 22} l 28 22 l -28 22`} stroke={c.structure} strokeWidth={7} fill="none" {...ROUND} />
          <rect x={C.x} y={C.y} width={C.w} height={C.h} rx={34} fill={c.claudeFill} stroke={c.claude} strokeWidth={6 + 4 * got} /><SvgText x={C.x + C.w / 2} y={C.y + C.h / 2} size={76} weight={700} fill={c.onClaude} halo={false}>Claude</SvgText>
        </g>}
        {p.sends.map((a, i) => { const k = ramp(f, a, BILLS.fly, EASE.smooth), o = f < a ? 0 : Math.min(1, (f - a) / 6) * (1 - ramp(f, a + BILLS.fly - 4, 8, EASE.out)); return o <= 0.01 ? null : <Sheet key={i} x={lerp(S.x + S.w - 60, C.x + 40, k)} y={C.y + C.h / 2} w={150} h={196} opacity={o} seed={i} hot={0.7} />; })}
        {p.slips.map((s, i) => {
          const k = ramp(f, s.at, 24, EASE.out), v = slipCents(s, f), h = slipHeight(v) * Math.min(1, k * 1.05), sx = slipX(i, p.slips.length + (p.smile ? 1 : 0)), w = BILLS.slip.w, y = BILLS.slip.base - h, done = ramp(f, (s.countAt ?? s.at) + 16, 16, EASE.out), fail = s.is === 'fail' ? done : 0, ok = s.is === 'ok' ? done : 0, n = Math.floor(w / 28), z = w / n;
          if (k <= 0.01) return null;
          return (
            <g key={s.name} opacity={Math.min(1, k * 1.5)}>
              <path d={`M ${sx} ${BILLS.slip.base} V ${y} H ${sx + w} V ${BILLS.slip.base} ${Array.from({ length: n }, (_, j) => `L ${sx + w - (j + 0.5) * z} ${BILLS.slip.base - 16} L ${sx + w - (j + 1) * z} ${BILLS.slip.base}`).join(' ')} Z`} fill={mixHex(c.surface, c.activeSoft, ok * 0.8)} stroke={fail > 0.4 ? c.fail : ok > 0.4 ? c.ok : c.ink2} strokeWidth={6} strokeDasharray={fail > 0.4 ? '18 12' : undefined} strokeLinejoin="round" />
              <SvgText x={sx + w / 2} y={y + 46} size={42} weight={700} fill={c.ink2} opacity={k} halo={false}>{s.was && s.countAt !== undefined && f < s.countAt + 8 ? s.was : s.name}</SvgText>
              <SvgText x={sx + w / 2} y={y + 118} size={BILLS.slip.size} weight={700} fill={fail > 0.4 ? c.fail : ok > 0.4 ? c.ok : c.ink} opacity={k} halo={false}>{money(v)}</SvgText>
              {h > 330 && Array.from({ length: Math.floor((h - 230) / 44) }, (_, j) => <path key={j} d={`M ${sx + 46} ${y + 196 + j * 44} h ${[150, 190, 120][j % 3]} M ${sx + w - 110} ${y + 196 + j * 44} h 64`} stroke={c.ink3} strokeWidth={9} {...ROUND} />)}
              {fail > 0.01 && <g opacity={fail}><circle cx={sx + w - 8} cy={y + 6} r={40} fill={c.bg[2]} stroke={c.fail} strokeWidth={5} /><Cross x={sx + w - 8} y={y + 6} s={1.15} w={9} /></g>}
              {ok > 0.01 && <g opacity={ok}><circle cx={sx + w - 8} cy={y + 6} r={40} fill={c.bg[2]} stroke={c.ok} strokeWidth={5} /><Check x={sx + w - 8} y={y + 8} s={1.15} w={9} /></g>}
            </g>
          );
        })}
        {p.smile && f >= p.smile.at && <g opacity={ramp(f, p.smile.at, 18, EASE.out)}><Face x={slipX(1, 2) + BILLS.slip.w / 2} y={600} s={1.3} happy={ramp(f, p.smile.happyAt, 20, EASE.overshoot)} /></g>}
        <SvgText x={1824} y={918} size={34} weight={600} anchor="end" fill={c.ink2} opacity={p.slips.length ? ramp(f, p.slips[0].at + 8, 16, EASE.out) : 0} halo={false}>{p.label}</SvgText>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
