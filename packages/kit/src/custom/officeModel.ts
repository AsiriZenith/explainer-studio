// TelegraphOffice (night lesson 1.1): a telegraph office where every word costs money; then the same office with a pile of paper going in and a pile coming out.
// Tokens, cents and dollars are computed here from the parts and the prices and never typed in. No React.
import { interWidth, monoWidth } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import type { ActivityWindow } from './timeline';

export type Lane = 'in' | 'out';
export type OfficePart = { id: string; name: string; tokens: number; lane: Lane; at: number; /** its name and its tokens stand beside the pile */ label: boolean };
export type OfficeCut = { part: string; /** share that stays, 0..1 */ keep: number; at: number; /** the pile is whole again */ until?: number; label?: string; centsAt?: number; dayAt?: number };
export type OfficeMeter = { name: string; sub: string; at: number; /** `coins` = the price as coins under the meter */ coins?: { count: number; at: number } };
export type TelegraphOfficeProps = {
  office: { sign: string; claude: boolean; then?: { name: string; at: number } };
  form?: { title: string; words: string[]; at: number; each: number; payAt: number; payEvery: number; strike?: { words: number[]; at: number } };
  display?: { label: string; at: number; then?: { name: string; at: number } };
  wire: boolean; sends: number[];
  meters: Partial<Record<Lane, OfficeMeter>>;
  /** cents per 1,000 tokens */
  prices: Record<Lane, number>; sheet: number; parts: OfficePart[]; feeds: Array<{ lane: Lane; at: number }>;
  sums: Partial<Record<Lane, number>>; total?: { at: number; label: string }; day?: { requests: number; at: number; totalAt: number };
  cuts: OfficeCut[]; focus: Array<{ part: string; at: number; until?: number }>; good?: { part: string; at: number }; label?: string;
  tags: MemoryTag[]; chips: NameChip[];
};
export const OFFICE = { ground: 800, x: 790, w: 340, top: 400, sign: 38, signBig: 58, label: 42 } as const;
export const LANE: Record<Lane, { x: number; label: number }> = { in: { x: 96, label: 424 }, out: { x: 1230, label: 1558 } };
export const PILE = { w: 300, pitch: 14, h: 11, room: 30, landF: 14, labelW: 266, size: 38 } as const;
export const METER = { w: 594, y: 158, h: 150, name: 46, sub: 40, textX: 176, saved: 56 } as const;
export const SHOW = { x: 748, y: 158, w: 424, h: 150, label: 36, value: 76 } as const;
export const FORM = { x: 110, y: 214, w: 560, h: 586, title: 46, size: 60, row: 104, top: 170, padX: 40 } as const;
export const COUNT_F = 26, CUT_F = 30, FEED_F = 46, SEND_F = 74, SUM_Y = 846;

