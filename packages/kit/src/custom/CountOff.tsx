// CountOff (TASK-033, EP02 v4) — the non-clock pictures of EP02, all flat and simple, in the same server colours as HashClock:
//   system  (S01, S03): name chips → cache boxes A B C (D slides in) → database. A rule `hash mod n` draws one line per person; changing n swings the lines.
//           traffic = dots along the lines; flood = misses running on to the database, whose load bar fills and turns coral (overload = the only coral).
//   kids    (S04, S05): plain dots counting off 1-2-3 (then 1-2-3-4) and taking their team colour; moved dots get a teal ring.
//   machine (S04): Bob → hash → 3 → "3 ÷ 3 = 1, remainder 0" → A, then "remainder 0 → A · 1 → B · 2 → C".
//   table   (S05): name · number · 3 servers · 4 servers · moved, then "5 of 6 moved" and the database flood.
// Every owner comes from countOffModel.ts (modOwner); every number on screen is checked by `expect:`.
import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { COLORS } from '../theme/tokens';
import { TitleStamp } from '../stamp/TitleStamp';
import { CornerPills } from '../pills/CornerPills';
import { Arrow, SvgText } from './zonesShared';
import { KID_STEP, countColor, countOffWindows, modOwner, teamOf, teamServer, type CountOffProps } from './countOffModel';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => countOffWindows(props as unknown as CountOffProps);

const DARK = '#03100f';
export const SYS = { chipX: 360, chipW: 250, chipH: 74, chipY0: 250, chipStep: 100, boxX: 1010, boxW: 250, boxH: 126, boxCy: 500, boxStep: 168, dbX: 1615, dbY: 500, dbW: 300, dbH: 236 } as const;
const chipY = (i: number) => SYS.chipY0 + i * SYS.chipStep;
const boxYs = (n: number) => Array.from({ length: n }, (_, i) => SYS.boxCy + (i - (n - 1) / 2) * SYS.boxStep);
const mixHex = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) + (((pb >> s) & 255) - ((pa >> s) & 255)) * t);
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`;
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const ServerBox: React.FC<{ x: number; y: number; w: number; h: number; label: string; color: string; sub?: string; k?: number; letter?: number }> = ({ x, y, w, h, label, color, sub, k = 1, letter = 60 }) => (
  <g opacity={Math.min(1, k * 1.4)} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * Math.min(1, k)})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={20} fill={alpha(color, 0.18)} stroke={color} strokeWidth={5} />
    <text x={sub ? -w / 2 + 52 : 0} y={2} fontSize={letter} fontWeight={800} fill={color} textAnchor="middle" dominantBaseline="central" fontFamily={FONT.sans}>{label}</text>
    {sub && <text x={-w / 2 + 96} y={2} fontSize={30} fontWeight={650} fill={COLORS.ink2} dominantBaseline="central" fontFamily={FONT.sans}>{sub}</text>}
  </g>
);
const Chip: React.FC<{ x: number; y: number; w: number; text: string; color?: string; k?: number; ring?: number; icon?: boolean }> = ({ x, y, w, text, color, k = 1, ring = 0, icon }) => (
  <g opacity={Math.min(1, k * 1.5)} transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * Math.min(1, k)})`}>
    {ring > 0 && <rect x={-w / 2 - 10} y={-SYS.chipH / 2 - 10} width={w + 20} height={SYS.chipH + 20} rx={SYS.chipH / 2 + 10} fill="none" stroke={COLORS.tealHi} strokeWidth={5} opacity={ring} />}
    <rect x={-w / 2} y={-SYS.chipH / 2} width={w} height={SYS.chipH} rx={SYS.chipH / 2} fill={color ? alpha(color, 0.22) : COLORS.surface2} stroke={color ?? COLORS.ink2} strokeWidth={4} />
    {icon
      ? <g transform="translate(-20 -20) scale(1.7)" fill="none" stroke={COLORS.ink} strokeWidth={2} strokeLinecap="round"><circle cx={12} cy={8} r={4} /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" /></g>
      : <text x={0} y={2} fontSize={38} fontWeight={700} fill={COLORS.ink} textAnchor="middle" dominantBaseline="central" fontFamily={FONT.sans}>{text}</text>}
  </g>
);
const Database: React.FC<{ x: number; y: number; k: number; load: number; label: string; sub?: string; tag?: { text: string; k: number } }> = ({ x, y, k, load, label, sub, tag }) => {
  const hot = ramp(load, 0.55, 0.35, EASE.linear);
  const c = mixHex(COLORS.blueSoft, COLORS.coral, hot);
  const w = SYS.dbW, h = SYS.dbH;
  return (
    <g opacity={Math.min(1, k * 1.4)} transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={22} fill={alpha(c, 0.14 + 0.14 * hot)} stroke={c} strokeWidth={5} />
      <g transform="translate(-34 -96) scale(2.8)" fill="none" stroke={c} strokeWidth={1.8} strokeLinecap="round"><ellipse cx={12} cy={5} rx={8} ry={3} /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5" /><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></g>
      <SvgText x={0} y={22} size={38} weight={750} halo={false}>{label}</SvgText>
      {sub && <SvgText x={0} y={62} size={28} fill={COLORS.ink2} weight={600} halo={false}>{sub}</SvgText>}
      <rect x={-w / 2 + 30} y={h / 2 - 34} width={w - 60} height={16} rx={8} fill={alpha(COLORS.ink3, 0.35)} />
      <rect x={-w / 2 + 30} y={h / 2 - 34} width={(w - 60) * Math.max(0, Math.min(1, load))} height={16} rx={8} fill={c} />
      {tag && tag.k > 0.01 && <SvgText x={0} y={h / 2 + 46} size={40} fill={COLORS.coral} weight={800} opacity={tag.k}>{tag.text}</SvgText>}
    </g>
  );
};

