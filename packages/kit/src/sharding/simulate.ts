// Sharding simulation (TASK-036, EP05): pure, deterministic, in scene frames. This file decides which shard an order belongs to, what every shard holds, which
// folders move and what each account says; the views (custom/ShardFlow.tsx, custom/DrawerStory.tsx) only DRAW these states and moves.
//
// The shard key:  month    → the drawer of a month (4 months in each of 3)            monthShard
//                 customer → count off like a gym class: 1 2 3 1 2 3 …                 countOff
//                 folder   → customer → folder (always 12 folders), folder → shard list folderOf + state.map
//
//   place      an item (customer / folder) appears on its shard          write / run   one order, or a row of orders, go to the shard their key gives
//   ask        a question that needs one shard ("my orders")             ask_all       a question for every shard: each answers at its own time, then the total
//   clear      day one, nothing is filed yet · fold: 12 loose folders · visit: a customer walks to their folder · file: the folders go into the shards
//   grow       one more shard: `recount` counts everybody off again, `folders` hands over whole folders (the highest numbers of each shard)
//   take/give  the two halves of one job on two shards · transfer: both halves at once, inside one database (`merge`) · split: back to shards
//   crash      a shard goes dark · copies: every shard gets a replica · reset: back to the start (or to the state right after event `to`)
export const FOLDERS = 12;
export type ItemKind = 'customer' | 'folder';
export const countOff = (n: number, shards: number): number => ((n - 1) % shards) + 1;
export const folderOf = (customer: number): number => ((customer - 1) % FOLDERS) + 1;
export const monthShard = (month: number, shards: number): number => Math.ceil(month / (12 / shards));

export type ShardEvent = { id: string; at: number } & (
  | { kind: 'place'; n: number }
  | { kind: 'write'; n: number }
  | { kind: 'run'; ns: number[]; every: number }
  | { kind: 'ask'; n: number; back?: number }
  | { kind: 'ask_all'; sums: number[]; /** frame each shard's answer reaches the app */ land: number[]; totalAt?: number }
  | { kind: 'clear' } | { kind: 'fold' } | { kind: 'visit'; n: number } | { kind: 'file' }
  | { kind: 'grow'; how: 'recount' | 'folders'; /** the items start to move (default: 30 frames after the shard arrives) */ moveAt?: number; /** frames between two movers */ every?: number }
  | { kind: 'take' | 'give'; n: number; amount: number }
  | { kind: 'merge' } | { kind: 'transfer'; from: number; to: number; amount: number } | { kind: 'split' }
  | { kind: 'crash'; shard: number } | { kind: 'copies' }
  | { kind: 'reset'; to?: string; text?: string }
);
/** where a token can be: the app, the loose folders between the app and the shards, or a shard */
export type Place = 'app' | `folder${number}` | number;
export type MoveKind = 'write' | 'ask' | 'answer' | 'item' | 'visit' | 'take' | 'give';
/** one token that travels from `a` (t0) to `b` (t1); `end` < t1 when a reset wipes it; `ok: false` = nobody takes it, it hangs in front of the dark shard until `end` */
export type ShardMove = { ev: string; kind: MoveKind; a: Place; b: Place; t0: number; t1: number; end: number; n: number; ok: boolean };
export type ShardState = {
  shards: number; kind: ItemKind;
  /** item → shard; an item that is not filed yet is missing. For folders this IS the app's small list. */
  map: Record<number, number>;
  /** the folders exist, loose */
  loose: boolean;
  /** orders per shard (index 0 = shard 1) */
  orders: number[];
  dark: number[];
  /** customer → store credit */
  credit: Record<number, number>;
  oneDb: boolean; copies: boolean;
  /** items that changed shard since the last `grow` */
  moved: number[];
};
export type ShardStep = { at: number; cause: string; state: ShardState };
export type AskFact = { shards: number[]; sums: number[]; /** frame each answer reaches the app */ answers: number[]; doneAt: number; total: number };
export type ShardSim = { steps: ShardStep[]; moves: ShardMove[]; asks: Record<string, AskFact>; growth: Record<string, { stay: number[]; move: number[]; from: number; to: number }>; problems: string[] };
export type ShardInput = { shards: number; kind: ItemKind; /** items 1..n that are already filed */ items: number; credit?: Record<number, number>; events: ShardEvent[] };

export const HOP = { write: 24, ask: 24, item: 30, visit: 40 } as const;
export const GROW_WAIT = 30;

