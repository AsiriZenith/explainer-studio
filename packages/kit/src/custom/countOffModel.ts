// CountOff model (TASK-033, EP02 v4): "hash mod N" as counting off in gym class. Pure + deterministic. A person's number (`hash`, the same number as their hour
// on the clock) picks a server by the remainder: owner = servers[hash mod n] (remainder 0 → the first server, 1 → the second, …). Every owner, line, table cell
// and "moved" count on screen comes from `modOwner`, and `expect:` checks it against the narration.
import type { ActivityWindow } from './timeline';
import { CLOCK_COLORS, type ClockColor } from './clockModel';

const COLOR_ORDER: ClockColor[] = ['teal', 'blue', 'gold', 'orchid'];
export type CountServer = { id: string; label: string; color?: ClockColor };
export type CountPerson = { name: string; hash: number };
export type CountOffProps = {
  people: CountPerson[];
  /** in remainder order: remainder 0 → servers[0] */
  servers: CountServer[];
  /** S01 / S03: people chips → cache boxes → database */
  system?: {
    at: number; until?: number;
    names: boolean;
    /** a heading over the chips ("keys") */
    keysAt?: number;
    /** each chip lands on its anchor (same order as `people`) */
    peopleAt: number[];
    /** server id → the frame its box lands (a later box slides in and the column re-spaces) */
    serversAt: Record<string, number>;
    subs: boolean;
    db: { at: number; label: string; sub?: string };
    /** the rule in force: from `at` the chips point to servers[hash mod n] (lines swing at each change) */
    rule: Array<{ at: number; n: number }>;
    traffic?: { at: number; until: number };
    flood?: { at: number };
    dbTag?: { text: string; at: number };
    question?: { at: number; who: string };
  };
  /** S04 / S05: plain dots counting off 1-2-3 (then 1-2-3-4) */
  kids?: { at: number; until?: number; count: number; rounds: Array<{ at: number; teams: number }>; movedAt?: number; dimAt?: number };
  /** S04: the hash machine for one person: name → hash → number → "n ÷ N = q, remainder r" → server */
  machine?: { at: number; who: string; n: number; numberAt: number; divideAt: number; ruleAt?: number; serverAt: number; mapAt?: number };
  /** S05: name · number · ÷ n1 · ÷ n2 · moved */
  table?: { at: number; cols: Array<{ n: number; at: number }>; movedAt: number; counterAt: number; floodAt?: number; dbAt?: number };
  pills: Array<{ text: string; icon: 'doc' | 'none'; at: number; until: number }>;
  tags: Array<{ text: string; at: number; until?: number; accent?: { word: number; tone: 'coral' | 'teal' } }>;
};

export const countColor = (servers: CountServer[], id: string): string => {
  const i = servers.findIndex((s) => s.id === id);
  return CLOCK_COLORS[servers[i]?.color ?? COLOR_ORDER[Math.max(0, i) % 4]];
};
export const modOwner = (servers: CountServer[], hash: number, n: number): string => {
  if (n < 1 || n > servers.length) throw new Error(`CountOff: mod ${n} needs ${n} servers (have ${servers.length})`);
  return servers[hash % n].id;
};
export const movedBetween = (p: Pick<CountOffProps, 'people' | 'servers'>, from: number, to: number): string[] =>
  p.people.filter((x) => modOwner(p.servers, x.hash, from) !== modOwner(p.servers, x.hash, to)).map((x) => x.name);
/** the gym: dot i (1-based) is on team ((i-1) mod teams) + 1 */
export const teamOf = (i: number, teams: number) => ((i - 1) % teams) + 1;
/** the server a kid's team stands for: the kid's count mod N, like hash mod N (TASK-033 fresh eyes: the dot that calls "3" must be A's colour,
 *  because the machine below shows 3 ÷ 3 → remainder 0 → A). The dot still shows the number the kid calls (1-2-3). */
export const teamServer = (i: number, teams: number) => i % teams;
export const kidsMoved = (count: number, a: number, b: number) => Array.from({ length: count }, (_, i) => i + 1).filter((i) => teamServer(i, a) !== teamServer(i, b)).length;

export type CountExpect = {
  owner?: Array<{ n: number; who: string; server: string }>;
  moved?: Array<{ from: number; to: number; min?: number; max?: number }>;
};
export const checkCountOff = (p: Pick<CountOffProps, 'people' | 'servers'>, ex: CountExpect): string[] => {
  const fails: string[] = [];
  for (const c of ex.owner ?? []) {
    const x = p.people.find((q) => q.name === c.who);
    if (!x) { fails.push(`STORY CHECK: owner: no person "${c.who}"`); continue; }
    const o = modOwner(p.servers, x.hash, c.n);
    if (o !== c.server) fails.push(`STORY CHECK failed: with ${c.n} servers ${c.who} (${x.hash}) → ${o}, expected ${c.server}`);
  }
  for (const c of ex.moved ?? []) {
    const mv = movedBetween(p, c.from, c.to);
    if ((c.min !== undefined && mv.length < c.min) || (c.max !== undefined && mv.length > c.max))
      fails.push(`STORY CHECK failed: ${mv.length} of ${p.people.length} move from ÷${c.from} to ÷${c.to} (${mv.join(', ') || 'none'}), expected ${c.min ?? 0}..${c.max ?? '∞'}`);
  }
  return fails;
};

export const KID_STEP = 9;
export const countOffWindows = (p: CountOffProps): ActivityWindow[] => {
  const w: ActivityWindow[] = [];
  const add = (from: number | undefined, len: number) => { if (from !== undefined) w.push({ from, to: from + len }); };
  const s = p.system;
  if (s) {
    add(s.at, 20); add(s.until, 14); add(s.keysAt, 16); add(s.db.at, 18);
    for (const a of s.peopleAt) add(a, 14);
    for (const a of Object.values(s.serversAt)) add(a, 24);
    for (const r of s.rule) add(r.at, 30);
    if (s.traffic) add(s.traffic.at, s.traffic.until - s.traffic.at);
    add(s.flood?.at, 90); add(s.dbTag?.at, 18); add(s.question?.at, 30);
  }
  const k = p.kids;
  if (k) { add(k.at, 16); add(k.until, 14); add(k.movedAt, 24); add(k.dimAt, 16); for (const r of k.rounds) add(r.at, k.count * KID_STEP + 10); }
  const m = p.machine;
  if (m) { add(m.at, 16); add(m.numberAt, 24); add(m.divideAt, 20); add(m.ruleAt, 16); add(m.serverAt, 20); add(m.mapAt, 20); }
  const t = p.table;
  if (t) { add(t.at, 6 * 6 + 16); for (const c of t.cols) add(c.at, 6 * 6 + 16); add(t.movedAt, 6 * 6 + 20); add(t.counterAt, 20); add(t.floodAt, 90); add(t.dbAt, 18); }
  for (const x of p.pills) { add(x.at, 20); add(x.until, 14); }
  for (const x of p.tags) { add(x.at, 24); add(x.until, 12); }
  return w.sort((a, b) => a.from - b.from);
};
