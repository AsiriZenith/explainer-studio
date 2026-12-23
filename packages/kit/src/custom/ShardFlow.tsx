// ShardFlow (TASK-036, EP05) — the one fixed app picture for S06, S07 and S09–S11: App on the left, Shard 1, 2, 3 (later 4) on the right, in the places of the
// three drawers. Every shard is a card with its customers or folders and a load bar. Who goes where, what moves and what an account says come from
// sharding/simulate.ts; nothing is hand-placed.
// Colours: blue = a shard (a database), teal = folders, replicas and healthy traffic, bright teal = what just moved. Coral only for a dark shard.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { COLORS } from '../theme/tokens';
import { CornerPills } from '../pills/CornerPills';
import { sinceAt, stateAt, type Place, type ShardMove, type ShardState } from '../sharding';
import { Arrow, SvgText } from './zonesShared';
import { Check, Chip, chipW, DbIcon, MemoryTags, NameChips, UserIcon, bump, inOut, lerp, mixHex, panel, textW, type Pt } from './flowShared';
import { APP, Customer, Folder, GAP, LoadBar, Receipt, slotCy, slotRect } from './shardShared';
import { RESET_CHIP, buildShards, cellsAt, jobAt, movedAt, rankOf, shardCountAt, shardWindows, type ShardFlowProps } from './shardModel';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => shardWindows(props as unknown as ShardFlowProps);

const CELL = { x0: 386, step: 124 } as const;                    // first cell centre, from the card's left edge
const LOAD = { x: 868, w: 270 } as const;
const COPY = { w: 828, x: 888, cw: 292 } as const;               // with replicas the shard is narrower and its copy stands beside it
const STRIP = { x: 1230, y: 84 } as const;                       // the free strip above the shards: labels and the counter
const mid = APP.x + APP.w / 2;
const money = (v: number) => `$${v.toLocaleString('en-US')}`;
const looseAt = (n: number): Pt => ({ x: 505 + (((n - 1) % 3) - 1) * 84, y: 485 + (Math.floor((n - 1) / 3) - 1.5) * 112 });

// ── S07: two questions side by side ──────────────────────────────────────────────────────────────────────
const Compare: React.FC<{ c: NonNullable<ShardFlowProps['compare']>; f: number }> = ({ c, f }) => (
  <g>
    {c.items.map((q, i) => {
      if (f < q.at) return null;
      const k = ramp(f, q.at, 18, EASE.out), w = 820, x = 120 + i * 860, y = 150, h = 660;
      const wk = ramp(f, q.whenAt, 16, EASE.overshoot), ws = ramp(f, q.whenAt - 8, 14, EASE.smooth);
      // the pair "1 shard · all day" is centred; the first half slides over when the second one comes
      const count = `${q.shards} ${q.shards === 1 ? 'shard' : 'shards'}`, wa = textW(count, 60), x1 = w / 2 - (wa + 40 + textW(q.when, 60)) / 2;
      return (
        <g key={q.title} opacity={k} transform={`translate(${x} ${y + 20 * (1 - k)})`}>
          <rect width={w} height={h} rx={30} fill={alpha(COLORS.bg[1], 0.9)} /><rect width={w} height={h} rx={30} {...panel(COLORS.ink3, 0.6)} />
          <SvgText x={w / 2} y={72} size={56} weight={780} halo={false}>{`“${q.title}”`}</SvgText>
          <rect x={60} y={200} width={170} height={240} rx={22} {...panel(COLORS.ink2)} /><SvgText x={145} y={320} size={44} weight={780} halo={false}>App</SvgText>
          {[0, 1, 2].map((j) => {
            const on = j < q.shards, a = ramp(f, q.at + 12 + j * 6, 16, EASE.out), yy = 160 + j * 116;
            return (
              <g key={j}>
                {on && <Arrow pts={[{ x: 246, y: 320 }, { x: lerp(260, 474, a), y: lerp(320, yy + 46, a) }]} color={COLORS.teal} w={6} head={20} opacity={a} />}
                <g opacity={on ? 1 : 0.42}><rect x={496} y={yy} width={264} height={92} rx={20} {...panel(on ? COLORS.blueSoft : COLORS.ink3)} /><DbIcon x={542} y={yy + 46} size={42} color={on ? COLORS.blueSoft : COLORS.ink3} /><SvgText x={580} y={yy + 47} size={40} weight={750} anchor="start" fill={on ? COLORS.ink : COLORS.ink2} halo={false}>{`Shard ${j + 1}`}</SvgText></g>
              </g>
            );
          })}
          <SvgText x={lerp(w / 2 - wa / 2, x1, ws)} y={572} size={60} weight={800} anchor="start" fill={COLORS.tealHi} halo={false}>{count}</SvgText>
          <g opacity={Math.min(1, wk * 1.4)} transform={`translate(${x1 + wa + 40} 572) scale(${0.85 + 0.15 * wk})`}><SvgText x={0} y={0} size={60} weight={800} anchor="start" halo={false}>{q.when}</SvgText></g>
        </g>
      );
    })}
  </g>
);

