// Label collision avoidance for NetworkGraph (TASK-017). Pure + deterministic (no Date / Math.random), shared by the renderer and the build lint.
//
// Every free-floating label (request tags: the one that rides above a flying packet, the one above a server while it serves) gets a bounding box.
// At each frame the box is tested against the node cards, the cart chips, the round-robin list and the labels already placed; if the preferred
// spot (above the anchor) is not free it tries, in order, right → below → left. A spot is free when the label, grown by LABEL_GAP (12 px), touches
// nothing and stays inside the canvas. If none is free the preferred spot is kept and the BUILD warns (scene, label, frame range): it never fails.
// Flying tags change side as the packet moves, so the position is averaged over the last SMOOTH frames: no popping, same result every render.
import { bezier } from '../fixtures/Polish';
import { cartEvents, cartsAt } from './queries';
import { bez, curveBetween, nodeMap, nodeRectAt, type GraphNode } from './graph';
import type { Schedule } from './types';

export const LABEL_GAP = 12;
export const CANVAS_W = 1920;
export const CANVAS_H = 1080;
const EDGE_MARGIN = 16;
const SMOOTH = 4;

export type Box = { x: number; y: number; w: number; h: number };
export type LabelSide = 'above' | 'right' | 'below' | 'left' | 'aboveLeft' | 'aboveRight' | 'belowLeft' | 'belowRight';
/** the four straight sides first; the shifted corners (TASK-018) are last resorts, e.g. a tag landing on a server whose cart chips sit left of the card */
export const SIDE_ORDER: LabelSide[] = ['above', 'right', 'below', 'left', 'aboveLeft', 'aboveRight', 'belowLeft', 'belowRight'];

/** request tag geometry (NetworkGraph Tag: mono 44 px, 62 px high, 18 px side padding, 2.5 px border) */
export const TAG_H = 62;
export const tagWidth = (text: string) => Math.ceil(text.length * 26.4 + 41);

export type LabelReq = {
  key: string;
  text: string;
  w: number;
  h: number;
  /** what the label annotates: a point (zero-size box) or a card */
  anchor: Box;
  /** distance between anchor and label for the preferred (above) spot */
  gap: number;
  /** 'center' = centred on the anchor, 'start' = left edges aligned (+ inset) */
  align: 'center' | 'start';
  inset?: number;
  /** distance for the right / left spots (default `gap`) */
  sideGap?: number;
};
export type Placed = { key: string; text: string; x: number; y: number; w: number; h: number; side: LabelSide; free: boolean; blockedBy?: string };
export type Obstacle = { id: string; box: Box };

const hit = (a: Box, b: Box, gap: number) => a.x < b.x + b.w + gap && a.x + a.w + gap > b.x && a.y < b.y + b.h + gap && a.y + a.h + gap > b.y;

const candidate = (l: LabelReq, side: LabelSide): Box => {
  const a = l.anchor;
  const cx = a.x + a.w / 2;
  const cy = a.y + a.h / 2;
  switch (side) {
    case 'above': return { x: l.align === 'center' ? cx - l.w / 2 : a.x + (l.inset ?? 0), y: a.y - l.gap - l.h, w: l.w, h: l.h };
    case 'below': return { x: l.align === 'center' ? cx - l.w / 2 : a.x + (l.inset ?? 0), y: a.y + a.h + l.gap, w: l.w, h: l.h };
    case 'right': return { x: a.x + a.w + (l.sideGap ?? l.gap), y: cy - l.h / 2, w: l.w, h: l.h };
    case 'left': return { x: a.x - (l.sideGap ?? l.gap) - l.w, y: cy - l.h / 2, w: l.w, h: l.h };
    case 'aboveLeft': return { x: cx - (l.sideGap ?? l.gap) - l.w, y: a.y - l.gap - l.h, w: l.w, h: l.h };
    case 'aboveRight': return { x: cx + (l.sideGap ?? l.gap), y: a.y - l.gap - l.h, w: l.w, h: l.h };
    case 'belowLeft': return { x: cx - (l.sideGap ?? l.gap) - l.w, y: a.y + a.h + l.gap, w: l.w, h: l.h };
    case 'belowRight': return { x: cx + (l.sideGap ?? l.gap), y: a.y + a.h + l.gap, w: l.w, h: l.h };
  }
};

