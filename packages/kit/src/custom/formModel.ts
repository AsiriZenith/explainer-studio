// Lesson 3.3: structured output. A belt with a hundred invoices, letters and a form, thirty nights with a polite request, a schema that nothing wrong passes, an empty box, a neat form with a wrong birthday, a total that is checked.
// No React. What a picture may show (can a program read this answer? does this value follow the form? is the sum right?) is computed here.
import { interWidth, monoWidth, wrapInter } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import { fits, frameWindows, mono, order, type TextAtK } from './keyModel';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
type NameAt = { name: string; at: number };

// ── the answer and the form ──────────────────────────────────────────────────────────────────────────────
export type FieldKind = 'text' | 'number' | 'date';
export type Value = string | number | null;
export type AnswerField = { name: string; value: Value };
/** what the program gets: some words in front (or none), then the JSON */
export const rawAnswer = (lead: string | undefined, xs: AnswerField[]) => `${lead ? `${lead}\n` : ''}${JSON.stringify(Object.fromEntries(xs.map((x) => [x.name, x.value])))}`;
/** can a program read this text as JSON? Really tried, not typed in */
export const readable = (raw: string): boolean => { try { JSON.parse(raw); return true; } catch { return false; } };
export const showValue = (v: Value) => (v === null ? 'none' : String(v));
/** does a value follow its box? A date is a text here, as in the code of the lesson */
export const follows = (kind: FieldKind, v: Value | undefined, mayBeEmpty = false): boolean => (v === undefined ? false : v === null ? mayBeEmpty : kind === 'number' ? typeof v === 'number' : typeof v === 'string' && v.length > 0);

// ── InvoiceBelt ──────────────────────────────────────────────────────────────────────────────────────────
export type InvoiceBeltProps = Band & {
  /** what Claude was told: a sentence on a note, or the form */ told: { at: number; text?: string; form?: string };
  /** the last card of the row arrives at `until`; one card every `every` frames before it */ flow: { until: number; every: number }; total: number; counterAt: number; readAt?: number;
  last: { at: number; lead?: string; fields: Array<AnswerField & { at: number }>; /** into the slot (not used when a person gets it) */ goAt: number; leadAt?: number }; morning?: { at: number; lookAt: number };
  /** the app's own rule: this answer goes to a person */ person?: { at: number; name: string; /** beside the counter, when the answer lies in the tray */ count: string };
};
export const BELT = { y: 800, v: 6.5, wall: 1250, recess: 78, claude: { x: 508, y: 252, s: 0.9 }, note: { x: 84, y: 160, w: 290, h: 260, size: 46, line: 60 }, window: { x: 724, y: 150, w: 270, h: 206 }, look: { x: 1118, y: 250, s: 0.7 }, card: { w: 270, h: 300 }, big: { w: 572, h: 300, size: 44, row: 92 }, lead: { w: 584, h: 100, size: 44 }, machine: { y: 150, w: 574, h: 720 }, grid: { x: 1384, y: 400, d: 34, gap: 7 }, tray: { x: 660, w: 572, y: 622, h: 92, size: 54, s: 0.86, person: { y: 248, s: 0.74 } }, come: 96, up: 40 } as const;
/** the frames at which the cards before the last one are saved, first one first */
export const beltArrivals = (p: Pick<InvoiceBeltProps, 'flow'>): number[] => Array.from({ length: Math.max(0, Math.floor(p.flow.until / p.flow.every) + 1) }, (_, i) => p.flow.until - i * p.flow.every).reverse();
export const beltJams = (p: Pick<InvoiceBeltProps, 'last'>) => !readable(rawAnswer(p.last.lead, p.last.fields));
/** cards on the shelf of the program at frame f; the last invoice counts only when it can be read and nobody has to look at it */
export const savedAt = (p: Pick<InvoiceBeltProps, 'flow' | 'total' | 'last' | 'person'>, f: number): number => p.total - 1 - beltArrivals(p).filter((a) => a > f).length + (!beltJams(p) && !p.person && f >= p.last.goAt + BELT.up ? 1 : 0);
export const beltProblems = (p: InvoiceBeltProps, expect?: { saved?: number; jams?: boolean; person?: number }): string[] => {
  const out: string[] = [], B = BELT, jams = beltJams(p); if (p.last.fields.length !== 3) out.push('three fields on the last card, please');
  if (!p.told.text === !p.told.form) out.push('told: a text or a form, one of them'); if (p.told.text && (wrapInter(p.told.text, B.note.size, B.note.w - 56, 700).length > 3)) out.push(`"${p.told.text}" needs more than 3 lines on the note: shorten it`); if (p.told.form) fits(out, p.told.form, 40, B.note.w - 60, 'on the small form');
  for (const x of p.last.fields) if (interWidth(x.name, 36, 600) + interWidth(showValue(x.value), B.big.size, 700) > B.big.w - 182) out.push(`"${x.name} ${showValue(x.value)}" does not fit on the last card: shorten it`); if (p.last.lead) fits(out, p.last.lead, B.lead.size, B.lead.w - 50, 'over the last card'); if (p.person) fits(out, p.person.count, 44, 250, 'beside the counter'); if (p.person) fits(out, p.person.name, B.tray.size, B.tray.w - 50, 'on the tray');
  if (jams && p.person) out.push('an answer that nobody can read does not go to the tray: the program has stopped'); if (p.last.lead && p.last.leadAt === undefined) out.push('last.lead_at: when are the words in front uncovered?'); if (p.last.at + B.come > p.last.fields[0].at + 30) out.push(`the last card is still on its way at its first field (it needs ${B.come} frames)`);
  const s = savedAt(p, Infinity); if (expect?.saved !== undefined && expect.saved !== s) out.push(`expect saved: ${expect.saved}, it is ${s}`); if (expect?.jams !== undefined && expect.jams !== jams) out.push(`expect jams: ${expect.jams}, it is ${jams}`); if (expect?.person !== undefined && expect.person !== (p.person ? 1 : 0)) out.push(`expect person: ${expect.person}, it is ${p.person ? 1 : 0}`);
  const fs = p.last.fields.map((x): [string, number] => [`"${x.name}"`, x.at]); order(out, 'InvoiceBelt', [['the last card', p.last.at], ...(p.person ? [...fs.slice(0, 2), ['its way to the tray', p.person.at] as [string, number], ...fs.slice(2)] : fs), ['its way into the program', p.person ? undefined : p.last.goAt], ['the morning', p.morning?.at], ['the look', p.morning?.lookAt], ['the words in front', p.last.leadAt]]); if (p.flow.until > (p.person?.at ?? p.last.goAt)) out.push('the row before must arrive before the last card goes'); return [...out, ...bandProblems('InvoiceBelt', p.tags, p.chips)];
};
export const beltWindows = (p: InvoiceBeltProps): ActivityWindow[] => [...frameWindows(p), { from: 0, to: p.flow.until }, { from: p.last.at, to: p.last.at + BELT.come }, ...(beltJams(p) ? [] : [{ from: 0, to: p.last.goAt + BELT.up }])];

