// Lesson 4.1: the tool loop. An expert on the phone and a cold heater (then Claude, your code, your database), the tools an app offers, a reply whose second half nobody reads, a line that bends into a loop, a chat that waits.
// No React. What a picture may show (what does the gauge say on this word? is somebody at the valve? when does the counter stop?) is computed here.
import { interWidth, monoWidth } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import { clamp01, fits, frameWindows, mono, order, type TextAtK } from './keyModel';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
export type NameAt = { name: string; at: number };
export type Renamed = NameAt & { then?: NameAt };

// ── HelpLine ─────────────────────────────────────────────────────────────────────────────────────────────
export type CantSign = 'see' | 'touch' | 'data' | 'mail';
export type HelpCard = { from: 'expert' | 'hands'; head?: string; text: string; at: number; code: boolean; is?: 'fail' | 'ok' };
export type HelpLineProps = Band & {
  /** from this frame on the expert is Claude / the helper is your code and the cellar a database */
  turn: { expertAt?: number; placeAt?: number };
  expert: Renamed; hands: Renamed; place: Renamed; knowsAt?: number;
  cant: { signs: Array<{ sign: CantSign; at: number }>; until: number } | undefined;
  cards: HelpCard[]; walks: Array<{ at: number; backAt?: number }>;
  gauge: { from: number; to: number; pulses: number[] }; valve: Array<{ at: number; to: 'open' | 'shut' | 'stuck' }>;
  /** what the database answers */ found?: { ask: string; text: string; at: number };
  warmAt?: number; ideaAt?: number; stop?: { text: string; at: number; pulses: number[] };
  pulses: Array<{ what: 'expert' | 'hands' | 'phone' | 'line'; at: number }>;
};
export const HELP = {
  floor: 846, name: 892, nameSize: 48, left: { x: 96, y: 170, w: 604 }, right: { x: 900, y: 170, w: 924 }, expert: { x: 398, y: 512, s: 1.02 }, desk: { x: 132, y: 708, w: 532 },
  phone: { x: 962, y: 610 }, spot: { phone: 1130, heater: 1330 }, s: 0.76, gauge: { x: 1640, y: 326, r: 134 }, boiler: { x: 1516, y: 530, w: 248 }, valve: { x: 1480, y: 626, r: 42 }, screen: { x: 1462, y: 236, w: 344, h: 196 },
  card: { y: 236, h: 92, headH: 132, size: 46, codeSize: 44, head: 36, left: 398, right: 1176, pad: 34, max: 500, fly: 38 }, walk: 26, rise: 44, riseAfter: 6, cant: { x: 800, ys: [452, 660] },
} as const;
/** the pressure on frame f: it rises only after the valve was opened, and stays when it is shut */
export const pressureAt = (p: Pick<HelpLineProps, 'gauge' | 'valve'>, f: number): number => {
  const open = p.valve.find((v) => v.to === 'open'); if (!open) return p.gauge.from;
  const shut = p.valve.find((v) => v.to === 'shut' && v.at > open.at), t = Math.min(f, shut?.at ?? Infinity);
  return p.gauge.from + (p.gauge.to - p.gauge.from) * clamp01((t - open.at - HELP.riseAfter) / HELP.rise);
};
/** 0 = at the phone, 1 = at the heater, on frame f (linear; the component eases it) */
export const walkAt = (p: Pick<HelpLineProps, 'walks'>, f: number): number => p.walks.reduce((x, w) => (f < w.at ? x : w.backAt !== undefined && f >= w.backAt ? 1 - clamp01((f - w.backAt) / HELP.walk) : clamp01((f - w.at) / HELP.walk)), 0);
export const cardW = (k: Pick<HelpCard, 'text' | 'head' | 'code'>) => Math.max(230, Math.ceil(Math.max(k.code ? monoWidth(k.text, HELP.card.codeSize) : interWidth(k.text, HELP.card.size, 700), k.head ? monoWidth(k.head, HELP.card.head) : 0)) + 2 * HELP.card.pad);
export const helpProblems = (p: HelpLineProps, expect?: { end?: number }): string[] => {
  const out: string[] = [], real = p.turn.placeAt !== undefined;
  p.cards.forEach((k, i) => { if (cardW(k) > HELP.card.max) out.push(`the card "${k.text}" is too long`); const n = /^(\d\.\d)$/.exec(k.text); if (n && !real) { const g = pressureAt(p, k.at).toFixed(1); if (g !== n[1]) out.push(`"${k.text}" is said while the gauge shows ${g}`); } if (i && k.at <= p.cards[i - 1].at) out.push(`the card "${k.text}" is not after "${p.cards[i - 1].text}"`); });
  for (const v of p.valve) if (walkAt(p, v.at) < 0.95) out.push(`nobody stands at the valve on f${v.at} (${v.to})`);
  for (const [i, w] of p.walks.entries()) { if (w.backAt !== undefined && w.backAt - w.at < HELP.walk) out.push(`walk ${i + 1} turns back before it arrives (${HELP.walk} frames)`); if (i && w.at < (p.walks[i - 1].backAt ?? Infinity)) out.push(`walk ${i + 1} starts before walk ${i} is back`); }
  if (p.warmAt !== undefined && pressureAt(p, p.warmAt) < 1) out.push('the heater runs without pressure');
  if (p.found) { fits(out, p.found.ask, 42, HELP.screen.w - 40, 'on the screen'); fits(out, p.found.text, 42, HELP.screen.w - 40, 'on the screen'); const back = p.cards.find((k) => k.from === 'hands' && k.at > p.found!.at); if (back && !back.text.includes(p.found.text)) out.push(`the answer "${back.text}" is not what the database said ("${p.found.text}")`); if (walkAt(p, p.found.at) < 0.95) out.push('nobody stands at the database when it answers'); }
  if (p.stop) mono(out, p.stop.text, 36, HELP.desk.w - 20, 'on the desk');
  for (const n of [p.expert, p.hands, p.place]) for (const t of [n.name, n.then?.name]) if (t) fits(out, t, HELP.nameSize, 400, 'under the picture');
  const end = pressureAt(p, Infinity); if (expect?.end !== undefined && Math.abs(expect.end - end) > 0.001) out.push(`expect end: ${expect.end}, the gauge ends at ${end}`);
  return [...out, ...bandProblems('HelpLine', p.tags, p.chips)];
};
export const helpWindows = (p: HelpLineProps): ActivityWindow[] => [...frameWindows(p), ...p.cards.map((k) => ({ from: k.at, to: k.at + HELP.card.fly + 12 })), ...p.valve.filter((v) => v.to === 'open').map((v) => ({ from: v.at, to: v.at + HELP.rise + 10 }))];

