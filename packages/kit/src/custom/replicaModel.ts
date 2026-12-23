// ReplicaFlow model (TASK-035, EP04): resolved props (frames) → what the view draws. Pure. Rows, "saved", roles and tokens come from replication/simulate.ts.
import { canReach, followersOf, NODES, primariesOf, simulateReplication, sinceAt, stateAt, type NodeId, type RepEvent, type RepSim, type RepState } from '../replication';
import type { CornerPill } from '../pills/CornerPills';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import type { ActivityWindow } from './timeline';

export type ReplicaFlowProps = {
  /** how many orders (1..n) each database holds at the start */
  init: Record<NodeId, number>;
  events: RepEvent[];
  /** kitchen-table words: the classroom names on the cards for a while */
  names?: { at: number; until: number };
  /** "1-9" at the right of the card titles */
  rangesAt?: number;
  /** a stream of small read dots */
  traffic: Array<{ at: number; until: number; to: NodeId[]; every: number }>;
  /** big number top right */
  rates: Array<{ at: number; text: string; unit: string; note?: string }>;
  ratesUntil?: number;
  /** the App box is a page ("my orders"): it shows what the last read with `page` found */
  page?: { title: string; at: number; reads: string[]; until?: number };
  /** the App box shows "saved ✓" / "waiting…" for the last write */
  showSaved: boolean;
  steps: Array<{ no: number; text: string; at: number }>;
  stepsUntil?: number;
  backup?: { at: number; rows: number };
  facts: Array<{ from: string; to: string; at: number }>;
  /** a small label above the write arrow ("what if…") */
  label?: { text: string; at: number; until: number };
  /** dim everything but these machines */
  focus: Array<{ nodes: NodeId[] | 'all'; at: number }>;
  /** a white ring: one beat, or held until `until` */
  pulses: Array<{ at: number; until?: number; part: NodeId | 'app' | 'backup'; order?: number }>;
  question?: { at: number; until: number };
  pills: CornerPill[]; tags: MemoryTag[]; chips: NameChip[];
};
export type ReplicaModel = { p: ReplicaFlowProps; sim: RepSim };
export const RESET_CHIP = 100;

export const buildReplica = (p: ReplicaFlowProps): ReplicaModel => ({ p, sim: simulateReplication({ init: p.init, events: p.events }) });

export type CardInfo = { title: string; tone: 'primary' | 'replica' | 'dead' | 'out'; tag?: string };
/** the name on a card follows its role: the "Primary" label moves with the job */
export const cardInfo = (s: RepState, id: NodeId): CardInfo => {
  const n = s.nodes[id];
  if (!n.alive) return { title: 'Old primary', tone: 'dead', tag: 'dead' };
  if (n.role === 'out') return { title: 'Old primary', tone: 'out', tag: 'shut out' };
  if (n.role === 'primary') return { title: 'Primary', tone: 'primary' };
  return { title: id === 'p' ? 'Replica' : id === 'r1' ? 'Replica 1' : 'Replica 2', tone: 'replica' };
};

/** a lane is drawn while it is in use: writes go to every living primary, copies go from a primary to the replicas it can reach */
export const writeLane = (id: NodeId) => (s: RepState) => s.nodes[id].alive && s.nodes[id].role === 'primary';
export const copyLane = (a: NodeId, b: NodeId) => (s: RepState) => primariesOf(s).includes(a) && followersOf(s, a).includes(b) && canReach(s, a, b);
export const COPY_PAIRS: Array<[NodeId, NodeId]> = [['p', 'r1'], ['p', 'r2'], ['r1', 'r2'], ['r1', 'p']];

