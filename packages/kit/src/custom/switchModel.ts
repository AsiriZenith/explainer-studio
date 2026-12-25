// Lesson 4.2: a good tool. Four switches without labels in a vacation house, the same switches as tools in front of Claude, a label that gets written, names with a front part, three tools that become one, a long and a short answer, a test with ten questions, and the hotel where the wrong thing was canceled.
// No React. What a picture may show (which switch caused the cold shower? is the room still booked? how many of the ten are right?) is computed here.
import { interWidth } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import { fits, frameWindows, mono, order, type TextAtK } from './keyModel';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
type NameAt = { name: string; at: number };

// ── SwitchHouse ──────────────────────────────────────────────────────────────────────────────────────────
export type PressResult = 'hum' | 'nothing' | 'light';
export type SwitchHouseProps = Band & {
  person: NameAt; switchesAt: number; /** empty label frames under the switches, until the first press */ emptyAt?: number; presses: Array<{ n: number; at: number; is: PressResult; /** the result shows on this word */ showAt: number }>;
  dayAt?: number; /** the cold shower, and the line back to the switch that caused it */ shower?: { at: number; coldAt: number; traceAt: number; from: number };
  askAt?: number; workedAt?: number; labelsAt?: number; pulses: number[];
};
export const HALL = {
  hall: { x: 96, y: 164, w: 1190, h: 476 }, bath: { x: 1310, y: 164, w: 514, h: 476 }, cellar: { x: 96, y: 664, w: 1728, h: 206 }, window: { x: 128, y: 200, w: 208, h: 146 }, person: { x: 440, s: 0.76 },
  sw: { xs: [660, 816, 972, 1128], y: 436, s: 0.9 }, lamp: { x: 894, y: 252 }, slot: 574, pump: { x: 660, y: 782 }, heater: { x: 1520, y: 772 }, shower: { x: 1590, y: 256, s: 0.74, person: 0.6 }, press: 16,
} as const;
export const houseSwitchProblems = (p: SwitchHouseProps, expect?: { cold_from?: number }): string[] => {
  const out: string[] = []; p.presses.forEach((q, i) => { if (q.showAt < q.at) out.push(`switch ${q.n} shows its result before it is pressed`); if (i && q.at - p.presses[i - 1].at < HALL.press + 8) out.push(`switch ${q.n} is pressed ${q.at - p.presses[i - 1].at} frames after the one before (${HALL.press + 8})`); });
  if (new Set(p.presses.map((q) => q.n)).size !== p.presses.length) out.push('a switch is pressed twice');
  const S = p.shower; if (S) { const q = p.presses.find((x) => x.n === S.from); if (!q) out.push(`switch ${S.from} was never pressed: it can't have caused the cold shower`); else if (q.is !== 'nothing') out.push(`switch ${S.from} did something you could see (${q.is})`); order(out, 'SwitchHouse', [['the last press', p.presses[p.presses.length - 1]?.at], ['the morning', p.dayAt], ['the shower', S.at], ['the cold water', S.coldAt], ['the line back', S.traceAt]]); }
  if (expect?.cold_from !== undefined && expect.cold_from !== S?.from) out.push(`expect cold_from: ${expect.cold_from}, it is ${S?.from}`);
  fits(out, p.person.name, 40, 220, 'under the person'); return [...out, ...bandProblems('SwitchHouse', p.tags, p.chips)];
};
export const houseSwitchWindows = (p: SwitchHouseProps): ActivityWindow[] => [...frameWindows(p), ...p.presses.filter((q) => q.is === 'hum').map((q) => ({ from: q.showAt, to: q.showAt + 90 })), ...(p.shower ? [{ from: p.shower.at, to: p.shower.traceAt + 60 }] : [])];

