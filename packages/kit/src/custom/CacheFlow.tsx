// CacheFlow — EP03's one fixed picture (TASK-030): App → Cache → Database. The cache is a row of slots (newest on the left), the database a small table, a request is
// one token that travels the arrows. Hit: the token stops at the cache, the card pulses teal. Miss: grey MISS tag, the token goes on to the database and back, the card
// drops into a slot (the oldest slides out grey if the cache is full). Stale / evicted / missed = NEUTRAL GREY, never coral. All state comes from cache/simulate.ts.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { COLORS, VIVID } from '../theme/tokens';
import { useVivid } from '../theme/look';
import { Arrow, SvgText } from './zonesShared';
import { TitleStamp } from '../stamp/TitleStamp';
import { CornerPills } from '../pills/CornerPills';
import { COUNT_DELAY, buildCache, cacheWindows, counterAt, layoutAt, loadAt, servedShown, staleAt, staleSinceAt, TRANS, waitHide, warpTime, type CacheFlowProps, type CacheModel, type CacheEdge } from './cacheModel';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => cacheWindows(props as unknown as CacheFlowProps);

// geometry of the fixed picture (1920×1080), centred vertically on CY. TASK-031: boxes ≈ 20 % bigger (the old picture sat in 420 px of 1080).
const CY = 545;
const G = {
  app: { x: 80, y: CY - 195, w: 340, h: 390 },
  cache: { x: 540, y: CY - 255, w: 780, h: 510 },
  db: { x: 1440, y: CY - 220, w: 400, h: 440 },
  laneOut: 490, laneBack: 585,
  appX: 470, entryX: 655, dbX: 1515,
  slotsY: 570, slotH: 170, gap: 16, pad: 30,
} as const;
const GREY = COLORS.ink2;
/** TASK-034: the part colours outside `vivid`, the same as EP02 v4 (teal = cache, blue = structure / database, neutral = app) */
const CRISP_PART = { app: COLORS.ink2, cache: COLORS.teal, db: COLORS.blueSoft } as const;
const slotW = (n: number) => Math.min(200, Math.floor((G.cache.w - 2 * G.pad - (n - 1) * G.gap) / n));
const slotX = (n: number, i: number) => G.cache.x + (G.cache.w - (n * slotW(n) + (n - 1) * G.gap)) / 2 + i * (slotW(n) + G.gap); // left edge
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const inOut = EASE.smooth;

/** simple line icons, 24×24 units, drawn at `size` px centred on (x, y) */
const ICONS = {
  user: <><circle cx={12} cy={8} r={4} /><path d="M4 21c0-4.400 3.600-7 8-7s8 2.600 8 7" /></>,
  bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />,
  db: <><ellipse cx={12} cy={5} rx={8} ry={3} /><path d="M4 5v14c0 1.700 3.600 3 8 3s8-1.300 8-3V5" /><path d="M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3" /></>,
} as const;
const Icon: React.FC<{ kind: keyof typeof ICONS; x: number; y: number; size: number; color: string; opacity?: number }> = ({ kind, x, y, size, color, opacity = 1 }) => (
  <g opacity={opacity} transform={`translate(${x - size / 2} ${y - size / 2}) scale(${size / 24})`} fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">{ICONS[kind]}</g>
);
/** a small burst of sparks around (x, y); u = 0..1 progress */
const Sparks: React.FC<{ x: number; y: number; u: number; color: string }> = ({ x, y, u, color }) => (
  <g opacity={Math.max(0, 1 - u) * Math.min(1, u * 8)}>
    {Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2 + 0.3, r0 = 50 + 70 * u, r1 = r0 + 22 + 16 * (1 - u);
      return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1} stroke={color} strokeWidth={5} strokeLinecap="round" />;
    })}
  </g>
);

const Tag: React.FC<{ x: number; y: number; text: string; tone?: 'grey' | 'teal'; opacity?: number; size?: number }> = ({ x, y, text, tone = 'grey', opacity = 1, size = 30 }) => {
  const w = text.length * size * 0.62 + 34, c = tone === 'teal' ? VIVID.hit : GREY;
  return (
    <g opacity={opacity}>
      <rect x={x - w / 2} y={y - size * 0.78} width={w} height={size * 1.56} rx={size * 0.4} fill={COLORS.bg[2]} stroke={c} strokeWidth={3.5} />
      <SvgText x={x} y={y} size={size} mono weight={700} fill={c}>{text}</SvgText>
    </g>
  );
};

type Seg = { t: number; x: number; y: number };
/** position along keyframes [{t, x, y}] (t = frames after the event), eased between them */
const along = (segs: Seg[], t: number): { x: number; y: number } => {
  if (t <= segs[0].t) return segs[0];
  for (let i = 1; i < segs.length; i++) {
    if (t <= segs[i].t) { const a = segs[i - 1], b = segs[i], u = inOut((t - a.t) / Math.max(1, b.t - a.t)); return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) }; }
  }
  return segs[segs.length - 1];
};

type Tok = { x: number; y: number; label: string; opacity: number; tone: 'ink' | 'teal' | 'grey'; dashed?: boolean; sub?: string };

/** crisp / classic (TASK-034): a write that does not touch the cache goes AROUND the cache box, so it never looks as if it passed through it */
const AROUND_Y = G.cache.y - 42;
/** a chip on the way around appears once it is above the boxes (on the way up it covered the cache's title) */
const aroundIn = (t: number, dur: number) => ramp(t, dur * 0.18, 5);
const aroundSegs = (dur: number): Seg[] => [{ t: 0, x: G.appX, y: G.laneOut - 40 }, { t: dur * 0.18, x: G.appX + 10, y: AROUND_Y }, { t: dur * 0.9, x: G.db.x - 60, y: AROUND_Y }, { t: dur, x: G.db.x - 44, y: AROUND_Y + 44 }];
/** where a token stops. vivid (v1): inside the first slot / on the database row. Otherwise: just above the first card, below it on the way back, and at the
 *  database's door, so a resting token never hides a name or a price */
