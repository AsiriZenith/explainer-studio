// ShardFlow model (TASK-036, EP05): resolved props (frames) → what the view draws. Pure. Shards, orders, folders, accounts and tokens come from sharding/simulate.ts.
import { HOP, itemsOn, simulateShards, sinceAt, stateAt, stepIndexAt, type ItemKind, type ShardEvent, type ShardSim } from '../sharding';
import type { CornerPill } from '../pills/CornerPills';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import type { ActivityWindow } from './timeline';

export type ShardPart = 'app' | 1 | 2 | 3 | 4;
export type ShardFlowProps = {
  shards: number; kind: ItemKind; items: number;
  credit?: Record<number, number>;
  events: ShardEvent[];
  /** customers whose name is known from this word */
  names: Array<{ n: number; name: string; at: number }>;
  /** load bars: how many orders fill one bar */
  load?: { at: number; full: number; label: string };
  /** the App box is a page that shows a question and its answer(s) */
  page?: { title: string; at: number; ask: string; unit: string; until?: number };
  /** the App box keeps the small list: which folder is in which drawer */
  list?: { at: number };
  /** "N of 12 moved", live from the simulation */
  counters: Array<{ event: string; at: number; until?: number }>;
  /** the App box shows the two halves of a job (store credit) */
  job?: { at: number; title: string; until?: number };
  /** the ring around both halves inside one database */
  both?: { text: string; at: number };
  /** one customer's things, all on one shard */
  group?: { shard: number; name: string; things: string[]; at: number; ringAt: number };
  /** two questions side by side */
  compare?: { at: number; items: Array<{ title: string; shards: number; when: string; at: number; whenAt: number }> };
  ladder?: { items: Array<{ text: string; note?: string; at: number }>; until: number };
  traffic: Array<{ at: number; until: number; every: number }>;
  labels: Array<{ text: string; at: number; until: number }>;
  focus: Array<{ shards: number[] | 'all'; at: number }>;
  pulses: Array<{ at: number; until?: number; part: ShardPart | 'copies' | 'shards'; item?: number }>;
  pills: CornerPill[]; tags: MemoryTag[]; chips: NameChip[];
};
export type ShardModel = { p: ShardFlowProps; sim: ShardSim };
export const RESET_CHIP = 80;
export const buildShards = (p: ShardFlowProps): ShardModel => ({ p, sim: simulateShards({ shards: p.shards, kind: p.kind, items: p.items, ...(p.credit ? { credit: p.credit } : {}), events: p.events }) });

export type CellPos = { n: number; shard: number; /** position in the card, may be between two columns while it closes a gap */ rank: number; hot: boolean };
/** the filed items and where they sit; an item in flight is left out (the view draws it as a token). Neighbours close a gap within 10 frames. */
export const cellsAt = (sim: ShardSim, f: number): CellPos[] => {
  const k = stepIndexAt(sim, f), s = sim.steps[k].state, prev = sim.steps[Math.max(0, k - 1)].state;
  const flying = new Set(sim.moves.filter((m) => m.kind === 'item' && f >= m.t0 && f < m.end).map((m) => m.n));
  const u = Math.max(0, Math.min(1, (f - sim.steps[k].at) / 10)), e = 1 - (1 - u) ** 3;
  const out: CellPos[] = [];
  for (let sh = 1; sh <= s.shards; sh++) {
    const before = prev.kind === s.kind ? itemsOn(prev, sh) : [];
    itemsOn(s, sh).forEach((n, i) => { if (!flying.has(n)) { const b = before.indexOf(n); out.push({ n, shard: sh, rank: b < 0 ? i : b + (i - b) * e, hot: s.moved.includes(n) }); } });
  }
  return out;
};
/** where an item sits on its shard at frame f (0 = first place) */
export const rankOf = (sim: ShardSim, f: number, shard: number, n: number): number => { const i = itemsOn(stateAt(sim, f), shard).indexOf(n); return i < 0 ? 0 : i; };
/** 3…4 while the fourth shard slides in */
export const shardCountAt = (sim: ShardSim, f: number): number => {
  const k = stepIndexAt(sim, f), now = sim.steps[k].state.shards, { since } = sinceAt(sim, f, (s) => s.shards === now);
  const prev = [...sim.steps].filter((x) => x.at < since).pop()?.state.shards ?? now;
  const u = Math.max(0, Math.min(1, (f - since) / 24)), e = u * u * (3 - 2 * u);
  return prev + (now - prev) * e;
};
export const movedAt = (sim: ShardSim, f: number) => { const s = stateAt(sim, f); return { n: s.moved.length, of: Object.keys(s.map).length }; };
/** the two halves of a job for the App box */
export const jobAt = (m: ShardModel, f: number): { take: 'no' | 'done'; give: 'no' | 'done' | 'hangs' } => {
  const since = Math.max(-1e6, ...m.p.events.filter((e) => e.kind === 'reset' && e.at <= f).map((e) => e.at));
  const mv = (k: 'take' | 'give') => m.sim.moves.filter((x) => x.kind === k && x.t0 >= since && x.t1 <= f).pop();
  if (m.p.events.some((e) => e.kind === 'transfer' && e.at <= f && e.at >= since)) return { take: 'done', give: 'done' };
  const g = mv('give');
  return { take: mv('take') ? 'done' : 'no', give: g ? (g.ok ? 'done' : 'hangs') : 'no' };
};

