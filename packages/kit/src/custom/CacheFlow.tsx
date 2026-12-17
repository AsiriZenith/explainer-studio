// CacheFlow — EP03's one fixed picture (TASK-030): App → Cache → Database. The cache is a row of slots (newest on the left), the database a small table, a request is
// one token that travels the arrows. Hit: the token stops at the cache, the card pulses teal. Miss: grey MISS tag, the token goes on to the database and back, the card
// drops into a slot (the oldest slides out grey if the cache is full). Stale / evicted / missed = NEUTRAL GREY, never coral. All state comes from cache/simulate.ts.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { COLORS } from '../theme/tokens';
import { useCrisp } from '../theme/look';
import { Arrow, SvgText } from './zonesShared';
import { COUNT_DELAY, buildCache, cacheWindows, counterAt, layoutAt, staleAt, TRANS, type CacheFlowProps, type CacheModel, type CacheEdge } from './cacheModel';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => cacheWindows(props as unknown as CacheFlowProps);

// geometry of the fixed picture (1920×1080; nothing below y 860)
const G = {
  app: { x: 90, y: 330, w: 300, h: 300 },
  cache: { x: 560, y: 270, w: 700, h: 420 },
  db: { x: 1440, y: 330, w: 390, h: 350 },
  laneOut: 440, laneBack: 530,
  appX: 440, entryX: 650, dbX: 1510,
  slotsY: 500, slotH: 150, gap: 16, pad: 30,
} as const;
const GREY = COLORS.ink2;
const slotW = (n: number) => Math.min(190, Math.floor((G.cache.w - 2 * G.pad - (n - 1) * G.gap) / n));
const slotX = (n: number, i: number) => G.cache.x + (G.cache.w - (n * slotW(n) + (n - 1) * G.gap)) / 2 + i * (slotW(n) + G.gap); // left edge
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const inOut = EASE.smooth;

