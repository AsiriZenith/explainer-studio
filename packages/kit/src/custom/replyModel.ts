// ReplyCards (TASK-A01): one reply of the Messages API as three cards: content blocks, stop reason, usage. No React.
import { interWidth, monoWidth, wrapInter } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import { freeArea } from './whiteArea';
import type { ActivityWindow } from './timeline';

export type StopReason = 'end_turn' | 'max_tokens';
export type ReplyPart = 'content' | 'stop' | 'usage';
export type ReplyCardsProps = {
  content: { at: number; blocks: Array<{ type: string; text?: string; at: number; /** the text comes in piece by piece over this many frames; without it the text is there at once */ over?: number }>; /** the last text stops in the middle of a sentence: a dashed edge after its last word */ cutAt?: number };
  stop: { at: number; reason: StopReason; /** until the flip the first reason is only what one expects: grey, `before` beside it, no ✓ */ flip?: { at: number; reason: StopReason; before: string } };
  usage: { at: number; input: number; output: number };
  focus: Array<{ at: number; part: ReplyPart | 'all' }>;
  tags: MemoryTag[]; chips: NameChip[];
};
export type ReplySide = 'full' | 'left' | 'right';
export const REPLY = { x: { full: 360, left: 96, right: 1146 }, w: { full: 1200, left: 678, right: 678 }, gap: 26, pad: 34, label: 34, text: 36, block: 34, value: 46 } as const;

/** heights of the three cards; the group is centred between the header and the bottom band */
export const replyLayout = (p: ReplyCardsProps, side: ReplySide, area = freeArea(p)) => {
  const inner = REPLY.w[side] - 2 * REPLY.pad;
  const blocks = p.content.blocks.map((b) => { const chip = monoWidth(b.type, REPLY.block) + 36, lines = b.text ? wrapInter(b.text, REPLY.text, inner - chip - 24, 500) : []; return { chip, lines, h: Math.max(58, lines.length * 46) }; });
  const h = { content: REPLY.pad * 2 + 46 + blocks.reduce((n, b) => n + b.h + 16, 0), stop: 160, usage: 160 };
  const total = h.content + h.stop + h.usage + 2 * REPLY.gap, y0 = (area.top + area.bottom - total) / 2;
  return { inner, blocks, h, total, y: { content: y0, stop: y0 + h.content + REPLY.gap, usage: y0 + h.content + h.stop + 2 * REPLY.gap } };
};
/** the lines of a block as far as they have arrived */
export const arrivedLines = (lines: string[], b: { at: number; over?: number }, f: number): string[] => {
  if (!b.over) return lines;
  let left = Math.round(lines.reduce((n, l) => n + l.length, 0) * Math.min(1, Math.max(0, (f - b.at) / b.over)));
  return lines.map((l) => { const t = l.slice(0, Math.max(0, left)); left -= l.length; return t; });
};
export const reasonAt = (p: ReplyCardsProps, f: number): StopReason => (p.stop.flip && f >= p.stop.flip.at ? p.stop.flip.reason : p.stop.reason);
/** ✓ or ✗ beside the stop reason; nothing before a flip: a reply that turns out cut off never wears a ✓ */
export const stopMarkAt = (p: ReplyCardsProps, f: number): 'ok' | 'fail' | null => (p.stop.flip && f < p.stop.flip.at ? null : reasonAt(p, f) === 'max_tokens' ? 'fail' : 'ok');
export const replyProblems = (p: ReplyCardsProps, side: ReplySide, area = freeArea(p)): string[] => {
  const out: string[] = [], l = replyLayout(p, side, area);
  if (l.total > area.bottom - area.top) out.push('the three cards are too tall: shorten the text of the content blocks');
  p.content.blocks.forEach((b, i) => { if (l.blocks[i].lines.length > 3) out.push(`content block "${b.type}": the text needs ${l.blocks[i].lines.length} lines, 3 fit`); if (l.blocks[i].lines.some((x) => interWidth(x, REPLY.text, 500) > l.inner - l.blocks[i].chip - 24)) out.push(`content block "${b.type}": a word is too long`); });
  if (p.content.cutAt !== undefined && !p.content.blocks.some((b) => b.text)) out.push('cut_at needs a content block with text');
  if (p.stop.flip && p.stop.flip.at < p.stop.at + 20) out.push(`the stop reason flips (f${p.stop.flip.at}) before it can be read (f${p.stop.at})`);
  if (p.stop.flip && p.stop.flip.reason === p.stop.reason) out.push('the stop reason flips to itself');
  return [...out, ...bandProblems('ReplyCards', p.tags, p.chips)];
};
export const replyWindows = (p: ReplyCardsProps): ActivityWindow[] => [
  { from: p.content.at, to: p.content.at + 16 }, ...p.content.blocks.map((b) => ({ from: b.at, to: b.at + 14 + (b.over ?? 0) })), ...(p.content.cutAt !== undefined ? [{ from: p.content.cutAt, to: p.content.cutAt + 14 }] : []),
  { from: p.stop.at, to: p.stop.at + 16 }, ...(p.stop.flip ? [{ from: p.stop.flip.at, to: p.stop.flip.at + 20 }] : []), { from: p.usage.at, to: p.usage.at + 16 },
  ...p.focus.map((x) => ({ from: x.at, to: x.at + 12 })), ...p.tags.map((t) => ({ from: t.at, to: t.at + 34 })), ...p.chips.map((c) => ({ from: c.at, to: c.at + 14 })),
];
