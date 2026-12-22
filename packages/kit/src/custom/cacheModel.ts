// CacheFlow model (TASK-030): turns resolved props (frames) into the timeline the view draws. Pure and deterministic; every number on screen
// comes from cache/simulate.ts. One fixed picture: App → Cache → Database; only the slots, the DB values and the moving request change.
import { simulateCache, type CacheEventInput, type CacheSim, type CacheState, type CacheInit, type Evict, type WriteMode } from '../cache';
import type { ActivityWindow } from './timeline';

export type CacheFlowEvent = { id: string; at: number; kind: 'read' | 'direct' | 'write' | 'expire' | 'reset'; key?: string; value?: string; mode?: WriteMode;
  /** TASK-034: write_back whose late write lands in the database */
  flush?: boolean;
  /** TASK-034: a read miss waits at a stop until this frame: at the cache before going `onward`, at the database before coming `back`, at the cache before the `answer` */
  stops?: { onward?: number; back?: number; answer?: number };
  /** TASK-034: the chip a `reset` shows (default "replay from the start") */
  text?: string };
export type CacheFlowProps = {
  slots: number; evict: Evict; db: Record<string, string>;
  cacheInit: Array<{ key: string; value?: string; at?: number }>;
  events: CacheFlowEvent[];
  counter?: { at: number; pulses: number[]; /** TASK-034: the line under it becomes "hit ratio 50%" */ ratioAt?: number };
  /** chips "1 ms" / "50 ms" + the label "toy numbers", from this frame */
  timingAt?: number;
  steps: Array<{ no: number; edge: CacheEdge; at: number }>;
  ttl?: { key: string; at: number; until: number; /** TASK-034: seconds on the ring, counted down ("60 s") */ seconds?: number };
  focus: Array<{ part: 'app' | 'cache' | 'db' | 'all'; at: number }>;
  notes: Array<{ at: number; text: string; len: number }>;
  lruPointer?: { at: number; off?: number; /** TASK-034: default "LRU" */ text?: string; /** a "newest" caption under the first slot */ newest?: boolean };
  /** TASK-034: memory tags in the bottom band (TitleStamp), one at a time */
  tags?: Array<{ text: string; at: number; until?: number; accent?: { word: number; tone: 'coral' | 'teal' } }>;
  /** TASK-034: a ring around one cached card (or a whole part) on a word: a beat for the voice */
  pulses?: Array<{ at: number; key?: string; part?: 'app' | 'cache' | 'db' }>;
  /** TASK-034: the cache crashes here: its cards are gone, and a write_back still on its way to the database is lost with it */
  crashAt?: number;
  /** TASK-034: the App box shows the last price a shopper got */
  showServed?: boolean;
  /** TASK-034: "COLD" on the empty cache */
  cold?: { at: number; until: number };
  /** TASK-034: the kitchen words under the picture, one per step ("fridge → store → fill → pour") */
  echo?: { items: Array<{ text: string; at: number }>; until: number };
  fullAt?: number;
  /** S01 hook: the cache box slides in at this frame (before it: App talks to the database directly, `direct` reads) */
  cacheAt?: number;
  pills?: Array<{ text: string; icon: 'doc' | 'none'; at: number; until: number }>;
  /** database load bar (0..1): eases to `to` from `at` */
  load?: Array<{ at: number; to: number }>;
  hue: string;
};
export type CacheEdge = 'app_cache' | 'cache_db' | 'db_cache' | 'cache_app';

/** frames the layout of the slots takes to move (reorder, slide out, drop in) */
export const TRANS = 20;
/** frames a card that leaves the cache (evicted, expired, deleted) stays visible while it fades, so the viewer can see it go */
export const LEAVE = 44;
/** frames after an event at which a read counts in "hits N / M" (the request reached the cache) */
export const COUNT_DELAY = 18;
export const MIN_NOTE_LEN = 30;
/** frames the load bar takes to ease to a new value */
export const LOAD_FRAMES = 60;
export const LOAD_START = 0.12;

