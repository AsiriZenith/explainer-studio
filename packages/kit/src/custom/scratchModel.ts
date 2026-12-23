// ScratchPaper (night lesson 1.3): somebody gets a question, writes on scratch paper, and answers. The same picture tells it for a friend, a language model and Claude. No React.
import { interWidth, monoWidth, wrapInter } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import type { ActivityWindow } from './timeline';

export type Who = 'friend' | 'model' | 'claude';
export type SheetLine = { text: string; at: number; strikeAt?: number; okAt?: number };
export type Sheet = { name?: string; nameAt?: number; at: number; outAt?: number; lines: SheetLine[]; /** the writing disappears; the block arrives empty */ blankAt?: number; blankText?: string; summary?: { at: number; lines: string[] } };
export type ScratchAnswer = { text: string; at: number; until?: number; is?: 'ok' | 'fail'; markAt?: number; /** token by token */ pieces: boolean; every: number };
export type ScratchPaperProps = {
  who: { kind: Who; name: string; at: number; then?: { kind: Who; name: string; at: number } }; asks: Array<{ text: string; at: number; until?: number }>; sheets: Sheet[]; answers: ScratchAnswer[]; answerName: string; answerNameThen?: { name: string; at: number };
  frame?: { text: string; at: number }; thinks: number[]; pulses: Array<{ part: 'sheet' | 'answer' | 'who'; at: number }>; tags: MemoryTag[]; chips: NameChip[];
};
export const DESK_Y = 820;
export const WHO = { x: 300, head: 400, w: 292, size: 46, line: 54 } as const;
export const SHEET = { x: 590, y: 212, w: 610, h: 590, top: 128, max: 50 } as const;
export const ANSWER = { x: 1272, y: 356, w: 552, h: 260, size: 58, small: 46 } as const;
/** without a sheet the answer stands nearer: straight from the question to the answer */
export const NEAR = 290;
export const WRITE_F = 16, SLIDE = 22;
export const nameLines = (n: string) => wrapInter(n, WHO.size, WHO.w, 700);
const marked = (l: SheetLine) => l.text + (l.okAt !== undefined || l.strikeAt !== undefined ? '   ' : '');
/** few and short lines are written larger and wider apart */
export const sheetType = (s: Sheet) => { const all = [...s.lines.map(marked), ...(s.summary?.lines ?? [])], widest = Math.max(1, ...all.map((t) => monoWidth(t, 1))); return { size: Math.min(SHEET.max, (SHEET.w - 70) / widest), line: Math.max(s.lines.length, s.summary?.lines.length ?? 0) > 3 ? 104 : 122 }; };
const SMALLEST = 39.5;
export const answerLines = (a: ScratchAnswer) => { const room = ANSWER.w - 80 - (a.is ? 70 : 0), one = interWidth(a.text, ANSWER.size, 700) <= room; return { size: one ? ANSWER.size : ANSWER.small, lines: one ? [a.text] : wrapInter(a.text, ANSWER.small, room, 700), room }; };
export const scratchProblems = (p: ScratchPaperProps): string[] => {
  const out: string[] = [];
  for (const n of [p.who.name, p.who.then?.name ?? '']) if (nameLines(n).length > 2 || nameLines(n).some((x) => interWidth(x, WHO.size, 700) > WHO.w)) out.push(`the name "${n}" does not fit: shorten it`);
  p.asks.forEach((a, i) => { if (interWidth(a.text, 52, 700) > 420) out.push(`the question "${a.text}" does not fit: shorten it`); const q = p.asks[i - 1]; if (q && (q.until === undefined || a.at < q.until)) out.push(`"${a.text}" comes before "${q.text}" has gone`); });
  p.sheets.forEach((s, i) => {
    if (s.lines.length > 4) out.push(`sheet ${i + 1}: at most 4 lines`);
    for (const t of [...s.lines.map(marked), ...(s.summary?.lines ?? [])]) if (monoWidth(t, SMALLEST) > SHEET.w - 70) out.push(`sheet ${i + 1}: "${t.trim()}" does not fit: shorten it`);
    s.lines.forEach((l, j) => { if (l.at < s.at) out.push(`sheet ${i + 1}: "${l.text}" is written before the paper is there`); if (j && l.at < s.lines[j - 1].at + 6) out.push(`sheet ${i + 1}: "${l.text}" comes too close after the line before`); if (l.strikeAt !== undefined && l.strikeAt < l.at + WRITE_F) out.push(`sheet ${i + 1}: "${l.text}" is crossed out before it is written`); });
    if (s.summary && (s.blankAt === undefined || s.summary.at < s.blankAt + 20)) out.push(`sheet ${i + 1}: the summary comes after the empty block`);
    const q = p.sheets[i - 1]; if (q && (q.outAt === undefined || s.at < q.outAt + SLIDE - 6)) out.push(`sheet ${i + 1} comes before the sheet before it has gone`);
  });
  p.answers.forEach((a, i) => { const l = answerLines(a), q = p.answers[i - 1]; if (l.lines.length > 3 || l.lines.some((x) => interWidth(x, l.size, 700) > l.room)) out.push(`the answer "${a.text}" does not fit: shorten it`); if (q && (q.until === undefined || a.at < q.until)) out.push(`"${a.text}" comes before "${q.text}" has gone`); });
  return [...out, ...bandProblems('ScratchPaper', p.tags, p.chips)];
};
export const scratchWindows = (p: ScratchPaperProps): ActivityWindow[] => [
  { from: 0, to: 18 }, { from: p.who.at, to: p.who.at + 20 }, ...(p.who.then ? [{ from: p.who.then.at, to: p.who.then.at + 24 }] : []), ...p.asks.map((a) => ({ from: a.at, to: a.at + 18 })),
  ...p.sheets.flatMap((s) => [{ from: s.at, to: s.at + SLIDE }, ...s.lines.flatMap((l) => [{ from: l.at, to: l.at + WRITE_F }, ...(l.strikeAt !== undefined ? [{ from: l.strikeAt, to: l.strikeAt + 14 }] : [])]), ...(s.outAt !== undefined ? [{ from: s.outAt, to: s.outAt + SLIDE }] : []), ...(s.blankAt !== undefined ? [{ from: s.blankAt, to: s.blankAt + 30 }] : []), ...(s.summary ? [{ from: s.summary.at, to: s.summary.at + 40 }] : [])]),
  ...p.answers.flatMap((a) => [{ from: a.at, to: a.at + 18 + (a.pieces ? a.text.split(' ').length * a.every : 0) }, ...(a.markAt !== undefined ? [{ from: a.markAt, to: a.markAt + 14 }] : [])]), ...(p.frame ? [{ from: p.frame.at, to: p.frame.at + 20 }] : []), ...p.thinks.map((a) => ({ from: a, to: a + 60 })), ...p.pulses.map((x) => ({ from: x.at, to: x.at + 44 })),
  ...p.tags.map((t) => ({ from: t.at, to: t.at + 34 })), ...p.chips.map((c) => ({ from: c.at, to: c.at + 14 })),
];
