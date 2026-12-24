// Lesson 2.7: where Claude ends and your app begins. A shop that paid too much, a bank counter (advisor, cashier, safe), who does what, one wrong answer in a thousand, the way back of a result, a receipt.
// No React. Places, amounts and what may pass a gate are computed here.
import { interWidth, wrapInter } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import type { Swap } from './hotelModel';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
export type TextAtF = { text: string; at: number };
export type SpanF = { at: number; until?: number };
const w = (from: number, len = 20): ActivityWindow => ({ from, to: from + len });
const opt = (...xs: Array<number | undefined>): ActivityWindow[] => xs.flatMap((a) => (a === undefined ? [] : [w(a)]));
const band = (p: Band): ActivityWindow[] => [...p.tags.map((t) => w(t.at, 34)), ...p.chips.map((c) => w(c.at, 14))];
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const fits = (out: string[], t: string, size: number, max: number, where: string) => { if (interWidth(t, size, 700) > max) out.push(`"${t}" does not fit ${where}: shorten it`); };
const lines = (out: string[], t: string, size: number, max: number, n: number, where: string) => { if (wrapInter(t, size, max, 700).length > n) out.push(`"${t}" needs more than ${n} lines ${where}: shorten it`); };
const order = (out: string[], who: string, xs: Array<[string, number | undefined]>) => { const s = xs.filter((x): x is [string, number] => x[1] !== undefined); s.slice(1).forEach(([n, a], i) => { if (a < s[i][1]) out.push(`${who}: ${n} (f${a}) comes before ${s[i][0]} (f${s[i][1]})`); }); };
export const dollars = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

// ── ShopRefund ───────────────────────────────────────────────────────────────────────────────────────────
export type ShopRefundProps = Band & {
  sign: string; at: number; claude: { at: number; pulses: number[] }; rule: { title: string; text: string; at: number; writeAt: number; until: number; pulses: number[] };
  test: { ask: TextAtF; answer: TextAtF; okAt: number; until: number }; /** a very long message; only grey lines, never a text to copy */ message: { at: number; from?: TextAtF; until?: number };
  paid: { name: string; amount: number; at: number; until: number }; /** a "?" over Claude that moves on to the till */ who?: { at: number; moveAt: number };
};
export const SHOP = {
  rule: { x: 96, y: 170, w: 500, h: 330, size: 60, line: 74 }, paid: { x: 96, y: 536, w: 500, h: 326, size: 142 }, stall: { x: 652, w: 590, y: 170, h: 104, sign: 48 }, counter: { y: 690, h: 172 }, claude: { x: 822, y: 498, s: 1 }, till: { x: 1096, y: 690 },
  chat: { x: 1298, w: 526, y: 220, size: 48, line: 60 }, message: { x: 1310, y: 160, w: 514, h: 702 }, ground: 862,
} as const;
export const ruleLines = (t: string) => wrapInter(t, SHOP.rule.size, SHOP.rule.w - 72, 700);
/** words of the rule that are there at frame f */
export const written = (t: string, k: number) => Math.round(t.length * clamp01(k));
export const paidNow = (p: ShopRefundProps['paid'], f: number) => p.amount * clamp01((f - p.at) / Math.max(1, p.until - p.at));
export const shopProblems = (p: ShopRefundProps, expect?: { paid?: number }): string[] => {
  const out: string[] = []; fits(out, p.sign, SHOP.stall.sign, SHOP.stall.w - 80, 'on the shop'); lines(out, p.rule.text, SHOP.rule.size, SHOP.rule.w - 72, 3, 'on the prompt'); for (const t of [p.test.ask.text, p.test.answer.text]) lines(out, t, SHOP.chat.size, SHOP.chat.w - 90, 2, 'in the chat');
  if (p.message.from) fits(out, p.message.from.text, 44, SHOP.message.w - 60, 'on the message'); fits(out, dollars(p.paid.amount), SHOP.paid.size, SHOP.paid.w - 40, 'on the counter'); if (expect?.paid !== undefined && expect.paid !== p.paid.amount) out.push(`expect paid: ${expect.paid}, it is ${p.paid.amount}`);
  order(out, 'ShopRefund', [['the shop', p.at], ['Claude', p.claude.at], ['the prompt', p.rule.at], ['its text', p.rule.writeAt], ['its end', p.rule.until], ['the question', p.test.ask.at], ['the answer', p.test.answer.at], ['its ✓', p.test.okAt], ['the end of the test', p.test.until], ['the message', p.message.at], ['its sender', p.message.from?.at], ['the money', p.paid.at], ['the full amount', p.paid.until], ['the question mark', p.who?.at], ['its way', p.who?.moveAt]]);
  return [...out, ...bandProblems('ShopRefund', p.tags, p.chips)];
};
export const shopWindows = (p: ShopRefundProps): ActivityWindow[] => [w(0), w(p.at, 26), w(p.claude.at), ...p.claude.pulses.map((a) => w(a, 40)), w(p.rule.at), { from: p.rule.writeAt, to: p.rule.until }, ...p.rule.pulses.map((a) => w(a, 40)), w(p.test.ask.at), w(p.test.answer.at), w(p.test.okAt), w(p.test.until), { from: p.message.at, to: p.message.until ?? p.paid.at }, ...opt(p.message.from?.at), { from: p.paid.at, to: p.paid.until + 30 }, ...(p.who ? [w(p.who.at), w(p.who.moveAt, 40)] : []), ...band(p)];

