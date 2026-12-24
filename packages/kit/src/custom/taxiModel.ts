// Lesson 2.4: every way a reply can stop. A taxi on a road with up to four stops, a contract with a summary that is not complete, and the two limits that cut a reply off.
// No React. Every place, amount and token count is computed here.
import { interWidth, monoWidth, wrapInter } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import type { Hair, TextAtF, Tone } from './hotelModel';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
const w = (from: number, len = 20): ActivityWindow => ({ from, to: from + len });
const opt = (...xs: Array<number | undefined>): ActivityWindow[] => xs.flatMap((a) => (a === undefined ? [] : [w(a)]));
const band = (p: Band): ActivityWindow[] => [...p.tags.map((t) => w(t.at, 34)), ...p.chips.map((c) => w(c.at, 14))];
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const fits = (out: string[], t: string, size: number, max: number, where: string, mono = false) => { if ((mono ? monoWidth(t, size) : interWidth(t, size, 700)) > max) out.push(`"${t}" does not fit ${where}: shorten it`); };
export const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
export const thousands = (n: number) => Math.round(n).toLocaleString('en-US');

// ── TaxiRide ─────────────────────────────────────────────────────────────────────────────────────────────
export const PLACES = ['house', 'bridge', 'meter', 'gate', 'coffee', 'noway', 'fork', 'sign'] as const;
export type Place = (typeof PLACES)[number];
export type StopMark = 'ok' | 'fail' | 'go';
export type RideStop = {
  place: Place; at: number; /** the words on a road sign (`sign` only), and a second line under them */ text?: string; sub?: string; litAt?: number;
  /** the plate under the road. `coveredAt` = first it only shows a question mark */ name?: { text: string; at: number; mono: boolean; coveredAt?: number }; then?: { text: string; at: number; mono: boolean };
  gist?: TextAtF; gistThen?: TextAtF; /** the plate hangs under this place of the road instead of the middle of its stop */ plateSlot?: number; /** the plate goes away (before a new ride) */ plateUntil?: number; is?: { is: StopMark; at: number }; /** a road sign that was missed is reached after all: ✗ becomes ✓ */ okAt?: number; openAt?: number; pulses: number[];
};
/** `to`: 0 = not here yet (left), 1 … n = at this stop, n + 1 = gone (right); parts of a step are allowed. `from` = a new ride starts there */
export type RideMove = { at: number; until: number; to: number; from?: number; /** tokens the meter counts on the way */ spend: number };
export type RideSay = { by: 'rider' | 'driver'; text: string; at: number; until: number; /** a number behind the text counts up */ rounds?: { count: number; every: number } };
export type RideHand = { text: string; at: number; land: number; from: 'rider' | 'driver'; to: 'rider' | 'driver' | 'thing' };
export type RidePanel = { title: string; at: number; rows: Array<{ key: string; value: string; at: number; is: 'plain' | 'ok' }>; screen?: { title: string; at: number; states: Array<{ /** another line over the screen from here on */ title?: string; text: string; at: number; is: 'plain' | 'fail' | 'ok' }> } };
export type RidePaper = { code: string; at: number; until?: number; text: string; writeAt: number; mark: string; hitAt: number };
export type TaxiRideProps = Band & {
  roof: { name: string; then?: { name: string; at: number } }; /** the driver is Claude from this frame on */ claudeAt?: number; rider: { hair: Hair; tone: Tone }; start: number; stops: RideStop[]; moves: RideMove[]; /** `ask` = a question mark over the car */ looks: Array<{ at: number; until: number; ask: boolean }>;
  camera: Array<{ at: number; on: 'all' | 'car'; zoom: number }>; meter?: { label: string; note?: string; limit: number; at: number; raise?: { to: number; at: number }; pulses: number[] }; says: RideSay[]; hands: RideHand[]; panel?: RidePanel; paper?: RidePaper;
};
export const RIDE = { x0: 96, x1: 1824, panelX: 1130, ground: 640, road: 74, car: { w: 480, h: 345 }, plate: { y: 738, h: 132, name: 42, gist: 38, pad: 26 }, say: { size: 42, line: 50 }, panel: { y: 160, h: 710, size: 40 }, board: { size: 44, sub: 40 }, meter: { x: 96, y: 156, w: 1728, h: 126, bar: 1010 }, paper: { x: 96, y: 158, w: 1728, h: 104, size: 42 }, sky: { lift: 30 }, boardY: 322, boardH: 112 } as const;
export const rideWidth = (p: Pick<TaxiRideProps, 'panel'>) => (p.panel ? RIDE.panelX - 40 : RIDE.x1) - RIDE.x0;
/** how large the car and the things are: the fewer stops, the larger */
export const rideScale = (p: Pick<TaxiRideProps, 'panel' | 'stops'>) => { const s = rideWidth(p) / p.stops.length; return Math.min(1.1, Math.max(0.64, s / 900)); };
export const slotLeft = (p: Pick<TaxiRideProps, 'panel' | 'stops'>, i: number) => RIDE.x0 + (rideWidth(p) / p.stops.length) * i;
/** the middle of the car at a place on the road (see RideMove.to) */
export const carAt = (p: Pick<TaxiRideProps, 'panel' | 'stops'>, v: number): number => {
  const n = p.stops.length, s = rideScale(p), half = (RIDE.car.w * s) / 2, x = (k: number) => (k <= 0 ? -half - 60 : k > n ? 1920 + half + 60 : slotLeft(p, k - 1) + half + 4), a = Math.floor(v), t = v - a;
  return t === 0 ? x(a) : x(a) + (x(a + 1) - x(a)) * t;
};
/** how wide each thing is (at scale 1), measured from the front end of the car */
export const PLACE_W: Record<Exclude<Place, 'sign'>, number> = { house: 320, bridge: 340, meter: 180, gate: 262, coffee: 250, noway: 210, fork: 200 };
/** where the thing of stop i begins: right of the car, or a little behind it when the place is narrow */
export const thingAt = (p: Pick<TaxiRideProps, 'panel' | 'stops'>, i: number): number => { const s = rideScale(p), q = p.stops[i].place, nose = noseAt(p, i), end = slotLeft(p, i) + rideWidth(p) / p.stops.length; return q === 'sign' ? nose : Math.min(nose + 16 * s, end - PLACE_W[q] * s); };
/** the front end of the car at stop i */
export const noseAt = (p: Pick<TaxiRideProps, 'panel' | 'stops'>, i: number) => carAt(p, i + 1) + (RIDE.car.w * rideScale(p)) / 2;
/** pulls away, rolls, brakes */
export const drive = (u: number, len: number): number => {
  const t = clamp(u), r = Math.min(0.42, 26 / Math.max(1, len)), v = 1 / (1 - r);
  return t < r ? (v * t * t) / (2 * r) : t > 1 - r ? 1 - (v * (1 - t) * (1 - t)) / (2 * r) : v * (t - r / 2);
};
export type RideState = { v: number; x: number; /** the move that is on or was the last */ move: number; u: number; /** 0..1: fades out before a new ride */ seen: number; /** pixels driven: turns the wheels */ way: number };
export const rideAt = (p: TaxiRideProps, f: number): RideState => {
  let v = p.start, move = -1, u = 1, way = 0;
  p.moves.forEach((m, i) => { if (f < m.at) return; const a = m.from ?? v, k = drive((f - m.at) / (m.until - m.at), m.until - m.at), x = carAt(p, a) + (carAt(p, m.to) - carAt(p, a)) * k; way += x - carAt(p, a); move = i; u = k; v = k >= 1 ? m.to : a + (m.to - a) * k; });
  const m = p.moves[move], from = m ? m.from ?? (move > 0 ? p.moves[move - 1].to : p.start) : p.start, x = m ? carAt(p, from) + (carAt(p, m.to) - carAt(p, from)) * u : carAt(p, p.start), next = p.moves.find((q) => q.from !== undefined && f < q.at && f >= q.at - 14);
  return { v, x, move, u, way, seen: next ? clamp((next.at - f) / 14) : m?.from ? clamp((f - m.at) / 14) : 1 };
};
/** what the meter shows: the limit, minus what this ride has used so far */
export const meterAt = (p: TaxiRideProps, f: number): number => {
  if (!p.meter) return 0;
  const { move, u } = rideAt(p, f), r = p.meter.raise, limit = r && f >= r.at ? p.meter.limit + (r.to - p.meter.limit) * clamp((f - r.at) / 20) : p.meter.limit;
  let used = 0; for (let i = 0; i <= move; i++) { if (p.moves[i].from !== undefined) used = 0; used += p.moves[i].spend * (i === move ? u : 1); }
  if (r && f >= r.at && !p.moves.some((m, i) => i <= move && m.from !== undefined && m.at >= r.at)) used = 0; // the new limit is set before the new ride
  return Math.max(0, Math.round(limit - used));
};
/** the number behind a bubble that counts rounds */
export const roundAt = (s: RideSay, f: number) => (s.rounds ? Math.min(s.rounds.count, 1 + Math.floor(Math.max(0, f - s.at) / s.rounds.every)) : 0);
export const sayLines = (t: string) => wrapInter(t, RIDE.say.size, 520, 700);
export const screenLines = (t: string) => (t ? wrapInter(t, RIDE.panel.size, RIDE.x1 - RIDE.panelX - 104, 600) : []);
export const plateWidth = (s: RideStop): number => { const N = RIDE.plate, name = (n?: { text: string; mono: boolean }) => (n ? (n.mono ? monoWidth(n.text, N.name) : interWidth(n.text, N.name, 700)) : 0); return Math.max(name(s.name), name(s.then), s.gist ? interWidth(s.gist.text, N.gist, 600) : 0, s.gistThen ? interWidth(s.gistThen.text, N.gist, 600) : 0) + 2 * N.pad + (s.is ? 76 : 0); };
/** with one or two stops there is room for larger plates */
export const plateScale = (p: Pick<TaxiRideProps, 'stops'>, s: RideStop) => (p.stops.length <= 2 || s.plateSlot !== undefined ? 1.18 : 1);
/** the passenger is worried at a stop that failed */
export const worryAt = (p: TaxiRideProps, f: number): number => { const v = rideAt(p, f).v; return Math.max(0, ...p.stops.map((s, i) => (s.is?.is === 'fail' && Math.abs(i + 1 - v) < 0.7 && f >= s.is.at && !(s.okAt !== undefined && f >= s.okAt) ? clamp((f - s.is.at) / 14) : 0))); };
export const taxiProblems = (p: TaxiRideProps, expect?: { left?: number[] }): string[] => {
  const out: string[] = [], n = p.stops.length, slot = rideWidth(p) / n;
  p.stops.forEach((s, i) => {
    if ((s.place === 'sign') !== (s.text !== undefined)) out.push(`stop ${i + 1}: a road sign needs its text, and only a road sign has one`);
    if (s.text) { fits(out, s.text, RIDE.board.size, slot - 76, 'on its road sign'); if (s.sub) fits(out, s.sub, RIDE.board.sub, slot - 76, 'on its road sign'); }
    if (s.name && plateWidth(s) * plateScale(p, s) > (n === 1 ? slot : slot - 14) && s.plateSlot === undefined) out.push(`the plate of stop ${i + 1} ("${s.name.text}") is wider than its place: shorten it`);
    if (s.gist && s.name && s.gist.at < s.name.at) out.push(`stop ${i + 1}: first the name, then what it means`); if (s.then && s.name && s.then.at <= s.name.at) out.push(`stop ${i + 1}: first the name, then the new name`);
    if (s.okAt !== undefined && !(s.place === 'sign' && s.is?.is === 'fail' && s.okAt > s.is.at)) out.push(`stop ${i + 1}: ok_at is for a road sign that was missed first`);
    if (s.openAt !== undefined && s.place !== 'gate') out.push(`stop ${i + 1}: only a gate can open`);
    if (s.is && s.name && s.is.at < (s.name.coveredAt ?? s.name.at)) out.push(`stop ${i + 1}: the mark comes before the plate`);
  });
  p.moves.forEach((m, i) => {
    const b = p.moves[i - 1], from = m.from ?? b?.to ?? p.start; if (m.until - m.at < 24) out.push(`move ${i + 1} takes ${m.until - m.at} frames: too fast to follow (24 at least)`); if (b && m.at < b.until) out.push(`move ${i + 1} starts before the car has stopped`);
    if (m.to > n + 1 || from > n + 1) out.push(`move ${i + 1}: there are ${n} stops`); if (m.to <= from) out.push(`move ${i + 1}: a taxi drives forward (use \`from\` for a new ride)`);
    const g = p.stops.findIndex((s, k) => s.place === 'gate' && from <= k + 1 && m.to > k + 1); if (g >= 0 && (p.stops[g].openAt === undefined || m.at < p.stops[g].openAt!)) out.push(`move ${i + 1} drives through a closed gate`);
  });
  if (p.meter) {
    const left = p.moves.filter((m) => m.spend > 0).map((m) => meterAt(p, m.until)); p.moves.forEach((m, i) => { const r = p.meter!.raise, limit = r && m.at >= r.at ? r.to : p.meter!.limit; if (m.spend > limit) out.push(`move ${i + 1} needs ${m.spend} tokens, the limit is ${limit}`); });
    if (expect?.left && String(expect.left) !== String(left)) out.push(`expect left: ${expect.left}, it is ${left}`); fits(out, p.meter.label, 38, 300, 'on the meter'); if (p.meter.raise && p.meter.raise.to <= p.meter.limit) out.push('raise: the new limit must be higher');
  } else if (expect?.left) out.push('expect left needs a meter');
  const spoken = [...p.says].sort((a, b) => a.at - b.at); spoken.forEach((s, i) => { const h = sayLines(s.text).length * RIDE.say.line + 38, top = RIDE.ground + RIDE.sky.lift - 350 * rideScale(p) - 34 - h; if (top < 150) out.push(`"${s.text}" is too high over the car: shorten it to one line`); if (i && s.at < spoken[i - 1].until) out.push(`"${s.text}" comes before "${spoken[i - 1].text}" has gone`); });
  p.hands.forEach((h) => { if (h.land - h.at < 14) out.push(`"${h.text}" flies too fast`); if (h.from === h.to) out.push(`"${h.text}" goes nowhere`); fits(out, h.text, 40, 420, 'on its card'); });
  if (p.panel) { const W = RIDE.x1 - RIDE.panelX, z = RIDE.panel.size; fits(out, p.panel.title, 42, W - 60, 'over the panel'); for (const r of p.panel.rows) if (interWidth(r.key, z, 700) + interWidth(r.value, z, 700) > W - 60 - (r.is === 'ok' ? 90 : 30)) out.push(`"${r.key} ${r.value}" does not fit in the panel`); for (const t of [p.panel.screen?.title, ...(p.panel.screen?.states ?? []).map((s) => s.title)]) if (t) fits(out, t, 36, W - 200, 'over the screen'); for (const s of p.panel.screen?.states ?? []) if (screenLines(s.text).length > 3) out.push(`"${s.text}" is too long for the screen`); }
  if (p.paper) { if (p.paper.hitAt < p.paper.writeAt) out.push('paper: first the text, then the mark'); if (interWidth(p.paper.text, RIDE.paper.size, 600) + monoWidth(p.paper.code, RIDE.paper.size) + monoWidth(p.paper.mark, RIDE.paper.size) > RIDE.paper.w - 260) out.push('paper: the text is too long'); }
  return [...out, ...bandProblems('TaxiRide', p.tags, p.chips)];
};
export const taxiWindows = (p: TaxiRideProps): ActivityWindow[] => [
  w(0), ...p.moves.map((m) => ({ from: m.at, to: m.until })), ...p.stops.flatMap((s) => [w(s.at), ...opt(s.litAt, s.name?.coveredAt, s.name?.at, s.then?.at, s.gist?.at, s.gistThen?.at, s.is?.at, s.openAt, s.okAt, s.plateUntil), ...s.pulses.map((a) => w(a, 40))]), ...p.looks.flatMap((l) => [w(l.at), w(l.until)]), ...p.camera.slice(1).map((k) => w(k.at, 36)), ...opt(p.roof.then?.at, p.claudeAt),
  ...(p.meter ? [w(p.meter.at), ...opt(p.meter.raise?.at), ...p.meter.pulses.map((a) => w(a, 40))] : []), ...p.says.flatMap((s) => [s.rounds ? { from: s.at, to: s.at + s.rounds.count * s.rounds.every } : w(s.at), w(s.until, 12)]), ...p.hands.map((h) => ({ from: h.at, to: h.land + 12 })),
  ...(p.panel ? [w(p.panel.at), ...p.panel.rows.map((r) => w(r.at)), ...(p.panel.screen ? [w(p.panel.screen.at), ...p.panel.screen.states.map((s) => w(s.at, 24))] : [])] : []), ...(p.paper ? [w(p.paper.at), { from: p.paper.writeAt, to: p.paper.hitAt + 20 }] : []), ...band(p),
];

