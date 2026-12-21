// HashClock model (TASK-033, EP02 v4): one clean 12-hour clock. Pure + deterministic: ownership comes from ring/simulate.ts with ring size 12 and FIXED
// positions (hour h → position h mod 12, so 12 o'clock = 0). A person belongs to the first server pin at or after their hour, walking clockwise (past 12).
// The view (HashClock.tsx) only maps frames to states; every number on screen (owner, moved count, hours per server) comes from here.
import { pointFor, simulateRing, stateIndexAt, type RingSim, type RingState } from '../ring';
import type { ActivityWindow } from './timeline';

export const CLOCK_SIZE = 12;
export const CLOCK_COLORS = { teal: '#1fd1b2', blue: '#5f8cff', gold: '#e2c43c', orchid: '#cf6bd6' } as const;
export type ClockColor = keyof typeof CLOCK_COLORS;
const COLOR_ORDER: ClockColor[] = ['teal', 'blue', 'gold', 'orchid'];

export type ClockServer = { id: string; label: string; color?: ClockColor; /** hours 1..12 (one pin each; several = virtual nodes, "stickers") */ hours: number[]; active: boolean; /** the pin(s) drop in here */ at: number };
export type ClockEvent = { id: string; at: number; kind: 'crash' | 'leave' | 'join' | 'move'; server: string; /** join / move: the server's new hours */ hours?: number[] };
export type ClockPerson = { name: string; hour: number; at: number };
export type HashClockProps = {
  servers: ClockServer[];
  people: ClockPerson[];
  events: ClockEvent[];
  /** a walk: each named person walks clockwise from their hour to the server they meet (in the state at `at`) and takes its colour */
  walks: Array<{ who: string[]; at: number }>;
  /** every dot shows its owner from here on (no walk); with `follow` the dots also follow later events */
  resolveAt?: number;
  follow?: boolean;
  /** the owner tint on the hours comes on here */
  tintAt?: number;
  tags: Array<{ text: string; at: number; until?: number; accent?: { word: number; tone: 'coral' | 'teal' } }>;
  centerLabel?: { text: string; at: number };
  /** "N of M moved" for one event (N from the sim) + an optional faded comparison line ("counting off: 5 of 6") */
  counter?: { at: number; event: string; ghost?: string };
  /** a two-row comparison card on the right (S08: counting off vs clock) */
  compare?: { at: number; rows: Array<{ label: string; value: string; tone: 'grey' | 'teal'; at: number }> };
  /** bars: hours each server looks after (live from the sim) */
  shares?: { at: number; fair?: boolean };
  notes: Array<{ text: string; at: number }>;
  /** a soft ring around these people ("nothing changes for them") */
  pulses: Array<{ who: string[]; at: number }>;
  hue?: string;
};

export const hourPos = (h: number) => ((h % CLOCK_SIZE) + CLOCK_SIZE) % CLOCK_SIZE;
/** hours clockwise from `from` to `to` (0..11) */
export const hoursCw = (from: number, to: number) => (hourPos(to) - hourPos(from) + CLOCK_SIZE) % CLOCK_SIZE;
export const colorOf = (servers: ClockServer[], id: string): string => {
  const i = servers.findIndex((s) => s.id === id);
  return CLOCK_COLORS[servers[i]?.color ?? COLOR_ORDER[Math.max(0, i) % 4]];
};

export const WALK = { perHour: 9, min: 24, max: 80 } as const;
export const walkFrames = (hours: number) => Math.max(WALK.min, Math.min(WALK.max, 12 + WALK.perHour * hours));
export const EVENT_ANIM = 26;
/** an event re-colours the hours after the pin has landed / left */
export const TINT_DELAY = 10;
/** events of different servers may overlap (each pin glides on its own); 18 f keeps two beats apart */
export const MIN_CLOCK_EVENT_GAP = 18;

export type ClockModel = {
  p: HashClockProps;
  sim: RingSim;
  eventFrames: number[];
  /** per walk: per person the path (from hour, to hour of the pin, server) and its frames */
  walks: Array<{ at: number; legs: Array<{ who: string; from: number; to: number; server: string; frames: number }> }>;
};

