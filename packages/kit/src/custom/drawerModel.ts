// DrawerStory (TASK-036, EP05) — the pure part: resolved props, which receipt is in which drawer, order checks, activity windows. No React.
// One everyday picture: a shop's paper receipts in drawers. One full drawer → copies of it → three drawers with different receipts → a bad rule (the month).
import { monthShard } from '../sharding';
import type { CornerPill } from '../pills/CornerPills';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import type { ActivityWindow } from './timeline';

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
/** receipts that fit in one drawer */
export const FULL = 12;

/** S01: one full database, split into three; two sleep, the third drowns; last line: a drawer glows in */
export type DrawerHook = { dbAt: number; fullAt: number; splitAt: number; shareAt: number; idleAt: [number, number]; busyAt: number; slowAt: number; evenAt: number; drawerAt: number };
/** S03: one drawer fills up, a line forms, two copies are just as full */
export type DrawerOne = { at: number; early: number; growAt: number; fullAt: number; lineAt: number; copiesAt: number; note: { text: string; at: number }; everyAt: number; facts: Array<{ text: string; ok: boolean; at: number }> };
/** S04: the receipts deal out into three drawers, the names change, the numbers */
export type DrawerSplit = { at: number; splitAt: number; spaceAt: number; fileAt: number; machineAt: number; renameAt: number; rates: Array<{ text: string; about?: boolean; at: number; shards: 1 | 3 }>; ifAt: number };
/** S05: drawers by month; every new receipt says Dec */
export type DrawerMonths = { at: number; ruleAt: number; ranges: [number, number, number]; fairAt: number; decAt: number; newAt: number; every: number; count: number; lineAt: number; hotAt: number; oldAt: number };
/** S12: one database → replicas → shards */
export type DrawerPath = { name: string; oneAt: number; replicasAt: number; busyAt: number; shardsAt: number; tool: { text: string; note: string; at: number; noteAt: number }; until: number };
/** S12: the same pieces on more databases */
export type DrawerGrid = { name: string; at: number; piecesAt: number; from: { databases: number; each: number; at: number; eachAt: number; year: string }; to: { databases: number; each: number; at: number; eachAt: number; year: string; yearAt: number }; sameAt: number };
export type DrawerStoryProps = { hook?: DrawerHook; one?: DrawerOne; split?: DrawerSplit; months?: DrawerMonths; path?: DrawerPath; grid?: DrawerGrid; pulses: number[]; pills: CornerPill[]; tags: MemoryTag[]; chips: NameChip[] };

export const DROP_F = 22;
/** S03: receipts in the drawer at frame f: `early` ones first, then it fills up to FULL exactly on "full" */
export const filledAt = (o: DrawerOne, f: number): number => (f < o.growAt ? o.early : Math.min(FULL, o.early + Math.floor(((FULL - o.early) * (f - o.growAt)) / Math.max(1, o.fullAt - o.growAt))));
/** S04: receipt 1…12 → drawer: the oldest four, the next four, the newest four */
export const dealTo = (n: number): number => Math.ceil(n / (FULL / 3));
/** S05: how many old receipts and how many new ones (all from month 12) each drawer holds */
export const monthsAt = (m: DrawerMonths, f: number): { old: number[]; fresh: number[] } => {
  const old = [0, 0, 0], fresh = [0, 0, 0];
  MONTHS.forEach((_, i) => { old[monthShard(i + 1, 3) - 1]++; });
  for (let k = 0; k < m.count; k++) if (f >= m.newAt + k * m.every + DROP_F) fresh[monthShard(12, 3) - 1]++;
  return { old, fresh };
};

export type DrawerExpect = { old?: number[]; fresh?: Array<{ at: number; drawers: number[] }>; pieces?: number };
export const checkDrawers = (p: DrawerStoryProps, ex: DrawerExpect): string[] => {
  const out: string[] = [], bad = (m: string) => out.push(`STORY CHECK failed: ${m}`), eq = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => v === b[i]);
  if ((ex.old || ex.fresh) && !p.months) bad('`old` and `fresh` need the months view');
  if (p.months && ex.old) { const got = monthsAt(p.months, p.months.newAt - 1); if (!eq(got.old, ex.old) || got.fresh.some(Boolean)) bad(`before December the drawers hold ${got.old.join(' / ')} receipts and ${got.fresh.join(' / ')} new ones, expected ${ex.old.join(' / ')} and none`); }
  for (const c of (p.months && ex.fresh) || []) { const got = monthsAt(p.months!, c.at).fresh; if (!eq(got, c.drawers)) bad(`at f${c.at} the new receipts are ${got.join(' / ')}, expected ${c.drawers.join(' / ')}`); }
  if (ex.pieces !== undefined) for (const g of p.grid ? [p.grid.from, p.grid.to] : []) if (g.databases * g.each !== ex.pieces) bad(`${g.databases} × ${g.each} = ${g.databases * g.each} pieces, expected ${ex.pieces}`);
  if (ex.pieces !== undefined && !p.grid) bad('`pieces` needs the grid view');
  return out;
};