// ── BankCounter ──────────────────────────────────────────────────────────────────────────────────────────
export type NotePlace = 'air' | 'start' | 'gate' | 'cashier' | 'person';
export type BankNote = { head: string; text: string; amount: number; /** the empty form */ at: number; writeAt: number; /** 1 = the whole text; less = the writer stops */ share: number; moves: Array<{ at: number; to: NotePlace }> };
export type BankCheck = { icon: 'id' | 'account' | 'rules'; text: string; at: number };
export type BankCounterProps = Band & {
  at: number; customer?: { at: number; says?: { text: string; at: number; until: number }; /** a long clever message instead of words */ message?: { at: number; until?: number; pulses: number[] } };
  advisor: Swap & { pulses: number[]; worry?: SpanF }; cashier: Swap & { pulses: number[] }; noteName?: Swap; safe: { name: string; at: number };
  /** the advisor has no key */ noKey?: { text: string } & SpanF; key: { at: number; /** handed over to the advisor, and taken back */ giveAt?: number; backAt?: number; pulses: number[] };
  rule?: { title: string; text: string; at: number; weakAt?: number; okAt?: number; pulses: number[] }; note?: BankNote; checks: { items: BankCheck[]; at?: number }; none?: { text: string } & SpanF; gate?: { limit: number; at: number; hitAt?: number; pulses: number[] };
  opens: Array<{ at: number; amount: number; is: 'ok' | 'fail'; closeAt?: number }>; says?: { text: string; at: number }; person?: { text: string; at: number };
};
export const BANK = {
  ground: 862, counter: { x: 430, y: 690, w: 990, top: 34 }, customer: { x: 236, s: 0.92 }, advisor: { x: 620, y: 500, s: 0.94 }, glass: { x: 452, y: 330, w: 336, h: 360 }, cashier: { x: 1250, y: 500, s: 0.94 }, safe: { x: 1470, y: 400, w: 354, h: 462 },
  name: { y: 794, size: 46 }, noteName: 936, top: { y: 160, h: 146 }, bubble: { size: 46, line: 56, max: 290 }, note: { w: 300, h: 214, size: 42, big: 80, line: 50, head: 44 }, check: { w: 160, h: 164, gap: 14, y: 160, size: 36 }, gate: { x: 1040, w: 188, wide: 236, shift: 28, h: 84, y: 452, size: 48, small: 36 }, person: { x: 1206, w: 480, y: 160, h: 180, size: 40 }, say: { x: 986, w: 336, size: 38, line: 48 }, slide: 34,
} as const;
export const NOTE_AT: Record<NotePlace, { x: number; y: number; s: number }> = { air: { x: 976, y: 290, s: 1 }, start: { x: 872, y: 634, s: 0.54 }, gate: { x: 942, y: 634, s: 0.54 }, cashier: { x: 1086, y: 634, s: 0.54 }, person: { x: 1610, y: 256, s: 0.42 } };
export const notePlace = (n: BankNote, f: number): NotePlace => n.moves.reduce<NotePlace>((b, m) => (f >= m.at ? m.to : b), 'air');
export const noteAt = (n: BankNote, f: number, ease: (t: number) => number) => { let q: { x: number; y: number; s: number } = { ...NOTE_AT.air }; for (const m of n.moves) { const k = ease(clamp01((f - m.at) / BANK.slide)), t = NOTE_AT[m.to]; q = { x: q.x + (t.x - q.x) * k, y: q.y + (t.y - q.y) * k, s: q.s + (t.s - q.s) * k }; } return q; };
/** what the safe has paid out at frame f; closing it again (the rewind) takes the money back */
export const paidOut = (p: Pick<BankCounterProps, 'opens'>, f: number) => p.opens.filter((o) => f >= o.at && (o.closeAt === undefined || f < o.closeAt)).reduce((a, o) => a + o.amount, 0);
export const checkX = (i: number, n: number) => BANK.cashier.x + (i - (n - 1) / 2) * (BANK.check.w + BANK.check.gap) - BANK.check.w / 2;
export const bankProblems = (p: BankCounterProps, expect?: { paid?: number }): string[] => {
  const out: string[] = [], n = p.note, paid = paidOut(p, Infinity); for (const s of [p.advisor, p.cashier, p.noteName]) for (const t of [s?.name, s?.then?.name]) if (t) fits(out, t, BANK.name.size, 300, 'on the counter'); fits(out, p.safe.name, 44, BANK.safe.w - 60, 'on the safe');
  if (p.customer?.says) lines(out, p.customer.says.text, BANK.bubble.size, BANK.bubble.max, 2, 'over the customer'); if (p.customer?.says && p.customer.message) out.push('the customer speaks or has a long message, not both'); if (p.rule) lines(out, p.rule.text, 42, BANK.glass.w - 40, 2, 'on the prompt card'); if (p.rule && p.noKey) out.push('the prompt card and the missing key share one place'); if (p.says) lines(out, p.says.text, BANK.say.size, BANK.say.w - 44, 3, 'in the bubble'); if (p.person) lines(out, p.person.text, BANK.person.size, 170, 2, 'beside the person');
  if (p.checks.items.length > 3) out.push('three checks at most'); for (const c of p.checks.items) fits(out, c.text, BANK.check.size, BANK.check.w - 10, 'on its check'); if (p.checks.items.length && p.none) out.push('checks and "no check" share one place');
  if (n) { fits(out, n.head, BANK.note.head, BANK.note.w - 60, 'on the note'); lines(out, n.text, BANK.note.size, BANK.note.w - 50, 2, 'on the note'); order(out, 'the note', [['the form', n.at], ['its text', n.writeAt], ...n.moves.map((m): [string, number] => [`the way to the ${m.to}`, m.at])]);
    n.moves.forEach((m, i) => { if (i && m.at < n.moves[i - 1].at + BANK.slide) out.push(`the note leaves for the ${m.to} before it has arrived`); if (m.to === 'cashier' && p.gate && m.at >= p.gate.at && n.amount > p.gate.limit) out.push(`${dollars(n.amount)} is more than ${dollars(p.gate.limit)}: this note must stop at the gate`); if (m.to === 'gate' && !(p.gate && m.at >= p.gate.at)) out.push('there is no gate yet'); if (m.to === 'person' && !(p.person && m.at >= p.person.at)) out.push('there is no person yet'); });
    if (n.share < 1 && n.moves.length) out.push('a note that is not finished stays with its writer'); }
  for (const o of p.opens) { if (!n || notePlace(n, o.at) !== 'cashier') out.push(`the safe opens at f${o.at} without a note at the cashier`); else if (n.amount !== o.amount) out.push(`the note says ${dollars(n.amount)}, the safe pays ${dollars(o.amount)}`); const late = p.checks.items.filter((c) => c.at > o.at); if (late.length) out.push(`the safe opens before "${late[0].text}" is checked`); if (o.is === 'ok' && !p.checks.items.length) out.push('nobody checked anything: this payment is not ok'); if (o.at < p.safe.at) out.push('the safe opens before it is there'); }
  if (p.gate?.hitAt !== undefined && !(n && notePlace(n, p.gate.hitAt) === 'gate')) out.push('nothing stands at the gate'); order(out, 'the key', [['the key', p.key.at], ['giving it away', p.key.giveAt], ['taking it back', p.key.backAt]]); if (expect?.paid !== undefined && expect.paid !== paid) out.push(`expect paid: ${expect.paid}, it is ${paid}`);
  return [...out, ...bandProblems('BankCounter', p.tags, p.chips)];
};
export const bankWindows = (p: BankCounterProps): ActivityWindow[] => [w(0), w(p.at, 26), ...(p.customer ? [w(p.customer.at, 34), ...(p.customer.says ? [w(p.customer.says.at), w(p.customer.says.until)] : []), ...(p.customer.message ? [{ from: p.customer.message.at, to: p.customer.message.until ?? p.customer.message.at + 60 }, ...p.customer.message.pulses.map((a) => w(a, 40))] : [])] : []), ...[p.advisor, p.cashier].flatMap((s) => [w(s.at), ...opt(s.then?.at), ...s.pulses.map((a) => w(a, 40))]), ...(p.advisor.worry ? [w(p.advisor.worry.at, 40)] : []), ...opt(p.noteName?.at, p.noteName?.then?.at, p.safe.at, p.noKey?.at, p.noKey?.until, p.key.at), ...opt(p.key.giveAt, p.key.backAt).map((x) => w(x.from, 40)), ...p.key.pulses.map((a) => w(a, 40)), ...(p.rule ? [w(p.rule.at), ...opt(p.rule.weakAt, p.rule.okAt), ...p.rule.pulses.map((a) => w(a, 40))] : []), ...(p.note ? [w(p.note.at), w(p.note.writeAt, 34), ...p.note.moves.map((m) => w(m.at, BANK.slide + 6))] : []), ...p.checks.items.map((c) => w(c.at, 24)), ...opt(p.checks.at, p.none?.at, p.none?.until, p.says?.at, p.person?.at), ...(p.gate ? [w(p.gate.at, 26), ...opt(p.gate.hitAt), ...p.gate.pulses.map((a) => w(a, 40))] : []), ...p.opens.flatMap((o) => [w(o.at, 70), ...(o.closeAt === undefined ? [] : [w(o.closeAt, 40)])]), ...band(p)];