// ── LetterOrForm ─────────────────────────────────────────────────────────────────────────────────────────
export type LetterOrFormProps = Band & {
  need: NameAt[]; person: { at: number }; ask: { text: string; at: number }; fact: string; letters: { at: number; found: Array<{ row: number; at: number }>; personAt: number; botAt: number };
  form: { title: string; at: number; boxes: Array<{ name: string; value: string; at: number }>; readAt: number }; ends: { letterAt: number; formAt: number; pulseAt: number };
};
export const LETTER = { person: { x: 268, y: 300, s: 1 }, bot: { x: 268, y: 672, s: 0.9 }, sheet: { w: 404, h: 640, y: 500, x: [700, 1150, 1600], rows: 9, size: 46 }, pile: { x: 692, y: 330, s: 0.52 }, form: { x: 1010, y: 160, w: 814, h: 700 }, need: { w: 500, h: 320, x: [870, 1500], y: 520 }, ask: { x: 660, y: 226, w: 400, h: 150, size: 46 } } as const;
export const letterProblems = (p: LetterOrFormProps): string[] => {
  const out: string[] = []; if (p.need.length !== 2 || p.form.boxes.length !== 2 || p.letters.found.length !== 3) out.push('two things to ask, three letters, two boxes, please'); for (const n of p.need) fits(out, n.name, 76, LETTER.need.w - 60, 'on its card'); if (new Set(p.letters.found.map((x) => x.row)).size !== p.letters.found.length) out.push('the fact must stand in another row of every letter');
  fits(out, p.fact, LETTER.sheet.size, LETTER.sheet.w - 70, 'in the letter'); if (wrapInter(p.ask.text, LETTER.ask.size, LETTER.ask.w - 50, 700).length > 2) out.push(`"${p.ask.text}" needs more than two lines`); if (!p.form.boxes.some((b) => p.fact.includes(b.value))) out.push(`the letters say "${p.fact}", but no box holds it`);
  order(out, 'LetterOrForm', [['the person', p.person.at], ...p.need.map((x): [string, number] => [`"${x.name}"`, x.at]), ['the question', p.ask.at], ['the letters', p.letters.at], ...p.letters.found.map((x, i): [string, number] => [`letter ${i + 1}`, x.at]), ['the reader', p.letters.personAt], ['the program', p.letters.botAt], ['the form', p.form.at], ...p.form.boxes.map((x): [string, number] => [`box "${x.name}"`, x.at]), ['the reading', p.form.readAt], ['the letter again', p.ends.letterAt], ['the form again', p.ends.formAt], ['the end', p.ends.pulseAt]]); return [...out, ...bandProblems('LetterOrForm', p.tags, p.chips)];
};

