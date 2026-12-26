// The restaurant door (TASK-038): who comes, who is called, who gets which waiter, whose order is lost. Pure and deterministic; no positions, no React.
// Guests wait in ten columns. Before the host they run to the one waiter: it holds a few orders, everything above that is lost and the guest leaves.
// With the host every guest goes to the host first, and the host sends them round: waiter 1, 2, 3, 1, 2, 3 …  When the host is gone, time stops for everybody on the way.
export const COLS = 10;
/** front guests are called from the middle outwards */
const CALL_ORDER = [4, 5, 3, 6, 2, 7, 1, 8, 0, 9];
/** the one waiter of the beginning stands in the middle (0 = left, 1 = middle, 2 = right) */
export const FIRST = 1;
/** frames: walk in · run to the waiter · leave · host steps in, crowd steps back · walk to the host · with the host · from the host to the waiter; `service`: one order; `capacity`: orders a waiter can hold */
export const TIMES = { enter: 36, run: 26, leave: 46, settle: 38, toHost: 30, atHost: 8, toWaiter: 84, service: 30, capacity: 4, opening: 74, gap: 0.95 } as const;

export type HostEvent =
  | { kind: 'open'; at: number; guests: number }
  | { kind: 'rush'; at: number; every: number }
  | { kind: 'wave'; at: number; /** up to this many wait (default: as many as at the start) */ to?: number }
  | { kind: 'grow'; at: number }
  | { kind: 'host'; at: number; every: number }
  | { kind: 'dark'; at: number };
export type Guest = {
  id: number; col: number;
  /** starts to walk in; stands in the crowd at born + enter */
  born: number;
  /** when the guests in front of this one in the same column are called */
  ahead: number[];
  calledAt?: number; via?: 'waiter' | 'host'; atHost?: number; waiter?: number; arrive?: number;
  /** waiting = still in the crowd or on the way to the host · stopped = sent by the host, but the host went dark before they got there */
  outcome: 'waiting' | 'served' | 'lost' | 'stopped';
  /** which side a lost guest leaves by */
  side: -1 | 1;
};
export type HostSim = { guests: Guest[]; growAt: number; hostAt: number; darkAt: number; full: Array<{ from: number; to: number }>; problems: string[] };

export function simulateHost(events: HostEvent[], total: number): HostSim {
  const at = (k: HostEvent['kind']) => events.find((e) => e.kind === k)?.at ?? Infinity, problems: string[] = [];
  const open = events.find((e) => e.kind === 'open') as Extract<HostEvent, { kind: 'open' }> | undefined, host = events.find((e) => e.kind === 'host') as Extract<HostEvent, { kind: 'host' }> | undefined;
  const growAt = at('grow'), hostAt = at('host'), darkAt = at('dark'), guests: Guest[] = [], line: Guest[][] = Array.from({ length: COLS }, () => []);
  for (const k of ['open', 'grow', 'host', 'dark'] as const) if (events.filter((e) => e.kind === k).length > 1) problems.push(`more than one "${k}"`);
  if (!open) problems.push('it needs an "open" (how many guests)');
  if (host && hostAt < growAt) problems.push(`the host comes (f${hostAt}) before there are more waiters (f${growAt}): "grow" first`);
  if (darkAt < hostAt) problems.push(`the host goes dark (f${darkAt}) before it is there (f${hostAt})`);
  const add = (born: number, col: number) => { const g: Guest = { id: guests.length, col, born, ahead: line[col].map((x) => x.calledAt ?? Infinity), outcome: 'waiting', side: 1 }; guests.push(g); line[col].push(g); };
  if (open) for (let i = 0; i < open.guests; i++) add(open.at - TIMES.opening + i * TIMES.gap, CALL_ORDER[i % COLS]);

  // everything that happens, in order of time
  const rush = events.filter((e): e is Extract<HostEvent, { kind: 'rush' }> => e.kind === 'rush').sort((a, b) => a.at - b.at), steps: Array<{ t: number; kind: 'wave' | 'rush' | 'host'; to?: number }> = events.filter((e): e is Extract<HostEvent, { kind: 'wave' }> => e.kind === 'wave').map((e) => ({ t: e.at, kind: 'wave' as const, to: e.to }));
  rush.forEach((r, i) => { const until = Math.min(rush[i + 1]?.at ?? Infinity, growAt - TIMES.run, hostAt, total);   // nobody is on the way when the new waiters come
    for (let t = r.at; t < until; t += r.every) steps.push({ t, kind: 'rush' }); });
  if (host) for (let t = host.at + TIMES.settle; t < Math.min(darkAt, total); t += host.every) steps.push({ t, kind: 'host' });
  steps.sort((a, b) => a.t - b.t);
  let turn = 0, sent = 0, lost = 0;
  const done: number[] = [], waiting = (c: number) => line[c].filter((g) => g.calledAt === undefined);
  const next = (t: number): Guest | undefined => { for (let k = 0; k < COLS; k++) { const c = CALL_ORDER[(turn + k) % COLS], g = waiting(c)[0]; if (g && g.born + TIMES.enter <= t) { turn = (turn + k + 1) % COLS; return g; } } return undefined; };
  for (const s of steps) {
    if (s.kind === 'wave') {
      const missing = (s.to ?? open?.guests ?? 0) - guests.filter((g) => g.calledAt === undefined).length;
      for (let i = 0; i < missing; i++) add(s.t + i * TIMES.gap, CALL_ORDER.reduce((best, c) => (waiting(c).length < waiting(best).length ? c : best), CALL_ORDER[0]));
      continue;
    }
    const g = next(s.t);
    if (!g) { problems.push(`nobody is left to call at f${Math.round(s.t)}`); break; }
    g.calledAt = s.t;
    if (s.kind === 'rush') {
      g.via = 'waiter'; g.waiter = FIRST; g.arrive = s.t + TIMES.run;
      if (done.filter((d) => d > g.arrive!).length < TIMES.capacity) { g.outcome = 'served'; done.push(Math.max(g.arrive, done[done.length - 1] ?? 0) + TIMES.service); }
      else { g.outcome = 'lost'; g.side = lost++ % 2 ? 1 : -1; }
    } else {
      g.via = 'host'; g.atHost = s.t + TIMES.toHost;
      if (g.atHost > darkAt) continue;                                      // the host is gone before this guest gets there
      g.waiter = sent++ % 3; g.arrive = g.atHost + TIMES.atHost + TIMES.toWaiter; g.outcome = g.arrive <= darkAt ? 'served' : 'stopped';
    }
  }
  // the call times of the guests in front are known only now
  for (const c of line) c.forEach((g, i) => { g.ahead = c.slice(0, i).map((x) => x.calledAt ?? Infinity); });
  const first = guests.filter((g) => g.outcome === 'lost').map((g) => g.arrive!), full = first.length ? [{ from: first[0], to: first[first.length - 1] + TIMES.service }] : [];
  return { guests, growAt, hostAt, darkAt, full, problems };
}

