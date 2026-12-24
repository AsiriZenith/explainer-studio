// ShopRefund: a shop with an assistant, a rule in its prompt, a small test, then a very long message, and the till pays far too much. Who paid it out?
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { wrapInter } from '../theme/textWidth';
import { SHOP, dollars, paidNow, ruleLines, shopWindows, written, type ShopRefundProps } from './bankModel';
import { Bill, LongMessage, Till } from './bankThings';
import { mixHex } from './color';
import { bump, inOut, lerp } from './flowShared';
import { Bubble, Clerk } from './hotelThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => shopWindows(props as unknown as ShopRefundProps);

export const ShopRefund: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ShopRefundProps, f = useCurrentFrame(), c = usePalette(), R = SHOP.rule, P = SHOP.paid, S = SHOP.stall, K = SHOP.counter, A = SHOP.claude, T = SHOP.till, C = SHOP.chat, M = SHOP.message;
  const on = ramp(f, p.at, 24, EASE.out), ck = ramp(f, p.claude.at, 20, EASE.out), rk = ramp(f, p.rule.at, 20, EASE.out), hot = Math.max(0, ...p.rule.pulses.map((a) => bump(f, a, 50))), chot = Math.max(0, ...p.claude.pulses.map((a) => bump(f, a, 40))), text = ruleLines(p.rule.text), whole = text.join('').length;
  let left = written('x'.repeat(whole), (f - p.rule.writeAt) / Math.max(1, p.rule.until - p.rule.writeAt)); const writing = f >= p.rule.writeAt && f < p.rule.until;
  const money = paidNow(p.paid, f), paying = f >= p.paid.at, bad = paying ? ramp(f, p.paid.at + 8, 14, EASE.out) : 0, mk = ramp(f, p.message.at, Math.max(20, 0.7 * ((p.message.from?.at ?? p.paid.at) - p.message.at)), EASE.smooth), run = Math.max(0, f - p.message.at) * (paying ? 0.7 : 3.2), who = p.who, wk = who ? ramp(f, who.at, 16, EASE.overshoot) : 0, wm = who ? ramp(f, who.moveAt, 30, EASE.smooth) : 0;
  const bubble = (t: ShopRefundProps['test']['ask'], y: number, by: 'guest' | 'claude', ok = 0) => { const ls = wrapInter(t.text, C.size, C.w - 90, 700), w = 460, h = ls.length * C.line + 56; return <Bubble x={by === 'guest' ? C.x + C.w - w / 2 : C.x + w / 2} y={y} w={w} h={h} k={inOut(f, t.at, p.test.until)} lines={ls} size={C.size} line={C.line} by={by} tone="b" ok={ok} />; };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {rk > 0.01 && <g opacity={rk} transform={`translate(0 ${((1 - rk) * 30).toFixed(2)})`}><rect x={R.x} y={R.y} width={R.w} height={R.h} rx={24} fill={mixHex(c.surface, c.activeSoft, 0.8 * hot)} stroke={mixHex(c.structure, c.activeHi, Math.max(hot, writing ? 0.6 : 0))} strokeWidth={6 + 4 * hot} /><SvgText x={R.x + 36} y={R.y + 48} size={40} weight={700} anchor="start" fill={c.ink2} halo={false}>{p.rule.title}</SvgText>
          {text.map((l, i) => { const s = l.slice(0, Math.max(0, left)); left -= l.length; return s ? <SvgText key={i} x={R.x + 36} y={R.y + 126 + i * R.line} size={R.size} weight={700} anchor="start" fill={c.ink} halo={false}>{s}</SvgText> : null; })}</g>}
        {paying && <g opacity={ramp(f, p.paid.at, 16, EASE.out)}><rect x={P.x} y={P.y} width={P.w} height={P.h} rx={24} fill={mixHex(c.surface, c.fail, 0.2)} stroke={c.fail} strokeWidth={7} strokeDasharray="22 15" /><SvgText x={P.x + P.w / 2} y={P.y + 74} size={48} weight={700} fill={c.ink} halo={false}>{p.paid.name}</SvgText><SvgText x={P.x + P.w / 2} y={P.y + 200} size={P.size} weight={700} fill={mixHex(c.fail, c.ink, 0.35)} halo={false}>{dollars(money)}</SvgText></g>}
        <g opacity={on} transform={`translate(0 ${((1 - on) * 30).toFixed(2)})`}>
          <path d={`M ${S.x + 22} ${S.y + 70} V ${K.y} M ${S.x + S.w - 22} ${S.y + 70} V ${K.y}`} stroke={mixHex(c.structure, c.ink, 0.2)} strokeWidth={14} />
          <Clerk x={A.x} y={A.y + 30 * (1 - ck) - 12 * chot} s={A.s} m={1} look={f >= p.message.at ? 1 : 0} opacity={ck} />
          <Till x={T.x} y={T.y} open={paying ? ramp(f, p.paid.at, 10, EASE.out) : 0} text={paying ? dollars(money) : '$0'} bad={bad} hot={0.8 * wm} opacity={1} />
          <rect x={S.x + 20} y={K.y + 20} width={S.w - 40} height={K.h - 20} rx={12} fill={mixHex(c.structure, c.bg[2], 0.62)} stroke={c.structure} strokeWidth={6} /><rect x={S.x} y={K.y} width={S.w} height={34} rx={12} fill={mixHex(c.structure, c.bg[2], 0.3)} stroke={c.ink} strokeWidth={6} />
          <SvgText x={A.x} y={K.y + 104} size={48} weight={700} fill={c.claudeText} opacity={ck} halo={false}>Claude</SvgText>
          {Array.from({ length: 7 }, (_, i) => { const sw = (S.w + 24) / 7, x = S.x - 12 + i * sw; return <path key={i} d={`M ${x} ${S.y + S.h - 6} h ${sw} v 40 a ${sw / 2} 28 0 0 1 ${-sw} 0 Z`} fill={i % 2 ? mixHex(c.ink, c.structure, 0.2) : mixHex(c.structure, c.bg[2], 0.25)} stroke={c.ink} strokeWidth={6} strokeLinejoin="round" />; })}
          <rect x={S.x + 30} y={S.y} width={S.w - 60} height={S.h - 6} rx={18} fill={c.surface} stroke={c.ink} strokeWidth={6} /><SvgText x={S.x + S.w / 2} y={S.y + 50} size={S.sign} weight={700} fill={c.ink} halo={false}>{p.sign}</SvgText>
        </g>
        {bubble(p.test.ask, C.y + 60, 'guest')}{bubble(p.test.answer, C.y + 260, 'claude', ramp(f, p.test.okAt, 14, EASE.out))}
        <LongMessage x={M.x} y={M.y} w={M.w} h={M.h} run={run} id="shopMsg" k={mk} head={p.message.from ? { text: p.message.from.text, k: ramp(f, p.message.from.at, 16, EASE.out) } : undefined} />
        {paying && Array.from({ length: 9 }, (_, i) => { const t = (f - p.paid.at - i * ((p.paid.until - p.paid.at) / 9)) / 32; if (t <= 0 || t >= 1) return null; const e = EASE.smooth(t); return <Bill key={i} x={lerp(T.x, M.x + 240, e)} y={lerp(T.y - 60, 640, e) - 190 * Math.sin(Math.PI * e)} s={1} turn={-14 + 28 * e} opacity={Math.min(1, 8 * t, 8 * (1 - t))} />; })}
        {who && wk > 0.01 && (() => { const x = lerp(A.x, T.x, wm), y = lerp(A.y - 160, T.y - 316, wm) - 50 * Math.sin(Math.PI * wm); return <g opacity={Math.min(1, wk * 1.5)} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(0.6 + 0.4 * wk).toFixed(3)})`}><circle r={46} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={7} /><SvgText x={0} y={3} size={64} weight={700} fill={c.activeHi} halo={false}>?</SvgText></g>; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
