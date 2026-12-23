// NotebookStory (TASK-035, EP04) — the pure part: resolved props, copy timing, order checks, activity windows. No React.
// One everyday picture: a class notebook. Maya writes, Leo and Sam copy line by line; the same drawings become Primary, Replica 1, Replica 2.
import type { CornerPill } from '../pills/CornerPills';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import type { ActivityWindow } from './timeline';

/** S01: the shop's only database dies at 2:00, the shop is back at 2:01 with one order missing; last line: a notebook glows in */
export type NotebookHook = { orders: number; back: number; dbAt: number; crashAt: number; goneAt: number; clock: { from: string; to: string; at: number }; backAt: number; missingAt: number; messageAt: number; questionAt: number; notebookAt: number };
/** S03 first half: one notebook, everybody waits for it, then it is gone */
export type NotebookOne = { at: number; name: { text: string; at: number }; readersAt: number; lostAt: number; until: number };
/** S03 second half: servers → cache → ONE database with a ring around it */
export type NotebookStack = { at: number; cacheAt: number; dbAt: number; ringAt: number };
/** S04: a line appears in the writer's notebook, travels to the other two; the names change; orders 1, 2, 3 */
export type NotebookCopy = { at: number; othersAt: number; lines: number[]; pageAt: number; rename: { p: number; r1: number; r2: number }; orders: number[]; penAt: number; crossAt: number };
export type NotebookCards = { items: Array<{ title: string; note: string; icon: 'db' | 'cloud'; at: number }>; until?: number };
/** S12: two sites, the link between them is cut; each side has writes the other one lacks; a long repair */
export type NotebookCoasts = { at: number; cutAt: number; cutText: string; moveAt: number; rowsAt: number; barAt: number; barText: string; endAt?: number };
export type NotebookStoryProps = { hook?: NotebookHook; one?: NotebookOne; stack?: NotebookStack; copy?: NotebookCopy; cards?: NotebookCards; coasts?: NotebookCoasts; pulses: number[]; pills: CornerPill[]; tags: MemoryTag[]; chips: NameChip[] };

/** one copied line: it is written (14 f), then it travels (22 f), then the others have it */
export const WRITE_F = 14, TRAVEL_F = 22, COPY_F = WRITE_F + TRAVEL_F + WRITE_F;
/** how much of line i is written in the writer's notebook / in a copy (0..1), and where the travelling line is (0..1, or null) */
export const lineAt = (at: number, f: number): { source: number; copy: number; travel: number | null } => {
  const t = f - at, c = (x: number) => Math.max(0, Math.min(1, x));
  return { source: c(t / WRITE_F), copy: c((t - WRITE_F - TRAVEL_F) / WRITE_F), travel: t >= WRITE_F && t <= WRITE_F + TRAVEL_F ? (t - WRITE_F) / TRAVEL_F : null };
};
/** the lines each notebook holds at frame f: the copies always hold a prefix of the writer's lines, in the same order */
export const linesHeld = (ats: number[], f: number) => ({ source: ats.filter((a) => lineAt(a, f).source >= 1).length, copy: ats.filter((a) => lineAt(a, f).copy >= 1).length });

