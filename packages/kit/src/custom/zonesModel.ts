// Zones model (TASK-021): the shared, pure part of the two simpler consistent-hash views — "Zones" (a pie) and "Road" (a straight line that wraps).
// Both views draw the SAME thing from the SAME ring simulation (ring/simulate.ts, unchanged): who owns which stretch of the hash space, as an AREA.
// Resolved props (frames, not words) → simulation + owner per sub-cell + what is shown at a frame (area runs, key owners, flashes, counters) + curl geometry.
// Deterministic (no Date / Math.random). Tested in test/zones.test.ts.
import { EASE, ramp } from '../fixtures/Polish';
import { RING_SIZE, eventServers, lookupWalk, pointFor, simulateRing, type RingEvent, type RingSim, type RingState } from '../ring';
import type { ActivityWindow } from './timeline';

export type ZonesServer = { id: string; label: string; hashName?: string; hashSep?: string; vnodes: number; weight: number; active: boolean; /** frame the point lands (initial servers) */ at: number };
export type ZonesEvent = {
  id: string; kind: RingEvent['kind']; server: string | string[]; vnodes?: number; weight?: number;
  /** frame the event starts: crash = coral flash + name struck out; join / setVnodes = the new points pop */
  at: number;
  /** frame the area change sweeps (default: crash at + FLASH, others at + POP) */
  sweepAt?: number;
  /** frame the crashed points fade (default: at + FLASH) */
  pointAt?: number;
  /** crash: frame the dead area flashes again (its arc does not vanish) */
  arcAt?: number;
  /** join: frame the dashed split line is drawn (default: when the point pops) */
  splitAt?: number;
};
export type ZonesLookup = { key: string; /** frame the arrow starts */ at: number; /** frame the key dot appears (omit: it is already there) */ showAt?: number };
export type ZonesProps = {
  hue?: string;
  servers: ZonesServer[];
  keys: string[];
  events: ZonesEvent[];
  /** the number line appears (0) and curls into the ring; Road also unrolls again at `unrollAt` */
  curl?: { lineAt: number; at: number; dur?: number; unrollAt?: number; unrollDur?: number };
  /** frame the areas (owner patterns + names) come on; omit = no areas (points only) */
  areasAt?: number;
  /** key dots that are in no lookup land at this frame, already in their owner's pattern */
  restAt?: number;
  lookups: ZonesLookup[];
  /** name each area (default true) */
  names?: boolean;
  /** percent written in each area */
  pctAt?: number;
  /** per-server share bars */
  barsAt?: number;
  /** "moved N / total" counter; ticks `event`'s moved keys one by one from `at` */
  counter?: { at: number; event: string; /** frames the counter flashes (three of eight) */ pulses?: number[] };
  modN?: { at: number; event: string };
  /** replaces the counter and strip with a short text chip */
  chip?: { at: number; text: string; /** frames it stays (default: to the end) */ len?: number };
  /** dim every area but this server's */
  focus?: Array<{ server: string | string[]; at: number }>;
  /** name the first key dot that lands ("key"), fades after ~2 s */
  keyLabel?: boolean;
  /** "0 … 99 meet here" at the seam (the ring top) from this frame, once */
  seamLabel?: number;
  /** the share bars fade out here */
  barsOff?: number;
  /** the share bars come back (closing beat) */
  barsBack?: number;
  /** Road: "the end joins the start" arrow (label shown with `label`) */
  wrap?: { at: number; label?: boolean };
  /** a look-here beat: the points glow once (all of them, or one server's), or the share bars flash, or the seam (hash 0) glows */
  pulses?: ZonesPulse[];
  /** hide the "0" label at this frame */
  zeroOffAt?: number;
  /** name one server's points "Server 1.1", "Server 1.2" … for `len` frames (default 90) from `at` (TASK-024: S09 "hashed many times, with a counter") */
  pointNames?: { server: string; at: number; len?: number };
  /** a small tag next to one server's share bar from `at` on */
  barTag?: { server: string; at: number; text: string };
};

export type ZonesPulse = number | { at: number; /** trace the rim arc of this server (from the previous point to its own) */ server?: string; bars?: boolean; seam?: boolean; /** the toy hash label */ label?: boolean; /** frames the trace takes (default 40) */ dur?: number };
export const pulseOf = (p: ZonesPulse): { at: number; server?: string; bars?: boolean; seam?: boolean; label?: boolean; dur?: number } => (typeof p === 'number' ? { at: p } : p);
export const PULSE = 26;
/** scale of the toy hash label: it swells once at each label pulse */
export const labelPulse = (ps: ZonesPulse[] | undefined, f: number): number => {
  const u = (ps ?? []).map(pulseOf).filter((q) => q.label).map((q) => (f - q.at) / PULSE).find((x) => x >= 0 && x < 1);
  return u === undefined ? 1 : 1 + 0.35 * Math.sin(Math.PI * u);
};

