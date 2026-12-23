// WindowBar: what takes up space in the context window. One long bar fills part by part, on the words; then it is drawn at its real size, the parts shrink to a small piece,
// and the size is counted up in tokens, words and thick books. Blue = what you send, orange = what the model writes.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { fmtInt } from './officeModel';
import { BAR, COUNT_F, ZOOM_F, barSlices, barWindows, type BarIcon, type WindowBarProps } from './windowModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => barWindows(props as unknown as WindowBarProps);

const Icon: React.FC<{ is: BarIcon; x: number; y: number; color: string; s?: number }> = ({ is, x, y, color, s = 1 }) => {
  const d: Record<BarIcon, React.ReactNode> = {
    gear: <><path d="M -26 -34 h 38 l 16 16 v 52 h -54 z" /><path d="M -12 -8 h 26 M -12 8 h 26 M -12 23 h 15" /></>,
    chat: <><path d="M -36 -30 h 52 a 8 8 0 0 1 8 8 v 22 a 8 8 0 0 1 -8 8 h -34 l -14 13 v -13 h -4 a 8 8 0 0 1 -8 -8 v -22 a 8 8 0 0 1 8 -8 z" /><path d="M 32 -10 a 8 8 0 0 1 8 8 v 20 a 8 8 0 0 1 -8 8 v 12 l -14 -12 h -20" /></>,
    picture: <><rect x={-38} y={-28} width={76} height={56} rx={8} /><circle cx={-16} cy={-9} r={7} /><path d="M -34 22 L -8 2 L 8 14 L 22 0 L 36 14" /></>,
    tool: <><path d="M 30 -26 a 18 18 0 0 0 -25 22 L -30 24 a 8 8 0 0 0 12 12 L 12 6 a 18 18 0 0 0 23 -24 l -11 11 l -11 -3 l -3 -11 z" /></>,
    pen: <><path d="M -30 30 l 6 -20 l 36 -38 l 14 14 l -36 38 z M 4 -18 l 14 14" /><path d="M -2 32 h 34" /></>,
    thought: <><path d="M -24 14 a 16 16 0 0 1 -2 -32 a 22 22 0 0 1 40 -8 a 18 18 0 0 1 14 40 z" /><circle cx={-24} cy={28} r={5} /><circle cx={-34} cy={38} r={2.5} /></>,
  };
  return <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={color} strokeWidth={6 / s} {...ROUND}>{d[is]}</g>;
};

