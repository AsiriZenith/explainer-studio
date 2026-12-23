// Replication simulation (TASK-035, EP04): pure, deterministic, in scene frames. One primary and two replicas; this file decides which database holds which
// order at every frame, when the primary says "saved", and who is in charge. The view (custom/ReplicaFlow.tsx) only DRAWS these states and moves.
//
//   write      app → a primary; the row is there on arrival, then one copy travels to every replica that can be reached
//              ack `async`: "saved" at once · `sync`: after a reply from EVERY replica · `one`: after the first reply
//   read       app → any database: is the order there at that moment?
//   quiet      a replica stops answering (copies are not stored, no reply) · crash: a machine dies · cut / heal: the network between `p` and the other two
//   vote       machines say yes to a candidate · fence: a primary is shut out · promote: a replica becomes a primary · catchup: a replica copies what it misses
//   delete_all empties the primary; the replicas copy that too · reset: back to the start (or to the state right after event `to`)
export type NodeId = 'p' | 'r1' | 'r2';
export const NODES: NodeId[] = ['p', 'r1', 'r2'];
export type AckMode = 'async' | 'sync' | 'one';
export type Row = { n: number; value?: string };
type Arrive = Partial<Record<NodeId, number>>;
export type RepEvent = { id: string; at: number } & (
  | { kind: 'write'; n: number; value?: string; to?: NodeId; ack: AckMode; /** frame at which the copy lands on a replica (default: as fast as it can) */ arrive?: Arrive }
  | { kind: 'read'; from: NodeId; n: number }
  | { kind: 'ping'; from: NodeId; to: NodeId }
  | { kind: 'quiet' | 'crash' | 'promote' | 'fence' | 'catchup'; node: NodeId }
  | { kind: 'vote'; node: NodeId; voters: NodeId[] }
  | { kind: 'cut' | 'heal' }
  | { kind: 'delete_all'; arrive?: Arrive }
  | { kind: 'reset'; to?: string; text?: string }
);
export type Place = 'app' | NodeId;
export type MoveKind = 'write' | 'copy' | 'ack' | 'saved' | 'read' | 'answer' | 'ping' | 'vote' | 'delete';
/** one token that travels from `a` (frame t0) to `b` (frame t1); `end` < t1 when a reset wipes it on the way; `ok: false` = it finds nobody / nothing */
export type Move = { ev: string; kind: MoveKind; a: Place; b: Place; t0: number; t1: number; end: number; n?: number; value?: string; ok: boolean };
export type NodeState = { rows: Row[]; role: 'primary' | 'replica' | 'out'; alive: boolean; quiet: boolean };
export type RepState = { nodes: Record<NodeId, NodeState>; cut: boolean; votes: NodeId[] };
export type RepStep = { at: number; cause: string; state: RepState };
export type SavedFact = { /** the frame the primary says it */ at: number; /** the app hears it */ shownAt: number; /** replicas that had the row at that moment */ copies: number };
export type RepSim = {
  steps: RepStep[]; moves: Move[];
  saved: Record<string, SavedFact>;
  reads: Record<string, { at: number; shownAt: number; found: boolean }>;
  problems: string[];
};
export type RepInput = { init: Record<NodeId, number>; events: RepEvent[] };

export const HOP = { app: 20, copy: 24, ack: 18, ping: 26, vote: 20 } as const;
/** frames between two rows of a catch-up */
export const CATCHUP_STEP = 12;

const range = (k: number): Row[] => Array.from({ length: k }, (_, i) => ({ n: i + 1 }));
const clone = (s: RepState): RepState => ({ cut: s.cut, votes: [...s.votes], nodes: Object.fromEntries(NODES.map((id) => [id, { ...s.nodes[id], rows: [...s.nodes[id].rows] }])) as RepState['nodes'] });
/** can two machines talk? the cut isolates the machine `p` from the other two (the app reaches both sides) */
export const canReach = (s: RepState, a: NodeId, b: NodeId): boolean => s.nodes[a].alive && s.nodes[b].alive && !(s.cut && (a === 'p') !== (b === 'p'));
export const primariesOf = (s: RepState): NodeId[] => NODES.filter((id) => s.nodes[id].alive && s.nodes[id].role === 'primary');
/** the replicas that `src` sends its changes to */
export const followersOf = (s: RepState, src: NodeId): NodeId[] => NODES.filter((id) => id !== src && s.nodes[id].role === 'replica' && s.nodes[id].alive && !(s.cut && (id === 'p') !== (src === 'p')));

