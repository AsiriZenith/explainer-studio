// PileChat (night lesson 1.2): documents pile up beside an assistant, and a chat shows what it answers. The pile can shrink again. No React.
// The height of the pile is computed from the documents; an old answer always leaves before the next question comes.
import { interWidth, wrapInter } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import type { ActivityWindow } from './timeline';

export type PileDoc = { id: string; name: string; /** sheets of paper, 14 px each */ sheets: number; at: number; outAt?: number };
export type PileAsk = { q: string; at: number; a: string; answerAt: number; is?: 'ok' | 'fail'; markAt?: number; note?: { text: string; at: number } };
export type PileChatProps = { assistant: string; title: string; assistantAt: number; chatAt: number; docs: PileDoc[]; asks: PileAsk[]; /** the documents light up in turn */ pulses: Array<{ doc: string; at: number }>; feeds: number[]; tags: MemoryTag[]; chips: NameChip[] };
export const PILE = { x: 96, w: 480, ground: 806, sheet: 14, gap: 6, top: 176, size: 40 } as const;
export const BOT = { x: 640, w: 300, head: 410, headH: 190, body: 624, size: 44 } as const;
export const TALK = { x: 1010, y: 190, w: 814, h: 616, bar: 84, pad: 34, size: 46, line: 58, max: 690, note: 40 } as const;
export const FALL_F = 18, LEAVE_F = 24, READ_F = 40;

export const pileRows = (docs: PileDoc[]) => { let y: number = PILE.ground; return docs.map((d) => { const h = d.sheets * PILE.sheet; y -= h; const r = { doc: d, y, h }; y -= PILE.gap; return r; }); };
export const docsOn = (p: PileChatProps, f: number) => p.docs.filter((d) => f >= d.at && f < (d.outAt ?? Infinity));
const bubble = (text: string, mark: boolean) => { const lines = wrapInter(text, TALK.size, TALK.max - 68 - (mark ? 76 : 0), 600); return { lines, w: Math.ceil(Math.max(...lines.map((l) => interWidth(l, TALK.size, 600)))) + 68 + (mark ? 76 : 0), h: lines.length * TALK.line + 40 }; };
export const askLayout = (a: PileAsk) => { const q = bubble(a.q, false), r = bubble(a.a, a.is !== undefined), y = TALK.y + TALK.bar + 44, ry = y + q.h + 40; return { q: { ...q, y, x: TALK.x + TALK.w - TALK.pad - q.w }, a: { ...r, y: ry, x: TALK.x + TALK.pad }, noteY: ry + r.h + 46 }; };
export const pileProblems = (p: PileChatProps, expect?: { docs?: Array<{ at: number; count: number }> }): string[] => {
  const out: string[] = [], rows = pileRows(p.docs);
  if (rows.at(-1)!.y < PILE.top) out.push(`the pile is ${PILE.top - rows.at(-1)!.y} px too high: fewer sheets`);
  if (interWidth(p.assistant, BOT.size, 700) > BOT.w - 40) out.push(`the name "${p.assistant}" does not fit: shorten it`);
  if (interWidth(p.title, 42, 700) > TALK.w - 80) out.push(`the title "${p.title}" does not fit: shorten it`);
  p.docs.forEach((d, i) => {
    if (interWidth(d.name, PILE.size, 700) > PILE.w - 60) out.push(`"${d.name}" does not fit on its pile: shorten it`);
    if (d.sheets * PILE.sheet < 54) out.push(`"${d.name}" needs at least 4 sheets, or its name does not fit`);
    if (i && d.at < p.docs[i - 1].at) out.push(`"${d.name}" lands before the paper below it ("${p.docs[i - 1].name}")`);
    if (d.outAt !== undefined && p.docs.slice(i + 1).some((x) => (x.outAt ?? Infinity) > d.outAt!)) out.push(`"${d.name}" leaves while something still lies on it`);
  });
  if (p.asks.some((a) => a.at < p.chatAt)) out.push('a question comes before the chat window');
  p.asks.forEach((a, i) => {
    const l = askLayout(a), prev = p.asks[i - 1];
    if (l.q.lines.length > 2 || l.a.lines.length > 2) out.push(`"${a.q}" / "${a.a}": at most 2 lines each`);
    if (l.q.w > TALK.max || l.a.w > TALK.max) out.push(`"${a.a}": a word is too long`);
    if (a.note && interWidth(a.note.text, TALK.note, 700) > TALK.w - 2 * TALK.pad) out.push(`note "${a.note.text}" does not fit: shorten it`);
    if (a.answerAt < a.at + 12) out.push(`"${a.a}" (f${a.answerAt}) comes before its question can be read (f${a.at})`);
    if (a.markAt !== undefined && a.markAt < a.answerAt) out.push(`the mark of "${a.a}" comes before the answer`);
    if (prev && a.at < (prev.markAt ?? prev.answerAt) + 20) out.push(`"${a.q}" (question ${i + 1}) comes before the answer above it can be read`);
  });
  for (const x of p.pulses) if (!p.docs.some((d) => d.id === x.doc)) out.push(`there is no document "${x.doc}"`);
  for (const e of expect?.docs ?? []) if (docsOn(p, e.at).length !== e.count) out.push(`expect docs: ${e.count} on f${e.at}, there are ${docsOn(p, e.at).length}`);
  return [...out, ...bandProblems('PileChat', p.tags, p.chips)];
};
export const pileWindows = (p: PileChatProps): ActivityWindow[] => [
  { from: 0, to: 18 }, { from: p.assistantAt, to: p.assistantAt + 20 }, { from: p.chatAt, to: p.chatAt + 20 }, ...p.docs.flatMap((d) => [{ from: d.at, to: d.at + FALL_F + d.sheets }, ...(d.outAt !== undefined ? [{ from: d.outAt, to: d.outAt + LEAVE_F }] : [])]), ...p.asks.flatMap((a) => [{ from: a.at, to: a.at + READ_F }, { from: a.answerAt, to: a.answerAt + 18 }, ...(a.markAt !== undefined ? [{ from: a.markAt, to: a.markAt + 14 }] : []), ...(a.note ? [{ from: a.note.at, to: a.note.at + 16 }] : [])]),
  ...p.pulses.map((x) => ({ from: x.at, to: x.at + 44 })), ...p.feeds.map((a) => ({ from: a, to: a + READ_F + 10 })), ...p.tags.map((t) => ({ from: t.at, to: t.at + 34 })), ...p.chips.map((c) => ({ from: c.at, to: c.at + 14 })),
];
