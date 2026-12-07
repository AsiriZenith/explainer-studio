// Which kit features exist yet (TASK-010). The schema accepts every feature the EP01 storyboard needs, so specs validate before the
// component is built (just-in-time kit). A scene that uses a feature that is not implemented BUILDS (draft) but is reported as
// "component pending" and cannot be rendered — TASK-011 builds the component and adds its key to IMPLEMENTED_FEATURES.
import type { GraphSpec } from './schema';

export const FEATURES = {
  'direct-mode': 'NetworkGraph direct mode: clients → server with no load balancer',
  'queue-503': 'NetworkGraph capacity / queue / 503 on the server (+ load bar, queue readout)',
  'ip-hash-pool-change': 'NetworkGraph ipHash pool change: a server leaves, the hash is recomputed over the new pool',
  'ip-hash-chip': 'NetworkGraph hash chip at the LB ("326 mod 3 = 2 → index 2 → Server 3", toy hash)',
  'sessions': 'NetworkGraph session / cart markers on servers (✗ when a user lands without their cart)',
  'client-ips': 'NetworkGraph client IP under the label (User A · 203.0.113.10)',
  'lb-failover': 'NetworkGraph LB failover: standby LB, heartbeat, VIP chip, takeover',
  'title-stamp': 'TitleStamp (paper-title-card): stamped line over a graph',
  'pill-deal': 'PillDeal (doc-park-left-pill-deal): graph parks left, three pills deal in',
} as const;
export type FeatureKey = keyof typeof FEATURES;

/** Features that exist in packages/kit today (TASK-011: all of them). A new feature starts out missing here until it is built. */
export const IMPLEMENTED_FEATURES: ReadonlySet<FeatureKey> = new Set<FeatureKey>(Object.keys(FEATURES) as FeatureKey[]);

/** Features a graph spec uses (implemented or not). */
export const graphFeaturesUsed = (g: GraphSpec): FeatureKey[] => {
  const used: FeatureKey[] = [];
  if (g.routing === 'direct') used.push('direct-mode');
  if (g.server) used.push('queue-503');
  if (g.show.queue) used.push('queue-503');
  if (g.pool_events.length) used.push('ip-hash-pool-change');
  if (g.show.hash_chip) used.push('ip-hash-chip');
  if (g.show.sessions) used.push('sessions');
  if (g.show.client_ips) used.push('client-ips');
  if (g.failover) used.push('lb-failover');
  if (g.stamp) used.push('title-stamp');
  if (g.pills || g.park) used.push('pill-deal');
  return [...new Set(used)];
};

export const pendingGraphFeatures = (g: GraphSpec): FeatureKey[] => graphFeaturesUsed(g).filter((f) => !IMPLEMENTED_FEATURES.has(f));

/** Features whose simulation the kit cannot run yet: the build skips simulate() and the story checks (reported as pending). */
export const SIM_FEATURES: FeatureKey[] = ['direct-mode', 'queue-503', 'ip-hash-pool-change', 'lb-failover'];
