// LibraryStory (TASK-A04): a wall of books, and a friend who has read them all and guesses what comes next. Then the same picture with the real names: Model and Training.
// The reader is any language model, so it is never orange (orange = Claude).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, UserIcon, bump, lerp } from './flowShared';
import { BOOKS, LIB, bookOf, libraryWindows, runLayout, type LibraryStoryProps } from './libraryModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => libraryWindows(props as unknown as LibraryStoryProps);

const Renamed: React.FC<{ x: number; y: number; size: number; a: string; b?: { name: string; at: number }; f: number }> = ({ x, y, size, a, b, f }) => {
  const c = usePalette(), k = b ? ramp(f, b.at, 20, EASE.smooth) : 0;
  return <>{k < 1 && <SvgText x={x} y={y - 18 * k} size={size} weight={700} fill={c.ink} opacity={1 - k} halo={false}>{a}</SvgText>}{b && k > 0.01 && <SvgText x={x} y={y + 18 * (1 - k)} size={size} weight={700} fill={c.activeHi} opacity={k} halo={false}>{b.name}</SvgText>}</>;
};

export const LibraryStory: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as LibraryStoryProps, f = useCurrentFrame(), c = usePalette(), R = LIB.reader;
  const enter = ramp(f, 0, 18, EASE.out), reader = ramp(f, p.reader.at, 18, EASE.out), real = p.reader.then ? ramp(f, p.reader.then.at, 20, EASE.smooth) : 0, booksAt = p.books.then?.at ?? Infinity;
  const shades = [mixHex(c.structure, c.surface, 0.35), mixHex(c.structure, c.surface, 0.6), mixHex(c.structure, c.active, 0.45)], glow = bump(f, booksAt, 44);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={enter}><Renamed x={LIB.x + LIB.w / 2} y={LIB.top - 46} size={LIB.name} a={p.books.name} b={p.books.then} f={f} /></g>
        {p.shelves.map((s, i) => {
          const floor = LIB.top + (i + 1) * LIB.shelfH - 6, named = ramp(f, s.at, 14, EASE.out);
          let x = LIB.x + LIB.books;
          return (
            <g key={i}>
              <line x1={LIB.x} x2={LIB.x + LIB.w} y1={floor} y2={floor} stroke={mixHex(c.structure, c.active, glow)} strokeWidth={6} opacity={enter} {...ROUND} />
              <SvgText x={LIB.x + 8} y={floor - 46} size={LIB.size} weight={600} anchor="start" fill={c.ink} opacity={named} halo={false}>{s.name}</SvgText>
              {Array.from({ length: BOOKS }, (_, b) => {
                const k = ramp(f, s.at + b, 14, EASE.out), bk = bookOf(i, b), h = bk.h * (LIB.shelfH - 34), bx = x;
                x += bk.w + 4;
                return k <= 0.01 ? null : <rect key={b} x={bx} y={floor - 3 - h - (1 - k) * 20} width={bk.w} height={h} rx={3} fill={mixHex(shades[bk.shade], c.active, 0.6 * glow)} opacity={k} />;
              })}
            </g>
          );
        })}
        {reader > 0.01 && (
          <g opacity={reader}>
            <line x1={LIB.x + LIB.w + 26} x2={lerp(LIB.x + LIB.w + 26, R.x - 22, reader)} y1={R.y + R.h / 2} y2={R.y + R.h / 2} stroke={c.structure} strokeWidth={6} {...ROUND} />
            <path d={`M ${R.x - 44} ${R.y + R.h / 2 - 18} l 20 18 l -20 18`} fill="none" stroke={c.structure} strokeWidth={6} {...ROUND} />
            <rect x={R.x} y={R.y} width={R.w} height={R.h} rx={28} fill={mixHex(c.surface, c.activeSoft, real)} stroke={mixHex(c.structure, c.active, real)} strokeWidth={6} />
            <UserIcon x={R.x + R.w / 2} y={R.y + 106} size={140} color={c.ink} opacity={1 - real} />
            {real > 0.01 && <g opacity={real} transform={`translate(${R.x + R.w / 2} ${R.y + 106})`} fill="none" stroke={c.activeHi} strokeWidth={6} {...ROUND}>{/* a net of patterns, not a brain and not a logo */}
              {[-44, 0, 44].flatMap((a) => [-26, 26].map((b) => <path key={`${a}${b}`} d={`M -84 ${a} L 0 ${b} L 84 0`} opacity={0.55} strokeWidth={4} />))}
              {[[-84, -44], [-84, 0], [-84, 44], [0, -26], [0, 26], [84, 0]].map(([a, b]) => <circle key={`${a} ${b}`} cx={a} cy={b} r={12} fill={c.surface} />)}
            </g>}
            <Renamed x={R.x + R.w / 2} y={R.y + R.h - 50} size={LIB.name} a={p.reader.name} b={p.reader.then} f={f} />
          </g>
        )}
        {p.runs.map((r, i) => {
          const l = runLayout(r), next = p.runs[i + 1], k = ramp(f, r.at, 14, EASE.out) * (next ? 1 - ramp(f, next.at - 12, 12, EASE.swift) : 1), n = ramp(f, r.nextAt, 18, EASE.out), mid = LIB.textY + LIB.h / 2;
          return k <= 0.01 ? null : (
            <g key={i} opacity={k}>
              <path d={`M ${R.x + R.w / 2} ${R.y + R.h + 22} V ${LIB.textY - 26} m -18 -20 l 18 20 l 18 -20`} fill="none" stroke={n > 0 ? c.active : c.structure} strokeWidth={6} opacity={n > 0 ? n : 0.6} {...ROUND} />
              <rect x={l.x} y={LIB.textY} width={l.a} height={LIB.h} rx={18} fill={c.soft} />
              <SvgText x={l.x + l.a / 2} y={mid + 2} size={LIB.text} weight={600} fill={c.ink} halo={false}>{r.text}</SvgText>
              <rect x={l.bx} y={LIB.textY} width={l.b} height={LIB.h} rx={18} fill={n > 0 ? c.activeSoft : 'none'} stroke={n > 0 ? c.active : c.ink3} strokeWidth={5} strokeDasharray={n > 0 ? undefined : '14 11'} />
              <SvgText x={l.bx + l.b / 2} y={mid + 2} size={LIB.text} weight={700} fill={n > 0 ? c.activeHi : c.ink2} opacity={n > 0 ? n : 1} halo={false}>{n > 0 ? r.next : '?'}</SvgText>
            </g>
          );
        })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