const ordered = (who: string, seq: Array<[string, number]>): string[] => seq.slice(1).flatMap(([n, v], i) => (v < seq[i][1] ? [`DrawerStory ${who}: ${n} (f${v}) comes before ${seq[i][0]} (f${seq[i][1]})`] : []));
export const drawerProblems = (p: DrawerStoryProps): string[] => {
  const out: string[] = [];
  if (p.hook) { const h = p.hook; out.push(...ordered('hook', [['db_at', h.dbAt], ['full_at', h.fullAt], ['split_at', h.splitAt], ['share_at', h.shareAt], ['idle_at 1', h.idleAt[0]], ['idle_at 2', h.idleAt[1]], ['busy_at', h.busyAt], ['slow_at', h.slowAt], ['even_at', h.evenAt], ['drawer_at', h.drawerAt]])); }
  if (p.one) { const o = p.one; out.push(...ordered('one', [['at', o.at], ['grow_at', o.growAt], ['full_at', o.fullAt], ['line_at', o.lineAt], ['copies_at', o.copiesAt], ['every_at', o.everyAt], ...o.facts.map((x): [string, number] => [`fact "${x.text}"`, x.at])])); }
  if (p.split) { const s = p.split; out.push(...ordered('split', [['at', s.at], ['split_at', s.splitAt], ['space_at', s.spaceAt], ['file_at', s.fileAt], ['machine_at', s.machineAt], ['rename_at', s.renameAt], ...s.rates.map((x): [string, number] => [`rate "${x.text}"`, x.at]), ['if_at', s.ifAt]])); }
  if (p.months) {
    const m = p.months; out.push(...ordered('months', [['at', m.at], ['rule_at', m.ruleAt], ['range 1', m.ranges[0]], ['range 2', m.ranges[1]], ['range 3', m.ranges[2]], ['fair_at', m.fairAt], ['dec_at', m.decAt], ['new_at', m.newAt], ['line_at', m.lineAt], ['hot_at', m.hotAt], ['old_at', m.oldAt]]));
    if (m.count + FULL / 3 > FULL) out.push(`DrawerStory months: ${m.count} new receipts do not fit in one drawer (${FULL - FULL / 3} free places)`);
  }
  if (p.path) { const x = p.path; out.push(...ordered('path', [['one_at', x.oneAt], ['replicas_at', x.replicasAt], ['busy_at', x.busyAt], ['shards_at', x.shardsAt], ['tool.at', x.tool.at], ['tool.note_at', x.tool.noteAt], ['until', x.until]])); }
  if (p.grid) {
    const g = p.grid; out.push(...ordered('grid', [['at', g.at], ['pieces_at', g.piecesAt], ['from.at', g.from.at], ['from.each_at', g.from.eachAt], ['to.year_at', g.to.yearAt], ['to.at', g.to.at], ['to.each_at', g.to.eachAt], ['same_at', g.sameAt]]));
    if (g.from.databases * g.from.each !== g.to.databases * g.to.each) out.push(`DrawerStory grid: ${g.from.databases} × ${g.from.each} is not ${g.to.databases} × ${g.to.each}: the number of pieces must not change`);
    if (g.from.each !== GRID.rows * GRID.cols || g.to.each !== GRID.cols || g.from.databases !== GRID.gx * GRID.gy) out.push(`DrawerStory grid: only ${GRID.gx * GRID.gy} databases of ${GRID.rows} rows × ${GRID.cols} that split into their rows can be drawn`);
  }
  if (p.path && p.grid && p.grid.at < p.path.until) out.push('DrawerStory: the grid comes in before the path has gone');
  return [...out, ...bandProblems('DrawerStory', p.tags, p.chips)];
};
/** the grid of pieces: 8 × 4 databases of 3 rows × 5 pieces; each row becomes a database of its own, so no piece changes its neighbours */
export const GRID = { gx: 8, gy: 4, rows: 3, cols: 5 } as const;

export const drawerWindows = (p: DrawerStoryProps): ActivityWindow[] => {
  const w: ActivityWindow[] = [], add = (at: number | undefined, d: number) => { if (at !== undefined) w.push({ from: at, to: at + d }); };
  if (p.hook) { const h = p.hook; add(h.dbAt, 20); add(h.fullAt, 40); add(h.splitAt, 50); add(h.shareAt, 30); add(h.idleAt[0], 30); add(h.idleAt[1], 30); add(h.busyAt, 40); add(h.slowAt, 40); add(h.evenAt, 50); add(h.drawerAt, 50); }
  if (p.one) { const o = p.one; add(o.at, 20); w.push({ from: o.at, to: o.at + 60 }, { from: o.growAt, to: o.fullAt + 10 }); add(o.lineAt, 60); add(o.copiesAt, 40); add(o.note.at, 40); add(o.everyAt, 60); for (const x of o.facts) add(x.at, 18); }
  if (p.split) { const s = p.split; add(s.at, 20); add(s.splitAt, 80); add(s.spaceAt, 40); w.push({ from: s.fileAt, to: s.machineAt }); add(s.machineAt, 24); add(s.renameAt, 40); for (const x of s.rates) add(x.at, 20); add(s.ifAt, 40); }
  if (p.months) { const m = p.months; add(m.at, 20); add(m.ruleAt, 20); for (const a of m.ranges) add(a, 20); add(m.fairAt, 40); add(m.decAt, 24); w.push({ from: m.newAt, to: m.newAt + m.count * m.every + DROP_F }); add(m.lineAt, 60); add(m.hotAt, 20); add(m.oldAt, 46); }
  if (p.path) { const x = p.path; for (const a of [x.oneAt, x.replicasAt, x.shardsAt, x.tool.at, x.tool.noteAt]) add(a, 24); add(x.busyAt, 44); add(x.until, 14); }
  if (p.grid) { const g = p.grid; add(g.at, 24); add(g.piecesAt, 44); add(g.from.at, 40); add(g.from.eachAt, 46); add(g.to.yearAt, 18); add(g.to.at, 50); add(g.to.eachAt, 46); add(g.sameAt, 46); }
  for (const a of p.pulses) add(a, 40);
  for (const x of p.pills) { add(x.at, 14); add(x.until, 12); }
  for (const x of p.tags) add(x.at, 24);
  for (const x of p.chips) add(x.at, 18);
  return w.sort((a, b) => a.from - b.from);
};
