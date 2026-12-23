// DrawerStory (TASK-036, EP05) — the shop picture: paper receipts in drawers. Flat line shapes, no people.
//   hook   (S01): one full database becomes three; two are almost asleep, the third is overloaded; last line: a drawer full of receipts glows in.
//   one    (S03): one drawer fills up, a line forms, two copies are just as full.   split (S04): the receipts deal out, Drawer 1 2 3 → Shard 1 2 3, the numbers.
//   months (S05): drawers by month, every new receipt says Dec.                      path + grid (S12): YouTube's three stages, Notion's 480 pieces.
// The three drawers sit in the slots of the three shards in ShardFlow. Counts and order: drawerModel.ts. Coral only for the overloaded database / drawer.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { COLORS } from '../theme/tokens';
import { CornerPills } from '../pills/CornerPills';
import { Arrow, SvgText } from './zonesShared';
import { Check, Chip, DbIcon, MemoryTags, NameChips, ROUND, UserIcon, bump, lerp, mixHex, panel } from './flowShared';
import { APP, DRAWER_FRONT, DrawerBox, LoadBar, Receipt, SLOT, slotCy, slotRect } from './shardShared';
import { DROP_F, FULL, GRID, MONTHS, dealTo, drawerWindows, filledAt, monthsAt, type DrawerGrid, type DrawerHook, type DrawerMonths, type DrawerOne, type DrawerPath, type DrawerSplit, type DrawerStoryProps } from './drawerModel';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => drawerWindows(props as unknown as DrawerStoryProps);

const H = 215, FY = H * (1 - DRAWER_FRONT), FH = H * DRAWER_FRONT;
/** receipt i (0…11) inside a drawer, from the drawer's top left */
const inDrawer = (i: number) => ({ x: 73 + i * 94, y: 76 });
const CX = 330;                                   // centre of the free column left of the drawers
const Front: React.FC<{ children: React.ReactNode; k?: number }> = ({ children, k = 1 }) => <g opacity={k} transform={`translate(0 ${FY + FH / 2})`}>{children}</g>;