// ── WhoDoes ──────────────────────────────────────────────────────────────────────────────────────────────
export type DutyIcon = 'mean' | 'kind' | 'tool' | 'login' | 'data' | 'limit' | 'result';
export type DutySide = { name: string; gist: TextAtF; at: number; pulses: number[]; items: Array<{ text: string; icon: DutyIcon; at: number }> };
export type WhoDoesProps = Band & { claude: DutySide; app: DutySide };
export const WHO = { x: [96, 990], w: 834, head: { y: 150, h: 236, figure: 128, name: 66, gist: 46 }, card: { y: 420, h: 110, step: 128, size: 43, textX: 124 }, from: { x: 960, y: 300 }, fly: 26 } as const;
export const whoProblems = (p: WhoDoesProps): string[] => {
  const out: string[] = []; for (const s of [p.claude, p.app]) { fits(out, s.name, WHO.head.name, 540, 'beside its figure'); fits(out, s.gist.text, WHO.head.gist, 540, 'under its name'); if (s.items.length > 4) out.push(`${s.name}: four cards at most`); for (const x of s.items) fits(out, x.text, WHO.card.size, WHO.w - WHO.card.textX - 18, 'on its card'); s.items.forEach((x, i) => { if (x.at < s.at) out.push(`"${x.text}" comes before ${s.name}`); if (i && x.at < s.items[i - 1].at + 12) out.push(`"${x.text}" comes too fast after "${s.items[i - 1].text}"`); }); }
  if (WHO.card.y + 3 * WHO.card.step + WHO.card.h > 870 && p.tags.length + p.chips.length) out.push('no tag here: the cards need the place'); return [...out, ...bandProblems('WhoDoes', p.tags, p.chips)];
};
export const whoWindows = (p: WhoDoesProps): ActivityWindow[] => [w(0), ...[p.claude, p.app].flatMap((s) => [w(s.at), w(s.gist.at), ...s.pulses.map((a) => w(a, 40)), ...s.items.map((x) => w(x.at, WHO.fly + 4))]), ...band(p)];