// ── PoliteRuns ─────────────────────────────────────────────────────────────────────────────────────────
export type PoliteRunsProps = Band & { lines: string[]; at: number; stamp: TextAtK; please: TextAtK; runs: { count: number; bad: number; title: string; at: number; fillAt: number; badAt: number }; most: TextAtK; every: TextAtK };
export const RUNS = { cols: 6, cell: { w: 138, h: 118, gap: 16 }, x: 908, y: 232, note: { x: 112, y: 190, w: 660, h: 330, size: 86, line: 104 }, big: 116 } as const;
/** nights that went well: all but one */
export const goodRuns = (p: Pick<PoliteRunsProps, 'runs'>) => p.runs.count - 1;
export const runsProblems = (p: PoliteRunsProps, expect?: { good?: number }): string[] => {
  const out: string[] = [], n = p.runs; if (n.count > 30 || n.count < 12) out.push('12 to 30 nights'); if (n.bad < 1 || n.bad > n.count) out.push(`night ${n.bad} does not exist`); for (const l of p.lines) fits(out, l, RUNS.note.size, RUNS.note.w - 90, 'on the note'); if (p.lines.length > 2) out.push('at most two lines on the note'); fits(out, n.title, 44, 900, 'over the nights'); for (const t of [p.most, p.every]) fits(out, t.text, 60, 700, 'under the note');
  if (expect?.good !== undefined && expect.good !== goodRuns(p)) out.push(`expect good: ${expect.good}, it is ${goodRuns(p)}`); order(out, 'PoliteRuns', [['the note', p.at], ['the stamp', p.stamp.at], ['"please"', p.please.at], ['the nights', n.at], ['the ticks', n.fillAt], [`"${p.most.text}"`, p.most.at], ['the bad night', n.badAt], [`"${p.every.text}"`, p.every.at]]); return [...out, ...bandProblems('PoliteRuns', p.tags, p.chips)];
};

// ── SchemaForm ───────────────────────────────────────────────────────────────────────────────────────────
export type SchemaTry = { what: 'greeting' | 'missing' | 'type'; text: string; at: number; /** for `type`: the value that somebody tries to write into this field */ field?: string; value?: string | number };
export type SchemaFormProps = Band & { title: string; at: number; then: NameAt; namesAt: number; fields: Array<{ name: string; kind: FieldKind; kindText: string; at: number; value: Value }>; sendAt: number; api: { name: string; at: number }; fillAt: number; tries: SchemaTry[] };
export const SCHEMA = { claude: { x: 384, y: 262, s: 1 }, form: { x: 770, y: 176, w: 1054, h: 680, head: 118, size: 50 }, try: { x: 384, y: [818, 720, 622], w: 600, h: 82, size: 42 }, fly: 22, fall: 20 } as const;
/** would the API let this through? The build refuses a picture in which something wrong would fit, or something right would not */
export const passes = (p: Pick<SchemaFormProps, 'fields'>, t: SchemaTry): boolean => t.what === 'type' ? follows(p.fields.find((x) => x.name === t.field)?.kind ?? 'text', t.value) : t.what === 'missing' ? follows('text', undefined) : readable(`${t.text}${JSON.stringify(Object.fromEntries(p.fields.map((x) => [x.name, x.value])))}`);
export const schemaProblems = (p: SchemaFormProps): string[] => {
  const out: string[] = [], S = SCHEMA; if (p.fields.length !== 3) out.push('three fields, please'); for (const x of p.fields) { mono(out, x.name, S.form.size, 270, 'in its row'); fits(out, x.kindText, 42, 250, 'on its kind'); fits(out, showValue(x.value), 52, 330, 'in its box'); if (!follows(x.kind, x.value)) out.push(`${x.name}: ${JSON.stringify(x.value)} is not a ${x.kind}`); }
  for (const t of p.tries) { fits(out, t.text, S.try.size, S.try.w - 96, 'on its card'); if (t.what === 'type' && !p.fields.some((x) => x.name === t.field)) out.push(`"${t.text}": there is no field "${t.field}"`); else if (passes(p, t)) out.push(`"${t.text}" would follow the form: it cannot bounce off`); } if (p.tries.length > 3) out.push('at most three tries'); fits(out, p.api.name, 44, 300, 'on the sign');
  order(out, 'SchemaForm', [['the form', p.at], [`"${p.then.name}"`, p.then.at], ['the fields', p.namesAt], ...p.fields.map((x): [string, number] => [`"${x.kindText}"`, x.at]), ['its way to Claude', p.sendAt], ['the API', p.api.at], ['the values', p.fillAt], ...p.tries.map((x): [string, number] => [`"${x.text}"`, x.at])]); return [...out, ...bandProblems('SchemaForm', p.tags, p.chips)];
};