/** a dot running along a straight line; u = 0..1 */
const Runner: React.FC<{ a: { x: number; y: number }; b: { x: number; y: number }; u: number; color: string; r?: number }> = ({ a, b, u, color, r = 11 }) =>
  u <= 0 || u >= 1 ? null : <circle cx={lerp(a.x, b.x, u)} cy={lerp(a.y, b.y, u)} r={r} fill={color} opacity={Math.min(1, Math.min(u, 1 - u) * 8)} />;

const System: React.FC<{ p: CountOffProps; f: number }> = ({ p, f }) => {
  const s = p.system!;
  const vis = ramp(f, s.at, 16, EASE.out) * (s.until !== undefined ? 1 - ramp(f, s.until, 14, EASE.swift) : 1);
  if (vis <= 0.01) return null;
  // boxes on screen and their column layout (a later box slides in, the column re-spaces)
  const landed = p.servers.filter((x) => s.serversAt[x.id] !== undefined && f >= s.serversAt[x.id]);
  const ids = p.servers.filter((x) => s.serversAt[x.id] !== undefined).map((x) => x.id);
  const lastAt = Math.max(...landed.map((x) => s.serversAt[x.id]), -1e9);
  const nNow = landed.length, nPrev = landed.filter((x) => s.serversAt[x.id] < lastAt).length || nNow;
  const t = ramp(f, lastAt, 24, EASE.smooth);
  const boxPos = (id: string) => {
    const i = ids.indexOf(id);
    const a = boxYs(nPrev)[Math.min(i, nPrev - 1)] ?? SYS.boxCy, b = boxYs(nNow)[i] ?? SYS.boxCy;
    const isNew = s.serversAt[id] === lastAt && nPrev !== nNow;
    return { x: SYS.boxX + (isNew ? (1 - t) * 180 : 0), y: isNew ? b : lerp(a, b, t) };
  };
  // the rule in force (and the one before it, for the swing)
  const rules = s.rule.filter((r) => f >= r.at);
  const rule = rules[rules.length - 1], prevRule = rules[rules.length - 2];
  const swing = rule ? ramp(f, rule.at, 26, EASE.smooth) : 0;
  const dbK = ramp(f, s.db.at, 16, EASE.out);
  const load = s.flood ? ramp(f, s.flood.at, 75, EASE.swift) : 0;
  const q = s.question && f >= s.question.at ? ramp(f, s.question.at, 18, EASE.out) : 0;
  const rightOf = (i: number) => ({ x: SYS.chipX + SYS.chipW / 2, y: chipY(i) });
  return (
    <g opacity={vis}>
      {s.keysAt !== undefined && f >= s.keysAt && <SvgText x={SYS.chipX} y={170} size={34} fill={COLORS.ink2} weight={700} opacity={ramp(f, s.keysAt, 16, EASE.out)}>keys</SvgText>}
      {/* lines person → server, in the server's colour; they swing when the rule changes */}
      {rule && p.people.map((x, i) => {
        if (f < (s.peopleAt[i] ?? 0)) return null;
        const to = modOwner(p.servers, x.hash, rule.n), from = prevRule ? modOwner(p.servers, x.hash, prevRule.n) : to;
        const bt = boxPos(to), bf = boxPos(from);
        const end = { x: SYS.boxX - SYS.boxW / 2 - 8, y: lerp(bf.y, bt.y, swing) };
        const c = mixHex(countColor(p.servers, from), countColor(p.servers, to), swing);
        const draw = prevRule ? 1 : ramp(f, rule.at + i * 4, 16, EASE.out);
        const a = rightOf(i), e = { x: lerp(a.x, end.x, draw), y: lerp(a.y, end.y, draw) };
        const tr = s.traffic && f >= s.traffic.at && f < s.traffic.until ? (((f - s.traffic.at + i * 17) % 52) / 52) : 0;
        return (
          <g key={x.name}>
            <line x1={a.x + 6} y1={a.y} x2={e.x} y2={e.y} stroke={c} strokeWidth={5} opacity={0.85 * (1 - 0.6 * q)} strokeLinecap="round" />
            {tr > 0 && draw >= 1 && <Runner a={a} b={end} u={tr} color={COLORS.ink} />}
          </g>
        );
      })}
      {/* the question: dashed lines from one person to every box */}
      {q > 0 && (() => {
        const i = p.people.findIndex((x) => x.name === s.question!.who);
        const a = rightOf(i);
        return landed.map((b) => { const bp = boxPos(b.id); return <line key={b.id} x1={a.x + 6} y1={a.y} x2={lerp(a.x, SYS.boxX - SYS.boxW / 2 - 8, q)} y2={lerp(a.y, bp.y, q)} stroke={COLORS.ink} strokeWidth={4} strokeDasharray="12 12" opacity={0.9} />; });
      })()}
      {/* flood: every box sends misses on to the database */}
      {s.flood && f >= s.flood.at && landed.map((b, bi) => {
        const bp = boxPos(b.id);
        const a = { x: SYS.boxX + SYS.boxW / 2 + 6, y: bp.y }, z = { x: SYS.dbX - SYS.dbW / 2 - 10, y: SYS.dbY };
        return [0, 1, 2].map((j) => <Runner key={`${b.id}${j}`} a={a} b={z} u={(((f - s.flood!.at + bi * 7 + j * 9) % 27) / 27) * Math.min(1, (f - s.flood!.at) / 10)} color={mixHex(COLORS.ink2, COLORS.coral, load)} r={10} />);
      })}
      {s.flood && f >= s.flood.at && landed.map((b) => { const bp = boxPos(b.id); return <line key={`l${b.id}`} x1={SYS.boxX + SYS.boxW / 2 + 6} y1={bp.y} x2={SYS.dbX - SYS.dbW / 2 - 10} y2={SYS.dbY} stroke={alpha(COLORS.ink3, 0.6)} strokeWidth={3} />; })}
      {/* chips */}
      {p.people.map((x, i) => {
        if (f < (s.peopleAt[i] ?? 0)) return null;
        const owner = rule ? modOwner(p.servers, x.hash, rule.n) : undefined, prevOwner = rule && prevRule ? modOwner(p.servers, x.hash, prevRule.n) : owner;
        const col = owner ? mixHex(countColor(p.servers, prevOwner!), countColor(p.servers, owner), swing) : undefined;
        const ring = q > 0 && x.name === s.question!.who ? q : 0;
        return <Chip key={x.name} x={SYS.chipX} y={chipY(i)} w={SYS.chipW} text={x.name} color={col} k={ramp(f, s.peopleAt[i] ?? 0, 14, EASE.overshoot)} ring={ring} icon={!s.names} />;
      })}
      {/* boxes */}
      {landed.map((b) => { const bp = boxPos(b.id); return <ServerBox key={b.id} x={bp.x} y={bp.y} w={SYS.boxW} h={SYS.boxH} label={b.label} color={countColor(p.servers, b.id)} sub={s.subs ? 'cache' : undefined} k={ramp(f, s.serversAt[b.id], 18, EASE.overshoot)} />; })}
      {q > 0 && landed.map((b) => { const bp = boxPos(b.id); return <SvgText key={`q${b.id}`} x={bp.x + SYS.boxW / 2 + 40} y={bp.y} size={56} fill={COLORS.ink} weight={800} opacity={q}>?</SvgText>; })}
      {f >= s.db.at && <Database x={SYS.dbX} y={SYS.dbY} k={dbK} load={load} label={s.db.label} sub={s.db.sub} tag={s.dbTag && f >= s.dbTag.at ? { text: s.dbTag.text, k: ramp(f, s.dbTag.at, 16, EASE.out) } : undefined} />}
    </g>
  );
};

