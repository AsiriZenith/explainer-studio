// HashRing model (TASK-020): everything the view needs that is NOT drawing — pure, deterministic, tested (test/hashring.test.ts).
// Resolved props (frames, not words) → ring simulation + event timing + point lifetimes + what is shown at a frame + label layout.
import { RING_SIZE, eventServers, simulateRing, type RingEvent, type RingInput, type RingSim, type RingState } from '../ring';
import { EASE, ramp } from '../fixtures/Polish';

export type HashRingServer = { id: string; label: string; hashName?: string; vnodes: number; weight: number; active: boolean; at: number };
export type HashRingEventProp = { id: string; at: number; kind: RingEvent['kind']; server: string | string[]; vnodes?: number; weight?: number };
export type HashRingProps = {
  hue?: string;
  servers: HashRingServer[];
  keys: string[];
  keysAt: number;
  keyLabels: boolean;
  events: HashRingEventProp[];
  curl?: { at: number };
  /** frame the owner tint comes on; undefined = no tint */
  arcsAt?: number;
  lookups: Array<{ key: string; at: number }>;
  resolveAllAt?: number;
  bars?: { at: number; metric: 'keys' | 'share' };
  moved?: { at: number };
  modN?: { at: number; event: string };
};

// ── geometry ────────────────────────────────────────────────────────────────────────────────────────────
export const CX = 620, CY = 500, R = 235;
export const LINE_W = 1000;
export const BAND = 22;
const TAU = Math.PI * 2;
export type XY = { x: number; y: number };

/** Position of hash `h` (0..100, fractional ok) at `off` px outward from the ring; t = curl progress (0 = number line, 1 = ring). Hash 0 is the top, clockwise.
 *  The curl: the line bends into a U (hash 50 stays at the bottom, the ends rise) and closes into the circle; arc length eases from LINE_W to 2πR. */
export const ringXY = (h: number, off = 0, t = 1): XY & { nx: number; ny: number } => {
  const L = LINE_W + (TAU * R - LINE_W) * t;
  const my = CY + 120 + (R - 120) * t; // y of hash 50
  const frac = h / RING_SIZE;
  if (t < 1e-3) return { x: CX + (frac - 0.5) * L, y: my + off, nx: 0, ny: 1 };
  const phi = TAU * t, rho = L / phi, ang = Math.PI + (frac - 0.5) * phi;
  const nx = Math.sin(ang), ny = -Math.cos(ang), cy = my - rho;
  return { x: CX + (rho + off) * nx, y: cy + (rho + off) * ny, nx, ny };
};
/** angle (radians, clockwise from the top) of a hash on the finished ring */
export const hashAngle = (h: number) => (h / RING_SIZE) * TAU;
export const angleXY = (a: number, off: number): XY => ({ x: CX + (R + off) * Math.sin(a), y: CY - (R + off) * Math.cos(a) });

// ── timing constants (frames after the event's `at`) ───────────────────────────────────────────────────
export const POP = 16;
export const CRASH_FLASH = 12, FADE_DUR = 14;
export const RECOLOR_DUR = 30, CELL_WAVE = 22;
export const GLIDE_DUR = 30, STAY_DUR = 26;
export const LOOKUP_SWEEP = 28, LOOKUP_TAIL = 24;
export const MIN_EVENT_GAP = 90;

export type EventTiming = { at: number; fadeAt: number; recolorAt: number; glideAt: number; stayAt: number; end: number; glide: Array<{ key: string; from: string; to: string; start: number; land: number }> };

export const eventTiming = (e: HashRingEventProp, st: RingState, keyHash: Record<string, number>): EventTiming => {
  const crash = e.kind === 'crash' || e.kind === 'leave';
  const fadeAt = e.at + (e.kind === 'crash' ? CRASH_FLASH : 4);
  const recolorAt = e.at + (crash ? 20 : e.kind === 'join' ? 8 : 10);
  const glideAt = e.at + (crash ? 34 : e.kind === 'join' ? 30 : 36);
  // moved keys glide in clockwise order of their hash
  const moved = [...st.moved].sort((a, b) => keyHash[a.key] - keyHash[b.key]);
  const stagger = moved.length > 1 ? Math.min(6, Math.floor(60 / (moved.length - 1))) : 0;
  const glide = moved.map((m, i) => ({ key: m.key, from: m.from, to: m.to, start: glideAt + i * stagger, land: glideAt + i * stagger + GLIDE_DUR }));
  const lastLand = glide.length ? glide[glide.length - 1].land : glideAt;
  return { at: e.at, fadeAt, recolorAt, glideAt, stayAt: glideAt, end: Math.max(lastLand, recolorAt + RECOLOR_DUR + CELL_WAVE) + 14, glide };
};

export type PointLife = { name: string; server: string; hash: number; n: number; from: number; to: number; crashed: boolean; popOrder: number; /** frame of the event that removes the point */ goneAt: number };