type Stops = { inX: number; inY: number; outX: number; outY: number; dbX: number };
const STOPS_V1: Stops = { inX: G.entryX, inY: G.laneOut, outX: G.entryX, outY: G.laneBack, dbX: G.dbX };
const STOPS_CLEAR: Stops = { inX: G.entryX, inY: G.slotsY - G.slotH / 2 - 46, outX: G.cache.x + 52, outY: G.slotsY + G.slotH / 2 + 46, dbX: G.db.x - 44 };
const alongLinear = (segs: Seg[], t: number) => { for (let i = 1; i < segs.length; i++) if (t <= segs[i].t) { const a = segs[i - 1], b = segs[i], u = Math.max(0, (t - a.t) / Math.max(1, b.t - a.t)); return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) }; } return segs[segs.length - 1]; };

/** the token(s) of one event at frame t after it; label = key on the way out, value on the way back */
const tokensOf = (m: CacheModel, ei: number, tReal: number, around = false): { toks: Tok[]; pulseKey?: string; pulse: number; missTag: number; hitTag: number; dbPulse: number; dbKey?: string; mark?: { text: string; k: number; key: string } } => {
  const e = m.events[ei], st = m.sim.states[ei + 1];
  const t = e.stops ? warpTime(e, tReal) : tReal;
  const S = around ? STOPS_CLEAR : STOPS_V1;
  const none = { toks: [] as Tok[], pulse: 0, missTag: 0, hitTag: 0, dbPulse: 0 };
  const fadeOut = (t0: number, t1: number) => 1 - ramp(t, t0, t1 - t0, EASE.swift);
  if (e.kind === 'direct') {
    const toks: Tok[] = [];
    if (t < 48) toks.push({ ...along([{ t: 0, x: G.appX, y: G.laneOut }, { t: 44, x: G.dbX, y: G.laneOut }], t), label: e.key!, opacity: ramp(t, 0, 6), tone: 'ink' });
    else toks.push({ ...along([{ t: 50, x: G.dbX, y: G.laneBack }, { t: 90, x: G.appX, y: G.laneBack }], t), label: st.served ?? '', opacity: fadeOut(86, 92), tone: 'ink' });
    return { ...none, toks, dbPulse: t >= 44 && t < 64 ? Math.sin(Math.PI * (t - 44) / 20) : 0, dbKey: e.key };
  }
  if (e.kind === 'read') {
    const key = e.key!;
    if (st.hit) {
      const out = along([{ t: 0, x: G.appX, y: G.laneOut }, { t: 18, x: S.inX, y: S.inY }], t);
      const back = along([{ t: 30, x: S.outX, y: S.outY }, { t: 50, x: G.appX, y: G.laneBack }], t);
      const toks: Tok[] = t < 30 ? [{ ...out, label: key, opacity: ramp(t, 0, 6) * (t >= 18 ? 1 : 1), tone: 'ink' }] : [{ ...back, label: st.served ?? '', opacity: fadeOut(46, 52), tone: st.servedStale ? 'grey' : 'teal', sub: st.servedStale ? 'OLD' : undefined }];
      return { ...none, toks, pulseKey: key, pulse: t >= 18 && t < 38 ? Math.sin(Math.PI * (t - 18) / 20) : 0, hitTag: t >= 18 && t < 62 ? ramp(t, 18, 6) * fadeOut(54, 62) : 0 };
    }
    // miss
    const hide = e.stops ? waitHide(e, tReal) : { back: 0, answer: 0 };
    const toks: Tok[] = [];
    if (t < 54) toks.push({ ...along([{ t: 0, x: G.appX, y: G.laneOut }, { t: 18, x: S.inX, y: S.inY }, { t: 24, x: S.inX, y: S.inY }, { t: 46, x: S.dbX, y: G.laneOut }], t), label: key, opacity: ramp(t, 0, 6) * (1 - hide.back), tone: 'ink' });
    else if (st.served !== null) {
      const p = along([{ t: 54, x: S.dbX, y: G.laneBack }, { t: 76, x: S.outX, y: S.outY }, { t: 78, x: S.outX, y: S.outY }, { t: 98, x: G.appX, y: G.laneBack }], t);
      toks.push({ ...p, label: st.served, opacity: fadeOut(104, 110) * (1 - hide.answer), tone: 'ink' });
    }
    return { ...none, toks, missTag: t >= 18 && t < 100 ? ramp(t, 18, 6) * fadeOut(90, 100) : 0, dbPulse: Math.max(hide.back, t >= 46 && t < 66 ? Math.sin(Math.PI * (t - 46) / 20) : 0), dbKey: key };
  }
  if (e.kind === 'write') {
    const label = `${e.key} ${e.value}`;
    const mode = e.mode;
    if (mode === 'write_through') {
      const toks: Tok[] = t < 44 ? [
        { ...along([{ t: 0, x: G.appX, y: G.laneOut - 20 }, { t: 36, x: S.inX, y: around ? S.inY : G.laneOut - 20 }], t), label, opacity: ramp(t, 0, 6) * fadeOut(36, 44), tone: 'ink' },
        { ...(around ? alongLinear(aroundSegs(36), t) : along([{ t: 0, x: G.appX, y: G.laneOut + 24 }, { t: 36, x: G.dbX, y: G.laneOut + 24 }], t)), label, opacity: (around ? aroundIn(t, 36) : ramp(t, 0, 6)) * fadeOut(36, 44), tone: 'ink' },
      ] : [];
      return { ...none, toks, dbPulse: t >= 36 && t < 56 ? Math.sin(Math.PI * (t - 36) / 20) : 0, dbKey: e.key, pulseKey: e.key, pulse: t >= 36 && t < 56 ? Math.sin(Math.PI * (t - 36) / 20) : 0 };
    }
    if (mode === 'write_back') {
      const toks: Tok[] = [];
      if (t < 30) toks.push({ ...along([{ t: 0, x: G.appX, y: G.laneOut }, { t: 22, x: S.inX, y: S.inY }], t), label, opacity: ramp(t, 0, 6) * fadeOut(22, 30), tone: 'ink' });
      if (t >= 60) toks.push({ ...along([{ t: 60, x: S.inX, y: S.inY }, { t: 124, x: S.dbX, y: around ? S.inY : G.laneOut }], t), label, opacity: ramp(t, 60, 8) * fadeOut(122, 130), tone: 'grey', dashed: true });
      return { ...none, toks, pulseKey: e.key, pulse: t >= 22 && t < 42 ? Math.sin(Math.PI * (t - 22) / 20) : 0 };
    }
    // db_only / cache_aside_delete: the write goes straight to the database
    const toks: Tok[] = t < 52 ? [{ ...(around ? alongLinear(aroundSegs(40), t) : along([{ t: 0, x: G.appX, y: G.laneOut }, { t: 40, x: G.dbX, y: G.laneOut }], t)), label, opacity: (around ? aroundIn(t, 40) : ramp(t, 0, 6)) * fadeOut(40, 52), tone: 'ink' }] : [];
    return { ...none, toks, dbPulse: t >= 40 && t < 60 ? Math.sin(Math.PI * (t - 40) / 20) : 0, dbKey: e.key, ...(mode === 'cache_aside_delete' ? { mark: { text: 'deleted', k: ramp(t, 52, 8) * fadeOut(86, 90), key: e.key! } } : {}) };
  }
  if (e.kind === 'expire') return { ...none, mark: { text: 'expired', k: ramp(t, 0, 8) * fadeOut(20, 24), key: e.key! } };
  return none;
};