// ── S01 hook ─────────────────────────────────────────────────────────────────────────────────────────────
const Hook: React.FC<{ h: DrawerHook; f: number }> = ({ h, f }) => {
  const out = ramp(f, h.drawerAt, 22, EASE.smooth), k = ramp(f, h.dbAt, 14, EASE.out), sp = ramp(f, h.splitAt, 36, EASE.smooth), full = ramp(f, h.fullAt - 6, 30, EASE.out);
  const share = ramp(f, h.shareAt, 24, EASE.out), hot = ramp(f, h.busyAt, 24, EASE.out), slow = bump(f, h.slowAt, 50), even = bump(f, h.evenAt, 56);
  const card = (i: number) => {
    const r = slotRect(i), y = lerp(slotRect(1).y, r.y, sp), mine = i === 1 ? 1 : sp, busy = i === 2 ? hot : 0;
    if (i !== 1 && sp <= 0.01) return null;
    const c = mixHex(COLORS.blueSoft, COLORS.coral, busy);
    // work: nothing measured right after the split, a third each as promised, then what the next morning really looks like
    const third = 0.34 * share, real = i === 2 ? lerp(third, 1, hot) : lerp(third, 0.05, ramp(f, h.idleAt[i as 0 | 1], 24, EASE.out));
    const state = i === 2 ? (f >= h.busyAt ? 'overloaded' : 'work') : f >= h.idleAt[i as 0 | 1] ? 'almost asleep' : 'work';
    return (
      <g key={i} opacity={mine} transform={`translate(${r.x} ${y})`}>
        <rect width={r.w} height={r.h} rx={26} fill={alpha(COLORS.bg[1], 0.94)} /><rect width={r.w} height={r.h} rx={26} {...panel(c)} />
        <DbIcon x={62} y={r.h / 2} size={64} color={c} />
        <SvgText x={112} y={r.h / 2} size={44} weight={780} anchor="start" opacity={i === 1 ? Math.max(0, 1 - sp * 3) : 0} halo={false}>Orders</SvgText>
        <SvgText x={112} y={r.h / 2} size={44} weight={780} anchor="start" opacity={Math.max(0, sp * 3 - 2)} halo={false}>{`Database ${i + 1}`}</SvgText>
        {/* the data: 12 plain blocks; after the split every database holds four */}
        {Array.from({ length: 12 }, (_, j) => {
          const own = j < 4, x = 424 + (j % 6) * 60, yy = r.h / 2 - 32 + Math.floor(j / 6) * 64, was = i === 1 ? 1 : 0, v = own ? Math.max(was * ramp(f, h.dbAt + 6 + j * 2, 10, EASE.out), sp) : was * ramp(f, h.dbAt + 6 + j * 2, 10, EASE.out) * (1 - sp);
          return <g key={j}><rect x={x - 23} y={yy - 25} width={46} height={50} rx={10} fill={alpha(COLORS.ink3, 0.12)} />{v > 0.01 && <rect x={x - 23} y={yy - 25} width={46} height={50} rx={10} opacity={v} fill={mixHex(COLORS.surface2, COLORS.blueSoft, 0.4 + 0.5 * even)} stroke={mixHex(COLORS.blueSoft, COLORS.ink, even)} strokeWidth={4} />}</g>;
        })}
        {sp < 0.5 ? <LoadBar x={830} y={r.h / 2 + 6} w={310} v={full} label={full > 0.9 ? 'full' : 'orders'} h={34} size={38} color={COLORS.ink} /> : <LoadBar x={830} y={r.h / 2 + 6} w={310} v={real} hot={busy} label={state} h={34} size={38} />}
      </g>
    );
  };
  // order dots: a third each for a moment, then nearly all of them to database 3
  const dots: React.ReactNode[] = [];
  for (let n = 0, at = h.shareAt; at < h.drawerAt && at <= f; n++, at += f0(at >= h.busyAt)) { const to = at >= h.idleAt[0] ? (n % 17 === 5 ? 0 : n % 17 === 11 ? 1 : 2) : n % 3, u = (f - at) / 22; if (u < 0 || u > 1) continue; dots.push(<circle key={n} cx={lerp(APP.x + APP.w + 14, SLOT.x - 14, u)} cy={slotCy(to)} r={12} fill={COLORS.ink} opacity={Math.min(1, Math.min(u, 1 - u) * 8)} />); }
  return (
    <g>
      {out < 0.99 && (
        <g opacity={k * (1 - out)}>
          <rect x={APP.x} y={APP.y} width={APP.w} height={APP.h} rx={26} {...panel(COLORS.ink2)} />
          <SvgText x={APP.x + APP.w / 2} y={APP.y + 58} size={48} weight={780} halo={false}>Shop</SvgText>
          {[-1, 0, 1].map((i) => <UserIcon key={i} x={APP.x + APP.w / 2 + i * 84} y={440 + (i === 0 ? -14 : 8)} size={i === 0 ? 92 : 74} color={i === 0 ? COLORS.ink : COLORS.ink2} />)}
          {(() => { const a = f >= h.slowAt ? h.slowAt : h.fullAt, z = ramp(f, a, 14, EASE.out); return f >= h.fullAt && <g opacity={z} transform={`translate(${APP.x + APP.w / 2} 620) scale(${1 + 0.12 * slow})`}><SvgText x={0} y={0} size={50} weight={800} halo={false}>{f >= h.slowAt ? 'still slow' : 'slow'}</SvgText></g>; })()}
          {[0, 1, 2].map((i) => <Arrow key={i} pts={[{ x: APP.x + APP.w + 14, y: lerp(slotCy(1), slotCy(i), sp) }, { x: SLOT.x - 16, y: lerp(slotCy(1), slotCy(i), sp) }]} color={COLORS.ink2} w={5} head={18} opacity={i === 1 ? 0.8 : 0.8 * sp} />)}
          {[0, 2, 1].map(card)}
          {dots}
        </g>
      )}
      {out > 0.01 && (
        <g opacity={out}>
          {[1, 0.78, 0.56].map((q) => <ellipse key={q} cx={960} cy={500} rx={720 * q} ry={430 * q} fill={alpha(COLORS.teal, 0.07)} />)}
          <DrawerBox x={470} y={300 + 26 * (1 - out)} w={980} h={400}>
            {Array.from({ length: 9 }, (_, i) => <Receipt key={i} x={98 + i * 98} y={128 - (i % 3) * 9 + 60 * (1 - ramp(f, h.drawerAt + 6 + i * 3, 18, EASE.out))} w={88} h={216} color={COLORS.ink} rot={[-2, 1, 2, -1, 0, 2, -2, 1, -1][i]} opacity={ramp(f, h.drawerAt + 6 + i * 3, 12, EASE.out)} />)}
          </DrawerBox>
        </g>
      )}
    </g>
  );
};
const f0 = (busy: boolean) => (busy ? 5 : 9);