export type Cell = { n: number; state: 'has' | 'missing' | 'empty'; value?: string; since: number; conflict: boolean };
/** the ten order cells of one database: there, missing (another database has it: a dashed gap), or not used yet */
export const cellsAt = (sim: RepSim, id: NodeId, f: number, slots = 10): Cell[] => {
  const s = stateAt(sim, f);
  return Array.from({ length: slots }, (_, i) => {
    const n = i + 1;
    const row = s.nodes[id].rows.find((r) => r.n === n);
    const others = NODES.filter((x) => x !== id).map((x) => s.nodes[x].rows.find((r) => r.n === n)).filter((r) => r !== undefined);
    const { since } = sinceAt(sim, f, (q) => q.nodes[id].rows.some((r) => r.n === n));
    return { n, state: row ? 'has' : others.length ? 'missing' : 'empty', ...(row?.value ? { value: row.value } : {}), since, conflict: !!row?.value && others.some((r) => r!.value !== undefined && r!.value !== row.value) };
  });
};

/** the write the App box talks about: the last one since the last reset */
export const appStatus = (m: ReplicaModel, f: number): { n: number; saved: boolean; since: number } | null => {
  const evs = m.p.events.filter((e) => e.at <= f && (e.kind === 'write' || e.kind === 'reset' || e.kind === 'delete_all')).sort((a, b) => a.at - b.at);
  const e = evs[evs.length - 1];
  if (!e || e.kind !== 'write') return null;
  const s = m.sim.saved[e.id];
  return s && f >= s.shownAt ? { n: e.n, saved: true, since: s.shownAt } : { n: e.n, saved: false, since: e.at };
};
export const pageAt = (m: ReplicaModel, f: number): { found: boolean; since: number; n: number } | null => {
  const reset = Math.max(-1, ...m.p.events.filter((e) => e.kind === 'reset' && e.at <= f).map((e) => e.at));
  const rs = (m.p.page?.reads ?? []).map((id) => ({ e: m.p.events.find((x) => x.id === id), r: m.sim.reads[id] })).filter((x) => x.r && x.r.shownAt <= f && x.e!.at > reset).sort((a, b) => a.r.shownAt - b.r.shownAt);
  const last = rs[rs.length - 1];
  return last && last.e?.kind === 'read' ? { found: last.r.found, since: last.r.shownAt, n: last.e.n } : null;
};

export const replicaProblems = (m: ReplicaModel): string[] => {
  const { p, sim } = m, out = sim.problems.map((x) => `ReplicaFlow ${x}`);
  const ids = p.events.map((e) => e.id);
  if (new Set(ids).size !== ids.length) out.push('ReplicaFlow: duplicate event id');
  for (const id of p.page?.reads ?? []) if (p.events.find((e) => e.id === id)?.kind !== 'read') out.push(`ReplicaFlow page: "${id}" is not a read event`);
  p.steps.forEach((s, i) => { if (i && s.at <= p.steps[i - 1].at) out.push(`ReplicaFlow: step ${s.no} lands before step ${p.steps[i - 1].no}`); });
  return [...out, ...bandProblems('ReplicaFlow', p.tags, p.chips)];
};

export const replicaWindows = (p: ReplicaFlowProps): ActivityWindow[] => {
  const { sim } = buildReplica(p), w: ActivityWindow[] = [];
  const add = (at: number | undefined, d: number) => { if (at !== undefined && at >= 0) w.push({ from: at, to: at + d }); };
  for (const x of sim.moves) w.push({ from: x.t0, to: x.end });
  for (const x of sim.steps) add(x.at, 18);
  for (const x of p.traffic) w.push({ from: x.at, to: x.until });
  for (const x of p.rates) add(x.at, 20);
  if (p.names) { add(p.names.at, 16); add(p.names.until, 12); }
  add(p.rangesAt, 16); add(p.ratesUntil, 12);
  if (p.page) { add(p.page.at, 16); add(p.page.until, 12); }
  for (const x of p.steps) add(x.at, 18);
  if (p.backup) add(p.backup.at, 18);
  for (const x of p.facts) add(x.at, 18);
  if (p.label) add(p.label.at, 16);
  for (const x of p.focus) add(x.at, 16);
  for (const x of p.pulses) add(x.at, 40);
  if (p.question) add(p.question.at, 20);
  for (const x of p.pills) { add(x.at, 14); add(x.until, 12); }
  for (const x of p.tags) add(x.at, 24);
  for (const x of p.chips) add(x.at, 18);
  return w.sort((a, b) => a.from - b.from);
};
