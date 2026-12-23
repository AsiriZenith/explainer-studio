// TokenSplit (night lesson 1.1): one sentence falls into its tokens on the words of the voice; then so many words are so many tokens, square by square. No React.
import { interWidth } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import { freeArea } from './whiteArea';
import type { ActivityWindow } from './timeline';

export type SplitPiece = { word: string; parts: string[]; /** no space before it (a full stop) */ glue: boolean; at: number };
export type TokenSplitProps = {
  pieces: SplitPiece[]; textAt: number; label?: string; /** the counted tokens beside the words */ countAt?: number;
  extras: Array<{ text: string; name: string; at: number }>;
  ratio?: { at: number; words: number; tokens: number; tokensAt: number; more?: { text: string; at: number } };
  tags: MemoryTag[]; chips: NameChip[];
};
export const SPLIT = { size: 84, h: 128, y: 330, alone: 500, pad: 14, space: 30, gap: 14, x0: 96, w: 1728, extraY: 650, extraW: 340, extraH: 210, cols: 36, sq: 40, rowGap: 84, moreCols: 7 } as const;
export const SPLIT_F = 20;
/** every piece: its place as one word, and its place when all is split */
export const splitLayout = (p: TokenSplitProps) => {
  const wide = (gap: number) => { let x = 0; const out = p.pieces.map((q, i) => { if (i && !q.glue) x += SPLIT.space; else if (i) x += gap; const parts = q.parts.map((t, j) => { if (j) x += gap; const w = interWidth(t, SPLIT.size, 700) + (gap ? 2 * SPLIT.pad : 0), r = { text: t, x, w }; x += w; return r; }); return { parts }; }); return { out, w: x }; };
  const a = wide(0), b = wide(SPLIT.gap), x = (r: { w: number }) => 960 - r.w / 2;
  return { whole: a.out.map((q) => ({ parts: q.parts.map((t) => ({ ...t, x: t.x + x(a) })) })), split: b.out.map((q) => ({ parts: q.parts.map((t) => ({ ...t, x: t.x + x(b) })) })), w: b.w };
};
export const tokenCount = (p: TokenSplitProps) => p.pieces.reduce((n, q) => n + q.parts.length, 0);
export const wordCount = (p: TokenSplitProps) => p.pieces.filter((q) => /[A-Za-z0-9]/.test(q.word)).length;
export const ratioLayout = (p: TokenSplitProps) => {
  const r = p.ratio!, rows = (n: number) => Math.ceil(n / SPLIT.cols), hA = rows(r.words) * SPLIT.sq, hB = rows(r.tokens) * SPLIT.sq, area = freeArea(p), h = hA + hB + SPLIT.rowGap, top = Math.max(430, area.bottom - h - 6);
  return { yA: top, yB: top + hA + SPLIT.rowGap, hA, hB, bottom: top + h, room: area.bottom };
};
export const splitProblems = (p: TokenSplitProps, expect?: { words?: number; tokens?: number }): string[] => {
  const out: string[] = [], l = splitLayout(p);
  if (l.w > SPLIT.w) out.push(`the sentence is ${Math.round(l.w)} px wide when it is split, ${SPLIT.w} fit: shorten it`);
  for (const q of p.pieces) if (q.parts.join('') !== q.word) out.push(`"${q.word}": its parts are "${q.parts.join('')}"`);
  if (p.pieces.some((q) => q.at < p.textAt)) out.push('a word splits before the sentence is there');
  for (const e of p.extras) if (interWidth(e.name, 38, 600) > SPLIT.extraW - 20) out.push(`"${e.name}" is too wide: shorten it`);
  if (p.ratio) {
    const y = ratioLayout(p);
    if (y.bottom > y.room) out.push(`the squares need ${Math.round(y.bottom)} px, the free area ends at ${y.room}: fewer words and tokens`);
    if (p.ratio.tokensAt <= p.ratio.at) out.push('ratio: the tokens come before the words');
    if (p.extras.some((e) => e.at >= p.ratio!.at)) out.push('ratio: an extra block comes after the squares');
  }
  if (expect?.words !== undefined && expect.words !== wordCount(p)) out.push(`expect words: ${expect.words}, the sentence has ${wordCount(p)}`);
  if (expect?.tokens !== undefined && expect.tokens !== tokenCount(p)) out.push(`expect tokens: ${expect.tokens}, the sentence has ${tokenCount(p)}`);
  return [...out, ...bandProblems('TokenSplit', p.tags, p.chips)];
};
export const splitWindows = (p: TokenSplitProps): ActivityWindow[] => [
  { from: p.textAt, to: p.textAt + 18 }, ...p.pieces.map((q) => ({ from: q.at, to: q.at + SPLIT_F })), ...(p.countAt !== undefined ? [{ from: p.countAt, to: p.countAt + 30 }] : []), ...p.extras.map((e) => ({ from: e.at, to: e.at + 16 })),
  ...(p.ratio ? [{ from: p.ratio.at, to: p.ratio.at + 44 }, { from: p.ratio.tokensAt, to: p.ratio.tokensAt + 64 }, ...(p.ratio.more ? [{ from: p.ratio.more.at, to: p.ratio.more.at + 40 }] : [])] : []),
  ...p.tags.map((t) => ({ from: t.at, to: t.at + 34 })), ...p.chips.map((c) => ({ from: c.at, to: c.at + 14 })),
];