// ── S03 one drawer ───────────────────────────────────────────────────────────────────────────────────────
const One: React.FC<{ o: DrawerOne; f: number }> = ({ o, f }) => {
  const k = ramp(f, o.at, 20, EASE.out), slide = ramp(f, o.lineAt - 16, 26, EASE.smooth), cp = ramp(f, o.copiesAt, 30, EASE.smooth), n = filledAt(o, f), x0 = lerp(370, SLOT.x, slide), y1 = slotRect(1).y;
  const factsOn = o.facts.length ? ramp(f, o.facts[0].at - 14, 14, EASE.out) : 0, note = bump(f, o.note.at, 50), full = bump(f, o.fullAt, 46), out = 1 - factsOn;
  const drawer = (i: number) => {
    const main = i === 1, a = main ? k : cp, y = lerp(y1, slotRect(i).y, main ? 1 : cp);
    if (a <= 0.01) return null;
    return (
      <DrawerBox key={i} x={x0} y={y} w={SLOT.w} h={H} opacity={a} color={main ? COLORS.blueSoft : COLORS.teal} ring={main ? full : note}
        front={<Front><SvgText x={36} y={0} size={46} weight={780} anchor="start" halo={false}>{main ? 'Receipts' : 'Copy'}</SvgText>{n >= FULL && <SvgText x={SLOT.w - 40} y={0} size={46} weight={800} anchor="end" opacity={ramp(f, main ? o.fullAt : o.copiesAt + 20, 14, EASE.out)} halo={false}>full</SvgText>}</Front>}>
        {Array.from({ length: main ? n : FULL }, (_, j) => {
          const at = !main ? o.copiesAt : j < o.early ? o.at + 10 + j * 14 : o.growAt + ((j + 1 - o.early) * (o.fullAt - o.growAt)) / (FULL - o.early), d = ramp(f, at, 14, EASE.out), q = inDrawer(j);
          return <Receipt key={j} x={q.x} y={q.y - 40 * (1 - d)} text={`${j + 1}`} color={main ? COLORS.ink2 : COLORS.teal} opacity={main ? d : 1} />;
        })}
      </DrawerBox>
    );
  };
  const line = Array.from({ length: 5 }, (_, j) => j);
  const big = lerp(1.32, 1, slide), every = ramp(f, o.everyAt, 10, EASE.out);
  return (
    <g transform={`translate(960 485) scale(${big}) translate(-960 -485)`}>
      {f >= o.lineAt && <g opacity={out}><Arrow pts={[{ x: 560, y: slotCy(1) }, { x: 618, y: slotCy(1) }]} color={COLORS.ink2} w={6} head={20} opacity={slide * (1 - every)} />
        {line.map((j) => { const d = ramp(f, o.lineAt + j * 7, 14, EASE.out); return <Receipt key={j} x={500 - j * 92 - 40 * (1 - d)} y={slotCy(1)} text={`${FULL + 1 + j}`} opacity={d * (j === 0 ? 1 - every : 1)} color={COLORS.ink2} />; })}
        <SvgText x={316} y={slotCy(1) + 106} size={40} weight={700} fill={COLORS.ink2} opacity={ramp(f, o.lineAt + 24, 14, EASE.out)}>one at a time</SvgText></g>}
      {[0, 2, 1].map(drawer)}
      {/* a new receipt has to go into every copy */}
      {f >= o.everyAt && [0, 1, 2].map((i) => { const u = ramp(f, o.everyAt + 6, 26, EASE.smooth), y = lerp(slotCy(1), slotCy(i), u); return <g key={i} opacity={out}><Arrow pts={[{ x: 572, y }, { x: 622, y }]} color={COLORS.ink} w={6} head={20} opacity={u} /><Receipt x={lerp(500, 520, u)} y={y} text={`${FULL + 1}`} color={COLORS.ink} hot={1} /></g>; })}
      <SvgText x={CX} y={slotCy(0)} size={52} weight={780} fill={COLORS.ink2} opacity={ramp(f, o.note.at, 14, EASE.out) * out}>{o.note.text}</SvgText>
      {o.facts.map((x, i) => { const a = ramp(f, x.at, 16, EASE.out), y = 350 + i * 135; return f >= x.at && <g key={x.text} opacity={a} transform={`translate(${-20 * (1 - a)} 0)`}>{x.ok ? <Check x={128} y={y} s={1.4} w={9} /> : <path d={`M110 ${y - 20} l40 40 M150 ${y - 20} l-40 40`} stroke={COLORS.ink2} strokeWidth={9} {...ROUND} />}<SvgText x={186} y={y} size={56} weight={780} anchor="start" fill={x.ok ? COLORS.ink : COLORS.ink2}>{x.text}</SvgText></g>; })}
    </g>
  );
};