/** database load (0..1) at frame f: starts at LOAD_START, each step eases (smoothstep) to its `to` over LOAD_FRAMES */
export const loadAt = (load: Array<{ at: number; to: number }> | undefined, f: number): number => {
  let v = LOAD_START;
  for (const s of [...(load ?? [])].sort((a, b) => a.at - b.at)) {
    if (f < s.at) break;
    const u = Math.min(1, (f - s.at) / LOAD_FRAMES);
    const e = u * u * (3 - 2 * u);
    if (u < 1) return v + (s.to - v) * e;
    v = s.to;
  }
  return v;
};

export type EventTimes = { at: number; dur: number; /** when the cache's contents change on screen */ tCache: number; /** when the database's values change on screen */ tDb: number };

/** TASK-034: a miss with `stops` plays its normal animation on a clock that stands still at each stop. Animation frames at which the token rests: */
const STOP_AT = { onward: 24, back: 50, answer: 77 } as const;
const waits = (e: CacheFlowEvent): Array<{ s: number; w: number }> => {
  const out: Array<{ s: number; w: number }> = [];
  let shift = 0;
  for (const k of ['onward', 'back', 'answer'] as const) {
    const until = e.stops?.[k];
    if (until === undefined) continue;
    const w = Math.max(0, until - (e.at + STOP_AT[k] + shift));
    shift += w; out.push({ s: STOP_AT[k], w });
  }
  return out;
};
/** real frames after the event → animation frames */
export const warpTime = (e: CacheFlowEvent, t: number): number => {
  let left = t;
  for (const { s, w } of waits(e)) { if (left <= s) return left; left = Math.max(s, left - w); }
  return left;
};
/** 0..1: how far the token has stepped aside while it waits at the database / over its new card (it would hide the price there) */
export const waitHide = (e: CacheFlowEvent, t: number): { back: number; answer: number } => {
  const out = { back: 0, answer: 0 };
  let start = 0, prev = 0;
  for (const x of waits(e)) {
    start += x.s - prev; prev = x.s;
    const name = x.s === STOP_AT.back ? 'back' : x.s === STOP_AT.answer ? 'answer' : undefined;
    if (name && x.w > 20) out[name] = Math.max(0, Math.min(1, (t - start) / 8, (start + x.w - t) / 8));
    start += x.w;
  }
  return out;
};
/** what the App box shows (showServed): the price that arrived with the last finished read; a reset clears it */
export const servedShown = (m: CacheModel, f: number): { value: string; stale: boolean; since: number } | null => {
  for (let i = m.events.length - 1; i >= 0; i--) {
    const e = m.events[i], st = m.sim.states[i + 1];
    if (e.kind === 'reset' && f >= e.at) return null;
    if (e.kind !== 'read' || st.served === null) continue;
    const since = e.at + m.times[i].dur - (st.hit ? 6 : 12);
    if (f >= since) return { value: st.served, stale: st.servedStale, since };
  }
  return null;
};

/** animation frame → real frames after the event */
const realTime = (e: CacheFlowEvent, a: number): number => a + waits(e).reduce((n, x) => n + (a > x.s ? x.w : 0), 0);

/** per kind: how long the request animation runs, and when cache / database change inside it (frames after the event's `at`) */
export const eventTimes = (e: CacheFlowEvent, st: CacheState): EventTimes => {
  const { at } = e;
  if (e.kind === 'read') {
    if (st.hit) return { at, dur: 52, tCache: at + 30, tDb: at + 52 };
    if (st.served === null) return { at, dur: 52, tCache: at + 52, tDb: at + 52 };
    return { at, dur: realTime(e, 110), tCache: at + realTime(e, 76), tDb: at + realTime(e, 110) };
  }
  if (e.kind === 'direct') return { at, dur: 92, tCache: at, tDb: at + 92 };
  if (e.kind === 'expire') return { at, dur: 24, tCache: at, tDb: at + 24 };
  if (e.kind === 'reset') return { at, dur: 28, tCache: at + 8, tDb: at + 8 };
  switch (e.mode) {
    case 'cache_aside_delete': return { at, dur: 90, tCache: at + 52, tDb: at + 40 };
    case 'write_through': return { at, dur: 64, tCache: at + 36, tDb: at + 36 };
    case 'write_back': return { at, dur: 130, tCache: at + 22, tDb: at + 130 };
    default: return { at, dur: 70, tCache: at + 70, tDb: at + 40 }; // db_only
  }
};

