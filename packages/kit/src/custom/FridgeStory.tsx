// FridgeStory (TASK-034, EP03 v2) — the kitchen picture: the fridge at home (cache) and the store down the road (database). Flat line shapes, no people.
//   hook    (S01): the database price flips, the shopper's page keeps the old one through a refresh; last line: a fridge glows in.
//   trip    (S03): home, fridge and store on one line; a dot makes the long trip, then the short one; the names change (store → Database, fridge → Cache).
//   shelves (S10): a 3-shelf fridge is full, a new item waits, the longest-untouched one leaves; the shelves become 3 cache slots (CacheFlow's box).
//   cards + rush (S12): three small cards; then everyone rushes to the store / database (coral = overload), then one goes and the others wait.
// Same colours as CacheFlow in crisp: teal = fridge / cache, blue = store / database, neutral = home / app. All timing and order: fridgeModel.ts.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { COLORS } from '../theme/tokens';
import { TitleStamp } from '../stamp/TitleStamp';
import { CornerPills } from '../pills/CornerPills';
import { Arrow, SvgText } from './zonesShared';
import {
  FIX_TRIP, SHELF_IN, SHELF_LEAVE, fridgeWindows, rushLoad, rushStocked, stockedAt, tripAt, tripFrames,
  type FridgeCards, type FridgeHook, type FridgePart, type FridgeRush, type FridgeShelves, type FridgeStoryProps, type FridgeTrip, type Rename,
} from './fridgeModel';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => fridgeWindows(props as unknown as FridgeStoryProps);