// ── EmptyBox ─────────────────────────────────────────────────────────────────────────────────────────────
export type EmptyBoxProps = Band & {
  code: { text: string; at: number; part: string; partAt: number; until: number }; fields: Array<{ name: string; value: Value }>; form: { at: number; boxAt: number; starAt: number; must: string }; paper: { at: number; emptyAt: number };
  writer: { at: number; askAt: number; writeAt: number; text: string; claudeAt: number }; made: { text: string; at: number; fineAt: number; fine: string; failAt: number }; fix: { at: number; may: string; keepAt: number; emptyAt: number }; ends: { goodAt: number; badAt: number };
};
export const EMPTY = { code: { y: 470, size: 92 }, paper: { x: 96, y: 160, w: 556, h: 690 }, form: { x: 1168, y: 160, w: 656, h: 690 }, writer: { x: 910, y: 330, s: 1.02 }, size: 48, value: 58 } as const;
/** the field that the invoice does not have */
export const missingField = (p: Pick<EmptyBoxProps, 'fields'>) => p.fields.filter((x) => x.value === null);
export const emptyProblems = (p: EmptyBoxProps): string[] => {
  const out: string[] = [], E = EMPTY; if (p.fields.length !== 3 || missingField(p).length !== 1 || p.fields[2].value !== null) out.push('three fields, and only the last one is missing on the invoice'); if (!p.code.text.includes(p.code.part)) out.push(`"${p.code.part}" is not in "${p.code.text}"`); mono(out, p.code.text, E.code.size, 1500, 'in the middle');
  for (const x of p.fields) { fits(out, x.name, E.size, 270, 'in the form'); if (x.value !== null) fits(out, showValue(x.value), E.value, 480, 'in its box'); } for (const t of [p.writer.text, p.made.text]) fits(out, t, E.value, 420, 'in the last box'); for (const t of [p.form.must, p.fix.may]) fits(out, t, 40, 280, 'beside the last field'); fits(out, p.made.fine, 44, 400, 'under the writer');
  order(out, 'EmptyBox', [['the code', p.code.at], [`"${p.code.part}"`, p.code.partAt], ['its end', p.code.until], ['the form', p.form.at], ['the box', p.form.boxAt], ['the star', p.form.starAt], ['the invoice', p.paper.at], ['the empty place', p.paper.emptyAt], ['the writer', p.writer.at], ['the question', p.writer.askAt], ['the writing', p.writer.writeAt], ['Claude', p.writer.claudeAt], [`"${p.made.text}"`, p.made.at], [`"${p.made.fine}"`, p.made.fineAt], ['the ✗', p.made.failAt], ['the new rule', p.fix.at], ['the box again', p.fix.keepAt], ['"none"', p.fix.emptyAt], ['the honest box', p.ends.goodAt], ['the invented one', p.ends.badAt]]); return [...out, ...bandProblems('EmptyBox', p.tags, p.chips)];
};

