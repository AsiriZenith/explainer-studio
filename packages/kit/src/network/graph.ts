// Graph description for the renderer (layout + topology over time) and its pure geometry.
// Topology changes (S04): node entrances (edge leads node), glides, scale changes, LB materialise,
// edge draw / retract. All are frame-keyed data — nothing is hand-animated in a scene.
import { EASE, ramp } from '../fixtures/Polish';
import type { Pt } from '../theme/tokens';
import type { NodeKind } from './types';

export type Side = 'top' | 'bottom' | 'left' | 'right';

export type NodeEnter = {
  at: number;
  /** cascade = diagram-cascade pop out of the port the edge arrives at; materialize = blur/scale in + ring */
  style: 'cascade' | 'materialize' | 'fade';
  /** side the node is "pulled out" of (cascade transform origin) */
  from?: Side;
};

export type NodeMove = { at: number; to: Pt; dur?: number };
export type NodeScale = { at: number; to: number; dur?: number };

export type GraphNode = {
  id: string;
  kind: NodeKind;
  label: string;
  /** client IP shown under the card (S09 `show.client_ips`) */
  ip?: string;
  pos: Pt;
  enter?: NodeEnter;
  moves?: NodeMove[];
  scale?: NodeScale[];
};

export type GraphEdge = {
  id: string;
  from: string;
  to: string;
  /** omitted = present from frame 0 */
  draw?: { at: number; dur?: number };
  remove?: { at: number; dur?: number; mode?: 'retract' | 'fade' };
  /** h = horizontal S-curve (right port → left port); v = vertical (bottom → top). Default h. */
  axis?: 'h' | 'v';
};

// Node box sizes (storyboard README; LB and server widened to fit ≥32px labels + counter row — see REPORT-003).
export const NODE_SIZE: Record<NodeKind, { w: number; h: number; r: number }> = {
  client: { w: 220, h: 84, r: 42 },
  loadBalancer: { w: 300, h: 130, r: 22 },
  server: { w: 340, h: 136, r: 18 }, // TASK-012: wider/taller so the ×1.4 counter ("handled 12") fits
  database: { w: 240, h: 120, r: 18 },
  cache: { w: 240, h: 110, r: 14 },
};

export const EDGE_DRAW_FRAMES = 16; // diagram-cascade: line grows 16f ease-out
export const EDGE_LEAD_FRAMES = 10; // diagram-cascade: line arrives 10f before the node (pitfall)
export const MOVE_FRAMES = 12;

export const nodePosAt = (n: GraphNode, f: number): Pt => {
  let p = n.pos;
  for (const m of [...(n.moves ?? [])].sort((a, b) => a.at - b.at)) {
    if (f < m.at) break;
    const k = ramp(f, m.at, m.dur ?? MOVE_FRAMES, EASE.out);
    p = { x: p.x + (m.to.x - p.x) * k, y: p.y + (m.to.y - p.y) * k };
  }
  return p;
};

export const nodeScaleAt = (n: GraphNode, f: number): number => {
  let s = 1;
  for (const m of [...(n.scale ?? [])].sort((a, b) => a.at - b.at)) {
    if (f < m.at) break;
    s = s + (m.to - s) * ramp(f, m.at, m.dur ?? 14, EASE.smooth);
  }
  return s;
};

export type Rect = { x: number; y: number; w: number; h: number; r: number; cx: number; cy: number };

export const nodeRectAt = (n: GraphNode, f: number): Rect => {
  const { w, h, r } = NODE_SIZE[n.kind];
  const s = nodeScaleAt(n, f);
  const c = nodePosAt(n, f);
  return { x: c.x - (w * s) / 2, y: c.y - (h * s) / 2, w: w * s, h: h * s, r: r * s, cx: c.x, cy: c.y };
};

export const portAt = (rect: Rect, side: Side, gap = 6): Pt => {
  switch (side) {
    case 'left': return { x: rect.x - gap, y: rect.cy };
    case 'right': return { x: rect.x + rect.w + gap, y: rect.cy };
    case 'top': return { x: rect.cx, y: rect.y - gap };
    case 'bottom': return { x: rect.cx, y: rect.y + rect.h + gap };
  }
};

export type Curve = { p0: Pt; p1: Pt; p2: Pt; p3: Pt };

export const bez = (c: Curve, t: number): Pt => {
  const u = 1 - t;
  return {
    x: u * u * u * c.p0.x + 3 * u * u * t * c.p1.x + 3 * u * t * t * c.p2.x + t * t * t * c.p3.x,
    y: u * u * u * c.p0.y + 3 * u * u * t * c.p1.y + 3 * u * t * t * c.p2.y + t * t * t * c.p3.y,
  };
};

export const curvePath = (c: Curve) =>
  `M ${c.p0.x.toFixed(1)} ${c.p0.y.toFixed(1)} C ${c.p1.x.toFixed(1)} ${c.p1.y.toFixed(1)}, ${c.p2.x.toFixed(1)} ${c.p2.y.toFixed(1)}, ${c.p3.x.toFixed(1)} ${c.p3.y.toFixed(1)}`;

/** Edge curve between two node rects (h: S-curve with horizontal tangents; v: vertical tangents). */
export const edgeCurve = (a: Rect, b: Rect, axis: 'h' | 'v' = 'h'): Curve => {
  if (axis === 'v') {
    const down = b.cy >= a.cy;
    const p0 = portAt(a, down ? 'bottom' : 'top');
    const p3 = portAt(b, down ? 'top' : 'bottom');
    const dy = (p3.y - p0.y) * 0.5;
    return { p0, p1: { x: p0.x, y: p0.y + dy }, p2: { x: p3.x, y: p3.y - dy }, p3 };
  }
  const right = b.cx >= a.cx;
  const p0 = portAt(a, right ? 'right' : 'left');
  const p3 = portAt(b, right ? 'left' : 'right');
  const dx = (p3.x - p0.x) * 0.5;
  return { p0, p1: { x: p0.x + dx, y: p0.y }, p2: { x: p3.x - dx, y: p3.y }, p3 };
};

export const nodeMap = (nodes: GraphNode[]) => new Map(nodes.map((n) => [n.id, n]));

/** Curve between two node ids at frame f (used by both edges and hops → requests ride the wire). */
export const curveBetween = (nodes: Map<string, GraphNode>, from: string, to: string, f: number, axis: 'h' | 'v' = 'h'): Curve => {
  const a = nodes.get(from);
  const b = nodes.get(to);
  if (!a || !b) throw new Error(`NetworkGraph: unknown node in ${from}→${to}`);
  return edgeCurve(nodeRectAt(a, f), nodeRectAt(b, f), axis);
};

/** Helper for the edge-leads-node grammar: edge starts drawing at `at`, node enters at at + lead. */
export const edgeLeadsNode = (at: number, lead = EDGE_LEAD_FRAMES) => ({ edgeAt: at, nodeAt: at + lead });