/** Greedy, in key order (deterministic). Placed labels become obstacles for the next ones. */
export function placeLabels(reqs: LabelReq[], obstacles: Obstacle[]): Placed[] {
  const taken: Obstacle[] = [...obstacles];
  const out: Placed[] = [];
  for (const l of [...reqs].sort((p, q) => (p.key < q.key ? -1 : p.key > q.key ? 1 : 0))) {
    let chosen: Placed | null = null;
    let firstBlock: string | undefined;
    for (const side of SIDE_ORDER) {
      const b = candidate(l, side);
      const inside = b.x >= EDGE_MARGIN && b.y >= EDGE_MARGIN && b.x + b.w <= CANVAS_W - EDGE_MARGIN && b.y + b.h <= CANVAS_H - EDGE_MARGIN;
      const blocker = inside ? taken.find((o) => hit(b, o.box, LABEL_GAP)) : { id: 'canvas edge', box: b };
      if (!blocker) { chosen = { key: l.key, text: l.text, ...b, side, free: true }; break; }
      firstBlock ??= blocker.id;
    }
    if (!chosen) { const b = candidate(l, 'above'); chosen = { key: l.key, text: l.text, ...b, side: 'above', free: false, blockedBy: firstBlock }; }
    out.push(chosen);
    taken.push({ id: `tag ${l.text}`, box: chosen });
  }
  return out;
}

// ───────────────────────── what a graph frame contains ─────────────────────────

export type LabelContext = {
  nodes: GraphNode[];
  schedule?: Schedule;
  show: { requestTags?: boolean; sessions?: boolean; serviceRings?: boolean; rrPointer?: boolean; clientIps?: boolean; hashChip?: boolean; hashChipFrom?: number };
};

const HOP_EASE = bezier(0.45, 0, 0.2, 1); // same as NetworkGraph's request hops
/** with cart chips a flying tag rides higher (kept from NetworkGraph) */
const SESSION_TAG_LIFT = 58;
const FLY_LIFT = 34;
const ROW = 64;

/** the tags that exist at frame f, with their anchors (positions are NOT chosen here) */
export function tagRequests(ctx: LabelContext, f: number): LabelReq[] {
  const { schedule: sched, show } = ctx;
  if (!sched || !show.requestTags) return [];
  const map = nodeMap(ctx.nodes);
  const reqs: LabelReq[] = [];
  const byId = new Map(sched.requests.map((r) => [r.id, r]));
  for (const h of sched.hops) {
    if ((h.kind !== 'toLb' && h.kind !== 'toServer') || f < h.start || f >= h.end) continue;
    const r = byId.get(h.ref);
    if (!r?.tag) continue;
    const c = curveBetween(map, h.from, h.to, f);
    const e = HOP_EASE(Math.min(1, (f - h.start) / Math.max(1, h.end - h.start)));
    const head = bez(c, e);
    reqs.push({ key: `fly-${r.id}-${h.kind}`, text: r.tag, w: tagWidth(r.tag), h: TAG_H, anchor: { x: head.x, y: head.y, w: 0, h: 0 }, gap: show.sessions ? SESSION_TAG_LIFT : FLY_LIFT, sideGap: 30, align: 'center' });
  }
  if (show.serviceRings) {
    for (const sid of sched.servers) {
      const n = map.get(sid);
      if (!n) continue;
      const rect = nodeRectAt(n, f);
      for (const r of sched.requests) {
        if (r.server !== sid || r.failed || !r.tag || !(r.arrival <= f && f < r.end + 14)) continue;
        const slot = sched.requests.filter((q) => q.server === sid && !q.failed && q.arrival < r.arrival && q.end > r.arrival).length;
        const off = 9 + slot * 11;
        // anchored on the service ring that surrounds the card: left-aligned, 16 px above it (right / below / left if that is blocked)
        reqs.push({ key: `svc-${r.id}`, text: r.tag, w: tagWidth(r.tag), h: TAG_H, anchor: { x: rect.x - off, y: rect.y - off, w: rect.w + 2 * off, h: rect.h + 2 * off }, gap: 16, align: 'start', inset: off + 18 });
      }
    }
  }
  return reqs;
}

