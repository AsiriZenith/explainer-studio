// WindowBar and WindowLanes (night lesson 1.2): the context window as a long bar. No React.
//   WindowBar: the bar fills part by part, then it is drawn at its real size and the parts become small.
//   WindowLanes: two bars, two ways to run out of space: the request is too long, or the answer reaches the edge.
import { interWidth, monoWidth } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import type { ActivityWindow } from './timeline';

export type BarIcon = 'gear' | 'chat' | 'picture' | 'tool' | 'pen' | 'thought';
export type BarPart = { name: string; icon: BarIcon; by: 'you' | 'model'; /** share of the bar, 0..1, only a drawing */ share: number; at: number };
export type WindowBarProps = {
  title: { text: string; at: number }; parts: BarPart[]; groups: { you: { text: string; at: number }; model: { text: string; at: number } };
  size?: { at: number; tokens: number; words: { count: number; at: number }; books: { count: number; text: string; at: number }; used: { text: string; at: number; share: number } };
  pulses: number[]; label?: string; tags: MemoryTag[]; chips: NameChip[];
};
export const BAR = { x: 96, w: 1728, y: 360, h: 250, name: 38, title: 48, group: 44, number: 104 } as const;
export const ZOOM_F = 40, COUNT_F = 34;
export const barSlices = (p: WindowBarProps) => { let x: number = 0; return p.parts.map((q) => { const s = { part: q, x, w: q.share * BAR.w }; x += s.w; return s; }); };
export const barProblems = (p: WindowBarProps, expect?: { words_per_token?: number }): string[] => {
  const out: string[] = [], sum = p.parts.reduce((s, x) => s + x.share, 0);
  if (sum > 0.94) out.push(`the parts fill ${Math.round(sum * 100)}% of the bar: leave some free space (at most 94%)`);
  p.parts.forEach((x, i) => {
    for (const w of x.name.split('\n')) if (interWidth(w, BAR.name, 700) > x.share * BAR.w - 24) out.push(`"${w}" does not fit in its part: a larger share or a shorter name`);
    if (i && x.at <= p.parts[i - 1].at) out.push(`"${x.name}" does not come after "${p.parts[i - 1].name}"`);
    if (i && x.by === 'you' && p.parts[i - 1].by === 'model') out.push('first everything you send, then everything the model writes');
  });
  for (const by of ['you', 'model'] as const) { const w = p.parts.filter((x) => x.by === by).reduce((s, x) => s + x.share * BAR.w, 0); if (interWidth(p.groups[by].text, BAR.group, 700) > w) out.push(`"${p.groups[by].text}" is wider than its parts: shorten it`); }
  if (p.size) {
    const s = p.size;
    if (s.at <= p.parts.at(-1)!.at) out.push('the real size comes before the last part');
    if (s.words.at < s.at + 10 || s.books.at < s.words.at) out.push('size: first the tokens, then the words, then the books');
    if (s.used.share <= 0 || s.used.share > 0.3) out.push('size: `used` is a small share (up to 0.3)');
    if (expect?.words_per_token !== undefined && Math.abs(s.words.count / s.tokens - expect.words_per_token) > 1e-9) out.push(`expect words_per_token: ${expect.words_per_token}, it is ${s.words.count / s.tokens}`);
  }
  return [...out, ...bandProblems('WindowBar', p.tags, p.chips)];
};
export const barWindows = (p: WindowBarProps): ActivityWindow[] => [
  { from: 0, to: 18 }, { from: p.title.at, to: p.title.at + 16 }, ...p.parts.map((x) => ({ from: x.at, to: x.at + 24 })), ...[p.groups.you, p.groups.model].map((g) => ({ from: g.at, to: g.at + 20 })), ...p.pulses.map((a) => ({ from: a, to: a + 44 })),
  ...(p.size ? [{ from: p.size.at, to: p.size.at + ZOOM_F + 10 }, { from: p.size.words.at, to: p.size.words.at + COUNT_F }, { from: p.size.books.at, to: p.size.books.at + 14 + 8 * p.size.books.count }, { from: p.size.used.at, to: p.size.used.at + 20 }] : []),
  ...p.tags.map((t) => ({ from: t.at, to: t.at + 34 })), ...p.chips.map((c) => ({ from: c.at, to: c.at + 14 })),
];