const clone = (s: ShardState): ShardState => ({ ...s, map: { ...s.map }, orders: [...s.orders], dark: [...s.dark], credit: { ...s.credit }, moved: [...s.moved] });
/** the shard of an item right now: folders look at the list, customers count off */
export const shardOf = (s: ShardState, item: number): number => s.map[item] ?? countOff(item, s.shards);
/** the shard of a CUSTOMER's order: through the folder when there are folders */
export const shardOfCustomer = (s: ShardState, customer: number): number => shardOf(s, s.kind === 'folder' ? folderOf(customer) : customer);
export const itemsOn = (s: ShardState, shard: number): number[] => Object.keys(s.map).map(Number).filter((n) => s.map[n] === shard).sort((a, b) => a - b);
/** who moves when one shard joins: `recount` = everybody whose number gives another shard; `folders` = the highest folders of every shard, until all hold the same */
export const moversOf = (s: ShardState, how: 'recount' | 'folders'): Array<{ n: number; from: number; to: number }> => {
  const items = Object.keys(s.map).map(Number).sort((a, b) => a - b), next = s.shards + 1;
  if (how === 'recount') return items.map((n) => ({ n, from: s.map[n], to: countOff(n, next) })).filter((x) => x.from !== x.to);
  const keep = Math.floor(items.length / next);
  return Array.from({ length: s.shards }, (_, i) => itemsOn(s, i + 1).slice(keep).map((n) => ({ n, from: i + 1, to: next }))).flat().sort((a, b) => a.n - b.n);
};