/** things a tag must not cover: every card that has entered, cart chips, the round-robin list */
export function labelObstacles(ctx: LabelContext, f: number): Obstacle[] {
  const out: Obstacle[] = [];
  const map = nodeMap(ctx.nodes);
  for (const n of ctx.nodes) {
    if (n.enter && f < n.enter.at) continue;
    const r = nodeRectAt(n, f);
    out.push({ id: n.label || n.id, box: { x: r.x, y: r.y, w: r.w, h: r.h } });
    // the client's IP line under its card (NetworkGraph: 360 px box, 6 px below the card, mono 44 px)
    if (ctx.show.clientIps && n.kind === 'client' && n.ip) out.push({ id: `${n.label} IP`, box: { x: r.cx - Math.ceil(n.ip.length * 26.4) / 2, y: r.y + r.h + 6, w: Math.ceil(n.ip.length * 26.4), h: 52 } });
  }
  const sched = ctx.schedule;
  if (sched && ctx.show.sessions) {
    // same rows as NetworkGraph: this server's carts, then the ✗ "lost" chips (54 f), then the "no cart" ✗ chips; chips grow leftwards from the card
    const evs = cartEvents(sched);
    const missing = new Set(evs.filter((c) => c.type === 'miss' && f >= c.at).map((c) => c.client));
    const row = (server: string, ids: string[]) => {
      const n = map.get(server);
      if (!n) return;
      const r = nodeRectAt(n, f);
      ids.forEach((id, i) => out.push({ id, box: { x: r.x - 14 - 120 - i * 128, y: r.cy - 34, w: 120, h: 68 } }));
    };
    for (const sid of sched.servers) {
      const ids = [
        ...cartsAt(sched, f).filter((c) => c.server === sid && !missing.has(c.client)).map((c) => `cart ${c.client}`),
        ...evs.filter((c) => c.type === 'lost' && c.server === sid && f >= c.at && f < c.at + 54).map((c) => `lost cart ${c.client}`),
        ...evs.filter((c) => c.type === 'miss' && c.server === sid && f >= c.at).map((c) => `no-cart ${c.client}`),
      ];
      row(sid, ids);
    }
  }
  // ipHash: the chip under the LB with the arithmetic of the latest decision (NetworkGraph: two mono lines + a caption, visible decision … decision + 90)
  if (sched && ctx.show.hashChip && sched.lbId) {
    const lb = map.get(sched.lbId);
    const last = [...sched.requests].filter((r) => r.hash && r.decision <= f && r.decision >= (ctx.show.hashChipFrom ?? 0)).pop();
    if (lb && last && f < last.decision + 90 && !(lb.enter && f < lb.enter.at)) {
      const h = last.hash!;
      const target = map.get(last.server ?? '')?.label ?? '—';
      const l1 = `${h.sum} mod ${h.poolSize} = ${h.index}`;
      const l2 = `→ index ${h.index} → ${target}`;
      const l3 = `${map.get(last.clientId)?.label ?? last.clientId} · toy hash`;
      const w = Math.ceil(Math.max(l1.length * 26.4, l2.length * 26.4, l3.length * 24) + 52 + 5);
      const r = nodeRectAt(lb, f);
      out.push({ id: 'hash chip', box: { x: r.cx - w / 2, y: r.y + r.h + 26, w, h: 200 } });
    }
  }
  if (sched && ctx.show.rrPointer) {
    const lb = map.get(sched.lbId);
    if (lb) { const r = nodeRectAt(lb, f); out.push({ id: 'rr list', box: { x: r.cx - 150, y: r.y + r.h + 26, w: 300, h: ROW * sched.servers.length } }); }
  }
  return out;
}

/** placed tags at frame f (positions averaged over the last SMOOTH frames so a side change glides instead of popping) */
export function layoutTags(ctx: LabelContext, f: number): Placed[] {
  const now = placeLabels(tagRequests(ctx, f), labelObstacles(ctx, f));
  if (!now.some((p) => p.key.startsWith('fly-'))) return now;
  const past: Placed[][] = [];
  for (let k = 1; k <= SMOOTH; k++) past.push(placeLabels(tagRequests(ctx, f - k), labelObstacles(ctx, f - k)));
  return now.map((p) => {
    if (!p.key.startsWith('fly-')) return p;
    const xs = [p.x], ys = [p.y];
    for (const pl of past) { const q = pl.find((z) => z.key === p.key); if (q) { xs.push(q.x); ys.push(q.y); } }
    return { ...p, x: xs.reduce((a, b) => a + b, 0) / xs.length, y: ys.reduce((a, b) => a + b, 0) / ys.length };
  });
}

/** Build lint: frames where a tag has no free spot (consecutive frames merged). */
export type LabelWarning = { key: string; text: string; from: number; to: number; blockedBy?: string };
export function lintLabels(ctx: LabelContext, frames: number, step = 2): LabelWarning[] {
  const open = new Map<string, LabelWarning>();
  const done: LabelWarning[] = [];
  for (let f = 0; f < frames; f += step) {
    const seen = new Set<string>();
    for (const p of placeLabels(tagRequests(ctx, f), labelObstacles(ctx, f))) {
      if (p.free) continue;
      seen.add(p.key);
      const w = open.get(p.key);
      if (w) w.to = f; else open.set(p.key, { key: p.key, text: p.text, from: f, to: f, blockedBy: p.blockedBy });
    }
    for (const [k, w] of [...open]) if (!seen.has(k)) { done.push(w); open.delete(k); }
  }
  return [...done, ...open.values()];
}
