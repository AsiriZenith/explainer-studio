// NetworkGraph — renders a graph whose every state is read from a simulate() Schedule.
//
// Motion grammar (ported, pitfall parameters kept):
// - Hops: flyline-arc / orb-flyline-relay — bright head (core r7 + halo) + 9-point comet, tail segments
//   with butt caps and opacity 0.12 + 0.88·k² by distance from the head; head is conditionally mounted
//   (true stillness after landing); tail fades 14f starting 4f after landing; relay "grow" curve
//   bezier(0.45,0,0.2,1) (gathers at the start, brakes into the station).
// - Landing = node pulse = counter change = orb surge: ONE constant per hop (hop.end). Pulse rises 6f
//   out-cubic and decays 12f; impact ring 16f. Orb surge 5f up / 15f down, ×(1+1.6s) brightness, +12% size.
// - Entrances: diagram-cascade — edge draws 16f ease-out with a comet tip and arrives 10f BEFORE the node;
//   node pops with spring(damping 14, stiffness 190), scale 0.7→1 from the port side (not the centre).
// - Load readout: needle-sweep grammar reduced to a bar: eased (8f) toward each step, locked when idle.
import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { EASE, FONT, bezier, mix, ramp, softShadow } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { COLORS } from '../theme/tokens';
import { useCrisp } from '../theme/look';
import {
  EDGE_DRAW_FRAMES, NODE_SIZE, bez, curveBetween, curvePath, nodeMap, nodePosAt, nodeRectAt, nodeScaleAt, portAt,
  type Curve, type GraphEdge, type GraphNode, type Rect, type Side,
} from './graph';
import { NodeIcon } from './icons';
import { cartEvents, cartsAt, handledAt, healthAt, inServiceAt, landingsOn, lastAliveChange, lastHealthChange, movedKeysAt, poolMemberAt, queuedAt, rejectedBy, rrPointerAt, vipHolderAt } from './queries';
import { BEAT_FRAMES } from './simulate';
import { layoutTags } from './labelLayout';
import type { Hop, RequestOutcome, Schedule } from './types';

export type GraphShow = {
  /** Server counter row: 'handled' (total served) or 'active' (in service now). */
  counters?: 'handled' | 'active' | false;
  loadBars?: boolean;
  /** Health-check pings, result streak (last N), "?" / DOWN tags. */
  health?: boolean;
  /** Mono path label on the first check round only (e.g. 'GET /health'). */
  healthPathLabel?: string;
  serviceRings?: boolean;
  requestTags?: boolean;
  rrPointer?: boolean;
  orbs?: boolean;
  /** Draw a teal underline under every counter for a moment (S08 B3). */
  counterHighlight?: { at: number; dur?: number };
  /** direct mode: `queue n/4` readout under the server */
  queue?: boolean;
  /** clients show their IP under the card (nodes carry `ip`) */
  clientIps?: boolean;
  /** ipHash: the chip at the LB with the hash arithmetic of the latest decision */
  hashChip?: boolean;
  /** ipHash: the chip stays hidden for decisions before this frame (the voice has not introduced hashing yet) */
  hashChipFrom?: number;
  /** ipHash pool change: a "moved N / total" counter from the simulation, shown from `at` for pool event `event` (default 0) */
  movedCounter?: { at: number; event?: number };
  /** ipHash: cart markers on servers, ✗ when a user lands without their cart */
  sessions?: boolean;
  /** failover: the virtual-IP chip on the LB that holds it */
  vipChip?: boolean;
};

export type Badge = {
  id: string;
  nodeId: string;
  text: string;
  at: number;
  until?: number;
  placement?: Side;
  tone?: 'ink' | 'blue' | 'teal';
  /** distance from the node edge (px). Default 16. */
  gap?: number;
};

export type NetworkGraphProps = {
  nodes: GraphNode[];
  edges: GraphEdge[];
  schedule?: Schedule;
  show?: GraphShow;
  badges?: Badge[];
  /** Load-bar denominator (connections). */
  capacity?: number;
  /** Frames a failure ✗ stays before fading (S10 needs ≥ 254). */
  failMarkHold?: number;
  /** Ambient orbs converge and freeze here (default: duration − 45). */
  settleAt?: number;
  /** Chapter hue for the ambient orbs (background layer only; WORKFLOW "Chapter tint"). Default: the node-kind colours. */
  hue?: string;
  /** Enlarges the small readouts (queue n/4, badges) when the whole graph is shown scaled down (ParkFrame). Default 1. */
  readoutScale?: number;
  /** Camera focus: opacity multiplier 0..1 per node id (GraphCamera). Edges/requests take max of their two ends. Default 1. */
  dim?: (nodeId: string) => number;
};

// ───────────────────────── constants ─────────────────────────

const HOP_EASE = bezier(0.45, 0, 0.2, 1);
const outCubic = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const PULSE_RISE = 6;
const PULSE_DECAY = 12;
const RING_FRAMES = 16;
const TAIL_SPAN = 0.32; // short flyline tail (fraction of the hop path)
const N = 60; // samples per hop path
const MARK_R = 21;

const lastAtOrBefore = (arr: number[], f: number) => {
  let b = -Infinity;
  for (const x of arr) if (x <= f && x > b) b = x;
  return b;
};

const pulseAmp = (f: number, at: number) => {
  if (!Number.isFinite(at) || f - at > PULSE_RISE + PULSE_DECAY) return 0;
  return f <= at + PULSE_RISE ? outCubic((f - at) / PULSE_RISE) : 1 - ramp(f, at + PULSE_RISE, PULSE_DECAY, EASE.out);
};

const pt = (p: { x: number; y: number }) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;

/** Point at arc distance `dist` back from the curve's end (p3). */
const pointBack = (c: Curve, dist: number) => {
  let acc = 0;
  let prev = c.p3;
  for (let i = 1; i <= 80; i++) {
    const q = bez(c, 1 - i / 80);
    const seg = Math.hypot(q.x - prev.x, q.y - prev.y);
    if (acc + seg >= dist) {
      const k = (dist - acc) / seg;
      return { x: prev.x + (q.x - prev.x) * k, y: prev.y + (q.y - prev.y) * k };
    }
    acc += seg;
    prev = q;
  }
  return c.p0;
};

const curveLength = (c: Curve) => {
  let L = 0;
  let prev = c.p0;
  for (let i = 1; i <= 24; i++) {
    const q = bez(c, i / 24);
    L += Math.hypot(q.x - prev.x, q.y - prev.y);
    prev = q;
  }
  return L;
};

// ───────────────────────── node entrance ─────────────────────────

type EnterState = { visible: boolean; op: number; scale: number; tx: number; ty: number; blur: number; origin: string };

const ORIGIN: Record<Side, string> = { top: '50% 0%', bottom: '50% 100%', left: '0% 50%', right: '100% 50%' };

const enterState = (n: GraphNode, f: number, fps: number): EnterState => {
  const still: EnterState = { visible: true, op: 1, scale: 1, tx: 0, ty: 0, blur: 0, origin: '50% 50%' };
  if (!n.enter) return still;
  const { at, style, from = 'left' } = n.enter;
  if (f < at) return { ...still, visible: false, op: 0 };
  if (style === 'fade') return { ...still, op: ramp(f, at, 12, EASE.out) };
  const pop = spring({ frame: f - at, fps, config: { damping: 14, stiffness: 190 } });
  if (style === 'materialize') {
    return {
      ...still,
      op: ramp(f, at, 10, EASE.out),
      scale: 0.86 + 0.14 * pop,
      blur: (1 - ramp(f, at, 12, EASE.out)) * 12,
    };
  }
  const d = (1 - pop) * 18;
  const off = { top: [0, -d], bottom: [0, d], left: [-d, 0], right: [d, 0] }[from];
  return { visible: true, op: ramp(f, at, 5, EASE.linear), scale: 0.7 + 0.3 * pop, tx: off[0], ty: off[1], blur: 0, origin: ORIGIN[from] };
};