// ── S04 split ────────────────────────────────────────────────────────────────────────────────────────────
const Split: React.FC<{ s: DrawerSplit; f: number }> = ({ s, f }) => {
  const k = ramp(f, s.at, 18, EASE.out), sp = ramp(f, s.splitAt, 24, EASE.smooth), ren = ramp(f, s.renameAt, 20, EASE.out), mach = ramp(f, s.machineAt, 20, EASE.out), rate = [...s.rates].filter((x) => f >= x.at).pop(), first = s.rates[0]?.at ?? Infinity;
  const x0 = lerp(370, SLOT.x, sp), only = s.rates.find((x) => x.shards === 1), three = s.rates.find((x) => x.shards === 3), dimOthers = only ? ramp(f, only.at - 10, 16, EASE.out) * (three ? 1 - ramp(f, three.at - 40, 16, EASE.out) : 1) : 0;
  const space = bump(f, s.spaceAt, 60), col = COLORS.blueSoft;
  const posAt = (n: number) => {
    // receipt n leaves the one full drawer and lands in its new one, one after the other
    const d = dealTo(n) - 1, u = ramp(f, s.splitAt + 22 + (n - 1) * 3, 24, EASE.smooth), a = { x: x0 + inDrawer(n - 1).x, y: slotRect(1).y + inDrawer(0).y }, b = { x: x0 + inDrawer((n - 1) % 4).x, y: slotRect(d).y + inDrawer(0).y };
    return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) - Math.sin(Math.PI * u) * 18, u, d };
  };
  const drawer = (i: number, layer: 'back' | 'front') => {
    const a = i === 1 ? 1 : sp, y = slotRect(i).y;
    if (a <= 0.01) return null;
    return (
      <g key={i + layer} opacity={a}>
        {layer === 'back' ? <path transform={`translate(${x0} ${y})`} d={`M14 ${FY} V30 a12 12 0 0 1 12 -12 H${SLOT.w - 26} a12 12 0 0 1 12 12 V${FY}`} fill={alpha(COLORS.bg[1], 0.9)} stroke={alpha(col, 0.55)} strokeWidth={4} {...ROUND} /> : (
          <g transform={`translate(${x0} ${y})`}>
            <rect y={FY} width={SLOT.w} height={FH} rx={18} fill={mixHex(COLORS.bg[1], col, 0.17)} stroke={col} strokeWidth={5} />
            <path d={`M${SLOT.w / 2 - 62} ${FY + FH * 0.4} v${FH * 0.2} a10 10 0 0 0 10 10 h104 a10 10 0 0 0 10 -10 v${-FH * 0.2}`} fill="none" stroke={col} strokeWidth={9} opacity={1 - mach} {...ROUND} />
            {mach > 0.01 && <g opacity={mach}><DbIcon x={64} y={FY + FH / 2} size={56} color={COLORS.blueSoft} /></g>}
            <Front>
              {sp < 0.99 && <SvgText x={36} y={0} size={46} weight={780} anchor="start" opacity={1 - sp} halo={false}>{i === 1 ? 'Receipts' : ''}</SvgText>}
              <SvgText x={lerp(36, 112, mach)} y={-20 * ren} size={46} weight={780} anchor="start" opacity={sp * (1 - ren)} halo={false}>{`Drawer ${i + 1}`}</SvgText>
              <SvgText x={112} y={20 * (1 - ren)} size={48} weight={800} anchor="start" fill={mixHex(COLORS.ink, COLORS.blueSoft, 0.2)} opacity={ren} halo={false}>{`Shard ${i + 1}`}</SvgText>
            </Front>
          </g>
        )}
      </g>
    );
  };
  const grouped = dimOthers > 0.001, all = Array.from({ length: FULL }, (_, i) => i + 1);
  const flying = (n: number) => { const { u, d } = posAt(n); return d !== 1 && u > 0 && u < 1; };
  const receipt = (n: number) => { const q = posAt(n); return <Receipt key={n} x={q.x} y={q.y} text={`${n}`} color={mixHex(COLORS.ink2, col, 0.5 * q.u)} />; };
  return (
    <g opacity={k}>
      {!grouped && [0, 1, 2].map((i) => drawer(i, 'back'))}
      {/* free places: "three times the space" */}
      {space > 0.01 && [0, 1, 2].map((i) => Array.from({ length: 8 }, (_, j) => { const q = inDrawer(4 + j); return <rect key={`${i}${j}`} x={x0 + q.x - 39} y={slotRect(i).y + 26} width={78} height={80} rx={8} fill="none" stroke={COLORS.tealHi} strokeWidth={4} strokeDasharray="10 9" opacity={space} />; }))}
      {/* three ways in at the same time */}
      {f >= s.fileAt && [0, 1, 2].map((i) => {
        const a = ramp(f, s.fileAt + i * 4, 16, EASE.out), dm = i === 0 ? 1 : 1 - 0.8 * dimOthers, out: React.ReactNode[] = [], y = slotCy(i);
        for (let at = s.fileAt + 6; at <= f; at += 30) { const u = (f - at) / 26; if (u <= 1) out.push(<Receipt key={at} x={lerp(512, 566, EASE.smooth(u))} y={y} w={48} h={66} color={COLORS.tealHi} opacity={Math.min(1, Math.min(u, 1 - u) * 5)} />); }
        return <g key={i} opacity={a * dm}><Arrow pts={[{ x: 520, y }, { x: 618, y }]} color={COLORS.ink2} w={5} head={18} />{out}</g>;
      })}
      {!grouped && all.filter((n) => !flying(n)).map(receipt)}
      {!grouped && [0, 1, 2].map((i) => drawer(i, 'front'))}
      {!grouped && all.filter(flying).map(receipt)}
      {/* one group per drawer, so a dimmed drawer does not show the receipts through its front */}
      {grouped && [0, 1, 2].map((i) => <g key={i} opacity={i === 0 ? 1 : 1 - 0.68 * dimOthers}>{drawer(i, 'back')}{all.filter((n) => dealTo(n) === i + 1).map(receipt)}{drawer(i, 'front')}</g>)}
      {rate && (() => {
        const a = ramp(f, rate.at, 18, EASE.out), iff = ramp(f, s.ifAt, 26, EASE.smooth), z = ramp(f, first, 16, EASE.out);
        return (
          <g opacity={z}>
            <g opacity={a} transform={`translate(0 ${14 * (1 - a)})`}>
              {rate.about && <SvgText x={290} y={330} size={48} weight={700} fill={COLORS.ink2}>about</SvgText>}
              <SvgText x={290} y={410} size={112} mono weight={800} fill={COLORS.tealHi}>{rate.text}</SvgText>
            </g>
            <SvgText x={290} y={496} size={50} weight={750}>orders/s</SvgText>
            <SvgText x={290} y={556} size={36} weight={650} fill={COLORS.ink2}>toy numbers</SvgText>
            {iff > 0.01 && <g opacity={Math.min(1, iff * 2)}><SvgText x={290} y={660} size={49} weight={800}>if spread evenly</SvgText><path d={`M104 698 H${lerp(104, 476, iff)}`} stroke={COLORS.tealHi} strokeWidth={8} strokeLinecap="round" /></g>}
          </g>
        );
      })()}
    </g>
  );
};

