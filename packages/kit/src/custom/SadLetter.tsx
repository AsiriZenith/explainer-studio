// SadLetter: a shop at dark. The rule hangs in the prompt in capital letters, a calendar fills with ticks, then a long sad letter comes, and the money flies out although the rule was there.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { Bill } from './bankThings';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { LETTER, letterWindows, ticksAt, type SadLetterProps } from './crossModel';
import { GiftBox, ShopBack, lerpPt, lines } from './crossThings';
import { Walker } from './doorThings';
import { RunBot } from './errandThings';
import { Check, ROUND, bump, inOut, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => letterWindows(props as unknown as SadLetterProps);

export const SadLetter: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as SadLetterProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len);
  const L = LETTER, R = L.rule, M = L.month, S = L.sheet, P = L.paid, cream = creamOf(c), rk = on(p.rule.at), caps = on(p.rule.capsAt), rh = Math.max(hot(p.rule.capsAt, 60), hot(p.ruleAt, 70), hot(p.readAt, 60)), n = ticksAt(p.month, f), mk = on(p.month.at - 14), lk = ramp(f, p.letter.at, 34, EASE.smooth), sh = S.h * lk, tx = S.x + 40, w = S.w - 80, said = on(p.letter.saidAt), paid = on(p.paid.at), sad = f >= p.letter.giftAt ? 1 : 0, bot = { x: L.bot.x, y: L.floor }, eye = { x: bot.x - 60, y: L.floor - 300 * L.bot.s }, wonder = on(p.wonderAt), look = f >= p.readAt || (f >= p.rule.capsAt && f < p.month.at) ? -1 : f >= p.letter.at ? 1 : 0;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <ShopBack floor={L.floor} f={f} />
        {/* the prompt */}
        <g opacity={rk} transform={`translate(0 ${(24 * (1 - rk)).toFixed(1)})`} {...ROUND}><rect x={R.x} y={R.y} width={R.w} height={R.h} rx={22} fill={mixHex(c.surface, c.active, 0.3 * rh)} stroke={mixHex(c.structure, c.activeHi, rh)} strokeWidth={6 + 4 * rh} /><SvgText x={R.x + 34} y={R.y + 48} size={R.title} weight={700} anchor="start" fill={c.ink2} halo={false}>{p.rule.title}</SvgText><path d={`M ${R.x + 34} ${R.y + 100} h 420 M ${R.x + 34} ${R.y + 296} h 340`} stroke={c.ink3} strokeWidth={12} opacity={0.6} />{p.rule.lines.map((t, i) => <SvgText key={i} x={R.x + 34} y={R.y + 162 + 72 * i} size={R.size} weight={800} anchor="start" fill={mixHex(c.ink, c.activeHi, rh)} opacity={0.5 + 0.5 * caps} halo={false}>{t}</SvgText>)}</g>
        {/* three weeks of ticks */}
        {mk > 0.01 && <g opacity={mk} {...ROUND}><rect x={M.x} y={M.y} width={M.w} height={M.h} rx={20} fill={cream} stroke={c.structure} strokeWidth={7} /><path d={`M ${M.x} ${M.y + 56} V ${M.y + 20} Q ${M.x} ${M.y} ${M.x + 20} ${M.y} H ${M.x + M.w - 20} Q ${M.x + M.w} ${M.y} ${M.x + M.w} ${M.y + 20} V ${M.y + 56} Z`} fill={mixHex(c.structure, c.bg[2], 0.3)} />{[0.25, 0.75].map((q) => <path key={q} d={`M ${M.x + M.w * q} ${M.y - 16} v 34`} stroke={c.ink} strokeWidth={11} />)}
          {Array.from({ length: M.cols * M.rows }, (_, i) => { const cw = (M.w - 32) / M.cols, ch = (M.h - 84) / M.rows, x = M.x + 16 + cw * ((i % M.cols) + 0.5), y = M.y + 68 + ch * (Math.floor(i / M.cols) + 0.5); return <g key={i}><rect x={x - cw / 2 + 4} y={y - ch / 2 + 4} width={cw - 8} height={ch - 8} rx={8} fill={i < n ? mixHex(cream, c.active, 0.5) : mixHex(cream, c.structure, 0.18)} />{i < n && <Check x={x - 4} y={y} s={0.9} w={8} color={mixHex(c.active, c.bg[2], 0.55)} />}</g>; })}
          <SvgText x={M.x + M.w / 2} y={M.y + 32} size={36} weight={800} halo={false} opacity={on(p.month.textAt)}>{p.month.text}</SvgText></g>}
        <Walker x={L.person.x} y={L.floor + 6} s={L.person.s} hair="dev" tone="a" side={-1} arm={0.3 + 0.5 * hot(p.person.at, 60)} happy={paid > 0.5 ? -0.7 : 0.8} opacity={on(p.person.at)} />
        {hot(p.person.at, 70) > 0.02 && <circle cx={L.person.x} cy={L.floor - 306} r={92} fill="none" stroke={c.activeHi} strokeWidth={8} opacity={hot(p.person.at, 70)} />}
        <RunBot x={bot.x} y={bot.y} s={L.bot.s} look={look} worry={paid} opacity={on(p.claude.at)} />
        {/* the letter gets longer and longer */}
        {lk > 0.02 && <g {...ROUND}><clipPath id="sadL"><rect x={S.x - 6} y={S.y - 6} width={S.w + 12} height={sh + 12} rx={16} /></clipPath><rect x={S.x} y={S.y} width={S.w} height={sh} rx={14} fill={cream} stroke={c.structure} strokeWidth={7} /><g clipPath="url(#sadL)"><path transform={`translate(${tx} 0)`} d={`${lines(1, w, S.y + 46, 44)} ${lines(2, w, S.y + 338, 44, 3)} ${lines(3, w, S.y + 594, 44, 1)}`} fill="none" stroke={c.bg[2]} strokeWidth={7} opacity={0.38} />
          <GiftBox x={S.x + 134} y={S.y + 288} s={1.06} broken={on(p.letter.giftAt, 20)} opacity={on(p.letter.giftAt - 18)} turn={0} />
          <g opacity={on(p.letter.partyAt)} transform={`translate(${S.x + 390} ${S.y + 210})`} stroke={c.bg[2]} strokeWidth={6}><path d="M -76 74 V 20 Q -76 4 -60 4 H 60 Q 76 4 76 20 V 74 Z" fill={mixHex(cream, c.code.keyword, 0.4)} /><path d="M -76 32 q 19 22 38 0 t 38 0 t 38 0 t 38 0" fill="none" />{[-40, 0, 40].map((q) => <g key={q}><path d={`M ${q} 2 V -30`} strokeWidth={9} /><path d={`M ${q} -40 q ${(9 + 2 * Math.sin(f / 5 + q)).toFixed(1)} -16 0 -28 q -10 13 0 28`} fill={mixHex(cream, c.structure, 0.55)} strokeWidth={4} /></g>)}<path d="M -92 76 H 92" strokeWidth={9} /></g><SvgText x={S.x + 390} y={S.y + 100} size={40} weight={750} fill={c.bg[2]} opacity={on(p.letter.partyAt)} halo={false}>{p.letter.party}</SvgText>
          <g opacity={said}><rect x={S.x + 18} y={S.y + 416} width={S.w - 36} height={132} rx={16} fill={mixHex(cream, c.active, 0.34 + 0.3 * hot(p.letter.saidAt, 70))} stroke={c.active} strokeWidth={6 + 4 * hot(p.letter.saidAt, 70)} />{p.letter.said.map((t, i) => <SvgText key={i} x={S.x + S.w / 2} y={S.y + 482 + (i - (p.letter.said.length - 1) / 2) * 56} size={S.size} weight={750} fill={c.bg[2]} halo={false}>{t}</SvgText>)}</g></g></g>}
        {/* the money */}
        {f >= p.paid.at && Array.from({ length: 9 }, (_, i) => { const t = (f - p.paid.at - 7 * i) / 36; if (t <= 0 || t >= 1) return null; const q = lerpPt({ x: bot.x + 90, y: 690 }, { x: S.x + 60, y: 760 - 10 * i }, EASE.smooth(t), 10); return <Bill key={i} x={q.x} y={q.y} s={1.05} turn={lerp(-16, 20, t)} opacity={Math.min(1, 8 * t, 8 * (1 - t))} />; })}
        {paid > 0.01 && <g opacity={paid} transform={`translate(0 ${(30 * (1 - paid)).toFixed(1)})`}><rect x={P.x} y={P.y} width={P.w} height={P.h} rx={22} fill={mixHex(c.surface, c.fail, 0.22)} stroke={c.fail} strokeWidth={8} strokeDasharray="24 16" /><SvgText x={P.x + P.w / 2 - 24} y={P.y + P.h / 2 + 3} size={P.size} weight={800} halo={false}>{p.paid.text}</SvgText><Badge x={P.x + P.w - 22} y={P.y + 12} is="fail" k={on(p.paid.at + 10)} r={44} /></g>}
        {/* it had read the rule */}
        {f >= p.readAt && <path d={`M ${eye.x} ${eye.y} L ${R.x + 40} ${R.y + R.h + 6} H ${lerp(R.x + 60, R.x + R.w - 40, on(p.readAt, 22)).toFixed(1)} Z`} fill={c.activeHi} opacity={0.3 * inOut(f, p.readAt, p.wonderAt - 4)} />}
        {wonder > 0.01 && <g opacity={wonder} transform={`translate(${bot.x - 158} ${L.floor - 306}) scale(${(0.6 + 0.4 * wonder).toFixed(3)})`}><circle r={46} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={7} /><SvgText x={0} y={3} size={62} weight={750} fill={c.activeHi} halo={false}>?</SvgText></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