const KIDS = { y: 330, step: 118, r: 42 } as const;
const Kids: React.FC<{ p: CountOffProps; f: number }> = ({ p, f }) => {
  const k = p.kids!;
  const vis = ramp(f, k.at, 16, EASE.out) * (k.until !== undefined ? 1 - ramp(f, k.until, 14, EASE.swift) : 1) * (k.dimAt !== undefined ? 1 - 0.55 * ramp(f, k.dimAt, 16, EASE.out) : 1);
  if (vis <= 0.01) return null;
  const x0 = 960 - ((k.count - 1) / 2) * KIDS.step;
  const rounds = k.rounds.filter((r) => f >= r.at);
  const cur = rounds[rounds.length - 1], first = k.rounds[0], last = k.rounds[k.rounds.length - 1];
  return (
    <g opacity={vis}>
      {cur && <SvgText x={x0 - 90} y={KIDS.y} size={36} anchor="end" fill={COLORS.ink2} weight={700} halo={false}>{`${cur.teams} teams`}</SvgText>}
      {Array.from({ length: k.count }, (_, i) => {
        const n = i + 1, x = x0 + i * KIDS.step;
        // the latest round that has reached this dot
        const r = [...k.rounds].reverse().find((q) => f >= q.at + i * KID_STEP);
        const rk = r ? ramp(f, r.at + i * KID_STEP, 10, EASE.overshoot) : 0;
        const team = r ? teamOf(n, r.teams) : 0;
        const col = r ? countColor(p.servers, p.servers[teamServer(n, r.teams)]?.id ?? '') : undefined;
        const moved = k.movedAt !== undefined && f >= k.movedAt && teamServer(n, first.teams) !== teamServer(n, last.teams);
        const mk = moved ? ramp(f, k.movedAt!, 18, EASE.out) : 0;
        return (
          <g key={n} transform={`translate(${x} ${KIDS.y - (rk > 0 && rk < 1 ? Math.sin(Math.PI * rk) * 16 : 0)})`}>
            {mk > 0 && <circle r={KIDS.r + 14} fill="none" stroke={COLORS.tealHi} strokeWidth={5} opacity={mk} />}
            <circle r={KIDS.r} fill={col ?? COLORS.surface2} stroke={col ?? COLORS.ink2} strokeWidth={4} />
            {team > 0 && <text y={2} fontSize={42} fontWeight={800} fill={DARK} textAnchor="middle" dominantBaseline="central" fontFamily={FONT.mono} opacity={Math.min(1, rk * 2)}>{team}</text>}
          </g>
        );
      })}
      {k.movedAt !== undefined && f >= k.movedAt && (
        <SvgText x={960} y={KIDS.y + 96} size={34} fill={COLORS.tealHi} weight={700} opacity={ramp(f, k.movedAt, 18, EASE.out)} halo={false}>new team</SvgText>
      )}
    </g>
  );
};

