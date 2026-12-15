// dev helper (TASK-021): every number the EP02 scripts speak for the 8-key scenario + typicality over 300 other 8-key sets. Usage: node --experimental-strip-types --no-warnings scripts/ring-scenario-report8.mts
import { simulateRing } from '../src/ring/simulate.ts';
import { EP02_V_S05, EP02_V_S06, EP02_V_S07, EP02_V_S09, ep02ServersV } from '../src/dev/ringScenarios.ts';
const sh = (s: any) => ['s1', 's2', 's3', 's4'].map((i) => Math.round(s.share[i] * 100)).join('/');
for (const [n, inp] of [['S05', EP02_V_S05], ['S06', EP02_V_S06], ['S07', EP02_V_S07], ['S09', EP02_V_S09]] as const) {
  const sim = simulateRing(inp);
  console.log(n, 'hash', Object.entries(sim.keyHash).map(([k, h]) => `${k}=${h}`).join(' '));
  for (const s of sim.states) console.log(' ', s.index, s.event?.id, 'pts', s.points.length, '| share', sh(s), '| keys', JSON.stringify(s.keyCount), '| owner', JSON.stringify(s.owner), '| moved', s.moved.map((m) => `${m.key}:${m.from}>${m.to}`).join(','), '| modN', s.modN.n, s.modN.moved.length, '| handoff', JSON.stringify(s.handoff));
}
const dist: Record<string, number[]> = { crash: [], mod: [], join: [], modJ: [] };
for (let n = 0; n < 300; n++) { const ks = Array.from({ length: 8 }, (_, i) => `q${n}-${i}`); const r = simulateRing({ servers: ep02ServersV(), keys: ks, events: [{ id: 'crash', kind: 'crash', server: 's3' }, { id: 'rj', kind: 'join', server: 's3' }, { id: 'j', kind: 'join', server: 's4' }] }); dist.crash.push(r.states[1].moved.length); dist.mod.push(r.states[1].modN.moved.length); dist.join.push(r.states[3].moved.length); dist.modJ.push(r.states[3].modN.moved.length); }
const st = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return `min ${s[0]} p25 ${s[75]} median ${s[150]} p75 ${s[225]} max ${s.at(-1)}`; };
for (const k of Object.keys(dist)) console.log('300 other 8-key sets,', k, st(dist[k]));