export type RingModel = {
  props: HashRingProps;
  sim: RingSim;
  eventFrames: number[];
  timings: EventTiming[];
  lives: PointLife[];
  /** server order index (shape / tint strength) */
  order: Record<string, number>;
};

export const ringInputOf = (p: HashRingProps): RingInput => ({
  servers: p.servers.map((s) => ({ id: s.id, label: s.label, ...(s.hashName ? { hashName: s.hashName } : {}), vnodes: s.vnodes, weight: s.weight, active: s.active })),
  keys: p.keys,
  events: p.events.map((e) => ({ id: e.id, kind: e.kind, server: e.server, ...(e.vnodes !== undefined ? { vnodes: e.vnodes } : {}), ...(e.weight !== undefined ? { weight: e.weight } : {}) })),
});

export const buildRingModel = (p: HashRingProps): RingModel => {
  const sim = simulateRing(ringInputOf(p));
  const eventFrames = p.events.map((e) => e.at);
  const timings = p.events.map((e, i) => eventTiming(e, sim.states[i + 1], sim.keyHash));
  const order: Record<string, number> = {};
  p.servers.forEach((s, i) => { order[s.id] = i; });
  // point lifetimes: a point appears when it is new in a state, vanishes when it is gone from the next one
  const lives: PointLife[] = [];
  const open = new Map<string, PointLife>();
  const spawn = (pt: { name: string; server: string; hash: number; n: number }, from: number, popOrder: number) => {
    const life: PointLife = { name: pt.name, server: pt.server, hash: pt.hash, n: pt.n, from, to: Infinity, crashed: false, popOrder, goneAt: Infinity };
    lives.push(life); open.set(`${pt.name}@${pt.hash}`, life);
  };
  const atOf = (sid: string) => p.servers.find((s) => s.id === sid)?.at ?? 0;
  sim.states[0].points.forEach((pt, i) => spawn(pt, atOf(pt.server), i));
  for (let k = 1; k < sim.states.length; k++) {
    const prev = sim.states[k - 1], cur = sim.states[k], tm = timings[k - 1], ev = p.events[k - 1];
    const curKeys = new Set(cur.points.map((x) => `${x.name}@${x.hash}`));
    for (const pt of prev.points) { const key = `${pt.name}@${pt.hash}`; if (!curKeys.has(key)) { const l = open.get(key)!; l.to = tm.fadeAt; l.goneAt = tm.at; l.crashed = ev.kind === 'crash'; open.delete(key); } }
    let i = 0;
    for (const pt of cur.points) if (!open.has(`${pt.name}@${pt.hash}`)) spawn(pt, tm.at + (ev.kind === 'setVnodes' ? Math.min(i++ * 2, 24) : 0), i);
  }
  return { props: p, sim, eventFrames, timings, lives, order };
};

/** index of the ring state in effect at frame f (events have started) */
export const stateAt = (m: RingModel, f: number) => m.eventFrames.filter((a) => a <= f).length;

/** owner of a key as DRAWN at frame f: a moved key changes owner when its glide lands */
export const shownOwner = (m: RingModel, key: string, f: number): string | undefined => {
  let cur = m.sim.states[0].owner[key];
  m.timings.forEach((t) => { const g = t.glide.find((x) => x.key === key); if (g && f >= g.land) cur = g.to; });
  return cur;
};

/** cell h's display value at frame f: [owner before, owner after, blend 0..1] — cells recolor as a wave clockwise from the changed point */
export const cellOwners = (m: RingModel, f: number): Array<{ a?: string; b?: string; p: number }> => {
  const k = stateAt(m, f);
  const cur = m.sim.states[k], prev = k > 0 ? m.sim.states[k - 1] : undefined;
  const own = (s: RingState, h: number) => (s.points.length ? (s.points.find((x) => x.hash >= h) ?? s.points[0]).server : undefined);
  const t = k > 0 ? m.timings[k - 1] : undefined;
  const origin = k > 0 ? originHash(m, k) : 0;
  const out: Array<{ a?: string; b?: string; p: number }> = [];
  for (let h = 0; h < RING_SIZE; h++) {
    const b = own(cur, h);
    if (!prev || !t) { out.push({ a: b, b, p: 1 }); continue; }
    const a = own(prev, h);
    const delay = (((h - origin + RING_SIZE) % RING_SIZE) / RING_SIZE) * CELL_WAVE;
    out.push({ a, b, p: ramp(f, t.recolorAt + delay, RECOLOR_DUR, EASE.smooth) });
  }
  return out;
};
/** where the recolor wave starts: the hash of the point that disappeared / appeared first */
export const originHash = (m: RingModel, k: number): number => {
  const ev = m.props.events[k - 1];
  const prev = m.sim.states[k - 1], cur = m.sim.states[k];
  const was = new Set(prev.points.map((x) => `${x.name}@${x.hash}`)), is = new Set(cur.points.map((x) => `${x.name}@${x.hash}`));
  const diff = [...prev.points.filter((x) => !is.has(`${x.name}@${x.hash}`)), ...cur.points.filter((x) => !was.has(`${x.name}@${x.hash}`))];
  void ev;
  return diff.length ? diff.sort((a, b) => a.hash - b.hash)[0].hash : 0;
};