// ── ToolWall ─────────────────────────────────────────────────────────────────────────────────────────────
export type WallIcon = 'table' | 'room';
export type ToolWallProps = Band & {
  claude: NameAt; wall: NameAt; code: { name: string; at: number; hiddenAt?: number };
  /** one switch with its large label: only this reaches Claude */ card?: { at: number; rows: Array<{ label: string; text: string; code: boolean; at: number }>; allAt: number };
  /** four switches with the labels that are really there */ list?: Array<{ name: string; text?: string; at: number }>;
  ask?: { icon: WallIcon; at: number; between: [number, number] }; you?: NameAt;
  /** the people behind the wall know what is what */ builders?: { at: number; knows: Array<{ n: number; icon: WallIcon; at: number }>; missingAt: number };
};
export const WALL = { floor: 846, name: 892, claude: { x: 252, s: 0.9 }, close: { x: 170, s: 0.64 }, you: { x: 372, s: 0.62 }, wall: { x: 480, y: 164, w: 776, h: 682, edge: 46 }, sw: { xs: [600, 778, 956, 1134], y: 272, s: 0.72, /** before the label comes: larger, in the middle of the wall */ wait: { y: 505, s: 1.12 } }, card: { x: 512, y: 392, w: 712, h: 432, row: 136, label: 34, size: 44 }, row: { y: 250, gap: 170, swX: 556, x: 636, w: 588, h: 146, name: 46, text: 40 }, code: { x: 1346, y: 164, w: 478, h: 682 }, heads: [1452, 1708] } as const;
export const toolWallProblems = (p: ToolWallProps): string[] => {
  const out: string[] = [], W = WALL; if (p.card && p.list) out.push('one large label or the list of four: one of them');
  for (const r of p.card?.rows ?? []) { mono(out, r.label, W.card.label, W.card.w - 80, 'on the label'); (r.code ? mono : fits)(out, r.text, W.card.size, W.card.w - 80, 'on the label'); }
  for (const r of p.list ?? []) { mono(out, r.name, W.row.name, W.row.w - 60, 'on the label'); if (r.text) fits(out, r.text, W.row.text, W.row.w - 60, 'on the label'); }
  if (p.list && p.list.length !== 4) out.push('the wall has four switches'); if (p.ask && !p.list) out.push('without labels there is nothing to choose from');
  for (const k of p.builders?.knows ?? []) if (!p.list?.[k.n - 1]) out.push(`there is no switch ${k.n}`);
  order(out, 'ToolWall', [...(p.card?.rows ?? []).map((r): [string, number] => [`"${r.label}"`, r.at]), ['that is all', p.card?.allAt]]); order(out, 'ToolWall', [...(p.list ?? []).map((r): [string, number] => [`"${r.name}"`, r.at]), ['the question', p.ask?.at], ['you', p.you?.at], ['the builders', p.builders?.at], ...(p.builders?.knows ?? []).map((k): [string, number] => [`what ${k.n} does`, k.at]), ['what is missing', p.builders?.missingAt]]);
  return [...out, ...bandProblems('ToolWall', p.tags, p.chips)];
};
export const toolWallWindows = (p: ToolWallProps): ActivityWindow[] => [...frameWindows(p), ...(p.ask ? [{ from: p.ask.at, to: p.ask.at + 100 }] : [])];

