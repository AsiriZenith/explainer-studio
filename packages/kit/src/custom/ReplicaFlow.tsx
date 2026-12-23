// ReplicaFlow (TASK-035, EP04) — the one fixed app picture for S05–S07 and S09–S11: App on the left, Primary on top, Replica 1 and Replica 2 below.
// Each database is a card with ten order cells: there, missing (a dashed gap) or not used yet. One write arrow goes to whoever is the primary, copies go down to the
// replicas, reads go to any of the three. Rows, "saved ✓", roles and every token come from replication/simulate.ts; nothing is hand-placed.
// Colours: blue = primary (as the database in CacheFlow), teal = replica / healthy, neutral = app. Late or missing = grey. Coral only for the dead database and
// for two different orders with the same number (split brain).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { COLORS } from '../theme/tokens';
import { CornerPills } from '../pills/CornerPills';
import { NODES, rowsText, sinceAt, stateAt, type Move, type NodeId, type Place, type RepState } from '../replication';
import { Arrow, SvgText } from './zonesShared';
import { Check, Chip, chipW, DbIcon, MemoryTags, NameChips, ROUND, UserIcon, bump, inOut, lerp, mixHex, panel, type Pt } from './flowShared';
import { COPY_PAIRS, RESET_CHIP, appStatus, buildReplica, cardInfo, cellsAt, copyLane, pageAt, replicaWindows, writeLane, type CardInfo, type Cell, type ReplicaFlowProps } from './replicaModel';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => replicaWindows(props as unknown as ReplicaFlowProps);

const APP = { x: 90, y: 150, w: 280, h: 690 } as const;
const W = 540, H = 240;
export const CARD: Record<NodeId, Pt> = { p: { x: 915, y: 140 }, r1: { x: 600, y: 540 }, r2: { x: 1230, y: 540 } };
const RIGHT = 1665; // centre of the free corner right of the primary
const CELL = { w: 87, h: 62, gap: 12, pad: 28, top: 76 } as const;
const cellXY = (id: NodeId, n: number): Pt => ({ x: CARD[id].x + CELL.pad + ((n - 1) % 5) * (CELL.w + CELL.gap), y: CARD[id].y + CELL.top + Math.floor((n - 1) / 5) * (CELL.h + CELL.gap) });

/** the way between two places, always written from the first to the second; the way back is the same line, reversed */
const PATHS: Record<string, Pt[]> = {
  'app>p': [{ x: 382, y: 262 }, { x: 903, y: 262 }],
  'app>r1': [{ x: 382, y: 660 }, { x: 588, y: 660 }],
  'app>r2': [{ x: 382, y: 818 }, { x: 1500, y: 818 }, { x: 1500, y: 792 }],
  'p>r1': [{ x: 1030, y: 392 }, { x: 1030, y: 528 }],
  'p>r2': [{ x: 1340, y: 392 }, { x: 1340, y: 528 }],
  'r1>r2': [{ x: 1152, y: 660 }, { x: 1218, y: 660 }],
};
const pathOf = (a: Place, b: Place): Pt[] => PATHS[`${a}>${b}`] ?? [...PATHS[`${b}>${a}`]].reverse();
const onPath = (pts: Pt[], u: number): Pt => {
  const len = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y)), total = len.reduce((x, y) => x + y, 0);
  let d = Math.max(0, Math.min(1, u)) * total;
  for (let i = 0; i < len.length; i++) { if (d <= len[i] || i === len.length - 1) { const k = len[i] ? d / len[i] : 0; return { x: lerp(pts[i].x, pts[i + 1].x, k), y: lerp(pts[i].y, pts[i + 1].y, k) }; } d -= len[i]; }
  return pts[pts.length - 1];
};
/** keep a chip of size w × h inside the gap between the two boxes it travels between */
export const clampToGap = (a: Place, b: Place, q: Pt, w: number, h: number): Pt => {
  const pts = pathOf(a, b), first = pts[0], last = pts[pts.length - 1];
  const fit = (v: number, p0: number, p1: number, half: number) => { const lo = Math.min(p0, p1) - 4 + half, hi = Math.max(p0, p1) + 4 - half; return lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v)); };
  if (pts.length > 2) return q;
  return first.y === last.y ? { x: fit(q.x, first.x, last.x, w / 2), y: q.y } : { x: q.x, y: fit(q.y, first.y, last.y, h / 2) };
};
const TONE: Record<CardInfo['tone'], string> = { primary: COLORS.blueSoft, replica: COLORS.teal, dead: COLORS.coral, out: COLORS.ink3 };