/** what has happened up to frame f. `before` = without a host, `since` = with the host: guests per waiter (left, middle, right) */
export const countAt = (s: HostSim, f: number) => {
  const c = { waiting: 0, lost: 0, before: [0, 0, 0], since: [0, 0, 0] };
  for (const g of s.guests) {
    if (g.born + TIMES.enter <= f && (g.calledAt === undefined || g.calledAt > f)) c.waiting++;
    if (g.outcome === 'lost' && g.arrive! <= f) c.lost++;
    if (g.outcome === 'served' && g.arrive! <= f) c[g.via === 'host' ? 'since' : 'before'][g.waiter!]++;
  }
  return c;
};

/** story checks (`expect:`): each one pins a sentence of the voice to the simulation */
export type HostExpect = { guests?: Array<{ at: number; count: number }>; one_waiter?: Array<{ at: number; lost: number }>; even?: Array<{ at: number; each: number }>; closed?: Array<{ at: number }> };
export const checkHost = (s: HostSim, ex: HostExpect, total: number): string[] => {
  const out: string[] = [], bad = (m: string) => out.push(`STORY CHECK failed: ${m}`);
  for (const c of ex.guests ?? []) { const n = countAt(s, c.at).waiting; if (n !== c.count) bad(`${n} guests wait at f${c.at}, expected ${c.count}`); }
  for (const c of ex.one_waiter ?? []) {
    const n = countAt(s, c.at);
    if (n.since.some(Boolean) || s.hostAt <= c.at) bad(`at f${c.at} there is a host already`);
    if (!n.before[FIRST] || n.before.some((v, i) => i !== FIRST && v)) bad(`without a host the waiters have ${n.before.join(' / ')} guests at f${c.at}, expected all of them at the middle one`);
    if (n.lost < c.lost) bad(`${n.lost} orders are lost at f${c.at}, expected at least ${c.lost}`);
  }
  for (const c of ex.even ?? []) {
    const n = countAt(s, c.at).since, late = s.guests.filter((g) => g.outcome === 'lost' && g.calledAt! >= s.hostAt).length, past = s.guests.filter((g) => (g.calledAt ?? -1) >= s.hostAt && g.arrive !== undefined && !(g.atHost! < g.arrive)).length;
    if (Math.max(...n) - Math.min(...n) > 1) bad(`the waiters have ${n.join(' / ')} guests at f${c.at}: more than 1 apart`);
    if (Math.min(...n) < c.each) bad(`the waiters have ${n.join(' / ')} guests at f${c.at}, expected at least ${c.each} each`);
    if (late) bad(`${late} guests are lost although the host is there`);
    if (past) bad(`${past} guests reach a waiter without meeting the host`);
  }
  for (const c of ex.closed ?? []) {
    if (c.at < s.darkAt) bad(`the host is still there at f${c.at}`);
    const a = countAt(s, c.at), b = countAt(s, total);
    if (a.since.join() !== b.since.join() || a.before.join() !== b.before.join()) bad(`guests still reach a waiter after f${c.at}: ${a.since.join(' / ')} → ${b.since.join(' / ')}`);
  }
  return out;
};
