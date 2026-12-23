// NotebookStory (TASK-035, EP04) — the class picture: one notebook, then three that hold the same lines. Flat line shapes, no people (readers are plain icons).
//   hook   (S01): the shop's only database goes dark at 2:00, the shop is back at 2:01 with orders 1–9 and a gap at 10; last line: a notebook glows in.
//   one    (S03): one notebook, everybody waits for it, then it is gone · stack (S03): servers → cache → ONE database with a ring around it.
//   copy   (S04): a line appears in Maya's notebook and travels to Leo and Sam; the names change on the same drawings; orders 1, 2, 3 do the same.
//   cards + coasts (S12): three small cards, then two sites whose link is cut.
// Same places and colours as ReplicaFlow: primary (blue) on top, replicas (teal) below. Timing and order: notebookModel.ts.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { COLORS } from '../theme/tokens';
import { CornerPills } from '../pills/CornerPills';
import { Arrow, SvgText } from './zonesShared';
import { Check, Chip, DbIcon, MemoryTags, NameChips, ROUND, UserIcon, bump, lerp, mixHex, panel } from './flowShared';
import { lineAt, notebookWindows, type NotebookCards, type NotebookCoasts, type NotebookCopy, type NotebookHook, type NotebookOne, type NotebookStack, type NotebookStoryProps } from './notebookModel';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => notebookWindows(props as unknown as NotebookStoryProps);

const PRIMARY = COLORS.blueSoft, COPY = COLORS.teal, PAPER = COLORS.ink;

/** a spiral notebook: cover line, rings on the left, ruled lines; origin = top left */
const Notebook: React.FC<{ w: number; h: number; c: string; rows: number; top?: number; children?: React.ReactNode }> = ({ w, h, c, rows, top = 96, children }) => {
  const step = (h - top - 14) / rows, rings = Math.round(h / 58);
  return (
    <g>
      <rect width={w} height={h} rx={22} fill={alpha(COLORS.bg[1], 0.95)} />
      <rect width={w} height={h} rx={22} {...panel(c)} />
      {Array.from({ length: rings }, (_, i) => { const y = (h / rings) * (i + 0.5); return <path key={i} d={`M16 ${y} H-10 a9 9 0 0 1 0 -15 H4`} fill="none" stroke={c} strokeWidth={5} {...ROUND} />; })}
      <line x1={46} y1={20} x2={46} y2={h - 20} stroke={alpha(c, 0.45)} strokeWidth={3} />
      {Array.from({ length: rows }, (_, i) => <line key={i} x1={66} y1={top + step * (i + 1) - 8} x2={w - 28} y2={top + step * (i + 1) - 8} stroke={alpha(c, 0.4)} strokeWidth={3} strokeLinecap="round" />)}
      {children}
    </g>
  );
};
/** a handwritten line (a scribble), written from left to right; `seed` varies its shape */
const Scribble: React.FC<{ x: number; y: number; w: number; k: number; seed: number; color?: string }> = ({ x, y, w, k, seed, color = PAPER }) => {
  if (k <= 0.01) return null;
  const n = Math.floor(w / 22), pts = Array.from({ length: n + 1 }, (_, i) => `${i === 0 ? 'M' : 'L'}${(x + (w * i) / n).toFixed(1)} ${(y + Math.sin(i * 2.1 + seed * 1.7) * 7 + Math.sin(i * 0.9 + seed) * 5).toFixed(1)}`);
  return <path d={pts.join(' ')} fill="none" stroke={color} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} {...ROUND} />;
};
const Pen: React.FC<{ x: number; y: number; c: string; s?: number; opacity?: number; cross?: number }> = ({ x, y, c, s = 1, opacity = 1, cross = 0 }) => (
  <g opacity={opacity} transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-26 26 L-18 2 L14 -30 L30 -14 L-2 18 Z M4 -20 L20 -4" fill={alpha(c, 0.2)} stroke={c} strokeWidth={5} {...ROUND} />
    {cross > 0.01 && <path d="M-32 -30 L32 30" stroke={COLORS.ink2} strokeWidth={8} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cross} strokeLinecap="round" />}
  </g>
);
const Glow: React.FC<{ x: number; y: number; r: number; k: number; color: string }> = ({ x, y, r, k, color }) => (k <= 0.01 ? null : <g opacity={k}>{[1, 0.78, 0.56].map((q) => <circle key={q} cx={x} cy={y} r={r * q} fill={alpha(color, 0.07)} />)}</g>);

