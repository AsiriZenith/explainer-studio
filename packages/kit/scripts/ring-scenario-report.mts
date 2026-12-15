// dev helper (TASK-020): prints every number the EP02 scripts speak (ring vs mod N, shares, vnodes, weight) and how typical they are. Usage: node --experimental-strip-types --no-warnings scripts/ring-scenario-report.mts
import { simulateRing } from '../src/ring/simulate.ts';
const mk = (v = 1, wi = '', w = 1) => [1, 2, 3, 4].map((i) => ({ id: `s${i}`, label: `Server ${i}`, hashName: `Server: ${i}`, vnodes: v, weight: `s${i}` === wi ? w : 1, active: i < 4 }));
const keys48 = Array.from({ length: 48 }, (_, i) => `a${i + 1}`), keys12 = keys48.slice(0, 12);
const sh = (s: any) => ['s1', 's2', 's3', 's4'].map((i) => Math.round(s.share[i] * 100)).join('/');
const sim = simulateRing({ servers: mk(), keys: keys12, events: [{ id: 'crash', kind: 'crash', server: 's3' }] });
console.log('hash', Object.entries(sim.keyHash).map(([k, h]) => `${k}=${h}`).join(' '));
for (const s of sim.states) console.log(s.index, s.event?.id, s.points.map((p) => `${p.name}@${p.hash}`).join(' '), '| share', sh(s), '| keys', JSON.stringify(s.keyCount), '| moved', s.moved.map((m) => `${m.key}>${m.to}`).join(','), '| modN', s.modN.n, s.modN.moved.length);
const j = simulateRing({ servers: mk(), keys: keys12, events: [{ id: 'join', kind: 'join', server: 's4' }] }).states[1];
console.log('join s4:', sh(j), JSON.stringify(j.keyCount), 'moved', j.moved.map((m) => `${m.key}:${m.from}>${m.to}`).join(','), 'modN', j.modN.moved.length, 'handoff', JSON.stringify(j.handoff));
const e = simulateRing({ servers: mk(), keys: keys48, events: [{ id: 'v8', kind: 'setVnodes', server: 's1', vnodes: 8 }, { id: 'v8b', kind: 'setVnodes', server: 's2', vnodes: 8 }, { id: 'v8c', kind: 'setVnodes', server: 's3', vnodes: 8 }, { id: 'w', kind: 'setVnodes', server: 's3', vnodes: 8, weight: 2 }, { id: 'crash', kind: 'crash', server: 's3' }] });
for (const s of e.states) console.log(s.index, s.event?.id, 'pts', s.points.length, 'share', sh(s), 'keys48', ['s1', 's2', 's3'].map((i) => s.keyCount[i]).join('/'), 'handoff', JSON.stringify(s.handoff));
const c12 = simulateRing({ servers: mk(8), keys: keys12, events: [{ id: 'crash', kind: 'crash', server: 's3' }] }).states[1];
console.log('vnodes8 crash s3 on 12 keys moved', c12.moved.map((m) => `${m.key}>${m.to}`).join(','), JSON.stringify(c12.handoff));
const w2 = simulateRing({ servers: mk(8, 's3', 2), keys: keys12, events: [] }).states[0]; console.log('8 vnodes weight2 s3 on 12 keys', sh(w2), JSON.stringify(w2.keyCount), 'points', w2.points.length);
const dist: Record<string, number[]> = { crash: [], mod: [], join: [] };
for (let n = 0; n < 300; n++) { const ks = Array.from({ length: 12 }, (_, i) => `q${n}-${i}`); const r = simulateRing({ servers: mk(), keys: ks, events: [{ id: 'crash', kind: 'crash', server: 's3' }, { id: 'rj', kind: 'join', server: 's3' }, { id: 'j', kind: 'join', server: 's4' }] }); dist.crash.push(r.states[1].moved.length); dist.mod.push(r.states[1].modN.moved.length); dist.join.push(r.states[3].moved.length); }
const st = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return `min ${s[0]} p25 ${s[75]} median ${s[150]} p75 ${s[225]} max ${s.at(-1)} mean ${(a.reduce((x, y) => x + y) / a.length).toFixed(1)}`; };
for (const k of Object.keys(dist)) console.log('300 other 12-key sets,', k, st(dist[k]));