// ── ContractStory ────────────────────────────────────────────────────────────────────────────────────────
export type ContractStoryProps = Band & {
  person: { name: string; hair: Hair; tone: Tone; moods: Array<{ at: number; happy: number }> };
  contract: { title: string; at: number; growAt?: number; signAt?: number; /** the signature goes away: this time the person does not sign */ unsignAt?: number; fee: { text: string; value: number; at: number }; readAt?: number };
  app: { title: string; claude: string; at: number; askAt?: number }; rows: Array<{ text: string; at: number }>; empty?: { text: string; at: number; until?: number }; status?: TextAtF;
  /** the tag that hangs on the reply: covered, later perhaps open */ secret?: { at: number; pulses: number[]; open?: { text: string; at: number } };
  warn?: { text: string; at: number; pulses: number[] }; bill?: { title: string; at: number; titleAt: number; zeroAt?: number };
};
export const CONTRACT = { person: { x: 262, y: 300, s: 1.2 }, bill: { x: 96, y: 590, w: 332, h: 270 }, sheet: { x: 486, y: 176, w: 400, h: 620 }, panel: { x: 960, y: 160, w: 864, h: 700, bar: 92, pad: 40 }, row: { y: 292, h: 82, step: 96, size: 50 }, status: 36, warn: 42, secret: { w: 470, h: 92 } } as const;
/** the amount on the bill; at `zeroAt` it runs down to nothing */
export const billAt = (p: ContractStoryProps, f: number): number => { const v = p.contract.fee.value, b = p.bill; if (!b) return 0; const up = clamp((f - b.at) / 24); return Math.round((b.zeroAt !== undefined && f >= b.zeroAt ? v * (1 - clamp((f - b.zeroAt) / 45)) : v * up) / 10) * 10; };
export const contractProblems = (p: ContractStoryProps): string[] => {
  const out: string[] = [], P = CONTRACT.panel; fits(out, p.app.title, 42, P.w - 360, 'in the window title'); fits(out, p.app.claude, 36, 300, 'in the window title'); fits(out, p.contract.title, 42, CONTRACT.sheet.w - 50, 'on the contract'); fits(out, p.contract.fee.text, 38, CONTRACT.sheet.w - 44, 'on the contract');
  for (const r of p.rows) fits(out, r.text, CONTRACT.row.size, P.w - 260, 'in its row'); if (p.warn) fits(out, p.warn.text, CONTRACT.warn, P.w - 210, 'in the warning'); if (p.empty) fits(out, p.empty.text, 44, P.w - 160, 'in the empty place'); if (p.bill) fits(out, p.bill.title, 36, CONTRACT.bill.w - 30, 'on the bill'); if (p.secret?.open) fits(out, p.secret.open.text, 42, CONTRACT.secret.w - 120, 'on the tag', true);
  if (p.warn && p.empty && p.empty.until === undefined) out.push('the warning stands in the empty place: give `empty` an until'); if (p.bill?.zeroAt !== undefined && !p.warn) out.push('the bill can only go away with the warning');
  if (p.rows.some((r) => new RegExp(p.contract.fee.text, 'i').test(r.text))) out.push('the summary must not have the fee: that is the mystery');
  return [...out, ...bandProblems('ContractStory', p.tags, p.chips)];
};
export const contractWindows = (p: ContractStoryProps): ActivityWindow[] => [w(0), ...p.person.moods.map((m) => w(m.at, 18)), w(p.contract.at), ...opt(p.contract.growAt, p.contract.readAt, p.contract.unsignAt, p.app.askAt, p.empty?.at, p.empty?.until, p.status?.at, p.secret?.at, p.secret?.open?.at, p.warn?.at, p.bill?.titleAt), ...(p.contract.signAt !== undefined ? [w(p.contract.signAt, 34)] : []), w(p.contract.fee.at), w(p.app.at), ...p.rows.map((r) => w(r.at)), ...(p.secret?.pulses ?? []).map((a) => w(a, 40)), ...(p.warn?.pulses ?? []).map((a) => w(a, 40)), ...(p.bill ? [w(p.bill.at, 30), ...(p.bill.zeroAt !== undefined ? [w(p.bill.zeroAt, 50)] : [])] : []), ...band(p)];