const Cells: React.FC<{ id: NodeId; cells: Cell[]; f: number; tone: string; dead: number; ring?: (n: number) => number }> = ({ id, cells, f, tone, dead, ring }) => (
  <g>
    {cells.map((c) => {
      const { x, y } = cellXY(id, c.n), cx = x + CELL.w / 2, cy = y + CELL.h / 2;
      const k = c.since < 0 ? 1 : ramp(f, c.since, 14, EASE.overshoot), fresh = c.since < 0 ? 0 : 1 - ramp(f, c.since + 10, 34, EASE.swift), rg = ring?.(c.n) ?? 0;
      if (c.state === 'empty') return <rect key={c.n} x={x} y={y} width={CELL.w} height={CELL.h} rx={13} fill={alpha(COLORS.ink3, 0.1)} />;
      if (c.state === 'missing') return <g key={c.n}><rect x={x} y={y} width={CELL.w} height={CELL.h} rx={13} fill="none" stroke={mixHex(COLORS.ink3, COLORS.ink, rg)} strokeWidth={4} strokeDasharray="11 9" />{rg > 0.01 && <rect x={x - 10 * rg} y={y - 10 * rg} width={CELL.w + 20 * rg} height={CELL.h + 20 * rg} rx={18} fill="none" stroke={COLORS.ink} strokeWidth={4} opacity={rg} />}</g>;
      const line = c.conflict ? COLORS.coral : mixHex(tone, COLORS.tealHi, fresh);
      return (
        <g key={c.n}>
          <g transform={`translate(${cx} ${cy}) scale(${0.7 + 0.3 * k})`} opacity={Math.min(1, k * 1.4) * (1 - 0.5 * dead * (rg > 0 ? 1 - rg : 1))}>
            <rect x={-CELL.w / 2} y={-CELL.h / 2} width={CELL.w} height={CELL.h} rx={13} fill={mixHex(COLORS.surface2, line, 0.16 + 0.3 * Math.max(fresh, dead * rg))} stroke={line} strokeWidth={4} />
            <SvgText x={0} y={1} size={38} mono weight={750} fill={mixHex(COLORS.ink, COLORS.ink2, dead * (1 - rg))} halo={false}>{c.n}</SvgText>
          </g>
          {rg > 0.01 && <rect x={x - 12 * rg} y={y - 12 * rg} width={CELL.w + 24 * rg} height={CELL.h + 24 * rg} rx={20} fill="none" stroke={COLORS.ink} strokeWidth={5} opacity={rg} />}
        </g>
      );
    })}
  </g>
);

const MOVE_TEXT = (m: Move, page?: string): string => {
  switch (m.kind) {
    case 'write': return m.value ? `${m.n}: ${m.value}` : `order ${m.n}`;
    case 'copy': return `${m.n}`;
    case 'ack': return m.n === undefined ? 'yes' : 'got it';
    case 'saved': return 'saved';
    case 'read': return page ? `${page}?` : `order ${m.n}?`;
    case 'answer': return m.ok ? `order ${m.n}` : 'not there';
    case 'ping': return 'are you there?';
    case 'vote': return 'yes';
    case 'delete': return 'delete all';
  }
};

