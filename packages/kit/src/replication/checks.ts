// Story checks for ReplicaFlow scenes (TASK-035): `expect:` fails the build when the picture would teach something wrong. All frames are scene frames.
//   rows{node, orders, at}            the orders a database holds at that moment, written "1-9", "1-8,10" or "none"
//   read{event, found}                was the order there for that read?
//   saved{event, is, copies?}         did the primary (ever) say "saved" for that write, and how many replicas had the row at that moment?
//   primaries{count, from, to?}       number of living primaries at `from` (or in every state from `from` to `to`)
//   values{node, order, value, at}    what an order says on that database ("shoe" / "hat")
import { primariesOf, rowsText, stateAt, stepIndexAt, type NodeId, type RepSim } from './simulate';

export type RepExpect = {
  rows?: Array<{ node: NodeId; orders: string; at: number }>;
  read?: Array<{ event: string; found: boolean }>;
  saved?: Array<{ event: string; is: boolean; copies?: number }>;
  primaries?: Array<{ count: number; from: number; to?: number }>;
  values?: Array<{ node: NodeId; order: number; value: string; at: number }>;
};

export const checkReplication = (sim: RepSim, ex: RepExpect): string[] => {
  const out: string[] = [];
  const bad = (m: string) => out.push(`STORY CHECK failed: ${m}`);
  for (const c of ex.rows ?? []) { const got = rowsText(stateAt(sim, c.at).nodes[c.node].rows); if (got !== c.orders) bad(`at f${c.at} ${c.node} holds ${got}, expected ${c.orders}`); }
  for (const c of ex.read ?? []) { const r = sim.reads[c.event]; if (!r) bad(`no read "${c.event}"`); else if (r.found !== c.found) bad(`read "${c.event}" ${r.found ? 'finds' : 'does not find'} the order, expected ${c.found ? 'found' : 'not there'}`); }
  for (const c of ex.saved ?? []) {
    const s = sim.saved[c.event];
    if (!!s !== c.is) bad(`write "${c.event}" is ${s ? `saved at f${s.at}` : 'never saved'}, expected ${c.is ? 'saved' : 'never saved'}`);
    else if (s && c.copies !== undefined && s.copies !== c.copies) bad(`write "${c.event}" is saved with ${s.copies} copies on replicas, expected ${c.copies}`);
  }
  for (const c of ex.primaries ?? []) for (let k = stepIndexAt(sim, c.from); k <= stepIndexAt(sim, c.to ?? c.from); k++) {
    const n = primariesOf(sim.steps[k].state).length;
    if (n !== c.count) bad(`${n} primaries after "${sim.steps[k].cause}" (f${sim.steps[k].at}), expected ${c.count}`);
  }
  for (const c of ex.values ?? []) { const v = stateAt(sim, c.at).nodes[c.node].rows.find((r) => r.n === c.order)?.value; if (v !== c.value) bad(`at f${c.at} order ${c.order} on ${c.node} is ${v ?? 'nothing'}, expected ${c.value}`); }
  return out;
};
