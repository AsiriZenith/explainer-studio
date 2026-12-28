// Services simulation (TASK-039, EP06): pure, deterministic, in scene frames. Four services, each with its own data, and messages that travel between them. This file decides what
// arrives, who knows what, what Payment has charged and how much every server carries; the view (custom/ServiceMap.tsx) only DRAWS these states and packets.
//
//   send        one message. `as: request` (the sender now waits for an answer) | `answer` | `news` (the receiver learns the sender's version of the order).
//               `lost` = it breaks on the way and never arrives · `pay` = Payment books this amount · `key` = the number of the payment: a key Payment has seen is not charged again
//   order       an order goes as far as it can: phone → Order → Payment → Order → Restaurant → Order → Delivery. A service that is down takes nothing: the order stops in front of it
//   wait        the sender waits until this frame; without an answer it is then a timeout
//   crash / slow / recover   one service
//   traffic     so many requests a second reach the servers inside Order · server_down: one of them dies, the others share everything
//   pile        requests that wait for a slow Payment: each keeps one slot inside Order · release: the timeout frees slots
//   learn       a service has its own version of the order (0 = the old one)
//   reset       back to the start (or to the state right after event `to`); what is still on its way is wiped
export const SVCS = ['order', 'payment', 'restaurant', 'delivery'] as const;
export type Svc = (typeof SVCS)[number];
export type Place = 'phone' | Svc;
export type PacketAs = 'request' | 'answer' | 'news';
export type ServiceEvent = { id: string; at: number } & (
  | { kind: 'send'; from: Place; to: Place; text: string; as?: PacketAs; key?: string; pay?: number; lost?: boolean; /** where it breaks, 0…1 */ where?: number; landAt?: number; label?: string; until?: number }
  | { kind: 'order'; n: number; hop?: number }
  | { kind: 'wait'; service: Svc; until: number }
  | { kind: 'crash' | 'slow' | 'recover'; service: Svc }
  | { kind: 'traffic'; rps: number; servers: number; safe: number }
  | { kind: 'server_down'; server: number }
  | { kind: 'pile'; every: number; count: number; slots: number }
  | { kind: 'release'; count: number; every?: number }
  | { kind: 'learn'; service: Svc; version: number }
  | { kind: 'reset'; to?: string; text?: string }
);
/** one packet from a (t0) to b (t1). fate: `ok` arrives · `lost` breaks at `breakAt` · `stuck` nobody takes it: it stays in front of the service until `end` */
export type Packet = { ev: string; as: PacketAs; a: Place; b: Place; t0: number; t1: number; end: number; text: string; key?: string; fate: 'ok' | 'lost' | 'stuck'; breakAt?: number; where: number; label?: string };
export type PayRecord = { key: string; amount: number; at: number };
export type ServiceState = {
  down: Svc[]; slow: Svc[];
  /** how many requests each service has really received */
  got: Record<Svc, number>;
  /** the last answer each place received (undefined = it knows nothing) */
  answer: Partial<Record<Place, string>>;
  waiting: Place[]; timedOut: Place[];
  /** Payment's own list */
  records: PayRecord[];
  /** a key that came again: found in the list, not charged */
  again?: { key: string; at: number };
  version: Record<Svc, number>;
  rps: number; safe: number; servers: boolean[];
  slots: number; held: number; turnedAway: number;
  /** orders that got past Payment */
  passed: number;
};
export type ServiceStep = { at: number; cause: string; state: ServiceState };
export type ServiceSim = { steps: ServiceStep[]; packets: Packet[]; problems: string[] };
export const HOP = { near: 20, far: 34 } as const;
export const hopOf = (a: Place, b: Place): number => (a === 'phone' || b === 'phone' ? HOP.near : HOP.far);
export const ORDER_PATH: Place[] = ['phone', 'order', 'payment', 'order', 'restaurant', 'order', 'delivery'];

