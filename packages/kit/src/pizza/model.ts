// The pizza problem (TASK-040): the pure part. The pizza is a circle of 12 hours. Every friend has one or more SPOTS on it; a slice belongs to the
// first spot clockwise from it (that is consistent hashing, and why the pizza can turn into the clock at the end). Nobody places a share by hand.
export const SLICES = 12;
/** every slice can be cut into 3 thin ones */
export const THIN = 3;
export const FINE = SLICES * THIN;
export const SERVERS = ['A', 'B', 'C'] as const;
export type Spot = { server: number; pos: number };

/** owner of slice i (it lies between pos i and i + 1 of `n` equal slices): the first spot at or after its end, clockwise */
export const ownersOf = (spots: Spot[], n: number): number[] => Array.from({ length: n }, (_, i) => {
  let best = spots[0], far = Infinity;
  for (const s of spots) { const d = (((s.pos - (i + 1)) % n) + n) % n; if (d < far) { far = d; best = s; } }
  return best.server;
});
/** one spot per friend, in hours */
export const coarseSpots = (hours: number[]): Spot[] => hours.map((pos, server) => ({ server, pos }));
/** the owner of each of the 36 thin slices when every friend has one spot */
export const coarseFine = (hours: number[]): number[] => ownersOf(coarseSpots(hours), SLICES).flatMap((o) => Array.from({ length: THIN }, () => o));

const rnd = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7 + 74.7) * 43758.5453; return v - Math.floor(v); };
/** 36 spots, 12 per server, mixed all round the pizza by a fixed shuffle: never more than 2 neighbours with the same owner */
export const fineSpots = (): Spot[] => {
  for (let seed = 1; seed < 500; seed++) {
    const left = [FINE / 3, FINE / 3, FINE / 3], out: number[] = [];
    for (let i = 0; i < FINE; i++) {
      const ok = [0, 1, 2].filter((s) => left[s] > 0 && !(out[i - 1] === s && out[i - 2] === s));
      if (!ok.length) break;
      const s = ok.sort((a, b) => left[b] + 6 * rnd(i * 3 + b, seed) - (left[a] + 6 * rnd(i * 3 + a, seed)))[0];
      left[s]--; out.push(s);
    }
    const ring = [...out, out[0], out[1]];
    if (out.length === FINE && !ring.some((s, i) => i >= 2 && ring[i - 1] === s && ring[i - 2] === s)) return out.map((server, i) => ({ server, pos: i + 1 }));
  }
  throw new Error('pizza: no even shuffle found');
};
/** shares in slices of the first cut (1 thin slice = 1/3): what "four each" means */
export const sharesOf = (owners: Array<number | null>): number[] => [0, 1, 2].map((s) => (owners.filter((o) => o === s).length * SLICES) / owners.length);