export const SUB = 4; // sub-cells per hash value
export const NCELL = RING_SIZE * SUB;
export const FLASH = 16; // crash: coral flash before the sweep
export const POP = 14; // join / vnodes: points pop before the sweep
export const SWEEP = 44;
export const HOP = 26; // a moved key's hop + teal flash
export const LOOKUP_SWEEP = 38;
export const PIP = 4; // frames between pips filling
export const POINT_IN = 8;
export const POINT_OUT = 10;

export type ZonesPoint = { name: string; server: string; hash: number; n: number; from: number; to: number; /** event that added it (−1 = initial) */ event: number };
export type ZonesRun = { a: number; b: number; server: string; dead: boolean };
export type ZonesMove = { key: string; event: number; from: string; to: string; at: number };
export type ZonesModel = {
  props: ZonesProps;
  sim: RingSim;
  cells: string[][];
  sweepAt: number[];
  flashAt: number[];
  points: ZonesPoint[];
  moves: ZonesMove[];
  serverIndex: Record<string, number>;
  /** frame from which a key carries its owner's pattern (lookup key: when its first arrow lands; rest: restAt) */
  ownedFrom: Record<string, number>;
  shownFrom: Record<string, number>;
};

export const cellOwnersOf = (st: RingState): string[] =>
  Array.from({ length: NCELL }, (_, j) => (st.points.length ? pointFor(st.points, Math.ceil((j + 0.5) / SUB) % RING_SIZE).server : ''));
export const keyCell = (hash: number): number => (((hash * SUB - 1) % NCELL) + NCELL) % NCELL;
const sweepEase = EASE.smooth;

export const buildZones = (props: ZonesProps): ZonesModel => {
  const sim = simulateRing({
    servers: props.servers.map((s) => ({ id: s.id, label: s.label, ...(s.hashName ? { hashName: s.hashName } : {}), ...(s.hashSep ? { hashSep: s.hashSep } : {}), vnodes: s.vnodes, weight: s.weight, active: s.active })),
    keys: props.keys,
    events: props.events.map((e) => ({ id: e.id, kind: e.kind, server: e.server, ...(e.vnodes !== undefined ? { vnodes: e.vnodes } : {}), ...(e.weight !== undefined ? { weight: e.weight } : {}) })),
  });
  const cells = sim.states.map(cellOwnersOf);
  const sweepAt = props.events.map((e) => e.sweepAt ?? e.at + (e.kind === 'crash' ? FLASH : POP));
  const flashAt = props.events.map((e) => e.at);
  const serverIndex: Record<string, number> = {};
  props.servers.forEach((s, i) => { serverIndex[s.id] = i; });

  // point lifetimes: initial points land with their server; new points pop at the event; crashed points fade at pointAt
  const points: ZonesPoint[] = [];
  const open = new Map<string, ZonesPoint>();
  const keyOf = (p: { name: string; hash: number }) => `${p.name}@${p.hash}`;
  sim.states[0].points.forEach((p) => { const z: ZonesPoint = { name: p.name, server: p.server, hash: p.hash, n: p.n, from: props.servers[serverIndex[p.server]].at, to: Infinity, event: -1 }; points.push(z); open.set(keyOf(p), z); });
  props.events.forEach((e, i) => {
    const st = sim.states[i + 1];
    const now = new Set(st.points.map(keyOf));
    for (const [k, z] of [...open]) if (!now.has(k)) { z.to = e.pointAt ?? e.at + (e.kind === 'crash' ? FLASH : 0); open.delete(k); }
    let nth = 0;
    for (const p of st.points) if (!open.has(keyOf(p))) { const z: ZonesPoint = { name: p.name, server: p.server, hash: p.hash, n: p.n, from: e.at + nth * 3, to: Infinity, event: i }; nth++; points.push(z); open.set(keyOf(p), z); }
  });

  // moved keys: the frame the sweep reaches each key's sub-cell
  const moves: ZonesMove[] = [];
  props.events.forEach((_, i) => {
    const info = changedRuns(cells[i], cells[i + 1]);
    for (const m of sim.states[i + 1].moved) {
      const j = keyCell(sim.keyHash[m.key]);
      const q = info.dist[j] >= 0 ? (info.dist[j] + 0.5) / info.len[j] : 1;
      let f = 0;
      while (f < SWEEP && sweepEase(f / SWEEP) < q) f++;
      moves.push({ key: m.key, event: i, from: m.from, to: m.to, at: sweepAt[i] + f });
    }
  });

  const lookedUp = new Map<string, ZonesLookup>();
  for (const l of props.lookups) if (!lookedUp.has(l.key)) lookedUp.set(l.key, l);
  const ownedFrom: Record<string, number> = {}, shownFrom: Record<string, number> = {};
  for (const k of props.keys) {
    const l = lookedUp.get(k);
    if (l) { shownFrom[k] = l.showAt ?? props.restAt ?? 0; ownedFrom[k] = l.showAt !== undefined || props.restAt === undefined ? l.at + LOOKUP_SWEEP : props.restAt; }
    else { shownFrom[k] = props.restAt ?? Infinity; ownedFrom[k] = props.restAt ?? Infinity; }
  }
  return { props, sim, cells, sweepAt, flashAt, points, moves, serverIndex, ownedFrom, shownFrom };
};

