// Lesson 2.3: streaming. A chat whose answer comes at once, in a stream, or only half; a football match on the radio and in the newspaper; two screens with a clock;
// and the line on which the events of a stream travel. No React. Every place, second, word and count is computed here.
import { interWidth, monoWidth, wrapInter } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import type { Hair, TextAtF, Tone } from './hotelModel';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
const w = (from: number, len = 20): ActivityWindow => ({ from, to: from + len });
const opt = (...xs: Array<number | undefined>): ActivityWindow[] => xs.flatMap((a) => (a === undefined ? [] : [w(a)]));
const band = (p: Band): ActivityWindow[] => [...p.tags.map((t) => w(t.at, 34)), ...p.chips.map((c) => w(c.at, 14))];
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const ordered = (xs: Array<number | undefined>) => { const v = xs.filter((x): x is number => x !== undefined); return v.every((x, i) => !i || x >= v[i - 1]); };
const fits = (out: string[], t: string, size: number, max: number, where: string) => { if (interWidth(t, size, 700) > max) out.push(`"${t}" does not fit ${where}: shorten it`); };
const fitsMono = (out: string[], t: string, size: number, max: number, where: string) => { if (monoWidth(t, size) > max) out.push(`"${t}" does not fit ${where}: shorten it`); };

// ── StreamChat ───────────────────────────────────────────────────────────────────────────────────────────
export type ChatPerson = { name: string; hair: Hair; tone: Tone; at: number; until?: number; moods: Array<{ at: number; happy: number }>; friends?: { at: number; until?: number }; /** a short sentence over the head, in the top place */ says?: { text: string; at: number; until: number } };
export type ChatAct = {
  at: number; until?: number; /** the whole window is a photo that somebody sent */ photo?: boolean; ask: TextAtF;
  clock?: { at: number; marks: Array<{ s: number; at: number }>; until: number };
  answer: { text: string; at: number; /** frames the words need; 0 = all at once */ over: number; /** it stops after exactly this beginning */ cut?: string; failAt?: number };
  closeAt?: number; label?: TextAtF; button?: { text: string; at: number; pressAt: number }; again?: { at: number; over: number }; ok?: TextAtF; beatAt?: number;
};
export type CardRow = { key: string; value: string; at: number; valueAt: number; is: 'plain' | 'ok' | 'active' };
export type StreamChatProps = Band & { title: string; claude?: string; people: ChatPerson[]; toggle?: { text: string; at: number; onAt: number; until: number }; card?: { title?: string; at: number; until?: number; rows: CardRow[] }; acts: ChatAct[] };
export const SCHAT = {
  left: { x: 96, w: 640, cx: 416 }, person: { y: 606, s: 1.22 }, top: { y: 306 }, clock: { r: 134, size: 88 }, card: { y: 166, h: 290, size: 40, pad: 30 },
  panel: { x: 784, y: 160, w: 1040, h: 700, bar: 92, pad: 34 }, size: 44, line: 54, askH: 92, text: 560, answer: { w: 972, h: 330 }, heart: { w: 320 }, foot: 88,
} as const;
export const answerLines = (t: string) => wrapInter(t, SCHAT.size, SCHAT.text, 600);
/** how many characters of the answer are on screen */
export const charsAt = (a: ChatAct, f: number): number => {
  const n = a.answer.text.length;
  if (a.again && f >= a.again.at) return Math.round(n * clamp((f - a.again.at) / a.again.over));
  if (f < a.answer.at) return 0;
  const end = a.answer.cut ? a.answer.cut.length : n;
  return a.answer.over === 0 ? end : Math.round(end * clamp((f - a.answer.at) / a.answer.over));
};
/** 0..1 of the drawing: exactly half when the answer breaks off, whole at the last letter */
export const heartAt = (a: ChatAct, chars: number): number => {
  const n = a.answer.text.length, q = a.answer.cut ? a.answer.cut.length : n / 2;
  return chars <= q ? (0.5 * chars) / q : 0.5 + (0.5 * (chars - q)) / (n - q);
};
/** seconds on the clock */
export const secondsAt = (c: { at: number; marks: Array<{ s: number; at: number }> }, f: number): number => {
  let s = 0, from = c.at;
  for (const m of c.marks) { if (f < m.at) return s + (m.s - s) * clamp((f - from) / Math.max(1, m.at - from)); s = m.s; from = m.at; }
  return s;
};
export const streamChatProblems = (p: StreamChatProps): string[] => {
  const out: string[] = [], P = SCHAT.panel;
  fits(out, p.title, 42, P.w - 420, 'in the window title'); if (p.claude) fits(out, p.claude, 36, 300, 'in the window title');
  p.acts.forEach((a, i) => {
    const l = `act ${i + 1}`; fits(out, a.ask.text, SCHAT.size, SCHAT.answer.w - 60, 'in the question'); if (answerLines(a.answer.text).length * SCHAT.line > SCHAT.answer.h - 40) out.push(`${l}: the answer is too long`);
    if (a.answer.cut && (!a.answer.text.startsWith(a.answer.cut) || a.answer.cut.length >= a.answer.text.length)) out.push(`${l}: cut must be the beginning of the answer`);
    if (a.answer.failAt !== undefined && !a.answer.cut) out.push(`${l}: only an answer that breaks off can fail`); if (a.ok && a.answer.cut && !a.again) out.push(`${l}: half an answer is not complete`);
    if (!ordered([a.at, a.ask.at, a.clock?.at, ...(a.clock?.marks.map((m) => m.at) ?? []), a.answer.at, a.answer.failAt, a.label?.at, a.button?.at, a.button?.pressAt, a.again?.at, a.again ? a.again.at + a.again.over : undefined, a.ok?.at, a.closeAt, a.until])) out.push(`${l}: ask, wait, answer, fail, label, button, press, again, complete, in this order`);
    if (a.button && a.label) { if (interWidth(a.button.text, 42, 700) + interWidth(a.label.text, 42, 700) > SCHAT.answer.w - 330) out.push(`${l}: label and button do not fit in one row`); }
    const next = p.acts[i + 1]; if (next && (a.until === undefined || next.at < a.until)) out.push(`${l} needs an until before act ${i + 2}`);
  });
  for (const r of p.card?.rows ?? []) if (interWidth(r.key, SCHAT.card.size, 700) + interWidth(r.value, SCHAT.card.size, 700) + (r.is === 'ok' ? 60 : 0) > SCHAT.left.w - 2 * SCHAT.card.pad - 30) out.push(`"${r.key} ${r.value}" does not fit on the card`);
  for (const x of p.people) if (x.says) fits(out, x.says.text, 50, SCHAT.left.w - 70, 'in the speech bubble');
  p.people.forEach((x, i) => { const b = p.people[i - 1]; if (b && (b.until === undefined || x.at < b.until)) out.push(`${b.name} leaves before ${x.name} comes`); });
  const tops = [...p.people.flatMap((x) => (x.says ? [{ n: 'speech bubble', from: x.says.at, to: x.says.until }] : [])), ...p.acts.flatMap((a) => (a.clock ? [{ n: 'clock', from: a.clock.at, to: a.clock.until }] : [])), ...(p.toggle ? [{ n: 'switch', from: p.toggle.at, to: p.toggle.until }] : []), ...(p.card ? [{ n: 'card', from: p.card.at, to: p.card.until ?? Infinity }] : [])].sort((a, b) => a.from - b.from);
  tops.slice(1).forEach((x, i) => { if (x.from < tops[i].to) out.push(`the ${x.n} comes before the ${tops[i].n} has gone`); });
  return [...out, ...bandProblems('StreamChat', p.tags, p.chips)];
};
export const streamChatWindows = (p: StreamChatProps): ActivityWindow[] => [
  w(0), ...p.people.flatMap((x) => [w(x.at, 24), ...opt(x.until), ...x.moods.map((m) => w(m.at, 18)), ...opt(x.says?.at, x.says?.until), ...(x.friends ? [w(x.friends.at, 30), ...opt(x.friends.until)] : [])]), ...(p.toggle ? [w(p.toggle.at), w(p.toggle.onAt), w(p.toggle.until)] : []), ...(p.card ? [w(p.card.at), ...p.card.rows.flatMap((r) => [w(r.at), w(r.valueAt)])] : []),
  ...p.acts.flatMap((a) => [w(a.at), w(a.ask.at), ...(a.clock ? [{ from: a.clock.at, to: a.clock.marks[a.clock.marks.length - 1].at + 14 }] : []), w(a.answer.at, a.answer.over + 16), ...opt(a.answer.failAt, a.closeAt, a.label?.at, a.button?.at, a.button?.pressAt, a.ok?.at, a.until), ...(a.again ? [w(a.again.at, a.again.over)] : []), ...(a.beatAt !== undefined ? [w(a.beatAt, 90)] : [])]), ...band(p),
];

