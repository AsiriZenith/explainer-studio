// Consistent-hash ring simulation (TASK-020). Pure and deterministic (no Date / Math.random). Drawn by custom/HashRing.tsx, checked by ring/checks.ts.
//
// TOY HASH (labelled "toy hash" on screen, EP01 D7): 32-bit FNV-1a over the UTF-16 code units of the name, then `mod 100`.
//   toyHash("Server 1") ∈ 0..99. The ring is the circle of the hash values 0..99; 99 is followed by 0. It is a toy: real systems use 32/64/128-bit hashes.
// IDENTITY: what is hashed is the server's `hashName` (a host id; default = its label). EP02 labels "Server 1" but hashes "Server: 1" (picked by the search in REPORT-020).
// POINTS: a server has `round(vnodes × weight)` points (min 1). With one point the point is named after the server ("Server 1"); with more they are
//   "Server 1#1", "Server 1#2", … Raising vnodes keeps the lower-numbered points where they are, so growing a server only ADDS points.
// OWNER RULE: a key belongs to the first point clockwise from its hash, a key whose hash equals a point's hash belongs to that point (arc = (previous, point]),
//   99 wraps to 0. TIES: points with the same hash sort by point name; the first of them owns the hash, the later ones own an empty arc.
//   (If every point collides, the first point owns the whole ring.)
// ARC of a point = (hash of the previous point, its hash]; length 1..100; share = length / 100. A single point owns the whole ring (100).
// mod N (for comparison on the SAME keys): owner = active servers in input order [toyHash(key) mod N].
// EVENTS are applied in order; state 0 is the initial ring, state i+1 follows event i. Frames (`at`) are NOT used here — the view maps frames to states.
// FIXED POSITIONS (TASK-033, HashClock): `size` (default 100) and explicit `pos` per server point / `keyPos` per key skip the toy hash: the EP02 v4 clock is a ring
//   of size 12 (hour h → position h mod 12, so 12 o'clock = 0) with servers pinned where the story puts them (A 2, B 6, C 10). Event kind `move` re-pins a server.
export const RING_SIZE = 100;

export const toyHash = (s: string): number => {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16;
  return (h >>> 0) % RING_SIZE;
};

export type RingServerSpec = { id: string; label?: string; /** the identity string that is hashed (a host id, not the display label); default = label */ hashName?: string; /** separator between the host id and the point number when a server has several points (default '#'; TASK-021 uses '.') */ hashSep?: string; vnodes?: number; weight?: number; /** false = not on the ring until a `join` event (default true) */ active?: boolean; /** TASK-033: fixed positions of its points (0..size-1), no hash; overrides vnodes/weight */ pos?: number[] };
export type RingEventKind = 'crash' | 'leave' | 'join' | 'setVnodes' | 'move';
/** `server` may list several servers (one event = one beat: e.g. every server gets 8 points at once). `pos` (TASK-033): the server's new fixed positions (join / setVnodes / move; `move` needs it) */
export type RingEvent = { id: string; kind: RingEventKind; server: string | string[]; vnodes?: number; weight?: number; pos?: number[] };
export const eventServers = (e: { server: string | string[] }): string[] => (Array.isArray(e.server) ? e.server : [e.server]);
export type RingInput = { servers: RingServerSpec[]; keys: string[]; events: RingEvent[]; /** TASK-033: ring size (default 100) */ size?: number; /** TASK-033: fixed key positions (no hash) */ keyPos?: Record<string, number> };