export const shardProblems = (m: ShardModel): string[] => {
  const { p, sim } = m, out = sim.problems.map((x) => `ShardFlow ${x}`), ids = p.events.map((e) => e.id);
  if (new Set(ids).size !== ids.length) out.push('ShardFlow: duplicate event id');
  if (p.page && !sim.asks[p.page.ask]) out.push(`ShardFlow page: "${p.page.ask}" is not a question (ask / ask_all)`);
  for (const c of p.counters) if (!sim.growth[c.event]) out.push(`ShardFlow counter: "${c.event}" does not add a shard`);
  for (const e of p.events) if (e.kind === 'reset') for (const g of Object.entries(sim.growth)) { const ev = p.events.find((x) => x.id === g[0])!; if (ev.at < e.at && g[1].to > e.at) out.push(`ShardFlow: "${g[0]}" still moves items at f${g[1].to}, after the reset at f${e.at}`); }
  p.ladder?.items.forEach((x, i, a) => { if (i && x.at <= a[i - 1].at) out.push(`ShardFlow ladder: "${x.text}" lands before "${a[i - 1].text}"`); });
  const l = [...p.labels].sort((a, b) => a.at - b.at);
  l.forEach((x, i) => { if (i && x.at < l[i - 1].until) out.push(`ShardFlow: label "${x.text}" appears before "${l[i - 1].text}" has gone`); });
  return [...out, ...bandProblems('ShardFlow', p.tags, p.chips)];
};

export const shardWindows = (p: ShardFlowProps): ActivityWindow[] => {
  const { sim } = buildShards(p), w: ActivityWindow[] = [];
  const add = (at: number | undefined, d: number) => { if (at !== undefined && at >= 0) w.push({ from: at, to: at + d }); };
  for (const x of sim.moves) w.push({ from: x.t0, to: Math.min(x.end, x.t1) });
  for (const x of sim.steps) add(x.at, 18);
  for (const x of Object.values(sim.asks)) add(x.doneAt, 18);
  for (const x of p.names) add(x.at, 16);
  add(p.load?.at, 16); add(p.page?.at, 16); add(p.page?.until, 12); add(p.list?.at, 18); add(p.job?.at, 16); add(p.both?.at, 24);
  for (const x of p.counters) { add(x.at, 16); add(x.until, 12); }
  if (p.group) { add(p.group.at, 40); add(p.group.ringAt, 30); }
  if (p.compare) { add(p.compare.at, 20); for (const x of p.compare.items) { add(x.at, 30); add(x.whenAt, 16); } }
  if (p.ladder) { for (const x of p.ladder.items) add(x.at, 20); add(p.ladder.until, 14); }
  for (const x of p.traffic) w.push({ from: x.at, to: x.until });
  for (const x of p.labels) add(x.at, 16);
  for (const x of p.focus) add(x.at, 16);
  for (const x of p.pulses) add(x.at, 40);
  for (const x of p.pills) { add(x.at, 14); add(x.until, 12); }
  for (const x of p.tags) add(x.at, 24);
  for (const x of p.chips) add(x.at, 18);
  return w.sort((a, b) => a.from - b.from);
};
export { HOP };
