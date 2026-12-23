// ChatWindow (TASK-A02): a plain chat window: resolved props, layout, fit checks, activity windows. No React.
import { interWidth, wrapInter } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import { freeArea } from './whiteArea';
import type { ActivityWindow } from './timeline';

export type ChatMessage = { from: 'user' | 'app'; text: string; at: number; /** the frame this message turns out to be a failure */ failAt?: number; /** a short ring around it */ pulses: number[] };
/** TASK-A04: two small windows side by side (two bots compared). A row that is `past` turns grey and loses its ✓, so an old good result never stands beside a new bad one. */
export type PairRow = { text: string; at: number; is: 'plain' | 'ok' | 'fail'; pastAt?: number };
export type ChatWindowProps = {
  title: string; messages: ChatMessage[]; /** who writes the app's messages: Claude (orange) or any bot (neutral) */ bot?: 'other';
  /** the window moves left and a closed shop door with this sign appears beside it */ door?: { at: number; lines: string[] };
  pair?: Array<{ title: string; rows: PairRow[] }>; tags: MemoryTag[]; chips: NameChip[];
};
export const CHAT = { x: 380, w: 1160, bar: 84, pad: 34, gap: 24, size: 44, line: 54, padX: 34, padY: 18, max: 800, mark: 66 } as const;

export const PAIR = { x: [96, 984], w: 840, bar: 96, size: 42, rowH: 80, pad: 26, padX: 34, mark: 64 } as const;
export const DOOR = { left: 96, x: 1420, w: 300, h: 560, moveF: 26, size: 40 } as const;
export const pairLayout = (p: ChatWindowProps) => { const n = Math.max(0, ...(p.pair ?? []).map((w) => w.rows.length)), h = PAIR.bar + 2 * PAIR.pad + n * PAIR.rowH, area = freeArea(p); return { h, top: Math.round((area.top + area.bottom - h) / 2), room: area.bottom - area.top }; };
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
  if (p.pair) {
    const out: string[] = [], l = pairLayout(p);
    if (l.h > l.room) out.push(`the two windows need ${l.h} px, ${l.room} fit: fewer rows`);
    for (const w of p.pair) {
      if (interWidth(w.title, 44, 700) > PAIR.w - 180) out.push(`the title "${w.title}" does not fit: shorten it`);
      w.rows.forEach((r, i) => {
        if (interWidth(r.text, PAIR.size, 600) > PAIR.w - 2 * PAIR.padX - (r.is === 'plain' ? 0 : PAIR.mark)) out.push(`"${r.text}" does not fit on one line: shorten it`);
        if (i && r.at < w.rows[i - 1].at) out.push(`"${r.text}" (f${r.at}) comes before the row above it (f${w.rows[i - 1].at})`);
        if (r.pastAt !== undefined && r.pastAt <= r.at) out.push(`"${r.text}" is past (f${r.pastAt}) before it is there (f${r.at})`);
      });
    }
    return [...out, ...bandProblems('ChatWindow', p.tags, p.chips)];
  }
  const out: string[] = [], l = chatLayout(p);
  if (p.door && p.door.lines.some((t) => interWidth(t, DOOR.size, 700) > DOOR.w - 90)) out.push('the sign on the door is too wide: shorter lines');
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
  { from: 0, to: 16 }, ...(p.pair ?? []).flatMap((w) => w.rows.map((r) => ({ from: r.at, to: r.at + 16 }))), ...(p.door ? [{ from: p.door.at, to: p.door.at + DOOR.moveF + 14 }] : []), ...p.messages.flatMap((m) => [{ from: m.at, to: m.at + 16 }, ...(m.failAt !== undefined ? [{ from: m.failAt, to: m.failAt + 14 }] : []), ...m.pulses.map((a) => ({ from: a, to: a + CHAT_PULSE_F }))]),
  ...p.tags.map((t) => ({ from: t.at, to: t.at + 34 })), ...p.chips.map((c) => ({ from: c.at, to: c.at + 14 })),
];
export const CHAT_PULSE_F = 54;