export type RingPoint = { hash: number; name: string; server: string; /** 1-based number of the point within its server */ n: number };
export type RingArc = { point: string; server: string; /** exclusive start (hash of the previous point) */ from: number; /** inclusive end = the point's hash */ to: number; length: number };
export type RingMove = { key: string; from: string; to: string };
export type RingState = {
  index: number;
  event?: RingEvent;
  /** servers on the ring, input order */
  active: string[];
  /** servers whose last event was a crash (still listed so the view can show them down) */
  crashed: string[];
  points: RingPoint[];
  arcs: RingArc[];
  owner: Record<string, string>;
  keyCount: Record<string, number>;
  /** share of the hash space per server, 0..1 */
  share: Record<string, number>;
  /** keys whose owner changed since the previous state (ring) */
  moved: RingMove[];
  /** hash space (0..100) that each server gained / lost against the previous state, by the SERVER that lost it → gained: gain[to][from] */
  handoff: Record<string, Record<string, number>>;
  modN: { n: number; owner: Record<string, string>; moved: RingMove[] };
};
export type RingSim = { keyHash: Record<string, number>; labels: Record<string, string>; states: RingState[]; /** ring size (100 unless the input says otherwise) */ size: number };

const pointCount = (vnodes: number | undefined, weight: number | undefined) => Math.max(1, Math.round((vnodes ?? 1) * (weight ?? 1)));

