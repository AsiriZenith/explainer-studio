// The data of a ServiceMap scene (TASK-039, EP06): the one fixed picture (phone · Order · Payment, Restaurant, Delivery) plus the few close-ups that grow out of it. All frames are scene frames.
// What arrives, who knows what, loads, records and totals come from services/simulate.ts; this file only says when something is shown, and checks that it can be read.
import { interWidth, monoWidth } from '../theme/textWidth';
import type { CornerPill } from '../pills/CornerPills';
import { simulateServices, stateAt, totalOf, type Fate, type LogLine, type ServiceEvent, type ServiceSim, type Skews, type StoryRow, type Svc } from '../services';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import { beatWindows, pizzaProblems, pizzaWindows, type PizzaScreen, type PizzaView } from './pizzaModel';
import type { ActivityWindow } from './timeline';

export type SayTone = 'ok' | 'wait' | 'fail' | 'idle';
export type ServiceMapProps = {
  pills: CornerPill[]; tags: MemoryTag[]; chips: NameChip[];
  /** when the box map appears */
  at: number;
  /** the services on screen; the others are gone (each one on screen is always in its own place) */
  boxes: Svc[];
  phone?: { at: number; screens: Array<{ at: number; screen: PizzaScreen }>; tapsAt: number[] };
  events: ServiceEvent[];
  /** the status line of every box: how it runs · what it knows about order 42 · nothing */
  status: { mode: 'run' | 'order' | 'off'; at: number; old: string; new: string; paid: string };
  /** a status line in words, over the one from the simulation */
  says: Array<{ service: Svc; at: number; until?: number; text: string; tone: SayTone }>;
  /** everyday pictures before or after the map */
  shops: PizzaView[];
  /** S04: one program that slides apart into the map */
  mono?: { at: number; title: string; blocks: Array<{ service: Svc; at: number }>; busy?: { service: Svc; at: number; dots: number; text: string }; quiet?: { service: Svc; at: number; dots: number; text: string }; shipAt?: number; splitAt: number; dataAt: number; oneAt?: number; oneGoneAt?: number; linesAt: number; callsAt?: number };
  /** a small extra picture under Order: `copy` = a database and its copy on a second machine, `crash` = one program that stops as a whole */
  insets: Array<{ at: number; until: number; kind: 'copy' | 'crash'; text: string }>;
  /** S05: one line of code in one program */
  code?: { at: number; until: number; runAt: number; text: string };
  /** S05: one row per failure */
  rows?: { at: number; items: Array<{ at: number; fate: Fate; title: string }>; sameAt: number };
  /** S07: inside the Order box: five servers and their loads */
  servers?: { at: number; until: number; safeAt: number };
  /** S07: inside the Order box: slots that fill up while Payment is slow */
  slots?: { at: number; until: number; perRow: number; fullAt: number };
  /** S08: four cards */
  maybes?: { until: number; items: Array<{ at: number; text: string; icon: 'lost' | 'cross' | 'wait' | 'check' }> };
  /** the sentence to remember, big, over the dimmed map */
  big?: { at: number; until?: number; left: string; right: string; rightAt: number };
  /** S09: Payment's list */
  book?: { at: number; title: string; right: number };
  /** S11: two columns */
  columns?: { at: number; items: Array<{ at: number; title: string; tone: 'wait' | 'ok'; rows: Array<{ at: number; text: string; icon: 'receipt' | 'search' | 'wallet' }> }> };
  /** S12 */
  clocks?: { at: number; until?: number; lines: Array<LogLine & { at: number }>; skew: Skews; fix?: { service: Svc; at: number; by: number }; logAt: number; logGoneAt: number; ntp?: { at: number; until: number; gapAt: number; gap: string } };
  steps?: { at: number; title: string; items: Array<{ at: number; service: Svc; text: string }> };
  /** short words in fixed places: `top` = the strip top right, `order` = above the Order box, `phone` = under the phone */
  labels: Array<{ at: number; until?: number; text: string; tone: SayTone; place: 'top' | 'order' | 'phone' | 'map' }>;
  rings: Array<{ at: number; service: Svc }>;
  camera: Array<{ at: number; focus: Svc[] | 'all'; zoom: number }>;
};