const ordered = (who: string, seq: Array<[string, number | undefined]>): string[] => {
  const s = seq.filter((x): x is [string, number] => x[1] !== undefined);
  return s.slice(1).flatMap(([n, v], i) => (v < s[i][1] ? [`NotebookStory ${who}: ${n} (f${v}) comes before ${s[i][0]} (f${s[i][1]})`] : []));
};
export const notebookProblems = (p: NotebookStoryProps): string[] => {
  const out: string[] = [];
  if (p.hook) {
    const h = p.hook;
    out.push(...ordered('hook', [['db_at', h.dbAt], ['crash_at', h.crashAt], ['gone_at', h.goneAt], ['clock.at', h.clock.at], ['back_at', h.backAt], ['missing_at', h.missingAt], ['message_at', h.messageAt], ['question_at', h.questionAt], ['notebook_at', h.notebookAt]]));
    if (h.back >= h.orders) out.push(`NotebookStory hook: ${h.back} orders come back out of ${h.orders}; at least one must be missing`);
  }
  if (p.one) out.push(...ordered('one', [['at', p.one.at], ['name.at', p.one.name.at], ['readers_at', p.one.readersAt], ['lost_at', p.one.lostAt], ['until', p.one.until]]));
  if (p.one && p.stack && p.stack.at < p.one.until) out.push('NotebookStory: the stack comes in before the notebook has gone');
  if (p.stack) out.push(...ordered('stack', [['at', p.stack.at], ['cache_at', p.stack.cacheAt], ['db_at', p.stack.dbAt], ['ring_at', p.stack.ringAt]]));
  if (p.copy) {
    const c = p.copy;
    out.push(...ordered('copy', [['at', c.at], ['others_at', c.othersAt], ...c.lines.map((a, i): [string, number] => [`line ${i + 1}`, a]), ['page_at', c.pageAt], ...c.orders.map((a, i): [string, number] => [`order ${i + 1}`, a]), ['pen_at', c.penAt], ['cross_at', c.crossAt]]));
    for (const set of [c.lines, c.orders]) set.forEach((a, i) => { if (i && a < set[i - 1] + WRITE_F + TRAVEL_F) out.push(`NotebookStory copy: line ${i + 1} (f${a}) starts before line ${i} has arrived (f${set[i - 1] + WRITE_F + TRAVEL_F})`); });
    if (c.lines.length && c.pageAt < c.lines[c.lines.length - 1] + COPY_F) out.push(`NotebookStory copy: the page turns (f${c.pageAt}) before the last line is copied (f${c.lines[c.lines.length - 1] + COPY_F})`);
  }
  if (p.coasts) out.push(...ordered('coasts', [['at', p.coasts.at], ['cut_at', p.coasts.cutAt], ['move_at', p.coasts.moveAt], ['rows_at', p.coasts.rowsAt], ['bar_at', p.coasts.barAt]]));
  if (p.cards?.until !== undefined && p.coasts && p.coasts.at < p.cards.until) out.push('NotebookStory: the two sites come in before the cards have gone');
  return [...out, ...bandProblems('NotebookStory', p.tags, p.chips)];
};

export const notebookWindows = (p: NotebookStoryProps): ActivityWindow[] => {
  const w: ActivityWindow[] = [];
  const add = (at: number | undefined, d: number) => { if (at !== undefined) w.push({ from: at, to: at + d }); };
  if (p.hook) { const h = p.hook; add(h.dbAt, 40); add(h.crashAt, 30); add(h.goneAt, 30); add(h.clock.at, 24); add(h.backAt, 60); add(h.missingAt, 44); add(h.messageAt, 20); add(h.questionAt, 44); add(h.notebookAt, 40); }
  if (p.one) { const o = p.one; add(o.at, 90); add(o.name.at, 20); add(o.readersAt, 60); add(o.lostAt, 50); add(o.until, 14); }
  if (p.stack) { const s = p.stack; for (const a of [s.at, s.cacheAt, s.dbAt]) add(a, 20); add(s.ringAt, 40); }
  if (p.copy) { const c = p.copy; add(c.at, 18); add(c.othersAt, 24); for (const a of [...c.lines, ...c.orders]) add(a, COPY_F); add(c.pageAt, 20); for (const a of Object.values(c.rename)) add(a, 20); add(c.penAt, 40); add(c.crossAt, 30); }
  if (p.cards) { for (const x of p.cards.items) add(x.at, 18); add(p.cards.until, 14); }
  if (p.coasts) { const c = p.coasts; add(c.at, 40); add(c.cutAt, 24); add(c.moveAt, 30); add(c.rowsAt, 40); add(c.barAt, 60); add(c.endAt, 40); }
  for (const a of p.pulses) add(a, 40);
  for (const x of p.pills) { add(x.at, 14); add(x.until, 12); }
  for (const x of p.tags) add(x.at, 24);
  for (const x of p.chips) add(x.at, 18);
  return w.sort((a, b) => a.from - b.from);
};