// ── S05 the month rule ───────────────────────────────────────────────────────────────────────────────────
const RANGE = ['Jan–Apr', 'May–Aug', 'Sep–Dec'];
const Months: React.FC<{ m: DrawerMonths; f: number }> = ({ m, f }) => {
  const k = ramp(f, m.at, 18, EASE.out), st = monthsAt(m, f), hot = Math.min(1, st.fresh[2] / m.count), fair = bump(f, m.fairAt, 50), old = bump(f, m.oldAt, 60), dec = ramp(f, m.decAt, 18, EASE.overshoot), badge = ramp(f, m.hotAt, 16, EASE.overshoot);
  const fly = Array.from({ length: m.count }, (_, i) => ({ i, t: f - (m.newAt + i * m.every) }));
  return (
    <g opacity={k}>
      {/* the rule, then the month it is */}
      {dec < 0.99 && <g opacity={1 - Math.min(1, dec)}><SvgText x={CX} y={400} size={48} weight={700} fill={COLORS.ink2}>Which drawer?</SvgText>{f >= m.ruleAt && <Chip x={CX} y={492} text="the month" size={56} color={COLORS.tealHi} opacity={ramp(f, m.ruleAt, 14, EASE.out)} />}</g>}
      {dec > 0.01 && (
        <g opacity={Math.min(1, dec * 1.4)} transform={`translate(${CX} 330) scale(${0.85 + 0.15 * dec})`}>
          <rect x={-130} y={-110} width={260} height={230} rx={24} fill={COLORS.bg[2]} stroke={COLORS.ink2} strokeWidth={5} /><path d="M-130 -44 H130 M-70 -134 v44 M70 -134 v44" stroke={COLORS.ink2} strokeWidth={8} {...ROUND} />
          <SvgText x={0} y={40} size={92} weight={800} halo={false}>Dec</SvgText>
        </g>
      )}
      {[0, 1, 2].map((i) => {
        const r = slotRect(i), rk = ramp(f, m.ranges[i], 16, EASE.out), h = i === 2 ? hot : 0, bars = ramp(f, m.decAt, 18, EASE.out), said = f >= m.lineAt;
        return (
          <DrawerBox key={i} x={r.x} y={r.y} w={r.w} h={r.h} hot={h} color={COLORS.blueSoft} ring={Math.max(fair, 0)} handle={i === 2 ? 1 - badge : 1}
            front={<Front>
              <SvgText x={36} y={0} size={44} weight={780} anchor="start" halo={false}>{`Drawer ${i + 1}`}</SvgText>
              <SvgText x={262} y={0} size={42} weight={750} anchor="start" fill={COLORS.tealHi} opacity={rk} halo={false}>{RANGE[i]}</SvgText>
              {i === 2 && f >= m.hotAt && <Chip x={r.w / 2 + 24} y={0} text="hot shard" size={44} color={COLORS.coral} opacity={Math.min(1, badge * 1.4)} scale={0.85 + 0.15 * badge} />}
              {bars > 0.01 && <g opacity={bars}><LoadBar x={800} y={8} w={340} v={st.fresh[i] / m.count} hot={h} label={said ? (i === 2 ? 'all the new work' : 'nothing to do') : 'new work'} h={24} size={34} /></g>}
            </Front>}>
            {MONTHS.map((t, j) => j).filter((j) => Math.floor(j / 4) === i).map((j) => { const d = ramp(f, m.ranges[i] + (j % 4) * 5, 14, EASE.out), q = inDrawer(j % 4); return <Receipt key={j} x={q.x} y={q.y - 30 * (1 - d)} w={84} text={MONTHS[j]} size={33} color={COLORS.ink2} hot={old} opacity={d} />; })}
            {i === 2 && fly.filter((x) => x.t >= DROP_F).map(({ i: j }) => { const q = inDrawer(4 + j); return <Receipt key={`n${j}`} x={q.x} y={q.y} w={84} text="Dec" size={33} color={COLORS.ink} opacity={1 - 0.74 * ramp(f, m.oldAt, 18, EASE.out)} />; })}
          </DrawerBox>
        );
      })}
      {/* every new receipt goes the same way */}
      {f >= m.newAt - 10 && <Arrow pts={[{ x: 560, y: slotCy(2) }, { x: 618, y: slotCy(2) }]} color={COLORS.ink2} w={6} head={20} opacity={ramp(f, m.newAt - 10, 12, EASE.out)} />}
      {fly.filter((x) => x.t >= 0 && x.t < DROP_F).map(({ i, t }) => { const u = EASE.smooth(t / DROP_F), q = inDrawer(4 + i); return <Receipt key={i} x={lerp(500, SLOT.x + q.x, u)} y={lerp(slotCy(2), slotRect(2).y + q.y, u) - Math.sin(Math.PI * u) * 46} text="Dec" size={33} color={COLORS.ink} />; })}
      {f >= m.newAt - 8 && Array.from({ length: 5 }, (_, j) => { const d = ramp(f, m.newAt - 8 + j * 5, 14, EASE.out), step = ((f - m.newAt) % m.every) / m.every, busy = f >= m.newAt && f < m.newAt + m.count * m.every; return <Receipt key={`q${j}`} x={500 - j * 92 + (busy ? 92 * (EASE.smooth(Math.max(0, step)) - 1) : 0)} y={slotCy(2)} text="Dec" size={33} color={COLORS.ink2} opacity={d * (busy && j === 4 ? step : 1)} />; })}
      {f >= m.lineAt && <SvgText x={316} y={slotCy(2) - 96} size={42} weight={700} fill={COLORS.ink2} opacity={ramp(f, m.lineAt, 16, EASE.out)}>everyone waits here</SvgText>}
    </g>
  );
};