/** maximal runs (cyclic) of sub-cells whose owner differs between two states: `dist` = sub-cells from the run's clockwise end (−1 = unchanged), `len` = run length */
export const changedRuns = (from: string[], to: string[]): { dist: number[]; len: number[] } => {
  const n = from.length;
  const ch = from.map((o, j) => o !== to[j]);
  const dist = new Array<number>(n).fill(-1), len = new Array<number>(n).fill(0);
  if (ch.every(Boolean)) { for (let j = 0; j < n; j++) { dist[j] = n - 1 - j; len[j] = n; } return { dist, len }; }
  const start = ch.indexOf(false); // a sub-cell that did not change: runs never cross it
  for (let k = 1; k <= n; k++) {
    const j0 = (start + k) % n;
    if (!ch[j0]) continue;
    let e = j0, size = 0;
    while (ch[(e + 1) % n]) { e = (e + 1) % n; size++; }
    size++;
    for (let t = 0, j = j0; t < size; t++, j = (j + 1) % n) { dist[j] = size - 1 - t; len[j] = size; }
    k += size - 1;
  }
  return { dist, len };
};

export type ZonesView = {
  /** sub-cell display: owner + dead flag */
  owner: string[];
  dead: boolean[];
  runs: ZonesRun[];
  /** index of the event being swept, if any */
  sweeping: number;
  /** state whose areas are (almost) shown */
  state: RingState;
  shares: Record<string, number>;
};

export const stateIndexOf = (m: ZonesModel, frame: number): number => m.sweepAt.filter((a) => a <= frame).length;

export const viewAt = (m: ZonesModel, frame: number): ZonesView => {
  const i = stateIndexOf(m, frame);
  let sweeping = -1;
  let owner: string[], dead: boolean[] = new Array<boolean>(NCELL).fill(false);
  const e = i - 1;
  if (e >= 0 && frame < m.sweepAt[e] + SWEEP) {
    sweeping = e;
    const p = sweepEase((frame - m.sweepAt[e]) / SWEEP);
    const from = m.cells[e], to = m.cells[e + 1];
    const { dist, len } = changedRuns(from, to);
    const crash = m.props.events[e].kind === 'crash';
    owner = from.map((o, j) => {
      if (dist[j] < 0) return o;
      const revealed = (dist[j] + 0.5) / len[j] <= p;
      if (!revealed && crash) dead[j] = true;
      return revealed ? to[j] : o;
    });
  } else {
    owner = m.cells[i].slice();
    const nx = m.props.events[i];
    if (nx && nx.kind === 'crash' && frame >= nx.at) {
      const dying = new Set(eventServers(nx));
      owner.forEach((o, j) => { if (dying.has(o)) dead[j] = true; });
    }
  }
  // merge into runs (cyclic)
  const runs: ZonesRun[] = [];
  let j = 0;
  while (j < NCELL) {
    let k = j;
    while (k + 1 < NCELL && owner[k + 1] === owner[j] && dead[k + 1] === dead[j]) k++;
    runs.push({ a: j / SUB, b: (k + 1) / SUB, server: owner[j], dead: dead[j] });
    j = k + 1;
  }
  if (runs.length > 1) {
    const f = runs[0], l = runs[runs.length - 1];
    if (f.server === l.server && f.dead === l.dead) { runs.pop(); runs[0] = { a: l.a - RING_SIZE, b: f.b, server: f.server, dead: f.dead }; }
  }
  const shares: Record<string, number> = {};
  for (const r of runs) if (r.server) shares[r.server] = (shares[r.server] ?? 0) + (r.b - r.a);
  return { owner, dead, runs, sweeping, state: m.sim.states[i], shares };
};

