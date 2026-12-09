// DNS spread (S12, TASK-015) — pure schedule, no React. DNS only answers "which address?"; the client then connects to that
// load balancer DIRECTLY (traffic never flows through DNS). Answers rotate, so the users end up on different active LBs.
export type DnsPhaseSpec = { at: number; lbsAt: number; dnsAt: number; lookupsAt: number };

export const DNS_LOOKUP_FRAMES = 12; // question, and again for the answer
export const DNS_CONNECT_FRAMES = 18;
export const DNS_STAGGER = 8;

export type DnsLookup = { client: string; lb: string; ask: number; answer: number; connect: number; done: number };

export const dnsSchedule = (spec: DnsPhaseSpec, clients = ['c1', 'c2', 'c3'], lbs = ['lb1', 'lb2', 'lb3']): DnsLookup[] =>
  clients.map((client, i) => {
    const ask = spec.lookupsAt + i * DNS_STAGGER;
    const answer = ask + DNS_LOOKUP_FRAMES;
    const connect = answer + DNS_LOOKUP_FRAMES;
    return { client, lb: lbs[i % lbs.length], ask, answer, connect, done: connect + DNS_CONNECT_FRAMES };
  });

export const validateDnsPhase = (spec: DnsPhaseSpec, frames: number) => {
  if (!(spec.at < spec.lbsAt && spec.lbsAt < spec.dnsAt && spec.dnsAt < spec.lookupsAt)) throw new Error('dns_phase: anchors must be in order at < lbs_at < dns_at < lookups_at');
  const done = Math.max(...dnsSchedule(spec).map((l) => l.done));
  if (done + 30 > frames) throw new Error(`dns_phase: the last connection lands at f${done}; it needs ≥ 30f of rest before the scene ends (f${frames})`);
};