// ── ToolBelt ─────────────────────────────────────────────────────────────────────────────────────────────
export type ToolSignName = 'find' | 'mail' | 'truck';
export type ToolBeltProps = Band & { claude: NameAt; app: NameAt; board: { at: number; name: string; nameAt: number }; tools: Array<{ name: string; sign: ToolSignName; at: number }>; open: { tool: number; at: number; rows: Array<{ label: string; text: string; code: boolean; at: number }> } };
export const BELT = { floor: 846, claude: { x: 256, s: 0.98 }, board: { x: 470, y: 176, w: 540, h: 670, head: 96, row: 184 }, app: { x: 1480, s: 0.98 }, card: { x: 1070, y: 176, w: 754, h: 670, row: 206, label: 38, size: 44 }, name: 892 } as const;
export const toolBeltProblems = (p: ToolBeltProps): string[] => {
  const out: string[] = [], B = BELT;
  for (const t of p.tools) mono(out, t.name, 40, B.board.w - 210, 'on the board'); if (!p.tools[p.open.tool - 1]) out.push(`there is no tool ${p.open.tool}`);
  for (const r of p.open.rows) { mono(out, r.label, B.card.label, B.card.w - 90, 'on the card'); (r.code ? mono : fits)(out, r.text, B.card.size, B.card.w - 90, 'on the card'); }
  const first = p.open.rows[0], tool = p.tools[p.open.tool - 1]; if (tool && first && first.text !== tool.name) out.push(`the card says "${first.text}", the tool is "${tool.name}"`);
  order(out, 'ToolBelt', [['Claude', p.claude.at], ['the app', p.app.at], ['the board', p.board.at], ...p.tools.map((t): [string, number] => [`"${t.name}"`, t.at]), ['the card', p.open.at], ...p.open.rows.map((r): [string, number] => [`"${r.label}"`, r.at])]);
  return [...out, ...bandProblems('ToolBelt', p.tags, p.chips)];
};
export const beltWindows = (p: ToolBeltProps): ActivityWindow[] => frameWindows(p);

