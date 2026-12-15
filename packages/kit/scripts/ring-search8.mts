// dev helper (TASK-021): search an 8-key toy scenario on the TASK-020 servers (Server: n). Usage: node --experimental-strip-types --no-warnings scripts/ring-search8.mts
import { simulateRing } from '../src/ring/simulate.ts';
const mk = (v = 1) => [1, 2, 3, 4].map((i) => ({ id: `s${i}`, label: `Server ${i}`, hashName: `Server: ${i}`, vnodes: v, active: i < 4 }));
const run = (keys: string[]) => {
  const c = simulateRing({ servers: mk(), keys, events: [{ id: 'crash', kind: 'crash', server: 's3' }] });
  const j = simulateRing({ servers: mk(), keys, events: [{ id: 'join', kind: 'join', server: 's4' }] });
  return { kc: ['s1', 's2', 's3'].map((i) => c.states[0].keyCount[i]), crash: c.states[1].moved.length, crashTo: new Set(c.states[1].moved.map((m) => m.to)).size, modC: c.states[1].modN.moved.length, join: j.states[1].moved.length, modJ: j.states[1].modN.moved.length, hashes: keys.map((k) => c.keyHash[k]) };
};
const pre = ['a', 'k', 'key', 'user', 'item', 'x', 'u', 'p', 'q', 'v', 'id'];
const hits: any[] = [];
for (const p of pre) for (let s = 1; s <= 40; s++) {
  const keys = Array.from({ length: 8 }, (_, i) => `${p}${s + i}`); const r = run(keys);
  if (r.crash === 3 && r.modC >= 5 && r.modC <= 6 && r.join === 2 && r.modJ >= 5 && r.modJ <= 7 && Math.min(...r.kc) >= 1) hits.push({ p, s, ...r });
}
console.log(hits.length); for (const h of hits.filter((h) => h.p === 'a').slice(0, 10).concat(hits.slice(0, 6))) console.log(JSON.stringify(h));
