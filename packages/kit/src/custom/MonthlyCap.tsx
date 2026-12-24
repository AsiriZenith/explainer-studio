// MonthlyCap: the same bucket, but the tap is locked. Every retry comes back empty, until the cap is raised or a new month begins.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { CAP, capWindows, clamp01, type MonthlyCapProps } from './doorModel';
import { Bucket, Calendar, Cup } from './doorThings';
import { ROUND, bump, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => capWindows(props as unknown as MonthlyCapProps);

export const MonthlyCap: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as MonthlyCapProps, f = useCurrentFrame(), c = usePalette(), B = CAP.bucket, K = CAP.code, T = CAP.two, on = ramp(f, 0, 18, EASE.out), kk = ramp(f, p.code.at, 18, EASE.out), gk = ramp(f, p.code.gistAt, 16, EASE.out), vk = p.code.verdict ? ramp(f, p.code.verdict.at, 16, EASE.out) : 0, lock = ramp(f, p.tapAt, 16, EASE.out), rk = ramp(f, p.raise.at, 20, EASE.out), mk = ramp(f, p.month.at, 20, EASE.out), days = 32 - p.month.from, step = 5, dayAt = p.month.at + 10, u = clamp01((f - dayAt) / (step * days)), i = Math.floor(u * days), day = i >= days ? 1 : p.month.from + i, fresh = ramp(f, dayAt + step * days, 18, EASE.out), level = 0.55 * ramp(f, dayAt + step * days + 6, 70, EASE.smooth);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <Bucket id="cap" x={B.x} y={B.y} s={B.s} level={level} f={f} drip={Math.max(1 - lock, fresh)} lock={lock * (1 - fresh)} dry={lock * (1 - fresh)} opacity={on} />
        {p.tries.map((a, j) => { const t = f - a; if (t < 0 || t > 54) return null; const v = t < 16 ? EASE.smooth(t / 16) : 1 - EASE.smooth(clamp01((t - 22) / 26)); return <Cup key={j} x={lerp(B.x + 400, B.x + 60, v)} y={lerp(B.y - 150, B.y + 380, v)} s={1.1} fill={0} bad={ramp(f, a + 18, 8, EASE.out)} opacity={clamp01(Math.min(t / 5, (44 - t) / 10))} />; })}
        <g opacity={kk} transform={`translate(${((1 - kk) * 40).toFixed(2)} 0)`}><rect x={K.x} y={K.y} width={K.w} height={K.h} rx={28} fill={mixHex(c.surface, c.fail, 0.18)} stroke={c.fail} strokeWidth={7} strokeDasharray="22 15" /><SvgText x={K.x + (gk > 0 ? lerp(K.w / 2, 170, gk) : K.w / 2)} y={K.y + K.h / 2 + 4} size={120} weight={700} mono fill={c.ink} halo={false}>{p.code.text}</SvgText><SvgText x={K.x + 320} y={K.y + K.h / 2 + 2 - 34 * vk} size={50} weight={700} anchor="start" fill={c.ink} opacity={gk} halo={false}>{p.code.gist}</SvgText>{p.code.verdict && vk > 0.01 && <SvgText x={K.x + 320} y={K.y + K.h / 2 + 40} size={48} weight={700} anchor="start" fill={mixHex(c.fail, c.ink, 0.35)} opacity={vk} halo={false}>{p.code.verdict.text}</SvgText>}</g>
        {rk > 0.01 && (() => { const x = T.x[0], h = 60 * ramp(f, p.raise.at + 8, 30, EASE.smooth), g = bump(f, p.raise.at + 6, 50), top = T.y + 178 - h; return <g opacity={rk} transform={`translate(0 ${((1 - rk) * 30).toFixed(2)})`}><rect x={x} y={T.y} width={T.w} height={T.h} rx={28} fill={c.surface} stroke={mixHex(c.structure, c.activeHi, g)} strokeWidth={6} /><rect x={x + 110} y={T.y + 178} width={120} height={112} fill={mixHex(c.structure, c.bg[2], 0.3)} /><path d={`M ${x + 110} ${T.y + 60} V ${T.y + 290} H ${x + 230} V ${T.y + 60}`} fill="none" stroke={c.ink} strokeWidth={7} {...ROUND} /><path d={`M ${x + 84} ${top} H ${x + 256}`} stroke={c.activeHi} strokeWidth={12} strokeLinecap="round" /><path d={`M ${x + 306} ${T.y + 190} V ${T.y + 100} M ${x + 280} ${T.y + 126} L ${x + 306} ${T.y + 98} L ${x + 332} ${T.y + 126}`} fill="none" stroke={c.active} strokeWidth={11} {...ROUND} /><SvgText x={x + T.w / 2} y={T.y + 348} size={T.size} weight={700} fill={c.ink} halo={false}>{p.raise.text}</SvgText></g>; })()}
        {mk > 0.01 && <g opacity={mk} transform={`translate(0 ${((1 - mk) * 30).toFixed(2)})`}><rect x={T.x[1]} y={T.y} width={T.w} height={T.h} rx={28} fill={c.surface} stroke={fresh > 0.5 ? c.ok : c.structure} strokeWidth={6} /><Calendar x={T.x[1] + 86} y={T.y + 52} w={220} h={236} day={day} flip={u > 0 && u < 1 ? (u * days) % 1 : 0} ok={fresh} /><Badge x={T.x[1] + 306} y={T.y + 60} is="ok" k={fresh} r={36} /><SvgText x={T.x[1] + T.w / 2} y={T.y + 348} size={T.size} weight={700} fill={c.ink} halo={false}>{p.month.text}</SvgText></g>}
        {p.note && <SvgText x={960} y={CAP.note.y} size={CAP.note.size} weight={600} mono fill={c.ink2} opacity={ramp(f, p.note.at, 16, EASE.out)} halo={false}>{p.note.text}</SvgText>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