const Tag: React.FC<{ x: number; y: number; text: string; tone?: 'grey' | 'teal'; opacity?: number; size?: number }> = ({ x, y, text, tone = 'grey', opacity = 1, size = 30 }) => {
  const w = text.length * size * 0.62 + 34, c = tone === 'teal' ? COLORS.tealHi : GREY;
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

/** the token(s) of one event at frame t after it; label = key on the way out, value on the way back */
const tokensOf = (m: CacheModel, ei: number, t: number): { toks: Tok[]; pulseKey?: string; pulse: number; missTag: number; hitTag: number; dbPulse: number; dbKey?: string; mark?: { text: string; k: number; key: string } } => {
  const e = m.events[ei], st = m.sim.states[ei + 1];
  const none = { toks: [] as Tok[], pulse: 0, missTag: 0, hitTag: 0, dbPulse: 0 };
  const fadeOut = (t0: number, t1: number) => 1 - ramp(t, t0, t1 - t0, EASE.swift);
  if (e.kind === 'read') {
    const key = e.key!;
    if (st.hit) {
      const out = along([{ t: 0, x: G.appX, y: G.laneOut }, { t: 18, x: G.entryX, y: G.laneOut }], t);
      const back = along([{ t: 30, x: G.entryX, y: G.laneBack }, { t: 50, x: G.appX, y: G.laneBack }], t);
      const toks: Tok[] = t < 30 ? [{ ...out, label: key, opacity: ramp(t, 0, 6) * (t >= 18 ? 1 : 1), tone: 'ink' }] : [{ ...back, label: st.served ?? '', opacity: fadeOut(46, 52), tone: st.servedStale ? 'grey' : 'teal', sub: st.servedStale ? 'OLD' : undefined }];
      return { ...none, toks, pulseKey: key, pulse: t >= 18 && t < 38 ? Math.sin(Math.PI * (t - 18) / 20) : 0, hitTag: t >= 18 && t < 62 ? ramp(t, 18, 6) * fadeOut(54, 62) : 0 };
    }
    // miss
    const toks: Tok[] = [];
    if (t < 54) toks.push({ ...along([{ t: 0, x: G.appX, y: G.laneOut }, { t: 18, x: G.entryX, y: G.laneOut }, { t: 24, x: G.entryX, y: G.laneOut }, { t: 46, x: G.dbX, y: G.laneOut }], t), label: key, opacity: ramp(t, 0, 6), tone: 'ink' });
    else if (st.served !== null) {
      const p = along([{ t: 54, x: G.dbX, y: G.laneBack }, { t: 76, x: G.entryX, y: G.laneBack }, { t: 78, x: G.entryX, y: G.laneBack }, { t: 98, x: G.appX, y: G.laneBack }], t);
      toks.push({ ...p, label: st.served, opacity: fadeOut(104, 110), tone: 'ink' });
    }
    return { ...none, toks, missTag: t >= 18 && t < 100 ? ramp(t, 18, 6) * fadeOut(90, 100) : 0, dbPulse: t >= 46 && t < 66 ? Math.sin(Math.PI * (t - 46) / 20) : 0, dbKey: key };
  }
  if (e.kind === 'write') {
    const label = `${e.key} ${e.value}`;
    const mode = e.mode;
    if (mode === 'write_through') {
      const toks: Tok[] = t < 44 ? [
        { ...along([{ t: 0, x: G.appX, y: G.laneOut - 20 }, { t: 36, x: G.entryX, y: G.laneOut - 20 }], t), label, opacity: ramp(t, 0, 6) * fadeOut(36, 44), tone: 'ink' },
        { ...along([{ t: 0, x: G.appX, y: G.laneOut + 24 }, { t: 36, x: G.dbX, y: G.laneOut + 24 }], t), label, opacity: ramp(t, 0, 6) * fadeOut(36, 44), tone: 'ink' },
      ] : [];
      return { ...none, toks, dbPulse: t >= 36 && t < 56 ? Math.sin(Math.PI * (t - 36) / 20) : 0, dbKey: e.key, pulseKey: e.key, pulse: t >= 36 && t < 56 ? Math.sin(Math.PI * (t - 36) / 20) : 0 };
    }
    if (mode === 'write_back') {
      const toks: Tok[] = [];
      if (t < 30) toks.push({ ...along([{ t: 0, x: G.appX, y: G.laneOut }, { t: 22, x: G.entryX, y: G.laneOut }], t), label, opacity: ramp(t, 0, 6) * fadeOut(22, 30), tone: 'ink' });
      if (t >= 60) toks.push({ ...along([{ t: 60, x: G.entryX, y: G.laneOut }, { t: 124, x: G.dbX, y: G.laneOut }], t), label, opacity: ramp(t, 60, 8) * fadeOut(122, 130), tone: 'grey', dashed: true });
      return { ...none, toks, pulseKey: e.key, pulse: t >= 22 && t < 42 ? Math.sin(Math.PI * (t - 22) / 20) : 0 };
    }
    // db_only / cache_aside_delete: the write goes straight to the database
    const toks: Tok[] = t < 52 ? [{ ...along([{ t: 0, x: G.appX, y: G.laneOut }, { t: 40, x: G.dbX, y: G.laneOut }], t), label, opacity: ramp(t, 0, 6) * fadeOut(40, 52), tone: 'ink' }] : [];
    return { ...none, toks, dbPulse: t >= 40 && t < 60 ? Math.sin(Math.PI * (t - 40) / 20) : 0, dbKey: e.key, ...(mode === 'cache_aside_delete' ? { mark: { text: 'deleted', k: ramp(t, 52, 8) * fadeOut(86, 90), key: e.key! } } : {}) };
  }
  if (e.kind === 'expire') return { ...none, mark: { text: 'expired', k: ramp(t, 0, 8) * fadeOut(20, 24), key: e.key! } };
  return none;
};

export const CacheFlow: React.FC<{ sceneFrames: number; props: Record<string, unknown> }> = ({ props }) => {
  const f = useCurrentFrame();
  const crisp = useCrisp();
  const m = React.useMemo(() => buildCache(props as unknown as CacheFlowProps), [props]);
  const P = m.props;
  const n = P.slots, sw = slotW(n);
  const L = layoutAt(m, f);
  const stale = staleAt(m, f);
  const kd = m.sim.states[m.dbFrames.filter((t) => t <= f).length];
  const kdPrev = m.sim.states[Math.max(0, m.dbFrames.filter((t) => t <= f).length - 1)];
  const dbSince = (() => { const k = m.dbFrames.filter((t) => t <= f).length; return k > 0 ? f - m.dbFrames[k - 1] : Infinity; })();
  const dbKeys = Object.keys(P.db);

  // which event is animating now
  const ei = m.events.findIndex((e, i) => f >= e.at && f < e.at + m.times[i].dur);
  const T = ei >= 0 ? tokensOf(m, ei, f - m.events[ei].at) : null;

  // focus: the part named by the latest `focus` entry is full strength, the rest is dimmed
  const foc = [...P.focus].filter((x) => f >= x.at).pop();
  const dim = (part: 'app' | 'cache' | 'db') => (!foc || foc.part === 'all' || foc.part === part ? 1 : 1 - 0.38 * ramp(f, foc.at, 14, EASE.out));
  const boxStroke = COLORS.blueSoft;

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

  const note = P.notes.find((x) => f >= x.at && f < x.at + x.len);
  const ttlCard = P.ttl && f >= P.ttl.at && f <= P.ttl.until ? L.cards.find((c) => c.key === P.ttl!.key && c.to !== null) : undefined;
  const stepPos: Record<CacheEdge, { x: number; y: number }> = { app_cache: { x: 475, y: 395 }, cache_db: { x: 1350, y: 395 }, db_cache: { x: 1350, y: 585 }, cache_app: { x: 475, y: 585 } };
  const reset = m.events.find((e) => e.kind === 'reset' && f >= e.at && f < e.at + 100);

  const Box: React.FC<{ b: { x: number; y: number; w: number; h: number }; title: string; op: number; children?: React.ReactNode }> = ({ b, title, op, children }) => (
    <g opacity={op}>
      <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={26} fill={alpha(COLORS.surface, crisp ? 0.92 : 0.7)} stroke={boxStroke} strokeWidth={5} />
      <SvgText x={b.x + 28} y={b.y + 44} size={44} weight={700} anchor="start">{title}</SvgText>
      {children}
    </g>
  );

  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <g transform="translate(0 70)">
      {/* arrows (two lanes: out on top, back below) */}
      <g opacity={0.85}>
        <Arrow pts={[{ x: G.app.x + G.app.w + 10, y: G.laneOut }, { x: G.cache.x - 12, y: G.laneOut }]} color={COLORS.blueSoft} w={5} head={18} />
        <Arrow pts={[{ x: G.cache.x - 12, y: G.laneBack }, { x: G.app.x + G.app.w + 10, y: G.laneBack }]} color={COLORS.blueSoft} w={5} head={18} />
        <Arrow pts={[{ x: G.cache.x + G.cache.w + 10, y: G.laneOut }, { x: G.db.x - 12, y: G.laneOut }]} color={COLORS.blueSoft} w={5} head={18} />
        <Arrow pts={[{ x: G.db.x - 12, y: G.laneBack }, { x: G.cache.x + G.cache.w + 10, y: G.laneBack }]} color={COLORS.blueSoft} w={5} head={18} />
      </g>

      <Box b={G.app} title="App" op={dim('app')}>
        <SvgText x={G.app.x + G.app.w / 2} y={G.app.y + 170} size={34} fill={COLORS.ink2}>shoppers</SvgText>
      </Box>

      <Box b={G.cache} title="Cache" op={dim('cache')}>
        {Array.from({ length: n }, (_, i) => <rect key={i} x={slotX(n, i)} y={G.slotsY - G.slotH / 2} width={sw} height={G.slotH} rx={18} fill="none" stroke={COLORS.ink3} strokeWidth={4} strokeDasharray="14 12" />)}
        {L.cards.map((c) => {
          const t0 = initAt(c.key);
          const born = t0 === undefined || L.stateIdx > 0 ? 1 : ramp(f, t0, 16, EASE.out);
          if (born <= 0.01) return null;
          const enter = c.from === null ? EASE.out(L.u) : 1; // a new card drops in from above
          const leave = c.to === null ? L.leaveU : 0;
          const x = c.to === null ? slotX(n, c.from ?? 0) + (c.evicted ? 170 * EASE.smooth(Math.min(1, leave * 1.6)) : 0) : cardXY(c.to, L.u, c.from);
          const y = G.slotsY - G.slotH / 2 + (c.from === null ? -70 * (1 - enter) : 0);
          const op = born * (c.to === null ? 1 - leave : c.from === null ? enter : 1);
          const pulse = T && T.pulseKey === c.key && c.to !== null ? T.pulse : 0;
          const grey = c.to === null || (stale.some((s) => s.key === c.key) && c.to !== null);
          const old = stale.find((s) => s.key === c.key);
          const oldK = old && c.to !== null ? ramp(f, old.since + 14, 10, EASE.out) : 0;
          const out = c.to === null;
          const fresh = c.prevValue !== undefined ? EASE.out(L.u) : 1;
          return (
            <g key={c.key} opacity={op} transform={`translate(${x} ${y}) translate(${sw / 2} ${G.slotH / 2}) scale(${1 + 0.07 * pulse}) translate(${-sw / 2} ${-G.slotH / 2})`}>
              <rect width={sw} height={G.slotH} rx={18} fill={out ? COLORS.bg[2] : alpha(COLORS.surface2, 1)} stroke={pulse > 0.01 ? COLORS.tealHi : out || (grey && oldK > 0.3) ? GREY : COLORS.ink} strokeWidth={pulse > 0.01 ? 6 : 5} />
              <SvgText x={sw / 2} y={44} size={sw < 150 ? 32 : 38} weight={700} fill={out ? GREY : COLORS.ink}>{c.key}</SvgText>
              <SvgText x={sw / 2} y={96} size={sw < 150 ? 36 : 44} mono weight={700} fill={out || oldK > 0.3 ? GREY : COLORS.tealHi} opacity={c.prevValue !== undefined ? fresh : 1}>{c.value}</SvgText>
              {c.prevValue !== undefined && <SvgText x={sw / 2} y={96} size={sw < 150 ? 36 : 44} mono weight={700} fill={GREY} opacity={1 - fresh}>{c.prevValue}</SvgText>}
              {oldK > 0 && <g opacity={oldK}><rect x={sw / 2 - 52} y={G.slotH - 6} width={104} height={44} rx={12} fill={COLORS.bg[2]} stroke={GREY} strokeWidth={4} /><SvgText x={sw / 2} y={G.slotH + 16} size={30} mono weight={700} fill={GREY}>OLD</SvgText></g>}
              {out && c.evicted && <SvgText x={sw / 2} y={G.slotH + 30} size={30} mono weight={700} fill={GREY} opacity={1 - leave * 0.5}>evicted</SvgText>}
            </g>
          );
        })}
        {/* ttl ring: a thin outline that empties over the entry's time to live */}
        {ttlCard && P.ttl && (() => {
          const idx = ttlCard.to as number, left = 1 - Math.min(1, (f - P.ttl.at) / Math.max(1, P.ttl.until - P.ttl.at));
          return <g opacity={ramp(f, P.ttl.at, 10, EASE.out)}><rect x={slotX(n, idx) - 11} y={G.slotsY - G.slotH / 2 - 11} width={sw + 22} height={G.slotH + 22} rx={26} fill="none" stroke={COLORS.tealHi} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={`${Math.max(0.001, left)} 1`} /></g>;
        })()}
        {/* LRU pointer under the last card */}
        {ptrK > 0.01 && L.cur.order.length > 0 && (
          <g opacity={ptrK}>
            <polygon points={`${ptrX},${G.slotsY + G.slotH / 2 + 30} ${ptrX - 17},${G.slotsY + G.slotH / 2 + 56} ${ptrX + 17},${G.slotsY + G.slotH / 2 + 56}`} fill={COLORS.tealHi} />
            <SvgText x={ptrX} y={G.slotsY + G.slotH / 2 + 84} size={36} mono weight={700} fill={COLORS.tealHi}>LRU</SvgText>
          </g>
        )}
        {full > 0.01 && <Tag x={G.cache.x + G.cache.w - 90} y={G.cache.y + 44} text="full" opacity={full} />}
        {T && T.missTag > 0.01 && <Tag x={G.cache.x + G.cache.w - 100} y={G.cache.y + 44} text="MISS" opacity={T.missTag} />}
        {T && T.hitTag > 0.01 && <Tag x={G.cache.x + G.cache.w - 100} y={G.cache.y + 44} text="HIT" tone="teal" opacity={T.hitTag} />}
        {T?.mark && T.mark.k > 0.01 && (() => { const c = L.cards.find((x) => x.key === T.mark!.key) ?? L.prev.order.map((e, i) => ({ to: i, from: i, key: e.key })).find((x) => x.key === T.mark!.key); const i = c ? (c.from ?? 0) : 0; return <Tag x={slotX(n, i) + sw / 2} y={G.slotsY + G.slotH / 2 + 40} text={T.mark.text} opacity={T.mark.k} />; })()}
      </Box>

      <Box b={G.db} title="Database" op={dim('db')}>
        {dbKeys.map((k, i) => {
          const y = G.db.y + 108 + i * 62;
          const flash = T && T.dbKey === k ? T.dbPulse : 0;
          const changed = kd.db[k] !== kdPrev.db[k] && dbSince < 36;
          const u = changed ? EASE.out(dbSince / 24) : 1;
          return (
            <g key={k}>
              <rect x={G.db.x + 22} y={y - 28} width={G.db.w - 44} height={56} rx={12} fill={flash > 0.01 || changed ? alpha(COLORS.teal, 0.2 + 0.2 * Math.max(flash, 1 - u)) : 'none'} stroke={flash > 0.01 ? COLORS.tealHi : COLORS.ink3} strokeWidth={flash > 0.01 ? 5 : 3} />
              <SvgText x={G.db.x + 44} y={y} size={36} weight={600} anchor="start">{k}</SvgText>
              <SvgText x={G.db.x + G.db.w - 44} y={y} size={40} mono weight={700} anchor="end" fill={COLORS.tealHi} opacity={u}>{kd.db[k]}</SvgText>
              {changed && <SvgText x={G.db.x + G.db.w - 44} y={y} size={40} mono weight={700} anchor="end" fill={GREY} opacity={1 - u}>{kdPrev.db[k]}</SvgText>}
            </g>
          );
        })}
      </Box>

      {/* timing chips: toy numbers */}
      {timingK > 0.01 && (
        <g opacity={timingK}>
          <Tag x={475} y={345} text="1 ms" tone="teal" size={34} />
          <Tag x={1350} y={345} text="50 ms" size={34} />
          <SvgText x={960} y={725} size={34} fill={COLORS.ink2} opacity={toyK}>toy numbers</SvgText>
        </g>
      )}

      {/* numbered steps on the arrows */}
      {P.steps.map((s, i) => {
        const k = ramp(f, s.at, 12, EASE.overshoot), p = stepPos[s.edge];
        if (k <= 0.01) return null;
        return <g key={i} opacity={Math.min(1, k * 1.6)} transform={`translate(${p.x} ${p.y}) scale(${0.6 + 0.4 * k})`}><circle r={28} fill={COLORS.teal} stroke={COLORS.ink} strokeWidth={4} /><SvgText x={0} y={1} size={36} weight={800} fill={COLORS.bg[2]}>{String(s.no)}</SvgText></g>;
      })}

      {/* counter: hits N / M above the cache box */}
      {ctr && ctrK > 0.01 && (
        <g opacity={ctrK} transform={`translate(${G.cache.x + G.cache.w / 2} 222) scale(${1 + 0.1 * ctrPulse}) translate(${-(G.cache.x + G.cache.w / 2)} -222)`}>
          <SvgText x={G.cache.x + G.cache.w / 2} y={222} size={50} mono weight={700} fill={ctrPulse > 0.05 ? COLORS.tealHi : COLORS.ink}>{`hits ${ctr.hits} / ${ctr.reads}`}</SvgText>
          <SvgText x={G.cache.x + G.cache.w / 2} y={262} size={28} fill={COLORS.ink2}>hits / requests</SvgText>
        </g>
      )}

      {/* the moving request */}
      {T?.toks.map((t, i) => {
        const w = Math.max(120, t.label.length * 24 + 44);
        const c = t.tone === 'teal' ? COLORS.tealHi : t.tone === 'grey' ? GREY : COLORS.ink;
        return (
          <g key={i} opacity={t.opacity} transform={`translate(${t.x} ${t.y})`}>
            <rect x={-w / 2} y={-30} width={w} height={60} rx={30} fill={COLORS.bg[2]} stroke={c} strokeWidth={5} strokeDasharray={t.dashed ? '10 8' : undefined} />
            <SvgText x={0} y={1} size={34} mono weight={700} fill={c}>{t.label}</SvgText>
            {t.sub && <g><rect x={-38} y={36} width={76} height={38} rx={10} fill={COLORS.bg[2]} stroke={GREY} strokeWidth={3.5} /><SvgText x={0} y={56} size={26} mono weight={700} fill={GREY}>{t.sub}</SvgText></g>}
          </g>
        );
      })}

      </g>
      {reset && <Tag x={960} y={176} text="replay from the start" opacity={ramp(f, reset.at, 8, EASE.out) * (1 - ramp(f, reset.at + 84, 14, EASE.swift))} size={34} />}
      {note && (() => {
        const k = ramp(f, note.at, 12, EASE.out) * (1 - ramp(f, note.at + note.len - 12, 12, EASE.swift));
        const w = note.text.length * 24 + 64;
        return <g opacity={k}><rect x={960 - w / 2} y={820 - 38} width={w} height={76} rx={38} fill={COLORS.bg[2]} stroke={COLORS.tealHi} strokeWidth={5} /><SvgText x={960} y={821} size={42} weight={700}>{note.text}</SvgText></g>;
      })()}
    </svg>
  );
};