export const ROW_F = { go: 14, far: 54, back: 20 } as const;
/** one S05 row as its own small simulation */
export const rowSim = (at: number, fate: Fate): ServiceSim => {
  const t = at + ROW_F.go, land = t + ROW_F.far, ev: ServiceEvent[] = [];
  if (fate === 'down') ev.push({ id: 'x', at: t - 1, kind: 'crash', service: 'payment' });
  ev.push({ id: 'ask', at: t, kind: 'send', from: 'order', to: 'payment', text: 'pay $20', pay: 20, landAt: land, ...(fate === 'request_lost' ? { lost: true, where: 0.53, until: 1e9 } : {}) });
  if (fate === 'answer_lost') ev.push({ id: 'ans', at: land + ROW_F.back, kind: 'send', from: 'payment', to: 'order', as: 'answer', text: 'success', landAt: land + ROW_F.back + ROW_F.far, lost: true, where: 0.4, until: 1e9 });
  return simulateServices(ev);
};
export const skewAt = (p: ServiceMapProps, f: number): Skews => { const c = p.clocks; if (!c) return {}; return c.fix && f >= c.fix.at ? { ...c.skew, [c.fix.service]: (c.skew[c.fix.service] ?? 0) + c.fix.by } : c.skew; };

/** S12: the correct time at frame f. It runs until the second log line is written, and runs on when the time server is asked. */
export const trueTimeAt = (c: NonNullable<ServiceMapProps['clocks']>, f: number): number => {
  const [a, b] = [...c.lines].sort((x, y) => x.at - y.at);
  if (c.ntp && f >= c.ntp.at) return b.true + (f - c.ntp.at) / 30;
  return f <= a.at ? a.true + (f - a.at) / 30 : f >= b.at ? b.true : a.true + ((b.true - a.true) * (f - a.at)) / (b.at - a.at);
};
/** what one service's clock shows: the correct time plus its own error, so two clocks always stay the same distance apart */
export const clockAt = (p: ServiceMapProps, svc: Svc, f: number): number => {
  const c = p.clocks!;
  // a time server brings the clocks close, never to the same time: 0.3 s stays between them
  const near = c.ntp && f >= c.ntp.gapAt && svc === c.lines[1].service ? 0.3 : 0;
  return trueTimeAt(c, f) + (c.skew[svc] ?? 0) + near;
};

const cache = new WeakMap<object, { sim: ServiceSim; rows: StoryRow[] }>();
export const buildServices = (p: ServiceMapProps): { sim: ServiceSim; rows: StoryRow[] } => {
  let v = cache.get(p.events);
  if (!v) { v = { sim: simulateServices(p.events), rows: (p.rows?.items ?? []).map((r) => ({ fate: r.fate, sim: rowSim(r.at, r.fate), end: p.rows!.sameAt })) }; cache.set(p.events, v); }
  return v;
};