/** the owner (and dead flag) a key shows at a frame: the owner of the sub-cell it sits in */
export const keyOwnerAt = (m: ZonesModel, v: ZonesView, key: string): { server: string; dead: boolean } => {
  const j = keyCell(m.sim.keyHash[key]);
  return { server: v.owner[j], dead: v.dead[j] };
};

/** 0..1 teal flash of a key that has just changed owner (null = none) */
export const keyFlashAt = (m: ZonesModel, key: string, frame: number): number | null => {
  for (const mv of m.moves) if (mv.key === key && frame >= mv.at - 6 && frame < mv.at + HOP) return (frame - (mv.at - 6)) / (HOP + 6);
  return null;
};

export const pointAlpha = (z: ZonesPoint, frame: number): number => ramp(frame, z.from, POINT_IN, EASE.snappy) * (1 - ramp(frame, z.to, POINT_OUT, EASE.swift));

/** is the key's dot shown, and does it carry its owner's pattern yet? */
export const keyShown = (m: ZonesModel, key: string, frame: number) => frame >= m.shownFrom[key];
export const keyOwned = (m: ZonesModel, key: string, frame: number) => frame >= m.ownedFrom[key];

/** moved counter at a frame: from counter.at (the word that says the number) the FINAL count is shown at once; only the pips fill one by one */
export const counterAt = (m: ZonesModel, frame: number): { n: number; total: number; pips: number } | null => {
  const c = m.props.counter;
  if (!c || frame < c.at) return null;
  const idx = m.props.events.findIndex((e) => e.id === c.event);
  const moved = idx >= 0 ? m.sim.states[idx + 1].moved.length : 0;
  return { n: moved, total: m.props.keys.length, pips: Math.min(moved, Math.floor((frame - c.at) / PIP) + 1) };
};
export const modNAt = (m: ZonesModel, frame: number): { n: number; total: number; pips: number } | null => {
  const c = m.props.modN;
  if (!c || frame < c.at) return null;
  const idx = m.props.events.findIndex((e) => e.id === c.event);
  const moved = idx >= 0 ? m.sim.states[idx + 1].modN.moved.length : 0;
  return { n: moved, total: m.props.keys.length, pips: Math.min(moved, Math.floor((frame - c.at) / PIP) + 1) };
};

/** lookup arrow: from the key's hash clockwise to its owner's point (in the state shown), distance in hash units */
export const lookupArrow = (m: ZonesModel, l: ZonesLookup, frame: number): { from: number; to: number; dist: number; p: number } | null => {
  if (frame < l.at) return null;
  const st = m.sim.states[stateIndexOf(m, l.at)];
  const w = lookupWalk(st, m.sim.keyHash[l.key]);
  return { from: m.sim.keyHash[l.key], to: w.point.hash, dist: w.distance, p: ramp(frame, l.at, LOOKUP_SWEEP, EASE.smooth) };
};

// ── curl: the number line bends into the ring with constant curvature (a ruler into a hoop) ──────────────────────────────────────────────────────────
export type XY = { x: number; y: number };
/** curl progress at a frame (0 = straight line, 1 = closed ring); Road unrolls again at unrollAt */
export const curlT = (c: NonNullable<ZonesProps['curl']>, frame: number): number => {
  const up = ramp(frame, c.at, c.dur ?? 54, EASE.smooth);
  return c.unrollAt === undefined ? up : up * (1 - ramp(frame, c.unrollAt, c.unrollDur ?? 40, EASE.smooth));
};
/** The line bends like a ruler into a hoop: constant curvature, hanging from its middle (hash 50) like an upside-down U that closes at the bottom; in the last
 *  fifth of the bend the closing ring turns half a turn about its centre so that hash 0 ends at the top and the numbers run clockwise.
 *  `mid` is where the middle of the line is while it bends (before the turn). Returns n points, hash 0 first. */
export const curlPoints = (L: number, t: number, mid: XY, n = 97): XY[] => {
  const k = (Math.PI * 2 * t) / L;
  const rho = Math.PI * EASE.smooth(Math.min(1, Math.max(0, (t - 0.8) / 0.2)));
  return Array.from({ length: n }, (_, i) => {
    const s = (i / (n - 1) - 0.5) * L;
    if (t < 1e-4) return { x: mid.x + s, y: mid.y };
    const lx = Math.sin(k * s) / k, ly = (1 - Math.cos(k * s)) / k, cy = 1 / k;
    const dx = lx, dy = ly - cy, c = Math.cos(rho), sn = Math.sin(rho);
    return { x: mid.x + dx * c - dy * sn, y: mid.y + cy + dx * sn + dy * c };
  });
};