// ── LabelMaker ───────────────────────────────────────────────────────────────────────────────────────────
export type LabelIcon = 'does' | 'when' | 'whennot' | 'value' | 'limit';
export type LabelMakerProps = Band & { switchAt: number; small: TextAtK; growAt: number; lines: { n: number; text: string; at: number }; rows: Array<{ icon: LabelIcon; text: string; at: number }>; doneAt?: number };
export const LABEL = { sw: { x: 330, y: 420, s: 2.1 }, plate: { x: 640, y: 164, w: 1184, h: 690 }, small: { y: 330, w: 620, h: 180, size: 52 }, row: { size: 54, icon: 742, text: 830 }, write: 26 } as const;
export const labelProblems = (p: LabelMakerProps): string[] => {
  const out: string[] = []; for (const r of p.rows) fits(out, r.text, LABEL.row.size, LABEL.plate.x + LABEL.plate.w - LABEL.row.text - 40, 'on the label'); fits(out, p.small.text, LABEL.small.size, LABEL.small.w - 50, 'on the small label'); fits(out, p.lines.text, 60, 900, 'on the label');
  order(out, 'LabelMaker', [['the switch', p.switchAt], ['the small label', p.small.at], ['the large label', p.growAt], ['the lines', p.lines.at], ...p.rows.map((r): [string, number] => [`"${r.text}"`, r.at]), ['done', p.doneAt]]);
  return [...out, ...bandProblems('LabelMaker', p.tags, p.chips)];
};
export const labelWindows = (p: LabelMakerProps): ActivityWindow[] => [...frameWindows(p), ...p.rows.map((r) => ({ from: r.at, to: r.at + LABEL.write + 10 }))];

// ── FrontNames ───────────────────────────────────────────────────────────────────────────────────────────
export type FrontNamesProps = Band & { houses: Array<{ sign: string; icon: WallIcon; at: number; prefix: string; name: string; prefixAt: number; sayAt: number }>; namesAt: number; mixAt?: number; sureAt: number };
export const FRONT = { floor: 700, house: { w: 640, h: 470 }, xs: [486, 1434], plate: { y: 744, w: 800, h: 116, size: 54 }, fly: 28 } as const;
export const fullName = (h: { prefix: string; name: string }) => `${h.prefix}${h.name}`;
export const frontProblems = (p: FrontNamesProps): string[] => {
  const out: string[] = []; for (const h of p.houses) { mono(out, fullName(h), FRONT.plate.size, FRONT.plate.w - 40, 'on the plate'); fits(out, h.sign, 56, 420, 'over the door'); if (!/^[a-zA-Z0-9_-]{1,64}$/.test(fullName(h))) out.push(`"${fullName(h)}" is no tool name: letters, digits, _ and - only`); if (h.sign.toLowerCase() !== h.prefix.replace(/_$/, '')) out.push(`the front part "${h.prefix}" is not the sign "${h.sign}"`); order(out, 'FrontNames', [['the house', h.at], ['the front part', h.prefixAt], ['its name', h.sayAt], ['nobody mixes them up', p.sureAt]]); }
  return [...out, ...bandProblems('FrontNames', p.tags, p.chips)];
};
export const frontWindows = (p: FrontNamesProps): ActivityWindow[] => frameWindows(p);

// ── OneTrip ──────────────────────────────────────────────────────────────────────────────────────────────
export type TripIcon = 'guest' | 'stay' | 'invoice';
export type OneTripProps = Band & { claude: NameAt; steps: Array<{ name: string; icon: TripIcon; at: number }>; stepsAt: number; meltAt: number; one: { name: string; at: number; goAt: number }; count: { one: string; many: string }; pulses: number[] };
export const TRIP = { floor: 846, claude: { x: 252, s: 0.96 }, sw: { x: 1230, ys: [262, 494, 726], s: 0.84 }, name: { x: 1310, size: 50 }, one: { x: 1290, y: 500, s: 1.7, size: 52 }, start: { x: 420, y: 560 }, card: { w: 176, h: 128, x: 560, ys: [262, 494, 726] }, turn: 44, counter: { x: 934, y: 236, size: 60 } } as const;
/** how many rounds the counter shows on frame f: one per finished trip, then only one */
export const roundsAt = (p: Pick<OneTripProps, 'steps' | 'one'>, f: number): number => (f >= p.one.goAt + TRIP.turn ? 1 : f >= p.one.goAt ? 0 : p.steps.filter((s) => f >= s.at + TRIP.turn).length);
export const tripProblems2 = (p: OneTripProps, expect?: { rounds?: [number, number] }): string[] => {
  const out: string[] = []; for (const s of p.steps) mono(out, s.name, TRIP.name.size, 1824 - TRIP.name.x, 'beside the switch'); mono(out, p.one.name, TRIP.one.size, 640, 'under the switch');
  p.steps.forEach((s, i) => { const next = p.steps[i + 1]?.at ?? p.meltAt; if (next - s.at < TRIP.turn - 14) out.push(`"${s.name}" has ${next - s.at} frames, a trip needs ${TRIP.turn - 14}`); });
  order(out, 'OneTrip', [['the switches', p.stepsAt], ...p.steps.map((s): [string, number] => [`"${s.name}"`, s.at]), ['they melt', p.meltAt], ['the one tool', p.one.at], ['its trip', p.one.goAt]]);
  const got: [number, number] = [roundsAt(p, p.one.goAt - 1), roundsAt(p, p.one.goAt + TRIP.turn)]; if (expect?.rounds && expect.rounds.join() !== got.join()) out.push(`expect rounds: ${expect.rounds.join(' → ')}, it is ${got.join(' → ')}`); return [...out, ...bandProblems('OneTrip', p.tags, p.chips)];
};
export const tripWindows2 = (p: OneTripProps): ActivityWindow[] => [...frameWindows(p), ...[...p.steps.map((s) => s.at), p.one.goAt].map((a) => ({ from: a, to: a + TRIP.turn + 12 }))];