// ── S01 hook ─────────────────────────────────────────────────────────────────────────────────────────────
const HK = { x: 130, y: 210, w: 960, h: 560, cw: 160, ch: 150, gap: 18 } as const;
const Hook: React.FC<{ h: NotebookHook; f: number }> = ({ h, f }) => {
  const out = ramp(f, h.notebookAt, 22, EASE.smooth), k = ramp(f, h.dbAt, 14, EASE.out);
  const dead = ramp(f, h.crashAt, 12, EASE.swift) * (1 - ramp(f, h.backAt, 18, EASE.out)), back = ramp(f, h.backAt, 18, EASE.out), gone = ramp(f, h.goneAt, 26, EASE.swift);
  const flick = f >= h.crashAt && f < h.crashAt + 16 ? (Math.floor((f - h.crashAt) / 3) % 2 ? 0.35 : 1) : 1;
  const tick = ramp(f, h.clock.at, 20, EASE.smooth), c = mixHex(PRIMARY, COLORS.coral, dead);
  const msg = ramp(f, h.messageAt, 18, EASE.overshoot), q = bump(f, h.questionAt, 44), miss = Math.max(bump(f, h.missingAt, 44), q);
  const status = f < h.crashAt ? { t: 'open', c: COLORS.tealHi, at: h.dbAt } : f < h.backAt ? { t: 'dead', c: COLORS.coral, at: h.crashAt } : { t: 'open again', c: COLORS.tealHi, at: h.backAt };
  const sk = ramp(f, status.at, 14, EASE.out);
  return (
    <g>
      {out < 0.99 && (
        <g opacity={k * (1 - out)}>
          <g opacity={flick}>
            <rect x={HK.x} y={HK.y} width={HK.w} height={HK.h} rx={30} fill={alpha(COLORS.bg[1], 0.9)} />
            <rect x={HK.x} y={HK.y} width={HK.w} height={HK.h} rx={30} {...panel(c, 1 - 0.6 * dead)} strokeWidth={6} />
            <DbIcon x={HK.x + 76} y={HK.y + 70} size={66} color={c} />
            <SvgText x={HK.x + 130} y={HK.y + 72} size={54} weight={780} anchor="start" fill={mixHex(COLORS.ink, COLORS.ink2, dead)} halo={false}>Shop orders</SvgText>
            <SvgText x={HK.x + HK.w - 44} y={HK.y + 72} size={52} weight={800} anchor="end" fill={status.c} opacity={sk} halo={false}>{status.t}</SvgText>
            {Array.from({ length: h.orders }, (_, i) => {
              const n = i + 1, x = HK.x + 44 + (i % 5) * (HK.cw + HK.gap), y = HK.y + 150 + Math.floor(i / 5) * (HK.ch + HK.gap + 12), cx = x + HK.cw / 2, cy = y + HK.ch / 2;
              const first = ramp(f, h.dbAt + 4 + i * 2, 12, EASE.out) * (1 - gone), again = n <= h.back ? ramp(f, h.backAt + 8 + i * 4, 14, EASE.overshoot) : 0;
              const v = Math.max(first, again), lost = n > h.back ? ramp(f, h.backAt + 30, 14, EASE.out) : 0, on = first > 0.01 && f < h.backAt ? 1 - 0.7 * dead : 1;
              return (
                <g key={n}>
                  <rect x={x} y={y} width={HK.cw} height={HK.ch} rx={18} fill={alpha(COLORS.ink3, 0.08)} />
                  {v > 0.01 && <g opacity={Math.min(1, v * 1.3) * on} transform={`translate(${cx} ${cy}) scale(${0.8 + 0.2 * v})`}><rect x={-HK.cw / 2} y={-HK.ch / 2} width={HK.cw} height={HK.ch} rx={18} fill={mixHex(COLORS.surface2, PRIMARY, 0.14)} stroke={mixHex(PRIMARY, COLORS.ink3, dead)} strokeWidth={5} /><SvgText x={0} y={2} size={68} mono weight={780} halo={false}>{n}</SvgText></g>}
                  {lost > 0.01 && <g opacity={lost}><rect x={x} y={y} width={HK.cw} height={HK.ch} rx={18} fill="none" stroke={mixHex(COLORS.ink2, COLORS.ink, miss)} strokeWidth={5 + 2 * miss} strokeDasharray="16 13" /><SvgText x={cx} y={cy + 2} size={76} weight={800} fill={COLORS.ink} opacity={ramp(f, h.missingAt, 14, EASE.out)}>?</SvgText></g>}
                </g>
              );
            })}
          </g>
          {/* the clock */}
          <g transform="translate(1460 330)">
            <SvgText x={0} y={0} size={150} mono weight={800} opacity={1 - tick}>{h.clock.from}</SvgText>
            <SvgText x={0} y={0} size={150} mono weight={800} opacity={tick}>{h.clock.to}</SvgText>
            <SvgText x={0} y={108} size={46} weight={650} fill={COLORS.ink2}>in the morning</SvgText>
          </g>
          {/* the message the customer got */}
          {msg > 0.01 && (
            <g opacity={Math.min(1, msg * 1.4)} transform={`translate(1460 ${650 + 24 * (1 - Math.min(1, msg))})`}>
              <path d="M-300 -100 H300 a26 26 0 0 1 26 26 V54 a26 26 0 0 1 -26 26 H-190 L-240 122 L-246 80 H-300 a26 26 0 0 1 -26 -26 V-74 a26 26 0 0 1 26 -26 Z" fill={alpha(COLORS.ink2, 0.14)} stroke={mixHex(COLORS.ink2, COLORS.ink, q)} strokeWidth={5 + 2 * q} {...ROUND} />
              <SvgText x={0} y={-42} size={50} weight={780} halo={false}>Order 10</SvgText>
              <SvgText x={-30} y={28} size={50} weight={780} fill={COLORS.tealHi} halo={false}>confirmed</SvgText><Check x={136} y={28} s={1.15} w={8} />
            </g>
          )}
        </g>
      )}
      {out > 0.01 && (
        <g opacity={out}>
          <Glow x={960} y={500} r={470} k={out} color={COPY} />
          <g transform={`translate(${960 - 230} ${220 + 30 * (1 - out)})`}><Notebook w={460} h={560} c={COPY} rows={6}>{[0, 1, 2, 3, 4].map((i) => <Scribble key={i} x={74} y={96 + 75 * i + 34} w={[300, 340, 260, 330, 210][i]} k={ramp(f, h.notebookAt + 14 + i * 5, 16, EASE.out)} seed={i + 1} />)}</Notebook></g>
        </g>
      )}
    </g>
  );
};

