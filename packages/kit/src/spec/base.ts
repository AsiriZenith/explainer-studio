// The shared EP01-style graph catalogue (storyboard README "BASE_LAYOUT"): 3 clients → LB → 3 servers.
// Spec nodes that use one of these ids inherit kind / label / ip / position from here. IPs: RFC 5737 documentation range.
import type { NodeKind } from '../network/types';
import { BASE_LAYOUT, type Pt } from '../theme/tokens';

export type BaseNode = { id: string; kind: NodeKind; label: string; ip?: string };

export const BASE_NODES: BaseNode[] = [
  { id: 'c1', kind: 'client', label: 'Client', ip: '203.0.113.10' },
  { id: 'c2', kind: 'client', label: 'Client', ip: '203.0.113.21' },
  { id: 'c3', kind: 'client', label: 'Client', ip: '203.0.113.35' },
  { id: 'lb', kind: 'loadBalancer', label: 'Load balancer' },
  { id: 's1', kind: 'server', label: 'Server 1' },
  { id: 's2', kind: 'server', label: 'Server 2' },
  { id: 's3', kind: 'server', label: 'Server 3' },
];

export const BASE_EDGE_PAIRS: Array<[string, string]> = [
  ['c1', 'lb'], ['c2', 'lb'], ['c3', 'lb'],
  ['lb', 's1'], ['lb', 's2'], ['lb', 's3'],
];

export const baseNode = (id: string): BaseNode | undefined => BASE_NODES.find((n) => n.id === id);
export const basePos = (id: string): Pt | undefined => BASE_LAYOUT[id];