// ── AnswerDesk ───────────────────────────────────────────────────────────────────────────────────────────
export type AnswerDeskProps = Band & { claude: { at: number }; ask: { text: string; at: number }; long: { at: number; fields: number; label: string; countAt: number; codesAt: number }; short: { at: number; lines: string[]; ats: Array<{ at: number }>; label: string }; /** the fields of the long row that answer the question */ needed: number[]; /** what these fields say in the long row */ neededCodes?: string[]; /** before the question: a tool is pressed, a card comes back */ gives?: { at: number }; shortAt: number; nextAt: number; landAt: number; pay: { text: string; at: number } };
export const DESKS = { floor: 846, claude: { x: 960, s: 0.86 }, desk: { x: 96, y: 676, w: 1728, h: 44 }, long: { x: 96, y: 164, w: 620, cols: 4, cell: { w: 144, h: 38, gap: 8 } }, short: { x: 1204, y: 236, w: 620, h: 332, size: 56, line: 76 }, ask: { y: 260, w: 440, size: 40 }, coin: { y: 836, r: 19 }, landed: 48 } as const;
/** what each answer costs: one coin for every four fields, at least one */
export const coinsOf = (fields: number) => Math.max(1, Math.round(fields / 4));
export const answerProblems = (p: AnswerDeskProps, expect?: { fields?: [number, number] }): string[] => {
  const out: string[] = [], D = DESKS; for (const l of p.short.lines) fits(out, l, D.short.size, D.short.w - 60, 'on the short answer'); if (p.short.ats.length !== p.short.lines.length) out.push('every line of the short answer needs its word'); fits(out, p.pay.text, 46, 420, 'under the desk'); fits(out, p.ask.text, D.ask.size, D.ask.w - 40, 'over Claude'); if (p.neededCodes && p.neededCodes.length !== p.needed.length) out.push('every needed field needs its code'); for (const t of p.neededCodes ?? []) mono(out, t, 26, D.long.cell.w - 8, 'in a field'); if (p.gives && p.gives.at + 40 > p.ask.at) out.push('the first card is still on its way when the question comes');
  if (p.needed.some((n) => n < 1 || n > p.long.fields)) out.push('a needed field is not in the row'); if (p.needed.length !== p.short.lines.length) out.push(`the short answer has ${p.short.lines.length} facts, ${p.needed.length} fields are marked in the long one`);
  order(out, 'AnswerDesk', [['the question', p.ask.at], ['the long row', p.long.at], ['its count', p.long.countAt], ['its codes', p.long.codesAt], ['the short answer', p.short.at], ...p.short.ats.map((a, i): [string, number] => [`"${p.short.lines[i]}"`, a.at]), ['it is short', p.shortAt], ['the next step', p.nextAt], ['the desk', p.landAt], ['the bill', p.pay.at]]);
  const got: [number, number] = [p.long.fields, p.short.lines.length]; if (expect?.fields && expect.fields.join() !== got.join()) out.push(`expect fields: ${expect.fields.join(', ')}, it is ${got.join(', ')}`); return [...out, ...bandProblems('AnswerDesk', p.tags, p.chips)];
};
export const answerWindows = (p: AnswerDeskProps): ActivityWindow[] => [...frameWindows(p), { from: p.long.at, to: p.long.at + 80 }, { from: p.landAt, to: p.landAt + 70 }];