// ── S12 real world ───────────────────────────────────────────────────────────────────────────────────────
const Head: React.FC<{ text: string; k: number }> = ({ text, k }) => <SvgText x={1820} y={84} size={54} weight={800} anchor="end" opacity={k}>{text}</SvgText>;
const Path: React.FC<{ p: DrawerPath; f: number }> = ({ p, f }) => {
  const out = 1 - ramp(f, p.until, 14, EASE.swift), y = 200, w = 520, h = 420, xs = [100, 700, 1300], a = [ramp(f, p.oneAt, 18, EASE.out), ramp(f, p.replicasAt, 18, EASE.out), ramp(f, p.shardsAt, 18, EASE.out)], busy = bump(f, p.busyAt, 60), tk = ramp(f, p.tool.at, 18, EASE.overshoot), nk = ramp(f, p.tool.noteAt, 16, EASE.out);
  if (out <= 0.01) return null;
  const db = (x: number, yy: number, size: number, c: string) => <DbIcon x={x} y={yy} size={size} color={c} />;
  return (
    <g opacity={out}>
      <Head text={p.name} k={a[0]} />
      {['one database', '+ replicas', 'shards'].map((t, i) => a[i] > 0.01 && (
        <g key={t} opacity={a[i]} transform={`translate(${xs[i]} ${y + 20 * (1 - a[i])})`}>
          <rect width={w} height={h} rx={30} fill={alpha(COLORS.bg[1], 0.9)} /><rect width={w} height={h} rx={30} {...panel(i === 1 ? COLORS.teal : COLORS.blueSoft, 0.7)} />
          {i === 0 && db(w / 2, 170, 190, COLORS.blueSoft)}
          {i === 1 && <g>{db(w / 2, 106, 124, mixHex(COLORS.blueSoft, COLORS.ink, busy))}<Arrow pts={[{ x: 216, y: 168 }, { x: 170, y: 208 }]} color={COLORS.teal} w={5} head={16} /><Arrow pts={[{ x: 304, y: 168 }, { x: 350, y: 208 }]} color={COLORS.teal} w={5} head={16} />{db(140, 262, 92, COLORS.teal)}{db(380, 262, 92, COLORS.teal)}{busy > 0.01 && <SvgText x={w / 2 + 96} y={70} size={38} weight={750} anchor="start" opacity={busy} halo={false}>writes</SvgText>}</g>}
          {i === 2 && [0, 1, 2].map((j) => <g key={j}>{db(110 + j * 150, 164, 124, COLORS.blueSoft)}<SvgText x={110 + j * 150} y={262} size={44} mono weight={780} halo={false}>{j + 1}</SvgText></g>)}
          <SvgText x={w / 2} y={h - 58} size={50} weight={780} halo={false}>{t}</SvgText>
        </g>
      ))}
      {[0, 1].map((i) => <Arrow key={i} pts={[{ x: xs[i] + w + 12, y: y + h / 2 }, { x: xs[i + 1] - 16, y: y + h / 2 }]} color={COLORS.ink2} w={7} head={22} opacity={a[i + 1]} />)}
      {tk > 0.01 && <g opacity={Math.min(1, tk * 1.4)}><Chip x={960} y={740} text={p.tool.text} size={60} color={COLORS.tealHi} scale={0.88 + 0.12 * tk} /><SvgText x={960} y={842} size={46} weight={700} fill={COLORS.ink2} opacity={nk}>{p.tool.note}</SvgText></g>}
    </g>
  );
};