const HOME = COLORS.ink2, FRIDGE = COLORS.teal, STORE = COLORS.blueSoft;
const PART_COLOR: Record<FridgePart, string> = { home: HOME, fridge: FRIDGE, store: STORE };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mixHex = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) + (((pb >> s) & 255) - ((pa >> s) & 255)) * t);
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`;
};
const L = { strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const box = (c: string, w = 5) => ({ fill: alpha(c, 0.13), stroke: c, strokeWidth: w, ...L });

// ── shapes (origin = middle of the ground line under the shape) ──────────────────────────────────────────
const Home: React.FC<{ c?: string }> = ({ c = HOME }) => (
  <g>
    <path d="M-105 0 V-135 H105 V0 Z" {...box(c)} />
    <path d="M-135 -130 L0 -235 L135 -130" fill="none" stroke={c} strokeWidth={7} {...L} />
    <path d="M-28 0 V-78 H28 V0" fill={alpha(c, 0.2)} stroke={c} strokeWidth={5} {...L} />
    <rect x={52} y={-106} width={36} height={36} rx={4} fill={alpha(c, 0.3)} stroke={c} strokeWidth={4} />
  </g>
);
const FRIDGE_W = 190, FRIDGE_H = 330;
const Fridge: React.FC<{ c?: string; children?: React.ReactNode }> = ({ c = FRIDGE, children }) => (
  <g>
    <rect x={-FRIDGE_W / 2} y={-FRIDGE_H} width={FRIDGE_W} height={FRIDGE_H - 10} rx={24} {...box(c)} />
    <line x1={-FRIDGE_W / 2} y1={-222} x2={FRIDGE_W / 2} y2={-222} stroke={c} strokeWidth={5} />
    <path d="M-66 -292 V-252 M-66 -190 V-120" stroke={c} strokeWidth={9} {...L} />
    <path d="M-66 -8 V2 M66 -8 V2" stroke={c} strokeWidth={9} {...L} />
    {children}
  </g>
);
const Store: React.FC<{ c?: string }> = ({ c = STORE }) => (
  <g>
    <path d="M-155 0 V-170 H155 V0 Z" {...box(c)} />
    <path d="M-172 -170 L-150 -235 H150 L172 -170 Z" fill={alpha(c, 0.28)} stroke={c} strokeWidth={5} {...L} />
    <path d={`M-172 -170 ${[0, 1, 2, 3].map(() => 'q43 46 86 0').join(' ')}`} fill={alpha(c, 0.28)} stroke={c} strokeWidth={5} {...L} />
    <path d="M62 0 V-96 H122 V0" fill={alpha(c, 0.22)} stroke={c} strokeWidth={5} {...L} />
    <rect x={-124} y={-100} width={150} height={62} rx={6} fill={alpha(c, 0.22)} stroke={c} strokeWidth={4} />
  </g>
);
/** a milk carton, or (in the app's world) a small copy card; origin = centre */
const Carton: React.FC<{ s?: number; copy?: number; dashed?: boolean }> = ({ s = 1, copy = 0, dashed }) => (
  <g transform={`scale(${s})`}>
    {copy < 0.99 && <g opacity={1 - copy}><path d="M-22 34 V-14 L-10 -36 H10 L22 -14 V34 Z M-22 -14 H22" fill={dashed ? 'none' : COLORS.ink} stroke={dashed ? COLORS.ink3 : COLORS.ink} strokeWidth={4} strokeDasharray={dashed ? '8 8' : undefined} {...L} />{!dashed && <path d="M-22 4 H22 V20 H-22 Z" fill={COLORS.blueSoft} />}</g>}
    {copy > 0.01 && <g opacity={copy}><rect x={-34} y={-24} width={68} height={48} rx={9} fill={dashed ? 'none' : COLORS.ink} stroke={dashed ? COLORS.ink3 : COLORS.ink} strokeWidth={4} strokeDasharray={dashed ? '8 8' : undefined} />{!dashed && <path d="M-18 -6 H18 M-18 8 H6" stroke={COLORS.bg[2]} strokeWidth={6} {...L} />}</g>}
  </g>
);

/** a part's name; it changes (kitchen word → app word) with a short upward swap */
const Name: React.FC<{ x: number; y: number; text: string; to?: { text: string; at: number }; f: number; color: string; size?: number }> = ({ x, y, text, to, f, color, size = 46 }) => {
  const k = to && f >= to.at ? ramp(f, to.at, 18, EASE.out) : 0;
  return (
    <g>
      {k < 0.99 && <SvgText x={x} y={y - 26 * k} size={size} weight={750} opacity={1 - k}>{text}</SvgText>}
      {k > 0.01 && <SvgText x={x} y={y + 26 * (1 - k)} size={size} weight={800} fill={mixHex(COLORS.ink, color, 0.55)} opacity={k}>{to!.text}</SvgText>}
    </g>
  );
};
const Glow: React.FC<{ x: number; y: number; r: number; k: number; color: string }> = ({ x, y, r, k, color }) => (k <= 0.01 ? null : (
  <g opacity={k}>{[1, 0.78, 0.56].map((q, i) => <circle key={i} cx={x} cy={y} r={r * q} fill={alpha(color, 0.07)} />)}</g>
));

// ── S03 trip ─────────────────────────────────────────────────────────────────────────────────────────────
export const TRIP = { ground: 690, lane: 746, x: { home: 270, fridge: 610, store: 1580 }, nameY: { home: 402, fridge: 306, store: 402 } } as const;
const Trip: React.FC<{ t: FridgeTrip; f: number }> = ({ t, f }) => {
  const g = TRIP.ground;
  const at: Record<FridgePart, number> = { home: t.homeAt, fridge: t.fridgeAt, store: t.storeAt };
  const app = t.rename.home ? ramp(f, t.rename.home.at, 18, EASE.out) : 0;
  const cur = t.trips.find((x) => f >= x.at && f <= x.at + tripFrames(x.kind));
  const p = cur ? tripAt(cur.kind, f - cur.at) : null;
  const px = p ? lerp(TRIP.x[p.a], TRIP.x[p.b], EASE.smooth(p.u)) : 0;
  const stocked = stockedAt(t);
  const far = cur ? TRIP.x[cur.kind === 'fridge' ? 'fridge' : 'store'] : 0;
  const cost = (c: { text: string; at: number }, to: number, y: number, color: string) => {
    const k = ramp(f, c.at, 20, EASE.out);
    if (k <= 0.01) return null;
    const a = TRIP.x.home, b = lerp(a, to, k), half = c.text.length * 17.5 + 22; // the line leaves a gap for the number
    return (
      <g opacity={Math.min(1, k * 2)}>
        <path d={`M${a} ${y - 16} V${y + 16} M${a} ${y} H${Math.min(b, (a + to) / 2 - half)} M${b} ${y - 16} V${y + 16}${b > (a + to) / 2 + half ? ` M${(a + to) / 2 + half} ${y} H${b}` : ''}`} stroke={color} strokeWidth={6} {...L} fill="none" />
        <SvgText x={(a + to) / 2} y={y} size={58} mono weight={800} fill={mixHex(COLORS.ink, color, 0.45)}>{c.text}</SvgText>
      </g>
    );
  };
  return (
    <g>
      <line x1={90} y1={g + 4} x2={90 + 1740 * ramp(f, t.homeAt, 30, EASE.out)} y2={g + 4} stroke={alpha(COLORS.ink3, 0.7)} strokeWidth={5} strokeLinecap="round" />
      {(['home', 'fridge', 'store'] as const).map((part) => {
        const k = ramp(f, at[part], 18, EASE.overshoot);
        if (f < at[part]) return null;
        const gl = Math.max(0, ...t.glow.filter((q) => q.part === part && f >= q.at).map((q) => ramp(f, q.at, 12, EASE.out) * (1 - ramp(f, q.at + 34, 26, EASE.swift))));
        const Shape = part === 'home' ? Home : part === 'store' ? Store : Fridge;
        const words = { home: 'Home', fridge: 'Fridge', store: 'Store' };
        return (
          <g key={part} opacity={Math.min(1, k * 1.4)}>
            <Glow x={TRIP.x[part]} y={g - 130} r={250} k={gl} color={PART_COLOR[part]} />
            <g transform={`translate(${TRIP.x[part]} ${g}) scale(${(0.86 + 0.14 * k) * (1 + 0.05 * gl)})`}>
              <Shape />
              {part === 'fridge' && f >= stocked && <g transform="translate(18 -112)"><Carton s={1.25 * ramp(f, stocked, 14, EASE.overshoot)} copy={app} /></g>}
            </g>
            <Name x={TRIP.x[part]} y={TRIP.nameY[part]} text={words[part]} to={t.rename[part]} f={f} color={PART_COLOR[part]} />
          </g>
        );
      })}
      {/* the trip: its track, then the dot (and what it carries home) */}
      {cur && p && (
        <g>
          <line x1={TRIP.x.home} y1={TRIP.lane} x2={far} y2={TRIP.lane} stroke={cur.kind === 'fridge' ? FRIDGE : STORE} strokeWidth={6} strokeDasharray="4 18" strokeLinecap="round" opacity={0.8} />
          <circle cx={px} cy={TRIP.lane} r={24} fill={COLORS.ink} />
          {p.carrying && <g transform={`translate(${px} ${TRIP.lane - 66})`}><Carton s={0.95} copy={app} /></g>}
        </g>
      )}
      {t.costs && (
        <g>
          {cost(t.costs.store, TRIP.x.store, 926, STORE)}
          {cost(t.costs.fridge, TRIP.x.fridge, 836, FRIDGE)}
          <SvgText x={1580} y={992} size={36} fill={COLORS.ink2} weight={650} opacity={ramp(f, t.costs.toyAt, 16, EASE.out)}>toy numbers</SvgText>
        </g>
      )}
    </g>
  );
};

// ── S01 hook ─────────────────────────────────────────────────────────────────────────────────────────────
const SHOE = 'M-92 34 H86 Q98 34 96 18 Q92 -2 60 -8 Q30 -14 10 -44 Q-6 -34 -22 -36 L-34 -52 Q-58 -40 -88 -46 Q-100 -6 -92 34 Z M-96 12 H94 M-4 -20 L12 -32 M12 -6 L28 -18';
const HK = { db: { x: 150, y: 270, w: 640, h: 470 }, pg: { x: 1010, y: 190, w: 740, h: 640 } } as const;
const Hook: React.FC<{ h: FridgeHook; f: number }> = ({ h, f }) => {
  const kD = ramp(f, h.dbAt, 18, EASE.out), kP = ramp(f, h.pageAt, 18, EASE.out), ch = ramp(f, h.changeAt, 20, EASE.smooth), sv = ramp(f, h.savedAt, 16, EASE.overshoot);
  const fr = h.fridgeAt !== undefined ? ramp(f, h.fridgeAt, 26, EASE.out) : 0;
  const rf = [...h.refreshAt].filter((a) => f >= a).pop();
  const ru = rf !== undefined ? ramp(f, rf, 26, EASE.smooth) : 0;
  const blink = rf !== undefined && ru < 1 ? 1 - 0.85 * Math.sin(Math.PI * ru) : 1;
  const land = rf !== undefined ? ramp(f, rf + 24, 26, EASE.out) : 0;
  // the database starts in the middle and makes room when the page comes in
  const mv = ramp(f, h.pageAt, 24, EASE.smooth), dbShift = (960 - HK.db.x - HK.db.w / 2) * (1 - mv);
  const cmp = h.compareAt !== undefined ? ramp(f, h.compareAt, 18, EASE.overshoot) : 0, cmpU = h.compareAt !== undefined ? ramp(f, h.compareAt, 40, EASE.out) : 0;
  const dy = HK.db.y + 270, { db, pg } = HK, pcx = pg.x + pg.w / 2;
  return (
    <g>
      <g opacity={1 - 0.94 * fr}>
        {/* the shop's database */}
        <g opacity={kD} transform={`translate(${dbShift} ${24 * (1 - kD)})`}>
          <rect x={db.x} y={db.y} width={db.w} height={db.h} rx={28} {...box(STORE)} />
          <SvgText x={db.x + 40} y={db.y + 66} size={46} weight={750} anchor="start" halo={false}>Shop database</SvgText>
          <g transform={`translate(${db.x + db.w - 100} ${db.y + 34}) scale(2.7)`} fill="none" stroke={STORE} strokeWidth={1.8} {...L}><ellipse cx={12} cy={5} rx={8} ry={3} /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.300 8-3V5" /><path d="M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3" /></g>
          <rect x={db.x + 40} y={dy - 82} width={db.w - 80} height={164} rx={18} fill={alpha(COLORS.bg[2], 0.7)} stroke={alpha(STORE, 0.8)} strokeWidth={4} />
          <SvgText x={db.x + 84} y={dy} size={60} weight={700} anchor="start" halo={false}>{h.item}</SvgText>
          <SvgText x={db.x + db.w - 84} y={dy - 34 * ch} size={92} mono weight={800} anchor="end" opacity={1 - ch} halo={false}>{h.from}</SvgText>
          <SvgText x={db.x + db.w - 84} y={dy + 34 * (1 - ch)} size={92} mono weight={800} anchor="end" fill={COLORS.tealHi} opacity={ch} halo={false}>{h.to}</SvgText>
          {sv > 0.01 && <g opacity={Math.min(1, sv * 1.4)} transform={`translate(${db.x + db.w / 2} ${dy + 142}) scale(${0.7 + 0.3 * sv})`}><path d="M-96 2 l14 15 28 -32" fill="none" stroke={COLORS.tealHi} strokeWidth={8} {...L} /><SvgText x={-32} y={0} size={48} weight={750} anchor="start" fill={COLORS.tealHi} halo={false}>saved</SvgText></g>}
        </g>
        {/* the shopper's page */}
        <g opacity={kP} transform={`translate(${40 * (1 - kP)} 0)`}>
          <rect x={pg.x} y={pg.y} width={pg.w} height={pg.h} rx={28} {...box(HOME)} />
          <line x1={pg.x} y1={pg.y + 88} x2={pg.x + pg.w} y2={pg.y + 88} stroke={HOME} strokeWidth={4} />
          {[0, 1, 2].map((i) => <circle key={i} cx={pg.x + 46 + i * 36} cy={pg.y + 44} r={10} fill={alpha(HOME, 0.7)} />)}
          <SvgText x={pcx} y={pg.y + 45} size={36} weight={650} fill={COLORS.ink2} halo={false}>{"a shopper's page"}</SvgText>
          <g transform={`translate(${pg.x + pg.w - 56} ${pg.y + 44}) rotate(${360 * ru})`} opacity={rf !== undefined ? 1 : 0.6}><path d="M17 -11 A20 20 0 1 0 20 4" fill="none" stroke={COLORS.ink} strokeWidth={6} {...L} /><path d="M22 -22 V-8 H8" fill="none" stroke={COLORS.ink} strokeWidth={6} {...L} /></g>
          <g opacity={blink}>
            <g transform={`translate(${pcx} ${pg.y + 240}) scale(1.75)`}><path d={SHOE} fill={alpha(COLORS.ink, 0.1)} stroke={COLORS.ink} strokeWidth={3.4} {...L} /></g>
            <SvgText x={pcx} y={pg.y + 392} size={48} weight={700} fill={COLORS.ink2} halo={false}>{h.item}</SvgText>
            {land > 0 && land < 1 && <rect x={pcx - 170 - 24 * land} y={pg.y + 424 - 24 * land} width={340 + 48 * land} height={150 + 48 * land} rx={34} fill="none" stroke={COLORS.ink} strokeWidth={5} opacity={1 - land} />}
            <SvgText x={pcx} y={pg.y + 502} size={124} mono weight={800} halo={false}>{h.from}</SvgText>
          </g>
        </g>
      </g>
      {cmp > 0.01 && (
        <g opacity={1 - fr}>
          <g transform={`translate(900 ${dy}) scale(${0.6 + 0.4 * cmp})`} opacity={Math.min(1, cmp * 1.4)}><SvgText x={0} y={0} size={130} weight={800}>≠</SvgText></g>
          {cmpU < 1 && [{ x: db.x + db.w - 180, y: dy, w: 250, h: 130 }, { x: pcx, y: pg.y + 502, w: 330, h: 150 }].map((r, i) => <rect key={i} x={r.x - r.w / 2 - 20 * cmpU} y={r.y - r.h / 2 - 20 * cmpU} width={r.w + 40 * cmpU} height={r.h + 40 * cmpU} rx={30} fill="none" stroke={COLORS.ink} strokeWidth={6} opacity={1 - cmpU} />)}
        </g>
      )}
      {fr > 0.01 && (
        <g opacity={fr}>
          <Glow x={960} y={500} r={430} k={fr} color={FRIDGE} />
          <g transform={`translate(960 ${800 + 30 * (1 - fr)}) scale(1.8)`}><Fridge /></g>
        </g>
      )}
    </g>
  );
};

// ── S10 shelves → slots ──────────────────────────────────────────────────────────────────────────────────
type R4 = { x: number; y: number; w: number; h: number };
const mixR = (a: R4, b: R4, t: number): R4 => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) });
const SH = { box: { x: 600, y: 150, w: 720, h: 700 }, cache: { x: 540, y: 290, w: 780, h: 510 } } as const;
const shelfR = (i: number): R4 => ({ x: 640, y: 262 + i * 192, w: 640, h: 150 });
const slotR = (i: number): R4 => ({ x: 614 + i * 216, y: 485, w: 200, h: 170 }); // = CacheFlow's 3 slots
const Shelves: React.FC<{ s: FridgeShelves; f: number }> = ({ s, f }) => {
  const c = s.cache;
  const m = c ? ramp(f, c.at, 30, EASE.smooth) : 0;
  const b = mixR(SH.box, SH.cache, m), k = ramp(f, s.at, 18, EASE.out);
  const cell = (i: number) => mixR(shelfR(i), slotR(i), m);
  const old = ramp(f, s.oldestAt, 18, EASE.out), lv = ramp(f, s.leaveAt, SHELF_LEAVE, EASE.swift), inn = ramp(f, s.leaveAt + SHELF_LEAVE - 6, SHELF_IN, EASE.smooth);
  const n = s.items.length;
  const Card: React.FC<{ r: R4; text: string; note?: string; grey?: number; op?: number; row: boolean }> = ({ r, text, note, grey = 0, op = 1, row }) => (
    <g opacity={op}>
      <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={20} fill={mixHex(COLORS.surface2, COLORS.bg[1], grey)} stroke={mixHex(COLORS.ink, COLORS.ink3, grey)} strokeWidth={5} />
      <SvgText x={row ? r.x + 40 : r.x + r.w / 2} y={r.y + r.h / 2} size={row ? 54 : 50} weight={750} anchor={row ? 'start' : 'middle'} fill={mixHex(COLORS.ink, COLORS.ink2, grey)} halo={false}>{text}</SvgText>
      {row && note && <SvgText x={r.x + r.w - 36} y={r.y + r.h / 2} size={38} weight={650} anchor="end" fill={COLORS.ink2} halo={false}>{note}</SvgText>}
    </g>
  );
  const wait = shelfR(1);
  const nk = ramp(f, s.newcomer.at, 18, EASE.out);
  const cl = c ? ramp(f, c.leaveAt, SHELF_LEAVE, EASE.swift) : 0, ci = c ? ramp(f, c.leaveAt + SHELF_LEAVE - 6, SHELF_IN, EASE.smooth) : 0;
  const cn = c ? ramp(f, c.newcomerAt, 18, EASE.out) : 0;
  return (
    <g opacity={k}>
      <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={lerp(36, 26, m)} {...box(FRIDGE)} />
      {m < 0.99 && <g opacity={1 - m}><SvgText x={b.x + 40} y={206} size={50} weight={750} anchor="start" halo={false}>Fridge</SvgText><path d={`M${b.x + b.w + 16} 330 V480`} stroke={FRIDGE} strokeWidth={12} {...L} /></g>}
      {m > 0.01 && <SvgText x={b.x + 28} y={b.y + 52} size={46} weight={750} anchor="start" halo={false} opacity={m}>Cache</SvgText>}
      {/* shelf boards / empty slots */}
      {s.items.map((_, i) => { const r = cell(i); return (
        <g key={i}>
          {m < 0.99 && <line x1={625} y1={r.y + r.h + 14} x2={1295} y2={r.y + r.h + 14} stroke={FRIDGE} strokeWidth={5} opacity={0.75 * (1 - m)} />}
          <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={20} fill="none" stroke={COLORS.ink3} strokeWidth={4} strokeDasharray="14 12" />
        </g>
      ); })}
      {/* the kitchen: items stay on their shelf, the longest untouched (last) leaves, the new one takes its place */}
      {m < 0.99 && (
        <g opacity={1 - Math.min(1, m * 2.2)}>
          {s.items.map((x, i) => {
            const last = i === n - 1, ik = ramp(f, x.at, 16, EASE.out);
            if (f < x.at || (last && lv >= 0.999)) return null;
            const r = cell(i);
            return <Card key={x.name} r={{ ...r, x: r.x - (last ? 560 * lv : 0), y: r.y - 24 * (1 - ik) }} text={x.name} note={x.note} grey={last ? old : 0} op={ik * (last ? 1 - Math.max(0, (lv - 0.6) / 0.4) : 1)} row />;
          })}
          {nk > 0.01 && (() => {
            const from: R4 = { x: 1440 + 40 * (1 - nk), y: wait.y, w: 330, h: 150 }, r = mixR(from, cell(n - 1), inn);
            return <g><Card r={r} text={s.newcomer.name} note={inn > 0.7 ? 'new' : undefined} op={nk} row />{inn < 0.02 && <SvgText x={1605} y={wait.y + 200} size={38} weight={650} fill={COLORS.ink2} opacity={nk}>no room</SvgText>}</g>;
          })()}
        </g>
      )}
      {/* the app: the same shelves are 3 slots, newest on the left */}
      {c && m > 0.35 && (
        <g opacity={Math.min(1, (m - 0.35) / 0.4)}>
          {c.items.map((name, i) => {
            const last = i === n - 1;
            if (last && cl >= 0.999) return null;
            const r = last ? cell(i) : mixR(cell(i), cell(i + 1), ci);
            return <g key={name}><Card r={{ ...r, y: r.y + (last ? 190 * cl : 0) }} text={name} grey={last ? Math.max(cl > 0 ? 1 : 0, 0) : 0} op={last ? 1 - Math.max(0, (cl - 0.7) / 0.3) : 1} row={false} /></g>;
          })}
          {cn > 0.01 && (() => { const from: R4 = { x: 270 - 40 * (1 - cn), y: 485, w: 200, h: 170 }; return <Card r={mixR(from, cell(0), ci)} text={c.newcomer} op={cn} row={false} />; })()}
          {f >= c.fullAt && <SvgText x={SH.cache.x + SH.cache.w - 40} y={SH.cache.y + 52} size={42} mono weight={750} anchor="end" fill={COLORS.ink2} opacity={ramp(f, c.fullAt, 12, EASE.out)} halo={false}>full</SvgText>}
          {f >= c.evictedAt && <SvgText x={slotR(2).x + 200} y={735} size={44} mono weight={750} anchor="end" fill={COLORS.ink2} opacity={ramp(f, c.evictedAt, 14, EASE.out)}>{`${c.items[n - 1]} evicted`}</SvgText>}
        </g>
      )}
    </g>
  );
};

// ── S12 cards ────────────────────────────────────────────────────────────────────────────────────────────
const CARD_ICONS = {
  browser: <><rect x={2} y={4} width={20} height={16} rx={2.5} /><path d="M2 9h20M5 6.500h.1M8 6.500h.1" /></>,
  globe: <><circle cx={12} cy={12} r={9.500} /><path d="M2.500 12h19M12 2.500c3.200 3 3.200 16 0 19M12 2.500c-3.200 3-3.200 16 0 19" /></>,
  servers: <><rect x={3} y={4} width={18} height={7} rx={2} /><rect x={3} y={13} width={18} height={7} rx={2} /><path d="M7 7.500h.1M7 16.500h.1M12 7.500h5M12 16.500h5" /></>,
} as const;
const Cards: React.FC<{ c: FridgeCards; f: number }> = ({ c, f }) => {
  const out = c.until !== undefined ? 1 - ramp(f, c.until, 14, EASE.swift) : 1;
  if (out <= 0.01) return null;
  const w = 540, gap = 40, x0 = 960 - (c.items.length * w + (c.items.length - 1) * gap) / 2;
  const lastOn = c.items.filter((x) => f >= x.at).length - 1;
  const pulse = Math.max(0, ...c.pulses.map((a) => (f >= a && f < a + 40 ? Math.sin(Math.PI * (f - a) / 40) : 0)));
  return (
    <g opacity={out}>
      {c.items.map((x, i) => {
        if (f < x.at) return null;
        const k = ramp(f, x.at, 18, EASE.overshoot), on = i === lastOn, cx = x0 + i * (w + gap) + w / 2, q = on ? pulse : 0;
        return (
          <g key={x.title} opacity={Math.min(1, k * 1.4)} transform={`translate(${cx} 530) scale(${(0.88 + 0.12 * k) * (1 + 0.03 * q)})`}>
            <rect x={-w / 2} y={-210} width={w} height={420} rx={30} fill={alpha(on ? FRIDGE : STORE, 0.13)} stroke={on ? FRIDGE : STORE} strokeWidth={5} />
            <g transform="translate(-66 -160) scale(5.500)" fill="none" stroke={on ? COLORS.tealHi : COLORS.ink2} strokeWidth={1.500} {...L}>{CARD_ICONS[x.icon]}</g>
            <SvgText x={0} y={52} size={x.title.length > 14 ? 46 : 54} weight={750} halo={false}>{x.title}</SvgText>
            <SvgText x={0} y={130} size={38} weight={600} fill={COLORS.ink2} halo={false}>{x.note}</SvgText>
          </g>
        );
      })}
    </g>
  );
};

// ── S12 rush (stampede) ──────────────────────────────────────────────────────────────────────────────────
const RU = { px: 300, y0: 270, step: 98, fx: 850, ground: 690, sx: 1570, mid: 520 } as const;
const Rush: React.FC<{ r: FridgeRush; f: number }> = ({ r, f }) => {
  const k = ramp(f, r.at, 20, EASE.out);
  if (k <= 0.01) return null;
  const load = rushLoad(r, f), hot = ramp(load, 0.45, 0.4, EASE.linear), sc = mixHex(STORE, COLORS.coral, hot);
  const app = r.rename.fridge ? ramp(f, r.rename.fridge.at, 18, EASE.out) : 0;
  const stocked = rushStocked(r, f);
  const fixT = f - r.fixAt, fixing = fixT >= 0, served = ramp(f, r.fixAt + FIX_TRIP.serve, 16, EASE.out);
  const pt = (i: number) => ({ x: RU.px, y: RU.y0 + i * RU.step });
  const inL = (i: number) => ({ x: RU.fx - 112, y: RU.mid + (i - (r.count - 1) / 2) * 34 });
  const sEnd = (i: number) => ({ x: RU.sx - 190, y: RU.mid + 30 + (i - (r.count - 1) / 2) * 26 });
  const at = (i: number, u: number) => { const a = pt(i), b = inL(i), d = sEnd(i); return u < 0.34 ? { x: lerp(a.x + 46, b.x, u / 0.34), y: lerp(a.y, b.y, u / 0.34) } : { x: lerp(b.x, d.x, (u - 0.34) / 0.66), y: lerp(b.y, d.y, (u - 0.34) / 0.66) }; };
  const dots: React.ReactNode[] = [];
  const dot = (key: string, p: { x: number; y: number }, u: number, c: string, rad = 14) => dots.push(<circle key={key} cx={p.x} cy={p.y} r={rad} fill={c} opacity={Math.min(1, Math.min(u, 1 - u) * 9)} />);
  // the family: one wave, a little apart; the app: wave after wave, faster than the database can answer
  if (!fixing) for (let i = 0; i < r.count; i++) {
    const u1 = (f - r.goAt - i * 5) / 78;
    if (u1 > 0 && u1 < 1) dot(`g${i}`, at(i, EASE.smooth(u1)), u1, COLORS.ink, 17);
    if (f >= r.hitAt) for (let j = 0; j < 4; j++) { const t = f - r.hitAt - i * 4 - j * 12; if (t > 0) { const u = (t % 48) / 48; dot(`h${i}${j}`, at(i, u), u, mixHex(COLORS.ink, COLORS.coral, hot)); } }
  }
  const one = 2; // the one that goes
  if (fixing && fixT < FIX_TRIP.back) {
    const go = fixT < FIX_TRIP.go, u = go ? fixT / FIX_TRIP.go : (fixT - FIX_TRIP.go) / (FIX_TRIP.back - FIX_TRIP.go);
    const a = pt(one), d = sEnd(one), b = { x: RU.fx + 110, y: RU.mid + 30 };
    const p = go ? { x: lerp(a.x + 46, d.x, EASE.smooth(u)), y: lerp(a.y, d.y, EASE.smooth(u)) } : { x: lerp(d.x, b.x, EASE.smooth(u)), y: lerp(d.y, b.y, EASE.smooth(u)) };
    dots.push(<g key="one"><circle cx={p.x} cy={p.y} r={20} fill={COLORS.tealHi} />{!go && <g transform={`translate(${p.x} ${p.y - 56})`}><Carton s={0.9} copy={app} /></g>}</g>);
  }
  const bar = { x: RU.sx - 150, y: RU.ground + 34, w: 300 };
  return (
    <g opacity={k}>
      <line x1={620} y1={RU.ground + 4} x2={1800} y2={RU.ground + 4} stroke={alpha(COLORS.ink3, 0.7)} strokeWidth={5} strokeLinecap="round" />
      <Name x={RU.px} y={178} text="Family" to={r.rename.home} f={f} color={COLORS.ink} />
      <Name x={RU.fx} y={RU.ground - 380} text="Fridge" to={r.rename.fridge} f={f} color={FRIDGE} />
      <Name x={RU.sx} y={RU.ground - 285} text="Store" to={r.rename.store} f={f} color={hot > 0.3 ? COLORS.ink : STORE} />
      {/* people / requests, plain dots */}
      {Array.from({ length: r.count }, (_, i) => {
        const p = pt(i), waits = fixing && i !== one && served < 0.5, wk = fixing && i !== one ? ramp(f, r.fixAt + 14 + i * 2, 10, EASE.out) * (1 - served) : 0;
        return (
          <g key={i} opacity={waits ? 1 - 0.35 * ramp(f, r.fixAt + 20, 14, EASE.out) : 1}>
            <circle cx={p.x} cy={p.y} r={34} fill={mixHex(COLORS.surface2, COLORS.teal, 0.6 * served)} stroke={fixing && i === one ? COLORS.tealHi : mixHex(COLORS.ink2, COLORS.tealHi, served)} strokeWidth={5} />
            {app < 0.99 && <g opacity={1 - app} transform={`translate(${p.x - 21} ${p.y - 22}) scale(1.75)`} fill="none" stroke={COLORS.ink} strokeWidth={2} {...L}><circle cx={12} cy={8} r={4} /><path d="M4.5 20c0-4 3.400-6 7.500-6s7.500 2 7.500 6" /></g>}
            {wk > 0.01 && <SvgText x={p.x + 60} y={p.y} size={36} weight={700} anchor="start" fill={COLORS.ink} opacity={wk}>waits</SvgText>}
          </g>
        );
      })}
      <g transform={`translate(${RU.fx} ${RU.ground})`}><Fridge><g transform="translate(18 -112)"><Carton s={1.25} copy={app} dashed={!stocked} /></g></Fridge></g>
      {/* the copy goes out to everybody at the end */}
      {served > 0.01 && Array.from({ length: r.count }, (_, i) => { const a = inL(i), b = pt(i); return <line key={i} x1={a.x} y1={a.y} x2={lerp(a.x, b.x + 50, served)} y2={lerp(a.y, b.y, served)} stroke={FRIDGE} strokeWidth={5} opacity={0.9} strokeLinecap="round" />; })}
      <g transform={`translate(${RU.sx} ${RU.ground})`}><Store c={sc} /></g>
      {f >= r.hitAt - 10 && (
        <g opacity={ramp(f, r.hitAt - 10, 14, EASE.out)}>
          <rect x={bar.x} y={bar.y} width={bar.w} height={24} rx={12} fill={alpha(COLORS.ink3, 0.35)} />
          <rect x={bar.x} y={bar.y} width={bar.w * load} height={24} rx={12} fill={sc} />
          {hot > 0.02 && <SvgText x={RU.sx} y={bar.y + 72} size={46} weight={800} fill={COLORS.coral} opacity={hot}>overloaded</SvgText>}
        </g>
      )}
      {dots}
    </g>
  );
};

export const FridgeStory: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as FridgeStoryProps;
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        {p.hook && <Hook h={p.hook} f={f} />}
        {p.trip && <Trip t={p.trip} f={f} />}
        {p.shelves && <Shelves s={p.shelves} f={f} />}
        {p.cards && <Cards c={p.cards} f={f} />}
        {p.rush && <Rush r={p.rush} f={f} />}
      </svg>
      {p.pills.length > 0 && <CornerPills pills={p.pills} />}
      {/* memory tags (bottom band), one at a time */}
      {p.tags.map((t, i) => {
        if (f < t.at) return null;
        const out = t.until !== undefined ? 1 - ramp(f, t.until, 12, EASE.swift) : 1;
        return out <= 0.01 ? null : <div key={i} style={{ position: 'absolute', inset: 0, opacity: out }}><TitleStamp text={t.text} at={t.at} accentWord={t.accent?.word} tone={t.accent?.tone ?? 'teal'} place="bottom" underlineAt="accent" /></div>;
      })}
    </div>
  );
};
