// DeskStory (night lesson 1.2): the context window as a desk seen from above. Papers land, pile up, get picked, gathered into one note, or leave. No React.
// What lies on the desk on a frame, and how many papers that are, is computed here and never typed in.
import { interWidth, monoWidth, wrapInter } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import type { ActivityWindow } from './timeline';

export type PaperKind = 'page' | 'message' | 'tool' | 'note';
export type DeskPaper = { id: string; kind: PaperKind; title: string; big?: string; from: 'user' | 'app'; u: number; v: number; at: number; /** above the loose papers, a little larger */ liftAt?: number; outAt?: number; okAt?: number; failAt?: number; pulses: number[] };
type Named = { name: string; then?: { name: string; at: number } };
export type DeskStoryProps = {
  desk: Named & { at: number };
  helper?: Named & { at: number };
  shelf?: Named & { at: number; note?: { text: string; at: number }; pulses: number[] };
  papers: DeskPaper[];
  space?: { at: number; text: string; writeAt?: number };
  outside?: { title: string; note: string; at: number; then?: { note: string; at: number } };
  clutter?: { count: number; at: number; twinsAt?: number; outAt?: number };
  gathers: Array<{ papers: string[]; into: string; at: number }>;
  reach: Array<{ to: string | [number, number] | null; at: number }>;
  counter?: { at: number; until?: number };
  /** on the first pulse the last step gets its ✓ too */ steps: Array<{ text: string; at: number }>; stepsAt: number; stepPulses: number[];
  labels: Array<{ text: string; u: number; v: number; at: number; until?: number }>;
  glow: number[]; tags: MemoryTag[]; chips: NameChip[];
};
export const DESK = { x: 250, y: 322, w: 1420, h: 490, lip: 54, name: 42, pad: 14 } as const;
export const HELPER = { x: 960, head: 216, r: 48, body: 292, size: 38 } as const;
export const SHELF = { x: [250, 1140], w: 530, y: 262, plank: 46, size: 34 } as const;
export const PAPER: Record<PaperKind, { w: number; h: number; size: number }> = { page: { w: 276, h: 300, size: 38 }, message: { w: 330, h: 96, size: 38 }, tool: { w: 330, h: 96, size: 38 }, note: { w: 340, h: 220, size: 44 } };
export const SPACE = { x: 1160, y: 362, w: 470, h: 410, size: 40 } as const;
export const OUTSIDE = { x: 1690, w: 220, h: 270, shift: -130, size: 36 } as const;
export const STEP = { x: 250, y: 172, w: 352, h: 88, gap: 22, size: 44 } as const;
export const CLUTTER = { drawn: 72, w: 150, h: 194, twins: [9, 26, 41, 58, 66] } as const;
export const LAND_F = 16, RAIN_F = 62, SWEEP_F = 44, LIFT = 1.12, GATHER_F = 26, OUT_F = 26, MOVE_F = 24;