// ── OneInThousand ────────────────────────────────────────────────────────────────────────────────────────
export type RiskIcon = 'money' | 'leak' | 'undo';
export type OneInThousandProps = Band & { say: string; at: number; over: number; wrongAt: number; mild: { text: string; at: number; who: string; whoAt: number }; hard: { at: number; items: Array<{ icon: RiskIcon; text: string; at: number }>; who: string; whoAt: number } };
export const THOUSAND = { cols: 40, rows: 25, x: 106, y: 196, d: 20.4, r: 7, wrong: 487, say: { y: 776, size: 48 }, lane: { x: 984, w: 840, y: [160, 516], h: 326 }, figure: { x: 1688, dy: 96, s: 0.6, name: 38 }, tile: { x: 996, w: 164, gap: 14, h: 244, size: 36 }, mild: 50 } as const;
export const dotAt = (i: number) => ({ x: THOUSAND.x + (i % THOUSAND.cols) * THOUSAND.d, y: THOUSAND.y + Math.floor(i / THOUSAND.cols) * THOUSAND.d });
export const riskProblems = (p: OneInThousandProps): string[] => {
  const out: string[] = []; if (THOUSAND.cols * THOUSAND.rows !== 1000) out.push('the grid must have 1,000 dots'); fits(out, p.say, THOUSAND.say.size, 830, 'under the dots'); lines(out, p.mild.text, THOUSAND.mild, 330, 2, 'in its lane'); for (const t of [p.mild.who, p.hard.who]) fits(out, t, THOUSAND.figure.name, 262, 'under its figure'); if (p.hard.items.length !== 3) out.push('three costly things, please'); for (const x of p.hard.items) lines(out, x.text, THOUSAND.tile.size, THOUSAND.tile.w - 12, 2, 'on its tile');
  order(out, 'OneInThousand', [['the dots', p.at], ['the last dot', p.at + p.over], ['the wrong one', p.wrongAt], ['the mild lane', p.mild.at], ['its owner', p.mild.whoAt], ['the hard lane', p.hard.at], ...p.hard.items.map((x): [string, number] => [`"${x.text}"`, x.at]), ['its owner', p.hard.whoAt]]); return [...out, ...bandProblems('OneInThousand', p.tags, p.chips)];
};
export const riskWindows = (p: OneInThousandProps): ActivityWindow[] => [w(0), { from: p.at, to: p.at + p.over }, w(p.wrongAt, 30), w(p.mild.at, 40), w(p.mild.whoAt), w(p.hard.at, 40), ...p.hard.items.map((x) => w(x.at)), w(p.hard.whoAt), ...band(p)];

