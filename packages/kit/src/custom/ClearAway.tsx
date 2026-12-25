// ClearAway: web pages pile up in a grid, one for every search. The oldest turn into thin empty frames, the newest stay, and the bar gets short again.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { Clerk } from './hotelThings';
import { CLEAR, clearAtOf, clearWindows, pageAt, pageSpot, pagesFull, type ClearAwayProps } from './sessionModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => clearWindows(props as unknown as ClearAwayProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const ClearAway: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ClearAwayProps, f = useCurrentFrame(), c = usePalette(), K = CLEAR, cream = creamOf(c), dark = c.bg[2], old = soft(f, p.oldAt, 30), n = pagesFull(p, f), came = Array.from({ length: p.count }, (_, i) => i).filter((i) => f >= pageAt(p, i)).length, sign = ramp(f, p.sign.at, 20, EASE.overshoot), ck = ramp(f, 2, 18, EASE.out);
  const share = Array.from({ length: p.count }, (_, i) => ramp(f, pageAt(p, i), 12, EASE.out) * (1 - soft(f, clearAtOf(p, i) ?? 1e9, 16))).reduce((a, b) => a + b, 0) / p.count, bar = ramp(f, p.bar.at, 16, EASE.out), sx = K.x + (K.cols * (K.w + K.gap) - K.gap) / 2, sy = pageSpot(5).y + 90;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {Array.from({ length: p.count }, (_, i) => { const q = pageSpot(i), k = ramp(f, pageAt(p, i), 16, EASE.out), out = clearAtOf(p, i), g = out === undefined ? 0 : soft(f, out, 16), dim = out === undefined ? 0 : old, fresh = out === undefined ? soft(f, p.oldAt, 30) : 0, dx = lerp(K.claude.x - q.x, 0, k), dy = lerp(K.claude.y + 60 - q.y, 0, k), x = -K.w / 2, y = -K.h / 2; return k <= 0.01 ? null : (
          <g key={i} opacity={Math.min(1, 2 * k) * (1 - (out === undefined ? 0 : 0.72) * Math.min(1, sign))} transform={`translate(${(q.x + dx).toFixed(2)} ${(q.y + dy).toFixed(2)}) scale(${(0.3 + 0.7 * k).toFixed(4)})`} {...ROUND}>
            {g < 1 && <g opacity={1 - g}><rect x={x} y={y} width={K.w} height={K.h} rx={14} fill={mixHex(cream, dark, 0.5 * dim)} stroke={mixHex(mixHex(c.structure, c.ink3, dim), c.active, fresh)} strokeWidth={6 + 3 * fresh} /><path d={`M ${x + 4} ${y + 36} h ${K.w - 8}`} stroke={mixHex(c.structure, c.ink3, dim)} strokeWidth={5} />{[0, 1, 2].map((j) => <circle key={j} cx={x + 22 + 20 * j} cy={y + 20} r={6} fill={mixHex(c.structure, c.ink3, dim)} />)}<rect x={x + 18} y={y + 54} width={64} height={52} rx={8} fill={mixHex(mixHex(c.structure, cream, 0.35), dark, 0.4 * dim)} /><path d={`M ${x + 100} ${y + 64} h ${[86, 66, 78][i % 3]} M ${x + 100} ${y + 94} h ${[60, 84, 50][i % 3]} M ${x + 22} ${y + 130} h ${[150, 120, 160][i % 3]}`} stroke={dark} strokeWidth={10} opacity={0.42} /></g>}
            {g > 0.01 && <g opacity={g}><rect x={x + 3} y={y + 3} width={K.w - 6} height={K.h - 6} rx={14} fill="none" stroke={c.ink3} strokeWidth={5} strokeDasharray="14 12" /><path d={`M -34 0 h 68`} stroke={c.ink3} strokeWidth={9} opacity={0.8} /></g>}</g>); })}
        {/* the small sign that stays behind, seen from near */}
        {sign > 0.01 && <g opacity={Math.min(1, sign)} transform={`translate(${sx} ${lerp(sy - 60, sy, Math.min(1, sign)).toFixed(2)}) scale(${(0.5 + 0.5 * sign).toFixed(4)})`} {...ROUND}><rect x={-K.sign.w / 2} y={-K.sign.h / 2} width={K.sign.w} height={K.sign.h} rx={26} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={8} strokeDasharray="26 18" /><SvgText x={0} y={4} size={K.sign.size} weight={700} fill={c.ink} halo={false}>{p.sign.text}</SvgText></g>}
        <Clerk x={K.claude.x} y={K.claude.y + 26 * (1 - ck)} s={K.claude.s} m={1} opacity={ck} look={-1} />
        <g opacity={ramp(f, p.pages.at, 14, EASE.out)}><SvgText x={K.count.x - 16} y={K.count.y} size={128} weight={700} anchor="end" fill={mixHex(c.activeHi, c.ink, bump(f, p.clear.until, 40))} halo={false}>{String(f < p.clear.at ? came : n)}</SvgText><SvgText x={K.count.x + 8} y={K.count.y + 16} size={50} weight={700} anchor="start" fill={c.ink} halo={false}>{p.unit}</SvgText></g>
        <g opacity={bar} {...ROUND}><rect x={K.bar.x} y={K.bar.y} width={K.bar.w} height={K.bar.h} rx={18} fill={c.bg[2]} stroke={c.structure} strokeWidth={6} /><rect x={K.bar.x + 9} y={K.bar.y + 9} width={Math.max(0, (K.bar.w - 18) * share)} height={K.bar.h - 18} rx={11} fill={mixHex(c.structure, c.active, soft(f, p.clear.at, 30))} /><SvgText x={K.bar.x + K.bar.w / 2} y={K.bar.y + K.bar.h + 42} size={44} weight={700} fill={c.ink2} halo={false}>{p.bar.name}</SvgText></g>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