export type CacheModel = {
  props: CacheFlowProps; sim: CacheSim; events: CacheFlowEvent[]; times: EventTimes[];
  /** frames at which state i+1 is in effect, for the story checks (cache contents / database) */
  cacheFrames: number[]; dbFrames: number[]; eventFrames: number[];
};

const toInput = (e: CacheFlowEvent): CacheEventInput => {
  if (e.kind === 'read') return { id: e.id, kind: 'read', key: e.key! };
  if (e.kind === 'direct') return { id: e.id, kind: 'direct', key: e.key! };
  if (e.kind === 'expire') return { id: e.id, kind: 'expire', key: e.key! };
  if (e.kind === 'reset') return { id: e.id, kind: 'reset' };
  return { id: e.id, kind: 'write', key: e.key!, value: e.value!, mode: e.mode!, ...(e.flush ? { flush: true } : {}) };
};
const TTL_ID = (key: string) => `ttl_${key}`;

export const buildCache = (props: CacheFlowProps): CacheModel => {
  // a TTL ends in an `expire` event at `until`
  const events = [...props.events];
  if (props.ttl && !events.some((e) => e.id === TTL_ID(props.ttl!.key))) events.push({ id: TTL_ID(props.ttl.key), at: props.ttl.until, kind: 'expire', key: props.ttl.key });
  events.sort((a, b) => a.at - b.at);
  const sim = simulateCache({ slots: props.slots, evict: props.evict, db: props.db, cacheInit: props.cacheInit as CacheInit[], events: events.map(toInput) });
  const times = events.map((e, i) => eventTimes(e, sim.states[i + 1]));
  return { props, sim, events, times, cacheFrames: times.map((t) => t.tCache), dbFrames: times.map((t) => t.tDb), eventFrames: events.map((e) => e.at) };
};

/** state i is in effect once i events have taken effect (monotone because events are spaced by their durations) */
export const countDone = (frames: number[], f: number): number => { let n = 0; for (const t of frames) if (t <= f) n++; else break; return n; };

/** the build rejects events closer together than the previous one's animation (the picture would overlap itself) */
export const eventSpacingProblems = (m: CacheModel): string[] => {
  const out: string[] = [];
  m.events.forEach((e, i) => {
    if (i === 0) return;
    const prev = m.times[i - 1];
    if (e.at < prev.at + prev.dur) out.push(`CacheFlow: event ${e.id} (f${e.at}) comes ${prev.at + prev.dur - e.at} frames before the animation of ${m.events[i - 1].id} ends (f${prev.at + prev.dur}); move its anchor later or the earlier one sooner`);
  });
  return out;
};

export type CardLayout = { key: string; value: string; prevValue?: string; from: number | null; to: number | null; evicted: boolean; removedKind?: 'expire' | 'delete' };

/** the cards on screen at frame f with their slot index before / after the layout change in effect (u = progress 0..1) */
export const layoutAt = (m: CacheModel, f: number): { cards: CardLayout[]; u: number; leaveU: number; stateIdx: number; prev: CacheState; cur: CacheState } => {
  const k = countDone(m.cacheFrames, f);
  const cur = m.sim.states[k], prev = m.sim.states[Math.max(0, k - 1)];
  const since = k > 0 ? f - m.cacheFrames[k - 1] : Infinity;
  const moving = k > 0 && since < LEAVE;
  const u = moving ? Math.min(1, since / TRANS) : 1;
  const leaveU = moving ? since / LEAVE : 1;
  const cards: CardLayout[] = [];
  cur.order.forEach((e, i) => {
    const pi = prev.order.findIndex((x) => x.key === e.key);
    cards.push({ key: e.key, value: e.value, ...(moving && pi >= 0 && prev.order[pi].value !== e.value ? { prevValue: prev.order[pi].value } : {}), from: moving ? (pi >= 0 ? pi : null) : i, to: i, evicted: false });
  });
  if (moving) {
    prev.order.forEach((e, pi) => {
      if (cur.order.some((x) => x.key === e.key)) return;
      const ev = cur.event;
      const kind = ev && ev.kind === 'expire' ? 'expire' : 'delete';
      cards.push({ key: e.key, value: e.value, from: pi, to: null, evicted: cur.evicted === e.key, ...(cur.evicted === e.key ? {} : { removedKind: kind as 'expire' | 'delete' }) });
    });
  }
  return { cards, u, leaveU, stateIdx: k, prev, cur };
};