// ── S03 one notebook ─────────────────────────────────────────────────────────────────────────────────────
const ON = { x: 700, y: 190, w: 520, h: 600 } as const;
const READERS = [[430, 300], [430, 490], [430, 680], [1490, 300], [1490, 490], [1490, 680], [240, 395], [1680, 395], [240, 585], [1680, 585]] as const;
const One: React.FC<{ o: NotebookOne; f: number }> = ({ o, f }) => {
  const k = ramp(f, o.at, 20, EASE.out), out = 1 - ramp(f, o.until, 12, EASE.swift), lost = ramp(f, o.lostAt, 36, EASE.swift), left = ramp(f, o.lostAt + 26, 16, EASE.out);
  if (k * out <= 0.01) return null;
  return (
    <g opacity={k * out}>
      {READERS.map(([x, y], i) => {
        const r = ramp(f, o.readersAt + i * 5, 14, EASE.overshoot), side = x < 960 ? 1 : -1, near = i < 6;
        if (f < o.readersAt + i * 5) return null;
        return (
          <g key={i} opacity={Math.min(1, r * 1.4) * (1 - 0.45 * left)}>
            {near && <line x1={x + side * 62} y1={y} x2={lerp(x + side * 62, side > 0 ? ON.x - 34 : ON.x + ON.w + 20, Math.min(1, r))} y2={y} stroke={COLORS.ink3} strokeWidth={5} strokeDasharray="5 16" strokeLinecap="round" opacity={1 - left} />}
            <UserIcon x={x} y={y} size={100 * (0.7 + 0.3 * r)} color={near ? COLORS.ink : COLORS.ink2} />
          </g>
        );
      })}
      {f >= o.readersAt + 30 && [430, 1490].map((x) => <SvgText key={x} x={x === 430 ? 335 : 1585} y={800} size={44} weight={700} fill={COLORS.ink2} opacity={ramp(f, o.readersAt + 30, 16, EASE.out) * (1 - left)}>everyone waits</SvgText>)}
      {/* it leaves on the bus: a dashed outline stays behind */}
      {left > 0.01 && <g opacity={left}><rect x={ON.x} y={ON.y} width={ON.w} height={ON.h} rx={22} fill="none" stroke={COLORS.ink3} strokeWidth={5} strokeDasharray="18 14" /><SvgText x={960} y={490} size={68} weight={800} fill={COLORS.ink}>all gone</SvgText></g>}
      {lost < 0.99 && (
        <g opacity={1 - lost} transform={`translate(${ON.x + 420 * lost} ${ON.y + 24 * (1 - k)})`}>
          <Notebook w={ON.w} h={ON.h} c={COPY} rows={6} top={110}>
            <SvgText x={76} y={58} size={56} weight={780} anchor="start" opacity={ramp(f, o.name.at, 16, EASE.out)} halo={false}>{o.name.text}</SvgText>
            {[0, 1, 2, 3, 4].map((i) => <Scribble key={i} x={76} y={110 + 79.3 * i + 40} w={[380, 320, 390, 290, 350][i]} k={ramp(f, o.at + 16 + i * 14, 18, EASE.out)} seed={i + 1} />)}
          </Notebook>
        </g>
      )}
    </g>
  );
};