// ── ReplySplit ───────────────────────────────────────────────────────────────────────────────────────────
export type ReplySplitProps = Band & {
  claude: NameAt; code: NameAt; user: NameAt; tool: NameAt; chat: string; text: { head: string; text: string; at: number }; ask: { head: string; text: string; at: number };
  /** the code takes only the text */ takeAt: number; showAt: number; hangAt: number; fallAt: number; nobodyAt: number;
};
export const SPLIT = { floor: 846, name: 892, claude: { x: 232, s: 0.86 }, code: { x: 894, s: 0.86 }, tool: { x: 1170, w: 164 }, phone: { x: 1296, y: 176, w: 330, h: 560 }, user: { x: 1722, s: 0.74 }, card: { x: 398, w: 604, h: 132, ys: [254, 412], size: 42, head: 36 }, fly: 34, fallen: { x: 572, y: 786 }, bubble: { size: 42, line: 54 } } as const;
export const replySplitProblems = (p: ReplySplitProps): string[] => {
  const out: string[] = []; fits(out, p.text.text, SPLIT.card.size, SPLIT.card.w - 50, 'on the card'); mono(out, p.ask.text, SPLIT.card.size, SPLIT.card.w - 50, 'on the card');
  order(out, 'ReplySplit', [['the text', p.text.at], ['the request', p.ask.at], ['the code takes the text', p.takeAt], ['it shows the text', p.showAt], ['it hangs up', p.hangAt], ['the request falls', p.fallAt], ['nobody', p.nobodyAt]]);
  if (p.showAt - p.takeAt < SPLIT.fly) out.push(`the text needs ${SPLIT.fly} frames to the code before it is shown`); return [...out, ...bandProblems('ReplySplit', p.tags, p.chips)];
};
export const splitWindows = (p: ReplySplitProps): ActivityWindow[] => [...frameWindows(p), { from: p.takeAt, to: p.showAt + SPLIT.fly }, { from: p.fallAt, to: p.fallAt + 40 }];