// ── ShapeTruth ───────────────────────────────────────────────────────────────────────────────────────────
export type ShapeTruthProps = Band & { at: number; shape: NameAt & { okAt: number }; truth: NameAt & { askAt: number }; box: string; written: TextAtK; real: TextAtK; wrongAt: number };
export const TRUTH = { w: 836, h: 690, y: 170, head: 72, box: 64 } as const;
export const truthProblems = (p: ShapeTruthProps): string[] => {
  const out: string[] = []; for (const t of [p.shape.name, p.truth.name]) fits(out, t, TRUTH.head, 500, 'over its side'); for (const t of [p.written.text, p.real.text]) fits(out, t, 76, 400, 'in its box'); fits(out, p.box, 48, 400, 'over the box'); if (p.written.text === p.real.text) out.push('the written value is the real one: then nothing is wrong');
  order(out, 'ShapeTruth', [['the two sides', p.at], [`"${p.shape.name}"`, p.shape.at], ['the lock', p.shape.okAt], [`"${p.truth.name}"`, p.truth.at], ['the "?"', p.truth.askAt], ['the writing', p.written.at], ['the real one', p.real.at], ['the ✗', p.wrongAt]]); return [...out, ...bandProblems('ShapeTruth', p.tags, p.chips)];
};

// ── TotalCheck ───────────────────────────────────────────────────────────────────────────────────────────
export type TotalCheckProps = Band & {
  at: number; items: Array<{ name: string; price: number }>; tax: number; words: { before: string; tax: string; after: string }; beforeAt: number; afterAt: number; pick: { value: number; at: number }; shape: TextAtK; wrong: TextAtK;
  check: { name: string; at: number; sumAt: number; totalAt: number }; year: { value: number; from: number; to: number; at: number; /** the date as it stands on the invoice */ date: string }; code: { at: number }; findAt: number;
};
export const TOTAL = { paper: { x: 96, y: 160, w: 580, h: 700, size: 52 }, box: { x: 760, y: 160, w: 1064, h: 262 }, check: { x: 760, y: 462, w: 1064, h: 398, size: 60 } } as const;
export const invoiceSum = (p: Pick<TotalCheckProps, 'items' | 'tax'>) => { const before = p.items.reduce((n, x) => n + x.price, 0); return { before, after: before + p.tax }; };
export const totalProblems = (p: TotalCheckProps, expect?: { total?: number; right?: boolean }): string[] => {
  const out: string[] = [], s = invoiceSum(p); if (p.items.length !== 2) out.push('two items, please'); for (const t of [...p.items.map((x) => x.name), p.words.before, p.words.tax, p.words.after]) fits(out, t, TOTAL.paper.size, 350, 'on the invoice'); if (monoWidth(sumText(p), TOTAL.check.size) > 720) out.push(`"${sumText(p)}" does not fit in the check`); for (const t of [p.shape.text, p.wrong.text]) fits(out, t, 46, 300, 'beside the total'); fits(out, p.check.name, 42, 240, 'under the machine');
  if (p.pick.value !== s.before && p.pick.value !== s.after) out.push(`${p.pick.value} is not on the invoice (${s.before} or ${s.after})`); if (p.pick.value === s.after) out.push('the picked price is the right one: then the check finds nothing'); fits(out, p.year.date, 40, 240, 'on the invoice'); if (!p.year.date.includes(String(p.year.value))) out.push(`the invoice says "${p.year.date}", the check reads the year ${p.year.value}`); if (p.year.value < p.year.from || p.year.value > p.year.to) out.push(`${p.year.value} is not between ${p.year.from} and ${p.year.to}: the picture shows a ✓`);
  if (expect?.total !== undefined && expect.total !== s.after) out.push(`expect total: ${expect.total}, it is ${s.after}`); if (expect?.right !== undefined && expect.right !== (p.pick.value === s.after)) out.push(`expect right: ${expect.right}, it is ${p.pick.value === s.after}`);
  order(out, 'TotalCheck', [['the invoice', p.at], ['the price before tax', p.beforeAt], ['the price after tax', p.afterAt], ['the pick', p.pick.at], [`"${p.shape.text}"`, p.shape.at], [`"${p.wrong.text}"`, p.wrong.at], ['the check', p.check.at], ['the sum', p.check.sumAt], ['the comparison', p.check.totalAt], ['the year', p.year.at], ['the code', p.code.at], ['the right total', p.findAt]]); return [...out, ...bandProblems('TotalCheck', p.tags, p.chips)];
};
export const sumText = (p: Pick<TotalCheckProps, 'items' | 'tax'>) => `${[...p.items.map((x) => x.price), p.tax].join(' + ')} = ${invoiceSum(p).after}`;
