// FridgeStory (TASK-034, EP03 v2) — the pure part: resolved props, trip timing, the shelves' story, activity windows. No React.
// One everyday picture: the fridge at home is the cache, the store down the road is the database.
import type { CornerPill } from '../pills/CornerPills';
import type { ActivityWindow } from './timeline';

export type TripKind = 'store' | 'stock' | 'fridge';
export type FridgePart = 'home' | 'fridge' | 'store';
export type Rename = Partial<Record<FridgePart, { text: string; at: number }>>;
export type FridgeTag = { text: string; at: number; until?: number; accent?: { word: number; tone: 'coral' | 'teal' } };

/** S01: the database price changes, the shopper's page does not; last line: a fridge glows in */
export type FridgeHook = { item: string; from: string; to: string; dbAt: number; changeAt: number; savedAt: number; pageAt: number; refreshAt: number[]; compareAt?: number; fridgeAt?: number };
/** S03: home, fridge and store on one line; a dot makes the long and the short trip */
export type FridgeTrip = {
  homeAt: number; fridgeAt: number; storeAt: number;
  trips: Array<{ at: number; kind: TripKind }>;
  rename: Rename;
  glow: Array<{ part: FridgePart; at: number }>;
  costs?: { toyAt: number; store: { text: string; at: number }; fridge: { text: string; at: number } };
};
export type ShelfItem = { name: string; note: string; at: number };
/** S10: a 3-shelf fridge fills, a new item waits, the longest-untouched one leaves; then the shelves become cache slots */
export type FridgeShelves = {
  at: number; items: ShelfItem[]; newcomer: { name: string; at: number }; oldestAt: number; leaveAt: number;
  cache?: { at: number; items: string[]; fullAt: number; newcomer: string; newcomerAt: number; leaveAt: number; evictedAt: number };
};
/** S12: three small cards (first beat) */
export type FridgeCards = { items: Array<{ title: string; note: string; icon: 'browser' | 'globe' | 'servers'; at: number }>; pulses: number[]; until?: number };
/** S12: the stampede (second beat): everyone rushes to the store / database, then one goes and the others wait */
export type FridgeRush = { at: number; emptyAt: number; goAt: number; rename: Rename; expireAt: number; hitAt: number; fixAt: number; count: number };
export type FridgeStoryProps = { hook?: FridgeHook; trip?: FridgeTrip; shelves?: FridgeShelves; cards?: FridgeCards; rush?: FridgeRush; pills: CornerPill[]; tags: FridgeTag[] };

// ── trips ────────────────────────────────────────────────────────────────────────────────────────────────
/** way points: x is a place, t the frame after the trip starts */
type Leg = { t: number; place: FridgePart };
export const TRIP_LEGS: Record<TripKind, Leg[]> = {
  store: [{ t: 0, place: 'home' }, { t: 50, place: 'store' }, { t: 58, place: 'store' }, { t: 108, place: 'home' }],
  stock: [{ t: 0, place: 'home' }, { t: 42, place: 'store' }, { t: 48, place: 'store' }, { t: 84, place: 'fridge' }],
  fridge: [{ t: 0, place: 'home' }, { t: 16, place: 'fridge' }, { t: 24, place: 'fridge' }, { t: 40, place: 'home' }],
};
export const tripFrames = (k: TripKind) => TRIP_LEGS[k][TRIP_LEGS[k].length - 1].t;
/** the dot of one trip, `t` frames after it starts; `u` is linear between the way points (the view eases it) */
export const tripAt = (k: TripKind, t: number): { a: FridgePart; b: FridgePart; u: number; carrying: boolean } | null => {
  const L = TRIP_LEGS[k];
  if (t < 0 || t > tripFrames(k)) return null;
  const carrying = t >= L[2].t;
  for (let i = 1; i < L.length; i++) if (t <= L[i].t) return { a: L[i - 1].place, b: L[i].place, u: (t - L[i - 1].t) / (L[i].t - L[i - 1].t), carrying };
  return null;
};
/** from this frame the fridge holds a carton (the first `stock` trip has arrived) */
export const stockedAt = (t: FridgeTrip): number => Math.min(Infinity, ...t.trips.filter((x) => x.kind === 'stock').map((x) => x.at + tripFrames('stock')));

export const tripProblems = (t: FridgeTrip): string[] => {
  const out: string[] = [];
  t.trips.forEach((x, i) => {
    const p = t.trips[i - 1];
    if (p && x.at < p.at + tripFrames(p.kind)) out.push(`FridgeStory: trip ${i + 1} (${x.kind}, f${x.at}) starts before trip ${i} (${p.kind}) is back (f${p.at + tripFrames(p.kind)})`);
    if (x.kind === 'fridge' && x.at < stockedAt(t)) out.push(`FridgeStory: trip ${i + 1} takes something from the fridge at f${x.at}, but the fridge is empty until a "stock" trip has arrived`);
  });
  return out;
};