/** per-server value shown in the bars: keys (steps as glides land) or share (percent, eased with the recolor) */
export const barValue = (m: RingModel, server: string, f: number, metric: 'keys' | 'share'): number => {
  if (metric === 'keys') return m.props.keys.filter((k) => f >= m.props.keysAt && shownOwner(m, k, f) === server).length;
  const k = stateAt(m, f);
  const cur = m.sim.states[k].share[server] * 100;
  if (k === 0) return cur;
  const t = m.timings[k - 1];
  return m.sim.states[k - 1].share[server] * 100 + (cur - m.sim.states[k - 1].share[server] * 100) * ramp(f, t.recolorAt, RECOLOR_DUR + CELL_WAVE, EASE.smooth);
};

/** keys moved so far (landed) by the latest event that has started */
export const movedSoFar = (m: RingModel, f: number): { n: number; event?: string } => {
  const k = stateAt(m, f);
  if (k === 0) return { n: 0 };
  return { n: m.timings[k - 1].glide.filter((g) => f >= g.land).length, event: m.props.events[k - 1].id };
};

// ── label layout ────────────────────────────────────────────────────────────────────────────────────────
export type LabelItem = { id: string; angle: number; w: number; h: number; /** distance from the ring centre line to the label's nearest edge */ edge: number };
const boxCenter = (it: LabelItem) => {
  const dx = Math.sin(it.angle), dy = -Math.cos(it.angle);
  const ext = Math.abs(dx) * it.w / 2 + Math.abs(dy) * it.h / 2;
  const r = R + it.edge + ext;
  return { x: CX + r * dx, y: CY + r * dy };
};
export const labelBox = (it: LabelItem) => { const c = boxCenter(it); return { x: c.x - it.w / 2, y: c.y - it.h / 2, w: it.w, h: it.h, cx: c.x, cy: c.y }; };
/** Pushes overlapping labels apart along the circle (deterministic relaxation). Returns the adjusted angles. */
export const layoutLabels = (items: LabelItem[], gap = 8): Record<string, number> => {
  const a = items.map((i) => ({ ...i }));
  for (let iter = 0; iter < 120; iter++) {
    let moved = false;
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) {
      const A = labelBox(a[i]), B = labelBox(a[j]);
      if (A.x < B.x + B.w + gap && A.x + A.w + gap > B.x && A.y < B.y + B.h + gap && A.y + A.h + gap > B.y) {
        const d = ((a[j].angle - a[i].angle + Math.PI * 3) % TAU) - Math.PI; // signed, >0: j clockwise of i
        const s = d >= 0 ? 1 : -1;
        a[i].angle -= s * 0.012; a[j].angle += s * 0.012; moved = true;
      }
    }
    if (!moved) break;
  }
  return Object.fromEntries(a.map((x) => [x.id, x.angle]));
};
export const textW = (s: string, perChar: number) => Math.ceil(s.length * perChar);

/** Activity windows (lint hook): every beat the view draws. Pure. */
export const ringWindows = (p: HashRingProps, fps = 30): Array<{ from: number; to: number }> => {
  void fps;
  const m = buildRingModel(p);
  const w: Array<{ from: number; to: number }> = [];
  if (p.curl) w.push({ from: p.curl.at, to: p.curl.at + 44 });
  for (const l of m.lives) if (l.from < Infinity) w.push({ from: l.from, to: l.from + POP + 8 });
  if (p.keys.length) w.push({ from: p.keysAt, to: p.keysAt + 14 + Math.min(p.keys.length, 12) * 3 });
  if (p.arcsAt !== undefined) w.push({ from: p.arcsAt, to: p.arcsAt + 24 });
  for (const l of p.lookups) w.push({ from: l.at, to: l.at + LOOKUP_SWEEP + LOOKUP_TAIL });
  if (p.resolveAllAt !== undefined) w.push({ from: p.resolveAllAt, to: p.resolveAllAt + 24 });
  for (const t of m.timings) {
    w.push({ from: t.at, to: t.end });
  }
  if (p.bars) w.push({ from: p.bars.at, to: p.bars.at + 20 });
  if (p.moved) w.push({ from: p.moved.at, to: p.moved.at + 20 });
  if (p.modN) { const e = m.sim.states.find((s) => s.event?.id === p.modN!.event); w.push({ from: p.modN.at, to: p.modN.at + 20 + Math.max(e?.moved.length ?? 0, e?.modN.moved.length ?? 0) * 3 }); }
  void eventServers;
  return w;
};
