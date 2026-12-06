// EXTENDED COPY of technical-story-engine src/shared/architecture/node-semantics.ts (read-only source).
// Original kinds: client, application, cache, database (role + shape; colour is never the only cue).
// Added for NetworkGraph: loadBalancer, server. Accents re-mapped to the series palette
// (structure = blue; teal/coral are reserved for state, so they are NOT kind colours here).
import { COLORS } from '../theme/tokens';

export const architectureNodeSemantics = {
  client: { accent: COLORS.blueSoft, role: 'REQUEST ORIGIN', shape: 'capsule' },
  application: { accent: COLORS.blueSoft, role: 'ROUTING LOGIC', shape: 'double-border' },
  loadBalancer: { accent: COLORS.blueSoft, role: 'TRAFFIC ROUTER', shape: 'double-border' },
  server: { accent: COLORS.blueSoft, role: 'REQUEST HANDLER', shape: 'rounded' },
  cache: { accent: COLORS.blueSoft, role: 'FAST LOOKUP', shape: 'stack' },
  database: { accent: COLORS.blueSoft, role: 'SOURCE OF TRUTH', shape: 'cylinder' },
} as const;

export type ArchitectureNodeKind = keyof typeof architectureNodeSemantics;
