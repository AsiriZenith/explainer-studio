// LibraryStory (TASK-A04): a friend who has read a huge library guesses what comes next; then the names change: Friend → Model, Books → Training. No React.
import { interWidth } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import type { ActivityWindow } from './timeline';

export type LibraryStoryProps = {
  shelves: Array<{ name: string; at: number }>; reader: { name: string; at: number; then?: { name: string; at: number } }; books: { name: string; then?: { name: string; at: number } };
  runs: Array<{ text: string; at: number; next: string; nextAt: number }>; tags: MemoryTag[]; chips: NameChip[];
};
export const LIB = { x: 96, w: 790, books: 282, top: 232, shelfH: 150, size: 36, name: 52, reader: { x: 1100, y: 214, w: 520, h: 280 }, text: 52, textY: 640, textX: 940, textW: 884, h: 104, pad: 24 } as const;
export const BOOKS = 17;
/** width, height (0..1) and shade of one book: fixed numbers from its place, no chance */
export const bookOf = (shelf: number, i: number) => { const n = (shelf * 7 + i * 13 + ((i * i) % 5) * 3) % 11; return { w: 18 + (n % 4) * 5, h: 0.62 + (n % 5) * 0.09, shade: n % 3 }; };
export const runLayout = (r: { text: string; next: string }) => { const a = interWidth(r.text, LIB.text, 600) + 2 * LIB.pad, b = interWidth(r.next, LIB.text, 700) + 2 * LIB.pad, x = LIB.textX + (LIB.textW - a - 14 - b) / 2; return { x, a, b, bx: x + a + 14, fits: a + 14 + b <= LIB.textW }; };
export const libraryProblems = (p: LibraryStoryProps): string[] => {
  const out: string[] = [];
  p.shelves.forEach((s, i) => { if (interWidth(s.name, LIB.size, 600) > LIB.books - 24) out.push(`shelf "${s.name}" is too long: shorten it`); if (i && s.at <= p.shelves[i - 1].at) out.push(`shelf "${s.name}" does not come after "${p.shelves[i - 1].name}"`); });
  p.runs.forEach((r, i) => {
    if (!runLayout(r).fits) out.push(`"${r.text}" + "${r.next}" do not fit on one line: shorten them`);
    if (r.nextAt <= r.at) out.push(`"${r.next}" comes before its text`);
    if (i && r.at <= p.runs[i - 1].nextAt) out.push(`"${r.text}" starts before "${p.runs[i - 1].next}" is there`);
  });
  if (p.reader.then && p.reader.then.at <= p.reader.at) out.push('the new name comes before the first one');
  return [...out, ...bandProblems('LibraryStory', p.tags, p.chips)];
};
export const libraryWindows = (p: LibraryStoryProps): ActivityWindow[] => [
  { from: 0, to: 18 }, ...p.shelves.map((s) => ({ from: s.at, to: s.at + 30 })), { from: p.reader.at, to: p.reader.at + 18 }, ...[p.reader.then, p.books.then].flatMap((x) => (x ? [{ from: x.at, to: x.at + 20 }] : [])),
  ...p.runs.flatMap((r) => [{ from: r.at, to: r.at + 16 }, { from: r.nextAt, to: r.nextAt + 20 }]), ...p.tags.map((t) => ({ from: t.at, to: t.at + 34 })), ...p.chips.map((c) => ({ from: c.at, to: c.at + 14 })),
];