const Stack: React.FC<{ s: NotebookStack; f: number; pulse: number }> = ({ s, f, pulse }) => {
  const a = ramp(f, s.at, 18, EASE.out), c = ramp(f, s.cacheAt, 18, EASE.out), d = ramp(f, s.dbAt, 18, EASE.out), r = ramp(f, s.ringAt, 26, EASE.smooth);
  if (a <= 0.01) return null;
  const y = 330, h = 330, cy = y + h / 2;
  const word = (x: number, t: string, sub: string | undefined, k: number) => <g opacity={k}><SvgText x={x} y={y - 54} size={50} weight={780}>{t}</SvgText>{sub && <SvgText x={x} y={y + h + 52} size={42} weight={700} fill={COLORS.ink2}>{sub}</SvgText>}</g>;
  return (
    <g>
      <g opacity={a}>{[0, 1, 2].map((i) => <g key={i} transform={`translate(${-24 * (1 - a)} 0)`}><rect x={170} y={y + i * 115} width={340} height={100} rx={18} {...panel(COLORS.ink2)} /><circle cx={214} cy={y + i * 115 + 50} r={9} fill={COLORS.tealHi} /><path d={`M252 ${y + i * 115 + 50} H460`} stroke={COLORS.ink2} strokeWidth={6} strokeLinecap="round" opacity={0.6} /></g>)}</g>
      {word(340, 'App servers', undefined, a)}
      {c > 0.01 && <g opacity={c}><Arrow pts={[{ x: 536, y: cy }, { x: lerp(560, 756, c), y: cy }]} color={COLORS.ink2} w={6} head={20} /><rect x={780} y={y + 40} width={300} height={h - 80} rx={26} {...panel(COPY)} /><path transform={`translate(${930 - 54} ${cy - 54}) scale(4.5)`} d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" fill={alpha(COPY, 0.25)} stroke={COPY} strokeWidth={1.4} {...ROUND} /></g>}
      {word(930, 'Cache', 'fast store', c)}
      {d > 0.01 && <g opacity={d}><Arrow pts={[{ x: 1106, y: cy }, { x: lerp(1130, 1316, d), y: cy }]} color={COLORS.ink2} w={6} head={20} /><rect x={1370} y={y} width={320} height={h} rx={26} {...panel(PRIMARY)} /><DbIcon x={1530} y={cy} size={190} color={PRIMARY} /></g>}
      {word(1530, 'Database', undefined, d)}
      {r > 0.01 && <g><ellipse cx={1530} cy={cy - 18} rx={270 + 14 * pulse} ry={290 + 14 * pulse} fill="none" stroke={COLORS.ink} strokeWidth={7 + 3 * pulse} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - r} strokeLinecap="round" transform={`rotate(-90 1530 ${cy - 18})`} /></g>}
    </g>
  );
};