// ── S11: simpler things first ────────────────────────────────────────────────────────────────────────────
const Ladder: React.FC<{ l: NonNullable<ShardFlowProps['ladder']>; f: number }> = ({ l, f }) => {
  const n = l.items.length, w = 344, last = l.items.filter((x) => f >= x.at).length - 1, base = 830;
  return (
    <g>
      {l.items.map((x, i) => {
        const k = ramp(f, x.at, 20, EASE.out), top = 660 - i * 118, X = 960 - (n * w) / 2 + i * w, on = i === last, end = i === n - 1, c = end ? COLORS.blueSoft : COLORS.teal;
        // the steps to come are faint outlines, so the stair is there from the start
        return (
          <g key={x.text}>
            <rect x={X + 5} y={top} width={w - 10} height={base - top} rx={20} fill="none" stroke={alpha(COLORS.ink3, 0.55)} strokeWidth={4} opacity={1 - k} />
            {k > 0.01 && (
              <g opacity={k} transform={`translate(0 ${24 * (1 - k)})`}>
                <rect x={X + 5} y={top} width={w - 10} height={base - top} rx={20} fill={mixHex(COLORS.bg[1], c, on ? 0.26 : 0.12)} stroke={c} strokeWidth={on ? 6 : 4} />
                <SvgText x={X + w / 2} y={top + 52} size={x.text.length > 13 ? 38 : 44} weight={780} halo={false}>{x.text}</SvgText>
                {x.note && <SvgText x={X + w / 2} y={top + 108} size={38} weight={700} fill={COLORS.ink2} halo={false}>{x.note}</SvgText>}
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

export const ShardFlow: React.FC<CustomSceneProps> = ({ props }) => {
  const f = useCurrentFrame();
  const m = React.useMemo(() => buildShards(props as unknown as ShardFlowProps), [props]);
  const { p, sim } = m, s = stateAt(sim, f);
  /** 0..1: is something true now, eased over `d` frames after it changed */
  const on = (test: (q: ShardState) => boolean, d = 16) => { const { now, since } = sinceAt(sim, f, test); const k = since < 0 ? 1 : ramp(f, since, d, EASE.out); return now ? k : 1 - k; };
  const nShow = shardCountAt(sim, f);
  const cy = (sh: number) => slotCy(sh - 1, nShow);
  const foc = [...p.focus].filter((x) => f >= x.at).pop(), focPrev = [...p.focus].filter((x) => f >= x.at).slice(-2, -1)[0];
  const lit = (x: typeof foc, sh: number) => (!x || x.shards === 'all' || x.shards.includes(sh) ? 1 : 0.3);
  const dim = (sh: number) => (foc ? lerp(lit(focPrev, sh), lit(foc, sh), ramp(f, foc.at, 16, EASE.out)) : 1);
  const pulse = (part: string | number, item?: number) => Math.max(0, ...p.pulses.filter((x) => x.part === part && x.item === item).map((x) => (x.until === undefined ? bump(f, x.at, 46) : f < x.at ? 0 : inOut(f, x.at, x.until))));
  const main = (p.ladder ? ramp(f, p.ladder.until + 8, 18, EASE.out) : 1) * (p.compare ? 1 - ramp(f, p.compare.at, 14, EASE.swift) : 1);
  const loose = on((q) => q.loose), one = on((q) => q.oneDb, 22), copies = on((q) => q.copies, 22);
  const lastReset = p.events.filter((e) => e.kind === 'reset' && f >= e.at).pop();
  const wipe = lastReset ? bump(f, lastReset.at - 1, 16) : 0;     // a reset blinks the whole picture, so it reads as "from the start again"
  // the reset chip leaves before the next label comes
  const resetEnd = lastReset ? Math.min(lastReset.at + RESET_CHIP, ...p.labels.filter((l) => l.at > lastReset.at).map((l) => l.at)) : 0;
  const reset = lastReset && f < resetEnd && lastReset.kind === 'reset' && lastReset.text ? lastReset : undefined;
  const nameOf = (n: number) => p.names.find((x) => x.n === n);
  const moving = sim.moves.filter((x) => f >= x.t0 && f < x.end);
  const isDark = (sh: number) => s.dark.includes(sh);
  const cellAt = (sh: number, rank: number): Pt => ({ x: slotRect(0).x + CELL.x0 + rank * CELL.step, y: cy(sh) });
  const lanePts = (sh: number): Pt[] => [{ x: GAP.x0, y: cy(sh) }, { x: GAP.x1 - 8, y: cy(sh) }];
  const gk = p.group ? ramp(f, p.group.at, 16, EASE.out) : 0;

  const account = (n: number, sh: number) => {
    // the last value and the one before it: "$30 → $20"
    const v = s.credit[n], { since } = sinceAt(sim, f, (q) => q.credit[n] === v), was = [...sim.steps].filter((x) => x.at < since).pop()?.state.credit[n];
    const fresh = since > (lastReset?.at ?? 0) && was !== undefined && was !== v, k = fresh ? ramp(f, since, 14, EASE.overshoot) : 0;
    const x = slotRect(0).x + 350, y = cy(sh), nm = nameOf(n)?.name ?? `customer ${n}`;
    return (
      <g key={`acc${n}`} opacity={isDark(sh) && one < 0.5 ? 0.4 : 1}>
        <UserIcon x={x + 14} y={y} size={66} color={COLORS.ink2} />
        <SvgText x={x + 66} y={y + 1} size={50} weight={780} anchor="start" halo={false}>{nm}</SvgText>
        <SvgText x={x + 300} y={y + 1} size={fresh ? 52 : 68} mono weight={780} anchor="middle" fill={fresh ? COLORS.ink3 : COLORS.ink} halo={false}>{money(fresh ? was! : v)}</SvgText>
        {fresh && <g opacity={Math.min(1, k * 1.4)}><Arrow pts={[{ x: x + 368, y }, { x: x + 408, y }]} color={COLORS.ink2} w={6} head={18} /><g transform={`translate(${x + 500} ${y + 1}) scale(${0.8 + 0.2 * k})`}><SvgText x={0} y={0} size={72} mono weight={800} fill={COLORS.tealHi} halo={false}>{money(v)}</SvgText></g></g>}
      </g>
    );
  };

  const card = (sh: number) => {
    const r = slotRect(sh - 1, nShow), slide = sh > p.shards ? Math.max(0, nShow - (sh - 1)) : 1;
    if (slide <= 0.01) return null;
    const dk = on((q) => q.dark.includes(sh), 12), c = mixHex(COLORS.blueSoft, COLORS.coral, dk), gone = p.credit && (sh > 2) ? 1 - one : 1;
    const flick = dk > 0 && dk < 1 ? (Math.floor(f / 3) % 2 ? 0.45 : 1) : 1, w = lerp(r.w, COPY.w, copies), rg = Math.max(pulse(sh), pulse('shards')), merged = p.credit ? 1 - one : 1;
    const orders = s.orders[sh - 1] ?? 0, { since } = sinceAt(sim, f, (q) => q.orders[sh - 1] === orders), prev = [...sim.steps].filter((x) => x.at < since).pop()?.state.orders[sh - 1] ?? 0;
    const shown = p.load ? lerp(prev, orders, ramp(f, since, 10, EASE.out)) / p.load.full : 0;
    return (
      <g key={sh} opacity={slide * dim(sh) * gone * flick} transform={`translate(${60 * (1 - slide)} 0)`}>
        <g opacity={merged}>
          <rect x={r.x} y={r.y} width={w} height={r.h} rx={26} fill={alpha(COLORS.bg[1], 0.92)} />
          <rect x={r.x} y={r.y} width={w} height={r.h} rx={26} {...panel(c, 1 - 0.55 * dk)} strokeDasharray={dk > 0.5 ? '18 13' : undefined} />
          <DbIcon x={r.x + 58} y={r.y + r.h / 2} size={50} color={c} />
          <SvgText x={r.x + 100} y={r.y + r.h / 2 - 20} size={44} weight={780} anchor="start" fill={mixHex(mixHex(COLORS.ink, COLORS.blueSoft, 0.2), COLORS.coral, dk)} halo={false}>{`Shard ${sh}`}</SvgText>
          <SvgText x={r.x + 100} y={r.y + r.h / 2 + 27} size={34} weight={700} anchor="start" fill={dk > 0.5 ? COLORS.coral : COLORS.ink2} halo={false}>{dk > 0.5 ? 'down' : `drawer ${sh}`}</SvgText>
        </g>
        {rg > 0.01 && <rect x={r.x - 12 * rg} y={r.y - 9 * rg} width={w + 24 * rg} height={r.h + 18 * rg} rx={34} fill="none" stroke={COLORS.ink} strokeWidth={5} opacity={rg} />}
        {p.load && f >= p.load.at && <g opacity={ramp(f, p.load.at, 16, EASE.out)}><LoadBar x={r.x + LOAD.x} y={r.y + r.h / 2 + 6} w={LOAD.w} v={shown} label={p.load.label} value={`${orders}`} /></g>}
        {copies > 0.01 && (
          <g opacity={copies} transform={`translate(${-30 * (1 - copies)} 0)`}>
            <Arrow pts={[{ x: r.x + COPY.w + 4, y: r.y + r.h / 2 }, { x: r.x + COPY.x - 10, y: r.y + r.h / 2 }]} color={COLORS.teal} w={5} head={14} />
            <rect x={r.x + COPY.x} y={r.y} width={COPY.cw} height={r.h} rx={26} {...panel(COLORS.teal)} />
            <DbIcon x={r.x + COPY.x + 56} y={r.y + r.h / 2} size={50} color={COLORS.teal} />
            <SvgText x={r.x + COPY.x + 98} y={r.y + r.h / 2 - 20} size={42} weight={780} anchor="start" halo={false}>Replica</SvgText>
            <SvgText x={r.x + COPY.x + 98} y={r.y + r.h / 2 + 27} size={34} weight={700} anchor="start" fill={COLORS.ink2} halo={false}>{`of shard ${sh}`}</SvgText>
            {pulse('copies') > 0.01 && <rect x={r.x + COPY.x - 12 * pulse('copies')} y={r.y - 9 * pulse('copies')} width={COPY.cw + 24 * pulse('copies')} height={r.h + 18 * pulse('copies')} rx={34} fill="none" stroke={COLORS.ink} strokeWidth={5} opacity={pulse('copies')} />}
          </g>
        )}
      </g>
    );
  };

  /** where a token is drawn */
  const posOf = (x: Place, mv: ShardMove, dest: boolean): Pt => {
    if (x === 'app') return { x: GAP.x0, y: mv.kind === 'visit' ? 485 : cy(typeof mv.a === 'number' ? mv.a : typeof mv.b === 'number' ? mv.b : 1) };
    if (typeof x === 'string') return looseAt(Number(x.slice(6)));
    if (mv.kind === 'item') return cellAt(x, rankOf(sim, dest ? mv.t1 : mv.t0, x, mv.n));
    return { x: GAP.x1, y: cy(x) };
  };
  const token = (mv: ShardMove, i: number) => {
    const a = posOf(mv.a, mv, false), b = posOf(mv.b, mv, true), hang = !mv.ok && f >= mv.t1, u = Math.min(1, (f - mv.t0) / (mv.t1 - mv.t0)), e = EASE.smooth(u);
    const q = { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e) }, o = Math.min(1, (f - mv.t0) / 4) * (hang ? 1 : Math.min(1, (mv.t1 - f) / 4 + 0.25));
    if (mv.kind === 'item') return s.kind === 'folder' ? <Folder key={i} x={q.x} y={q.y} n={mv.n} hot={mv.a === 'app' || typeof mv.a === 'string' ? 0 : 1} scale={typeof mv.a === 'string' ? lerp(0.7, 1, e) : 1} /> : <Customer key={i} x={q.x} y={q.y} n={mv.n} hot={mv.a === 'app' ? 0 : 1} name={nameOf(mv.n)?.name} nameK={nameOf(mv.n) && f >= nameOf(mv.n)!.at ? 1 : 0} />;
    if (mv.kind === 'write') return <Receipt key={i} x={Math.max(GAP.x0 + 34, Math.min(GAP.x1 - 34, q.x))} y={q.y} w={62} h={84} text={`${mv.n}`} size={32} color={COLORS.ink} opacity={o} />;
    if (mv.kind === 'visit') return <Customer key={i} x={q.x} y={q.y} n={mv.n} hot={1} scale={lerp(0.85, 0.3, Math.max(0, e * 1.6 - 0.6))} opacity={o} />;
    const text = mv.kind === 'ask' ? (p.page ? `${p.page.title}?` : '?') : mv.kind === 'answer' ? (sim.asks[mv.ev]?.sums.length ? `${p.page?.unit ?? ''}${mv.n}` : 'orders') : `${mv.kind === 'take' ? '−' : '+'}$${mv.n}${hang ? ' ?' : ''}`;
    const size = mv.kind === 'ask' && text.length > 10 ? 28 : hang ? 46 : 36, half = chipW(text, size) / 2;
    const x = hang ? 505 : Math.max(GAP.x0 + half, Math.min(GAP.x1 - half, q.x)), y = hang ? q.y + Math.sin((f - mv.t1) / 14) * 7 : q.y;
    return <Chip key={i} x={half * 2 > GAP.x1 - GAP.x0 ? 505 : x} y={y} text={text} size={size} color={mv.kind === 'answer' ? COLORS.tealHi : COLORS.ink} opacity={o} dashed={hang} />;
  };

  // ── the App box ──
  const ask = p.page ? sim.asks[p.page.ask] : undefined, pgK = p.page ? inOut(f, p.page.at, p.page.until) : 0;
  const jb = p.job ? jobAt(m, f) : undefined, jbK = p.job ? inOut(f, p.job.at, p.job.until) : 0, liK = p.list ? ramp(f, p.list.at, 18, EASE.out) : 0;
  const people = Math.max(0, 1 - pgK - jbK - liK);
  const appBox = (
    <g>
      <rect x={APP.x} y={APP.y} width={APP.w} height={APP.h} rx={26} {...panel(COLORS.ink2)} />
      {pulse('app') > 0.01 && <rect x={APP.x - 13 * pulse('app')} y={APP.y - 13 * pulse('app')} width={APP.w + 26 * pulse('app')} height={APP.h + 26 * pulse('app')} rx={36} fill="none" stroke={COLORS.ink} strokeWidth={5} opacity={pulse('app')} />}
      <SvgText x={APP.x + 30} y={APP.y + 52} size={46} weight={780} anchor="start" halo={false}>App</SvgText>
      {people > 0.01 && <g opacity={people}>{[-1, 0, 1].map((i) => <UserIcon key={i} x={mid + i * 84} y={440 + (i === 0 ? -14 : 8)} size={i === 0 ? 92 : 74} color={i === 0 ? COLORS.ink : COLORS.ink2} />)}<SvgText x={mid} y={535} size={36} weight={650} fill={COLORS.ink2} halo={false}>shoppers</SvgText></g>}
      {p.page && ask && pgK > 0.01 && (() => {
        const x = APP.x + 20, y = APP.y + 100, w = APP.w - 40, many = ask.sums.length > 0, askedAt = p.events.find((e) => e.id === p.page!.ask)?.at ?? 0, h = many ? 480 : 250, done = f >= ask.doneAt, dk = ramp(f, ask.doneAt, 16, EASE.overshoot);
        return (
          <g opacity={pgK}>
            <rect x={x} y={y} width={w} height={h} rx={18} fill={COLORS.bg[2]} stroke={mixHex(COLORS.ink2, COLORS.tealHi, bump(f, ask.doneAt, 40))} strokeWidth={4} />
            <SvgText x={x + w / 2} y={y + 44} size={37} weight={750} halo={false}>{p.page.title}</SvgText>
            <line x1={x + 18} y1={y + 80} x2={x + w - 18} y2={y + 80} stroke={COLORS.ink3} strokeWidth={4} strokeLinecap="round" />
            {!many && (done ? <g opacity={dk}>{[0, 1].map((i) => <path key={i} d={`M${x + 28} ${y + 116 + i * 30} H${x + w - 28 - i * 50}`} stroke={COLORS.tealHi} strokeWidth={8} strokeLinecap="round" />)}<Check x={x + w / 2 - 4} y={y + 200} s={1.2} /></g> : <SvgText x={x + w / 2} y={y + 160} size={40} weight={700} fill={COLORS.ink2} halo={false}>{'.'.repeat(1 + (Math.floor(f / 12) % 3))}</SvgText>)}
            {many && ask.sums.map((v, i) => { const got = f >= ask.answers[i], k = ramp(f, ask.answers[i], 14, EASE.overshoot), yy = y + 130 + i * 74; return <g key={i}><SvgText x={x + 24} y={yy} size={34} weight={700} anchor="start" fill={COLORS.ink2} halo={false}>{`${i + 1}`}</SvgText>{got ? <SvgText x={x + w - 24} y={yy} size={44} mono weight={780} anchor="end" opacity={Math.min(1, k * 1.4)} halo={false}>{`${p.page!.unit}${v}`}</SvgText> : f >= askedAt && <SvgText x={x + w - 24} y={yy} size={34} weight={650} anchor="end" fill={COLORS.ink3} halo={false}>waiting</SvgText>}</g>; })}
            {many && <g><line x1={x + 18} y1={y + 330} x2={x + w - 18} y2={y + 330} stroke={COLORS.ink2} strokeWidth={5} strokeLinecap="round" /><SvgText x={x + w / 2} y={y + 372} size={36} weight={700} fill={COLORS.ink2} halo={false}>total</SvgText>{done && <g opacity={Math.min(1, dk * 1.4)} transform={`translate(${x + w / 2} ${y + 428}) scale(${0.8 + 0.2 * dk})`}><SvgText x={0} y={0} size={54} mono weight={800} fill={COLORS.tealHi} halo={false}>{`${p.page.unit}${ask.total.toLocaleString('en-US')}`}</SvgText></g>}</g>}
          </g>
        );
      })()}
      {p.job && jb && jbK > 0.01 && (
        <g opacity={jbK}>
          <SvgText x={mid} y={APP.y + 150} size={40} weight={750} fill={COLORS.ink2} halo={false}>{p.job.title}</SvgText>
          {([['−$10', jb.take], ['+$10', jb.give]] as const).map(([t, st], i) => { const y = APP.y + 260 + i * 130; return <g key={t}><rect x={APP.x + 24} y={y - 50} width={APP.w - 48} height={100} rx={18} fill={COLORS.bg[2]} stroke={st === 'done' ? COLORS.teal : COLORS.ink3} strokeWidth={4} strokeDasharray={st === 'done' ? undefined : '11 9'} /><SvgText x={APP.x + 48} y={y + 1} size={48} mono weight={780} anchor="start" fill={st === 'no' ? COLORS.ink2 : COLORS.ink} halo={false}>{t}</SvgText>{st === 'done' && <Check x={APP.x + APP.w - 74} y={y} s={1.05} />}{st === 'hangs' && <SvgText x={APP.x + APP.w - 66} y={y + 1} size={56} weight={800} halo={false}>?</SvgText>}</g>; })}
        </g>
      )}
      {p.list && liK > 0.01 && (
        <g opacity={liK}>
          <SvgText x={mid} y={APP.y + 118} size={40} weight={780} halo={false}>folder list</SvgText>
          {Array.from({ length: s.shards }, (_, i) => {
            const ns = Object.keys(s.map).map(Number).filter((n) => s.map[n] === i + 1), y = APP.y + 176 + i * 126, { since } = sinceAt(sim, f, (q) => Object.keys(q.map).filter((n) => q.map[Number(n)] === i + 1).length === ns.length), fl = bump(f, since, 40);
            return <g key={i}><rect x={APP.x + 18} y={y} width={APP.w - 36} height={112} rx={16} fill={COLORS.bg[2]} stroke={mixHex(COLORS.ink3, COLORS.tealHi, fl)} strokeWidth={4} /><SvgText x={mid} y={y + 32} size={33} weight={700} fill={COLORS.ink2} halo={false}>{`drawer ${i + 1}`}</SvgText><SvgText x={mid} y={y + 78} size={36} mono weight={780} fill={mixHex(COLORS.ink, COLORS.tealHi, i === p.shards ? 1 : fl)} halo={false}>{ns.join(' ')}</SvgText></g>;
          })}
        </g>
      )}
    </g>
  );

  const cnt = p.counters.filter((c) => f >= c.at && (c.until === undefined || f < c.until + 12)).pop(), mvd = movedAt(sim, f);
  const g = p.group, shardsList = Array.from({ length: s.shards }, (_, i) => i + 1);
  const cells = p.credit ? [] : cellsAt(sim, f);

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        {p.ladder && f < p.ladder.until + 14 && <g opacity={1 - ramp(f, p.ladder.until, 12, EASE.swift)}><Ladder l={p.ladder} f={f} /></g>}
        {main > 0.01 && (
          <g opacity={main * (1 - 0.75 * wipe)}>
            {/* one lane per shard; no lanes while the folders lie in the gap */}
            {shardsList.map((sh) => { const k = sh > p.shards ? Math.max(0, nShow - (sh - 1)) : 1, off = isDark(sh) ? 0.35 : 1, gone = p.credit && sh > 2 ? 1 - one : 1; const back = moving.some((x) => x.kind === 'answer' && x.a === sh); return <Arrow key={sh} pts={back ? [{ x: GAP.x1 - 4, y: cy(sh) }, { x: GAP.x0 + 6, y: cy(sh) }] : lanePts(sh)} color={isDark(sh) ? COLORS.ink3 : COLORS.ink2} w={5} head={18} opacity={0.85 * k * off * gone * (1 - loose) * dim(sh)} />; })}
            {appBox}
            {shardsList.map(card)}

            {/* one database around both accounts (S10): the two cards become one */}
            {p.credit && one > 0.01 && (() => {
              const a = slotRect(0), b = slotRect(1), h = b.y + b.h - a.y, bk = p.both ? ramp(f, p.both.at, 24, EASE.smooth) : 0;
              return (
                <g opacity={one}>
                  <rect x={a.x} y={a.y} width={a.w} height={h} rx={26} fill={alpha(COLORS.bg[1], 0.92)} /><rect x={a.x} y={a.y} width={a.w} height={h} rx={26} {...panel(COLORS.blueSoft)} />
                  <DbIcon x={a.x + 160} y={a.y + h / 2 - 62} size={84} color={COLORS.blueSoft} /><SvgText x={a.x + 160} y={a.y + h / 2 + 26} size={44} weight={780} halo={false}>One</SvgText><SvgText x={a.x + 160} y={a.y + h / 2 + 76} size={44} weight={780} halo={false}>database</SvgText>
                  {p.both && bk > 0.01 && <g><rect x={a.x + 306} y={a.y + 26} width={844} height={h - 52} rx={34} fill="none" stroke={COLORS.tealHi} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - bk} strokeLinecap="round" /><SvgText x={a.x + 728} y={a.y + h / 2} size={48} weight={800} fill={COLORS.tealHi} opacity={ramp(f, p.both.at + 10, 16, EASE.out)}>{p.both.text}</SvgText></g>}
                </g>
              );
            })()}

            {/* what the shards hold */}
            {cells.map((c) => { const q = cellAt(c.shard, c.rank), nm = nameOf(c.n), nk = nm ? ramp(f, nm.at, 16, EASE.out) : 0, o = dim(c.shard) * (isDark(c.shard) ? 0.35 : 1), hot = c.hot ? 1 : Math.max(pulse(c.shard, c.n), 0); return s.kind === 'folder' ? <Folder key={c.n} x={q.x} y={q.y} n={c.n} hot={hot} ring={pulse(c.shard, c.n)} opacity={o} /> : <Customer key={c.n} x={q.x} y={q.y} n={c.n} name={nm?.name} nameK={nk} hot={hot} ring={pulse(c.shard, c.n)} opacity={o} />; })}
            {p.credit && gk < 0.99 && <g opacity={1 - gk}>{Object.keys(p.credit).map(Number).map((n) => account(n, ((n - 1) % p.shards) + 1))}</g>}
            {g && gk > 0.01 && (() => {
              const y = cy(g.shard), x = slotRect(0).x + 350, rk = ramp(f, g.ringAt, 26, EASE.smooth);
              return (
                <g opacity={gk}>
                  <UserIcon x={x + 14} y={y} size={66} color={COLORS.ink2} /><SvgText x={x + 66} y={y + 1} size={50} weight={780} anchor="start" halo={false}>{g.name}</SvgText>
                  {g.things.map((t, i) => { const k = ramp(f, g.at + 8 + i * 8, 16, EASE.overshoot); return <g key={t} opacity={Math.min(1, k * 1.4)} transform={`translate(${x + 310 + i * 186} ${y}) scale(${0.85 + 0.15 * k})`}><rect x={-88} y={-46} width={176} height={92} rx={16} fill={mixHex(COLORS.surface2, COLORS.blueSoft, 0.16)} stroke={COLORS.blueSoft} strokeWidth={4} /><SvgText x={0} y={1} size={34} weight={750} halo={false}>{t}</SvgText></g>; })}
                  {rk > 0.01 && <rect x={x - 38} y={y - 78} width={836} height={156} rx={34} fill="none" stroke={COLORS.tealHi} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - rk} strokeLinecap="round" opacity={Math.min(1, rk * 8)} />}
                </g>
              );
            })()}

            {/* twelve loose folders between the app and the shards */}
            {s.loose && Array.from({ length: 12 }, (_, i) => i + 1).filter((n) => !s.map[n] && !moving.some((x) => x.kind === 'item' && x.n === n)).map((n) => { const { since } = sinceAt(sim, f, (q) => q.loose), k = ramp(f, since + n * 3, 14, EASE.overshoot), v = sim.moves.filter((x) => x.kind === 'visit' && x.b === `folder${n}` && f >= x.t1).pop(), rg = v ? bump(f, v.t1, 50) : 0, q = looseAt(n); return f >= since + n * 3 && <Folder key={n} x={q.x} y={q.y} w={74} h={66} n={n} hot={rg} ring={rg} opacity={Math.min(1, k * 1.4)} scale={0.7 + 0.3 * k} />; })}

            {/* small dots: everyday traffic to every shard that works */}
            {p.traffic.flatMap((t, ti) => {
              const out: React.ReactNode[] = [];
              for (let k = 0, at = t.at; at < t.until && at <= f; k++, at += t.every) { const sh = (k % s.shards) + 1, u = (f - at) / 20; if (u < 0 || u > 1 || isDark(sh)) continue; out.push(<circle key={`${ti}-${k}`} cx={lerp(GAP.x0, GAP.x1 - 8, u)} cy={cy(sh)} r={12} fill={COLORS.tealHi} opacity={Math.min(1, Math.min(u, 1 - u) * 8)} />); }
              return out;
            })}
            {moving.map(token)}
          </g>
        )}
        {p.compare && f >= p.compare.at && <Compare c={p.compare} f={f} />}

        {/* the strip above the shards */}
        {p.labels.map((l) => f >= l.at && f < l.until + 12 && <Chip key={l.text + l.at} x={cnt ? 1050 : STRIP.x} y={STRIP.y} text={l.text} size={40} color={COLORS.ink2} opacity={inOut(f, l.at, l.until)} />)}
        {reset && reset.kind === 'reset' && <Chip x={STRIP.x} y={STRIP.y} text={reset.text!} size={40} color={COLORS.ink2} opacity={inOut(f, reset.at, resetEnd - 12)} />}
        {cnt && <g opacity={inOut(f, cnt.at, cnt.until)}><SvgText x={1820} y={STRIP.y} size={56} weight={800} anchor="end" fill={COLORS.tealHi}>{`${mvd.n} of ${mvd.of} moved`}</SvgText></g>}
        <NameChips chips={p.chips} f={f} />
      </svg>
      {p.pills.length > 0 && <CornerPills pills={p.pills} />}
      <MemoryTags tags={p.tags} f={f} />
    </div>
  );
};