export const fmtInt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
/** 0.5, 1.25, 3 */
export const fmtCents = (n: number) => `${Number(n.toFixed(2))}¢`;
const step = (f: number, at: number, dur: number) => { const x = Math.max(0, Math.min(1, (f - at) / dur)); return x * x * (3 - 2 * x); };
/** 0 = whole, 1 = cut */
export const cutK = (c: OfficeCut, f: number) => (f < c.at ? 0 : c.until !== undefined && f >= c.until ? 1 - step(f, c.until, 20) : step(f, c.at, CUT_F));
export const tokensAt = (p: TelegraphOfficeProps, part: OfficePart, f: number) => p.cuts.filter((c) => c.part === part.id).reduce((t, c) => t * (1 - (1 - c.keep) * cutK(c, f)), part.tokens);
export const laneTokens = (p: TelegraphOfficeProps, lane: Lane, f: number) => p.parts.filter((x) => x.lane === lane && x.at <= f).reduce((s, x) => s + tokensAt(p, x, f), 0);
export const centsOf = (p: TelegraphOfficeProps, lane: Lane, tokens: number) => (tokens * p.prices[lane]) / 1000;
/** what one request costs at the end of the scene, nothing cut */
export const wholeCents = (p: TelegraphOfficeProps) => p.parts.reduce((s, x) => s + centsOf(p, x.lane, x.tokens), 0);
export const centsAt = (p: TelegraphOfficeProps, f: number) => p.parts.reduce((s, x) => s + centsOf(p, x.lane, tokensAt(p, x, f)), 0);
export const savedCents = (p: TelegraphOfficeProps, c: OfficeCut) => { const x = p.parts.find((y) => y.id === c.part); return x ? centsOf(p, x.lane, x.tokens * (1 - c.keep)) : 0; };
export const dollarsPerDay = (p: TelegraphOfficeProps, cents: number) => (cents * (p.day?.requests ?? 0)) / 100;
export const formCents = (p: TelegraphOfficeProps, f: number) => {
  const m = p.form;
  if (!m) return 0;
  const paid = m.words.filter((_, i) => f >= m.payAt + i * m.payEvery).length, gone = m.strike ? m.strike.words.filter((_, i) => f >= m.strike!.at + i * 16).length : 0;
  return Math.max(0, paid - gone) * m.each;
};
/** sheets from the ground up: `from` = index of the first sheet of a part in its pile */
export const pileOf = (p: TelegraphOfficeProps, lane: Lane) => { let from = 0; return p.parts.filter((x) => x.lane === lane).map((x) => { const n = x.tokens / p.sheet, r = { part: x, from, n }; from += n; return r; }); };
/** the labels stand beside their sheets, at least one line apart, never lower than the ground */
export const labelYs = (p: TelegraphOfficeProps, lane: Lane) => {
  const rows = pileOf(p, lane).filter((r) => r.part.label);
  let limit = OFFICE.ground - 27;
  return rows.map((r) => { const mid = OFFICE.ground - (r.from + r.n / 2) * PILE.pitch, tall = r.n * PILE.pitch >= 110, y = Math.min(tall ? mid - 58 : mid, limit - (tall ? 26 : 0)); limit = y - (tall ? 76 : 52); return { id: r.part.id, y, tall }; });
};
export type OfficeExpect = { in_cents?: number; out_cents?: number; total_cents?: number; per_day?: number; saved_per_day?: Record<string, number> };
export const officeProblems = (p: TelegraphOfficeProps, expect?: OfficeExpect): string[] => {
  const out: string[] = [];
  for (const n of [p.office.sign, p.office.then?.name]) if (n && interWidth(n, p.office.claude ? OFFICE.signBig : OFFICE.sign, 700) > OFFICE.w - 16) out.push(`the sign "${n}" is wider than the office: shorten it`);
  for (const l of [p.display?.label, p.display?.then?.name, p.total?.label]) if (l && interWidth(l, SHOW.label, 600) > SHOW.w - 30) out.push(`"${l}" does not fit in the display: shorten it`);
  if (p.form) {
    if (p.parts.some((x) => x.lane === 'in') || p.meters.in) out.push('the form and the pile of the input stand in the same place: use one of them');
    if (p.form.words.length % 2) out.push('the form has two words in a row: give an even number');
    for (let i = 0; i < p.form.words.length; i += 2) if (monoWidth(`${p.form.words[i]} ${p.form.words[i + 1]}`, FORM.size) > FORM.w - 2 * FORM.padX) out.push(`"${p.form.words[i]} ${p.form.words[i + 1]}" is wider than the form: shorter words`);
    for (const i of p.form.strike?.words ?? []) if (!p.form.words[i - 1]) out.push(`strike: there is no word ${i}`);
    if (p.form.strike && p.form.strike.at < p.form.payAt + p.form.words.length * p.form.payEvery) out.push(`a word is struck out (f${p.form.strike.at}) before all are paid (f${p.form.payAt + p.form.words.length * p.form.payEvery}): lower pay_every`);
  }
  if (p.wire && (p.meters.out || p.parts.some((x) => x.lane === 'out'))) out.push('the wire and the pile of the output stand in the same place: use one of them');
  for (const lane of ['in', 'out'] as const) {
    const n = pileOf(p, lane).reduce((s, r) => s + r.n, 0), m = p.meters[lane];
    if (n > PILE.room) out.push(`the ${lane} pile has ${n} sheets, ${PILE.room} fit: more tokens per sheet`);
    for (const x of p.parts.filter((y) => y.lane === lane && y.label)) if (interWidth(x.name, PILE.size, 600) + (x.tokens / p.sheet * PILE.pitch >= 110 ? 0 : 14 + monoWidth(fmtInt(x.tokens), PILE.size)) > PILE.labelW) out.push(`"${x.name} ${fmtInt(x.tokens)}" does not fit beside the pile: shorten the name`);
    if (m) for (const [t, s, w] of [[m.name, METER.name, 700], [m.sub, METER.sub, 500]] as const) if (interWidth(t, s, w) > METER.w - METER.textX - 20) out.push(`meter: "${t}" does not fit: shorten it`);
  }
  const ids = p.parts.map((x) => x.id);
  if (new Set(ids).size !== ids.length) out.push('two parts have the same id');
  for (const x of [...p.cuts, ...p.focus, ...(p.good ? [p.good] : [])]) if (!ids.includes(x.part)) out.push(`there is no part "${x.part}"`);
  for (const c of p.cuts) {
    const part = p.parts.find((x) => x.id === c.part), lane = part?.lane, last = lane && p.parts.filter((x) => x.lane === lane).at(-1);
    if (part && last !== part) out.push(`cut "${c.part}": only the last part of a pile (the one on top) can be cut`);
    if (part && c.at < part.at) out.push(`cut "${c.part}" (f${c.at}) comes before the part (f${part.at})`);
    if (c.label && interWidth(c.label, METER.name, 700) > METER.w - 60) out.push(`cut: "${c.label}" does not fit: shorten it`);
    if (c.dayAt !== undefined && !p.day) out.push('cut: a saving per day needs `day`');
  }
  if (p.day && !p.total) out.push('`day` needs `total`: first the price of one request');
  const near = (a: number, b: number) => Math.abs(a - b) < 1e-6, sum = (lane: Lane) => p.parts.filter((x) => x.lane === lane).reduce((s, x) => s + centsOf(p, lane, x.tokens), 0);
  const is = (what: string, want: number | undefined, got: number) => { if (want !== undefined && !near(want, got)) out.push(`expect ${what}: ${want}, it is ${Number(got.toFixed(4))}`); };
  is('in_cents', expect?.in_cents, sum('in')); is('out_cents', expect?.out_cents, sum('out')); is('total_cents', expect?.total_cents, wholeCents(p)); is('per_day', expect?.per_day, dollarsPerDay(p, wholeCents(p)));
  for (const [id, want] of Object.entries(expect?.saved_per_day ?? {})) { const c = p.cuts.find((x) => x.part === id); if (!c) out.push(`expect saved_per_day: "${id}" is not cut`); else is(`saved_per_day ${id}`, want, dollarsPerDay(p, savedCents(p, c))); }
  return [...out, ...bandProblems('TelegraphOffice', p.tags, p.chips)];
};
export const officeWindows = (p: TelegraphOfficeProps): ActivityWindow[] => {
  const w = (at: number | undefined, len: number) => (at === undefined ? [] : [{ from: at, to: at + len }]);
  return [
    { from: 0, to: 18 }, ...w(p.office.then?.at, 20), ...w(p.display?.at, 16), ...w(p.display?.then?.at, 20), ...p.sends.flatMap((a) => w(a, SEND_F + (p.form ? FEED_F : 0))),
    ...(p.form ? [...w(p.form.at, 18), { from: p.form.payAt, to: p.form.payAt + p.form.words.length * p.form.payEvery + 12 }, ...w(p.form.strike?.at, 16 * (p.form.strike?.words.length ?? 0) + 10)] : []),
    ...Object.values(p.meters).flatMap((m) => [...w(m!.at, 18), ...w(m!.coins?.at, 12 + 6 * (m!.coins?.count ?? 0))]),
    ...p.parts.flatMap((x) => w(x.at, PILE.landF + x.tokens / p.sheet)), ...p.feeds.flatMap((x) => w(x.at, FEED_F + 24)), ...w(p.sums.in, 24), ...w(p.sums.out, 24), ...w(p.total?.at, 20), ...w(p.day?.at, 18), ...w(p.day?.totalAt, COUNT_F),
    ...p.cuts.flatMap((c) => [...w(c.at, CUT_F + 10), ...w(c.until, 20), ...w(c.centsAt, 16), ...w(c.dayAt, 16)]), ...p.focus.flatMap((x) => [...w(x.at, 16), ...w(x.until, 16)]), ...w(p.good?.at, 16),
    ...p.tags.flatMap((t) => w(t.at, 34)), ...p.chips.flatMap((c) => w(c.at, 14)),
  ];
};
