// Story checks for ShardFlow scenes (TASK-036): `expect:` fails the build when the picture would teach something wrong. All frames are scene frames.
//   on{item, shard, at}             where a customer / folder is
//   orders{at, loads}               orders per shard ("the three loads are equal")
//   touched{event, shards}          which shards a question needs
//   total{event, sum}               the total is the sum of all answers and appears only after the last one
//   moved{event, items, each?}      exactly these items change shard; `each` = items on every shard afterwards
//   keeps_folder{customers}         a customer has the same folder in every state, whatever the number of shards
//   credit{at, amounts}             what the accounts say ("4": 20)
//   atomic{from, to, event}         in one database both accounts change in the same state, never one alone
//   dark{at, shards}                exactly these shards are dark (all the others work)
import { FOLDERS, folderOf, itemsOn, shardOf, shardOfCustomer, stateAt, type ShardSim } from './simulate';

export type ShardExpect = {
  on?: Array<{ item: number; shard: number; at: number }>;
  orders?: Array<{ at: number; loads: number[] }>;
  touched?: Array<{ event: string; shards: number[] }>;
  total?: Array<{ event: string; sum: number }>;
  moved?: Array<{ event: string; items: number[]; each?: number }>;
  keeps_folder?: { customers: number };
  credit?: Array<{ at: number; amounts: Record<string, number> }>;
  atomic?: Array<{ event: string }>;
  dark?: Array<{ at: number; shards: number[] }>;
};
const same = (a: number[], b: number[]) => a.length === b.length && [...a].sort((x, y) => x - y).every((v, i) => v === [...b].sort((x, y) => x - y)[i]);

export const checkShards = (sim: ShardSim, ex: ShardExpect): string[] => {
  const out: string[] = [];
  const bad = (m: string) => out.push(`STORY CHECK failed: ${m}`);
  for (const c of ex.on ?? []) { const s = stateAt(sim, c.at); if (s.map[c.item] !== c.shard) bad(`at f${c.at} ${s.kind} ${c.item} is ${s.map[c.item] ? `on shard ${s.map[c.item]}` : 'not filed'}, expected shard ${c.shard}`); }
  for (const c of ex.orders ?? []) { const got = stateAt(sim, c.at).orders; if (got.length !== c.loads.length || got.some((v, i) => v !== c.loads[i])) bad(`at f${c.at} the shards took ${got.join(' / ')} orders, expected ${c.loads.join(' / ')}`); }
  for (const c of ex.touched ?? []) { const a = sim.asks[c.event]; if (!a) bad(`no question "${c.event}"`); else if (!same(a.shards, c.shards)) bad(`question "${c.event}" touches shard ${a.shards.join(', ')}, expected ${c.shards.join(', ')}`); }
  for (const c of ex.total ?? []) {
    const a = sim.asks[c.event];
    if (!a) { bad(`no question "${c.event}"`); continue; }
    if (a.total !== c.sum || a.sums.reduce((x, y) => x + y, 0) !== c.sum) bad(`the answers of "${c.event}" add up to ${a.total}, expected ${c.sum}`);
    if (a.answers.some((t) => t > a.doneAt)) bad(`the total of "${c.event}" shows at f${a.doneAt}, before the last answer`);
  }
  for (const c of ex.moved ?? []) {
    const g = sim.growth[c.event];
    if (!g) { bad(`no event "${c.event}" that adds a shard`); continue; }
    if (!same(g.move, c.items)) bad(`"${c.event}" moves ${g.move.length} (${g.move.join(', ')}), expected ${c.items.length} (${c.items.join(', ')})`);
    const s = stateAt(sim, g.to);
    if (!same(s.moved, g.move)) bad(`"${c.event}": the counter ends at ${s.moved.length}, expected ${g.move.length}`);
    if (c.each !== undefined) for (let k = 1; k <= s.shards; k++) if (itemsOn(s, k).length !== c.each) bad(`after "${c.event}" shard ${k} holds ${itemsOn(s, k).length}, expected ${c.each}`);
  }
  if (ex.keeps_folder) for (const { at, state: s } of sim.steps) if (s.kind === 'folder' && Object.keys(s.map).length === FOLDERS) for (let n = 1; n <= ex.keeps_folder.customers; n++) if (shardOfCustomer(s, n) !== shardOf(s, folderOf(n))) bad(`at f${at} customer ${n} is not where folder ${folderOf(n)} is`);
  for (const c of ex.credit ?? []) { const s = stateAt(sim, c.at); for (const [n, v] of Object.entries(c.amounts)) if (s.credit[Number(n)] !== v) bad(`at f${c.at} customer ${n} has $${s.credit[Number(n)]}, expected $${v}`); }
  for (const c of ex.atomic ?? []) {
    const ks = sim.steps.map((x, i) => (x.cause === c.event ? i : -1)).filter((i) => i > 0);
    if (ks.length !== 1) { bad(`"${c.event}" must be one single step, it has ${ks.length}`); continue; }
    const a = sim.steps[ks[0] - 1].state.credit, b = sim.steps[ks[0]].state.credit, ch = Object.keys(b).filter((n) => a[Number(n)] !== b[Number(n)]);
    if (ch.length !== 2 || Object.values(a).reduce((x, y) => x + y, 0) !== Object.values(b).reduce((x, y) => x + y, 0)) bad(`"${c.event}" changes ${ch.length} account(s), expected both at once with the same total`);
  }
  for (const c of ex.dark ?? []) { const s = stateAt(sim, c.at); if (!same(s.dark, c.shards)) bad(`at f${c.at} dark shards: ${s.dark.join(', ') || 'none'}, expected ${c.shards.join(', ') || 'none'}`); }
  return out;
};