// ── LoopRing ─────────────────────────────────────────────────────────────────────────────────────────────
export type LoopRingProps = Band & {
  claude: NameAt; code: NameAt;
  /** the way there and back lies on one line; from `openAt` on it bends into a ring. Without it the ring is there from the start */ openAt?: number; /** the line alone is not enough: dashed, with ✗, until it bends */ wrongAt?: number;
  once?: { text: string; at: number; until: number }; rounds: TextAtK[]; decideAt?: number; title?: TextAtK;
  lanes?: { up: string; down: string; at: number };
  /** the ring turns by itself */ spin?: { at: number; until?: number };
  limit?: { n: number; code: string; at: number; pulses: number[]; runAt: number; stopAt: number; bill: string; endlessAt: number };
  runner?: { name: string; at: number; runAt: number; glassAt: number };
};
export const RING = { cy: 500, ry: 246, wide: { cx: 960, rx: 520 }, bill: { cx: 740, rx: 392, x: 1476, y: 150, w: 348, head: 84, row: 62 }, s: 0.86, gap: 172, name: 762, chip: { y: 596, w: 250, gap: 14, size: 42 }, turn: 54, box: { x: 420, y: 194, w: 1080, h: 612 } } as const;
export const ringGeo = (p: Pick<LoopRingProps, 'limit'>) => (p.limit ? RING.bill : RING.wide);
/** t 0..1 = one round: Claude (left end), over the top to the code (right end), and back below. `open` 0 = both ways lie on one line */
export const ringPoint = (g: { cx: number; rx: number }, t: number, open: number) => ({ x: g.cx - g.rx * Math.cos(2 * Math.PI * t), y: RING.cy - RING.ry * open * Math.sin(2 * Math.PI * t) });
/** length of round i: it ends when the next one begins */
export const roundLen = (p: Pick<LoopRingProps, 'rounds'>, i: number) => Math.min(RING.turn, (p.rounds[i + 1]?.at ?? Infinity) - p.rounds[i].at - 2);
/** the number on the counter: 1 … n, then it stops; without an end it goes on */
export const countAt = (L: NonNullable<LoopRingProps['limit']>, f: number): number => f < L.runAt ? 1 : f >= L.endlessAt ? L.n + Math.floor((f - L.endlessAt) / 5) : Math.min(L.n, 1 + Math.floor((L.n * (f - L.runAt)) / Math.max(1, L.stopAt - L.runAt)));
export const ringProblems = (p: LoopRingProps, expect?: { stops_at?: number }): string[] => {
  const out: string[] = [], L = p.limit;
  p.rounds.forEach((r, i) => { fits(out, r.text, RING.chip.size, RING.chip.w - 50, 'in the ring'); if (i && r.at - p.rounds[i - 1].at < 24) out.push(`round "${r.text}" starts ${r.at - p.rounds[i - 1].at} frames after the one before (24)`); }); if (p.rounds.length > 3) out.push('three rounds at most');
  if (p.once) fits(out, p.once.text, 56, 900, 'over the line'); if (L) { mono(out, L.code, 40, 540, 'in the ring'); const n = /range\((\d+)\)/.exec(L.code); if (n && Number(n[1]) !== L.n) out.push(`the code says ${n[1]} rounds, the counter stops at ${L.n}`); fits(out, L.bill, 46, RING.bill.w - 40, 'on the bill'); order(out, 'LoopRing', [['the limit', L.at], ['the rounds', L.runAt], ['the stop', L.stopAt], ['without an end', L.endlessAt]]); }
  if (p.runner) { fits(out, p.runner.name, 60, RING.box.w - 100, 'on the box'); order(out, 'LoopRing', [['the box', p.runner.at], ['it runs', p.runner.runAt], ['the glass', p.runner.glassAt]]); }
  if (expect?.stops_at !== undefined && expect.stops_at !== L?.n) out.push(`expect stops_at: ${expect.stops_at}, it is ${L?.n}`);
  order(out, 'LoopRing', [['one request', p.once?.at], ['its end', p.once?.until], ...p.rounds.map((r): [string, number] => [`"${r.text}"`, r.at]), ['the line is wrong', p.wrongAt], ['the ring', p.openAt]]); if (p.wrongAt !== undefined && p.openAt === undefined) out.push('a line that is wrong must bend into a ring'); return [...out, ...bandProblems('LoopRing', p.tags, p.chips)];
};
export const ringWindows = (p: LoopRingProps): ActivityWindow[] => [...frameWindows(p), ...p.rounds.map((r, i) => ({ from: r.at, to: r.at + roundLen(p, i) })), ...(p.spin ? [{ from: p.spin.at, to: p.spin.until ?? p.spin.at + 3000 }] : []), ...(p.limit ? [{ from: p.limit.runAt, to: p.limit.stopAt }, { from: p.limit.endlessAt, to: p.limit.endlessAt + 300 }] : [])];