export const simulateReplication = (input: RepInput): RepSim => {
  const start: RepState = { cut: false, votes: [], nodes: Object.fromEntries(NODES.map((id) => [id, { rows: range(input.init[id]), role: id === 'p' ? 'primary' : 'replica', alive: true, quiet: false }])) as RepState['nodes'] };
  let s = clone(start);
  const steps: RepStep[] = [{ at: -100000, cause: 'start', state: clone(start) }];
  const moves: Move[] = [], problems: string[] = [];
  const saved: RepSim['saved'] = {}, reads: RepSim['reads'] = {};
  const after: Record<string, RepState> = {};
  type Job = { t: number; seq: number; epoch: number; run: () => void };
  const jobs: Job[] = [];
  let seq = 0, epoch = 0;
  const later = (t: number, run: () => void, ep = epoch) => { jobs.push({ t, seq: seq++, epoch: ep, run }); };
  const mark = (t: number, cause: string) => steps.push({ at: t, cause, state: clone(s) });
  const move = (m: Omit<Move, 'end'>): Move => { const x = { ...m, end: m.t1 }; moves.push(x); return x; };
  const put = (id: NodeId, row: Row) => { const n = s.nodes[id]; if (!n.rows.some((r) => r.n === row.n)) n.rows = [...n.rows, row].sort((a, b) => a.n - b.n); };

  /** one change (a row, or "delete all") leaves `src` for its followers */
  const spread = (ev: string, src: NodeId, t: number, arrive: Arrive | undefined, change: { row?: Row }, onStored?: (id: NodeId, t: number) => void) => {
    for (const id of followersOf(s, src)) {
      const land = arrive?.[id] ?? t + HOP.copy, leave = land - HOP.copy;
      if (leave < t) { problems.push(`event ${ev}: the copy lands on ${id} at f${land}, but it can only leave ${src} at f${t} (earliest landing f${t + HOP.copy})`); continue; }
      later(leave, () => {
        if (!canReach(s, src, id)) return;                         // the source died (or was cut off) before it could send the copy
        const m = move({ ev, kind: change.row ? 'copy' : 'delete', a: src, b: id, t0: leave, t1: land, ...(change.row ?? {}), ok: !s.nodes[id].quiet });
        later(land, () => {
          if (!canReach(s, src, id) || s.nodes[id].quiet) { m.ok = false; return; }
          if (change.row) put(id, change.row); else s.nodes[id].rows = [];
          mark(land, ev); onStored?.(id, land);
        });
      });
    }
  };

  const runEvent = (e: RepEvent) => {
    const t = e.at;
    switch (e.kind) {
      case 'write': {
        const to = e.to ?? primariesOf(s)[0];
        if (!to) { problems.push(`event ${e.id}: no primary to write to`); break; }
        const land = t + HOP.app, row: Row = { n: e.n, ...(e.value ? { value: e.value } : {}) };
        const m = move({ ev: e.id, kind: 'write', a: 'app', b: to, t0: t, t1: land, ...row, ok: true });
        later(land, () => {
          const nd = s.nodes[to];
          if (!nd.alive || nd.role !== 'primary') { m.ok = false; problems.push(`event ${e.id}: ${to} is not a living primary, it cannot take a write`); return; }
          put(to, row); mark(land, e.id);
          const need = e.ack === 'async' ? 0 : e.ack === 'one' ? 1 : followersOf(s, to).length;
          let got = 0;
          const say = (at: number) => {
            if (saved[e.id] || !s.nodes[to].alive) return;
            saved[e.id] = { at, shownAt: at + HOP.app, copies: NODES.filter((id) => id !== to && s.nodes[id].rows.some((r) => r.n === row.n && r.value === row.value)).length };
            move({ ev: e.id, kind: 'saved', a: to, b: 'app', t0: at, t1: at + HOP.app, n: e.n, ok: true });
          };
          spread(e.id, to, land, e.arrive, { row }, e.ack === 'async' ? undefined : (id, at) => {
            move({ ev: e.id, kind: 'ack', a: id, b: to, t0: at, t1: at + HOP.ack, n: e.n, ok: true });
            later(at + HOP.ack, () => { got++; if (got === need) say(at + HOP.ack); });
          });
          if (need === 0) say(land);
        });
        break;
      }
      case 'read': {
        const land = t + HOP.app;
        const m = move({ ev: e.id, kind: 'read', a: 'app', b: e.from, t0: t, t1: land, n: e.n, ok: true });
        later(land, () => {
          if (!s.nodes[e.from].alive) { m.ok = false; problems.push(`event ${e.id}: reads from ${e.from}, which is dead`); return; }
          const found = s.nodes[e.from].rows.some((r) => r.n === e.n);
          reads[e.id] = { at: land, shownAt: land + HOP.app, found };
          move({ ev: e.id, kind: 'answer', a: e.from, b: 'app', t0: land, t1: land + HOP.app, n: e.n, ok: found });
        });
        break;
      }
      case 'ping': {
        const m = move({ ev: e.id, kind: 'ping', a: e.from, b: e.to, t0: t, t1: t + HOP.ping, ok: true });
        later(t + HOP.ping, () => { m.ok = canReach(s, e.from, e.to); if (m.ok) move({ ev: e.id, kind: 'ack', a: e.to, b: e.from, t0: t + HOP.ping, t1: t + 2 * HOP.ping, ok: true }); });
        break;
      }
      case 'quiet': s.nodes[e.node].quiet = true; mark(t, e.id); break;
      case 'crash': s.nodes[e.node].alive = false; mark(t, e.id); break;
      case 'fence': s.nodes[e.node].role = 'out'; mark(t, e.id); break;
      case 'promote': s.nodes[e.node].role = 'primary'; s.votes = []; mark(t, e.id); break;
      case 'vote':
        for (const v of e.voters) {
          if (v !== e.node) { if (!canReach(s, v, e.node)) { problems.push(`event ${e.id}: ${v} cannot reach ${e.node}, so it cannot vote for it`); continue; } move({ ev: e.id, kind: 'vote', a: v, b: e.node, t0: t, t1: t + HOP.vote, ok: true }); }
          later(v === e.node ? t : t + HOP.vote, () => { s.votes = [...s.votes, v]; mark(v === e.node ? t : t + HOP.vote, e.id); });
        }
        break;
      case 'cut': s.cut = true; mark(t, e.id); break;
      // a machine that was shut out comes back as a replica, never as a primary
      case 'heal': s.cut = false; for (const id of NODES) if (s.nodes[id].role === 'out') s.nodes[id].role = 'replica'; mark(t, e.id); break;
      case 'catchup': {
        const src = primariesOf(s).find((x) => x !== e.node && canReach(s, x, e.node));
        if (!src) { problems.push(`event ${e.id}: ${e.node} has no primary to copy from`); break; }
        const missing = s.nodes[src].rows.filter((r) => !s.nodes[e.node].rows.some((q) => q.n === r.n));
        missing.forEach((row, i) => {
          const t0 = t + i * CATCHUP_STEP, t1 = t0 + HOP.copy;
          move({ ev: e.id, kind: 'copy', a: src, b: e.node, t0, t1, ...row, ok: true });
          later(t1, () => { put(e.node, row); mark(t1, e.id); });
        });
        break;
      }
      case 'delete_all': {
        const to = primariesOf(s)[0], land = t + HOP.app;
        if (!to) { problems.push(`event ${e.id}: no primary`); break; }
        move({ ev: e.id, kind: 'delete', a: 'app', b: to, t0: t, t1: land, ok: true });
        later(land, () => { s.nodes[to].rows = []; mark(land, e.id); spread(e.id, to, land, e.arrive, {}); });
        break;
      }
      case 'reset': {
        if (e.to && !after[e.to]) problems.push(`event ${e.id}: there is no earlier event "${e.to}" to go back to`);
        epoch++;
        for (const m of moves) m.end = Math.min(m.end, t);
        s = clone(e.to && after[e.to] ? after[e.to] : start); mark(t, e.id);
        break;
      }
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
  return { steps, moves, saved, reads, problems };
};

export const stepIndexAt = (sim: RepSim, f: number): number => { let k = 0; for (let i = 1; i < sim.steps.length; i++) if (sim.steps[i].at <= f) k = i; else break; return k; };
export const stateAt = (sim: RepSim, f: number): RepState => sim.steps[stepIndexAt(sim, f)].state;
/** the frame since which `test` has given the value it has at `f` (negative = from the start; a scene may also begin with events before its first frame) */
export const sinceAt = (sim: RepSim, f: number, test: (s: RepState) => boolean): { now: boolean; since: number } => {
  let k = stepIndexAt(sim, f);
  const now = test(sim.steps[k].state);
  while (k > 0 && test(sim.steps[k - 1].state) === now) k--;
  return { now, since: sim.steps[k].at };
};
/** "1-9", "none", or a list with a gap ("1-8,10") */
export const rowsText = (rows: Row[]): string => {
  if (!rows.length) return 'none';
  const out: string[] = [];
  for (let i = 0; i < rows.length;) { let j = i; while (j + 1 < rows.length && rows[j + 1].n === rows[j].n + 1) j++; out.push(i === j ? `${rows[i].n}` : `${rows[i].n}-${rows[j].n}`); i = j + 1; }
  return out.join(',');
};