// ───────────────────────── geometry helpers (exported for overlays) ─────────────────────────

/** Where a failed request's ✗ sits (TraceCallout target in S10). */
export const failMarkPoint = (nodes: GraphNode[], schedule: Schedule, requestId: string, f: number) => {
  const map = nodeMap(nodes);
  const r = schedule.requests.find((q) => q.id === requestId);
  if (!r || !r.failed) throw new Error(`failMarkPoint: ${requestId} did not fail`);
  const lbOf = (q: RequestOutcome) => q.lb ?? schedule.lbId;
  const onNode = r.server ?? lbOf(r);
  const same = schedule.requests.filter((q) => q.failed && (q.server ?? lbOf(q)) === onNode && q.failedAt! <= r.failedAt!);
  const stack = same.indexOf(r);
  const c = r.server ? curveBetween(map, lbOf(r), r.server, f) : null;
  if (c) return pointBack(c, 46 + stack * 50);
  const rect = nodeRectAt(map.get(lbOf(r))!, f);
  const p = portAt(rect, 'right');
  return { x: p.x + 46 + stack * 50, y: p.y };
};

export const FAIL_MARK_RADIUS = MARK_R;

// ───────────────────────── component ─────────────────────────

export const NetworkGraph: React.FC<NetworkGraphProps> = ({
  nodes, edges, schedule, show = {}, badges = [], capacity = 4, failMarkHold = 300, settleAt, hue, dim, readoutScale = 1,
}) => {
  const f = useCurrentFrame();
  const crisp = useCrisp(); // look: crisp (TASK-024): a server that merely LEFT the pool and a missed cart are neutral, coral stays for real failures
  const { fps, durationInFrames } = useVideoConfig();
  const map = nodeMap(nodes);
  const sched = schedule;
  const settle = settleAt ?? durationInFrames - 45;
  const isServer = (id: string) => map.get(id)?.kind === 'server';
  const dimOf = (id: string) => (dim ? dim(id) : 1);
  const dimEdge = (a: string, b: string) => Math.max(dimOf(a), dimOf(b));

  // per-node derived state -------------------------------------------------
  const landings = new Map<string, number[]>();
  if (sched) for (const n of nodes) landings.set(n.id, landingsOn(sched, n.id));

  const downLevel = (id: string) => {
    if (!sched || !isServer(id)) return 0;
    let lvl = 0;
    if (show.health) {
      const c = lastHealthChange(sched, id, f);
      if (c) lvl = c.state === 'down' ? ramp(f, c.frame, 12, EASE.out) : 1 - ramp(f, c.frame, 12, EASE.out);
    }
    // ipHash pool change: a server that left the pool reads as down
    if (!crisp) lvl = Math.max(lvl, poolLeftLevel(id));
    return lvl;
  };
  /** ipHash pool change: how far a server has left the pool (0..1) */
  const poolLeftLevel = (id: string) => {
    if (!sched || !isServer(id) || !sched.poolEvents.length || poolMemberAt(sched, id, f)) return 0;
    const leave = [...sched.poolEvents].reverse().find((e) => e.nodeId === id && e.action === 'leave' && e.frame <= f);
    return leave ? ramp(f, leave.frame, 12, EASE.out) : 1;
  };
  /** failover: the active LB died (0..1) */
  const lbDeadLevel = (id: string) => (sched?.failover && id === sched.failover.active ? ramp(f, sched.failover.failAt, 8, EASE.out) : 0);
  const isDirect = sched?.routing === 'direct';
  const crashLevel = (id: string) => {
    if (!sched || !isServer(id)) return 0;
    const h = healthAt(sched, id, f);
    if (h.alive) return 0;
    const e = lastAliveChange(sched, id, f);
    return e ? ramp(f, e.frame, 6, EASE.out) : 1;
  };

  const orbLayer = show.orbs ? renderOrbs() : null;

  function renderOrbs() {
    // drift: same speed until T0, then out-sine convergence over TS (start slope = 1), then frozen (relay pitfall)
    const TS = 30;
    const T0 = settle - TS;
    const t = f <= T0 ? f : T0 + ((2 * TS) / Math.PI) * Math.sin((Math.PI / 2) * Math.min(1, (f - T0) / TS));
    return nodes
      .filter((n) => n.kind === 'server' || n.kind === 'loadBalancer')
      .map((n, i) => {
        const e = enterState(n, f, fps);
        if (!e.visible) return null;
        const c = nodePosAt(n, f);
        const seed = i + 1;
        const ox = 46 * Math.sin((2 * Math.PI * t) / (118 + seed * 13) + seed * 1.7);
        const oy = 34 * Math.sin((2 * Math.PI * t) / (146 - seed * 9) + seed * 2.3);
        const at = lastAtOrBefore(landings.get(n.id) ?? [], f);
        const s = !Number.isFinite(at) ? 0 : f <= at + 5 ? ramp(f, at, 5, EASE.out) : 1 - ramp(f, at + 5, 15, EASE.swift);
        const col = hue ?? (n.kind === 'loadBalancer' ? COLORS.blue : COLORS.teal);
        const k = (n.kind === 'loadBalancer' ? 0.2 : 0.14) * (1 + 1.6 * s) * e.op * (1 - 0.7 * downLevel(n.id)) * dimOf(n.id);
        const size = 640 * (1 + 0.12 * s);
        return (
          <div key={`orb-${n.id}`} style={{
            position: 'absolute', left: c.x + ox - size / 2, top: c.y + oy - size / 2, width: size, height: size, borderRadius: '50%',
            mixBlendMode: 'screen',
            background: `radial-gradient(circle closest-side, ${alpha(col, Math.min(1, k))} 0%, ${alpha(col, k * 0.5)} 30%, ${alpha(col, k * 0.16)} 60%, ${alpha(col, 0)} 100%)`,
          }} />
        );
      });
  }

  // edges -------------------------------------------------------------------
  const edgeEls: React.ReactNode[] = [];
  for (const e of edges) {
    const grow = e.draw ? ramp(f, e.draw.at, e.draw.dur ?? EDGE_DRAW_FRAMES, EASE.out) : 1;
    if (grow <= 0) continue;
    let vis = grow;
    let op = dimEdge(e.from, e.to);
    if (e.remove && f >= e.remove.at) {
      const r = ramp(f, e.remove.at, e.remove.dur ?? 12, EASE.swift);
      if ((e.remove.mode ?? 'retract') === 'retract') vis = grow * (1 - r);
      else op = op * (1 - r);
      if (vis <= 0.001 || op <= 0.001) continue;
    }
    const c = curveBetween(map, e.from, e.to, f, e.axis);
    const d = curvePath(c);
    const serverEnd = isServer(e.to) ? e.to : isServer(e.from) && map.get(e.to)?.kind === 'loadBalancer' ? e.from : null;
    const down = serverEnd && map.get(e.from)?.kind === 'loadBalancer' ? downLevel(serverEnd) : 0;
    const len = curveLength(c);
    const drawing = vis < 1;
    const dash = drawing ? '1 1' : down > 0.5 ? `${(12 / len).toFixed(4)} ${(11 / len).toFixed(4)}` : undefined;
    const offset = drawing ? 1 - vis : 0;
    const leftK = crisp && serverEnd && map.get(e.from)?.kind === 'loadBalancer' ? poolLeftLevel(serverEnd) : 0; // TASK-025: the edge to a server that left fades with its card
    const lineOp = (0.62 - 0.32 * down) * op * (1 - 0.65 * leftK);
    const tip = bez(c, vis);
    const tipOp = e.draw ? (1 - ramp(f, e.draw.at + (e.draw.dur ?? EDGE_DRAW_FRAMES) - 4, 8, EASE.out)) * op : 0;
    edgeEls.push(
      <g key={`e-${e.id}`}>
        <path d={d} fill="none" stroke={COLORS.blueSoft} strokeOpacity={0.1 * op} strokeWidth={10} strokeLinecap="round"
          pathLength={1} strokeDasharray={drawing ? '1 1' : undefined} strokeDashoffset={offset} />
        <path d={d} fill="none" stroke={COLORS.blueSoft} strokeOpacity={lineOp} strokeWidth={3} strokeLinecap={dash && !drawing ? 'butt' : 'round'}
          pathLength={1} strokeDasharray={dash} strokeDashoffset={offset} />
        {tipOp > 0.01 && vis < 1 && <circle cx={tip.x} cy={tip.y} r={16} fill="url(#ngEdgeHead)" opacity={tipOp} />}
        {!drawing && (
          <>
            <circle cx={c.p0.x} cy={c.p0.y} r={5} fill={COLORS.bg[1]} stroke={COLORS.blueSoft} strokeOpacity={0.8 * op} strokeWidth={2.5} />
            <circle cx={c.p3.x} cy={c.p3.y} r={5} fill={COLORS.bg[1]} stroke={COLORS.blueSoft} strokeOpacity={0.8 * op} strokeWidth={2.5} />
          </>
        )}
      </g>,
    );
  }

  // request hops (flyline grammar) -------------------------------------------
  const hopEls: React.ReactNode[] = [];
  const tagOps = new Map<string, number>(); // tag key → opacity; where each tag sits is decided by labelLayout (no collisions)
  const reqById = new Map<string, RequestOutcome>(sched?.requests.map((r) => [r.id, r]) ?? []);
  if (sched) {
    for (const h of sched.hops) {
      if (h.kind !== 'toLb' && h.kind !== 'toServer') continue;
      if (f < h.start || f > h.end + 4 + 14) continue;
      hopEls.push(renderRequestHop(h, reqById.get(h.ref)!));
    }
  }

  function renderRequestHop(h: Hop, r: RequestOutcome) {
    const c = curveBetween(map, h.from, h.to, f);
    const e = HOP_EASE(Math.min(1, (f - h.start) / Math.max(1, h.end - h.start)));
    const growing = f < h.end;
    const fade = 1 - ramp(f, h.end + 4, 14, EASE.swift);
    const failsHere = r.failed && ((h.kind === 'toServer' && (r.failReason === 'serverDown' || r.failReason === 'overloaded')) || (h.kind === 'toLb' && r.failReason === 'lbDown'));
    const t0 = Math.max(0, e - TAIL_SPAN);
    const pts: { x: number; y: number }[] = [];
    const steps = Math.max(2, Math.ceil(((e - t0) * N)) + 1);
    for (let i = 0; i < steps; i++) pts.push(bez(c, t0 + ((e - t0) * i) / (steps - 1)));
    const head = pts[pts.length - 1];
    const segs: React.ReactNode[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const k = (i + 1) / (pts.length - 1);
      segs.push(
        <line key={i} x1={pts[i].x} y1={pts[i].y} x2={pts[i + 1].x} y2={pts[i + 1].y}
          stroke={failsHere && !growing ? COLORS.coral : '#e9fffb'} strokeWidth={3.2} strokeLinecap="butt" strokeOpacity={(0.12 + 0.88 * k * k) * fade} />,
      );
    }
    const comet = pts.slice(Math.max(0, pts.length - 9)).map(pt).join(' ');
    // request tag rides above the head while in flight (position: labelLayout, below)
    if (show.requestTags && r.tag && growing) tagOps.set(`fly-${r.id}-${h.kind}`, dimEdge(h.from, h.to));
    return (
      <g key={`h-${h.ref}-${h.kind}`} opacity={dimEdge(h.from, h.to)}>
        <polyline points={pts.map(pt).join(' ')} fill="none" stroke={COLORS.teal} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" strokeOpacity={0.1 * fade} />
        <polyline points={pts.map(pt).join(' ')} fill="none" stroke={COLORS.teal} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeOpacity={0.3 * fade} />
        {segs}
        {growing && (
          <g>
            <polyline points={comet} fill="none" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeOpacity={0.55} />
            <circle cx={head.x} cy={head.y} r={36} fill="url(#ngHeadHalo)" />
            <circle cx={head.x} cy={head.y} r={7} fill="#f4fffd" />
          </g>
        )}
      </g>
    );
  }

  // health-check pings ---------------------------------------------------------
  const pingEls: React.ReactNode[] = [];
  if (sched && show.health) {
    for (const h of sched.hops) {
      if (h.kind !== 'check' && h.kind !== 'checkReply') continue;
      const tail = h.kind === 'check' ? 8 : 0;
      if (f < h.start || f > h.end + tail) continue;
      const server = h.kind === 'check' ? h.to : h.from;
      const c = curveBetween(map, sched.lbId, server, f);
      const u = ramp(f, h.start, h.end - h.start, EASE.swift);
      const p = bez(c, h.kind === 'check' ? u : 1 - u);
      const record = sched.healthChecks.find((k) => `check:${k.server}@${k.sent}` === h.ref)!;
      // a timed-out ping dissolves at the server; a successful one hands over to its reply
      const op = h.kind === 'check' ? (record.ok ? (f < h.end ? 1 : 0) : 1 - ramp(f, h.end, tail, EASE.out)) : 1;
      if (op <= 0) continue;
      pingEls.push(
        <circle key={`p-${h.ref}-${h.kind}`} cx={p.x} cy={p.y} r={8} fill={h.kind === 'checkReply' ? alpha(COLORS.teal, 0.35) : COLORS.bg[1]}
          stroke={h.kind === 'checkReply' ? COLORS.teal : COLORS.ink2} strokeWidth={3} opacity={op} />,
      );
    }
  }

  // failure ✗ marks --------------------------------------------------------------
  const markEls: React.ReactNode[] = [];
  if (sched) {
    for (const r of sched.requests) {
      if (!r.failed || f < r.failedAt! || sched.routing === 'direct') continue;
      const age = f - r.failedAt!;
      const upAfter = r.server ? sched.healthChanges.find((c) => c.server === r.server && c.state === 'up' && c.frame > r.failedAt!) : undefined;
      const clearAt = Math.min(r.failedAt! + failMarkHold, upAfter ? upAfter.frame : Infinity);
      const op = 1 - ramp(f, clearAt, 15, EASE.out);
      if (op <= 0) continue;
      const p = failMarkPoint(nodes, sched, r.id, f);
      const pop = ramp(f, r.failedAt!, 8, EASE.overshoot);
      const ring = ramp(f, r.failedAt!, RING_FRAMES, outCubic);
      const s = MARK_R * 0.42;
      markEls.push(
        <g key={`x-${r.id}`} opacity={op * dimOf(r.server ?? schedule!.lbId)}>
          {age < RING_FRAMES && <circle cx={p.x} cy={p.y} r={MARK_R + 40 * ring} fill="none" stroke={COLORS.coral} strokeWidth={3 * (1 - ring) + 0.5} strokeOpacity={0.8 * (1 - ring)} />}
          <g transform={`translate(${p.x} ${p.y}) scale(${mix(0.6, 1, pop).toFixed(3)})`}>
            <circle r={MARK_R} fill={alpha(COLORS.coral, 0.16)} stroke={COLORS.coral} strokeWidth={3} />
            <path d={`M ${-s} ${-s} L ${s} ${s} M ${s} ${-s} L ${-s} ${s}`} stroke={COLORS.coral} strokeWidth={4} strokeLinecap="round" />
          </g>
        </g>,
      );
    }
  }

  // health result streak (last N results) + first-round path label ----------------
  const streakEls: React.ReactNode[] = [];
  let pathLabel: React.ReactNode = null;
  if (sched && show.health && sched.healthConfig) {
    const cfg = sched.healthConfig;
    const nShow = Math.max(cfg.unhealthyAfter, cfg.healthyAfter);
    for (const sid of sched.servers) {
      const n = map.get(sid)!;
      if (!enterState(n, f, fps).visible) continue;
      const rect = nodeRectAt(n, f);
      const done = sched.healthChecks.filter((k) => k.server === sid && k.resultAt <= f);
      const last = done.slice(-nShow);
      last.forEach((k, i) => {
        const slot = last.length - 1 - i; // newest nearest the card
        const x = rect.x - 44 - slot * 56;
        const y = rect.y + 12;
        const pop = ramp(f, k.resultAt, 8, EASE.overshoot);
        const col = k.ok ? COLORS.teal : COLORS.coral;
        const g = 10; // TASK-012: pips 34 → 48 px (×1.4)
        streakEls.push(
          <g key={`st-${sid}-${k.sent}`} transform={`translate(${x} ${y}) scale(${mix(0.5, 1, pop).toFixed(3)})`} opacity={ramp(f, k.resultAt, 4, EASE.linear)}>
            <rect x={-24} y={-24} width={48} height={48} rx={8} fill={COLORS.bg[1]} />
            <rect x={-24} y={-24} width={48} height={48} rx={8} fill={alpha(col, 0.14)} stroke={col} strokeWidth={3} />
            {k.ok
              ? <path d="M -9 0.7 L -2.1 7 L 9.1 -6.3" fill="none" stroke={col} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" />
              : <path d={`M ${-g + 1} ${-g + 1} L ${g - 1} ${g - 1} M ${g - 1} ${-g + 1} L ${-g + 1} ${g - 1}`} stroke={col} strokeWidth={4.2} strokeLinecap="round" />}
          </g>,
        );
      });
    }
    if (show.healthPathLabel) {
      const first = cfg.start;
      const op = ramp(f, first - 4, 8, EASE.out) * (1 - ramp(f, first + cfg.rtt + 16, 10, EASE.out));
      if (op > 0 && sched.servers.length) {
        const lbRect = nodeRectAt(map.get(sched.lbId)!, f);
        pathLabel = (
          <div style={{
            position: 'absolute', left: lbRect.cx - 260, width: 520, textAlign: 'center', top: lbRect.y - 78, whiteSpace: 'nowrap', opacity: op,
            fontFamily: FONT.mono, fontSize: 46, fontWeight: 500, color: COLORS.ink2,
          }}>{show.healthPathLabel}</div>
        );
      }
    }
  }

  // service rings (rounded-rect progress around the server card) -----------------
  const ringEls: React.ReactNode[] = [];
  if (sched && show.serviceRings) {
    for (const sid of sched.servers) {
      const n = map.get(sid)!;
      const rect = nodeRectAt(n, f);
      const reqs = sched.requests.filter((r) => r.server === sid && !r.failed && r.arrival <= f && f < r.end + 14);
      reqs.forEach((r) => {
        // slot = how many of this server's requests were already in service when r landed
        const slot = sched.requests.filter((q) => q.server === sid && !q.failed && q.arrival < r.arrival && q.end > r.arrival).length;
        const off = 9 + slot * 11;
        const p = Math.min(1, (f - r.arrival) / Math.max(1, r.serviceFrames));
        const doneFlash = f >= r.end ? 1 - ramp(f, r.end, 8, EASE.out) : 0;
        const op = (f >= r.end ? 1 - ramp(f, r.end + 2, 12, EASE.out) : ramp(f, r.arrival, 4, EASE.linear)) * dimOf(sid);
        ringEls.push(
          <rect key={`track-${r.id}`} x={rect.x - off} y={rect.y - off} width={rect.w + 2 * off} height={rect.h + 2 * off} rx={rect.r + off}
            fill="none" stroke={COLORS.teal} strokeOpacity={0.16} strokeWidth={4} opacity={op} />,
          <rect key={`ring-${r.id}`} x={rect.x - off} y={rect.y - off} width={rect.w + 2 * off} height={rect.h + 2 * off} rx={rect.r + off}
            fill="none" stroke={doneFlash > 0 ? COLORS.tealHi : COLORS.teal} strokeWidth={4 + 2 * doneFlash} strokeLinecap="round"
            pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} opacity={op} />,
        );
        if (show.requestTags && r.tag) tagOps.set(`svc-${r.id}`, op);
      });
    }
  }

  // failover: the role suffix follows the story ("LB 2 · standby" → "LB 2 · active" once it holds the virtual IP)
  const roleLabel = (id: string, label: string) => {
    const fo = sched?.failover;
    if (!fo || (id !== fo.active && id !== fo.standby) || !label.includes(' · ')) return label;
    const role = id === fo.active ? (f >= fo.failAt ? 'down' : 'active') : f >= fo.claimAt ? 'active' : 'standby';
    return `${label.split(' · ')[0]} · ${role}`;
  };
  const clientLetter = (id: string) => (map.get(id)?.label.trim().split(/\s+/).pop() ?? id).slice(0, 2);

  // nodes -------------------------------------------------------------------------
  const nodeEls = nodes.map((n) => {
    const e = enterState(n, f, fps);
    if (!e.visible) return null;
    const base = NODE_SIZE[n.kind];
    const c = nodePosAt(n, f);
    const s = nodeScaleAt(n, f);
    const lands = landings.get(n.id) ?? [];
    const at = lastAtOrBefore(lands, f);
    let pulse = pulseAmp(f, at) * (n.kind === 'loadBalancer' ? 0.55 : 1);
    if (n.enter?.style === 'materialize') pulse = Math.max(pulse, pulseAmp(f, n.enter.at + 6));
    const ring = Number.isFinite(at) && f - at < RING_FRAMES && n.kind !== 'loadBalancer' ? ramp(f, at, RING_FRAMES, outCubic) : -1;
    const matRing = n.enter?.style === 'materialize' && f - n.enter.at < 22 ? ramp(f, n.enter.at + 4, 18, outCubic) : -1;

    // in service (lit) — residual teal while the server works on something
    let lit = 0;
    if (sched && n.kind === 'server') {
      for (const r of sched.requests) {
        if (r.server !== n.id || (r.failed && !(sched.routing === 'direct' && r.failReason === 'serverCrashed'))) continue;
        lit = Math.max(lit, ramp(f, r.startedAt ?? r.arrival, 6, EASE.out) * (1 - ramp(f, r.end, 10, EASE.out)));
      }
    }
    const down = downLevel(n.id);
    const left = crisp ? poolLeftLevel(n.id) : 0; // crisp: neutral "LEFT" instead of coral "DOWN"
    const lbDead = lbDeadLevel(n.id);
    const crashed = crashLevel(n.id);
    const crashEvt = sched && n.kind === 'server' ? lastAliveChange(sched, n.id, f) : undefined;
    const crashPulse = crashEvt && crashEvt.type === 'crash' ? pulseAmp(f, crashEvt.frame) : 0;
    const upChange = sched && show.health ? lastHealthChange(sched, n.id, f) : undefined;
    if (upChange?.state === 'up') pulse = Math.max(pulse, pulseAmp(f, upChange.frame));
    const tealK = Math.max(pulse, 0.4 * lit) * (1 - Math.max(down, left));
    const coralK = Math.max(crashPulse, 0.75 * crashed, 0.6 * down, 0.75 * lbDead);

    // counter + load
    let counter: { label: string; value: number; flash: number } | null = null;
    if (sched && n.kind === 'server' && show.counters) {
      const mine = sched.requests.filter((r) => r.server === n.id && !r.failed);
      if (show.counters === 'handled') {
        const lastChange = lastAtOrBefore(mine.map((r) => r.arrival), f);
        counter = { label: 'handled', value: handledAt(sched, n.id, f), flash: Number.isFinite(lastChange) ? 1 - ramp(f, lastChange, 14, EASE.out) : 0 };
      } else {
        const lastChange = lastAtOrBefore(mine.flatMap((r) => [r.arrival, r.end]), f);
        counter = { label: 'active', value: inServiceAt(sched, n.id, f).length, flash: Number.isFinite(lastChange) ? 1 - ramp(f, lastChange, 14, EASE.out) : 0 };
      }
    }
    let load = 0;
    if (sched && n.kind === 'server' && show.loadBars) {
      for (const r of sched.requests) {
        if (r.server !== n.id || (r.failed && !(sched.routing === 'direct' && r.failReason === 'serverCrashed'))) continue;
        load += ramp(f, r.startedAt ?? r.arrival, 8, EASE.out) * (1 - ramp(f, r.end, 8, EASE.out));
      }
      load = Math.min(1, load / (sched.direct?.capacity ?? capacity));
    }

    const lbDown = sched && show.health && n.kind === 'server' ? healthAt(sched, n.id, f).lb === 'down' : false;
    const status: 'none' | 'crashed' | 'down' | 'left' = lbDown || down > 0.5 || lbDead > 0 || (isDirect && crashed > 0) ? 'down' : crashed > 0 ? 'crashed' : left > 0.5 ? 'left' : 'none';
    const statusOp = status === 'down' ? Math.max(lbDead, isDirect ? crashed : 0, down > 0.5 ? 1 : 0, lbDown ? 1 : 0) : status === 'left' ? left : crashed;

    return (
      <div key={`n-${n.id}`} style={{ position: 'absolute', left: c.x, top: c.y, width: 0, height: 0, opacity: dimOf(n.id) }}>
        {/* impact rings (landing / materialise) */}
        {[ring, matRing].map((k, i) => k >= 0 && k < 1 ? (
          <div key={i} style={{
            position: 'absolute', left: (-base.w / 2) * s - 46 * k, top: (-base.h / 2) * s - 46 * k,
            width: base.w * s + 92 * k, height: base.h * s + 92 * k, borderRadius: base.r * s + 46 * k, boxSizing: 'border-box',
            border: `${(3 * (1 - k) + 0.5).toFixed(2)}px solid ${alpha(COLORS.tealHi, 0.75 * (1 - k))}`,
          }} />
        ) : null)}
        <div style={{
          position: 'absolute', left: -base.w / 2, top: -base.h / 2, width: base.w, height: base.h,
          opacity: e.op * (1 - 0.65 * Math.max(down, left)),
          transform: `translate(${e.tx.toFixed(2)}px, ${e.ty.toFixed(2)}px) scale(${(e.scale * s).toFixed(4)})`,
          transformOrigin: e.origin,
          filter: e.blur > 0.05 ? `blur(${e.blur.toFixed(2)}px)` : undefined,
        }}>
          <NodeCard kind={n.kind} label={roleLabel(n.id, n.label)} w={base.w} h={base.h} r={base.r} tealK={tealK} coralK={coralK}
            counter={counter} load={show.loadBars && n.kind === 'server' ? load : null}
            underline={show.counterHighlight ? ramp(f, show.counterHighlight.at, 10, EASE.out) * (1 - ramp(f, show.counterHighlight.at + (show.counterHighlight.dur ?? 30), 10, EASE.out)) : 0} />
        </div>
        {/* client IP under the card (S09) */}
        {show.clientIps && n.kind === 'client' && n.ip && (
          <div style={{ position: 'absolute', left: -180, width: 360, top: (base.h / 2) * s + 6, textAlign: 'center', whiteSpace: 'nowrap', opacity: e.op, fontFamily: FONT.mono, fontSize: 44, fontWeight: 500, color: COLORS.ink2 }}>{n.ip}</div>
        )}
        {/* direct mode: queue readout + stack of rejected requests (newest nearest the card) */}
        {isDirect && n.kind === 'server' && sched && (() => {
          const limit = sched.direct!.queueLimit;
          const q = queuedAt(sched, n.id, f).length;
          const rej = rejectedBy(sched, f).slice(0, 5);
          const shift = rej.length ? ramp(f, rej[0].failedAt!, 8, EASE.out) : 1;
          return (
            <>
              {show.queue && (
                <div style={{ position: 'absolute', left: -220, width: 440, top: (base.h / 2) * s + 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, opacity: e.op, transform: `scale(${readoutScale})`, transformOrigin: '50% 0%' }}>
                  <div style={{ display: 'flex', gap: 7 }}>
                    {Array.from({ length: limit }, (_, i) => (
                      <div key={i} style={{ width: 28, height: 42, borderRadius: 7, boxSizing: 'border-box', border: `2.5px solid ${i < q ? (q >= limit ? COLORS.coral : COLORS.teal) : alpha(COLORS.ink3, 0.8)}`, background: i < q ? alpha(q >= limit ? COLORS.coral : COLORS.teal, 0.55) : 'transparent' }} />
                    ))}
                  </div>
                  <div style={{ fontFamily: FONT.mono, fontSize: 45, fontWeight: 600, color: q >= limit ? COLORS.coral : COLORS.ink2, whiteSpace: 'nowrap' }}>queue {q}/{limit}</div>
                </div>
              )}
              {rej.map((r, k) => {
                const eff = k - (k >= 1 ? 1 - shift : 0);
                const op = (k === 4 ? 1 - shift : 1) * ramp(f, r.failedAt!, 6, EASE.linear);
                if (op <= 0.01) return null;
                const pop = k === 0 ? mix(0.7, 1, ramp(f, r.failedAt!, 8, EASE.overshoot)) : 1;
                return (
                  <div key={`rej-${r.id}`} style={{
                    position: 'absolute', left: (-base.w / 2) * s, top: -(base.h / 2) * s - 14 - 64 - eff * 74, height: 64, padding: '0 22px 0 16px', borderRadius: 32, display: 'flex', alignItems: 'center', gap: 12, boxSizing: 'border-box',
                    background: alpha(COLORS.coral, 0.16), border: `2.5px solid ${COLORS.coral}`, opacity: op * e.op, transform: `scale(${pop.toFixed(3)})`, transformOrigin: '0% 100%',
                    fontFamily: FONT.mono, fontSize: 45, fontWeight: 700, color: COLORS.coral, whiteSpace: 'nowrap',
                  }}>
                    <svg width={28} height={28} viewBox="-10 -10 20 20"><path d="M -7 -7 L 7 7 M 7 -7 L -7 7" stroke={COLORS.coral} strokeWidth={3.6} strokeLinecap="round" /></svg>
                    {r.failReason === 'overloaded' ? '503' : 'no reply'}
                  </div>
                );
              })}
            </>
          );
        })()}
        {/* ipHash sessions: carts live on the server that first served a user; ✗ when a user lands without theirs */}
        {show.sessions && n.kind === 'server' && sched && (() => {
          const evs = cartEvents(sched);
          // a user who lands without their cart has no cart: the "no cart" ✗ STAYS and no normal cart chip comes back for them (TASK-015)
          const missing = new Set(evs.filter((c) => c.type === 'miss' && f >= c.at).map((c) => c.client));
          const here = cartsAt(sched, f).filter((c) => c.server === n.id && !missing.has(c.client));
          const lost = evs.filter((c) => c.type === 'lost' && c.server === n.id && f >= c.at && f < c.at + 54);
          const miss = evs.filter((c) => c.type === 'miss' && c.server === n.id && f >= c.at);
          const chip = (key: string, letter: string, i: number, col: string, op: number, scale: number) => (
            <div key={key} style={{
              position: 'absolute', right: (base.w / 2) * s + 14 + i * 128, top: -34, height: 68, padding: '0 18px', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 10, boxSizing: 'border-box',
              background: alpha(col, 0.16), border: `2.5px solid ${col}`, opacity: op * e.op, transform: `scale(${scale.toFixed(3)})`, transformOrigin: '100% 50%',
              fontFamily: FONT.mono, fontSize: 50, fontWeight: 700, color: COLORS.ink, whiteSpace: 'nowrap',
            }}>
              <svg width={40} height={40} viewBox="0 0 26 26" fill="none" stroke={col} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><path d="M2 4h4l3 12h11l3-8H7" /><circle cx={10} cy={21} r={1.6} fill={col} /><circle cx={19} cy={21} r={1.6} fill={col} /></svg>
              {letter}
            </div>
          );
          return (
            <>
              {here.map((c, i) => chip(`cart-${c.client}`, clientLetter(c.client), i, COLORS.blueSoft, ramp(f, c.since, 6, EASE.linear), mix(0.7, 1, ramp(f, c.since, 10, EASE.overshoot))))}
              {lost.map((c, i) => chip(`lost-${c.client}`, clientLetter(c.client), here.length + i, crisp ? COLORS.ink2 : COLORS.coral, 1 - ramp(f, c.at + 30, 22, EASE.out), 1))}
              {miss.map((c, mi) => (
                <div key={`miss-${c.client}-${c.at}`} style={{
                  // in the cart row, after this server's own carts. The row sits LEFT of the node, growing leftwards (TASK-012: the ×1.4 chips no longer fit between servers)
                  position: 'absolute', right: (base.w / 2) * s + 14 + (here.length + lost.length + mi) * 128, top: -34, height: 68, padding: '0 18px', borderRadius: 14, display: 'flex', alignItems: 'center', gap: 12, boxSizing: 'border-box',
                  background: crisp ? alpha(COLORS.ink, 0.08) : alpha(COLORS.coral, 0.16), border: `${crisp ? 3 : 2.5}px solid ${crisp ? COLORS.ink2 : COLORS.coral}`, opacity: e.op * ramp(f, c.at, 6, EASE.linear),
                  transform: `scale(${mix(0.7, 1, ramp(f, c.at, 8, EASE.overshoot)).toFixed(3)})`, transformOrigin: '100% 50%', fontFamily: FONT.mono, fontSize: 50, fontWeight: 700, color: crisp ? COLORS.ink : COLORS.coral, whiteSpace: 'nowrap',
                }}>
                  <svg width={30} height={30} viewBox="-10 -10 20 20"><path d="M -7 -7 L 7 7 M 7 -7 L -7 7" stroke={crisp ? COLORS.ink : COLORS.coral} strokeWidth={3.6} strokeLinecap="round" /></svg>
                  {clientLetter(c.client)}
                </div>
              ))}
            </>
          );
        })()}
        {status !== 'none' && (
          <div style={{
            position: 'absolute', right: (-base.w / 2) * s - 14, top: (-base.h / 2) * s - 34, height: 60, padding: '0 18px', borderRadius: 30,
            display: 'flex', alignItems: 'center', boxSizing: 'border-box',
            background: status === 'left' ? alpha(COLORS.surface2, 0.96) : mixHex(COLORS.bg[1], COLORS.coral, 0.22), border: `${status === 'left' ? 3 : 2.5}px solid ${status === 'left' ? COLORS.ink2 : COLORS.coral}`,
            fontFamily: FONT.mono, fontSize: 42, fontWeight: 700, color: status === 'left' ? COLORS.ink : COLORS.coral,
            opacity: e.op * statusOp,
            transform: status === 'down' || status === 'left' ? undefined : `scale(${mix(0.7, 1, ramp(f, lastAliveChange(sched!, n.id, f)!.frame, 10, EASE.out)).toFixed(3)})`,
            transformOrigin: '100% 100%',
          }}>{status === 'down' ? 'DOWN' : status === 'left' ? 'LEFT' : '?'}</div>
        )}
      </div>
    );
  });

  // round-robin pointer list under the LB ---------------------------------------------
  let rrEl: React.ReactNode = null;
  if (sched && show.rrPointer) {
    const lb = map.get(sched.lbId)!;
    const e = enterState(lb, f, fps);
    if (e.visible) {
      const rect = nodeRectAt(lb, f);
      const ptr = rrPointerAt(sched, f);
      // pointer glides 8f after each decision
      const decs = sched.requests.filter((r) => r.decision <= f);
      const lastDec = decs.length ? decs[decs.length - 1] : null;
      const prevPtr = decs.length > 1 ? decs[decs.length - 2].pointerAfter ?? 0 : 0;
      const k = lastDec ? ramp(f, lastDec.decision, 6, EASE.smooth) : 1;
      const wraps = lastDec && ptr < prevPtr;
      const y = wraps ? mix(prevPtr, prevPtr + 1, Math.min(1, k * 2)) : mix(prevPtr, ptr, k);
      const yy = wraps && k >= 0.5 ? ptr : y; // on wrap: slide off the bottom, re-enter at the top
      const ROW = 64; // TASK-012: ×1.4
      rrEl = (
        <div style={{ position: 'absolute', left: rect.cx - 150, top: rect.y + rect.h + 26, width: 300, opacity: e.op * dimOf(sched.lbId) }}>
          {sched.servers.map((sid, i) => (
            <div key={sid} style={{
              height: ROW, display: 'flex', alignItems: 'center', paddingLeft: 60,
              fontFamily: FONT.mono, fontSize: 45, fontWeight: 500, color: i === (k >= 0.5 ? ptr : prevPtr) ? COLORS.ink : COLORS.ink3,
            }}>{map.get(sid)!.label}</div>
          ))}
          <div style={{
            position: 'absolute', left: 8, top: yy * ROW, height: ROW, display: 'flex', alignItems: 'center',
            fontFamily: FONT.mono, fontSize: 45, fontWeight: 700, color: COLORS.teal,
            opacity: wraps && k < 0.5 ? 1 - k * 2 : wraps ? (k - 0.5) * 2 : 1,
          }}>▸</div>
        </div>
      );
    }
  }

  // ipHash: the chip at the LB with the arithmetic of the latest decision ----------------------------
  let hashEl: React.ReactNode = null;
  if (sched && show.hashChip && sched.lbId) {
    const lb = map.get(sched.lbId)!;
    const e = enterState(lb, f, fps);
    const last = [...sched.requests].filter((r) => r.hash && r.decision <= f && r.decision >= (show.hashChipFrom ?? 0)).pop();
    if (last && e.visible) {
      const h = last.hash!;
      const rect = nodeRectAt(lb, f);
      const op = ramp(f, last.decision, 6, EASE.linear) * (1 - ramp(f, last.decision + 78, 12, EASE.out)) * dimOf(sched.lbId);
      const target = map.get(last.server ?? '')?.label ?? '—';
      const pop = mix(0.92, 1, ramp(f, last.decision, 8, EASE.overshoot));
      if (op > 0.01) hashEl = (
        <div style={{
          position: 'absolute', left: rect.cx, top: rect.y + rect.h + 26, transform: `translateX(-50%) scale(${pop.toFixed(3)})`, transformOrigin: '50% 0%', opacity: op,
          padding: '12px 26px 14px', borderRadius: 18, boxSizing: 'border-box', background: alpha(COLORS.surface, 0.94), border: `2.5px solid ${COLORS.blueSoft}`, textAlign: 'center', whiteSpace: 'nowrap',
        }}>
          <div style={{ fontFamily: FONT.mono, fontSize: 44, fontWeight: 600, color: COLORS.ink }}>
            {/* two lines: a one-line chip is wide enough to hide the cart chips left of the servers (TASK-015) */}
            <div>{h.sum} mod {h.poolSize} = {h.index}</div>
            <span style={{ color: COLORS.ink3 }}>→</span> index {h.index} <span style={{ color: COLORS.ink3 }}>→</span> <span style={{ color: COLORS.teal }}>{target}</span>
          </div>
          <div style={{ fontFamily: FONT.mono, fontSize: 40, fontWeight: 500, color: COLORS.ink2, marginTop: 2 }}>{map.get(last.clientId)?.label ?? last.clientId} · toy hash</div>
        </div>
      );
    }
  }

  // ipHash pool change: "moved N / total" from the simulation (the picture and the number can never disagree) -----------
  let movedEl: React.ReactNode = null;
  if (sched && show.movedCounter && sched.lbId && f >= show.movedCounter.at) {
    const mc = movedKeysAt(sched, f, show.movedCounter.event ?? 0);
    const lb = map.get(sched.lbId)!;
    const rect = nodeRectAt(lb, f);
    if (mc.total > 0) movedEl = (
      <div style={{ position: 'absolute', left: rect.cx, top: rect.y - 96 - (badges.some((b) => b.nodeId === sched.lbId && (b.placement ?? 'top') === 'top') ? 84 : 0), transform: 'translateX(-50%)', opacity: ramp(f, show.movedCounter.at, 10, EASE.out), whiteSpace: 'nowrap', fontFamily: FONT.mono, fontSize: 56, fontWeight: 700, color: COLORS.tealHi }}>
        moved {mc.n} / {mc.total}
      </div>
    );
  }

  // failover: virtual-IP chip + heartbeat link between the two load balancers --------------------------
  let vipEl: React.ReactNode = null;
  const hbEls: React.ReactNode[] = [];
  const hbText: React.ReactNode[] = [];
  if (sched?.failover) {
    const fo = sched.failover;
    const a = map.get(fo.active);
    const b = map.get(fo.standby);
    if (a && b && enterState(b, f, fps).visible) {
      const ra = nodeRectAt(a, f);
      const rb = nodeRectAt(b, f);
      const hbX = (ra.cx + rb.cx) / 2 + 120;
      const y0 = ra.y + ra.h + 6;
      const y1 = rb.y - 6;
      const linkOp = ramp(f, fo.beats[0]?.sent - 12, 10, EASE.out) * (1 - ramp(f, fo.claimAt + 36, 20, EASE.out));
      if (linkOp > 0.01) {
        hbEls.push(
          <g key="hb-link" opacity={linkOp * dimOf(fo.active)}>
            <line x1={hbX} y1={y0} x2={hbX} y2={y1} stroke={f >= fo.failAt ? COLORS.coral : COLORS.ink3} strokeWidth={3} strokeDasharray="3 9" strokeLinecap="round" opacity={0.9} />
          </g>,
        );
        for (const bt of fo.beats) {
          if (f < bt.sent || f > bt.landAt + 12) continue;
          const u = ramp(f, bt.sent, BEAT_FRAMES, EASE.swift);
          if (bt.ok) {
            const y = mix(y0, y1, u);
            const fade = 1 - ramp(f, bt.landAt, 10, EASE.out);
            hbEls.push(<g key={`hb-${bt.sent}`} opacity={linkOp * fade}><circle cx={hbX} cy={y} r={22} fill="url(#ngHeadHalo)" /><circle cx={hbX} cy={y} r={8} fill="#f4fffd" /></g>);
          } else {
            const k = ramp(f, bt.sent, 16, EASE.out);
            hbEls.push(<circle key={`hb-${bt.sent}`} cx={hbX} cy={y0 + 14} r={10 + 16 * k} fill="none" stroke={COLORS.coral} strokeWidth={3} strokeDasharray="5 5" opacity={linkOp * (1 - k)} />);
          }
        }
        const missed = fo.beats.filter((bt) => !bt.ok && bt.landAt <= f).length;
        const lab = missed > 0 ? `missed ${Math.min(missed, fo.missLimit)}/${fo.missLimit}` : 'heartbeat';
        hbText.push(
          <div key="hb-lab" style={{ position: 'absolute', left: hbX + 22, top: (y0 + y1) / 2 - 32, height: 64, padding: '0 16px', borderRadius: 12, background: alpha(COLORS.surface, 0.9), display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: linkOp * dimOf(fo.active), fontFamily: FONT.mono, fontSize: 45, fontWeight: 600, color: missed > 0 ? COLORS.coral : COLORS.ink2 }}>{lab}</div>,
        );
      }
      if (show.vipChip) {
        const appear = Math.max(fo.failAt - 24, fo.claimAt - 40); // on screen just before the takeover it names, not 1 s ahead of the word
        const k = ramp(f, fo.claimAt, 18, EASE.smooth);
        // the slide bows out to the left so the pill never crosses the dead LB's card and its "down" label
        const bow = Math.min(1, Math.sin(Math.PI * k) * 2); // out to the side first, shrunk to fit between the client and LB cards
        const v = Math.min(1, Math.max(0, (k - 0.1) / 0.7)); // the drop ends before the pill swings back in
        const cx = mix(ra.cx, rb.cx, k) - 110 - bow * 240;
        const top = mix(ra.y - 108, rb.y - 92, v); // higher over the active LB: clears its DOWN badge
        const op = ramp(f, appear, 10, EASE.out) * Math.max(dimOf(fo.active), dimOf(fo.standby));
        if (op > 0.01) vipEl = (
          <div style={{
            position: 'absolute', left: cx, top, transform: `translateX(-50%) scale(${(mix(0.8, 1, ramp(f, appear, 10, EASE.overshoot)) * (1 - 0.25 * bow)).toFixed(3)})`, height: 66, padding: '0 22px', borderRadius: 33, display: 'flex', alignItems: 'center', boxSizing: 'border-box', whiteSpace: 'nowrap',
            background: alpha(COLORS.surface, 0.94), border: `2.5px solid ${COLORS.teal}`, opacity: op, fontFamily: FONT.mono, fontSize: 44, fontWeight: 600, color: COLORS.ink,
          }}>
            <span style={{ color: COLORS.teal, marginRight: 10 }}>VIP</span>203.0.113.50
          </div>
        );
      }
    }
  }

  // badges ------------------------------------------------------------------------------
  const badgeEls = badges.map((b) => {
    if (f < b.at) return null;
    const n = map.get(b.nodeId);
    if (!n) return null;
    const rect = nodeRectAt(n, f);
    const pop = ramp(f, b.at, 10, EASE.overshoot);
    const op = ramp(f, b.at, 6, EASE.linear) * (b.until !== undefined ? 1 - ramp(f, b.until, 10, EASE.out) : 1) * dimOf(b.nodeId);
    if (op <= 0) return null;
    const place = b.placement ?? 'top';
    const H = 66; // TASK-012: ×1.35
    const G = b.gap ?? 16;
    const pos: React.CSSProperties =
      place === 'top' ? { left: rect.cx, top: rect.y - G - H, transform: `translateX(-50%) scale(${mix(0.7, 1, pop) * readoutScale})`, transformOrigin: '50% 100%' }
        : place === 'bottom' ? { left: rect.cx, top: rect.y + rect.h + G, transform: `translateX(-50%) scale(${mix(0.7, 1, pop) * readoutScale})`, transformOrigin: '50% 0%' }
          : place === 'left' ? { left: rect.x - G, top: rect.cy - H / 2, transform: `translateX(-100%) scale(${mix(0.7, 1, pop) * readoutScale})`, transformOrigin: '100% 50%' }
            : { left: rect.x + rect.w + G, top: rect.cy - H / 2, transform: `scale(${mix(0.7, 1, pop) * readoutScale})`, transformOrigin: '0% 50%' };
    const tone = b.tone ?? 'blue';
    const border = tone === 'teal' ? COLORS.teal : tone === 'ink' ? COLORS.ink3 : COLORS.blueSoft;
    return (
      <div key={`b-${b.id}`} style={{
        position: 'absolute', ...pos, height: H, padding: '0 24px', borderRadius: H / 2, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap',
        background: alpha(COLORS.surface, 0.92), border: `2.5px solid ${border}`, boxSizing: 'border-box', opacity: op,
        fontFamily: FONT.mono, fontSize: 44, fontWeight: 600, color: COLORS.ink,
      }}>{b.text}</div>
    );
  });

  const tagLayout = layoutTags({ nodes, schedule: sched, show }, f);
  return (
    <AbsoluteFill>
      {orbLayer}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <defs>
          <radialGradient id="ngHeadHalo">
            <stop offset="0%" stopColor="rgba(255,255,255,0.7)" />
            <stop offset="30%" stopColor={alpha(COLORS.teal, 0.38)} />
            <stop offset="100%" stopColor={alpha(COLORS.teal, 0)} />
          </radialGradient>
          <radialGradient id="ngEdgeHead">
            <stop offset="0%" stopColor="rgba(255,255,255,0.8)" />
            <stop offset="35%" stopColor={alpha(COLORS.blueSoft, 0.4)} />
            <stop offset="100%" stopColor={alpha(COLORS.blueSoft, 0)} />
          </radialGradient>
        </defs>
        {edgeEls}
        {pingEls}
      </svg>
      {nodeEls}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        {ringEls}
        {hbEls}
        {hopEls}
        {markEls}
        {streakEls}
      </svg>
      {pathLabel}
      {hbText}
      {hashEl}
      {vipEl}
      {rrEl}
      {tagLayout.map((t) => <Tag key={t.key} x={t.x} y={t.y} text={t.text} op={tagOps.get(t.key) ?? 1} />)}
      {badgeEls}
      {movedEl}
    </AbsoluteFill>
  );
};