export const simulateShards = (input: ShardInput): ShardSim => {
  const start: ShardState = {
    shards: input.shards, kind: input.kind, map: Object.fromEntries(Array.from({ length: input.items }, (_, i) => [i + 1, countOff(i + 1, input.shards)])),
    loose: false, orders: Array(input.shards).fill(0), dark: [], credit: { ...(input.credit ?? {}) }, oneDb: false, copies: false, moved: [],
  };
  let s = clone(start);
  const steps: ShardStep[] = [{ at: -100000, cause: 'start', state: clone(start) }], moves: ShardMove[] = [], problems: string[] = [];
  const asks: ShardSim['asks'] = {}, growth: ShardSim['growth'] = {}, after: Record<string, ShardState> = {};
  type Job = { t: number; seq: number; epoch: number; run: () => void };
  const jobs: Job[] = [];
  let seq = 0, epoch = 0;
  const later = (t: number, run: () => void) => { jobs.push({ t, seq: seq++, epoch, run }); };
  const mark = (t: number, cause: string) => steps.push({ at: t, cause, state: clone(s) });
  const move = (m: Omit<ShardMove, 'end' | 'ok'>): ShardMove => { const x = { ...m, end: m.t1, ok: true }; moves.push(x); return x; };
  const bad = (id: string, m: string) => problems.push(`event ${id}: ${m}`);

  const order = (id: string, t: number, n: number) => {
    const to = shardOfCustomer(s, n), m = move({ ev: id, kind: 'write', a: 'app', b: to, t0: t, t1: t + HOP.write, n });
    later(t + HOP.write, () => { if (s.dark.includes(to)) { m.ok = false; return; } s.orders[to - 1]++; mark(t + HOP.write, id); });
  };

  const runEvent = (e: ShardEvent) => {
    const t = e.at;
    switch (e.kind) {
      case 'place': {
        if (s.map[e.n]) { bad(e.id, `${e.n} already has a shard`); break; }
        const to = shardOf(s, e.n);
        move({ ev: e.id, kind: 'item', a: 'app', b: to, t0: t, t1: t + HOP.write, n: e.n });
        later(t + HOP.write, () => { s.map[e.n] = to; mark(t + HOP.write, e.id); });
        break;
      }
      case 'write': order(e.id, t, e.n); break;
      case 'run': e.ns.forEach((n, i) => later(t + i * e.every, () => order(e.id, t + i * e.every, n))); break;
      case 'ask': {
        const sh = shardOfCustomer(s, e.n), land = t + HOP.ask, back = Math.max(land, e.back ?? land);
        if (s.dark.includes(sh)) { bad(e.id, `asks shard ${sh}, which is dark`); break; }
        move({ ev: e.id, kind: 'ask', a: 'app', b: sh, t0: t, t1: land, n: e.n });
        later(back, () => { move({ ev: e.id, kind: 'answer', a: sh, b: 'app', t0: back, t1: back + HOP.ask, n: e.n }); });
        asks[e.id] = { shards: [sh], sums: [], answers: [back + HOP.ask], doneAt: back + HOP.ask, total: 0 };
        break;
      }
      case 'ask_all': {
        const all = Array.from({ length: s.shards }, (_, i) => i + 1);
        if (e.sums.length !== all.length || e.land.length !== all.length) { bad(e.id, `needs ${all.length} sums and ${all.length} landing words, one per shard`); break; }
        all.forEach((sh, i) => {
          if (e.land[i] < t + 2 * HOP.ask) bad(e.id, `shard ${sh} answers at f${e.land[i]}, the earliest is f${t + 2 * HOP.ask}`);
          move({ ev: e.id, kind: 'ask', a: 'app', b: sh, t0: t, t1: t + HOP.ask, n: sh });
          later(e.land[i] - HOP.ask, () => { move({ ev: e.id, kind: 'answer', a: sh, b: 'app', t0: e.land[i] - HOP.ask, t1: e.land[i], n: e.sums[i] }); });
        });
        // the total can only be known when the slowest shard has answered
        asks[e.id] = { shards: all, sums: e.sums, answers: e.land, doneAt: Math.max(...e.land, e.totalAt ?? 0), total: e.sums.reduce((a, b) => a + b, 0) };
        break;
      }
      case 'clear': s.map = {}; s.moved = []; mark(t, e.id); break;
      case 'fold': s.kind = 'folder'; s.map = {}; s.moved = []; s.loose = true; mark(t, e.id); break;
      case 'visit': if (!s.loose) bad(e.id, 'the folders are not out yet'); move({ ev: e.id, kind: 'visit', a: 'app', b: `folder${folderOf(e.n)}`, t0: t, t1: t + HOP.visit, n: e.n }); break;
      case 'file':
        if (!s.loose) { bad(e.id, 'there are no loose folders to file'); break; }
        for (let n = 1; n <= FOLDERS; n++) {
          const to = countOff(n, s.shards), t0 = t + (n - 1) * 3;
          move({ ev: e.id, kind: 'item', a: `folder${n}`, b: to, t0, t1: t0 + HOP.item, n });
          later(t0 + HOP.item, () => { s.map[n] = to; if (n === FOLDERS) s.loose = false; mark(t0 + HOP.item, e.id); });
        }
        break;
      case 'grow': {
        const mv = moversOf(s, e.how), go = e.moveAt ?? t + GROW_WAIT, every = e.every ?? 6, to = s.shards + 1;
        if (go < t + GROW_WAIT) bad(e.id, `items move at f${go}, but the new shard is only there at f${t + GROW_WAIT}`);
        s.shards = to; s.orders = [...s.orders, 0]; s.moved = []; mark(t, e.id);
        growth[e.id] = { move: mv.map((x) => x.n), stay: Object.keys(s.map).map(Number).filter((n) => !mv.some((x) => x.n === n)), from: go, to: go + Math.max(0, mv.length - 1) * every + HOP.item };
        mv.forEach((x, i) => {
          const t0 = go + i * every;
          later(t0, () => move({ ev: e.id, kind: 'item', a: x.from, b: x.to, t0, t1: t0 + HOP.item, n: x.n }));
          later(t0 + HOP.item, () => { s.map[x.n] = x.to; s.moved = [...s.moved, x.n]; mark(t0 + HOP.item, e.id); });
        });
        break;
      }
      case 'take': case 'give': {
        const sh = shardOfCustomer(s, e.n), t1 = t + HOP.write, m = move({ ev: e.id, kind: e.kind, a: 'app', b: sh, t0: t, t1, n: e.amount });
        later(t1, () => {
          if (s.dark.includes(sh)) { m.ok = false; m.end = Infinity; return; }           // it hangs in front of the dark shard until a reset
          s.credit[e.n] += e.kind === 'take' ? -e.amount : e.amount; mark(t1, e.id);
        });
        break;
      }
      case 'merge': s.oneDb = true; mark(t, e.id); break;
      case 'split': s.oneDb = false; mark(t, e.id); break;
      case 'transfer':
        if (!s.oneDb) { bad(e.id, 'a transfer in one step needs both accounts in one database (merge first)'); break; }
        s.credit[e.from] -= e.amount; s.credit[e.to] += e.amount; mark(t, e.id);          // one state change: both, or neither
        break;
      case 'crash': if (e.shard > s.shards) { bad(e.id, `there is no shard ${e.shard}`); break; } s.dark = [...s.dark, e.shard]; mark(t, e.id); break;
      case 'copies': s.copies = true; mark(t, e.id); break;
      case 'reset':
        if (e.to && !after[e.to]) bad(e.id, `there is no earlier event "${e.to}" to go back to`);
        epoch++;
        for (const m of moves) m.end = Math.min(m.end, t);
        s = clone(e.to && after[e.to] ? after[e.to] : start); mark(t, e.id);
        break;
    }
    after[e.id] = clone(s);
  };

  // events run in every epoch; the jobs they start die with their epoch (a reset wipes what is still on its way)
  for (const e of [...input.events].sort((a, b) => a.at - b.at)) jobs.push({ t: e.at, seq: seq++, epoch: -1, run: () => runEvent(e) });
  while (jobs.length) {
    let k = 0;
    for (let i = 1; i < jobs.length; i++) if (jobs[i].t < jobs[k].t || (jobs[i].t === jobs[k].t && jobs[i].seq < jobs[k].seq)) k = i;
    const [j] = jobs.splice(k, 1);
    if (j.epoch === -1 || j.epoch === epoch) j.run();
  }
  return { steps, moves, asks, growth, problems };
};

export const stepIndexAt = (sim: ShardSim, f: number): number => { let k = 0; for (let i = 1; i < sim.steps.length; i++) if (sim.steps[i].at <= f) k = i; else break; return k; };
export const stateAt = (sim: ShardSim, f: number): ShardState => sim.steps[stepIndexAt(sim, f)].state;
/** the frame since which `test` has given the value it has at `f` (negative = from the start) */
export const sinceAt = (sim: ShardSim, f: number, test: (s: ShardState) => boolean): { now: boolean; since: number } => {
  let k = stepIndexAt(sim, f);
  const now = test(sim.steps[k].state);
  while (k > 0 && test(sim.steps[k - 1].state) === now) k--;
  return { now, since: sim.steps[k].at };
};
