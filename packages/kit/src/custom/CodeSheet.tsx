// CodeSheet (not a scene of its own): a panel of code with a light that moves over its lines, for scenes that draw what the code does beside it (lesson 5.5).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { tokenizeCode } from './codeModel';
import { codeFit, type CodeFocus } from './crossModel';
import { Abs } from './whiteShared';

export const CodeSheet: React.FC<{ box: { x: number; y: number; w: number; pad: number }; sizes: readonly number[]; lineH: number; lines: string[]; focus: CodeFocus[]; opacity?: number }> = ({ box, sizes, lineH, lines, focus, opacity = 1 }) => {
  const f = useCurrentFrame(), c = usePalette(), tokens = tokenizeCode(lines, 'python'), size = codeFit(lines, box.w, sizes) ?? sizes[sizes.length - 1], lh = size * lineH, cur = focus.reduce((q, x, i) => (f >= x.at ? i : q), -1), now = cur >= 0 ? focus[cur] : undefined, prev = cur > 0 ? focus[cur - 1] : undefined, k = now ? ramp(f, now.at, 12, EASE.out) : 0, lit = (no: number) => (now?.lines.includes(no) ? k : 0) + (prev?.lines.includes(no) ? 1 - k : 0), any = (now?.lines.length ? k : 0) + (prev?.lines.length ? 1 - k : 0);
  return <Abs x={box.x} y={box.y} w={box.w} h={lines.length * lh + 2 * box.pad} opacity={opacity} style={{ background: c.surface, border: `5px solid ${c.structure}`, borderRadius: 26, overflow: 'hidden' }}>
    {lines.map((_, i) => { const o = lit(i + 1); return <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: box.pad - 5 + i * lh, height: lh }}><div style={{ position: 'absolute', inset: 0, background: c.activeSoft, opacity: o }} /><div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 13, background: c.active, opacity: o }} /><div style={{ position: 'absolute', left: 36, top: 0, height: lh, display: 'flex', alignItems: 'center', whiteSpace: 'pre', fontFamily: FONT.mono, fontSize: size, fontWeight: 500, fontVariantLigatures: 'none', opacity: 1 - 0.34 * any * (1 - o) }}>{tokens[i].map((t, j) => <span key={j} style={{ color: c.code[t.k], fontWeight: t.k === 'keyword' ? 700 : 500 }}>{t.t}</span>)}</div></div>; })}
  </Abs>;
};