// ── S04 copy every line ──────────────────────────────────────────────────────────────────────────────────
const NB = { w: 500, h: 320, top: 96 } as const;
export const COPY_POS = { p: { x: 710, y: 140 }, r1: { x: 345, y: 540 }, r2: { x: 1075, y: 540 } } as const;
const LINK = { r1: [{ x: 800, y: 472 }, { x: 800, y: 528 }], r2: [{ x: 1120, y: 472 }, { x: 1120, y: 528 }] } as const;
const Copy: React.FC<{ c: NotebookCopy; f: number }> = ({ c, f }) => {
  const others = ramp(f, c.othersAt, 22, EASE.out), turn = ramp(f, c.pageAt, 18, EASE.smooth), k0 = ramp(f, c.at, 18, EASE.out), step = (NB.h - NB.top - 14) / 3;
  const pen = ramp(f, c.penAt, 14, EASE.out), penPulse = bump(f, c.penAt, 50), cross = ramp(f, c.crossAt, 18, EASE.out);
  const names = { p: ['Maya', 'Primary'], r1: ['Leo', 'Replica 1'], r2: ['Sam', 'Replica 2'] } as const;
  const book = (id: 'p' | 'r1' | 'r2') => {
    const src = id === 'p', at = COPY_POS[id], k = src ? k0 : others, n = ramp(f, c.rename[id], 18, EASE.out), col = src ? mixHex(COPY, PRIMARY, n) : COPY;
    const has = (a: number) => (src ? lineAt(a, f).source : lineAt(a, f).copy);
    const yOf = (i: number) => NB.top + step * i + step / 2 - 6;
    return (
      <g key={id} opacity={k} transform={`translate(${at.x} ${at.y + 26 * (1 - k)})`}>
        <Notebook w={NB.w} h={NB.h} c={col} rows={3} top={NB.top}>
          {n < 0.99 && <SvgText x={72} y={50 - 20 * n} size={52} weight={780} anchor="start" opacity={1 - n} halo={false}>{names[id][0]}</SvgText>}
          {n > 0.01 && <SvgText x={72} y={50 + 20 * (1 - n)} size={52} weight={800} anchor="start" fill={mixHex(COLORS.ink, col, 0.35)} opacity={n} halo={false}>{names[id][1]}</SvgText>}
          {turn < 0.99 && <g opacity={1 - turn}>{c.lines.map((a, i) => <Scribble key={i} x={76} y={yOf(i)} w={[360, 300, 340][i]} k={has(a)} seed={i + 1} />)}</g>}
          {c.orders.map((a, i) => { const v = has(a), fl = 1 - Math.min(1, Math.max(0, (f - a - (src ? 14 : 50)) / 24)); return v > 0.01 && <g key={i} opacity={Math.min(1, v * 1.4)} transform={`translate(${-16 * (1 - v)} 0)`}><SvgText x={80} y={yOf(i)} size={48} weight={750} anchor="start" fill={mixHex(COLORS.ink, COLORS.tealHi, v < 1 ? 1 : fl)} halo={false}>{`order ${i + 1}`}</SvgText></g>; })}
          {src && <Pen x={NB.w - 62} y={50} c={mixHex(COLORS.ink2, COLORS.tealHi, pen)} s={1 + 0.25 * penPulse} opacity={k0} />}
          {!src && pen > 0.01 && <Pen x={NB.w - 62} y={50} c={COLORS.ink3} opacity={cross} cross={cross} />}
        </Notebook>
      </g>
    );
  };
  return (
    <g>
      {others > 0.01 && (['r1', 'r2'] as const).map((id) => <Arrow key={id} pts={[LINK[id][0], { x: LINK[id][1].x, y: lerp(LINK[id][0].y + 6, LINK[id][1].y, others) }]} color={COPY} w={6} head={20} opacity={others} />)}
      {(['p', 'r1', 'r2'] as const).map(book)}
      {/* the line on its way: a copy leaves the writer's notebook and lands on the same line of the other two */}
      {[...c.lines.map((a, i) => ({ a, i, order: false })), ...c.orders.map((a, i) => ({ a, i, order: true }))].map(({ a, i, order }) => {
        const t = lineAt(a, f).travel;
        if (t === null) return null;
        const u = EASE.smooth(t), y0 = COPY_POS.p.y + NB.h - 34, y1 = COPY_POS.r1.y + NB.top + step * i + step / 2 - 6, o = Math.min(1, Math.min(t, 1 - t) * 8);
        return (['r1', 'r2'] as const).map((id) => {
          const x = lerp(LINK[id][0].x, COPY_POS[id].x + 180, u), y = lerp(y0, y1, u);
          return order ? <Chip key={`${id}${a}`} x={x} y={y} text={`order ${i + 1}`} size={42} color={COLORS.tealHi} opacity={o} /> : <g key={`${id}${a}`} opacity={o}><Scribble x={x - 110} y={y} w={300} k={1} seed={i + 1} color={COLORS.tealHi} /></g>;
        });
      })}
    </g>
  );
};