// ── MatchRadio ───────────────────────────────────────────────────────────────────────────────────────────
export type Named = { name: string; at: number; then: { name: string; at: number } };
export type MatchRun = { at: number; until: number; /** Claude writes instead of the match */ claude: boolean };
export type MatchRadioProps = Band & { news: Named; radio: Named; minutes: number; result: string; calls: string[]; pieces: string[]; runs: MatchRun[]; same?: TextAtF; waiting: { text: string; at: number }; listening: { text: string; at: number }; /** the pieces on the radio lane jump one after the other */ hot?: number; short?: TextAtF };
export const MATCH = { col: { cx: 288 }, x0: 540, x1: 1824, pitch: { y: 160, h: 224 }, lanes: [{ y: 412, h: 210 }, { y: 650, h: 210 }], piece: 40, paper: { w: 236, h: 180 }, name: 46 } as const;
/** the run that is on now, and how far it is */
export const runAt = (p: Pick<MatchRadioProps, 'runs'>, f: number): { i: number; u: number } => { let i = 0; p.runs.forEach((r, j) => { if (f >= r.at) i = j; }); const r = p.runs[i]; return { i, u: clamp((f - r.at) / (r.until - r.at)) }; };
export const pieceX = (i: number, n: number) => MATCH.x0 + 34 + ((MATCH.x1 - MATCH.x0 - 34) * (i + 0.5)) / n;
/** a piece is there when the match has reached its place */
export const pieceOn = (i: number, n: number, u: number) => u >= (i + 0.5) / n;
export const matchRadioProblems = (p: MatchRadioProps): string[] => {
  const out: string[] = [], room = (n: number) => (MATCH.x1 - MATCH.x0) / n - 46;
  for (const l of [p.calls, p.pieces]) for (const t of l) fits(out, t, MATCH.piece, room(l.length), 'in its place on the lane');
  for (const n of [p.news, p.radio]) { fits(out, n.name, MATCH.name, 380, 'under its picture'); fitsMono(out, n.then.name, MATCH.name, 380, 'under its picture'); if (n.then.at < n.at) out.push(`${n.name}: first the picture, then the real name`); }
  p.runs.forEach((r, i) => { if (r.until - r.at < 40) out.push(`run ${i + 1} is too short to follow`); if (i && r.at < p.runs[i - 1].until) out.push(`run ${i + 1} starts before run ${i} is over`); if (i && !r.claude && p.runs[i - 1].claude) out.push('first the match, then Claude'); });
  return [...out, ...bandProblems('MatchRadio', p.tags, p.chips)];
};
export const matchWindows = (p: MatchRadioProps): ActivityWindow[] => [w(0), ...p.runs.map((r) => ({ from: r.at, to: r.until + 20 })), ...[p.news, p.radio].flatMap((n) => [w(n.at), w(n.then.at, 24)]), ...opt(p.same?.at, p.waiting.at, p.listening.at, p.short?.at), ...(p.hot !== undefined ? [w(p.hot, 80)] : []), ...band(p)];