export const ringPoints = (servers: Array<{ id: string; label: string; hashName?: string; hashSep?: string; count: number; pos?: number[] }>): RingPoint[] => {
  const pts: RingPoint[] = [];
  for (const s of servers) {
    const count = s.pos ? s.pos.length : s.count;
    for (let n = 1; n <= count; n++) {
      const name = count === 1 ? s.label : `${s.label}#${n}`;
      const hn = s.hashName ?? s.label;
      pts.push({ hash: s.pos ? s.pos[n - 1] : toyHash(count === 1 ? hn : `${hn}${s.hashSep ?? '#'}${n}`), name, server: s.id, n });
    }
  }
  return pts.sort((a, b) => a.hash - b.hash || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
};

export const ringArcs = (points: RingPoint[], size = RING_SIZE): RingArc[] => {
  const n = points.length;
  if (!n) return [];
  const arcs = points.map((p, i) => {
    const prev = points[(i + n - 1) % n].hash;
    const length = n === 1 ? size : (p.hash - prev + size) % size;
    return { point: p.name, server: p.server, from: prev, to: p.hash, length };
  });
  if (arcs.reduce((a, x) => a + x.length, 0) === 0) arcs[0].length = size; // every point collides
  return arcs;
};

/** the point that owns a hash: first point with hash ≥ h, wrapping to the first point */
export const pointFor = (points: RingPoint[], h: number): RingPoint => points.find((p) => p.hash >= h) ?? points[0];

export const simulateRing = (input: RingInput): RingSim => {
  const size = input.size ?? RING_SIZE;
  const labels: Record<string, string> = {};
  const cfg = new Map<string, { vnodes: number; weight: number; active: boolean; pos?: number[] }>();
  const inRing = (p: number, what: string) => { if (!Number.isInteger(p) || p < 0 || p >= size) throw new Error(`ring: ${what} position ${p} is outside 0..${size - 1}`); return p; };
  for (const s of input.servers) { labels[s.id] = s.label ?? s.id; cfg.set(s.id, { vnodes: s.vnodes ?? 1, weight: s.weight ?? 1, active: s.active !== false, ...(s.pos ? { pos: s.pos.map((p) => inRing(p, s.id)) } : {}) }); }
  const keyHash: Record<string, number> = {};
  for (const k of input.keys) keyHash[k] = input.keyPos && k in input.keyPos ? inRing(input.keyPos[k], `key ${k}`) : toyHash(k) % size;
  const crashed = new Set<string>();

  const snapshot = (index: number, event: RingEvent | undefined, prev: RingState | undefined): RingState => {
    const act = input.servers.filter((s) => cfg.get(s.id)!.active);
    const points = ringPoints(act.map((s) => ({ id: s.id, label: labels[s.id], count: pointCount(cfg.get(s.id)!.vnodes, cfg.get(s.id)!.weight), ...(s.hashName ? { hashName: s.hashName } : {}), ...(s.hashSep ? { hashSep: s.hashSep } : {}), ...(cfg.get(s.id)!.pos ? { pos: cfg.get(s.id)!.pos } : {}) })));
    const arcs = ringArcs(points, size);
    const owner: Record<string, string> = {};
    const keyCount: Record<string, number> = {};
    const share: Record<string, number> = {};
    for (const s of input.servers) { keyCount[s.id] = 0; share[s.id] = 0; }
    if (points.length) for (const k of input.keys) { owner[k] = pointFor(points, keyHash[k]).server; keyCount[owner[k]]++; }
    for (const a of arcs) share[a.server] += a.length / size;
    const moved: RingMove[] = prev ? input.keys.filter((k) => prev.owner[k] !== owner[k]).map((k) => ({ key: k, from: prev.owner[k], to: owner[k] })) : [];
    // hash space handed over, cell by cell (cell h belongs to the point that owns key-hash h)
    const handoff: Record<string, Record<string, number>> = {};
    if (prev && points.length && prev.points.length) {
      for (let h = 0; h < size; h++) {
        const a = pointFor(prev.points, h).server, b = pointFor(points, h).server;
        if (a !== b) { handoff[b] = handoff[b] ?? {}; handoff[b][a] = (handoff[b][a] ?? 0) + 1; }
      }
    }
    const names = act.map((s) => s.id);
    const n = names.length;
    const mo: Record<string, string> = {};
    if (n) for (const k of input.keys) mo[k] = names[keyHash[k] % n];
    const pm = prev?.modN;
    const modMoved: RingMove[] = pm && n && pm.n ? input.keys.filter((k) => pm.owner[k] !== mo[k]).map((k) => ({ key: k, from: pm.owner[k], to: mo[k] })) : [];
    return { index, ...(event ? { event } : {}), active: names, crashed: [...crashed], points, arcs, owner, keyCount, share, moved, handoff, modN: { n, owner: mo, moved: modMoved } };
  };

  const states: RingState[] = [snapshot(0, undefined, undefined)];
  input.events.forEach((ev, i) => {
    for (const sid of eventServers(ev)) {
      const c = cfg.get(sid);
      if (!c) throw new Error(`ring event ${ev.id}: unknown server "${sid}"`);
      if (ev.kind === 'crash' || ev.kind === 'leave') { if (!c.active) throw new Error(`ring event ${ev.id}: ${sid} is not on the ring`); c.active = false; if (ev.kind === 'crash') crashed.add(sid); else crashed.delete(sid); }
      else if (ev.kind === 'join') { if (c.active) throw new Error(`ring event ${ev.id}: ${sid} is already on the ring`); c.active = true; crashed.delete(sid); if (ev.vnodes !== undefined) c.vnodes = ev.vnodes; if (ev.weight !== undefined) c.weight = ev.weight; if (ev.pos) c.pos = ev.pos.map((p) => inRing(p, sid)); }
      else if (ev.kind === 'move') { if (!ev.pos?.length) throw new Error(`ring event ${ev.id}: move needs pos`); if (Array.isArray(ev.server) && ev.server.length > 1) throw new Error(`ring event ${ev.id}: move takes one server`); c.pos = ev.pos.map((p) => inRing(p, sid)); }
      else { if (ev.vnodes !== undefined) c.vnodes = ev.vnodes; if (ev.weight !== undefined) c.weight = ev.weight; if (ev.pos) c.pos = ev.pos.map((p) => inRing(p, sid)); }
    }
    states.push(snapshot(i + 1, ev, states[i]));
  });
  return { keyHash, labels, states, size };
};

/** index of the state in effect at `frame`: the number of events with at ≤ frame (events must be in time order) */
export const stateIndexAt = (eventFrames: number[], frame: number): number => eventFrames.filter((a) => a <= frame).length;

/** lookup walk: from the key's hash clockwise to its owner's point (distance in hash units) */
export const lookupWalk = (state: RingState, keyHash: number, size = RING_SIZE): { point: RingPoint; distance: number } => {
  const point = pointFor(state.points, keyHash);
  return { point, distance: (point.hash - keyHash + size) % size };
};
