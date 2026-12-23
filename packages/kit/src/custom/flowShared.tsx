// Small drawing helpers shared by EP04's two pictures, NotebookStory and ReplicaFlow (TASK-035). Crisp look: flat line shapes, one colour per role.
import React from 'react';
import { alpha } from '../fixtures/Look';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { TitleStamp } from '../stamp/TitleStamp';
import { SvgText } from './zonesShared';

export type MemoryTag = { text: string; at: number; until?: number; accent?: { word: number; tone: 'coral' | 'teal' } };
export type NameChip = { text: string; at: number; until: number };
export type Pt = { x: number; y: number };

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export { mixHex } from './color';
export const ROUND = { strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
/** 0 → 1 → 0 over `len` frames from `at` */
export const bump = (f: number, at: number, len = 40) => (f >= at && f < at + len ? Math.sin(Math.PI * (f - at) / len) : 0);
/** in at `at`, out at `until` */
export const inOut = (f: number, at: number, until?: number) => ramp(f, at, 16, EASE.out) * (until !== undefined ? 1 - ramp(f, until, 12, EASE.swift) : 1);

export const DbIcon: React.FC<{ x: number; y: number; size: number; color: string }> = ({ x, y, size, color }) => (
  <g transform={`translate(${x - size / 2} ${y - size / 2}) scale(${size / 24})`} fill="none" stroke={color} strokeWidth={1.9} {...ROUND}>
    <ellipse cx={12} cy={5} rx={8} ry={3} /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5" /><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
  </g>
);
export const UserIcon: React.FC<{ x: number; y: number; size: number; color: string; opacity?: number }> = ({ x, y, size, color, opacity = 1 }) => (
  <g opacity={opacity} transform={`translate(${x - size / 2} ${y - size / 2}) scale(${size / 24})`} fill="none" stroke={color} strokeWidth={1.8} {...ROUND}>
    <circle cx={12} cy={8} r={4} /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
  </g>
);
export const Check: React.FC<{ x: number; y: number; s?: number; color?: string; w?: number }> = ({ x, y, s = 1, color, w = 7 }) => {
  const c = usePalette();
  return <path d={`M${x - 16 * s} ${y + 2 * s} l${12 * s} ${13 * s} l${24 * s} ${-28 * s}`} fill="none" stroke={color ?? c.ok} strokeWidth={w} {...ROUND} />;
};
/** failure: always with a dashed edge around the thing that failed */
export const Cross: React.FC<{ x: number; y: number; s?: number; color?: string; w?: number }> = ({ x, y, s = 1, color, w = 7 }) => {
  const c = usePalette();
  return <path d={`M${x - 13 * s} ${y - 13 * s} l${26 * s} ${26 * s} M${x + 13 * s} ${y - 13 * s} l${-26 * s} ${26 * s}`} fill="none" stroke={color ?? c.fail} strokeWidth={w} {...ROUND} />;
};

/** rough width of a text in px (Inter 700 / JetBrains Mono) */
export const textW = (t: string, size: number, mono = false) => t.length * size * (mono ? 0.61 : 0.56);

export const chipW = (t: string, size: number, mono = false) => textW(t, size, mono) + size * 1.25;
/** a rounded chip with one short text, centred on (x, y) */
export const Chip: React.FC<{ x: number; y: number; text: string; size?: number; color?: string; fill?: string; ink?: string; opacity?: number; scale?: number; dashed?: boolean; mono?: boolean }> = ({ x, y, text, size = 34, color, fill, ink, opacity = 1, scale = 1, dashed, mono }) => {
  const c = usePalette();
  if (opacity <= 0.01) return null;
  const w = chipW(text, size, mono), h = size * 1.62;
  return (
    <g opacity={opacity} transform={`translate(${x} ${y}) scale(${scale})`}>
      {c.white // white (look A): a soft block without an outline; only a dashed chip (failure) keeps its edge
        ? <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill={fill ?? c.soft} stroke={dashed ? color ?? c.fail : 'none'} strokeWidth={4} strokeDasharray={dashed ? '12 9' : undefined} />
        : <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={fill ?? c.bg[2]} stroke={color ?? c.ink} strokeWidth={4} strokeDasharray={dashed ? '12 9' : undefined} />}
      <SvgText x={0} y={1} size={size} weight={750} mono={mono} fill={ink ?? c.ink} halo={false}>{text}</SvgText>
    </g>
  );
};

/** bottom band: the name of the idea, on the word the voice says it ("replica lag") */
export const NameChips: React.FC<{ chips: NameChip[]; f: number }> = ({ chips, f }) => {
  const pal = usePalette();
  return <>{chips.map((c) => { if (f < c.at) return null; const k = ramp(f, c.at, 14, EASE.overshoot), o = 1 - ramp(f, c.until, 12, EASE.swift); return <Chip key={c.text} x={960} y={958} text={c.text} size={50} color={pal.activeHi} {...(pal.white ? { fill: pal.activeSoft, ink: pal.activeText } : {})} opacity={Math.min(1, k * 1.4) * o} scale={0.86 + 0.14 * k} />; })}</>;
};
/** bottom band: memory tags, one at a time */
export const MemoryTags: React.FC<{ tags: MemoryTag[]; f: number }> = ({ tags, f }) => (
  <>{tags.map((t, i) => {
    if (f < t.at) return null;
    const out = t.until !== undefined ? 1 - ramp(f, t.until, 12, EASE.swift) : 1;
    return out <= 0.01 ? null : <div key={i} style={{ position: 'absolute', inset: 0, opacity: out }}><TitleStamp text={t.text} at={t.at} accentWord={t.accent?.word} tone={t.accent?.tone ?? 'teal'} place="bottom" underlineAt="accent" /></div>;
  })}</>
);
export const panel = (c: string, on = 1) => ({ fill: alpha(c, 0.13 * on), stroke: c, strokeWidth: 5, ...ROUND });

/** the bottom band holds one thing at a time: a tag or a name chip */
export const bandProblems = (who: string, tags: MemoryTag[], names: NameChip[]): string[] => {
  const all = [...tags.map((t) => ({ text: t.text, at: t.at, until: t.until ?? Infinity })), ...names].sort((a, b) => a.at - b.at);
  return all.slice(1).flatMap((x, i) => (x.at < all[i].until ? [`${who}: "${x.text}" (f${x.at}) appears before "${all[i].text}" has gone (${all[i].until === Infinity ? 'it has no until' : `f${all[i].until}`})`] : []));
};