// ── TwoScreens ───────────────────────────────────────────────────────────────────────────────────────────
export type ScreenRun = { at: number; first: number; firstAt: number; last: number; lastAt: number };
export type TwoScreensProps = Band & {
  label: string; labelAt: number; screens: [{ name: string; run: ScreenRun }, { name: string; run: ScreenRun }]; rows: { first: string; last: string; price: string }; price: { at: number; text: string; inAt: number; outAt: number }; same: number[]; hot: number[]; feelAt?: number;
  think?: { at: number; first: number; firstAt: number; lastAt: number; text: string; showAt: number; wordsAt: number };
};
export const SCREENS = { x: [96, 984], w: 840, head: 196, y: 244, h: 372, rows: [676, 756, 836], size: 46, lines: 6, lineY: 310, step: 53 } as const;
export type ScreenState = { sec: number; /** lines of text, 0 to 6 */ lines: number; first: number | null; last: number | null; thinking: boolean };
export const screenAt = (p: TwoScreensProps, i: 0 | 1, f: number): ScreenState => {
  const r = p.screens[i].run, N = SCREENS.lines, t = i === 1 ? p.think : undefined;
  const run = (at: number, first: number, firstAt: number, last: number, lastAt: number) => {
    const sec = f < firstAt ? first * clamp((f - at) / Math.max(1, firstAt - at)) : first + (last - first) * clamp((f - firstAt) / Math.max(1, lastAt - firstAt));
    return { sec, lines: f < firstAt ? 0 : first === last ? N : Math.max(0.35, N * clamp((f - firstAt) / Math.max(1, lastAt - firstAt))) };
  };
  if (t && f >= t.at) {
    const again = f >= t.showAt, x = again ? run(t.showAt, t.first, t.wordsAt, r.last, t.wordsAt + 60) : run(t.at, t.first, t.firstAt, r.last, t.lastAt);
    return { ...x, first: f >= (again ? t.wordsAt : t.firstAt) ? t.first : null, last: r.last, thinking: again && f < t.wordsAt };
  }
  return { ...run(r.at, r.first, r.firstAt, r.last, r.lastAt), first: f >= r.firstAt ? r.first : null, last: f >= r.lastAt ? r.last : null, thinking: false };
};
export const screensProblems = (p: TwoScreensProps, expect?: { first?: number[]; same_end?: boolean }): string[] => {
  const out: string[] = [], [a, b] = p.screens.map((s) => s.run);
  for (const s of p.screens) { fits(out, s.name, 48, SCREENS.w - 260, 'over its screen'); if (!ordered([s.run.at, s.run.firstAt, s.run.lastAt])) out.push(`${s.name}: start, first word, last word`); if (s.run.first > s.run.last) out.push(`${s.name}: the first word cannot come after the last`); }
  fits(out, p.price.text, SCREENS.size, SCREENS.w - 260, 'in the price row');
  if (expect?.first && (expect.first[0] !== a.first || expect.first[1] !== b.first)) out.push(`expect first: ${expect.first}, it is ${a.first},${b.first}`);
  if (expect?.same_end && a.last !== b.last) out.push(`expect same_end: ${a.last} s and ${b.last} s`);
  if (p.think && !(p.think.first > b.first && p.think.first < b.last)) out.push('think: the first word comes later, but before the last one'); if (p.think && !ordered([b.lastAt, p.think.at, p.think.firstAt, p.think.lastAt, p.think.showAt, p.think.wordsAt])) out.push('think: start, first word, then once more with the sign');
  return [...out, ...bandProblems('TwoScreens', p.tags, p.chips)];
};
export const screensWindows = (p: TwoScreensProps): ActivityWindow[] => [w(0), w(p.labelAt, 40), ...p.screens.map((s) => ({ from: s.run.at, to: s.run.lastAt + 16 })), w(p.price.at), w(p.price.inAt), w(p.price.outAt), ...p.same.map((a) => w(a, 40)), ...p.hot.map((a) => w(a, 40)), ...opt(p.feelAt), ...(p.think ? [{ from: p.think.at, to: p.think.lastAt }, { from: p.think.showAt, to: p.think.wordsAt + 60 }] : []), ...band(p)];