export const deskPt = (u: number, v: number) => ({ x: DESK.x + u * DESK.w, y: DESK.y + v * DESK.h });
const halton = (i: number, b: number) => { let r = 0, k = 1 / b, n = i; while (n > 0) { r += k * (n % b); n = Math.floor(n / b); k /= b; } return r; };
/** place and angle of one loose paper: a fixed low-discrepancy row, no chance */
export const clutterOf = (i: number) => ({ x: DESK.x + 104 + halton(i + 1, 2) * (DESK.w - 208), y: DESK.y + 116 + halton(i + 1, 3) * (DESK.h - 232), a: (halton(i + 1, 5) - 0.5) * 50 });
/** when loose paper i lands and leaves */
export const clutterAt = (c: NonNullable<DeskStoryProps['clutter']>, i: number) => ({ at: c.at + (i / CLUTTER.drawn) * (RAIN_F - LAND_F), out: c.outAt === undefined ? Infinity : c.outAt + ((CLUTTER.drawn - 1 - i) / CLUTTER.drawn) * (SWEEP_F - OUT_F + 8) });
export const goneAt = (p: DeskStoryProps, x: DeskPaper) => Math.min(x.outAt ?? Infinity, ...p.gathers.filter((g) => g.papers.includes(x.id)).map((g) => g.at));
/** how many papers lie on the desk (pages count, slips and notes do not) */
export const papersOn = (p: DeskStoryProps, f: number) => {
  const pages = p.papers.filter((x) => x.kind === 'page' && f >= x.at && f < goneAt(p, x)).length, c = p.clutter;
  if (!c) return pages;
  const on = Array.from({ length: CLUTTER.drawn }, (_, i) => clutterAt(c, i)).filter((t) => f >= t.at + LAND_F / 2 && f < t.out).length;
  return pages + Math.round((c.count * on) / CLUTTER.drawn);
};
export const paperRect = (x: DeskPaper) => { const s = PAPER[x.kind], q = deskPt(x.u, x.v), k = x.liftAt !== undefined ? LIFT : 1; return { x: q.x - (s.w * k) / 2, y: q.y - (s.h * k) / 2, w: s.w * k, h: s.h * k }; };
export const titleLines = (x: DeskPaper) => wrapInter(x.title, PAPER[x.kind].size, PAPER[x.kind].w - 28, 700);
/** the hand touches the upper edge of a paper, so the arm never covers its title */
export const reachPt = (p: DeskStoryProps, to: DeskStoryProps['reach'][number]['to']) => {
  if (to === null) return { x: HELPER.x + 112, y: DESK.y + 34 };
  if (typeof to !== 'string') return deskPt(...to);
  const x = p.papers.find((q) => q.id === to);
  if (!x) return deskPt(0.5, 0.3);
  const r = paperRect(x);
  return { x: r.x + r.w / 2, y: r.y - 12 };
};
export type DeskExpect = { papers?: Array<{ at: number; count: number }> };
export const deskProblems = (p: DeskStoryProps, expect?: DeskExpect): string[] => {
  const out: string[] = [], ids = p.papers.map((x) => x.id);
  if (new Set(ids).size !== ids.length) out.push('two papers have the same id');
  for (const n of [p.desk.name, p.desk.then?.name]) if (n && interWidth(n, DESK.name, 700) > DESK.w - 200) out.push(`the name "${n}" does not fit on the desk`);
  for (const n of [p.helper?.name, p.helper?.then?.name]) if (n && interWidth(n, HELPER.size, 700) > 210) out.push(`the name "${n}" does not fit on the helper: shorten it`);
  for (const n of [p.shelf?.name, p.shelf?.then?.name, p.shelf?.note?.text]) if (n && interWidth(n, SHELF.size, 700) > SHELF.w - 30) out.push(`"${n}" does not fit on the shelf: shorten it`);
  if (p.space && interWidth(p.space.text, SPACE.size, 600) > SPACE.w - 30) out.push(`"${p.space.text}" does not fit in the free space: shorten it`);
  if (p.outside) for (const [t, w] of [[p.outside.title, OUTSIDE.w - 24], [p.outside.note, 270], [p.outside.then?.note ?? '', 270]] as const) if (wrapInter(t, OUTSIDE.size, w, 700).some((l) => interWidth(l, OUTSIDE.size, 700) > w)) out.push(`"${t}" does not fit beside the desk: shorter words`);
  if (p.steps.length && (p.helper || p.shelf)) out.push('the steps stand where the helper and the shelf are: use one of them');
  if (p.counter && p.shelf) out.push('the counter stands where the shelf is: use one of them');
  for (const s of p.steps) if (interWidth(s.text, STEP.size, 700) > STEP.w - 98) out.push(`step "${s.text}" does not fit: shorten it`);
  p.steps.forEach((s, i) => { if (i && s.at <= p.steps[i - 1].at) out.push(`step "${s.text}" does not come after "${p.steps[i - 1].text}"`); });
  const slots = p.papers.map((x) => ({ x, r: paperRect(x), gone: goneAt(p, x) }));
  for (const { x, r, gone } of slots) {
    if (r.x < DESK.x + 6 || r.x + r.w > DESK.x + DESK.w - 6 || r.y < DESK.y + 6 || r.y + r.h > DESK.y + DESK.h - 6) out.push(`paper "${x.id}" hangs over the edge of the desk: move it (u, v)`);
    const l = titleLines(x), s = PAPER[x.kind];
    if (l.length > (x.kind === 'page' ? 2 : 1) || l.some((t) => interWidth(t, s.size, 700) > s.w - 28)) out.push(`paper "${x.title}": the title does not fit: shorten it`);
    if (x.big && monoWidth(x.big, 72) > s.w - 24) out.push(`paper "${x.id}": "${x.big}" is too wide`);
    if (p.space && r.x + r.w > SPACE.x - 6) out.push(`paper "${x.id}" lies in the free space`);
    if (gone <= x.at) out.push(`paper "${x.id}" leaves (f${gone}) before it is there (f${x.at})`);
  }
  slots.forEach((a, i) => slots.slice(i + 1).forEach((b) => {
    if (p.gathers.some((g) => (g.into === a.x.id && g.papers.includes(b.x.id)) || (g.into === b.x.id && g.papers.includes(a.x.id)))) return;
    if (a.x.at < b.gone && b.x.at < a.gone && a.r.x < b.r.x + b.r.w && b.r.x < a.r.x + a.r.w && a.r.y < b.r.y + b.r.h && b.r.y < a.r.y + a.r.h) out.push(`papers "${a.x.id}" and "${b.x.id}" lie on each other`);
  }));
  for (const g of p.gathers) for (const id of [...g.papers, g.into]) if (!ids.includes(id)) out.push(`gather: there is no paper "${id}"`);
  p.reach.forEach((r, i) => { if (typeof r.to === 'string' && !ids.includes(r.to)) out.push(`reach: there is no paper "${r.to}"`); if (i && r.at < p.reach[i - 1].at + MOVE_F) out.push(`the hand starts its move ${i + 1} (f${r.at}) before move ${i} has ended`); });
  if (p.reach.length && !p.helper) out.push('reach needs a helper');
  if (p.clutter?.outAt !== undefined && p.clutter.outAt < p.clutter.at + RAIN_F) out.push('the loose papers leave before they have landed');
  for (const e of expect?.papers ?? []) if (papersOn(p, e.at) !== e.count) out.push(`expect papers: ${e.count} on f${e.at}, there are ${papersOn(p, e.at)}`);
  return [...out, ...bandProblems('DeskStory', p.tags, p.chips)];
};
export const deskWindows = (p: DeskStoryProps): ActivityWindow[] => {
  const w = (at: number | undefined, len: number) => (at === undefined ? [] : [{ from: at, to: at + len }]);
  return [
    ...w(p.desk.at, 20), ...w(p.desk.then?.at, 24), ...w(p.helper?.at, 20), ...w(p.helper?.then?.at, 24), ...w(p.shelf?.at, 50), ...w(p.shelf?.then?.at, 24), ...w(p.shelf?.note?.at, 18), ...(p.shelf?.pulses ?? []).flatMap((a) => w(a, 44)),
    ...p.papers.flatMap((x) => [...w(x.at, LAND_F + 6), ...w(x.liftAt, 18), ...w(x.outAt, OUT_F), ...w(x.okAt, 16), ...w(x.failAt, 16), ...x.pulses.flatMap((a) => w(a, 44))]),
    ...w(p.space?.at, 20), ...w(p.space?.writeAt, 90), ...w(p.outside?.at, 30), ...w(p.outside?.then?.at, 20), ...w(p.clutter?.at, RAIN_F), ...w(p.clutter?.twinsAt, 40), ...w(p.clutter?.outAt, SWEEP_F), ...p.gathers.flatMap((g) => w(g.at, GATHER_F + 20)),
    ...p.reach.flatMap((r) => w(r.at, MOVE_F)), ...w(p.counter?.at, 16), ...w(p.steps.length ? p.stepsAt : undefined, 24), ...p.steps.flatMap((s) => w(s.at, 18)), ...p.stepPulses.flatMap((a) => w(a, 40)), ...p.labels.flatMap((l) => w(l.at, 16)), ...p.glow.flatMap((a) => w(a, 44)),
    ...p.tags.flatMap((t) => w(t.at, 34)), ...p.chips.flatMap((c) => w(c.at, 14)),
  ];
};