export const emptyState = (): ServiceState => ({ down: [], slow: [], got: { order: 0, payment: 0, restaurant: 0, delivery: 0 }, answer: {}, waiting: [], timedOut: [], records: [], version: { order: 0, payment: 0, restaurant: 0, delivery: 0 }, rps: 0, safe: 0, servers: [], slots: 0, held: 0, turnedAway: 0, passed: 0 });
const clone = (s: ServiceState): ServiceState => ({ ...s, down: [...s.down], slow: [...s.slow], got: { ...s.got }, answer: { ...s.answer }, waiting: [...s.waiting], timedOut: [...s.timedOut], records: s.records.map((r) => ({ ...r })), version: { ...s.version }, servers: [...s.servers] });
export const totalOf = (s: ServiceState): number => s.records.reduce((a, r) => a + r.amount, 0);
/** requests a second on every server: the living ones share everything */
export const loadsOf = (s: ServiceState): number[] => { const n = s.servers.filter(Boolean).length; return s.servers.map((up) => (up && n ? s.rps / n : 0)); };

export const simulateServices = (events: ServiceEvent[]): ServiceSim => {
  let s = emptyState();
  const steps: ServiceStep[] = [{ at: -100000, cause: 'start', state: clone(s) }], packets: Packet[] = [], problems: string[] = [], after: Record<string, ServiceState> = {};
  type Job = { t: number; seq: number; epoch: number; run: () => void };
  const jobs: Job[] = [];
  let seq = 0, epoch = 0;
  const later = (t: number, run: () => void) => { jobs.push({ t, seq: seq++, epoch, run }); };
  const mark = (t: number, cause: string) => steps.push({ at: t, cause, state: clone(s) });
  const bad = (id: string, m: string) => problems.push(`event ${id}: ${m}`);
  const without = <T,>(xs: T[], x: T) => xs.filter((y) => y !== x);
  const isDown = (p: Place) => p !== 'phone' && s.down.includes(p);

  const orderLeg = (id: string, n: number, i: number, t: number, hop?: number) => {
    const a = ORDER_PATH[i], b = ORDER_PATH[i + 1];
    if (!b) return;
    const t1 = t + (hop ?? hopOf(a, b)), p: Packet = { ev: id, as: 'request', a, b, t0: t, t1, end: t1, text: `${n}`, fate: 'ok', where: 1 };
    packets.push(p);
    later(t1, () => {
      if (isDown(b)) { p.fate = 'stuck'; p.end = Infinity; return; }
      if (b !== 'phone') s.got[b]++;
      if (b === 'restaurant') s.passed++;
      mark(t1, id);
      orderLeg(id, n, i + 1, t1 + 6, hop);
    });
  };

  const runEvent = (e: ServiceEvent) => {
    const t = e.at;
    switch (e.kind) {
      case 'send': {
        const as = e.as ?? 'request', t1 = e.landAt ?? t + hopOf(e.from, e.to), where = e.where ?? 0.5;
        if (t1 < t + 10) { bad(e.id, `lands at f${t1}, but leaves at f${t}`); break; }
        if (isDown(e.from)) { bad(e.id, `${e.from} is down and cannot send`); break; }
        const p: Packet = { ev: e.id, as, a: e.from, b: e.to, t0: t, t1, end: t1, text: e.text, ...(e.key ? { key: e.key } : {}), fate: 'ok', where, ...(e.label ? { label: e.label } : {}) };
        packets.push(p);
        if (as === 'request') { s.waiting = [...without(s.waiting, e.from), e.from]; s.timedOut = without(s.timedOut, e.from); delete s.answer[e.from]; mark(t, e.id); }
        if (e.lost) { p.fate = 'lost'; p.breakAt = Math.round(t + (t1 - t) * where); p.end = e.until ?? p.breakAt + 150; break; }
        later(t1, () => {
          if (isDown(e.to)) { p.fate = 'stuck'; p.end = e.until ?? Infinity; return; }
          if (as === 'answer') { s.answer[e.to] = e.text; s.waiting = without(s.waiting, e.to); s.timedOut = without(s.timedOut, e.to); }
          else if (as === 'news') { if (e.from !== 'phone' && e.to !== 'phone') s.version[e.to] = s.version[e.from]; }
          else if (e.to !== 'phone') s.got[e.to]++;
          if (e.pay !== undefined && e.to === 'payment') {
            const seen = e.key !== undefined && s.records.some((r) => r.key === e.key);
            if (seen) s.again = { key: e.key!, at: t1 };
            else s.records.push({ key: e.key ?? '', amount: e.pay, at: t1 });
          }
          mark(t1, e.id);
        });
        break;
      }
      case 'order': orderLeg(e.id, e.n, 0, t, e.hop); break;
      case 'wait': if (e.until <= t) { bad(e.id, 'waits until a moment before it starts'); break; } later(e.until, () => { if (s.waiting.includes(e.service)) { s.timedOut = [...without(s.timedOut, e.service), e.service]; mark(e.until, e.id); } }); break;
      case 'crash': s.down = [...without(s.down, e.service), e.service]; s.slow = without(s.slow, e.service); mark(t, e.id); break;
      case 'slow': s.slow = [...without(s.slow, e.service), e.service]; mark(t, e.id); break;
      case 'recover': s.down = without(s.down, e.service); s.slow = without(s.slow, e.service); mark(t, e.id); break;
      case 'traffic': s.rps = e.rps; s.safe = e.safe; s.servers = Array(e.servers).fill(true); mark(t, e.id); break;
      case 'server_down': if (!s.servers[e.server - 1]) { bad(e.id, `server ${e.server} is not running`); break; } s.servers[e.server - 1] = false; mark(t, e.id); break;
      case 'pile':
        if (!s.slow.includes('payment')) { bad(e.id, 'requests only pile up while Payment is slow (event `slow` first)'); break; }
        s.slots = e.slots; mark(t, e.id);
        for (let i = 0; i < e.count; i++) { const at = t + i * e.every; later(at, () => { if (s.held < s.slots) s.held++; else s.turnedAway++; mark(at, e.id); }); }
        break;
      case 'release': for (let i = 0; i < e.count; i++) { const at = t + i * (e.every ?? 5); later(at, () => { if (s.held > 0) { s.held--; mark(at, e.id); } }); } break;
      case 'learn': s.version[e.service] = e.version; mark(t, e.id); break;
      case 'reset':
        if (e.to && !after[e.to]) bad(e.id, `there is no earlier event "${e.to}" to go back to`);
        epoch++;
        for (const p of packets) p.end = Math.min(p.end, t);
        s = clone(e.to && after[e.to] ? after[e.to] : emptyState()); mark(t, e.id);
        break;
    }
    after[e.id] = clone(s);
  };

  for (const e of [...events].sort((a, b) => a.at - b.at)) jobs.push({ t: e.at, seq: seq++, epoch: -1, run: () => runEvent(e) });
  while (jobs.length) {
    let k = 0;
    for (let i = 1; i < jobs.length; i++) if (jobs[i].t < jobs[k].t || (jobs[i].t === jobs[k].t && jobs[i].seq < jobs[k].seq)) k = i;
    const [j] = jobs.splice(k, 1);
    if (j.epoch === -1 || j.epoch === epoch) j.run();
  }
  return { steps, packets, problems };
};

export const stepAt = (sim: ServiceSim, f: number): number => { let k = 0; for (let i = 1; i < sim.steps.length; i++) if (sim.steps[i].at <= f) k = i; else break; return k; };
export const stateAt = (sim: ServiceSim, f: number): ServiceState => sim.steps[stepAt(sim, f)].state;
/** the value of `test` at f, the frame since which it is so, and the value before */
export const sinceAt = <T,>(sim: ServiceSim, f: number, test: (s: ServiceState) => T): { now: T; since: number; was?: T } => {
  let k = stepAt(sim, f);
  const now = test(sim.steps[k].state);
  while (k > 0 && test(sim.steps[k - 1].state) === now) k--;
  return { now, since: sim.steps[k].at, ...(k > 0 ? { was: test(sim.steps[k - 1].state) } : {}) };
};