// ── ResultLoop ───────────────────────────────────────────────────────────────────────────────────────────
export type ResultLoopProps = Band & {
  claude: string; app: string; at: number; call: TextAtF; /** the way back lights up */ backAt: number; says: Array<{ text: string; at: number; until?: number; doubtAt?: number; okAt?: number }>; /** nothing came back */ none?: { text: string } & SpanF;
  results: Array<{ text: string; is: 'ok' | 'fail' | 'wait'; at: number }>; pulses: Array<{ at: number; what: 'claude' | 'app' | 'back' }>;
};
export const LOOP = { claude: { x: 330, y: 486, s: 1.12 }, app: { x: 1590, y: 486, s: 1.12 }, name: 826, lane: { x: 536, w: 848, h: 128, call: 372, back: 584, size: 48 }, bubble: { x: 96, y: 160, size: 52, line: 62, h: 122, max: 1200 }, card: { w: 610, h: 104, size: 46 }, fly: 40, sink: 18 } as const;
export const loopResultProblems = (p: ResultLoopProps): string[] => {
  const out: string[] = []; fits(out, p.call.text, LOOP.lane.size, LOOP.card.w - 60, 'on its card'); for (const s of p.says) fits(out, s.text, LOOP.bubble.size, LOOP.bubble.max, 'in the bubble'); for (const r of p.results) fits(out, r.text, LOOP.card.size, LOOP.card.w - 120, 'on its card'); if (p.none) fits(out, p.none.text, LOOP.lane.size, LOOP.lane.w - 60, 'in the lane');
  p.says.forEach((s, i) => { const b = p.says[i - 1]; if (b && s.at < (b.until ?? Infinity)) out.push(`"${s.text}" comes before "${b.text}" has gone`); if (s.okAt !== undefined && !p.results.some((r) => r.at + LOOP.fly <= s.okAt!)) out.push(`"${s.text}" is not true yet: no result has come back`); }); p.results.forEach((r, i) => { if (i && r.at < p.results[i - 1].at + LOOP.fly) out.push(`"${r.text}" leaves before the card before it has arrived`); if (p.none && r.at < (p.none.until ?? Infinity)) out.push(`"${r.text}" comes while the lane says "${p.none.text}"`); });
  return [...out, ...bandProblems('ResultLoop', p.tags, p.chips)];
};
export const loopResultWindows = (p: ResultLoopProps): ActivityWindow[] => [w(0), w(p.at), w(p.call.at, 44), w(p.backAt, 30), ...p.says.flatMap((s) => [w(s.at), ...opt(s.until, s.doubtAt, s.okAt)]), ...opt(p.none?.at, p.none?.until), ...p.results.map((r) => w(r.at, LOOP.fly + 6)), ...p.pulses.map((x) => w(x.at, 40)), ...band(p)];