const SQ = 25, SP = 31, GW = 5 * SP + 34, GH0 = 128, GH1 = 146;
const Grid: React.FC<{ g: DrawerGrid; f: number }> = ({ g, f }) => {
  const k = ramp(f, g.at, 18, EASE.out);
  if (k <= 0.01) return null;
  const sp = ramp(f, g.to.at, 40, EASE.smooth), boxes = ramp(f, g.from.at, 30, EASE.out), e1 = bump(f, g.from.eachAt, 60), e2 = bump(f, g.to.eachAt, 60), same = Math.max(bump(f, g.sameAt, 60), bump(f, g.piecesAt, 50)), X0 = 960 - (GRID.gx * GW) / 2, gh = lerp(GH0, GH1, sp), Y0 = 254;
  const y2 = ramp(f, g.to.yearAt, 16, EASE.out), now = sp > 0.5 ? g.to : g.from, nk = sp > 0.5 ? ramp(f, g.to.at + 20, 16, EASE.out) : boxes, eachK = ramp(f, now.eachAt, 16, EASE.out);
  const rowY = (r: number) => 17 + r * lerp(SP, 45, sp);
  return (
    <g opacity={k}>
      <Head text={g.name} k={1} />
      <SvgText x={X0 + 6} y={188} size={64} mono weight={800} anchor="start" fill={mixHex(COLORS.ink, COLORS.tealHi, 0.5 + 0.5 * same)} opacity={ramp(f, g.piecesAt, 16, EASE.out)}>480</SvgText>
      <SvgText x={X0 + 140} y={190} size={48} weight={750} anchor="start" opacity={ramp(f, g.piecesAt, 16, EASE.out)}>pieces</SvgText>
      <SvgText x={690} y={190} size={48} weight={700} fill={COLORS.ink2} opacity={boxes}>{y2 > 0.5 ? g.to.year : g.from.year}</SvgText>
      <g opacity={nk}><SvgText x={1500} y={190} size={56} weight={800} anchor="end">{`${now.databases} databases`}</SvgText><SvgText x={1520} y={190} size={56} weight={800} anchor="start" fill={COLORS.tealHi} opacity={eachK}>{`× ${now.each}`}</SvgText></g>
      {Array.from({ length: GRID.gx * GRID.gy }, (_, i) => {
        const x = X0 + (i % GRID.gx) * GW, y = Y0 + Math.floor(i / GRID.gx) * (gh + 10), pick = i === 0;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            {/* one database around 15 pieces … */}
            <rect x={5} y={0} width={GW - 10} height={GH0 - 6} rx={14} fill={alpha(COLORS.blueSoft, 0.1)} stroke={pick ? mixHex(COLORS.blueSoft, COLORS.ink, e1) : COLORS.blueSoft} strokeWidth={4 + (pick ? 4 * e1 : 0)} opacity={boxes * (1 - sp)} />
            {/* … then one around every row of 5 */}
            {sp > 0.01 && [0, 1, 2].map((r) => <rect key={r} x={5} y={rowY(r) - 7} width={GW - 10} height={SQ + 14} rx={11} fill={alpha(COLORS.blueSoft, 0.1)} stroke={pick && r === 0 ? mixHex(COLORS.blueSoft, COLORS.ink, e2) : COLORS.blueSoft} strokeWidth={4 + (pick && r === 0 ? 4 * e2 : 0)} opacity={sp} />)}
            {Array.from({ length: GRID.rows * GRID.cols }, (_, j) => { const r = Math.floor(j / 5), hot = Math.max(same * 0.7, pick ? e1 : 0, pick && r === 0 ? e2 : 0); return <rect key={j} x={20 + (j % 5) * SP} y={rowY(r)} width={SQ} height={SQ} rx={5} fill={mixHex(COLORS.teal, COLORS.tealHi, hot)} opacity={ramp(f, g.at + 4 + (i % 8) * 2, 14, EASE.out)} />; })}
          </g>
        );
      })}
    </g>
  );
};

export const DrawerStory: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as DrawerStoryProps, f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        {p.hook && <Hook h={p.hook} f={f} />}
        {p.one && <One o={p.one} f={f} />}
        {p.split && <Split s={p.split} f={f} />}
        {p.months && <Months m={p.months} f={f} />}
        {p.path && <Path p={p.path} f={f} />}
        {p.grid && <Grid g={p.grid} f={f} />}
        <NameChips chips={p.chips} f={f} />
      </svg>
      {p.pills.length > 0 && <CornerPills pills={p.pills} />}
      <MemoryTags tags={p.tags} f={f} />
    </div>
  );
};