export const CacheFlow: React.FC<{ sceneFrames: number; props: Record<string, unknown> }> = ({ props }) => {
  const f = useCurrentFrame();
  const vivid = useVivid();
  const V = VIVID;
  const hitC = vivid ? V.hit : COLORS.tealHi;
  const valC = vivid ? V.value : COLORS.tealHi;
  const m = React.useMemo(() => buildCache(props as unknown as CacheFlowProps), [props]);
  const P = m.props;
  const n = P.slots, sw = slotW(n);
  const L = layoutAt(m, f);
  const stale = vivid ? staleAt(m, f) : staleSinceAt(m, f);
  const kd = m.sim.states[m.dbFrames.filter((t) => t <= f).length];
  const kdPrev = m.sim.states[Math.max(0, m.dbFrames.filter((t) => t <= f).length - 1)];
  const dbSince = (() => { const k = m.dbFrames.filter((t) => t <= f).length; return k > 0 ? f - m.dbFrames[k - 1] : Infinity; })();
  const dbKeys = Object.keys(P.db);

  // which event is animating now
  const ei = m.events.findIndex((e, i) => f >= e.at && f < e.at + m.times[i].dur);
  const evT = (() => { // a crash catches the late write half-way: from +60 it moves so that it is at 55 % when the cache goes down
    if (ei < 0) return 0;
    const e = m.events[ei], t = f - e.at, c = P.crashAt !== undefined && e.mode === 'write_back' ? P.crashAt - e.at : 0;
    return c > 60 && t > 60 ? Math.min(60 + ((t - 60) / (c - 60)) * 33, 93) : t;
  })();
  const T = ei >= 0 ? tokensOf(m, ei, evT, !vivid) : null;

  // focus: the part named by the latest `focus` entry is full strength, the rest is dimmed
  const foc = [...P.focus].filter((x) => f >= x.at).pop();
  const dim = (part: 'app' | 'cache' | 'db') => (!foc || foc.part === 'all' || foc.part === part ? 1 : 1 - 0.38 * ramp(f, foc.at, 14, EASE.out));

  const timingK = P.timingAt !== undefined ? ramp(f, P.timingAt, 16, EASE.out) : 0;
  const toyK = P.timingAt !== undefined ? ramp(f, P.timingAt, 16, EASE.out) * (1 - ramp(f, P.timingAt + 170, 18, EASE.swift)) : 0;
  const ctr = P.counter ? counterAt(m, f) : null;
  const ctrK = P.counter ? ramp(f, P.counter.at, 14, EASE.out) : 0;
  const ctrPulse = P.counter ? Math.max(0, ...[...P.counter.pulses, ...m.events.map((e) => e.at + COUNT_DELAY)].map((a) => (f >= a && f < a + 16 ? Math.sin(Math.PI * (f - a) / 16) : 0))) : 0;
  const full = P.fullAt !== undefined && L.cur.order.length >= n ? ramp(f, P.fullAt, 12, EASE.out) : 0;

  const cardXY = (idx: number | null, u: number, from: number | null): number => (idx === null ? slotX(n, from ?? 0) : lerp(slotX(n, from ?? idx), slotX(n, idx), EASE.smooth(u)));
  const initAt = (key: string): number | undefined => P.cacheInit.find((c) => c.key === key)?.at;

  const lastIdx = L.cur.order.length - 1, lastPrev = L.prev.order.length - 1;
  const ptrK = P.lruPointer ? ramp(f, P.lruPointer.at, 14, EASE.out) * (P.lruPointer.off !== undefined ? 1 - ramp(f, P.lruPointer.off, 12, EASE.swift) : 1) : 0;
  const ptrX = lerp(slotX(n, Math.max(0, lastPrev)), slotX(n, Math.max(0, lastIdx)), L.u < 1 ? EASE.smooth(L.u) : 1) + sw / 2;

  const crashK = P.crashAt !== undefined ? ramp(f, P.crashAt, 14, EASE.swift) : 0;
  const cacheOp = P.cacheAt !== undefined ? ramp(f, P.cacheAt, 26, EASE.out) : 1;
  const loadV = P.load ? loadAt(P.load, f) : null;
  const note = P.notes.find((x) => f >= x.at && f < x.at + x.len);
  const ttlCard = P.ttl && f >= P.ttl.at && f <= P.ttl.until ? L.cards.find((c) => c.key === P.ttl!.key && c.to !== null) : undefined;
  const gapA = (G.app.x + G.app.w + G.cache.x) / 2, gapB = (G.cache.x + G.cache.w + G.db.x) / 2;
  const stepPos: Record<CacheEdge, { x: number; y: number }> = { app_cache: { x: gapA, y: G.laneOut - 50 }, cache_db: { x: gapB, y: G.laneOut - 50 }, db_cache: { x: gapB, y: G.laneBack + 50 }, cache_app: { x: gapA, y: G.laneBack + 50 } };
  const reset = m.events.find((e) => e.kind === 'reset' && f >= e.at && f < e.at + 100);

  // the three parts: classic/crisp = one blue outline; vivid = a hue each, filled with a soft gradient of it, bright border + glow
  const hueOf = { app: V.app, cache: V.cache, db: V.db } as const;
  const edgeC = { app: vivid ? V.app : CRISP_PART.app, cache: vivid ? V.cache : CRISP_PART.cache, db: vivid ? V.db : CRISP_PART.db } as const;
  const Box: React.FC<{ b: { x: number; y: number; w: number; h: number }; part: 'app' | 'cache' | 'db'; title: string; op: number; flash?: number; children?: React.ReactNode }> = ({ b, part, title, op, flash = 0, children }) => {
    const hc = hueOf[part];
    if (!vivid) {
      return (
        <g opacity={op}>
          {/* TASK-034 crisp: the EP02 v4 box style, a tinted fill + one colour per part (App neutral, Cache teal, Database blue) */}
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={26} fill={alpha(COLORS.bg[1], 0.9)} />
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={26} fill={alpha(CRISP_PART[part], 0.13 + 0.12 * flash)} stroke={CRISP_PART[part]} strokeWidth={5} />
          <SvgText x={b.x + 28} y={b.y + 52} size={46} weight={750} anchor="start" halo={false}>{title}</SvgText>
          {children}
        </g>
      );
    }
    return (
      <g opacity={op}>
        <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={30} fill={`url(#grad-${part})`} stroke={alpha(hc, 0.95)} strokeWidth={3.5} style={{ filter: `drop-shadow(0 0 ${22 + 20 * flash}px ${alpha(hc, 0.42 + 0.4 * flash)})` }} />
        {flash > 0.01 && <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={30} fill={alpha(V.hit, 0.28 * flash)} />}
        <SvgText x={b.x + 28} y={b.y + 56} size={46} weight={750} anchor="start" fill="#ffffff">{title}</SvgText>
        {children}
      </g>
    );
  };
  const hitFlash = T && T.hitTag > 0.01 ? T.pulse : 0;
  const cacheCard = vivid ? V.cache : COLORS.ink;

  return (
    <>
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <defs>
        {(['app', 'cache', 'db'] as const).map((p) => (
          <linearGradient key={p} id={`grad-${p}`} x1={0} y1={0} x2={0} y2={1}>
            <stop offset="0" stopColor={hueOf[p]} stopOpacity={0.30} />
            <stop offset="1" stopColor={hueOf[p]} stopOpacity={0.12} />
          </linearGradient>
        ))}
      </defs>
      <g>
      {/* arrows (two lanes: out on top, back below) */}
      <g opacity={0.85}>
        {cacheOp < 1 && <g opacity={1 - cacheOp}>
          <Arrow pts={[{ x: G.app.x + G.app.w + 10, y: G.laneOut }, { x: G.db.x - 12, y: G.laneOut }]} color={edgeC.app} w={5} head={18} />
          <Arrow pts={[{ x: G.db.x - 12, y: G.laneBack }, { x: G.app.x + G.app.w + 10, y: G.laneBack }]} color={edgeC.db} w={5} head={18} />
        </g>}
        <g opacity={cacheOp}>
        <Arrow pts={[{ x: G.app.x + G.app.w + 10, y: G.laneOut }, { x: G.cache.x - 12, y: G.laneOut }]} color={edgeC.app} w={5} head={18} />
        <Arrow pts={[{ x: G.cache.x - 12, y: G.laneBack }, { x: G.app.x + G.app.w + 10, y: G.laneBack }]} color={edgeC.cache} w={5} head={18} />
        <Arrow pts={[{ x: G.cache.x + G.cache.w + 10, y: G.laneOut }, { x: G.db.x - 12, y: G.laneOut }]} color={edgeC.db} w={5} head={18} />
        <Arrow pts={[{ x: G.db.x - 12, y: G.laneBack }, { x: G.cache.x + G.cache.w + 10, y: G.laneBack }]} color={edgeC.db} w={5} head={18} />
        </g>
      </g>

      <Box b={G.app} part="app" title="App" op={dim('app')}>
        {vivid
          ? <g>{[-1, 0, 1].map((i) => <Icon key={i} kind="user" x={G.app.x + G.app.w / 2 + i * 92} y={G.app.y + 215 + (i === 0 ? -14 : 8)} size={i === 0 ? 98 : 80} color={i === 0 ? '#ffffff' : alpha('#ffffff', 0.78)} />)}</g>
          : <g>{[-1, 0, 1].map((i) => <Icon key={i} kind="user" x={G.app.x + G.app.w / 2 + i * 94} y={G.app.y + 210 + (i === 0 ? -14 : 8)} size={i === 0 ? 104 : 84} color={i === 0 ? COLORS.ink : COLORS.ink2} />)}
            {P.showServed && (() => { const s = servedShown(m, f); return s && <SvgText x={G.app.x + G.app.w - 30} y={G.app.y + 52} size={48} mono weight={750} anchor="end" fill={s.stale ? GREY : hitC} opacity={ramp(f, s.since, 12, EASE.out)} halo={false}>{s.value}</SvgText>; })()}
            <SvgText x={G.app.x + G.app.w / 2} y={G.app.y + G.app.h - 48} size={34} weight={650} fill={COLORS.ink2} halo={false}>shoppers</SvgText></g>}
        {vivid && <SvgText x={G.app.x + G.app.w / 2} y={G.app.y + G.app.h - 46} size={30} weight={600} fill={alpha('#ffffff', 0.72)}>shoppers</SvgText>}
      </Box>

      <g transform={`translate(0 ${((1 - cacheOp) * -90).toFixed(1)})`}>
      <Box b={G.cache} part="cache" title="Cache" op={dim('cache') * cacheOp * (1 - 0.5 * crashK)} flash={hitFlash}>
        <Icon kind="bolt" x={G.cache.x + 210} y={G.cache.y + (vivid ? 40 : 50)} size={54} color={vivid ? V.cache : COLORS.teal} />
        {Array.from({ length: n }, (_, i) => <rect key={i} x={slotX(n, i)} y={G.slotsY - G.slotH / 2} width={sw} height={G.slotH} rx={18} fill="none" stroke={COLORS.ink3} strokeWidth={4} strokeDasharray="14 12" />)}
        {crashK < 0.99 && L.cards.map((c) => {
          const t0 = initAt(c.key);
          const born = t0 === undefined || L.stateIdx > 0 ? 1 : ramp(f, t0, 16, EASE.out);
          if (born <= 0.01) return null;
          const enter = c.from === null ? EASE.out(L.u) : 1; // a new card drops in from above
          const pop = vivid && c.from === null && c.to !== null ? 1 + 0.16 * Math.sin(Math.PI * Math.min(1, L.u * 1.15)) * (1 - L.u * 0.4) : 1; // vivid: a new card lands with a pop
          const leave = c.to === null ? L.leaveU : 0;
          const x = c.to === null ? slotX(n, c.from ?? 0) + (c.evicted ? 170 * EASE.smooth(Math.min(1, leave * 1.6)) : 0) : cardXY(c.to, L.u, c.from);
          const y = G.slotsY - G.slotH / 2 + (c.from === null ? -70 * (1 - enter) : 0);
          const op = (1 - crashK) * born * (c.to === null ? 1 - leave : c.from === null ? enter : 1);
          const pulse = T && T.pulseKey === c.key && c.to !== null ? T.pulse : 0;
          const grey = c.to === null || (stale.some((s) => s.key === c.key) && c.to !== null);
          const old = stale.find((s) => s.key === c.key);
          const oldK = old && c.to !== null ? ramp(f, old.since + 14, 10, EASE.out) : 0;
          const out = c.to === null;
          const fresh = c.prevValue !== undefined ? EASE.out(L.u) : 1;
          return (
            <g key={c.key} opacity={op} transform={`translate(${x} ${y}) translate(${sw / 2} ${G.slotH / 2}) scale(${(1 + 0.07 * pulse) * pop}) translate(${-sw / 2} ${-G.slotH / 2})`}>
              <rect width={sw} height={G.slotH} rx={18} fill={out ? COLORS.bg[2] : vivid ? alpha('#0a1d3a', 0.96) : alpha(COLORS.surface2, 1)} stroke={pulse > 0.01 ? hitC : out || (grey && oldK > 0.3) ? GREY : cacheCard} strokeWidth={pulse > 0.01 ? 6 : vivid ? 4 : 5} style={vivid && !out ? { filter: `drop-shadow(0 0 ${12 + 18 * pulse}px ${alpha(V.cache, 0.35 + 0.4 * pulse)})` } : undefined} />
              {vivid && !out && <rect width={sw} height={G.slotH} rx={18} fill={alpha(oldK > 0.3 ? GREY : V.cache, 0.2)} />}
              <SvgText x={sw / 2} y={52} size={sw < 150 ? 32 : 40} weight={700} fill={out ? GREY : '#ffffff'}>{c.key}</SvgText>
              <SvgText x={sw / 2} y={113} size={sw < 150 ? 38 : 48} mono weight={700} fill={out || oldK > 0.3 ? GREY : valC} opacity={c.prevValue !== undefined ? fresh : 1}>{c.value}</SvgText>
              {c.prevValue !== undefined && <SvgText x={sw / 2} y={113} size={sw < 150 ? 38 : 48} mono weight={700} fill={GREY} opacity={1 - fresh}>{c.prevValue}</SvgText>}
              {oldK > 0 && <g opacity={oldK}><rect x={sw / 2 - 52} y={G.slotH - 6} width={104} height={44} rx={12} fill={COLORS.bg[2]} stroke={GREY} strokeWidth={4} /><SvgText x={sw / 2} y={G.slotH + 16} size={30} mono weight={700} fill={GREY}>OLD</SvgText></g>}
              {out && c.evicted && <SvgText x={sw / 2} y={G.slotH + 30} size={30} mono weight={700} fill={GREY} opacity={1 - leave * 0.5}>evicted</SvgText>}
            </g>
          );
        })}
        {/* ttl ring: a thin outline that empties over the entry's time to live */}
        {ttlCard && P.ttl && (() => {
          const idx = ttlCard.to as number, left = 1 - Math.min(1, (f - P.ttl.at) / Math.max(1, P.ttl.until - P.ttl.at));
          return <g opacity={ramp(f, P.ttl.at, 10, EASE.out)}><rect x={slotX(n, idx) - 11} y={G.slotsY - G.slotH / 2 - 11} width={sw + 22} height={G.slotH + 22} rx={26} fill="none" stroke={hitC} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={`${Math.max(0.001, left)} 1`} />{P.ttl.seconds !== undefined && <SvgText x={slotX(n, idx) + sw / 2} y={G.slotsY - G.slotH / 2 - 48} size={44} mono weight={750} fill={hitC} halo={false}>{`${Math.ceil(left * P.ttl.seconds)} s`}</SvgText>}{!vivid && stale.some((q) => q.key === P.ttl!.key) && <g transform={`translate(${slotX(n, idx)} ${G.slotsY - G.slotH / 2})`}><rect x={sw / 2 - 52} y={G.slotH - 6} width={104} height={44} rx={12} fill={COLORS.bg[2]} stroke={GREY} strokeWidth={4} /><SvgText x={sw / 2} y={G.slotH + 16} size={30} mono weight={700} fill={GREY}>OLD</SvgText></g>}</g>;
        })()}
        {/* LRU pointer under the last card */}
        {ptrK > 0.01 && L.cur.order.length > 0 && (
          <g opacity={ptrK}>
            <polygon points={`${ptrX},${G.slotsY + G.slotH / 2 + 30} ${ptrX - 17},${G.slotsY + G.slotH / 2 + 56} ${ptrX + 17},${G.slotsY + G.slotH / 2 + 56}`} fill={hitC} />
            <SvgText x={ptrX} y={G.slotsY + G.slotH / 2 + 84} size={36} mono weight={700} fill={hitC}>{P.lruPointer?.text ?? 'LRU'}</SvgText>
            {P.lruPointer?.newest && <SvgText x={slotX(n, 0) + sw / 2} y={G.slotsY + G.slotH / 2 + 84} size={36} mono weight={700} fill={COLORS.ink2}>newest</SvgText>}
          </g>
        )}
        {vivid && T && T.hitTag > 0.01 && T.pulse > 0 && (() => { const hc = L.cards.find((x) => x.key === T.pulseKey && x.to !== null); return hc ? <Sparks x={slotX(n, hc.to as number) + sw / 2} y={G.slotsY} u={Math.min(1, ((f - (m.events[ei].at + 18)) / 22))} color={V.hit} /> : null; })()}
        {P.cold && f >= P.cold.at && <Tag x={G.cache.x + G.cache.w / 2} y={G.slotsY + G.slotH / 2 + 62} text="COLD" size={40} opacity={ramp(f, P.cold.at, 12, EASE.out) * (1 - ramp(f, P.cold.until, 12, EASE.swift))} />}
        {full > 0.01 && <Tag x={G.cache.x + G.cache.w - 90} y={G.cache.y + 44} text="full" size={vivid ? 30 : 36} opacity={full * (vivid ? 1 : 1 - Math.min(1, (T?.missTag ?? 0) + (T?.hitTag ?? 0)))} />}
        {T && T.missTag > 0.01 && <Tag x={G.cache.x + G.cache.w - 100} y={G.cache.y + 44} text="MISS" size={vivid ? 30 : 40} opacity={T.missTag} />}
        {T && T.hitTag > 0.01 && <Tag x={G.cache.x + G.cache.w - 100} y={G.cache.y + 44} text="HIT" tone="teal" size={vivid ? 30 : 40} opacity={T.hitTag} />}
        {T?.mark && T.mark.k > 0.01 && (() => { const c = L.cards.find((x) => x.key === T.mark!.key) ?? L.prev.order.map((e, i) => ({ to: i, from: i, key: e.key })).find((x) => x.key === T.mark!.key); const i = c ? (c.from ?? 0) : 0; return <Tag x={slotX(n, i) + sw / 2} y={G.slotsY + G.slotH / 2 + 40} text={T.mark.text} opacity={T.mark.k} />; })()}
      </Box>
      </g>

      <Box b={G.db} part="db" title="Database" op={dim('db')}>
        <Icon kind="db" x={G.db.x + G.db.w - 52} y={G.db.y + (vivid ? 46 : 52)} size={56} color={vivid ? V.db : COLORS.blueSoft} />
        {dbKeys.map((k, i) => {
          const y = G.db.y + 138 + i * 72;
          const flash = T && T.dbKey === k ? T.dbPulse : 0;
          const changed = kd.db[k] !== kdPrev.db[k] && dbSince < 36;
          const u = changed ? EASE.out(dbSince / 24) : 1;
          return (
            <g key={k}>
              <rect x={G.db.x + 22} y={y - 31} width={G.db.w - 44} height={62} rx={12} fill={flash > 0.01 || changed ? alpha(vivid ? V.db : COLORS.teal, 0.2 + 0.2 * Math.max(flash, 1 - u)) : vivid ? alpha(V.db, 0.1) : 'none'} stroke={flash > 0.01 ? (vivid ? V.db : COLORS.tealHi) : vivid ? alpha(V.db, 0.6) : COLORS.ink3} strokeWidth={flash > 0.01 ? 5 : 3} />
              <SvgText x={G.db.x + 44} y={y} size={36} weight={600} anchor="start">{k}</SvgText>
              <SvgText x={G.db.x + G.db.w - 44} y={y} size={40} mono weight={700} anchor="end" fill={valC} opacity={u}>{kd.db[k]}</SvgText>
              {changed && <SvgText x={G.db.x + G.db.w - 44} y={y} size={40} mono weight={700} anchor="end" fill={GREY} opacity={1 - u}>{kdPrev.db[k]}</SvgText>}
            </g>
          );
        })}
      </Box>

      {/* database load bar (hook scene): fills as the direct requests pile up, drops once the cache is in; coral only when it is overloaded */}
      {loadV !== null && (() => {
        const bx = G.db.x, by = G.db.y + G.db.h + 52, bw = G.db.w, over = loadV > 0.8;
        const c = over ? COLORS.coral : vivid ? V.db : COLORS.blueSoft;
        return (
          <g opacity={dim('db')}>
            <SvgText x={bx} y={by - 22} size={30} weight={650} anchor="start" fill={COLORS.ink2}>database load</SvgText>
            <rect x={bx} y={by} width={bw} height={30} rx={15} fill={alpha('#ffffff', 0.08)} stroke={alpha(c, 0.7)} strokeWidth={3} />
            <rect x={bx} y={by} width={Math.max(30, bw * loadV)} height={30} rx={15} fill={c} style={vivid ? { filter: `drop-shadow(0 0 12px ${alpha(c, 0.6)})` } : undefined} />
            {over && <SvgText x={bx + bw} y={by - 22} size={30} mono weight={700} anchor="end" fill={COLORS.coral}>slow</SvgText>}
          </g>
        );
      })()}

      {/* timing chips: toy numbers */}
      {timingK > 0.01 && (
        <g opacity={timingK}>
          <Tag x={gapA} y={G.laneOut - 150} text="1 ms" tone="teal" size={34} />
          <Tag x={gapB} y={G.laneOut - 150} text="50 ms" size={34} />
          <SvgText x={960} y={G.cache.y + G.cache.h + 50} size={34} fill={COLORS.ink2} opacity={toyK}>toy numbers</SvgText>
        </g>
      )}

      {/* numbered steps on the arrows */}
      {P.steps.map((s, i) => {
        // not vivid: a later reset starts a new story, the numbers go
        const gone = vivid ? undefined : m.events.find((e) => e.kind === 'reset' && e.at > s.at)?.at;
        const k = ramp(f, s.at, 12, EASE.overshoot) * (gone !== undefined ? 1 - ramp(f, gone, 12, EASE.swift) : 1), p = stepPos[s.edge];
        if (k <= 0.01) return null;
        return <g key={i} opacity={Math.min(1, k * 1.6)} transform={`translate(${p.x} ${p.y}) scale(${0.6 + 0.4 * k})`}><circle r={28} fill={vivid ? V.cache : COLORS.teal} stroke={COLORS.ink} strokeWidth={4} /><SvgText x={0} y={1} size={36} weight={800} fill={COLORS.bg[2]} halo={vivid}>{String(s.no)}</SvgText></g>;
      })}

      {/* counter: hits N / M above the cache box */}
      {!vivid && ctr && ctrK > 0.01 && (() => {
        const cx = G.cache.x + G.cache.w / 2, rk = P.counter!.ratioAt !== undefined ? ramp(f, P.counter!.ratioAt, 16, EASE.out) : 0;
        const pct = ctr.reads > 0 ? Math.round((ctr.hits / ctr.reads) * 100) : 0;
        return (
          <g opacity={ctrK}>
            <g transform={`translate(${cx - 205 * rk} 228) scale(${1 + 0.1 * ctrPulse})`}><SvgText x={0} y={0} size={56} mono weight={750} fill={ctrPulse > 0.05 ? hitC : COLORS.ink}>{`hits ${ctr.hits} / ${ctr.reads}`}</SvgText></g>
            {rk > 0.01 && <SvgText x={cx + 215} y={228} size={52} weight={750} fill={COLORS.tealHi} opacity={rk}>{`hit ratio ${pct}%`}</SvgText>}
          </g>
        );
      })()}
      {vivid && ctr && ctrK > 0.01 && (
        <g opacity={ctrK} transform={`translate(${G.cache.x + G.cache.w / 2} ${G.cache.y - 48}) scale(${1 + 0.1 * ctrPulse}) translate(${-(G.cache.x + G.cache.w / 2)} ${-(G.cache.y - 48)})`}>
          <SvgText x={G.cache.x + G.cache.w / 2} y={G.cache.y - 48} size={50} mono weight={700} fill={ctrPulse > 0.05 ? hitC : COLORS.ink}>{`hits ${ctr.hits} / ${ctr.reads}`}</SvgText>
          <SvgText x={G.cache.x + G.cache.w / 2} y={G.cache.y - 8} size={28} fill={COLORS.ink2}>hits / requests</SvgText>
        </g>
      )}

      {/* TASK-034 (not vivid): write-back's late, dashed way from the cache to the database */}
      {!vivid && ei >= 0 && m.events[ei].kind === 'write' && m.events[ei].mode === 'write_back' && (() => {
        const t = f - m.events[ei].at, k = ramp(t, 46, 12, EASE.out) * (1 - ramp(t, 122, 8, EASE.swift)) * (1 - crashK);
        return k > 0.01 && <g opacity={0.9 * k}><line x1={G.entryX} y1={STOPS_CLEAR.inY} x2={G.db.x - 26} y2={STOPS_CLEAR.inY} stroke={COLORS.blueSoft} strokeWidth={6} strokeDasharray="6 16" strokeLinecap="round" /><Arrow pts={[{ x: G.db.x - 26, y: STOPS_CLEAR.inY }, { x: G.db.x - 10, y: STOPS_CLEAR.inY }]} color={COLORS.blueSoft} w={6} head={22} /></g>;
      })()}
      {/* TASK-034 (not vivid): the way a write takes around the cache, straight to the database */}
      {!vivid && ei >= 0 && m.events[ei].kind === 'write' && m.events[ei].mode !== 'write_back' && (() => {
        const t = f - m.events[ei].at, dur = m.times[ei].dur, k = ramp(t, 0, 8, EASE.out) * (1 - ramp(t, dur - 14, 14, EASE.swift));
        return <Arrow pts={[{ x: G.appX, y: G.laneOut - 14 }, { x: G.appX + 10, y: AROUND_Y }, { x: G.db.x - 60, y: AROUND_Y }, { x: G.db.x - 8, y: G.laneOut - 72 }]} color={COLORS.blueSoft} w={5} head={18} opacity={0.85 * k} />;
      })()}
      {(P.pulses ?? []).map((q, i) => {
        if (f < q.at || f >= q.at + 36) return null;
        const u = ramp(f, q.at, 36, EASE.out), d = 10 + 16 * u;
        const ci = q.key ? L.cur.order.findIndex((o) => o.key === q.key) : -1;
        const r = ci >= 0 ? { x: slotX(n, ci), y: G.slotsY - G.slotH / 2, w: sw, h: G.slotH } : q.part ? G[q.part] : null;
        return r && <rect key={i} x={r.x - d} y={r.y - d} width={r.w + 2 * d} height={r.h + 2 * d} rx={26 + d / 2} fill="none" stroke={COLORS.ink} strokeWidth={6} opacity={Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1)) * 0.9} />;
      })}
      {/* TASK-034: the kitchen words for the steps, landing one by one under the picture */}
      {P.echo && f >= (P.echo.items[0]?.at ?? 0) && (() => {
        const items = P.echo.items, pitch = 250;
        return <g opacity={1 - ramp(f, P.echo.until, 12, EASE.swift)}>{items.map((it, i) => {
          const cx = 930 + (i - (items.length - 1) / 2) * pitch, mid = cx - pitch / 2;
          const k = ramp(f, it.at, 14, EASE.out);
          return k > 0.01 ? <g key={i} opacity={k}>{i > 0 && <Arrow pts={[{ x: mid - 26, y: 872 }, { x: mid + 20, y: 872 }]} color={COLORS.ink3} w={5} head={16} />}<SvgText x={cx} y={872} size={44} weight={700} fill={COLORS.ink}>{it.text}</SvgText></g> : null;
        })}</g>;
      })()}
      {/* the moving request (vivid: a glowing pill with a short trail) */}
      {/* TASK-034: the crash */}
      {crashK > 0.01 && <Tag x={G.cache.x + G.cache.w / 2} y={G.slotsY} text="crashed" size={52} opacity={crashK} />}
      {(crashK < 0.99 ? T?.toks ?? [] : []).map((t0, i) => { const t = crashK > 0 ? { ...t0, opacity: t0.opacity * (1 - crashK) } : t0;
        const w = Math.max(120, t.label.length * 24 + 44);
        const c = vivid ? (t.tone === 'teal' ? V.hit : t.tone === 'grey' ? GREY : '#ffffff') : t.tone === 'teal' ? COLORS.tealHi : t.tone === 'grey' ? GREY : COLORS.ink;
        const glow = vivid ? (t.tone === 'grey' ? GREY : t.tone === 'teal' ? V.hit : V.app) : c;
        const trail = vivid && ei >= 0 ? [1, 2, 3, 4].map((k) => {
          const past = tokensOf(m, ei, f - m.events[ei].at - k * 2.5).toks[i];
          return past ? { x: past.x, y: past.y, o: t.opacity * 0.42 / k } : null;
        }).filter((x): x is { x: number; y: number; o: number } => !!x) : [];
        return (
          <g key={i}>
            {trail.map((q, k) => <rect key={k} x={q.x - w / 2 + 8 * k} y={q.y - 30 + 4 * k} width={w - 16 * k} height={60 - 8 * k} rx={30} fill={alpha(glow, 0.5)} opacity={q.o} />)}
            <g opacity={t.opacity} transform={`translate(${t.x} ${t.y})`}>
              <rect x={-w / 2} y={-30} width={w} height={60} rx={30} fill={vivid ? alpha('#0a1030', 0.95) : COLORS.bg[2]} stroke={c} strokeWidth={5} strokeDasharray={t.dashed ? '10 8' : undefined} style={vivid ? { filter: `drop-shadow(0 0 16px ${alpha(glow, 0.8)})` } : undefined} />
              <SvgText x={0} y={1} size={34} mono weight={700} fill={c}>{t.label}</SvgText>
              {t.sub && <g><rect x={-38} y={36} width={76} height={38} rx={10} fill={COLORS.bg[2]} stroke={GREY} strokeWidth={3.5} /><SvgText x={0} y={56} size={26} mono weight={700} fill={GREY}>{t.sub}</SvgText></g>}
            </g>
          </g>
        );
      })}

      </g>
      {vivid && (P.pills ?? []).map((x, i) => {
        const k = ramp(f, x.at, 14, EASE.overshoot) * (1 - ramp(f, x.until, 12, EASE.swift));
        if (k <= 0.01) return null;
        const w = x.text.length * 27 + (x.icon === 'doc' ? 112 : 64), hc = x.icon === 'doc' ? '#ffd23f' : V.app;
        return (
          <g key={i} opacity={Math.min(1, k * 1.5)} transform={`translate(${1840 - w} ${64 + (1 - k) * -18})`}>
            <rect width={w} height={72} rx={36} fill={alpha(hc, vivid ? 0.24 : 0.12)} stroke={alpha(hc, 0.95)} strokeWidth={3.5} style={vivid ? { filter: `drop-shadow(0 0 16px ${alpha(hc, 0.5)})` } : undefined} />
            {x.icon === 'doc' && <g transform="translate(24 18) scale(1.5)" fill="none" stroke={hc} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h8l4 4v14H6V3zm8 0v4h4M12 11v6m-3-3l3 3 3-3" transform="translate(-4 -3) scale(0.9)" /></g>}
            <SvgText x={x.icon === 'doc' ? 88 + (w - 88 - 28) / 2 : w / 2} y={37} size={36} weight={700} fill="#ffffff">{x.text}</SvgText>
          </g>
        );
      })}
      {reset && <Tag x={960} y={170} text={reset.text ?? 'replay from the start'} opacity={ramp(f, reset.at, 8, EASE.out) * (1 - ramp(f, reset.at + 84, 14, EASE.swift))} size={34} />}
      {note && (() => {
        const k = ramp(f, note.at, 12, EASE.out) * (1 - ramp(f, note.at + note.len - 12, 12, EASE.swift));
        const w = note.text.length * 24 + 64, y = P.echo ? 968 : 915; // below the echo words
        return <g opacity={k}><rect x={960 - w / 2} y={y - 38} width={w} height={76} rx={38} fill={COLORS.bg[2]} stroke={hitC} strokeWidth={5} /><SvgText x={960} y={y + 1} size={42} weight={700}>{note.text}</SvgText></g>;
      })()}
    </svg>
    {!vivid && P.pills && <CornerPills pills={P.pills} />}
    {/* TASK-034: memory tags (bottom band), one at a time */}
    {(P.tags ?? []).map((t, i) => {
      if (f < t.at) return null;
      const out = t.until !== undefined ? 1 - ramp(f, t.until, 12, EASE.swift) : 1;
      return out <= 0.01 ? null : <div key={i} style={{ position: 'absolute', inset: 0, opacity: out }}><TitleStamp text={t.text} at={t.at} accentWord={t.accent?.word} tone={t.accent?.tone ?? 'teal'} place="bottom" underlineAt="accent" /></div>;
    })}
    </>
  );
};
