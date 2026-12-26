// TraceCode: a function that prints every step, large, and beside it a small printer: steps pass by, and for each of them a slip of paper comes out. The labels and the number of values are read from the code.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { CodeSheet } from './CodeSheet';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { codeFit } from './crossModel';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { TCODE, rollLength, traceCodeWindows, type TraceCodeProps } from './traceModel';
import { StepSign, edgeOf } from './traceThings';
import type { StepKind } from './traceModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => traceCodeWindows(props as unknown as TraceCodeProps);
const PASS: StepKind[] = ['message', 'call', 'result', 'write', 'answer'];

export const TraceCode: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as TraceCodeProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len);
  const K = TCODE.code, R = TCODE.roll, cream = creamOf(c), size = codeFit(p.lines, K.w, TCODE.sizes) ?? 34, bottom = K.y + p.lines.length * size * TCODE.lineH + 2 * K.pad, len = rollLength(p, f), cx = R.x + R.w / 2, count = on(p.count.at), dark = c.bg[2], run = p.slips.some((s) => f >= s.at - 4 && f < s.rows[s.rows.length - 1].at + 14);
  let h = 0; const rows: React.ReactNode[] = [];
  for (const s of p.slips) { const k = on(s.at, 12); h += 58 * Math.min(1, Math.max(0, (f - s.at) / 12)); if (k > 0.01) rows.push(<g key={s.label} opacity={k}><rect x={R.x + 24} y={R.top + h - 48} width={R.w - 48} height={48} rx={8} fill={mixHex(c.structure, dark, 0.3)} /><SvgText x={R.x + 42} y={R.top + h - 22} size={36} weight={750} mono anchor="start" halo={false}>{s.label}</SvgText></g>); for (const r of s.rows) { const q = on(r.at, 10); h += R.row * Math.min(1, Math.max(0, (f - r.at) / 10)); if (q > 0.01) rows.push(<g key={`${s.label}${r.text}`} opacity={q}><SvgText x={R.x + 34} y={R.top + h - 20} size={R.size} weight={700} mono anchor="start" fill={dark} halo={false}>{r.text}</SvgText>{r.note && <SvgText x={R.x + R.w - 26} y={R.top + h - 20} size={32} weight={650} anchor="end" fill={mixHex(dark, c.structure, 0.5)} halo={false}>{r.note}</SvgText>}</g>); } h += 16 * Math.min(1, Math.max(0, (f - s.at) / 12)); }
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {/* the steps pass by */}
        <clipPath id="tc-belt"><rect x={R.x - 20} y={140} width={R.w + 40} height={110} rx={20} /></clipPath><g opacity={on(p.passAt - 8)}><rect x={R.x - 20} y={140} width={R.w + 40} height={110} rx={20} fill={mixHex(c.bg[2], c.structure, 0.14)} /><g clipPath="url(#tc-belt)">{PASS.map((kind, i) => { const span = 5 * 104, x = R.x - 70 + ((((f - p.passAt) * 1.5 + i * 104) % span) + span) % span; return <StepSign key={kind} x={x} y={188} s={0.94} kind={kind} color={kind === 'write' || kind === 'answer' ? c.claude : edgeOf(c)} />; })}</g><path d={`M ${R.x - 20} 240 h ${R.w + 40}`} stroke={c.structure} strokeWidth={8} {...ROUND} /></g>
        {/* the paper, then the printer over its upper edge */}
        <g opacity={on(p.at + 8)} {...ROUND}>{len > 2 && <><rect x={R.x} y={R.top - 10} width={R.w} height={len + 34} fill={cream} stroke={mixHex(c.structure, c.activeHi, count * 0.8)} strokeWidth={6} />{rows}</>}
          <rect x={R.x - 26} y={264} width={R.w + 52} height={74} rx={18} fill={mixHex(c.structure, dark, 0.45)} stroke={mixHex(edgeOf(c), c.activeHi, run ? 0.9 : 0)} strokeWidth={7} /><path d={`M ${R.x + 6} 322 h ${R.w - 12}`} stroke={dark} strokeWidth={12} /><circle cx={R.x + 14} cy={292} r={10} fill={run && Math.sin(f / 3) > -0.2 ? c.activeHi : c.structure} /><path d={`M ${cx - 60} 292 h 120`} stroke={edgeOf(c)} strokeWidth={8} opacity={0.6} /></g>
      </svg>
      <CodeSheet box={K} sizes={TCODE.sizes} lineH={TCODE.lineH} lines={p.lines} focus={p.focus} opacity={on(p.at)} />
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}><SvgText x={K.x + 34} y={bottom + 46} size={TCODE.note} weight={650} anchor="start" fill={mixHex(cream, c.ink, 0.5)} opacity={inOut(f, p.note.at)}>{p.note.text}</SvgText>
        {/* twelve lines */}
        {count > 0.01 && <g opacity={count} transform={`translate(${K.x + K.w - 176} ${lerp(K.y + 256, K.y + 242, count)}) scale(${(1 + 0.08 * hot(p.count.at, 26)).toFixed(3)})`}><rect x={-150} y={-46} width={300} height={92} rx={20} fill={c.activeSoft} stroke={c.activeHi} strokeWidth={6} /><SvgText x={0} y={3} size={44} weight={750} halo={false}>{p.count.text}</SvgText></g>}</svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
