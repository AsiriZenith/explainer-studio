// Load-balancing algorithms as pluggable, stateful pickers (pure; no frames, no React).
// Tie-break everywhere: lowest server index (storyboard shared conventions).
import type { Algorithm, SimNode } from './types';

export type PickContext = {
  /** LB view: eligible[i] = server i is in rotation (not marked down). */
  eligible: boolean[];
  /** LB-side active connections per server at decision time. */
  active: number[];
  /** The requesting client (ipHash reads `ip`). */
  client: SimNode;
};

export type Picker = {
  /** Returns the chosen server index, or null if no server is eligible. */
  pick: (ctx: PickContext) => number | null;
  /** Optional algorithm state for visuals (roundRobin pointer = next candidate index). */
  pointer?: () => number;
};

export type AlgorithmFactory = (servers: SimNode[]) => Picker;

const roundRobin: AlgorithmFactory = (servers) => {
  const n = servers.length;
  let ptr = -1; // index of the last server picked
  return {
    pick: ({ eligible }) => {
      for (let k = 1; k <= n; k++) {
        const cand = (ptr + k) % n;
        if (eligible[cand]) {
          ptr = cand;
          return cand;
        }
      }
      return null;
    },
    pointer: () => (ptr + 1) % n,
  };
};

// Smooth (interleaved) weighted round robin, nginx variant: every pick adds each eligible server's
// weight to its current score, picks the highest (tie → lowest index) and subtracts the total
// eligible weight from the winner. Weights (1,1,2) → s3, s1, s2, s3, …
const weightedRoundRobin: AlgorithmFactory = (servers) => {
  const w = servers.map((s) => s.weight ?? 1);
  const cur = servers.map(() => 0);
  return {
    pick: ({ eligible }) => {
      let total = 0;
      let best = -1;
      for (let i = 0; i < w.length; i++) {
        if (!eligible[i]) continue;
        cur[i] += w[i];
        total += w[i];
        if (best < 0 || cur[i] > cur[best]) best = i;
      }
      if (best < 0) return null;
      cur[best] -= total;
      return best;
    },
  };
};

const leastConnections: AlgorithmFactory = () => ({
  pick: ({ eligible, active }) => {
    let best = -1;
    for (let i = 0; i < active.length; i++) {
      if (!eligible[i]) continue;
      if (best < 0 || active[i] < active[best]) best = i;
    }
    return best < 0 ? null : best;
  },
});

/** Toy hash used on screen in EP01 ("toy hash"): sum of the IPv4 octets. */
export const toyIpHash = (ip: string): number => ip.split('.').reduce((a, o) => a + Number(o), 0);

// Basic IP hash: toyIpHash(ip) mod (number of eligible servers) → index into the eligible list.
// (Extension (b) — pool change visuals, session markers, hash chip — is TASK-004A.)
const ipHash: AlgorithmFactory = () => ({
  pick: ({ eligible, client }) => {
    if (!client.ip) throw new Error(`ipHash: client ${client.id} has no ip`);
    const pool = eligible.map((e, i) => (e ? i : -1)).filter((i) => i >= 0);
    if (pool.length === 0) return null;
    return pool[toyIpHash(client.ip) % pool.length];
  },
});

export const ALGORITHMS: Record<Algorithm, AlgorithmFactory> = {
  roundRobin,
  weightedRoundRobin,
  leastConnections,
  ipHash,
};
