// TwoScreens: the same answer on two screens, each with its own clock. Left nothing for a long time, then everything; right the first word after a second. Under them the numbers: first word, last word,
// price. Then the right screen starts again: the first word comes later, and once more with a sign that something is happening.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { mixHex } from './color';
import { Face } from './deskThings';
import { ROUND, bump, lerp } from './flowShared';
import { SCREENS, screenAt, screensWindows, type TwoScreensProps } from './radioModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => screensWindows(props as unknown as TwoScreensProps);

export const TwoScreens: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as TwoScreensProps, f = useCurrentFrame(), c = usePalette(), S = SCREENS, on = ramp(f, 0, 18, EASE.out), pr = ramp(f, p.price.at, 16, EASE.out), hot = Math.max(0, ...p.hot.map((a) => bump(f, a, 70))), same = Math.max(0, ...p.same.map((a) => bump(f, a, 60)));
  const sec = (n: number) => `${Math.round(n)} s`;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {([0, 1] as const).map((i) => {
          const q = p.screens[i], s = screenAt(p, i, f), x = S.x[i], r = x + S.w, back = p.think && f >= p.think.at && i === 0 ? ramp(f, p.think.at, 16, EASE.out) : 0, wait = f < q.run.at ? 0 : 1, got = s.lines > 0, feel = p.feelAt !== undefined ? ramp(f, p.feelAt, 16, EASE.out) : 0, k = ramp(f, 4 + 8 * i, 18, EASE.out), newer = p.think ? bump(f, p.think.firstAt, 50) : 0;
          const happy = i === 1 ? (s.first !== null && got ? 1 : 0.4) : got ? 0.6 : 0.4 - 0.4 * Math.min(1, s.sec / 8), fv = s.first !== null;
          return (
            <g key={i} opacity={k * (1 - 0.6 * back)} transform={`translate(0 ${(1 - k) * 24})`}>
              <SvgText x={x + 6} y={S.head} size={48} weight={700} anchor="start" fill={c.ink} halo={false}>{q.name}</SvgText>
              <SvgText x={r - 6} y={S.head} size={68} weight={700} anchor="end" fill={wait ? c.activeHi : c.ink3} halo={false}>{sec(Math.floor(s.sec + 1e-6))}</SvgText>
              <rect x={x} y={S.y} width={S.w} height={S.h} rx={26} fill={c.surface} stroke={got ? c.claude : c.structure} strokeWidth={6} />
              {Array.from({ length: S.lines }, (_, j) => { const n = Math.min(1, Math.max(0, s.lines - j)), len = (S.w - 270) * [0.96, 0.84, 1, 0.76, 0.92, 0.5][j]; return n <= 0 ? null : <path key={j} d={`M ${x + 46} ${S.lineY + j * S.step - 10} h ${(len * n).toFixed(1)}`} stroke={mixHex(c.claude, c.claudeText, 0.35)} strokeWidth={20} {...ROUND} />; })}
              {!got && !s.thinking && <path d={`M ${x + 46} ${S.lineY - 32} v 44`} stroke={c.ink2} strokeWidth={7} opacity={wait ? 0.35 + 0.65 * Math.max(0, Math.sin(f / 7)) : 0.5} {...ROUND} />}
              {s.thinking && p.think && (() => { const tk = ramp(f, p.think.showAt, 14, EASE.out), tw = interWidth(p.think.text, 48, 700) + 200; return <g opacity={tk} transform={`translate(${x + 40} ${S.y + S.h / 2 - 48})`}><rect width={tw} height={96} rx={48} fill={c.claudeSoft} stroke={c.claude} strokeWidth={5} /><SvgText x={40} y={49} size={48} weight={700} anchor="start" fill={c.claudeText} halo={false}>{p.think.text}</SvgText>{[0, 1, 2].map((d) => <circle key={d} cx={tw - 128 + d * 40} cy={50 - 9 * Math.max(0, Math.sin((f - d * 6) / 6))} r={11} fill={c.claudeText} />)}</g>; })()}
              <Face x={r - 104} y={S.y + S.h - 4 - 190 * (0.64 + 0.1 * feel * i)} s={0.64 + 0.1 * feel * i} happy={happy} />
              {[p.rows.first, p.rows.last, p.rows.price].map((name, j) => {
                const y = S.rows[j], show = j === 0 ? fv : j === 1 ? s.last !== null : f >= p.price.at, a = j === 0 ? (i === 0 ? q.run.firstAt : q.run.firstAt) : j === 1 ? q.run.lastAt : p.price.at, v = show ? ramp(f, a, 14, EASE.out) : 0, h = j === 0 ? Math.max(hot, i === 1 ? newer : 0) : j === 1 ? same : 0, rk = j === 2 ? pr : on;
                const val = j === 0 ? (s.first !== null ? sec(s.first) : '') : j === 1 ? (s.last !== null ? sec(s.last) : '') : p.price.text;
                return <g key={j} opacity={rk}><rect x={x} y={y - 34} width={S.w} height={68} rx={18} fill={mixHex(c.surface, c.active, 0.32 * h)} stroke={mixHex(c.structure, c.activeHi, h)} strokeWidth={3 + 3 * h} /><SvgText x={x + 30} y={y + 1} size={S.size} weight={600} anchor="start" fill={c.ink} halo={false}>{name}</SvgText><SvgText x={r - 30} y={y + 1} size={j === 2 ? 42 : 54} weight={700} anchor="end" fill={j === 0 && i === 1 ? c.activeHi : c.ink} opacity={v} halo={false}>{val}</SvgText>{j === 2 && <path d={`M ${r - 30 - interWidth(p.price.text, 42, 700)} ${y + 28} h ${interWidth(p.price.text, 42, 700)}`} stroke={c.activeHi} strokeWidth={5} opacity={Math.max(bump(f, p.price.inAt, 50), bump(f, p.price.outAt, 50))} {...ROUND} />}</g>;
              })}
            </g>
          );
        })}
        {/* the same end on both sides */}
        {same > 0.02 && <path d={`M ${lerp(960, S.x[0] + S.w + 2, same)} ${S.rows[1]} H ${lerp(960, S.x[1] - 2, same)}`} stroke={c.activeHi} strokeWidth={9} opacity={same} {...ROUND} />}
        {(() => { const k = ramp(f, p.labelAt, 14, EASE.out), b = bump(f, p.labelAt, 40); return <SvgText x={1824} y={104} size={42 + 8 * b} weight={700} anchor="end" fill={mixHex(c.ink2, c.activeHi, b)} opacity={k} halo={false}>{p.label}</SvgText>; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