/** activity windows for the empty-stage lint (scene-relative frames) */
export const zonesWindows = (p: ZonesProps): ActivityWindow[] => {
  const w: ActivityWindow[] = [];
  const add = (a: number | undefined, len = 20) => { if (a !== undefined && Number.isFinite(a)) w.push({ from: a, to: a + len }); };
  if (p.curl) { add(p.curl.lineAt, 16); w.push({ from: p.curl.at, to: p.curl.at + (p.curl.dur ?? 54) }); if (p.curl.unrollAt !== undefined) w.push({ from: p.curl.unrollAt, to: p.curl.unrollAt + (p.curl.unrollDur ?? 40) }); }
  p.servers.forEach((s) => s.active && add(s.at, POINT_IN + 6));
  add(p.areasAt, 24); add(p.restAt, 24); add(p.pctAt, 24); add(p.barsAt, 24);
  for (const l of p.lookups) { add(l.showAt, 14); w.push({ from: l.at, to: l.at + LOOKUP_SWEEP + 16 }); }
  for (const e of p.events) { add(e.at, FLASH + 8); w.push({ from: e.sweepAt ?? e.at + (e.kind === 'crash' ? FLASH : POP), to: (e.sweepAt ?? e.at + (e.kind === 'crash' ? FLASH : POP)) + SWEEP + HOP }); }
  if (p.counter) w.push({ from: p.counter.at, to: p.counter.at + 8 * PIP + 12 });
  if (p.modN) w.push({ from: p.modN.at, to: p.modN.at + 8 * PIP + 12 });
  add(p.seamLabel, 30); add(p.barsOff, 16); add(p.pointNames?.at, p.pointNames?.len ?? 90); add(p.barTag?.at, 24);
  add(p.chip?.at, 24); add(p.wrap?.at, 30);
  for (const f of p.focus ?? []) add(f.at, 20);
  for (const f of p.pulses ?? []) { const q = pulseOf(f); add(q.at, q.server ? (q.dur ?? 40) + 20 : PULSE); }
  for (const f of p.counter?.pulses ?? []) add(f, 20);
  for (const e of p.events) { add(e.arcAt, 24); add(e.splitAt, 24); }
  return w;
};

/** Where each server's NAME sits (hash position of its middle), stable across events: the middle of its longest run in the first state it appears in; after an event
 *  it only moves when that spot is no longer inside the server's longest run (so a crash does not make the neighbour's name jump, a join moves only the split slice's name). */
export const labelMids = (m: ZonesModel, stateIdx: number): Record<string, number> => {
  const mids: Record<string, number> = {};
  for (let k = 0; k <= Math.min(stateIdx, m.cells.length - 1); k++) {
    const runs = new Map<string, { a: number; b: number }>();
    const cells = m.cells[k];
    let j = 0;
    while (j < NCELL) {
      let e = j;
      while (e + 1 < NCELL && cells[e + 1] === cells[j]) e++;
      const cur = { a: j / SUB, b: (e + 1) / SUB };
      const prev = runs.get(cells[j]);
      if (cells[j] && (!prev || cur.b - cur.a > prev.b - prev.a)) runs.set(cells[j], cur);
      j = e + 1;
    }
    // a run that wraps the seam joins its first and last piece
    if (cells[0] && cells[0] === cells[NCELL - 1]) {
      let a = NCELL - 1; while (a > 0 && cells[a - 1] === cells[0]) a--;
      let b = 0; while (b + 1 < NCELL && cells[b + 1] === cells[0]) b++;
      const wrap = { a: a / SUB - RING_SIZE, b: (b + 1) / SUB };
      const prev = runs.get(cells[0]);
      if (!prev || wrap.b - wrap.a > prev.b - prev.a) runs.set(cells[0], wrap);
    }
    for (const [id, r] of runs) {
      const old = mids[id];
      const inside = old !== undefined && ((old >= r.a && old <= r.b) || (old - RING_SIZE >= r.a && old - RING_SIZE <= r.b) || (old + RING_SIZE >= r.a && old + RING_SIZE <= r.b));
      if (!inside) mids[id] = (r.a + r.b) / 2;
    }
  }
  return mids;
};