// ───────────────────────── node card ─────────────────────────

const NodeCard: React.FC<{
  kind: GraphNode['kind']; label: string; w: number; h: number; r: number;
  tealK: number; coralK: number;
  counter: { label: string; value: number; flash: number } | null;
  load: number | null;
  underline?: number;
}> = ({ kind, label, w, h, r, tealK, coralK, counter, load, underline = 0 }) => {
  const isLb = kind === 'loadBalancer';
  const isClient = kind === 'client';
  const labelSize = isClient ? 36 : isLb ? 34 : 40;
  const iconColor = tealK > 0.5 ? COLORS.ink : COLORS.ink2;
  return (
    <div style={{
      position: 'absolute', inset: 0, borderRadius: r, boxSizing: 'border-box',
      background: `linear-gradient(180deg, ${alpha('#123540', 0.96)} 0%, ${alpha('#0a1f25', 0.97)} 100%)`,
      border: `3px solid ${alpha(COLORS.blueSoft, 0.78)}`,
      boxShadow: `inset 0 1px 0 rgba(255,255,255,0.07), ${softShadow(14, { color: COLORS.shadow, strength: 2.4 })}` +
        (tealK > 0.01 ? `, 0 0 ${(44 * tealK).toFixed(1)}px ${alpha(COLORS.teal, 0.45 * tealK)}, inset 0 0 ${(26 * tealK).toFixed(1)}px ${alpha(COLORS.teal, 0.16 * tealK)}` : '') +
        (coralK > 0.01 ? `, 0 0 ${(40 * coralK).toFixed(1)}px ${alpha(COLORS.coral, 0.4 * coralK)}` : ''),
    }}>
      {/* state outlines (teal = active, coral = failure) */}
      {tealK > 0.01 && <div style={{ position: 'absolute', inset: -3, borderRadius: r, border: `3px solid ${alpha(COLORS.teal, Math.min(1, tealK))}` }} />}
      {coralK > 0.01 && <div style={{ position: 'absolute', inset: -3, borderRadius: r, border: `3px solid ${alpha(COLORS.coral, Math.min(1, coralK))}` }} />}
      {isLb && <div style={{ position: 'absolute', inset: 6, borderRadius: r - 6, border: `2px solid ${alpha(COLORS.blueSoft, 0.4)}` }} />}

      {isLb ? (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
          <NodeIcon kind={kind} color={iconColor} size={46} />
          <div style={{ fontFamily: FONT.sans, fontSize: labelSize, fontWeight: 600, color: COLORS.ink, letterSpacing: '-0.01em', lineHeight: 1.1 }}>{label}</div>
        </div>
      ) : (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 20px', gap: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: isClient ? 'center' : 'flex-start', gap: 12 }}>
            <NodeIcon kind={kind} color={iconColor} size={isClient ? 38 : 42} />
            <div style={{ fontFamily: FONT.sans, fontSize: labelSize, fontWeight: 600, color: COLORS.ink, letterSpacing: '-0.015em', lineHeight: 1.1, whiteSpace: 'nowrap' }}>{label}</div>
          </div>
          {counter && (
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, paddingLeft: 52, fontFamily: FONT.mono, fontSize: 44, lineHeight: 1.15, fontVariantNumeric: 'tabular-nums' }}>
              <span style={{ color: COLORS.ink2, fontWeight: 500 }}>{counter.label}</span>
              <span style={{
                display: 'inline-block', fontWeight: 700,
                color: counter.flash > 0.02 ? mixHex(COLORS.ink, COLORS.teal, counter.flash) : COLORS.ink,
                transform: `scale(${(1 + 0.14 * counter.flash).toFixed(3)})`, transformOrigin: '0% 70%', fontSize: 48,
              }}>{counter.value}</span>
              {underline > 0.01 && (
                <div style={{ position: 'absolute', left: 72, bottom: 8, height: 4, borderRadius: 2, width: `${(210 * underline).toFixed(1)}px`, background: COLORS.teal }} />
              )}
            </div>
          )}
        </div>
      )}
      {load !== null && (
        <div style={{ position: 'absolute', left: 18, right: 18, bottom: 9, height: 6, borderRadius: 3, background: alpha(COLORS.ink, 0.08) }}>
          <div style={{ width: `${(load * 100).toFixed(2)}%`, height: '100%', borderRadius: 3, background: load >= 0.999 ? COLORS.coral : COLORS.teal }} />
        </div>
      )}
    </div>
  );
};

/** request tag at its top-left corner (x, y), chosen by labelLayout */
const Tag: React.FC<{ x: number; y: number; text: string; op: number }> = ({ x, y, text, op }) => (
  <div style={{
    position: 'absolute', left: x, top: y,
    height: 62, padding: '0 18px', borderRadius: 12, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap',
    background: alpha(COLORS.teal, 0.16), border: `2.5px solid ${COLORS.teal}`, boxSizing: 'border-box', opacity: op,
    fontFamily: FONT.mono, fontSize: 44, fontWeight: 600, color: COLORS.ink,
  }}>{text}</div>
);

const hexToRgb = (h: string) => {
  const n = parseInt(h.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const mixHex = (a: string, b: string, t: number) => {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
};

export type { Rect };