export const buildClock = (p: HashClockProps): ClockModel => {
  const sim = simulateRing({
    size: CLOCK_SIZE,
    servers: p.servers.map((s) => ({ id: s.id, label: s.label, active: s.active, pos: s.hours.map(hourPos) })),
    keys: p.people.map((x) => x.name),
    keyPos: Object.fromEntries(p.people.map((x) => [x.name, hourPos(x.hour)])),
    events: p.events.map((e) => ({ id: e.id, kind: e.kind, server: e.server, ...(e.hours ? { pos: e.hours.map(hourPos) } : {}) })),
  });
  const eventFrames = p.events.map((e) => e.at);
  const m: ClockModel = { p, sim, eventFrames, walks: [] };
  m.walks = p.walks.map((w) => {
    const st = sim.states[stateIndexAt(eventFrames, w.at)];
    return {
      at: w.at,
      legs: w.who.map((who) => {
        const from = sim.keyHash[who];
        const pt = pointFor(st.points, from);
        const d = hoursCw(from, pt.hash);
        return { who, from, to: pt.hash, server: pt.server, frames: walkFrames(d) };
      }),
    };
  });
  return m;
};

export const stateAt = (m: ClockModel, f: number): RingState => m.sim.states[stateIndexAt(m.eventFrames, f)];
export const prevStateAt = (m: ClockModel, f: number): { prev: RingState; cur: RingState; since: number } => {
  const i = stateIndexAt(m.eventFrames, f);
  return { prev: m.sim.states[Math.max(0, i - 1)], cur: m.sim.states[i], since: i ? m.eventFrames[i - 1] : -1e9 };
};
/** owner of the hour cell (h-1, h] (h = 1..12) in a state */
export const cellOwner = (st: RingState, h: number): string | undefined => (st.points.length ? pointFor(st.points, hourPos(h)).server : undefined);

/**
 * What a person's dot shows at frame f: the owner it last walked to (or was resolved to), and since when (for the colour change / moved flash).
 * Before any walk / resolve the dot is neutral (owner undefined).
 */
export const shownOwner = (m: ClockModel, who: string, f: number): { owner?: string; since: number; prev?: string } => {
  const marks: Array<{ at: number; owner: string }> = [];
  if (m.p.resolveAt !== undefined) {
    marks.push({ at: m.p.resolveAt, owner: stateAt(m, m.p.resolveAt).owner[who] });
    if (m.p.follow) m.eventFrames.forEach((ef, i) => { if (ef + TINT_DELAY > m.p.resolveAt!) marks.push({ at: ef + TINT_DELAY, owner: m.sim.states[i + 1].owner[who] }); });
  }
  for (const w of m.walks) for (const l of w.legs) if (l.who === who) marks.push({ at: w.at + l.frames, owner: l.server });
  marks.sort((a, b) => a.at - b.at);
  let cur: { owner?: string; since: number; prev?: string } = { since: -1e9 };
  for (const k of marks) {
    if (k.at > f) break;
    if (k.owner !== cur.owner) cur = { owner: k.owner, since: k.at, prev: cur.owner };
  }
  return cur;
};

/** keys whose owner changes on an event (the counter's number) */
export const movedOn = (m: ClockModel, event: string): number => m.sim.states.find((s) => s.event?.id === event)?.moved.length ?? 0;
/** hours each server looks after in a state */
export const hoursOf = (st: RingState, id: string): number => Math.round((st.share[id] ?? 0) * CLOCK_SIZE);

/** TASK-018 lint hook: everything that moves or lands */
export const clockWindows = (p: HashClockProps): ActivityWindow[] => {
  const m = buildClock(p);
  const w: ActivityWindow[] = [];
  const add = (from: number | undefined, len: number) => { if (from !== undefined) w.push({ from, to: from + len }); };
  for (const s of p.servers) add(s.at, 20);
  for (const x of p.people) add(x.at, 16);
  for (const e of p.events) add(e.at, EVENT_ANIM + TINT_DELAY);
  for (const k of m.walks) add(k.at, Math.max(...k.legs.map((l) => l.frames)) + 12);
  add(p.resolveAt, 24); add(p.tintAt, 24);
  for (const t of p.tags) { add(t.at, 24); if (t.until !== undefined) add(t.until, 12); }
  add(p.centerLabel?.at, 20); add(p.counter?.at, 24); add(p.compare?.at, 20);
  for (const r of p.compare?.rows ?? []) add(r.at, 20);
  add(p.shares?.at, 24);
  for (const n of p.notes) add(n.at, 18);
  for (const x of p.pulses) add(x.at, 30);
  return w.sort((a, b) => a.from - b.from);
};