/** stale keys on screen: cache value (layout state) vs database value (db state), shown some frames after both settled */
export const staleAt = (m: CacheModel, f: number): Array<{ key: string; since: number }> => {
  const kc = countDone(m.cacheFrames, f), kd = countDone(m.dbFrames, f);
  const c = m.sim.states[kc], d = m.sim.states[kd];
  const settle = Math.max(kc > 0 ? m.cacheFrames[kc - 1] : 0, kd > 0 ? m.dbFrames[kd - 1] : 0);
  return c.order.filter((e) => d.db[e.key] !== e.value && !(c.pending[e.key] === e.value)).map((e) => ({ key: e.key, since: settle }));
};

/** TASK-034: as staleAt, but `since` = when the entry really became old. staleAt restarts at every event, so in v1 the OLD mark blinks off while the old
 *  price is being served; `vivid` keeps that (v1 stays reproducible), the other looks use this one. */
export const staleSinceAt = (m: CacheModel, f: number): Array<{ key: string; since: number }> => {
  const edges = [...new Set([...m.cacheFrames, ...m.dbFrames])].filter((x) => x <= f).sort((a, b) => b - a);
  return staleAt(m, f).map(({ key }) => {
    let since = 0;
    for (const x of edges) { since = x; if (!staleAt(m, x - 1).some((q) => q.key === key)) break; since = 0; }
    return { key, since };
  });
};

export const counterAt = (m: CacheModel, f: number): { hits: number; reads: number } => {
  const k = countDone(m.events.map((e) => e.at + COUNT_DELAY), f);
  const s = m.sim.states[k];
  return { hits: s.hits, reads: s.reads };
};

/** the activity windows for the empty-stage lint */
export const cacheWindows = (p: CacheFlowProps): ActivityWindow[] => {
  const m = buildCache(p);
  const w: ActivityWindow[] = [];
  m.events.forEach((e, i) => w.push({ from: e.at, to: e.at + m.times[i].dur }));
  p.cacheInit.forEach((c) => { if (c.at !== undefined) w.push({ from: c.at, to: c.at + 18 }); });
  if (p.counter) { w.push({ from: p.counter.at, to: p.counter.at + 18 }); p.counter.pulses.forEach((a) => w.push({ from: a, to: a + 18 })); }
  if (p.timingAt !== undefined) w.push({ from: p.timingAt, to: p.timingAt + 24 });
  p.steps.forEach((s) => w.push({ from: s.at, to: s.at + 18 }));
  if (p.ttl) w.push({ from: p.ttl.at, to: p.ttl.until });
  p.focus.forEach((x) => w.push({ from: x.at, to: x.at + 16 }));
  p.notes.forEach((n) => w.push({ from: n.at, to: n.at + 18 }));
  for (const t of p.tags ?? []) w.push({ from: t.at, to: t.at + 24 });
  for (const x of p.pulses ?? []) w.push({ from: x.at, to: x.at + 36 });
  if (p.crashAt !== undefined) w.push({ from: p.crashAt, to: p.crashAt + 24 });
  if (p.cold) w.push({ from: p.cold.at, to: p.cold.at + 18 });
  for (const x of p.echo?.items ?? []) w.push({ from: x.at, to: x.at + 16 });
  if (p.counter?.ratioAt !== undefined) w.push({ from: p.counter.ratioAt, to: p.counter.ratioAt + 18 });
  if (p.lruPointer) w.push({ from: p.lruPointer.at, to: p.lruPointer.at + 18 });
  if (p.fullAt !== undefined) w.push({ from: p.fullAt, to: p.fullAt + 18 });
  if (p.cacheAt !== undefined) w.push({ from: p.cacheAt, to: p.cacheAt + 30 });
  (p.pills ?? []).forEach((x) => w.push({ from: x.at, to: x.at + 16 }));
  (p.load ?? []).forEach((l) => w.push({ from: l.at, to: l.at + LOAD_FRAMES }));
  return w.sort((a, b) => a.from - b.from);
};