// ── TenQuestions ─────────────────────────────────────────────────────────────────────────────────────────
export type TenQuestionsProps = Band & {
  title: string; /** what each guest wants, in order */ wants: WallIcon[]; /** these go to the wrong switch while the label is unclear */ wrong: number[];
  claude: NameAt; tools: Array<{ icon: WallIcon; before: string; after: string }>; questionsAt: number; pickAt: number; markAt: number; fixAt: number; againAt: number; model?: { text: string; at: number };
};
export const TEN = { floor: 846, box: { x: 96, y: 252, w: 122, h: 104, gapX: 20, gapY: 14, cols: 2 }, claude: { x: 640, s: 0.86 }, sw: { x: 980, ys: [342, 640], s: 1.05 }, plate: { x: 1070, w: 754, h: 128, size: 50 }, title: { x: 226, y: 200, size: 44 }, score: { x: 640, y: 268, size: 74 }, model: { x: 640, y: 420, size: 40 }, every: 3 } as const;
export const boxAt = (i: number) => { const B = TEN.box, col = i % B.cols, row = Math.floor(i / B.cols); return { x: B.x + col * (B.w + B.gapX) + B.w / 2, y: B.y + row * (B.h + B.gapY) + B.h / 2 }; };
/** right answers on frame f: before the marks nothing is known, after the new label the wrong ones are asked again */
export const rightAt = (p: Pick<TenQuestionsProps, 'wants' | 'wrong' | 'markAt' | 'againAt'>, f: number): number => {
  const seen = Math.max(0, Math.min(p.wants.length, Math.floor((f - p.markAt) / TEN.every) + 1)); const ok = p.wants.slice(0, seen).filter((_, i) => !p.wrong.includes(i + 1)).length;
  return ok + p.wrong.filter((_, j) => f >= p.againAt + 26 + 12 * j).length;
};
export const tenProblems = (p: TenQuestionsProps, expect?: { right?: [number, number] }): string[] => {
  const out: string[] = []; for (const t of p.tools) for (const n of [t.before, t.after]) mono(out, n, TEN.plate.size, TEN.plate.w - 50, 'on the label'); if (p.wrong.some((n) => !p.wants[n - 1])) out.push('a wrong pick is not in the list');
  const mixed = new Set(p.wrong.map((n) => p.wants[n - 1])); for (const m of mixed) { const t = p.tools.find((x) => x.icon === m); if (t && t.before === t.after) out.push(`the wrong picks are about the ${m}, and its label stays "${t.after}"`); }
  order(out, 'TenQuestions', [['the questions', p.questionsAt], ['the picks', p.pickAt], ['the marks', p.markAt], ['the new label', p.fixAt], ['asked again', p.againAt]]);
  const got: [number, number] = [rightAt(p, p.fixAt), rightAt(p, 1e6)]; if (expect?.right && expect.right.join() !== got.join()) out.push(`expect right: ${expect.right.join(' → ')}, it is ${got.join(' → ')}`); return [...out, ...bandProblems('TenQuestions', p.tags, p.chips)];
};
export const tenWindows = (p: TenQuestionsProps): ActivityWindow[] => [...frameWindows(p), { from: p.questionsAt, to: p.questionsAt + 60 }, { from: p.pickAt, to: p.pickAt + 80 }, { from: p.againAt, to: p.againAt + 60 }];