// ── S12 cards + two sites ────────────────────────────────────────────────────────────────────────────────
const Cards: React.FC<{ c: NotebookCards; f: number }> = ({ c, f }) => {
  const out = c.until !== undefined ? 1 - ramp(f, c.until, 14, EASE.swift) : 1;
  if (out <= 0.01) return null;
  const w = 540, gap = 40, x0 = 960 - (c.items.length * w + (c.items.length - 1) * gap) / 2, last = c.items.filter((x) => f >= x.at).length - 1;
  return (
    <g opacity={out}>
      {c.items.map((x, i) => {
        if (f < x.at) return null;
        const k = ramp(f, x.at, 18, EASE.overshoot), on = i === last, col = on ? COPY : PRIMARY, cx = x0 + i * (w + gap) + w / 2;
        return (
          <g key={x.title} opacity={Math.min(1, k * 1.4)} transform={`translate(${cx} 520) scale(${0.88 + 0.12 * k})`}>
            <rect x={-w / 2} y={-210} width={w} height={420} rx={30} {...panel(col)} />
            {x.icon === 'db' ? <DbIcon x={0} y={-90} size={140} color={on ? COLORS.tealHi : COLORS.ink2} /> : <path transform="translate(-78 -165) scale(6.500)" d="M7 19h10.500a4.500 4.500 0 0 0 .6-8.960A6.500 6.500 0 0 0 5.600 11.200 4 4 0 0 0 7 19Z" fill="none" stroke={on ? COLORS.tealHi : COLORS.ink2} strokeWidth={1.300} {...ROUND} />}
            <SvgText x={0} y={56} size={56} weight={780} halo={false}>{x.title}</SvgText>
            <SvgText x={0} y={134} size={42} weight={650} fill={COLORS.ink2} halo={false}>{x.note}</SvgText>
          </g>
        );
      })}
    </g>
  );
};

