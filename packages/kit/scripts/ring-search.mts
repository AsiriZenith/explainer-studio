// dev helper (TASK-020): search the toy scenario names. Usage: node --experimental-strip-types --no-warnings scripts/ring-search.mts
import { simulateRing, toyHash } from '../src/ring/simulate.ts';
const fam: Record<string, (i: number) => string> = {};
for (const p of ['Server', 'Cache', 'Node', 'Host', 'Shard', 'Box', 'Pod', 'Srv', 'Mem', 'Edge', 'Cache-', 'cache-', 'server-', 'S', 'C', 'Cache #', 'Server #', 'cache_', 'server_', 'Cache_', 'Server_', 'cache', 'server', 'Cache:', 'Server:', 'srv-', 'cch', 'Cch', 'Svr', 'Rack']) { fam[`${p} n`] = (i) => `${p} ${i}`; fam[`${p}n`] = (i) => `${p}${i}`; }
const kfam: Record<string, (i: number) => string> = {};
for (const p of ['k', 'key', 'user', 'item', 'x', 'obj', 'u', 'p', 'a', 'id', 'q', 'v']) kfam[`${p}N`] = (i) => `${p}${i}`;
const pc = (o: Record<string, number>, ids: string[]) => ids.map((i) => Math.round(o[i] * 100));
const rows: any[] = [];
for (const [fn, f] of Object.entries(fam)) for (const [kn, kf] of Object.entries(kfam)) {
  const keys = Array.from({ length: 12 }, (_, i) => kf(i + 1));
  const keys48 = Array.from({ length: 48 }, (_, i) => `${kn[0]}${i + 1}`);
  const mk = (v: number, wi = -1, w = 1) => [1, 2, 3, 4].map((i) => ({ id: `c${i}`, label: f(i), vnodes: v, weight: `c${i}` === wi ? w : 1, active: i < 4 }));
  for (const crash of ['c1', 'c2', 'c3']) {
    const sim = simulateRing({ servers: mk(1), keys, events: [{ id: 'crash', kind: 'crash', server: crash }, { id: 'rejoin', kind: 'join', server: crash }, { id: 'join4', kind: 'join', server: 'c4' }] });
    const c = sim.states[1], j = sim.states[3], a = sim.states[0];
    const ids = ['c1', 'c2', 'c3'], sh1 = pc(a.share, ids);
    const v8 = simulateRing({ servers: mk(8), keys: keys48, events: [] }).states[0]; const sh8 = pc(v8.share, ids);
    for (const wi of ids) {
      const w2 = pc(simulateRing({ servers: mk(8, wi, 2), keys: keys48, events: [] }).states[0].share, ids);
      const others = ids.filter((x) => x !== wi).map((x) => w2[ids.indexOf(x)]); const ratio = w2[ids.indexOf(wi)] / (others.reduce((x, y) => x + y) / 2);
      const vc = simulateRing({ servers: mk(8), keys, events: [{ id: 'crash', kind: 'crash', server: crash }] }).states[1];
      const dest = new Set(vc.moved.map((m) => m.to));
      rows.push({ fam: fn, keys: kn, crash, h: [1, 2, 3, 4].map((i) => toyHash(f(i))).join(','), sh1: sh1.join('/'), kc: ids.map((i) => a.keyCount[i]).join('/'), crashMoved: c.moved.length, modN: c.modN.moved.length, join: j.moved.length, sh8: sh8.join('/'), spread8: Math.max(...sh8) - Math.min(...sh8), w: wi, w2: w2.join('/'), ratio: +ratio.toFixed(2), vdest: dest.size, vmoved: vc.moved.length, max1: Math.max(...sh1), crashShare: Math.round(a.share[crash] * 100), crashKeys: a.keyCount[crash] });
    }
  }
}
const crit: Array<[string, (r: any) => boolean]> = [
  ['crash 3-5', (r) => r.crashMoved >= 3 && r.crashMoved <= 5], ['modN 7-10', (r) => r.modN >= 7 && r.modN <= 10], ['join 2-4', (r) => r.join >= 2 && r.join <= 4],
  ['max1>=43', (r) => r.max1 >= 43], ['spread8<=20', (r) => r.spread8 <= 22], ['ratio 1.6-2.4', (r) => r.ratio >= 1.5 && r.ratio <= 2.6], ['vdest>=2', (r) => r.vdest >= 2],
  ['crash arc ~ keys', (r) => Math.abs(r.crashShare - 100 * r.crashKeys / 12) <= 15],
];
for (const [n, f] of crit) console.log(n, rows.filter(f).length);
const good = rows.filter((r) => crit.every(([, f]) => f(r)));
const score = (r: any) => Math.abs(r.crashMoved - 4) + Math.abs(r.modN - 8) / 2 + Math.abs(r.join - 3) + r.spread8 / 6 + Math.abs(r.ratio - 2) * 3 + (r.max1 > 55 ? (r.max1 - 55) / 4 : 0) + (r.sh1.split('/').some((x: string) => +x < 12) ? 2 : 0);
const pick = good.filter((r) => r.fam.length <= 12 && ['kN', 'xN', 'uN', 'pN', 'aN', 'qN', 'vN'].includes(r.keys)).sort((a, b) => score(a) - score(b));
console.log(rows.length, 'candidates,', good.length, 'match,', pick.length, 'short-name'); for (const g of pick.slice(0, 12)) console.log(score(g).toFixed(2), JSON.stringify(g));