// ── HotelMixup ───────────────────────────────────────────────────────────────────────────────────────────
export type HotelMixupProps = Band & {
  hotel: { sign: string; room: string; restaurant: string; at: number }; claude: NameAt; guest: NameAt & { /** another guest looks different */ look?: 'long' | 'short' };
  tools: { at: number; every: number; testedAt?: number; cards: Array<{ name: string; more?: string; /** what this tool really cancels */ cancels?: WallIcon }> };
  says: Array<{ from: 'guest' | 'claude'; lines: string[]; at: number; until?: number }>;
  /** Claude presses this tool */ press: { tool: number; at: number };
  evening?: { at: number; backAt: number }; /** the guest looks at the table / at the room */ tableAt: number; roomAt: number; builtAt?: number; note?: TextAtK;
};
export const MIXUP = { floor: 846, name: 892, house: { x: 96, y: 150, w: 720 }, room: { x: 130, y: 258, w: 652, h: 262 }, rest: { x: 130, y: 548, w: 652, h: 298 }, guest: { x: 948, away: 1500, s: 0.6 }, claude: { x: 1690, s: 0.8 }, card: { x: 884, y: 150, w: 462, h: 128, gap: 16, size: 46, two: 40 }, bubble: { size: 42, line: 54, guest: { x: 1290, y: 516 }, claude: { x: 1312, y: 682 } }, moon: { x: 1300, y: 560 } } as const;
export const cardAt = (i: number) => { const C = MIXUP.card; return { x: C.x + (i % 2) * (C.w + C.gap), y: C.y + Math.floor(i / 2) * (C.h + C.gap) }; };
/** what the pressed tool cancels: nothing else changes in the house */
export const canceledBy = (p: Pick<HotelMixupProps, 'tools' | 'press'>): WallIcon | undefined => p.tools.cards[p.press.tool - 1]?.cancels;
export const mixupProblems = (p: HotelMixupProps, expect?: { canceled?: WallIcon }): string[] => {
  const out: string[] = [], C = MIXUP.card, B = MIXUP.bubble; if (p.tools.cards.length !== 4) out.push('the assistant has four tools');
  for (const t of p.tools.cards) { mono(out, t.name, t.more ? C.two : C.size, C.w - 126, 'on its card'); if (t.more) mono(out, t.more, C.two, C.w - 126, 'on its card'); }
  for (const s of p.says) { if (Math.max(...s.lines.map((l) => interWidth(l, B.size, 700))) > 470) out.push(`"${s.lines.join(' / ')}" is too wide for the bubble`); if (s.lines.length > 2) out.push('two lines at most in a bubble'); }
  if (!canceledBy(p)) out.push(`tool ${p.press.tool} cancels nothing`); if (expect?.canceled !== undefined && expect.canceled !== canceledBy(p)) out.push(`expect canceled: ${expect.canceled}, it is the ${canceledBy(p)}`);
  fits(out, p.hotel.sign, 60, 500, 'on the roof'); if (p.note) fits(out, p.note.text, 38, 560, 'over the floor');
  order(out, 'HotelMixup', [['the tools', p.tools.at], ['the tests', p.tools.testedAt], ['the press', p.press.at], ['the evening', p.evening?.at], ['the way back', p.evening?.backAt], ['the table', p.tableAt], ['the room', p.roomAt], ['built for this', p.builtAt]]); return [...out, ...bandProblems('HotelMixup', p.tags, p.chips)];
};
export const mixupWindows = (p: HotelMixupProps): ActivityWindow[] => [...frameWindows(p), { from: p.tools.at, to: p.tools.at + 4 * p.tools.every + 16 }, ...(p.evening ? [{ from: p.evening.at, to: p.evening.backAt + 60 }] : [])];
