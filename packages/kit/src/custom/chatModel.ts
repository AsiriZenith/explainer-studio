// ChatWindow (TASK-A02): a plain chat window: resolved props, layout, fit checks, activity windows. No React.
import { interWidth, wrapInter } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import { freeArea } from './whiteArea';
import type { ActivityWindow } from './timeline';

export type ChatMessage = { from: 'user' | 'app'; text: string; at: number; /** the frame this message turns out to be a failure */ failAt?: number; /** a short ring around it */ pulses: number[] };
export type ChatWindowProps = { title: string; messages: ChatMessage[]; tags: MemoryTag[]; chips: NameChip[] };
export const CHAT = { x: 380, w: 1160, bar: 84, pad: 34, gap: 24, size: 44, line: 54, padX: 34, padY: 18, max: 800, mark: 66 } as const;

export const chatLayout = (p: ChatWindowProps) => {
  let y = CHAT.bar + CHAT.pad;
  const rows = p.messages.map((m) => {
    const lines = wrapInter(m.text, CHAT.size, CHAT.max - 2 * CHAT.padX - (m.failAt !== undefined ? CHAT.mark : 0), 500);
    const w = Math.ceil(Math.max(...lines.map((l) => interWidth(l, CHAT.size, 500)))) + 2 * CHAT.padX + (m.failAt !== undefined ? CHAT.mark : 0), h = lines.length * CHAT.line + 2 * CHAT.padY;
    const row = { lines, w, h, y, x: m.from === 'user' ? CHAT.w - CHAT.pad - w : CHAT.pad };
    y += h + CHAT.gap;
    return row;
  });
  const h = y - CHAT.gap + CHAT.pad, area = freeArea(p);
  return { rows, h, top: Math.round((area.top + area.bottom - h) / 2), room: area.bottom - area.top };
};
export const chatProblems = (p: ChatWindowProps): string[] => {
  const out: string[] = [], l = chatLayout(p);
  if (l.h > l.room) out.push(`the messages need ${l.h} px, the window has ${l.room} px: fewer or shorter messages`);
  if (interWidth(p.title, 38, 700) > CHAT.w - 160) out.push(`the title "${p.title}" does not fit: shorten it`);
  p.messages.forEach((m, i) => {
    if (l.rows[i].lines.length > 2) out.push(`message ${i + 1} needs ${l.rows[i].lines.length} lines, 2 fit: shorten it`);
    if (l.rows[i].w > CHAT.max) out.push(`message ${i + 1}: a word is too long`);
    if (i && m.at <= p.messages[i - 1].at) out.push(`message ${i + 1} (f${m.at}) does not come after message ${i} (f${p.messages[i - 1].at})`);
    if (m.failAt !== undefined && m.failAt < m.at) out.push(`message ${i + 1} fails (f${m.failAt}) before it is there (f${m.at})`);
  });
  return [...out, ...bandProblems('ChatWindow', p.tags, p.chips)];
};
export const chatWindows = (p: ChatWindowProps): ActivityWindow[] => [
  { from: 0, to: 16 }, ...p.messages.flatMap((m) => [{ from: m.at, to: m.at + 16 }, ...(m.failAt !== undefined ? [{ from: m.failAt, to: m.failAt + 14 }] : []), ...m.pulses.map((a) => ({ from: a, to: a + CHAT_PULSE_F }))]),
  ...p.tags.map((t) => ({ from: t.at, to: t.at + 34 })), ...p.chips.map((c) => ({ from: c.at, to: c.at + 14 })),
];
export const CHAT_PULSE_F = 54;