const room = (what: string, t: string, w: number, max: number) => (w > max ? [`${what} "${t}" is ${Math.round(w)} px wide, there is room for ${max}`] : []);
export const serviceProblems = (p: ServiceMapProps): string[] => {
  const { sim } = buildServices(p), W = (t: string, s: number) => interWidth(t, s, 700), out: string[] = [...sim.problems, ...bandProblems('ServiceMap', p.tags, p.chips), ...p.shops.flatMap(pizzaProblems)];
  for (const s of p.says) {
    out.push(...room('status', s.text, W(s.text, 32), 262));
    if (s.tone === 'fail' && !stateAt(sim, s.at).down.includes(s.service)) out.push(`status "${s.text}" is coral, but ${s.service} has not failed at f${s.at}`);
    if (s.tone === 'wait') { const q = stateAt(sim, s.at); if (!q.slow.includes(s.service) && !q.waiting.includes(s.service) && !q.timedOut.includes(s.service)) out.push(`status "${s.text}" is amber, but ${s.service} is not slow or waiting at f${s.at}`); }
  }
  for (const s of [p.status.old, p.status.new, p.status.paid]) out.push(...room('status', s, W(s, 32), 290));
  for (const c of p.camera) if (c.zoom > 1.35 || c.zoom < 1) out.push(`camera zoom ${c.zoom}: 1 to 1.35`);
  p.camera.forEach((c, i) => { if (i && c.at < p.camera[i - 1].at + 12) out.push('camera moves need at least 12 frames between them'); });
  for (const b of [...p.rings.map((r) => r.service), ...p.says.map((s) => s.service), ...p.camera.flatMap((c) => (c.focus === 'all' ? [] : c.focus))]) if (!p.boxes.includes(b)) out.push(`${b} is not on screen in this scene`);
  if (p.code) out.push(...room('code', p.code.text, monoWidth(p.code.text, 48), 800));
  if (p.rows) { if (p.rows.items.length !== 3) out.push('rows: three stories'); p.rows.items.forEach((r) => { out.push(...room('row title', r.title, W(r.title, 38), 620)); const last = buildServices(p).rows.find((x) => x.fate === r.fate)!.sim.packets.at(-1)!, done = last.breakAt ?? last.t1; if (done > p.rows!.sameAt) out.push(`row "${r.title}" is not finished (f${done}) when all rows are compared (f${p.rows!.sameAt})`); }); }
  if (p.maybes) { if (p.maybes.items.length !== 4) out.push('maybes: four cards'); p.maybes.items.forEach((m) => out.push(...room('card', m.text, W(m.text, 38), 340))); }
  if (p.book) { const n = Math.max(0, ...sim.steps.map((s) => s.state.records.length)); if (n > 2) out.push(`the record book has room for 2 rows, not ${n}`); }
  if (p.columns) p.columns.items.forEach((c) => { out.push(...room('column', c.title, W(c.title, 46), 560)); c.rows.forEach((r) => out.push(...room('column row', r.text, W(r.text, 44), 480))); });
  if (p.servers && !p.events.some((e) => e.kind === 'traffic')) out.push('servers: there is no `traffic` event');
  if (p.slots && !p.events.some((e) => e.kind === 'pile')) out.push('slots: there is no `pile` event');
  if (p.clocks) { if (p.clocks.lines.length !== 2) out.push('clocks: two log lines'); p.clocks.lines.forEach((l) => { if (l.service !== 'order' && l.service !== 'payment') out.push('clocks: only Order and Payment have room for one'); }); }
  if (p.steps && p.steps.items.length !== 3) out.push('steps: three of them');
  return out;
};

export const serviceWindows = (p: ServiceMapProps): ActivityWindow[] => {
  const { sim, rows } = buildServices(p), { shops, events: _e, ...rest } = p;
  void _e;
  const go = (s: ServiceSim) => s.packets.map((x) => ({ from: x.t0, to: Math.min(x.end, x.breakAt !== undefined ? x.breakAt + 16 : x.t1) }));
  return [
    ...beatWindows(rest), ...shops.flatMap(pizzaWindows), ...go(sim), ...rows.flatMap((r) => go(r.sim)), ...sim.steps.slice(1).map((s) => ({ from: s.at, to: s.at + 18 })),
    ...p.events.flatMap((e) => (e.kind === 'wait' ? [{ from: e.at, to: e.until }] : [])),
    // the stream of requests into the servers never stands still
    ...(p.servers ? [{ from: p.servers.at, to: p.servers.until }] : []), ...(p.mono?.linesAt ? [{ from: p.mono.linesAt, to: p.mono.linesAt + 50 }] : []), ...(p.clocks?.fix ? [{ from: p.clocks.fix.at, to: p.clocks.fix.at + 74 }] : []), ...(p.clocks?.ntp ? [{ from: p.clocks.ntp.at, to: p.clocks.until ?? p.clocks.ntp.until }] : []), ...(p.clocks ? p.clocks.lines.map((l) => ({ from: p.clocks!.at, to: l.at })) : []),
  ].filter((w) => w.to > w.from).sort((a, b) => a.from - b.from);
};
export { totalOf };
