// EP02 toy ring scenarios (TASK-020). Every count the EP02 scripts speak comes from simulateRing() over these inputs (test/ring.test.ts pins them).
// Names were picked by scripts/ring-search.mts so the story reads clearly AND is typical: over 300 other 12-key sets on the same servers the ring moves a
// median of 4 keys when Server 3 crashes (this one: 4), mod N a median of 8 (this one: 8). Labels are "Server n"; the string that is hashed is "Server: n".
import type { RingEvent, RingInput, RingServerSpec } from '../ring/simulate';

export const EP02_KEYS_48 = Array.from({ length: 48 }, (_, i) => `a${i + 1}`);
export const EP02_KEYS = EP02_KEYS_48.slice(0, 12);
export const ep02Servers = (vnodes = 1, weight3 = 1): RingServerSpec[] =>
  [1, 2, 3, 4].map((i) => ({ id: `s${i}`, label: `Server ${i}`, hashName: `Server: ${i}`, vnodes, weight: i === 3 ? weight3 : 1, active: i < 4 }));

/** S05 (lookup, no events) */
export const EP02_S05: RingInput = { servers: ep02Servers(), keys: EP02_KEYS, events: [] };
/** S06: Server 3 crashes */
export const EP02_S06: RingInput = { servers: ep02Servers(), keys: EP02_KEYS, events: [{ id: 'crash', kind: 'crash', server: 's3' }] };
/** S07: Server 4 joins the three-server ring */
export const EP02_S07: RingInput = { servers: ep02Servers(), keys: EP02_KEYS, events: [{ id: 'join', kind: 'join', server: 's4' }] };
/** S08: one point per server, measured by share of the ring */
export const EP02_S08: RingInput = { servers: ep02Servers(), keys: EP02_KEYS_48, events: [] };
/** S09: everyone gets 8 points → Server 3 weight 2 → Server 3 fails */
export const EP02_S09_EVENTS: RingEvent[] = [
  { id: 'vnodes', kind: 'setVnodes', server: ['s1', 's2', 's3'], vnodes: 8 },
  { id: 'weight', kind: 'setVnodes', server: 's3', vnodes: 8, weight: 2 },
  { id: 'crash', kind: 'crash', server: 's3' },
];
export const EP02_S09: RingInput = { servers: ep02Servers(), keys: EP02_KEYS_48, events: EP02_S09_EVENTS };

// ── TASK-021: simpler pictures — 8 keys, 4 points per server (hashed as "Server: 1.1" … "Server: 1.4") ───────────────────────────────────────────────
// Keys a34…a41 (hashes 63 92 74 7 44 12 35 86): Server 1 owns 3, Server 2 owns 2, Server 3 owns 3. Crash of Server 3 moves 3 (all to Server 1), mod N 6;
// Server 4 joins and takes 2 (both from Server 3), mod N 5. Found by scripts/ring-search8.mts, typicality in REPORT-021.
export const EP02_KEYS8 = Array.from({ length: 8 }, (_, i) => `a${34 + i}`);
export const ep02ServersV = (vnodes = 1, weight3 = 1): RingServerSpec[] => ep02Servers(vnodes, weight3).map((s) => ({ ...s, hashSep: '.' }));
export const EP02_V_S05: RingInput = { servers: ep02ServersV(), keys: EP02_KEYS8, events: [] };
export const EP02_V_S06: RingInput = { servers: ep02ServersV(), keys: EP02_KEYS8, events: [{ id: 'crash', kind: 'crash', server: 's3' }] };
export const EP02_V_S07: RingInput = { servers: ep02ServersV(), keys: EP02_KEYS8, events: [{ id: 'join', kind: 'join', server: 's4' }] };
export const EP02_V_S09_EVENTS: RingEvent[] = [
  { id: 'vnodes', kind: 'setVnodes', server: ['s1', 's2', 's3'], vnodes: 4 },
  { id: 'weight', kind: 'setVnodes', server: 's3', vnodes: 4, weight: 2 },
  { id: 'crash', kind: 'crash', server: 's3' },
];
export const EP02_V_S09: RingInput = { servers: ep02ServersV(), keys: EP02_KEYS8, events: EP02_V_S09_EVENTS };