const MACH = { y: 640, chip: 300, hash: 565, num: 790, div: 950, srv: 1700 } as const;
const Machine: React.FC<{ p: CountOffProps; f: number }> = ({ p, f }) => {
  const m = p.machine!;
  if (f < m.at) return null;
  const who = p.people.find((x) => x.name === m.who)!;
  const owner = modOwner(p.servers, who.hash, m.n);
  const kN = ramp(f, m.numberAt, 18, EASE.out), kD = ramp(f, m.divideAt, 18, EASE.out), kS = ramp(f, m.serverAt, 18, EASE.overshoot);
  const y = MACH.y;
  const q = Math.floor(who.hash / m.n), r = who.hash % m.n;
  return (
    <g>
      <Chip x={MACH.chip} y={y} w={180} text={who.name} k={ramp(f, m.at, 14, EASE.overshoot)} />
      <g opacity={kN}>
        <Arrow pts={[{ x: 400, y }, { x: 462, y }]} color={COLORS.ink2} w={5} head={18} />
        <rect x={MACH.hash - 82} y={y - 50} width={164} height={100} rx={16} fill={COLORS.surface2} stroke={COLORS.ink2} strokeWidth={4} />
        <SvgText x={MACH.hash} y={y} size={40} mono weight={700} halo={false}>hash</SvgText>
        <Arrow pts={[{ x: 660, y }, { x: 722, y }]} color={COLORS.ink2} w={5} head={18} />
        <circle cx={MACH.num} cy={y} r={54} fill={COLORS.bg[2]} stroke={COLORS.ink} strokeWidth={4} />
        <SvgText x={MACH.num} y={y + 2} size={64} mono weight={800} halo={false}>{String(who.hash)}</SvgText>
      </g>
      <g opacity={kD}>
        <Arrow pts={[{ x: 858, y }, { x: 920, y }]} color={COLORS.ink2} w={5} head={18} />
        <text x={MACH.div} y={y + 2} fontSize={48} fontWeight={700} fill={COLORS.ink} dominantBaseline="central" fontFamily={FONT.mono}>
          {`${who.hash} ÷ ${m.n} = ${q}, remainder `}<tspan fill={COLORS.tealHi} fontWeight={800}>{String(r)}</tspan>
        </text>
        {m.ruleAt !== undefined && f >= m.ruleAt && <SvgText x={MACH.div + 300} y={y + 82} size={34} fill={COLORS.ink2} weight={700} opacity={ramp(f, m.ruleAt, 16, EASE.out)} halo={false}>= hash mod N</SvgText>}
      </g>
      <g opacity={Math.min(1, kS * 1.4)}>
        <Arrow pts={[{ x: 1572, y }, { x: 1622, y }]} color={COLORS.ink2} w={5} head={18} />
        <ServerBox x={MACH.srv} y={y} w={120} h={110} label={p.servers.find((s) => s.id === owner)!.label} color={countColor(p.servers, owner)} k={kS} />
      </g>
      {m.mapAt !== undefined && f >= m.mapAt && (
        <g opacity={ramp(f, m.mapAt, 18, EASE.out)}>
          <SvgText x={560} y={850} size={38} anchor="end" fill={COLORS.ink2} weight={650} halo={false}>remainder</SvgText>
          {p.servers.slice(0, m.n).map((s, i) => {
            const x = 620 + i * 300, hi = i === r;
            return (
              <g key={s.id}>
                <SvgText x={x + 20} y={850} size={46} mono weight={800} fill={hi ? COLORS.tealHi : COLORS.ink} halo={false}>{String(i)}</SvgText>
                <Arrow pts={[{ x: x + 60, y: 850 }, { x: x + 120, y: 850 }]} color={COLORS.ink2} w={4} head={16} />
                <ServerBox x={x + 180} y={850} w={84} h={74} label={s.label} color={countColor(p.servers, s.id)} letter={44} />
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

const TAB = { x: 200, name: 240, num: 600, c0: 830, c1: 1070, mv: 1285, head: 232, row0: 318, step: 86, w: 1200 } as const;
const Table: React.FC<{ p: CountOffProps; f: number }> = ({ p, f }) => {
  const t = p.table!;
  if (f < t.at) return null;
  const [c0, c1] = t.cols;
  const cx = [TAB.c0, TAB.c1];
  const moved = p.people.filter((x) => modOwner(p.servers, x.hash, c0.n) !== modOwner(p.servers, x.hash, c1.n));
  const floodLoad = t.floodAt !== undefined ? ramp(f, t.floodAt, 75, EASE.swift) : 0;
  return (
    <g>
      <g opacity={ramp(f, t.at, 16, EASE.out)}>
        <SvgText x={TAB.name} y={TAB.head} size={32} anchor="start" fill={COLORS.ink2} weight={700} halo={false}>name</SvgText>
        <SvgText x={TAB.num} y={TAB.head} size={32} fill={COLORS.ink2} weight={700} halo={false}>number</SvgText>
        <line x1={TAB.x} y1={TAB.head + 36} x2={TAB.x + TAB.w} y2={TAB.head + 36} stroke={alpha(COLORS.ink3, 0.7)} strokeWidth={3} />
      </g>
      {/* two lines: "3 servers (÷ 3)" on one line ran into the next column (TASK-033 stills) */}
      {t.cols.map((c, ci) => f >= c.at && (
        <g key={ci} opacity={ramp(f, c.at, 14, EASE.out)}>
          <SvgText x={cx[ci]} y={TAB.head - 36} size={32} fill={COLORS.ink} weight={750} halo={false}>{`${c.n} servers`}</SvgText>
          <SvgText x={cx[ci]} y={TAB.head + 2} size={30} fill={COLORS.ink2} weight={700} halo={false}>{`(÷ ${c.n})`}</SvgText>
        </g>
      ))}
      {p.people.map((x, i) => {
        const y = TAB.row0 + i * TAB.step;
        const k = ramp(f, t.at + i * 5, 14, EASE.out);
        const isMoved = moved.includes(x);
        const mk = isMoved && f >= t.movedAt + moved.indexOf(x) * 6 ? ramp(f, t.movedAt + moved.indexOf(x) * 6, 14, EASE.overshoot) : 0;
        return (
          <g key={x.name} opacity={k}>
            {i % 2 === 0 && <rect x={TAB.x} y={y - TAB.step / 2 + 4} width={TAB.w} height={TAB.step - 8} rx={12} fill={alpha(COLORS.surface2, 0.7)} />}
            <SvgText x={TAB.name} y={y} size={40} anchor="start" weight={700} halo={false}>{x.name}</SvgText>
            <SvgText x={TAB.num} y={y} size={42} mono weight={700} halo={false}>{String(x.hash)}</SvgText>
            {t.cols.map((c, ci) => {
              if (f < c.at + i * 5) return null;
              const o = modOwner(p.servers, x.hash, c.n);
              return <ServerBox key={ci} x={cx[ci]} y={y} w={84} h={66} label={p.servers.find((s) => s.id === o)!.label} color={countColor(p.servers, o)} letter={42} k={ramp(f, c.at + i * 5, 14, EASE.overshoot)} />;
            })}
            {mk > 0 && (
              <g opacity={Math.min(1, mk * 1.4)} transform={`translate(${TAB.mv} ${y}) scale(${0.7 + 0.3 * Math.min(1, mk)})`}>
                <rect x={-78} y={-26} width={156} height={52} rx={26} fill={alpha(COLORS.tealHi, 0.16)} stroke={COLORS.tealHi} strokeWidth={4} />
                <SvgText x={0} y={1} size={30} weight={800} fill={COLORS.tealHi} mono halo={false}>moved</SvgText>
              </g>
            )}
            {!isMoved && f >= t.movedAt && <SvgText x={TAB.mv} y={y} size={30} weight={650} fill={COLORS.ink3} mono opacity={ramp(f, t.movedAt, 14, EASE.out)} halo={false}>stays</SvgText>}
          </g>
        );
      })}
      {f >= t.counterAt && (
        <g opacity={ramp(f, t.counterAt, 16, EASE.out)}>
          <text x={TAB.name} y={TAB.row0 + 6 * TAB.step + 40} fontSize={64} fontWeight={800} fill={COLORS.tealHi} dominantBaseline="central" fontFamily={FONT.mono}>{`${moved.length} of ${p.people.length} moved`}</text>
        </g>
      )}
      {t.dbAt !== undefined && f >= t.dbAt && (
        <>
          {t.floodAt !== undefined && f >= t.floodAt && moved.map((x, j) => {
            const y = TAB.row0 + p.people.indexOf(x) * TAB.step;
            return [0, 1].map((h) => <Runner key={`${x.name}${h}`} a={{ x: TAB.mv + 90, y }} b={{ x: 1640 - SYS.dbW / 2 - 10, y: 500 }} u={(((f - t.floodAt! + j * 5 + h * 13) % 26) / 26) * Math.min(1, (f - t.floodAt!) / 10)} color={mixHex(COLORS.ink2, COLORS.coral, floodLoad)} r={10} />);
          })}
          <Database x={1640} y={500} k={ramp(f, t.dbAt, 16, EASE.out)} load={floodLoad} label="Database" sub="slow" tag={t.floodAt !== undefined && f >= t.floodAt + 40 ? { text: 'flooded', k: ramp(f, t.floodAt + 40, 16, EASE.out) } : undefined} />
        </>
      )}
    </g>
  );
};

export const CountOff: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as CountOffProps;
  const f = useCurrentFrame();
  const parts = useMemo(() => p, [p]);
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        {parts.system && <System p={parts} f={f} />}
        {parts.kids && <Kids p={parts} f={f} />}
        {parts.machine && <Machine p={parts} f={f} />}
        {parts.table && <Table p={parts} f={f} />}
      </svg>
      {p.pills.length > 0 && <CornerPills pills={p.pills} />}
      {p.tags.map((t, i) => {
        if (f < t.at) return null;
        const out = t.until !== undefined ? 1 - ramp(f, t.until, 12, EASE.swift) : 1;
        if (out <= 0.01) return null;
        return <div key={i} style={{ position: 'absolute', inset: 0, opacity: out }}><TitleStamp text={t.text} at={t.at} accentWord={t.accent?.word} tone={t.accent?.tone ?? 'teal'} place="bottom" /></div>;
      })}
    </div>
  );
};
