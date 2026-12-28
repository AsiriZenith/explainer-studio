// Story checks for ServiceMap scenes (TASK-039): `expect:` fails the build when the picture would teach something wrong. All frames are scene frames.
//   stories{fates}            S05: per row, does Payment know of the request, did it do the work; Order knows nothing in every one of them
//   got{service, at, is}      has a request reached this service · answered{place, at, is}: does it have an answer
//   charged{at, total, records}   what Payment's list says · running{at, services}: exactly these are up
//   passed{at, orders}        orders that got past Payment · loads{at, each, servers, sum}: requests a second per living server, rounded
//   held{at, slots, full}     slots in use · versions{at, old}: exactly these services still have the old version · log{at, order, payment, first}: the times in the logs
import { hms, readLog, type LogLine, type Skews } from './clock';
import { SVCS, loadsOf, stateAt, totalOf, type Place, type ServiceSim, type Svc } from './simulate';

export type Fate = 'request_lost' | 'down' | 'answer_lost';
export type ServiceExpect = {
  stories?: Array<{ fate: Fate; paymentKnows: boolean; workDone: boolean }>;
  got?: Array<{ service: Svc; at: number; is: boolean }>;
  answered?: Array<{ place: Place; at: number; is: boolean }>;
  charged?: Array<{ at: number; total: number; records: number }>;
  running?: Array<{ at: number; services: Svc[] }>;
  passed?: Array<{ at: number; orders: number }>;
  loads?: Array<{ at: number; each: number; servers: number; sum: number }>;
  held?: Array<{ at: number; slots: number; full: boolean }>;
  versions?: Array<{ at: number; old: Svc[] }>;
  log?: Array<{ at: number; order: string; payment: string; first: Svc }>;
};
export type StoryRow = { fate: Fate; sim: ServiceSim; end: number };
const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x) => b.includes(x));

export const checkServices = (sim: ServiceSim, ex: ServiceExpect, more: { rows?: StoryRow[]; log?: { lines: LogLine[]; skewAt: (f: number) => Skews } } = {}): string[] => {
  const out: string[] = [], bad = (m: string) => out.push(`STORY CHECK failed: ${m}`);
  if (ex.stories) {
    if (ex.stories.length !== (more.rows ?? []).length) bad(`${ex.stories.length} stories expected, ${(more.rows ?? []).length} rows on screen`);
    ex.stories.forEach((c, i) => {
      const r = more.rows?.[i];
      if (!r) return;
      const s = stateAt(r.sim, r.end);
      if (r.fate !== c.fate) bad(`row ${i + 1} is "${r.fate}", expected "${c.fate}"`);
      if ((s.got.payment > 0) !== c.paymentKnows) bad(`row ${i + 1}: Payment ${s.got.payment > 0 ? 'has seen' : 'never saw'} the request`);
      if ((totalOf(s) > 0) !== c.workDone) bad(`row ${i + 1}: Payment ${totalOf(s) > 0 ? 'did' : 'did not do'} the work`);
      if (s.answer.order !== undefined) bad(`row ${i + 1}: Order has an answer ("${s.answer.order}"), it must know nothing`);
    });
  }
  for (const c of ex.got ?? []) { const n = stateAt(sim, c.at).got[c.service]; if (n > 0 !== c.is) bad(`at f${c.at} ${c.service} has received ${n} requests`); }
  for (const c of ex.answered ?? []) { const a = stateAt(sim, c.at).answer[c.place]; if ((a !== undefined) !== c.is) bad(`at f${c.at} ${c.place} has ${a === undefined ? 'no answer' : `the answer "${a}"`}`); }
  for (const c of ex.charged ?? []) { const s = stateAt(sim, c.at), t = totalOf(s); if (t !== c.total || s.records.length !== c.records) bad(`at f${c.at} Payment has ${s.records.length} records and $${t}, expected ${c.records} and $${c.total}`); }
  for (const c of ex.running ?? []) { const up = SVCS.filter((x) => !stateAt(sim, c.at).down.includes(x)); if (!same(up, c.services)) bad(`at f${c.at} running: ${up.join(', ')}, expected ${c.services.join(', ')}`); }
  for (const c of ex.passed ?? []) { const n = stateAt(sim, c.at).passed; if (n !== c.orders) bad(`at f${c.at} ${n} orders got past Payment, expected ${c.orders}`); }
  for (const c of ex.loads ?? []) {
    const l = loadsOf(stateAt(sim, c.at)).filter((x) => x > 0), sum = l.reduce((a, b) => a + b, 0);
    if (l.length !== c.servers || l.some((x) => Math.round(x) !== c.each)) bad(`at f${c.at} ${l.length} servers carry ${l.map(Math.round).join(' / ')}, expected ${c.servers} × ${c.each}`);
    if (Math.abs(sum - c.sum) > 1e-6) bad(`at f${c.at} the servers carry ${sum} together, expected ${c.sum}`);
  }
  for (const c of ex.held ?? []) { const s = stateAt(sim, c.at); if (s.held !== c.slots || (s.held >= s.slots) !== c.full) bad(`at f${c.at} ${s.held} of ${s.slots} slots are taken, expected ${c.slots}${c.full ? ' (full)' : ''}`); }
  for (const c of ex.versions ?? []) {
    const v = stateAt(sim, c.at).version, top = Math.max(...SVCS.map((x) => v[x])), old = (['order', 'payment', 'restaurant'] as const).filter((x) => v[x] < top || top === 0);
    if (!same(old, c.old)) bad(`at f${c.at} still on the old version: ${old.join(', ') || 'nobody'}, expected ${c.old.join(', ') || 'nobody'}`);
  }
  for (const c of ex.log ?? []) {
    if (!more.log) { bad('there is no log in this scene'); continue; }
    const l = readLog(more.log.lines, more.log.skewAt(c.at)), t = (x: Svc) => hms(l.find((q) => q.service === x)?.shown ?? 0);
    if (t('order') !== c.order || t('payment') !== c.payment || l[0].service !== c.first) bad(`at f${c.at} the log says Order ${t('order')}, Payment ${t('payment')}, first ${l[0].service}; expected ${c.order}, ${c.payment}, first ${c.first}`);
  }
  return out;
};
