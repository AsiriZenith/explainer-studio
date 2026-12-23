// BillStory (night lesson 1.1): a shop front with a bot in its window, and the bills it prints, day after day. The answers can become shorter; the bills say what that saved. No React.
import { interWidth, monoWidth } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import type { ActivityWindow } from './timeline';

export type BillStoryProps = {
  shop: string; label?: string; chats: Array<{ at: number; /** lines of the answer */ lines: number }>; likes: number[];
  note?: { text: string; at: number }; shrink?: { at: number; keep: number; text: string; textAt: number };
  bills: Array<{ title: string; dollars: number; at: number; amountAt: number }>; diff?: { at: number }; pulses: number[]; tags: MemoryTag[]; chips: NameChip[];
};
export const SHOP = { x: 96, y: 170, w: 860, h: 690, awning: 92, title: 48, chatY: 318, rowH: 264, line: 34, bubbleW: 440 } as const;
export const BILL = { x: [1046, 1456], w: 360, slotY: 176, h: 470, title: 46, amount: 100 } as const;
export const PRINT_F = 34, SHOP_MOVE_F = 30;
export const billDiff = (p: BillStoryProps) => (p.bills.length > 1 ? p.bills[1].dollars - p.bills[0].dollars : 0);
export const billProblems = (p: BillStoryProps, expect?: { diff?: number }): string[] => {
  const out: string[] = [];
  if (interWidth(p.shop, SHOP.title, 700) > SHOP.w - 160) out.push(`the name "${p.shop}" does not fit: shorten it`);
  if (p.note && interWidth(p.note.text, 42, 700) > 300) out.push(`the note "${p.note.text}" does not fit: shorten it`);
  if (p.shrink && interWidth(p.shrink.text, 40, 700) > 340) out.push(`"${p.shrink.text}" does not fit: shorten it`);
  p.bills.forEach((b, i) => {
    if (monoWidth(`$${b.dollars}`, BILL.amount) > BILL.w - 40) out.push(`$${b.dollars} is too wide for the bill`);
    if (interWidth(b.title, BILL.title, 700) > BILL.w - 60) out.push(`"${b.title}" is too wide for the bill`);
    if (b.amountAt < b.at) out.push(`bill ${i + 1}: the amount (f${b.amountAt}) comes before the bill (f${b.at})`);
    if (i && b.at <= p.bills[i - 1].at) out.push(`bill ${i + 1} (f${b.at}) does not come after bill ${i} (f${p.bills[i - 1].at})`);
  });
  if (p.diff && p.bills.length < 2) out.push('diff needs two bills');
  if (p.diff && p.bills[1] && p.diff.at < p.bills[1].amountAt) out.push('diff comes before the second amount');
  if (expect?.diff !== undefined && expect.diff !== billDiff(p)) out.push(`expect diff: ${expect.diff}, the bills differ by ${billDiff(p)}`);
  return [...out, ...bandProblems('BillStory', p.tags, p.chips)];
};
export const billWindows = (p: BillStoryProps): ActivityWindow[] => [
  { from: 0, to: 18 }, { from: p.bills[0].at - SHOP_MOVE_F, to: p.bills[0].at }, ...p.chats.map((x) => ({ from: x.at, to: x.at + 40 })), ...p.likes.map((a) => ({ from: a, to: a + 50 })), ...(p.note ? [{ from: p.note.at, to: p.note.at + 24 }] : []), ...(p.shrink ? [{ from: p.shrink.at, to: p.shrink.at + 34 }, { from: p.shrink.textAt, to: p.shrink.textAt + 16 }] : []),
  ...p.bills.flatMap((b) => [{ from: b.at, to: b.at + PRINT_F }, { from: b.amountAt, to: b.amountAt + 26 }]), ...(p.diff ? [{ from: p.diff.at, to: p.diff.at + 24 }] : []), ...p.pulses.map((a) => ({ from: a, to: a + 40 })),
  ...p.tags.map((t) => ({ from: t.at, to: t.at + 34 })), ...p.chips.map((c) => ({ from: c.at, to: c.at + 14 })),
];