/** a plain outline of the lower 48 states (lon, lat), few points on purpose */
const US: Array<[number, number]> = [[-124.7, 48.4], [-123, 49], [-95.2, 49], [-94.6, 48.7], [-89.6, 48], [-84.5, 46.5], [-82.5, 45.3], [-82.4, 43], [-79, 42.8], [-79, 43.4], [-76.5, 43.6], [-75, 45], [-71.5, 45], [-69.2, 47.4], [-67.8, 47], [-67, 44.8], [-70, 43.6], [-70.8, 42.5], [-70, 41.7], [-74, 40.6], [-75.5, 38.5], [-76, 36.9], [-75.6, 35.3], [-78, 33.9], [-81, 32], [-81.4, 30.5], [-80.1, 26.8], [-80.5, 25.2], [-81.8, 26], [-82.8, 28], [-84, 30], [-89.5, 30.2], [-90, 29.1], [-94, 29.6], [-97.3, 27.6], [-97.2, 25.9], [-99.2, 26.5], [-101.5, 29.7], [-103.2, 29], [-104.8, 29.9], [-106.5, 31.8], [-111, 31.3], [-114.8, 32.5], [-117.1, 32.5], [-120.6, 34.6], [-122, 37], [-123.8, 39.3], [-124.3, 42], [-124, 46]];
const geo = ([lon, lat]: [number, number]) => ({ x: 960 + (lon + 96) * 21, y: 430 - (lat - 38) * 25 });
const WEST = { x: 440, y: 372 }, EAST = { x: 1400, y: 372 };
const Coasts: React.FC<{ c: NotebookCoasts; f: number; pulse: number }> = ({ c, f, pulse }) => {
  const k = ramp(f, c.at, 22, EASE.out);
  if (k <= 0.01) return null;
  const cut = ramp(f, c.cutAt, 14, EASE.out), mv = ramp(f, c.moveAt, 26, EASE.smooth), rows = ramp(f, c.rowsAt, 18, EASE.out), bar = ramp(f, c.barAt, 60, EASE.smooth), end = c.endAt !== undefined ? bump(f, c.endAt, 50) : 0;
  const L = lerp(960, 960 - 150, cut), R = lerp(960, 960 + 150, cut);
  // five plain rows per site: three on both, then one that only this side has and one that only the other side has
  const site = (s: { x: number; y: number }, name: string, own: number, roles: [string, string], tones: [string, string]) => {
    const tone = mixHex(tones[0], tones[1], mv), w = 440, x = s.x - w / 2, y = 480, cw = 68;
    return (
      <g>
        <circle cx={s.x} cy={s.y} r={20} fill={COLORS.ink} /><circle cx={s.x} cy={s.y} r={34} fill="none" stroke={COLORS.ink2} strokeWidth={4} />
        <SvgText x={s.x} y={s.y - 74} size={54} weight={800}>{name}</SvgText>
        <rect x={x} y={y} width={w} height={196} rx={24} fill={alpha(COLORS.bg[1], 0.95)} /><rect x={x} y={y} width={w} height={196} rx={24} {...panel(tone)} />
        {roles.map((t, i) => <SvgText key={t} x={s.x} y={532} size={46} weight={800} fill={mixHex(COLORS.ink, tone, 0.4)} opacity={i ? mv : 1 - mv} halo={false}>{t}</SvgText>)}
        {[0, 1, 2, 3, 4].map((i) => {
          const mine = i < 3 || i === own, cx = x + 30 + i * (cw + 10), a = i < 3 ? 1 : rows;
          return a > 0.01 && <rect key={i} x={cx} y={y + 104} width={cw} height={60} rx={12} opacity={a} fill={mine ? mixHex(COLORS.surface2, i < 3 ? tone : COLORS.ink, i < 3 ? 0.3 : 0.6) : 'none'} stroke={mine ? (i < 3 ? tone : COLORS.ink) : COLORS.ink2} strokeWidth={4} strokeDasharray={mine ? undefined : '10 8'} />;
        })}
      </g>
    );
  };
  return (
    <g opacity={k}>
      <path d={`${US.map((p, i) => { const q = geo(p); return `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }).join(' ')} Z`} fill={alpha(COLORS.ink3, 0.1)} stroke={alpha(COLORS.ink3, 0.75)} strokeWidth={4} {...ROUND} />
      <path d={`M${WEST.x + 36} ${WEST.y} H${L} M${R} ${EAST.y} H${EAST.x - 36}`} stroke={mixHex(COLORS.teal, COLORS.ink2, cut)} strokeWidth={8} strokeLinecap="round" />
      {/* who is in charge changes sides */}
      {site(WEST, 'West', 4, ['Replica', 'Primary'], [COPY, PRIMARY])}{site(EAST, 'East', 3, ['Primary', 'Old primary'], [PRIMARY, COLORS.ink2])}
      {cut > 0.01 && <g><path d={`M${L + 4} ${WEST.y - 28} v56 M${R - 4} ${WEST.y - 28} v56`} stroke={COLORS.ink} strokeWidth={7} strokeLinecap="round" opacity={cut} /><SvgText x={960} y={WEST.y - 74} size={44} weight={700} fill={COLORS.ink2} opacity={cut}>link down</SvgText><SvgText x={960} y={WEST.y} size={80 * (1 + 0.1 * pulse)} weight={800} opacity={cut}>{c.cutText}</SvgText></g>}
      {rows > 0.01 && <SvgText x={920} y={585} size={42} weight={700} fill={COLORS.ink} opacity={rows * (1 - ramp(f, c.barAt - 14, 12, EASE.swift))}>different writes</SvgText>}
      {bar > 0.01 && (
        <g opacity={Math.min(1, bar * 5)}>
          <SvgText x={220} y={778} size={44} weight={700} anchor="start" fill={COLORS.ink2}>slower service, careful repair</SvgText>
          <rect x={220} y={818} width={1480} height={50} rx={25} fill={alpha(COLORS.ink3, 0.22)} />
          <rect x={220} y={818} width={Math.max(50, 1480 * bar)} height={50} rx={25} fill={mixHex(COLORS.ink2, COLORS.ink, end)} opacity={0.9} />
          <SvgText x={1700} y={778} size={54} weight={800} anchor="end" fill={COLORS.ink} opacity={ramp(f, c.barAt + 10, 16, EASE.out)}>{c.barText}</SvgText>
        </g>
      )}
    </g>
  );
};

export const NotebookStory: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as NotebookStoryProps;
  const f = useCurrentFrame();
  const pulse = Math.max(0, ...p.pulses.map((a) => bump(f, a, 40)));
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        {p.hook && <Hook h={p.hook} f={f} />}
        {p.one && <One o={p.one} f={f} />}
        {p.stack && <Stack s={p.stack} f={f} pulse={pulse} />}
        {p.copy && <Copy c={p.copy} f={f} />}
        {p.cards && <Cards c={p.cards} f={f} />}
        {p.coasts && <Coasts c={p.coasts} f={f} pulse={pulse} />}
        <NameChips chips={p.chips} f={f} />
      </svg>
      {p.pills.length > 0 && <CornerPills pills={p.pills} />}
      <MemoryTags tags={p.tags} f={f} />
    </div>
  );
};