// ── TwoLimits ────────────────────────────────────────────────────────────────────────────────────────────
export type LimitSide = { name: string; nameAt: number; whose: string; whoseAt: number; at: number };
export type TwoLimitsProps = Band & { left: LimitSide & { left: number; unit: string }; right: LimitSide & { papers: Array<{ text: string; at: number }>; fullAt: number }; reply: string; both: number; cut: TextAtF };
export const LIMITS = { x: [96, 984], y: 160, w: 840, h: 700, name: 42, whose: 40, desk: { x: 40, y: 176, w: 680, h: 360 }, cols: 3 } as const;
export const limitsProblems = (p: TwoLimitsProps): string[] => {
  const out: string[] = [], n = p.right.papers.length; for (const s of [p.left, p.right]) { fits(out, s.name, LIMITS.name, LIMITS.w - 50, 'over its picture', true); fits(out, s.whose, LIMITS.whose, LIMITS.w - 60, 'under its name'); }
  if (n !== 5) out.push(`the desk has places for 5 papers and half of the reply, not for ${n}`); for (const x of p.right.papers) fits(out, x.text, 36, 180, 'on its paper'); if (p.right.papers.some((x) => x.at > p.right.fullAt)) out.push('the desk is full only when all papers are there'); fits(out, p.cut.text, 44, 300, 'on the mark');
  return [...out, ...bandProblems('TwoLimits', p.tags, p.chips)];
};
export const limitsWindows = (p: TwoLimitsProps): ActivityWindow[] => [w(0), ...[p.left, p.right].flatMap((s) => [w(s.at), w(s.nameAt), w(s.whoseAt)]), ...p.right.papers.map((x) => w(x.at)), w(p.right.fullAt, 30), w(p.both, 40), w(p.cut.at), ...band(p)];