export const WindowBar: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as WindowBarProps, f = useCurrentFrame(), c = usePalette(), B = BAR, slices = barSlices(p), used = p.parts.reduce((s, x) => s + x.share, 0), z = p.size, zoom = z ? ramp(f, z.at, ZOOM_F, EASE.smooth) : 0;
  // the real size: the same parts, drawn much smaller, because the bar is so long
  const scale = z ? lerp(1, z.used.share / used, zoom) : 1, names = 1 - ramp(zoom, 0, 0.4, EASE.linear), pulse = Math.max(0, ...p.pulses.map((a) => bump(f, a, 44))), enter = ramp(f, 0, 18, EASE.out), mid = B.y + B.h / 2;
  const span = (by: 'you' | 'model') => { const s = slices.filter((q) => q.part.by === by); return { x: s[0]?.x ?? 0, w: s.reduce((n, q) => n + q.w, 0) }; };
  const tokens = z ? ramp(f, z.at + 6, COUNT_F, EASE.out) * z.tokens : 0, words = z ? ramp(f, z.words.at, COUNT_F, EASE.out) : 0;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: enter }}>
        <clipPath id="wbar"><rect x={B.x} y={B.y} width={B.w} height={B.h} rx={24} /></clipPath>
        <rect x={B.x} y={B.y} width={B.w} height={B.h} rx={24} fill={c.surface} />
        <g clipPath="url(#wbar)">
          {/* ruler marks in the free part */}
          {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${B.x + (B.w * (i + 1)) / 10} ${B.y + B.h} v ${-26}`} stroke={c.ink3} strokeWidth={4} opacity={zoom} />)}
          {slices.map((s, i) => {
            const k = ramp(f, s.part.at, 24, EASE.out), x = B.x + s.x * scale, w = s.w * scale * k, mine = s.part.by === 'model', hot = bump(f, s.part.at, 50), base = mine ? c.claudeSoft : mixHex(c.structure, c.surface, 0.55 + 0.12 * (i % 2)), text = mine ? c.claudeText : c.ink;
            return k <= 0.01 ? null : (
              <g key={i}>
                <rect x={x} y={B.y} width={w} height={B.h} fill={mixHex(base, mine ? c.claude : c.active, 0.35 * hot)} />
                <path d={`M ${x + w} ${B.y} v ${B.h}`} stroke={mine ? c.claude : c.structure} strokeWidth={lerp(5, 2, zoom)} />
                <g opacity={ramp(f, s.part.at + 8, 14, EASE.out) * names}>
                  <Icon is={s.part.icon} x={x + (s.w * scale) / 2} y={B.y + 84} color={text} s={1.15} />
                  {s.part.name.split('\n').map((t, j, all) => <SvgText key={j} x={x + (s.w * scale) / 2} y={B.y + (all.length > 1 ? 164 : 184) + j * 44} size={B.name} weight={700} fill={text} halo={false}>{t}</SvgText>)}
                </g>
              </g>
            );
          })}
        </g>
        <rect x={B.x} y={B.y} width={B.w} height={B.h} rx={24} fill="none" stroke={mixHex(c.structure, c.active, Math.max(pulse, z ? bump(f, z.at, 60) : 0))} strokeWidth={7} />
        <SvgText x={B.x} y={B.y - 62} size={B.title} weight={700} anchor="start" fill={c.ink} opacity={ramp(f, p.title.at, 16, EASE.out) * (1 - zoom)} halo={false}>{p.title.text}</SvgText>
        {p.label && <SvgText x={B.x + B.w} y={B.y - 58} size={36} weight={600} anchor="end" fill={c.ink2} opacity={1 - zoom} halo={false}>{p.label}</SvgText>}
        {(['you', 'model'] as const).map((by) => { const g = p.groups[by], s = span(by), k = ramp(f, g.at, 20, EASE.out) * names, y = B.y + B.h + 30, color = by === 'you' ? c.structure : c.claude; return k <= 0.01 ? null : (
          <g key={by} opacity={k}><path d={`M ${B.x + s.x + 8} ${y} v 24 h ${(s.w - 16) * ramp(f, g.at, 26, EASE.smooth)} v -24`} fill="none" stroke={color} strokeWidth={6} {...ROUND} /><SvgText x={B.x + s.x + s.w / 2} y={y + 76} size={B.group} weight={700} fill={by === 'you' ? c.ink : c.claudeText} halo={false}>{g.text}</SvgText></g>
        ); })}
        {z && zoom > 0.01 && (
          <>
            <SvgText x={960} y={B.y - 96} size={B.number} weight={700} fill={c.ink} opacity={Math.min(1, zoom * 1.5)} halo={false}>{`${fmtInt(Math.round(tokens / 1000) * 1000)} tokens`}</SvgText>
            {f >= z.used.at && (() => { const k = ramp(f, z.used.at, 18, EASE.out), w = z.used.share * B.w, y = B.y + B.h + 24; return <g opacity={k}><path d={`M ${B.x + 4} ${y} v 20 h ${w - 8} v -20`} fill="none" stroke={c.active} strokeWidth={6} {...ROUND} /><SvgText x={B.x} y={y + 64} size={42} weight={700} anchor="start" fill={c.activeHi} halo={false}>{z.used.text}</SvgText></g>; })()}
            {/* the same size as thick books on a line, beside the words */}
            {words > 0 && (() => { const right = B.x + B.w, y = 838, n = z.books.count, bw = 62, x0 = right - n * (bw + 10); return (
              <g opacity={Math.min(1, words * 2)}>
                <SvgText x={x0 - 44} y={740} size={76} weight={700} anchor="end" fill={c.ink} halo={false}>{`≈ ${fmtInt(Math.round((words * z.words.count) / 1000) * 1000)} words`}</SvgText>
                <SvgText x={x0 - 44} y={812} size={42} weight={600} anchor="end" fill={c.ink2} opacity={ramp(f, z.books.at, 16, EASE.out)} halo={false}>{z.books.text}</SvgText>
                <path d={`M ${x0 - 14} ${y} H ${right}`} stroke={c.ink3} strokeWidth={5} opacity={ramp(f, z.books.at - 6, 12, EASE.out)} {...ROUND} />
                {Array.from({ length: n }, (_, i) => { const k = ramp(f, z.books.at + i * 8, 16, EASE.out), h = 158 - (i * 7) % 22, x = x0 + i * (bw + 10); return k <= 0.01 ? null : <g key={i} opacity={k} transform={`translate(0 ${(1 - k) * -50})`}><rect x={x} y={y - 3 - h} width={bw} height={h} rx={6} fill={mixHex(c.structure, c.surface, 0.3 + 0.14 * (i % 3))} stroke={c.structure} strokeWidth={4} /><path d={`M ${x + 14} ${y - h + 24} h ${bw - 28} M ${x + 14} ${y - h + 40} h ${bw - 28} M ${x + 14} ${y - 30} h ${bw - 28}`} stroke={c.ink} strokeWidth={5} opacity={0.8} {...ROUND} /></g>; })}
              </g>
            ); })()}
          </>
        )}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