// ── ShoeWait ─────────────────────────────────────────────────────────────────────────────────────────────
export type ShoeWaitProps = Band & {
  person: NameAt; wishAt?: number; days?: { n: number; at: number; until: number; emptyAt: number }; chat: { title: string; at: number };
  messages: Array<{ from: 'user' | 'claude'; lines: string[]; at: number; is?: 'ok' }>;
  /** the time that passes, one text at a time */ wait: TextAtK[]; dots: Array<{ at: number; until: number }>;
  claude: { at: number }; log?: { title: string; at: number; rows: Array<{ key: string; value: string; at: number }> };
  asked?: { text: string; at: number; none: string; noneAt: number; pulses: number[] };
  loop?: { at: number; until: number; turns: number }; truck?: { at: number };
};
export const SHOES = { floor: 846, person: { x: 512, s: 0.8 }, cloud: { x: 330, y: 286, w: 420, h: 226 }, cal: { x: 146, y: 478, w: 176, h: 168 }, mat: { x: 112, w: 246 }, room: { x: 96, y: 160, w: 566 }, door: { x: 124, y: 440, w: 222 }, chat: { x: 700, y: 160, w: 592, h: 700, bar: 84, pad: 28, size: 44, line: 56, bubblePad: 30, gap: 20 }, wait: { y: 786, size: 46 }, right: { x: 1350, w: 474 }, /** until the chat comes the home stands in the middle, larger */ start: { x: 560, s: 1.14 }, log: { y: 160, h: 316, head: 78, row: 74, size: 42 }, claude: { x: 1587, s: 0.77 }, note: { w: 420, h: 88, size: 42 }, ring: { cx: 1587, cy: 320, rx: 172, ry: 104 } } as const;
export const bubbleBoxes = (p: Pick<ShoeWaitProps, 'messages'>) => { const C = SHOES.chat; let y = C.y + C.bar + 24; return p.messages.map((m) => { const w = Math.ceil(Math.max(...m.lines.map((l) => interWidth(l, C.size, 700)))) + 2 * C.bubblePad, h = m.lines.length * C.line + 30, x = m.from === 'user' ? C.x + C.w - C.pad - w : C.x + C.pad, r = { x, y, w, h }; y += h + C.gap; return r; }); };
export const shoeProblems = (p: ShoeWaitProps, expect?: { turns?: number }): string[] => {
  const out: string[] = [], C = SHOES.chat, boxes = bubbleBoxes(p); boxes.forEach((b, i) => { if (b.w > C.w - 2 * C.pad) out.push(`"${p.messages[i].lines.join(' / ')}" is too wide for the chat`); });
  const last = boxes[boxes.length - 1], room = SHOES.wait.y - (p.wait.length ? 46 : -46); if (last && last.y + last.h > room) out.push('the messages do not fit into the chat');
  order(out, 'ShoeWait', [['the chat', p.chat.at], ...p.messages.map((m): [string, number] => [`"${m.lines[0]}"`, m.at])]);
  if (p.asked) { fits(out, p.asked.text, SHOES.note.size, SHOES.note.w - 40, 'on the note'); fits(out, p.asked.none, SHOES.note.size, 440, 'over Claude'); if (p.loop) out.push('nobody answers and the loop runs: one of them'); order(out, 'ShoeWait', [['the note', p.asked.at], ['nobody', p.asked.noneAt]]); }
  if (p.truck && !p.loop) out.push('the truck is known without a round to the database'); if (p.log && p.loop) out.push('the log and the loop share one place');
  for (const r of p.log?.rows ?? []) fits(out, `${r.key} ${r.value}`, SHOES.log.size, SHOES.right.w - 110, 'in the log');
  if (expect?.turns !== undefined && expect.turns !== (p.loop?.turns ?? 0)) out.push(`expect turns: ${expect.turns}, it is ${p.loop?.turns ?? 0}`); return [...out, ...bandProblems('ShoeWait', p.tags, p.chips)];
};
export const shoeWindows = (p: ShoeWaitProps): ActivityWindow[] => [...frameWindows(p), ...p.dots.map((d) => ({ from: d.at, to: d.until })), ...(p.loop ? [{ from: p.loop.at, to: p.loop.until }] : []), ...(p.truck ? [{ from: p.truck.at, to: p.truck.at + 70 }] : [])];