// ── EventLine ────────────────────────────────────────────────────────────────────────────────────────────
export type LineSlot = { name: string; gist: string; at: number; gistAt: number; mono: boolean; is: 'plain' | 'ok' | 'fail'; isAt: number; /** it travels along the line first */ travel: boolean; /** many small cards, each with a few letters */ many?: { parts: string[]; every: number }; pulses: number[] };
export type EventLineProps = Band & { claude: string; app: string; slots: LineSlot[]; again?: { at: number; slots: number[]; text: string }; silentAt?: number; /** the empty boxes get their numbers, one after the other */ tourAt?: number; missing?: { slot: number; at: number; text: string; /** the boxes from here on go away again, and the last words with them: the stream broke off earlier */ from: number } };
export const LINE = { claude: { x: 214, y: 306, s: 0.86 }, radio: { x: 1606, y: 322, w: 436, h: 262 }, y: 322, from: 372, to: 1366, go: 40, slot: { x: 96, w: 560, h: 132, dx: 584, y: 566, dy: 160, name: 38, gist: 38 }, card: { size: 40, h: 88 }, display: { size: 40, w: 352 } } as const;
export const slotAt = (i: number) => ({ x: LINE.slot.x + (i % 3) * LINE.slot.dx, y: LINE.slot.y + Math.floor(i / 3) * LINE.slot.dy });
/** when the last card of this slot has reached the radio */
export const landsAt = (s: LineSlot) => (s.travel ? s.at + LINE.go + (s.many ? (s.many.parts.length - 1) * s.many.every : 0) : s.at);
/** the words the radio has said so far */
export const heardAt = (p: EventLineProps, f: number): string => {
  const cut = p.missing && p.missing.from < p.missing.slot && f >= p.missing.at ? 1 : 0;
  return p.slots.flatMap((s) => (s.many ? s.many.parts.filter((_, i) => f >= s.at + i * s.many!.every + LINE.go && i < s.many!.parts.length - cut) : [])).join('');
};
export const eventProblems = (p: EventLineProps, expect?: { order?: string[] }): string[] => {
  const out: string[] = [], S = LINE.slot;
  for (const s of p.slots) { (s.mono ? fitsMono : fits)(out, s.name, S.name, S.w - (s.is === 'plain' ? 50 : 120), 'in its box'); fits(out, s.gist, S.gist, S.w - (s.is === 'plain' ? 50 : 120), 'in its box'); if (s.many?.parts.some((x) => interWidth(x, LINE.card.size, 700) > 220)) out.push(`${s.name}: a card carries only a few letters`); }
  p.slots.forEach((s, i) => { if (i && s.at < p.slots[i - 1].at) out.push(`"${s.name}" comes before "${p.slots[i - 1].name}"`); });
  if (wrapInter(p.slots.flatMap((s) => s.many?.parts ?? []).join(''), LINE.display.size, LINE.display.w, 600).length > 2) out.push('the words do not fit on the radio');
  if (expect?.order && expect.order.join() !== p.slots.map((s) => s.name).join()) out.push(`expect order: ${expect.order.join(', ')}`);
  if (p.missing && !p.slots[p.missing.slot]) out.push('missing: this box does not exist'); if (p.missing && p.missing.from > p.missing.slot) out.push('missing: from comes before slot');
  return [...out, ...bandProblems('EventLine', p.tags, p.chips)];
};
export const eventWindows = (p: EventLineProps): ActivityWindow[] => [w(0), ...p.slots.flatMap((s) => [{ from: s.at, to: landsAt(s) + 16 }, w(s.gistAt), w(s.isAt), ...s.pulses.map((a) => w(a, 44))]), ...(p.again ? [w(p.again.at, 70)] : []), ...opt(p.silentAt, p.missing?.at), ...(p.tourAt !== undefined ? [w(p.tourAt, 6 * 9 + 20)] : []), ...band(p)];