// ── shelves ──────────────────────────────────────────────────────────────────────────────────────────────
export const SHELF_LEAVE = 26, SHELF_IN = 24;
/** what is on the shelves (newest first): before `leave` the three items; after it the last one (the longest untouched) is gone and the newcomer is in */
export const shelfOrder = (items: string[], newcomer: string, left: boolean): string[] => (left ? [newcomer, ...items.slice(0, -1)] : items);
export type ShelvesExpect = { leaves?: string; evicted?: string };
export const checkShelves = (s: FridgeShelves, e: ShelvesExpect): string[] => {
  const out: string[] = [];
  const last = s.items[s.items.length - 1]?.name;
  if (e.leaves !== undefined && last !== e.leaves) out.push(`FridgeStory expect: "${e.leaves}" should leave the fridge, but the longest untouched item is "${last}"`);
  const cl = s.cache?.items[s.cache.items.length - 1];
  if (e.evicted !== undefined && cl !== e.evicted) out.push(`FridgeStory expect: "${e.evicted}" should be evicted, but the last slot holds "${cl}"`);
  return out;
};
export const shelfProblems = (s: FridgeShelves): string[] => {
  const out: string[] = [];
  const seq: Array<[string, number]> = [['the last item', Math.max(...s.items.map((x) => x.at))], ['newcomer', s.newcomer.at], ['leave_at', s.leaveAt]];
  if (s.cache) seq.push(['cache.at', s.cache.at], ['cache.leave_at', s.cache.leaveAt]);
  for (let i = 1; i < seq.length; i++) if (seq[i][1] < seq[i - 1][1]) out.push(`FridgeStory shelves: ${seq[i][0]} (f${seq[i][1]}) comes before ${seq[i - 1][0]} (f${seq[i - 1][1]})`);
  if (s.cache && s.cache.at < s.leaveAt + SHELF_LEAVE + SHELF_IN) out.push(`FridgeStory shelves: the shelves turn into slots (f${s.cache.at}) before the new item is in (f${s.leaveAt + SHELF_LEAVE + SHELF_IN})`);
  return out;
};

// ── rush ─────────────────────────────────────────────────────────────────────────────────────────────────
export const RUSH_LOAD = 75; // the load bar fills in this many frames
export const FIX_TRIP = { go: 46, back: 100, serve: 112 } as const;
/** 0..1 load of the store / database */
export const rushLoad = (r: FridgeRush, f: number): number => {
  if (f < r.hitAt) return 0;
  const up = Math.min(1, (f - r.hitAt) / RUSH_LOAD);
  return f < r.fixAt ? up : up * Math.max(0.12, 1 - (f - r.fixAt) / 40);
};
/** is there a copy in the fridge / cache? milk until it runs out; a fresh copy after the renaming; gone when it expires; back after the one trip */
export const rushStocked = (r: FridgeRush, f: number): boolean => {
  const renamed = r.rename.fridge?.at ?? Infinity;
  if (f < r.emptyAt) return true;
  if (f < renamed) return false;
  if (f < r.expireAt) return true;
  return f >= r.fixAt + FIX_TRIP.back;
};
export const rushProblems = (r: FridgeRush): string[] => {
  const seq: Array<[string, number]> = [['at', r.at], ['empty_at', r.emptyAt], ['go_at', r.goAt], ['expire_at', r.expireAt], ['hit_at', r.hitAt], ['fix_at', r.fixAt]];
  return seq.slice(1).flatMap(([n, v], i) => (v < seq[i][1] ? [`FridgeStory rush: ${n} (f${v}) comes before ${seq[i][0]} (f${seq[i][1]})`] : []));
};

export const fridgeProblems = (p: FridgeStoryProps): string[] => [
  ...(p.trip ? tripProblems(p.trip) : []), ...(p.shelves ? shelfProblems(p.shelves) : []), ...(p.rush ? rushProblems(p.rush) : []),
];

// ── empty-stage lint ─────────────────────────────────────────────────────────────────────────────────────
export const fridgeWindows = (p: FridgeStoryProps): ActivityWindow[] => {
  const w: ActivityWindow[] = [];
  const add = (at: number | undefined, d: number) => { if (at !== undefined) w.push({ from: at, to: at + d }); };
  const ren = (r: Rename) => { for (const x of Object.values(r)) add(x?.at, 20); };
  if (p.hook) { const h = p.hook; for (const a of [h.dbAt, h.changeAt, h.savedAt, h.pageAt]) add(a, 20); for (const a of h.refreshAt) add(a, 30); add(h.compareAt, 60); add(h.fridgeAt, 40); }
  if (p.trip) { const t = p.trip; for (const a of [t.homeAt, t.fridgeAt, t.storeAt]) add(a, 18); for (const x of t.trips) add(x.at, tripFrames(x.kind)); ren(t.rename); for (const g of t.glow) add(g.at, 40); if (t.costs) { add(t.costs.toyAt, 16); add(t.costs.store.at, 20); add(t.costs.fridge.at, 20); } }
  if (p.shelves) {
    const s = p.shelves; add(s.at, 18); for (const x of s.items) add(x.at, 16); add(s.newcomer.at, 18); add(s.oldestAt, 24); add(s.leaveAt, SHELF_LEAVE + SHELF_IN);
    if (s.cache) { const c = s.cache; add(c.at, 34); add(c.fullAt, 14); add(c.newcomerAt, 18); add(c.leaveAt, SHELF_LEAVE + SHELF_IN); add(c.evictedAt, 14); }
  }
  if (p.cards) { for (const x of p.cards.items) add(x.at, 18); for (const a of p.cards.pulses) add(a, 40); add(p.cards.until, 14); }
  if (p.rush) { const r = p.rush; add(r.at, 20); add(r.emptyAt, 16); w.push({ from: r.goAt, to: r.goAt + 130 }); ren(r.rename); add(r.expireAt, 16); w.push({ from: r.hitAt, to: r.fixAt }); add(r.fixAt, FIX_TRIP.serve + 20); }
  for (const x of p.pills) { add(x.at, 14); add(x.until, 12); }
  for (const t of p.tags) add(t.at, 24);
  return w.sort((a, b) => a.from - b.from);
};
