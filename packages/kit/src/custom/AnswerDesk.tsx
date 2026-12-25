// AnswerDesk: Claude behind a desk asks one question. From the left comes a whole database row, field after field, in codes; from the right one small card with what is needed. Both land on the desk, and both are paid for.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { Badge, Clerk } from './hotelThings';
import { Penny, WallSwitch } from './switchThings';
import { DESKS, answerWindows, coinsOf, type AnswerDeskProps } from './switchModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => answerWindows(props as unknown as AnswerDeskProps);
const CODES = ['st_cd 7', 'x_ref 0', 'flg_b 1', 'loc 0x3F', 'src 12', 'upd null', 'grp_id 4', 'typ RS', 'rev 3', 'cx_ts 0'];

export const AnswerDesk: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as AnswerDeskProps, f = useCurrentFrame(), c = usePalette(), G = DESKS, D = G.desk, L = G.long, S = G.short, C = L.cell, cream = creamOf(c), dark = c.bg[2], ck = ramp(f, p.claude.at, 20, EASE.out), ask = ramp(f, p.ask.at, 16, EASE.out), land = ramp(f, p.landAt, 26, EASE.smooth), pay = ramp(f, p.pay.at, 16, EASE.out);
  const rows = Math.ceil(p.long.fields / L.cols), lh = 28 + rows * (C.h + C.gap), shown = Math.floor(Math.max(0, (f - p.long.at) / 1.6)), lo = ramp(f, p.long.at, 16, EASE.out), so = ramp(f, p.short.at, 16, EASE.out), needle = ramp(f, p.shortAt, 20, EASE.out), codes = bump(f, p.long.codesAt, 60), next = bump(f, p.nextAt, 70), count = Math.min(p.long.fields, shown);
  const ldy = 0, sdy = lerp(0, D.y - (S.y + S.h) - 6, land), thump = bump(f, p.landAt + 20, 14) * 6, coins = (n: number, x: number, dir: 1 | -1) => Array.from({ length: n }, (_, i) => { const k = ramp(f, p.pay.at + i * 3, 12, EASE.out); return <Penny key={i} x={x + dir * i * 46} y={G.coin.y - 40 * (1 - k)} s={(G.coin.r + 6) / 30} opacity={k} />; });
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <defs><clipPath id="behind-desk"><rect x={0} y={0} width={1920} height={D.y + 8} /></clipPath></defs>
        <g clipPath="url(#behind-desk)"><Clerk x={G.claude.x} y={D.y - 254 * G.claude.s + 74} s={G.claude.s} m={1} look={so > 0.5 ? 0.9 : lo > 0.5 ? -0.9 : 0} worry={lo * (1 - so) * 0.9} opacity={ck} /></g>
        {ask > 0.01 && <g opacity={ask}><path d={`M ${G.claude.x - 18} ${G.ask.y + 50} L ${G.claude.x} ${G.ask.y + 84} L ${G.claude.x + 18} ${G.ask.y + 50}`} fill={c.surface} stroke={c.structure} strokeWidth={6} {...ROUND} /><rect x={G.claude.x - G.ask.w / 2} y={G.ask.y - 56} width={G.ask.w} height={108} rx={28} fill={mixHex(c.surface, c.structure, 0.2)} stroke={c.structure} strokeWidth={6} /><SvgText x={G.claude.x} y={G.ask.y} size={G.ask.size} weight={700} halo={false}>{p.ask.text}</SvgText></g>}
        {/* the desk */}
        <g opacity={ck} transform={`translate(0 ${thump.toFixed(2)})`}><rect x={D.x} y={D.y} width={D.w} height={D.h} rx={16} fill={mixHex(c.structure, c.ink, 0.22)} stroke={c.ink} strokeWidth={6} /><path d={`M ${D.x + 60} ${D.y + D.h} V 874 M ${D.x + D.w - 60} ${D.y + D.h} V 874`} stroke={mixHex(c.structure, c.bg[2], 0.25)} strokeWidth={26} /></g>
        {/* a tool gives something back: press, and a card comes to the desk */}
        {p.gives && f < p.ask.at + 20 && (() => { const g = p.gives!, o = ramp(f, p.claude.at + 8, 16, EASE.out) * (1 - ramp(f, p.ask.at - 4, 16, EASE.out)), go = ramp(f, g.at, 40, EASE.smooth), x = lerp(1500, 1190, go), y = lerp(420, D.y - 78, go) - 90 * Math.sin(Math.PI * go); return <g opacity={o}>{f >= g.at && <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} {...ROUND}><rect x={-104} y={-72} width={208} height={144} rx={20} fill={cream} stroke={c.activeHi} strokeWidth={8} /><path d="M -66 -28 H 66 M -66 4 H 40 M -66 36 H 54" stroke={dark} strokeWidth={13} opacity={0.4} /></g>}<WallSwitch x={1500} y={420} s={1.25} on={bump(f, g.at - 8, 30)} hot={bump(f, g.at - 8, 40)} /></g>; })()}
        {/* the whole row */}
        {lo > 0.01 && <g opacity={lo} transform={`translate(0 ${(ldy + thump).toFixed(2)})`}><rect x={L.x} y={L.y} width={L.w} height={Math.max(lh, D.y - L.y - 4)} rx={20} fill={mixHex(c.bg[2], c.structure, 0.12)} stroke={mixHex(c.structure, c.ink2, codes)} strokeWidth={7} />
          {Array.from({ length: p.long.fields }, (_, i) => { if (i >= shown) return null; const x = L.x + 10 + (i % L.cols) * (C.w + C.gap), y = L.y + 22 + Math.floor(i / L.cols) * (C.h + C.gap + 3), need = p.needed.includes(i + 1) ? needle : 0; return <g key={i}><rect x={x} y={y} width={C.w} height={C.h} rx={8} fill={need > 0.02 ? mixHex(mixHex(c.structure, dark, 0.7), c.active, need) : mixHex(c.structure, dark, 0.7 - 0.2 * codes)} stroke={need > 0.5 ? c.activeHi : 'none'} strokeWidth={5} /><SvgText x={x + C.w / 2} y={y + C.h / 2 + 1} size={26} weight={600} mono fill={need > 0.5 ? c.bg[2] : mixHex(c.ink2, c.ink, codes)} halo={false}>{p.neededCodes?.[p.needed.indexOf(i + 1)] ?? CODES[(i * 7 + Math.floor(i / 10)) % CODES.length]}</SvgText></g>; })}</g>}
        {/* the short answer */}
        {so > 0.01 && <g opacity={so} transform={`translate(0 ${(sdy + thump).toFixed(2)})`}><rect x={S.x} y={S.y} width={S.w} height={S.h} rx={26} fill={cream} stroke={mixHex(c.active, c.activeHi, Math.max(needle, next))} strokeWidth={9 + 4 * bump(f, p.shortAt, 40)} />{p.short.lines.map((t, i) => { const k = ramp(f, p.short.ats[i].at, 14, EASE.out), last = i === p.short.lines.length - 1, y = S.y + S.h / 2 + (i - (p.short.lines.length - 1) / 2) * S.line; return <g key={i} opacity={k}>{last && next > 0.01 && <rect x={S.x + S.w / 2 - 130} y={y - 36} width={260} height={72} rx={14} fill={c.active} opacity={0.6 * next} />}<SvgText x={S.x + S.w / 2} y={y + 2} size={S.size} weight={700} mono={last} fill={dark} halo={false}>{t}</SvgText></g>; })}<Badge x={S.x + S.w - 8} y={S.y + 6} is="ok" k={ramp(f, p.shortAt, 14, EASE.overshoot)} r={42} /></g>}
        {/* the counts, then the price */}
        {f >= p.long.countAt && <SvgText x={L.x + L.w / 2} y={776} size={56} weight={700} opacity={ramp(f, p.long.countAt, 14, EASE.out)} halo={false}>{`${count} ${p.long.label}`}</SvgText>}{f >= p.shortAt && <SvgText x={S.x + S.w / 2} y={776} size={56} weight={700} fill={c.activeHi} opacity={needle} halo={false}>{`${p.short.lines.length} ${p.short.label}`}</SvgText>}
        {coins(coinsOf(p.long.fields), L.x + L.w / 2 - 23 * (coinsOf(p.long.fields) - 1), 1)}{coins(coinsOf(p.short.lines.length), S.x + S.w / 2 - 23 * (coinsOf(p.short.lines.length) - 1), 1)}
        <SvgText x={G.claude.x} y={G.coin.y} size={46} weight={700} opacity={pay} halo={false}>{p.pay.text}</SvgText><SvgText x={G.claude.x} y={776} size={48} weight={700} fill={c.claudeText} opacity={ck} halo={false}>{"Claude's desk"}</SvgText>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
