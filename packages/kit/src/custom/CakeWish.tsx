// CakeWish: three things the baker must not do still leave every other cake. One clear picture does the work; then the same with a prompt, and one real limit that stays.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { WISH, type CakeWishProps } from './cakeModel';
import { Baker, CakeSlice, OrderNote, VanillaCake } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { wrapInter } from '../theme/textWidth';
import { frameWindows } from './keyModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const CakeWish: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as CakeWishProps, f = useCurrentFrame(), c = usePalette(), G = WISH, S = G.sign, N = G.no, Q = G.still, K = G.card, M = G.limit;
  const sg = 1 - soft(f, p.signs.until - 10, 18), stop = 1 - soft(f, p.still.until - 12, 18), bk = ramp(f, p.baker.at, 20, EASE.out) * (1 - soft(f, p.prompts.at - 12, 18)), q = ramp(f, p.still.at, 18, EASE.out) * stop, ch = ramp(f, p.still.cheeseAt, 16, EASE.overshoot), wk = ramp(f, p.wish.at, 18, EASE.out) * (1 - soft(f, p.wish.until - 12, 18)), pk = 1 - soft(f, p.prompts.until - 12, 18), lim = ramp(f, p.limit.at, 20, EASE.out), nut = ramp(f, p.limit.nutAt, 14, EASE.out), last = ramp(f, p.last.at, 24, EASE.out), slide = soft(f, p.last.at - 10, 26), pulse = Math.max(0, ...p.last.pulses.map((a) => bump(f, a, 50)));
  const nutArt = (x: number, y: number, s: number) => <g transform={`translate(${x} ${y}) scale(${s})`} {...ROUND}><path d="M -64 -8 Q -58 72 0 88 Q 58 72 64 -8 Z" fill={mixHex(c.ink2, c.bg[2], 0.3)} stroke={c.bg[2]} strokeWidth={7} /><path d="M -76 -8 Q -72 -66 0 -66 Q 72 -66 76 -8 Z" fill={mixHex(c.ink2, c.bg[2], 0.62)} stroke={c.bg[2]} strokeWidth={7} /><path d="M 0 -68 q 2 -24 20 -30 M -44 -30 l 20 -16 M 0 -26 l 20 -18" fill="none" stroke={c.bg[2]} strokeWidth={7} /></g>;
  const card = (i: number, t: { text: string; at: number }, good: boolean) => { const k = ramp(f, t.at, 20, EASE.out) * pk, x = i ? 1824 - K.w : 96, ls = wrapInter(t.text, K.size, K.w - 110, 700), e = good ? c.ok : c.fail, mark = ramp(f, t.at + 22, 14, EASE.out), draw = ramp(f, t.at + 6, 44, EASE.linear), px = x + 120, pw = K.w - 240, py = K.y + 262; return k <= 0.01 ? null : <g key={i} opacity={k} transform={`translate(0 ${(30 * (1 - k)).toFixed(2)})`}><rect x={x} y={K.y} width={K.w} height={K.h} rx={28} fill={c.surface} stroke={e} strokeWidth={6} strokeDasharray={good ? undefined : '24 16'} />{ls.map((l, j) => <SvgText key={j} x={x + K.w / 2} y={K.y + 112 + (j - (ls.length - 1) / 2) * K.line} size={K.size} weight={700} fill={c.ink} halo={false}>{l}</SvgText>)}
    <rect x={px - 40} y={py - 44} width={pw + 80} height={426} rx={18} fill={mixHex(c.ink, c.structure, 0.12)} />{Array.from({ length: good ? 8 : 5 }, (_, j) => { const u = Math.min(1, Math.max(0, draw * (good ? 8 : 5) - j)), y = good ? py + 44 * j + (j > 3 ? 32 : 0) : py + 12 + 76 * j; return u <= 0.01 ? null : good ? <path key={j} d={`M ${px} ${y} h ${pw * [1, 0.94, 1, 0.56, 0.97, 1, 0.9, 0.4][j] * u}`} stroke={mixHex(c.bg[2], c.active, 0.3)} strokeWidth={18} strokeLinecap="round" /> : <g key={j}><circle cx={px + 6} cy={y} r={17} fill={c.bg[2]} opacity={0.8} /><path d={`M ${px + 62} ${y} h ${(pw - 62) * [0.6, 0.8, 0.5, 0.7, 0.45][j] * u}`} stroke={c.bg[2]} strokeWidth={18} strokeLinecap="round" opacity={0.5} /></g>; })}<Badge x={x + K.w - 14} y={K.y + 14} is={good ? 'ok' : 'fail'} k={mark} r={46} /></g>; };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {sg > 0.01 && [p.signs.do, p.signs.avoid].map((t, i) => { const k = ramp(f, t.at, 18, EASE.overshoot), x = i ? 1824 - S.w : 96, e = i ? c.fail : c.ok; return k <= 0.01 ? null : <g key={i} opacity={Math.min(1, k) * sg} transform={`translate(${x + S.w / 2} ${S.y + S.h / 2}) scale(${(0.86 + 0.14 * k).toFixed(3)})`}><rect x={-S.w / 2} y={-S.h / 2} width={S.w} height={S.h} rx={34} fill={mixHex(c.surface, e, 0.14)} stroke={e} strokeWidth={8} strokeDasharray={i ? '26 18' : undefined} /><SvgText x={0} y={110} size={S.size} weight={700} fill={c.ink} halo={false}>{t.text}</SvgText><path d={i ? 'M -54 -118 L 54 -10 M 54 -118 L -54 -10' : 'M -74 -60 L -22 -8 L 84 -122'} fill="none" stroke={e} strokeWidth={22} {...ROUND} /></g>; })}
        {bk > 0.01 && <Baker x={G.baker.x} y={G.baker.y} s={G.baker.s} opacity={bk} happy={0.6 - 0.8 * bump(f, p.still.at, 80) + 0.4 * ramp(f, p.wish.okAt, 14, EASE.out)} />}
        {stop > 0.01 && p.no.map((x, i) => { const k = ramp(f, x.at, 16, EASE.out) * stop, X = N.x + i * (N.w + N.gap), cr = ramp(f, x.at + 8, 12, EASE.out); return k <= 0.01 ? null : <g key={i} opacity={k}><rect x={X} y={N.y} width={N.w} height={N.h} rx={26} fill={mixHex(c.surface, c.fail, 0.1)} stroke={c.fail} strokeWidth={6} strokeDasharray="22 15" /><CakeSlice x={X + N.w / 2} y={N.y + 126} s={1.12} kind={x.kind} /><SvgText x={X + N.w / 2} y={N.y + N.h - 44} size={N.size} weight={700} fill={c.ink} halo={false}>{x.kind}</SvgText><path d={`M ${X + 60} ${N.y + 40} L ${lerp(X + 60, X + N.w - 60, cr)} ${lerp(N.y + 40, N.y + 214, cr)}`} stroke={c.fail} strokeWidth={14} strokeLinecap="round" /></g>; })}
        {q > 0.01 && <g opacity={q}><rect x={Q.x} y={Q.y} width={Q.w} height={Q.h} rx={28} fill={c.bg[2]} stroke={c.ink2} strokeWidth={7} strokeDasharray="26 18" />{ch < 0.5 ? <SvgText x={Q.x + Q.w / 2} y={Q.y + Q.h / 2 + 8} size={220} weight={700} fill={c.ink2} halo={false}>?</SvgText> : <g opacity={Math.min(1, ch)}><CakeSlice x={Q.x + 370} y={Q.y + Q.h / 2 + 4} s={2.1 + 0.2 * ch} kind="cheese" /><SvgText x={Q.x + 680} y={Q.y + Q.h / 2 + 4} size={54} weight={700} anchor="start" fill={c.ink} halo={false}>{p.still.text}</SvgText></g>}</g>}
        {wk > 0.01 && <g opacity={wk}><SvgText x={G.wish.x} y={G.wish.y} size={G.wish.size} weight={700} fill={c.ink} halo={false}>{p.wish.text}</SvgText><VanillaCake x={G.wish.x} base={G.wish.base + 40} s={G.wish.s} k={ramp(f, p.wish.at, 22, EASE.out)} berries={ramp(f, p.wish.berriesAt, 34, EASE.linear)} /><Badge x={G.wish.x + 440} y={G.wish.y + 170} is="ok" k={ramp(f, p.wish.okAt, 14, EASE.overshoot)} r={60} /></g>}
        {pk > 0.01 && <g>{card(0, p.prompts.bad, false)}{card(1, p.prompts.good, true)}{(() => { const k = ramp(f, p.prompts.good.at, 16, EASE.out) * pk; return k <= 0.01 ? null : <path d={`M ${912} ${K.y + K.h / 2} H ${lerp(912, 1002, k)} m -26 -26 l 26 26 l -26 26`} fill="none" stroke={c.activeHi} strokeWidth={14} opacity={k} {...ROUND} />; })()}</g>}
        {lim > 0.01 && <g opacity={lim} transform={`translate(${lerp(960, M.x + M.w / 2, slide).toFixed(2)} ${lerp(510, M.y + M.h / 2, slide).toFixed(2)}) scale(${lerp(1.55, 1, slide).toFixed(4)}) translate(${-M.x - M.w / 2} ${-M.y - M.h / 2})`}><OrderNote x={M.x} y={M.y} w={M.w} h={M.h} size={56} line={60} lines={[]} hot={bump(f, p.limit.nutAt, 50)}><SvgText x={M.w / 2} y={M.h - 62} size={56} weight={700} fill={c.bg[2]} halo={false}>{p.limit.text}</SvgText>{nutArt(M.w / 2, 146, 1.25)}<path d={`M ${M.w / 2 - 120} 50 L ${lerp(M.w / 2 - 120, M.w / 2 + 120, nut)} ${lerp(50, 262, nut)}`} stroke={mixHex(c.fail, c.bg[2], 0.2)} strokeWidth={16} strokeLinecap="round" opacity={nut} /></OrderNote></g>}
        {last > 0.01 && <g opacity={last}><VanillaCake x={G.wish.x} base={844} s={G.wish.s * (1.2 + 0.03 * pulse)} k={last} />{[0, 1, 2].map((i) => { const t = bump(f, p.last.at + 24 + 9 * i, 46), [x, y] = [[740, 400], [1730, 330], [1760, 640]][i]; return t <= 0.01 ? null : <path key={i} d={`M ${x} ${y - 40 * t} v ${80 * t} M ${x - 40 * t} ${y} h ${80 * t}`} stroke={c.activeHi} strokeWidth={9} strokeLinecap="round" />; })}</g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