export const ReplicaFlow: React.FC<CustomSceneProps> = ({ props }) => {
  const f = useCurrentFrame();
  const m = React.useMemo(() => buildReplica(props as unknown as ReplicaFlowProps), [props]);
  const { p, sim } = m;
  const s = stateAt(sim, f);
  /** 0..1: is something true now, eased over 14 frames after it changed */
  const on = (test: (q: RepState) => boolean) => { const { now, since } = sinceAt(sim, f, test); const k = since < 0 ? 1 : ramp(f, since, 14, EASE.out); return now ? k : 1 - k; };
  const foc = [...p.focus].filter((x) => f >= x.at).pop(), focPrev = [...p.focus].filter((x) => f >= x.at).slice(-2, -1)[0];
  const lit = (x: typeof foc, id: NodeId) => (!x || x.nodes === 'all' || x.nodes.includes(id) ? 1 : 0.3);
  const dim = (id: NodeId) => (foc ? lerp(lit(focPrev, id), lit(foc, id), ramp(f, foc.at, 16, EASE.out)) : 1);
  const pulse = (part: string, order?: number) => Math.max(0, ...p.pulses.filter((x) => x.part === part && x.order === order).map((x) => (x.until === undefined ? bump(f, x.at, 44) : f < x.at ? 0 : inOut(f, x.at, x.until))));
  const moving = sim.moves.filter((x) => f >= x.t0 && f < x.end);
  const usesRead = (id: NodeId) => Math.min(...p.traffic.filter((x) => x.to.includes(id)).map((x) => x.at), ...sim.moves.filter((x) => x.kind === 'read' && x.b === id).map((x) => x.t0), Infinity);
  const lastRead = [...sim.moves].filter((x) => x.kind === 'read' && f >= x.t0).pop();
  /** the read arrow to a database: on while reads go there (a single read keeps its arrow until the next one goes somewhere else) */
  const readOn = (id: NodeId) => {
    if (f < usesRead(id)) return 0;
    const tr = Math.max(0, ...p.traffic.filter((x) => x.to.includes(id)).map((x) => ramp(f, x.at, 12, EASE.out) * (1 - ramp(f, x.until, 14, EASE.swift))));
    const rst = Math.max(-1, ...p.events.filter((e) => e.kind === 'reset' && e.at <= f).map((e) => e.at));
    const single = lastRead && lastRead.b === id && lastRead.t0 > rst ? ramp(f, lastRead.t0, 12, EASE.out) : 0;
    return Math.max(tr, single);
  };

  const status = p.showSaved ? appStatus(m, f) : null;
  const pg = p.page && f >= p.page.at && (p.page.until === undefined || f < p.page.until + 12) ? pageAt(m, f) : null;
  const pgK = p.page ? inOut(f, p.page.at, p.page.until) : 0;
  const cutK = on((q) => q.cut);
  const reset = p.events.filter((e) => e.kind === 'reset' && f >= e.at && f < e.at + RESET_CHIP).pop();
  const lastReset = p.events.filter((e) => e.kind === 'reset' && f >= e.at).pop();
  const wipe = lastReset ? bump(f, lastReset.at - 1, 16) : 0; // a reset blinks the whole picture, so it reads as "from the start again"

  const cardEl = (id: NodeId) => {
    const c = CARD[id], info = cardInfo(s, id), prev = sinceAt(sim, f, (q) => cardInfo(q, id).title === info.title && cardInfo(q, id).tone === info.tone);
    const k = prev.since < 0 ? 1 : ramp(f, prev.since, 16, EASE.out), tone = TONE[info.tone];
    const dead = info.tone === 'dead' ? k : 0, quiet = on((q) => q.nodes[id].quiet) * (s.nodes[id].quiet ? 1 : 0), out = info.tone === 'out' ? k : 0;
    const rg = pulse(id);
    const nk = p.names ? inOut(f, p.names.at, p.names.until) : 0;
    const right = c.x + W - 30, small = info.tag ?? (quiet > 0.01 ? 'no answer' : undefined);
    return (
      <g key={id} opacity={dim(id) * (1 - 0.35 * out)}>
        <rect x={c.x} y={c.y} width={W} height={H} rx={26} fill={alpha(COLORS.bg[1], 0.92)} />
        <rect x={c.x} y={c.y} width={W} height={H} rx={26} {...panel(tone, 1 - 0.55 * dead)} strokeDasharray={quiet > 0.5 || out > 0.5 ? '18 13' : undefined} />
        {rg > 0.01 && <rect x={c.x - 13 * rg} y={c.y - 13 * rg} width={W + 26 * rg} height={H + 26 * rg} rx={36} fill="none" stroke={COLORS.ink} strokeWidth={5} opacity={rg} />}
        <DbIcon x={c.x + 52} y={c.y + 40} size={42} color={tone} />
        <g transform={`translate(0 ${(1 - k) * 14})`} opacity={k}><SvgText x={c.x + 88} y={c.y + 41} size={41} weight={780} anchor="start" fill={info.tone === 'dead' ? COLORS.coral : mixHex(COLORS.ink, tone, info.tone === 'out' ? 0.6 : 0.25)} halo={false}>{info.title}</SvgText></g>
        {nk > 0.01 && <SvgText x={right} y={c.y + 41} size={38} weight={650} anchor="end" fill={COLORS.ink2} opacity={nk * (small ? 0 : 1)} halo={false}>{id === 'p' ? 'Maya' : id === 'r1' ? 'Leo' : 'Sam'}</SvgText>}
        {small && <SvgText x={right} y={c.y + 41} size={36} weight={750} anchor="end" fill={info.tone === 'dead' ? COLORS.coral : COLORS.ink2} opacity={info.tag ? k : quiet} halo={false}>{small}</SvgText>}
        {!small && p.rangesAt !== undefined && <SvgText x={right} y={c.y + 41} size={42} mono weight={750} anchor="end" fill={COLORS.ink} opacity={ramp(f, p.rangesAt, 14, EASE.out)} halo={false}>{rowsText(s.nodes[id].rows).replace('-', '–')}</SvgText>}
        <g opacity={1 - 0.45 * quiet}><Cells id={id} cells={cellsAt(sim, id, f)} f={f} tone={tone} dead={dead} ring={(n) => pulse(id, n)} /></g>
      </g>
    );
  };

  // two orders with one number: what each side wrote (beside the top card, below the others)
  const valueTags = NODES.flatMap((id) => cellsAt(sim, id, f).filter((c) => c.value && s.nodes[id].role === 'primary').map((c) => {
    const at = cellXY(id, c.n), k = ramp(f, c.since, 16, EASE.overshoot), col = c.conflict ? COLORS.coral : COLORS.tealHi;
    return <Chip key={id} x={id === 'p' ? RIGHT : at.x + CELL.w / 2 - 60} y={id === 'p' ? at.y + CELL.h / 2 : CARD[id].y + H + 46} text={`order ${c.n} = ${c.value}`} size={40} color={col} opacity={Math.min(1, k * 1.4) * dim(id)} scale={0.8 + 0.2 * k} />;
  }));

  const rate = [...p.rates].filter((x) => f >= x.at).pop();
  const rateK = rate ? ramp(f, rate.at, 18, EASE.out) * (p.ratesUntil !== undefined ? 1 - ramp(f, p.ratesUntil, 12, EASE.swift) : 1) : 0;
  const stepsK = p.stepsUntil !== undefined ? 1 - ramp(f, p.stepsUntil, 12, EASE.swift) : 1;
  const lastStep = p.steps.filter((x) => f >= x.at).length - 1;
  const bk = p.backup ? ramp(f, p.backup.at, 18, EASE.out) : 0;
  const mid = { x: APP.x + APP.w / 2 };

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <g opacity={1 - 0.75 * wipe}>
          {/* lanes: one write arrow, copies, reads */}
          {NODES.map((id) => { const w = on(writeLane(id)), r = readOn(id), k = Math.max(w, r); return k > 0.01 && <Arrow key={id} pts={pathOf('app', id)} color={mixHex(COLORS.ink2, COLORS.teal, r)} w={5} head={18} opacity={k * 0.9 * dim(id)} />; })}
          {COPY_PAIRS.map(([a, b]) => { const k = on(copyLane(a, b)); return k > 0.01 && <Arrow key={a + b} pts={pathOf(a, b)} color={COLORS.teal} w={5} head={18} opacity={0.8 * k * Math.min(dim(a), dim(b))} />; })}

          {/* the app */}
          <rect x={APP.x} y={APP.y} width={APP.w} height={APP.h} rx={26} {...panel(COLORS.ink2)} />
          {pulse('app') > 0.01 && <rect x={APP.x - 13 * pulse('app')} y={APP.y - 13 * pulse('app')} width={APP.w + 26 * pulse('app')} height={APP.h + 26 * pulse('app')} rx={36} fill="none" stroke={COLORS.ink} strokeWidth={5} opacity={pulse('app')} />}
          <SvgText x={APP.x + 30} y={APP.y + 52} size={46} weight={780} anchor="start" halo={false}>App</SvgText>
          {pgK < 0.99 && <g opacity={1 - pgK}>{[-1, 0, 1].map((i) => <UserIcon key={i} x={mid.x + i * 84} y={APP.y + 215 + (i === 0 ? -14 : 8)} size={i === 0 ? 92 : 74} color={i === 0 ? COLORS.ink : COLORS.ink2} />)}<SvgText x={mid.x} y={APP.y + 310} size={36} weight={650} fill={COLORS.ink2} halo={false}>shoppers</SvgText></g>}
          {p.page && pgK > 0.01 && (() => {
            const x = APP.x + 22, y = APP.y + 96, w = APP.w - 44, h = 300, k = pg ? ramp(f, pg.since, 14, EASE.out) : 0, fl = pg ? bump(f, pg.since, 30) : 0;
            return (
              <g opacity={pgK}>
                <rect x={x} y={y} width={w} height={h} rx={18} fill={COLORS.bg[2]} stroke={mixHex(COLORS.ink2, COLORS.ink, fl)} strokeWidth={4 + 2 * fl} />
                <SvgText x={x + w / 2} y={y + 42} size={38} weight={750} halo={false}>{p.page.title}</SvgText>
                <line x1={x + 18} y1={y + 78} x2={x + w - 18} y2={y + 78} stroke={COLORS.ink3} strokeWidth={4} strokeLinecap="round" />
                {pg && !pg.found && <g opacity={k}><rect x={x + 22} y={y + 118} width={w - 44} height={92} rx={14} fill="none" stroke={COLORS.ink3} strokeWidth={4} strokeDasharray="11 9" /><SvgText x={x + w / 2} y={y + 252} size={36} weight={700} fill={COLORS.ink2} halo={false}>empty</SvgText></g>}
                {pg && pg.found && <g opacity={k}><rect x={x + 22} y={y + 118} width={w - 44} height={92} rx={14} fill={alpha(COLORS.teal, 0.2)} stroke={COLORS.teal} strokeWidth={4} /><SvgText x={x + w / 2} y={y + 165} size={42} weight={780} halo={false}>{`order ${pg.n}`}</SvgText><Check x={x + w / 2 - 4} y={y + 252} s={1.1} /></g>}
              </g>
            );
          })()}
          {status && (() => {
            const y = APP.y + 500, k = ramp(f, status.since, 14, EASE.overshoot), dots = '.'.repeat(1 + (Math.floor(f / 12) % 3));
            return (
              <g>
                <SvgText x={mid.x} y={y} size={44} weight={750} halo={false}>{`order ${status.n}`}</SvgText>
                {status.saved
                  ? <g opacity={Math.min(1, k * 1.4)} transform={`translate(${mid.x} ${y + 72}) scale(${0.75 + 0.25 * k})`}><SvgText x={22} y={0} size={48} weight={800} fill={COLORS.tealHi} halo={false}>saved</SvgText><Check x={-80} y={0} s={1} /></g>
                  : <g opacity={ramp(f, status.since + 44, 12, EASE.out)}><SvgText x={mid.x - 92} y={y + 72} size={42} weight={700} anchor="start" fill={COLORS.ink2} halo={false}>{`waiting${dots}`}</SvgText></g>}
              </g>
            );
          })()}

          {NODES.map(cardEl)}
          {valueTags}

          {/* the network cut */}
          {cutK > 0.01 && (
            <g opacity={cutK}>
              <line x1={600} y1={462} x2={lerp(600, 1820, cutK)} y2={462} stroke={COLORS.ink} strokeWidth={7} strokeDasharray="26 22" {...ROUND} />
              <SvgText x={1610} y={426} size={38} weight={700} fill={COLORS.ink2}>network cut</SvgText>
            </g>
          )}
          {p.question && f >= p.question.at && (() => { const k = ramp(f, p.question.at, 16, EASE.overshoot), o = 1 - ramp(f, p.question.until, 10, EASE.swift); return <g opacity={Math.min(1, k * 1.4) * o} transform={`translate(1185 462) scale(${0.7 + 0.3 * k})`}><circle r={50} fill={COLORS.bg[2]} stroke={COLORS.coral} strokeWidth={5} /><SvgText x={0} y={2} size={66} weight={800} halo={false}>?</SvgText></g>; })()}

          {/* traffic: small read dots */}
          {p.traffic.flatMap((t, ti) => {
            const out: React.ReactNode[] = [];
            for (let k = 0, at = t.at; at < t.until && at <= f; k++, at += t.every) {
              const to = t.to[k % t.to.length], dur = to === 'r2' ? 44 : to === 'p' ? 30 : 16, u = (f - at) / dur, off = 1 - ramp(f, t.until, 10, EASE.swift);
              if (u < 0 || u > 1) continue;
              const q = onPath(pathOf('app', to), u);
              out.push(<circle key={`${ti}-${k}`} cx={q.x} cy={q.y} r={12} fill={COLORS.tealHi} opacity={Math.min(1, Math.min(u, 1 - u) * 8) * off} />);
            }
            return out;
          })}

          {/* what the dots are */}
          {p.traffic.length > 0 && <SvgText x={470} y={856} size={36} weight={700} fill={COLORS.tealHi} opacity={Math.max(0, ...p.traffic.filter((x) => x.to.includes('r2')).map((x) => inOut(f, x.at, x.until)).filter((_, i) => f >= p.traffic.filter((x) => x.to.includes('r2'))[i].at))}>reads</SvgText>}

          {/* tokens: a chip rides in the gap between two boxes and never covers a card */}
          {moving.map((x, i) => {
            const short = x.t1 - x.t0, u = (f - x.t0) / short, q = onPath(pathOf(x.a, x.b), EASE.smooth(u));
            const o = Math.min(1, (f - x.t0) / 4, Math.max(0, (x.t1 - f) / 5));
            const lost = !x.ok && x.kind !== 'answer';
            const back = x.kind === 'saved' || x.kind === 'answer' || x.kind === 'ack' || x.kind === 'vote';
            const col = lost || (x.kind === 'answer' && !x.ok) ? COLORS.ink2 : x.kind === 'write' || x.kind === 'read' || x.kind === 'delete' || x.kind === 'ping' ? COLORS.ink : COLORS.tealHi;
            const between = (x.a === 'r1' && x.b === 'r2') || (x.a === 'r2' && x.b === 'r1');
            if ((x.kind === 'ping' && x.a === 'r2') || (between && x.kind === 'ack')) return <circle key={i} cx={q.x} cy={q.y} r={14} fill={between ? COLORS.tealHi : COLORS.ink2} opacity={o} />;
            const text = MOVE_TEXT(x, p.page?.reads.includes(x.ev) ? p.page.title : undefined), toR1 = (x.a === 'app' && x.b === 'r1') || (x.a === 'r1' && x.b === 'app'), size = toR1 || (between && x.kind === 'vote') ? 30 : 36, at = clampToGap(x.a, x.b, q, chipW(text, size), size * 1.62);
            return <Chip key={i} x={at.x} y={at.y} text={text} size={size} color={col} ink={back && x.ok ? COLORS.tealHi : undefined} opacity={o} dashed={lost} />;
          })}
        </g>

        {/* the label above the write arrow: "what if…", or what a reset means */}
        {p.label && f >= p.label.at && <Chip x={642} y={176} text={p.label.text} size={42} color={COLORS.ink2} opacity={inOut(f, p.label.at, p.label.until)} />}
        {reset && reset.kind === 'reset' && !(p.label && f >= p.label.at && f < p.label.until + 12) && <Chip x={642} y={176} text={reset.text ?? 'from the start'} size={38} color={COLORS.ink2} opacity={inOut(f, reset.at, reset.at + RESET_CHIP - 12)} />}

        {/* the free corner: a big number, the three steps, the votes or the backup */}
        {rate && rateK > 0.01 && (
          <g opacity={rateK}>
            <SvgText x={RIGHT} y={214} size={92} mono weight={800} fill={COLORS.tealHi}>{rate.text}</SvgText>
            <SvgText x={RIGHT} y={292} size={44} weight={700}>{rate.unit}</SvgText>
            {rate.note && <SvgText x={RIGHT} y={350} size={36} weight={650} fill={COLORS.ink2}>{rate.note}</SvgText>}
          </g>
        )}
        {stepsK > 0.01 && p.steps.map((st, i) => {
          if (f < st.at) return null;
          const k = ramp(f, st.at, 16, EASE.out), y = 178 + i * 84, act = i === lastStep;
          return <g key={st.no} opacity={k * stepsK * (act ? 1 : 0.62)} transform={`translate(${20 * (1 - k)} 0)`}><circle cx={1536} cy={y} r={31} fill={act ? COLORS.teal : 'none'} stroke={COLORS.teal} strokeWidth={5} /><SvgText x={1536} y={y + 1} size={38} mono weight={800} fill={act ? COLORS.bg[2] : COLORS.ink} halo={false}>{st.no}</SvgText><SvgText x={1590} y={y} size={50} weight={750} anchor="start">{st.text}</SvgText></g>;
        })}
        {s.votes.length > 0 && (() => { const { since } = sinceAt(sim, f, (q) => q.votes.length === s.votes.length), k = ramp(f, since, 14, EASE.overshoot); return <g transform={`translate(${RIGHT} 230) scale(${0.85 + 0.15 * k})`}><SvgText x={-24} y={0} size={72} weight={800} fill={s.votes.length >= 2 ? COLORS.tealHi : COLORS.ink}>{`${s.votes.length} of 3`}</SvgText>{s.votes.length >= 2 && <Check x={122} y={0} s={1.5} w={10} />}<SvgText x={s.votes.length >= 2 ? 16 : -24} y={70} size={42} weight={650} fill={COLORS.ink2}>{s.votes.length >= 2 ? 'more than half' : 'say yes'}</SvgText></g>; })()}
        {p.backup && bk > 0.01 && (() => {
          const w = 340, h = 270, x = RIGHT - w / 2, y = 125, cw = 54, ch = 48, gp = 8, rg = pulse('backup');
          return (
            <g opacity={bk} transform={`translate(${30 * (1 - bk)} 0)`}>
              <rect x={x} y={y} width={w} height={h} rx={16} fill={COLORS.bg[2]} stroke={COLORS.ink} strokeWidth={5} />
              {rg > 0.01 && <rect x={x - 13 * rg} y={y - 13 * rg} width={w + 26 * rg} height={h + 26 * rg} rx={26} fill="none" stroke={COLORS.tealHi} strokeWidth={6} opacity={rg} />}
              <SvgText x={RIGHT} y={y + 38} size={40} weight={780} halo={false}>Backup</SvgText>
              <SvgText x={RIGHT} y={y + 82} size={34} weight={650} fill={COLORS.ink2} halo={false}>last night</SvgText>
              {Array.from({ length: p.backup.rows }, (_, i) => { const cx = x + 21 + (i % 5) * (cw + gp), cy = y + 112 + Math.floor(i / 5) * (ch + gp); return <g key={i}><rect x={cx} y={cy} width={cw} height={ch} rx={9} fill={COLORS.surface2} stroke={COLORS.ink2} strokeWidth={3.5} /><SvgText x={cx + cw / 2} y={cy + ch / 2 + 1} size={32} mono weight={750} halo={false}>{i + 1}</SvgText></g>; })}
              {/* a drawer: its handle */}
              <path d={`M${RIGHT - 46} ${y + h - 24} H${RIGHT + 46}`} stroke={COLORS.ink2} strokeWidth={9} strokeLinecap="round" />
            </g>
          );
        })()}
        {p.facts.map((x, i) => {
          if (f < x.at) return null;
          const k = ramp(f, x.at, 18, EASE.out), cx = p.facts.length === 1 ? 1155 : 710 + i * 850;
          return <g key={i} opacity={k} transform={`translate(0 ${16 * (1 - k)})`}><SvgText x={cx - 6} y={862} size={42} weight={650} anchor="end" fill={COLORS.ink2}>{x.from}</SvgText><Arrow pts={[{ x: cx + 14, y: 862 }, { x: cx + 58, y: 862 }]} color={COLORS.teal} w={6} head={18} /><SvgText x={cx + 84} y={862} size={46} weight={800} anchor="start" fill={COLORS.tealHi}>{x.to}</SvgText></g>;
        })}
        <NameChips chips={p.chips} f={f} />
      </svg>
      {p.pills.length > 0 && <CornerPills pills={p.pills} />}
      <MemoryTags tags={p.tags} f={f} />
    </div>
  );
};
