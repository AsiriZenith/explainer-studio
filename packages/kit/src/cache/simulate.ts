// Cache simulation (TASK-030, EP03): pure, deterministic. One App → Cache → Database picture; this file decides what is in the cache after every event.
// The view (custom/cacheModel.ts, CacheFlow.tsx) only DRAWS these states; every count on screen ("hits 2 / 4") comes from here.
//
// Cache order = recency, newest first (index 0 = leftmost slot). `lru`: a hit moves the entry to the front, eviction takes the last. `fifo`: a hit does not move it
// (order = insertion), eviction takes the last = the oldest inserted. Keys and values are plain strings ("shoe", "$40").
export type Evict = 'lru' | 'fifo';
export type WriteMode = 'cache_aside_delete' | 'write_through' | 'write_back' | 'db_only';
export type CacheEventInput =
  | { id: string; kind: 'read'; key: string }
  /** TASK-031 (S01 hook): the app asks the database directly, there is no cache yet; nothing changes but the served value */
  | { id: string; kind: 'direct'; key: string }
  | { id: string; kind: 'write'; key: string; value: string; mode: WriteMode; /** TASK-034, write_back only: the late write reaches the database (the view shows it at the end of the animation) */ flush?: boolean }
  | { id: string; kind: 'expire'; key: string }
  /** back to the starting state (db + cache_init), used for "replay" beats */
  | { id: string; kind: 'reset' };
export type CacheInit = { key: string; value?: string };
export type CacheSimInput = { slots: number; evict: Evict; db: Record<string, string>; cacheInit?: CacheInit[]; events: CacheEventInput[] };

export type CacheEntry = { key: string; value: string };
export type CacheState = {
  /** index 0 = the initial state, i = after event i-1 */
  event: CacheEventInput | null;
  /** cache entries, newest first */
  order: CacheEntry[];
  db: Record<string, string>;
  /** read: was it a hit; null for other events */
  hit: boolean | null;
  /** the value the app got back for a read (null: key is nowhere); a write's value is not "served" */
  served: string | null;
  /** the served value differs from the database's current value (a stale answer) */
  servedStale: boolean;
  /** key evicted to make room (null if none) */
  evicted: string | null;
  /** key removed from the cache without eviction (expire, delete on write) */
  removed: string | null;
  /** cache keys whose value differs from the database (write_back entries are newer, not stale) */
  stale: string[];
  /** write_back: database writes still pending */
  pending: Record<string, string>;
  reads: number;
  hits: number;
  cacheWrites: number;
  dbWrites: number;
};
export type CacheSim = { slots: number; evict: Evict; states: CacheState[] };

const front = (order: CacheEntry[], e: CacheEntry, slots: number): { order: CacheEntry[]; evicted: string | null } => {
  const rest = order.filter((x) => x.key !== e.key);
  const evicted = rest.length >= slots ? rest[rest.length - 1].key : null;
  const kept = evicted ? rest.slice(0, slots - 1) : rest;
  return { order: [e, ...kept], evicted };
};

export const simulateCache = (input: CacheSimInput): CacheSim => {
  const { slots, evict } = input;
  if (slots < 1) throw new Error('simulateCache: slots must be >= 1');
  const initDb = { ...input.db };
  const initOrder = (input.cacheInit ?? []).slice(0, slots).map((c) => {
    const value = c.value ?? initDb[c.key];
    if (value === undefined) throw new Error(`simulateCache: cache_init "${c.key}" has no value and is not in the database`);
    return { key: c.key, value };
  });
  const staleOf = (order: CacheEntry[], db: Record<string, string>, pending: Record<string, string>) => order.filter((e) => db[e.key] !== e.value && pending[e.key] !== e.value).map((e) => e.key);
  const base: CacheState = { event: null, order: initOrder, db: initDb, hit: null, served: null, servedStale: false, evicted: null, removed: null, stale: staleOf(initOrder, initDb, {}), pending: {}, reads: 0, hits: 0, cacheWrites: 0, dbWrites: 0 };
  const states: CacheState[] = [base];
  for (const ev of input.events) {
    const p = states[states.length - 1];
    let { order } = p;
    let db = p.db, pending = p.pending;
    let hit: boolean | null = null, served: string | null = null, evicted: string | null = null, removed: string | null = null;
    let { reads, hits, cacheWrites, dbWrites } = p;
    if (ev.kind === 'reset') {
      const s: CacheState = { ...base, event: ev };
      states.push(s);
      continue;
    }
    if (ev.kind === 'direct') {
      states.push({ ...p, event: ev, hit: null, served: db[ev.key] ?? null, servedStale: false, evicted: null, removed: null });
      continue;
    }
    if (ev.kind === 'read') {
      reads++;
      const found = order.find((e) => e.key === ev.key);
      if (found) {
        hit = true; hits++; served = found.value;
        if (evict === 'lru') order = [found, ...order.filter((e) => e.key !== ev.key)];
      } else {
        hit = false;
        const v = db[ev.key];
        if (v !== undefined) {
          served = v; cacheWrites++;
          const r = front(order, { key: ev.key, value: v }, slots);
          order = r.order; evicted = r.evicted;
        }
      }
    } else if (ev.kind === 'expire') {
      if (order.some((e) => e.key === ev.key)) { order = order.filter((e) => e.key !== ev.key); removed = ev.key; }
    } else {
      // write
      if (ev.mode === 'cache_aside_delete') {
        db = { ...db, [ev.key]: ev.value }; dbWrites++;
        if (order.some((e) => e.key === ev.key)) { order = order.filter((e) => e.key !== ev.key); removed = ev.key; }
      } else if (ev.mode === 'db_only') {
        db = { ...db, [ev.key]: ev.value }; dbWrites++;
      } else {
        // write_through and write_back put the new value in the cache (new entries enter at the front, existing ones move to the front)
        const r = front(order, { key: ev.key, value: ev.value }, slots);
        order = r.order; evicted = r.evicted; cacheWrites++;
        if (ev.mode === 'write_through') { db = { ...db, [ev.key]: ev.value }; dbWrites++; }
        else { pending = { ...pending, [ev.key]: ev.value }; if (ev.flush) { db = { ...db, [ev.key]: ev.value }; dbWrites++; } }
      }
    }
    const servedStale = hit === true && served !== null && db[ev.kind === 'read' ? ev.key : ''] !== served;
    states.push({ event: ev, order, db, hit, served, servedStale, evicted, removed, stale: staleOf(order, db, pending), pending, reads, hits, cacheWrites, dbWrites });
  }
  return { slots, evict, states };
};

/** index of the state in effect at `frame`: state i starts at `frames[i-1]` (the frame of event i-1); 0 before the first event */
export const cacheStateIndexAt = (frames: number[], frame: number): number => { let n = 0; for (const f of frames) if (f <= frame) n++; return n; };