// ── ReceiptProof ─────────────────────────────────────────────────────────────────────────────────────────
export type ReceiptProofProps = Band & {
  claude: { name: string; says: string; at: number; pulses: number[] }; receipt: { title: string; at: number; pulses: number[]; rows: Array<{ label: string; value: string; at: number }>; status: { label: string; value: string; at: number } }; data: { name: string; at: number; pulses: number[] }; /** the way from Claude's sentence to the receipt is closed */ notFrom?: SpanF;
};
export const RECEIPT = { claude: { x: 268, y: 430, s: 1.1 }, phone: { x: 540, y: 150, w: 760, h: 716 }, bubble: { x: 576, y: 210, w: 688, size: 44, line: 54, pad: 26 }, slip: { x: 576, w: 688, y: 384, head: 86, row: 74, size: 46 }, data: { x: 1580, y: 330, w: 300, h: 340 }, name: 786, size: 48, fly: 28 } as const;
export const sayLines = (t: string) => wrapInter(t, RECEIPT.bubble.size, RECEIPT.bubble.w - 2 * RECEIPT.bubble.pad, 700);
export const receiptProblems = (p: ReceiptProofProps): string[] => {
  const out: string[] = []; if (sayLines(p.claude.says).length > 2) out.push(`"${p.claude.says}" needs more than two lines`); for (const r of [...p.receipt.rows, p.receipt.status]) if (interWidth(r.label, RECEIPT.slip.size, 700) + interWidth(r.value, RECEIPT.slip.size, 700) > RECEIPT.slip.w - 150) out.push(`"${r.label} ${r.value}" does not fit on the receipt`); if (p.receipt.rows.length > 3) out.push('three rows and the status fit'); fits(out, p.data.name, RECEIPT.size, 480, 'under the database'); fits(out, p.claude.name, RECEIPT.size, 400, 'under Claude');
  for (const r of [...p.receipt.rows, p.receipt.status]) if (r.at < Math.max(p.receipt.at, p.data.at)) out.push(`"${r.label}" comes before the receipt and the database are there`); return [...out, ...bandProblems('ReceiptProof', p.tags, p.chips)];
};
export const receiptWindows = (p: ReceiptProofProps): ActivityWindow[] => [w(0), w(p.claude.at), w(p.receipt.at), w(p.data.at), ...[...p.claude.pulses, ...p.receipt.pulses, ...p.data.pulses].map((a) => w(a, 40)), ...[...p.receipt.rows, p.receipt.status].map((r) => w(r.at, RECEIPT.fly + 8)), ...opt(p.notFrom?.at, p.notFrom?.until), ...band(p)];
