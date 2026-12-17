// Story checks for CacheFlow scenes (TASK-030): `expect:` fails the build when the picture would teach something wrong.
//   hits{min,max,window?}              hits among the read events inside the window (default: all events)
//   served{event,value}                the value the app got back for that read
//   evicted{event,key}                 the key that left the cache to make room (key null: nothing is evicted)
//   cache_has{key,value?,window}       in every cache state on screen in the window the key is cached (with that value)
//   stale{key,window,is?}              in every cache state on screen in the window the key is stale (is: false = it must NOT be stale)
// Windows are scene frames [from, to]; a state is "on screen" in a window when it is in effect at some frame inside it.
import { cacheStateIndexAt, type CacheSim } from './simulate';

export type CacheExpect = {
  hits?: Array<{ min?: number; max?: number; window?: [number, number] }>;
  served?: Array<{ event: string; value: string }>;
  evicted?: Array<{ event: string; key: string | null }>;
  cache_has?: Array<{ key: string; value?: string; window?: [number, number] }>;
  stale?: Array<{ key: string; window?: [number, number]; is?: boolean }>;
};
export type CacheWindows = { hits?: Array<[number, number] | undefined>; cache_has?: Array<[number, number] | undefined>; stale?: Array<[number, number] | undefined> };

/** `frames[i]` = the frame at which state i+1 is in effect (the frame of event i, plus the delay until its effect shows) */
const statesIn = (frames: number[], sceneFrames: number, w?: [number, number]): number[] => {
  const [a, b] = w ?? [0, sceneFrames];
  const first = cacheStateIndexAt(frames, a), last = cacheStateIndexAt(frames, Math.max(a, b));
  const out: number[] = [];
  for (let i = first; i <= last; i++) out.push(i);
  return out;
};

/** returns the failure messages (empty = the story holds) */
export const checkCache = (sim: CacheSim, eventFrames: number[], effectFrames: number[], sceneFrames: number, ex: CacheExpect, windows: CacheWindows = {}): string[] => {
  const fails: string[] = [];
  const eventState = (id: string, what: string) => {
    const s = sim.states.find((x) => x.event?.id === id);
    if (!s) fails.push(`STORY CHECK: ${what}: no cache event "${id}"`);
    return s;
  };
  (ex.hits ?? []).forEach((c, ci) => {
    const w = windows.hits?.[ci];
    let n = 0;
    sim.states.forEach((s, i) => { if (i > 0 && s.event?.kind === 'read' && s.hit && (!w || (eventFrames[i - 1] >= w[0] && eventFrames[i - 1] <= w[1]))) n++; });
    if (c.min !== undefined && n < c.min) fails.push(`STORY CHECK failed: ${n} hit(s)${w ? ' in the window' : ''}, expected at least ${c.min}`);
    if (c.max !== undefined && n > c.max) fails.push(`STORY CHECK failed: ${n} hit(s)${w ? ' in the window' : ''}, expected at most ${c.max}`);
  });
  for (const c of ex.served ?? []) {
    const s = eventState(c.event, 'served'); if (!s) continue;
    if (s.served !== c.value) fails.push(`STORY CHECK failed: read "${c.event}" is served ${s.served === null ? 'nothing' : `"${s.served}"`}, expected "${c.value}"`);
  }
  for (const c of ex.evicted ?? []) {
    const s = eventState(c.event, 'evicted'); if (!s) continue;
    if (s.evicted !== c.key) fails.push(`STORY CHECK failed: event "${c.event}" evicts ${s.evicted ?? 'nothing'}, expected ${c.key ?? 'nothing'}`);
  }
  (ex.cache_has ?? []).forEach((c, ci) => {
    for (const i of statesIn(effectFrames, sceneFrames, windows.cache_has?.[ci])) {
      const e = sim.states[i].order.find((x) => x.key === c.key);
      if (!e) fails.push(`STORY CHECK failed: "${c.key}" is not in the cache during the window (state ${i}${sim.states[i].event ? `, after ${sim.states[i].event!.id}` : ', start'})`);
      else if (c.value !== undefined && e.value !== c.value) fails.push(`STORY CHECK failed: the cache holds ${c.key} = ${e.value} during the window (state ${i}), expected ${c.value}`);
    }
  });
  (ex.stale ?? []).forEach((c, ci) => {
    const want = c.is !== false;
    for (const i of statesIn(effectFrames, sceneFrames, windows.stale?.[ci])) {
      const isStale = sim.states[i].stale.includes(c.key);
      if (isStale !== want) fails.push(`STORY CHECK failed: "${c.key}" is ${isStale ? 'stale' : 'not stale'} during the window (state ${i}), expected ${want ? 'stale' : 'fresh or absent'}`);
    }
  });
  return fails;
};
