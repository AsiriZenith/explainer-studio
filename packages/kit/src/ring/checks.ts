// Story checks for HashRing scenes (TASK-020): `expect:` fails the build when the picture would teach something wrong.
//   keys_moved{event,min,max}     keys whose owner changes at that event (ring)
//   mod_n_moved{event,min,max}    keys that `hash mod N` would move on the SAME event and keys
//   owner_of{key,server,window?}  during the window the key's owner is that server in every state on screen
//   arc_share{server,min,max,window?}  during the window the server's share of the ring (percent) is within [min,max] in every state on screen
//   hours{server,min,max,window?}      TASK-033 (HashClock, ring size 12): the same in ring units (hours of the clock)
// Windows are scene frames [from, to]; a state is "on screen" in a window when it is in effect at some frame inside it.
import { stateIndexAt, type RingSim } from './simulate';

export type RingExpect = {
  keys_moved?: Array<{ event: string; min?: number; max?: number }>;
  mod_n_moved?: Array<{ event: string; min?: number; max?: number }>;
  owner_of?: Array<{ key: string; server: string; window?: [number, number] }>;
  arc_share?: Array<{ server: string; min?: number; max?: number; window?: [number, number] }>;
  hours?: Array<{ server: string; min?: number; max?: number; window?: [number, number] }>;
};
export type ResolvedWindow = [number, number];

const statesIn = (eventFrames: number[], sceneFrames: number, w?: ResolvedWindow): number[] => {
  const [a, b] = w ?? [0, sceneFrames];
  const first = stateIndexAt(eventFrames, a), last = stateIndexAt(eventFrames, Math.max(a, b));
  const out: number[] = [];
  for (let i = first; i <= last; i++) out.push(i);
  return out;
};

/** returns the failure messages (empty = the story holds) */
export const checkRing = (
  sim: RingSim, eventFrames: number[], sceneFrames: number,
  ex: RingExpect, windows: { owner_of?: Array<ResolvedWindow | undefined>; arc_share?: Array<ResolvedWindow | undefined>; hours?: Array<ResolvedWindow | undefined> } = {},
): string[] => {
  const fails: string[] = [];
  const stateOf = (event: string, what: string) => {
    const s = sim.states.find((x) => x.event?.id === event);
    if (!s) fails.push(`STORY CHECK: ${what}: no ring event "${event}"`);
    return s;
  };
  const range = (n: number, min?: number, max?: number) => (min !== undefined && n < min ? `at least ${min}` : max !== undefined && n > max ? `at most ${max}` : '');
  for (const c of ex.keys_moved ?? []) {
    const s = stateOf(c.event, 'keys_moved'); if (!s) continue;
    const bad = range(s.moved.length, c.min, c.max);
    if (bad) fails.push(`STORY CHECK failed: ${s.moved.length} key(s) move on "${c.event}" (${s.moved.map((m) => m.key).join(', ') || 'none'}), expected ${bad}`);
  }
  for (const c of ex.mod_n_moved ?? []) {
    const s = stateOf(c.event, 'mod_n_moved'); if (!s) continue;
    const bad = range(s.modN.moved.length, c.min, c.max);
    if (bad) fails.push(`STORY CHECK failed: mod N would move ${s.modN.moved.length} key(s) on "${c.event}", expected ${bad}`);
  }
  (ex.owner_of ?? []).forEach((c, i) => {
    if (!(c.key in sim.keyHash)) { fails.push(`STORY CHECK: owner_of: no key "${c.key}"`); return; }
    for (const si of statesIn(eventFrames, sceneFrames, windows.owner_of?.[i])) {
      const o = sim.states[si].owner[c.key];
      if (o !== c.server) { fails.push(`STORY CHECK failed: key ${c.key} is owned by ${o ?? 'nobody'} in ring state ${si}, expected ${c.server}`); return; }
    }
  });
  (ex.arc_share ?? []).forEach((c, i) => {
    if (!sim.states[0].share || !(c.server in sim.states[0].share)) { fails.push(`STORY CHECK: arc_share: no server "${c.server}"`); return; }
    for (const si of statesIn(eventFrames, sceneFrames, windows.arc_share?.[i])) {
      const pct = Math.round(sim.states[si].share[c.server] * 100);
      const bad = range(pct, c.min, c.max);
      if (bad) { fails.push(`STORY CHECK failed: ${c.server} owns ${pct}% of the ring in ring state ${si}, expected ${bad} %`); return; }
    }
  });
  (ex.hours ?? []).forEach((c, i) => {
    if (!(c.server in sim.states[0].share)) { fails.push(`STORY CHECK: hours: no server "${c.server}"`); return; }
    for (const si of statesIn(eventFrames, sceneFrames, windows.hours?.[i])) {
      const units = Math.round(sim.states[si].share[c.server] * sim.size);
      const bad = range(units, c.min, c.max);
      if (bad) { fails.push(`STORY CHECK failed: ${c.server} looks after ${units} hour(s) in clock state ${si}, expected ${bad}`); return; }
    }
  });
  return fails;
};