export type Lane = {
  title: string; at: number; /** length of the request in windows: more than 1 = it does not fit */ request: number; requestAt: number; requestName: string;
  /** the model writes: the answer grows from `at` to the edge on `edgeAt` */ answer?: { at: number; edgeAt: number; text: string };
  /** too long: from this word on it is a failure */ failAt?: number;
  card: { key: string; value: string; at: number; /** info = a value to read, not a failure: solid edge, no ✗ */ is: 'fail' | 'info' }; pulses: number[]; measure?: { at: number; text: string };
};
export type WindowLanesProps = { frame: string; lanes: [Lane, Lane]; tags: MemoryTag[]; chips: NameChip[] };
export const LANES = { x: 96, w: 1390, right: 1824, y: [160, 518], title: 44, bar: 66, h: 104, row: 194, cardH: 96, mono: 38, text: 40 } as const;
export const SLIDE_F = 34;
export const cardW = (l: Lane) => monoWidth(`${l.card.key}: ${l.card.value}`, LANES.mono) + 34 * 2 + 70;
export const answerK = (l: Lane, f: number) => (l.answer ? Math.max(0, Math.min(1, (f - l.answer.at) / Math.max(1, l.answer.edgeAt - l.answer.at))) : 0);
export const lanesProblems = (p: WindowLanesProps): string[] => {
  const out: string[] = [];
  p.lanes.forEach((l, i) => {
    const n = `lane ${i + 1}`, room = LANES.right - LANES.x, answer = l.answer ? interWidth(`${l.answer.text}`, LANES.text, 600) + 60 : 0;
    if (interWidth(l.title, LANES.title, 700) > room - 80) out.push(`${n}: the title does not fit`);
    if (l.request * LANES.w > room) out.push(`${n}: the request leaves the picture: at most ${(room / LANES.w).toFixed(2)}`);
    if (l.request > 1 && l.answer) out.push(`${n}: a request that is too long gets no answer`);
    if (l.request > 1 !== (l.failAt !== undefined)) out.push(`${n}: fail_at belongs to a request that is longer than the window`);
    if (l.request <= 1 && !l.answer) out.push(`${n}: a request that fits needs an answer`);
    if (l.answer && l.request > 0.9) out.push(`${n}: leave room for the answer (request up to 0.9)`);
    if (l.answer && l.answer.edgeAt < l.answer.at + 20) out.push(`${n}: the answer reaches the edge too early`);
    if (answer + cardW(l) + (l.answer ? 24 : 0) > room) out.push(`${n}: the card and the answer do not fit beside each other (${Math.round(answer + cardW(l))} of ${room} px)`);
    if (l.card.at < (l.failAt ?? l.answer?.edgeAt ?? 0)) out.push(`${n}: the card comes before the reason for it`);
    if (l.measure && interWidth(l.measure.text, LANES.text, 700) > room - cardW(l) - 40) out.push(`${n}: "${l.measure.text}" does not fit beside the card`);
  });
  return [...out, ...bandProblems('WindowLanes', p.tags, p.chips)];
};
export const lanesWindows = (p: WindowLanesProps): ActivityWindow[] => [
  { from: 0, to: 18 }, ...p.lanes.flatMap((l) => [{ from: l.at, to: l.at + 18 }, { from: l.requestAt, to: l.requestAt + SLIDE_F }, ...(l.failAt !== undefined ? [{ from: l.failAt, to: l.failAt + 20 }] : []), ...(l.answer ? [{ from: l.answer.at, to: l.answer.edgeAt + 16 }] : []), { from: l.card.at, to: l.card.at + 18 }, ...l.pulses.map((a) => ({ from: a, to: a + 44 })), ...(l.measure ? [{ from: l.measure.at, to: l.measure.at + 40 }] : [])]),
  ...p.tags.map((t) => ({ from: t.at, to: t.at + 34 })), ...p.chips.map((c) => ({ from: c.at, to: c.at + 14 })),
];
