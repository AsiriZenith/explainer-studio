// The close-ups that belong to ServiceMap (TASK-039): five servers inside Order, Order's slots, the three rows of S05, Payment's records, clocks and log, two columns, steps.
// Pure drawings of the state they are given; no numbers are typed here, except places.
import React from 'react';
import { hms, loadsOf, readLog, sinceAt, stateAt, totalOf, type LogLine, type ServiceSim, type StoryRow, type Svc } from '../services';
import { mixHex } from './color';
import { ROW_F, clockAt, skewAt, type ServiceMapProps } from './serviceModel';
import { Broken, Glow, Icon, KeyTag, Label, N, PLACE, PacketChip, Panel, ROUND, SVC, Status, T, TONE, Tile, Trail, bump, lerp, lerpRect, on, pop, sm, tw, win, type ChipSpec, type Rect, type Tone } from './serviceShared';

const INNER: Rect = { x: 150, y: 150, w: 1620, h: 730 };
/** S07: the Order box opens up: five servers, their loads, and the line they can take safely */
export const ServersView: React.FC<{ p: ServiceMapProps; sim: ServiceSim; f: number }> = ({ p, sim, f }) => {
  const v = p.servers!, k = sm(f, v.at, 28) * (1 - sm(f, v.until, 20));
  if (k <= 0.01) return null;
  const s = stateAt(sim, f), r = lerpRect(PLACE.order, INNER, k), inn = Math.max(0, (k - 0.65) / 0.35), chg = sinceAt(sim, f, (q) => loadsOf(q).join()), before = chg.was === undefined || chg.was === '' ? s.servers.map(() => 0) : chg.was.split(',').map(Number), now = loadsOf(s), u = sm(f, chg.since, 24);
  const n = s.servers.length, base = 780, px = 1.04, x0 = 440, gap = 284, yTop = 296, safeY = base - s.safe * px, sk = sm(f, v.safeAt, 24), alive = s.servers.map((up, i) => (up ? i : -1)).filter((i) => i >= 0);
  return (
    <g opacity={Math.min(1, k * 3)}>
      <Panel r={r} color={N.blue} active={0.5} fill={0.08} rx={28} />
      <g opacity={inn}>
        <Tile x={190} y={184} s={84} color={N.blue} icon="receipt" /><T x={296} y={227} size={46} anchor="start">Order</T><T x={296 + tw('Order', 46) + 26} y={229} size={36} weight={600} anchor="start" fill={N.ink2}>{alive.length === n ? `${n} servers` : `${alive.length} of ${n} servers up`}</T>
        {s.rps > 0 && <T x={1730} y={229} size={44} anchor="end" opacity={on(f, sinceAt(sim, f, (q) => q.rps > 0).since, 14)}>{`${s.rps.toLocaleString('en-US')} requests a second`}</T>}
        {/* requests rain down on the servers that are left: always the same total */}
        {s.rps > 0 && alive.length > 0 && Array.from({ length: 30 }, (_, i) => { const q = ((f * 1.0 + i * 19.7) % 46) / 46, c = alive[i % alive.length], x = x0 + c * gap + (((i * 37) % 7) - 3) * 13, end = base - now[c] * px - 74; return <circle key={i} cx={x} cy={lerp(yTop, Math.max(yTop + 20, end), q)} r={6} fill={N.blue} opacity={0.75 * Math.sin(Math.PI * q)} />; })}
        {s.servers.map((up, i) => {
          const load = lerp(before[i] ?? 0, now[i], u), over = s.safe ? load / s.safe : 0, c = !up ? N.ink3 : over > 1.5 ? N.fail : over > 1.02 ? N.wait : N.blue, x = x0 + i * gap, h = Math.max(4, load * px), dead = up ? 0 : on(f, sinceAt(sim, f, (q) => q.servers[i]).since, 14), shake = up && over > 1.5 ? Math.sin(f * 1.7 + i) * 2 : 0;
          return (
            <g key={i} transform={`translate(${shake} 0)`}>
              <rect x={x - 76} y={base - 380} width={152} height={380} rx={20} fill={N.blue} opacity={0.07 * (1 - dead)} />
              {load > 1 && <><Glow r={{ x: x - 66, y: base - h, w: 132, h }} rx={18} color={c} k={over > 1.02 ? 0.6 : 0} /><rect x={x - 66} y={base - h} width={132} height={h} rx={18} fill={mixHex(N.surface, c, 0.62)} stroke={c} strokeWidth={4} /><T x={x} y={base - h - 34} size={48} weight={780} fill={over > 1.5 ? N.failSoft : over > 1.02 ? N.wait : N.ink}>{`${Math.round(load)}`}</T></>}
              {dead > 0.01 && <g opacity={dead}><rect x={x - 66} y={base - 190} width={132} height={190} rx={18} fill={N.failFill} stroke={N.fail} strokeWidth={4} strokeDasharray="14 12" /><Icon name="cross" x={x} y={base - 118} size={74} color={N.fail} w={7} /><T x={x} y={base - 42} size={32} fill={N.failSoft}>down</T></g>}
              <T x={x} y={base + 42} size={32} weight={600} fill={N.ink2}>{`server ${i + 1}`}</T>
            </g>
          );
        })}
        <g opacity={Math.min(1, sk * 3)}><path d={`M340 ${safeY} H${lerp(340, 1700, sk)}`} stroke={N.ok} strokeWidth={5} strokeDasharray="18 13" strokeLinecap="round" /><T x={322} y={safeY} size={36} anchor="end" fill={N.ok}>{`${s.safe} safe`}</T></g>
      </g>
    </g>
  );
};

const SLOT_BOX: Rect = { x: 340, y: 250, w: 850, h: 590 };
/** S07, second step: Payment is slow; every request that waits for it keeps a slot in Order */
export const SlotsView: React.FC<{ p: ServiceMapProps; sim: ServiceSim; f: number }> = ({ p, sim, f }) => {
  const v = p.slots!, k = sm(f, v.at, 26) * (1 - sm(f, v.until, 18));
  if (k <= 0.01) return null;
  const s = stateAt(sim, f), r = lerpRect(PLACE.order, SLOT_BOX, k), inn = Math.max(0, (k - 0.6) / 0.4), n = Math.max(s.slots, ...sim.steps.map((q) => q.state.slots)), full = s.slots > 0 && s.held >= s.slots, fk = full ? on(f, Math.max(v.fullAt, sinceAt(sim, f, (q) => q.held >= q.slots && q.slots > 0).since), 14) : 0, w = 134, g = 20, x0 = SLOT_BOX.x + 40, y0 = SLOT_BOX.y + 138, h = 190;
  const held = sinceAt(sim, f, (q) => q.held), gaveUp = s.held > 0 && held.was !== undefined && Number(held.was) > s.held;
  const turned = sinceAt(sim, f, (q) => q.turnedAway), tb = turned.now > 0 ? f - turned.since : 1e9;
  const edge = { x: SLOT_BOX.x + SLOT_BOX.w, y: SLOT_BOX.y + 150 }, pay = { x: PLACE.payment.x, y: PLACE.payment.y + PLACE.payment.h / 2 }, mx = (edge.x + pay.x) / 2;
  return (
    <g opacity={Math.min(1, k * 3)}>
      {/* everything in here waits at the end of this line */}
      <path d={`M${edge.x} ${edge.y} C${mx} ${edge.y} ${mx} ${pay.y} ${pay.x - 12} ${pay.y}`} fill="none" stroke={N.wait} strokeWidth={5} strokeDasharray="4 16" strokeLinecap="round" strokeDashoffset={-f * 0.25} opacity={inn} />
      <Panel r={r} color={N.blue} active={0.4} fill={0.08} rx={28} />
      <g opacity={inn}>
        <Tile x={SLOT_BOX.x + 28} y={SLOT_BOX.y + 26} s={84} color={N.blue} icon="receipt" /><T x={SLOT_BOX.x + 136} y={SLOT_BOX.y + 68} size={46} anchor="start">Order</T>
        <T x={SLOT_BOX.x + SLOT_BOX.w - 38} y={SLOT_BOX.y + 70} size={38} anchor="end" fill={fk > 0.5 ? N.wait : gaveUp ? N.ok : N.ink2}>{fk > 0.5 ? 'no room left' : `${gaveUp ? 'timeout: ' : ''}${n - s.held} of ${n} places free`}</T>
        {Array.from({ length: n }, (_, i) => {
          const x = x0 + (i % v.perRow) * (w + g), y = y0 + Math.floor(i / v.perRow) * (h + 22), q = sinceAt(sim, f, (z) => z.held > i), a = q.now ? on(f, q.since, 12) : q.was ? 1 - on(f, q.since, 12) : 0;
          return <g key={i}><rect x={x} y={y} width={w} height={h} rx={20} fill={N.surface} stroke={N.blue} strokeWidth={3} opacity={0.55} strokeDasharray={a > 0.5 ? undefined : '10 11'} />{a > 0.01 && <g opacity={a} transform={`translate(${(1 - a) * -26} 0)`}><rect x={x} y={y} width={w} height={h} rx={20} fill={mixHex(N.surface, N.wait, 0.17)} stroke={N.wait} strokeWidth={4} /><Icon name="wait" x={x + w / 2} y={y + 76} size={62} color={N.wait} /><T x={x + w / 2} y={y + 152} size={30} weight={650} fill={N.wait}>waiting</T></g>}</g>;
        })}
        {/* the next one finds no place */}
        {tb < 60 && <g opacity={1 - sm(f, turned.since + 46, 12)}>{(() => { const u = tb < 16 ? tb / 16 : 1 - 0.32 * Math.min(1, (tb - 16) / 14); return <PacketChip x={lerp(96, 252, u)} y={545} c={{ text: 'request', color: N.ink2 }} size={30} />; })()}</g>}
      </g>
    </g>
  );
};

/** S05: three small stories, one under the other: Order left, Payment right, one line */
export const RowsView: React.FC<{ p: ServiceMapProps; rows: StoryRow[]; f: number }> = ({ p, rows, f }) => {
  const v = p.rows!, k = on(f, v.at, 16);
  if (k <= 0.01) return null;
  const L: Rect = { x: 130, y: 0, w: 320, h: 150 }, R: Rect = { x: 1470, y: 0, w: 320, h: 150 }, xa = L.x + L.w, xb = R.x, same = on(f, v.sameAt, 16);
  return (
    <g opacity={k}>
      {v.items.map((it, i) => {
        const q = pop(f, it.at), y = 268 + i * 232, sim = rows[i].sim, s = stateAt(sim, f), cut = sim.packets.find((x) => x.fate !== 'ok')!, hitAt = cut.breakAt ?? cut.t1, asleep = 1 - 0.0 * i;
        if (q <= 0.01) return null;
        const mini = (svc: Svc, r0: Rect, st?: { text: string; tone: Tone }, down = 0) => { const r = { ...r0, y: y - 75 }, c = SVC[svc]; return <g><Panel r={r} color={mixHex(c.color, N.fail, down)} dashed={down > 0.5} rx={24} /><Tile x={r.x + 20} y={r.y + 18} s={62} color={c.color} icon={c.icon} opacity={1 - 0.45 * down} /><T x={r.x + 98} y={r.y + 50} size={38} anchor="start">{c.name}</T>{st && <Status x={r.x + 36} y={r.y + 116} text={st.text} tone={st.tone} size={30} />}</g>; };
        const paid = totalOf(s) > 0, dead = s.down.includes('payment') ? on(f, it.at + 6, 12) : 0, silent = f >= hitAt + 10;
        const at = (a: 'order' | 'payment', w: number) => (u: number) => ({ x: a === 'order' ? lerp(xa + 20 + w / 2, xb - 20 - w / 2, u) : lerp(xb - 20 - w / 2, xa + 20 + w / 2, u), y });
        return (
          <g key={it.fate} opacity={Math.min(1, q * 1.4) * asleep} transform={`translate(0 ${(1 - q) * 22})`}>
            <path d={`M${xa + 8} ${y} H${xb - 8}`} stroke={mixHex(N.blue, N.ink3, silent ? 0.55 : 0)} strokeWidth={5} opacity={0.6} strokeLinecap="round" />
            <g><circle cx={500} cy={y - 78} r={27} fill={mixHex(N.surface, N.ink, 0.12)} stroke={N.ink2} strokeWidth={3} /><T x={500} y={y - 77} size={34}>{`${i + 1}`}</T><T x={544} y={y - 77} size={38} anchor="start">{it.title}</T></g>
            {mini('order', L, silent ? undefined : { text: 'waiting', tone: 'wait' })}
            {silent && (() => { const w = 78 + 6 * same; return <g><rect x={L.x + 24} y={y + 18} width={L.w - 48} height={44} rx={14} fill={mixHex(N.surface, N.ink, 0.06 + 0.14 * same)} stroke={same > 0.01 ? N.ink : N.ink3} strokeWidth={3 + 2 * same} />{[-1, 0, 1].map((d) => <circle key={d} cx={L.x + L.w / 2 + d * (w / 2.6)} cy={y + 40} r={7 + 2 * same} fill={N.ink} />)}</g>; })()}
            {mini('payment', R, dead > 0.5 ? { text: 'down or slow', tone: 'fail' } : paid ? { text: '$20 charged', tone: 'ok' } : { text: f >= hitAt && it.fate === 'request_lost' ? 'heard nothing' : 'running', tone: it.fate === 'request_lost' && f >= hitAt ? 'idle' : 'ok' }, dead)}
            {sim.packets.map((pk, j) => {
              if (f < pk.t0) return null;
              const c: ChipSpec = pk.as === 'answer' ? { text: pk.text, icon: 'check', color: N.ok } : { text: pk.text, icon: 'wallet', color: N.blue }, w = 210, go = at(pk.a as 'order' | 'payment', w), u = sm(f, pk.t0, pk.t1 - pk.t0);
              if (pk.fate === 'lost' && f >= pk.breakAt!) { const e = go(sm(pk.breakAt!, pk.t0, pk.t1 - pk.t0)); return <Broken key={j} id={`r${i}${j}`} x={e.x} y={y} c={c} k={sm(f, pk.breakAt, 14)} />; }
              if (pk.fate === 'ok' && f >= pk.t1) { const o = 1 - on(f, pk.t1, 8); return o <= 0.01 ? null : <PacketChip key={j} {...go(1)} c={c} opacity={o} />; }
              return <g key={j}><Trail at={go} u={u} color={c.color} />{(() => { const e = go(u); return <PacketChip x={e.x} y={e.y} c={pk.fate === 'stuck' && f >= pk.t1 ? { ...c, color: mixHex(c.color, N.ink3, 0.6) } : c} opacity={on(f, pk.t0, 6)} />; })()}</g>;
            })}
          </g>
        );
      })}
    </g>
  );
};

/** S09: what Payment has written down */
export const BookView: React.FC<{ p: ServiceMapProps; sim: ServiceSim; f: number }> = ({ p, sim, f }) => {
  const v = p.book!, k = on(f, v.at, 18);
  if (k <= 0.01) return null;
  const s = stateAt(sim, f), x = 1180, y = 440, w = 640, total = totalOf(s), wrong = total > v.right, ts = sinceAt(sim, f, totalOf), wk = wrong ? on(f, ts.since, 14) : 0;
  return (
    <g opacity={k} transform={`translate(0 ${(1 - k) * 24})`}>
      <Panel r={{ x, y, w, h: 430 }} color={N.purple} fill={0.09} /><Icon name="list" x={x + 56} y={y + 52} size={54} color={N.purple} /><T x={x + 100} y={y + 53} size={40} anchor="start">{v.title}</T>
      <path d={`M${x + 30} ${y + 98} H${x + w - 30}`} stroke={N.purple} strokeWidth={3} opacity={0.6} />
      {[0, 1].map((i) => {
        const q = s.records[i], yy = y + 156 + i * 92, a = q ? on(f, q.at, 14) : 0, seen = q && s.again?.key === q.key ? on(f, s.again!.at, 12) : 0, flash = q ? bump(f, q.at, 40) : 0;
        return <g key={i}>{a <= 0.01 ? <rect x={x + 28} y={yy - 38} width={w - 56} height={76} rx={18} fill="none" stroke={N.purple} strokeWidth={2.5} strokeDasharray="9 12" opacity={0.35} /> : <g opacity={a} transform={`translate(${(1 - a) * 40} 0)`}>
          <Glow r={{ x: x + 28, y: yy - 38, w: w - 56, h: 76 }} rx={18} color={N.ok} k={Math.max(seen, flash * 0.6)} /><rect x={x + 28} y={yy - 38} width={w - 56} height={76} rx={18} fill={mixHex(N.surface, seen > 0.01 ? N.ok : N.purple, 0.14 + 0.08 * seen)} stroke={mixHex(N.purple, N.ok, seen)} strokeWidth={3 + 2 * seen} />
          <KeyTag x={x + 56 + (tw(q.key, 28, true) + 74) / 2} y={yy} text={q.key} /><T x={x + 356} y={yy + 1} size={42}>{`$${q.amount}`}</T><T x={x + w - 58} y={yy + 1} size={36} anchor="end" fill={N.ok}>{seen > 0.5 ? 'seen ✓' : 'paid ✓'}</T>
        </g>}</g>;
      })}
      <path d={`M${x + 30} ${y + 314} H${x + w - 30}`} stroke={N.purple} strokeWidth={3} opacity={0.6} />
      <T x={x + 40} y={y + 372} size={42} anchor="start" fill={N.ink2}>total</T>
      <g transform={`translate(${x + w - 48} ${y + 372}) scale(${1 + 0.14 * bump(f, ts.since, 26)})`}><T x={0} y={0} size={62} weight={800} anchor="end" fill={wrong ? N.failSoft : total ? N.ok : N.ink2}>{`$${total}`}</T></g>
      {wk > 0.01 && <g opacity={wk}><Icon name="cross" x={x + 206} y={y + 372} size={46} color={N.fail} w={7} /><T x={x + 242} y={y + 373} size={38} fill={N.failSoft} anchor="start">paid twice</T></g>}
    </g>
  );
};

/** S11: which data may be late, and which may not */
export const ColumnsView: React.FC<{ p: ServiceMapProps; f: number }> = ({ p, f }) => {
  const v = p.columns!;
  return <g>{v.items.map((c, i) => {
    const k = pop(f, c.at), r: Rect = { x: 170 + i * 810, y: 286, w: 770, h: 464 }, col = TONE[c.tone];
    return k <= 0.01 ? null : <g key={c.title} opacity={Math.min(1, k * 1.4)} transform={`translate(0 ${(1 - k) * 26})`}>
      <Panel r={r} color={col} fill={0.09} /><Tile x={r.x + 36} y={r.y + 36} s={96} color={col} icon={c.tone === 'wait' ? 'clock' : 'shield'} /><T x={r.x + 160} y={r.y + 85} size={50} anchor="start" fill={col}>{c.title}</T>
      {c.rows.map((q, j) => { const a = pop(f, q.at), y = r.y + 170 + j * 128; return a <= 0.01 ? null : <g key={q.text} opacity={Math.min(1, a * 1.4)} transform={`translate(${(1 - a) * 24} 0)`}><rect x={r.x + 36} y={y} width={r.w - 72} height={106} rx={22} fill={mixHex(N.surface, col, 0.1)} stroke={col} strokeOpacity={0.45} strokeWidth={3} /><Icon name={q.icon} x={r.x + 98} y={y + 53} size={58} color={N.ink} /><T x={r.x + 156} y={y + 54} size={44} weight={650} anchor="start">{q.text}</T></g>; })}
    </g>;
  })}</g>;
};

const CLOCK: Partial<Record<Svc, XY2>> = { order: { x: PLACE.order.x, y: PLACE.order.y - 196 }, payment: { x: PLACE.payment.x, y: PLACE.payment.y + PLACE.payment.h + 24 } };
type XY2 = { x: number; y: number };
/** S12: a clock per service, and the two log lines, always sorted by the time that was written down */
export const ClocksView: React.FC<{ p: ServiceMapProps; f: number }> = ({ p, f }) => {
  const v = p.clocks!, out = v.until !== undefined ? 1 - sm(f, v.until, 16) : 1, fixK = sm(f, v.fix?.at, 34), ntp = v.ntp, nk = ntp ? win(f, ntp.at, ntp.until, 18) : 0;
  const log = readLog(v.lines, skewAt(p, f)), old = readLog(v.lines, v.skew), place = (l: LogLine, xs: Array<LogLine>) => xs.findIndex((q) => q.id === l.id), LX = 440, LY = 676, lk = on(f, v.logAt, 16) * (1 - sm(f, v.logGoneAt, 14)), odd = v.fix ? 1 - on(f, v.fix.at, 14) : 1, order = v.lines.every((l) => f >= l.at);
  return (
    <g opacity={out}>
      {v.lines.map((l, i) => {
        const c = CLOCK[l.service]!, k = pop(f, v.at + i * 8), col = SVC[l.service].color, now = clockAt(p, l.service, f) + (v.fix?.service === l.service ? v.fix.by * fixK : 0), cx = c.x + 92, cy = c.y + 86, fixing = l.service === v.fix?.service ? on(f, v.fix?.at, 12) : 0;
        return k <= 0.01 ? null : (
          <g key={l.id} opacity={Math.min(1, k * 1.4)} transform={`translate(0 ${(1 - k) * 18})`}>
            <Panel r={{ x: c.x, y: c.y, w: 430, h: 172 }} color={col} fill={0.09} active={0.6 * bump(f, l.at, 50) + 0.5 * bump(f, v.fix?.at ?? 1e9, 60) * fixing} />
            <circle cx={cx} cy={cy} r={60} fill={N.surface} stroke={col} strokeWidth={6} />{Array.from({ length: 12 }, (_, j) => <path key={j} d="M0 -50 V-43" stroke={N.ink2} strokeWidth={4} transform={`translate(${cx} ${cy}) rotate(${j * 30})`} strokeLinecap="round" />)}
            <path d="M0 6 V-28" stroke={N.ink} strokeWidth={7} transform={`translate(${cx} ${cy}) rotate(${300 + (now / 3600 - 10) * 30})`} strokeLinecap="round" /><path d="M0 9 V-44" stroke={col} strokeWidth={5} transform={`translate(${cx} ${cy}) rotate(${(now % 60) * 6})`} strokeLinecap="round" /><circle cx={cx} cy={cy} r={7} fill={N.ink} />
            {(() => { const plus = fixing * (ntp ? 1 - on(f, ntp.at, 12) : 1); const near = !!ntp && f >= ntp.gapAt; return <><T x={c.x + 292} y={cy - 18 * plus} size={near ? 40 : 48} mono>{hms(Math.floor(now + 1e-6)) + (near ? `.${Math.floor(((now + 1e-6) % 1) * 10)}` : '')}</T>{plus > 0.01 && <T x={c.x + 292} y={cy + 42} size={36} fill={N.ok} opacity={plus}>{`+${v.fix!.by} s`}</T>}</>; })()}
          </g>
        );
      })}
      {lk > 0.01 && <g opacity={lk}>
        <Panel r={{ x: LX, y: LY, w: 1380, h: 212 }} color={N.ink2} fill={0.05} />
        {v.lines.map((l) => { const a = on(f, l.at, 14), swap = v.fix ? sm(f, v.fix.at + 34, 26) : 0, i = lerp(place(l, order ? old : [l]), place(l, order ? log : [l]), v.fix && f >= v.fix.at ? swap : 1), solo = v.lines.filter((q) => f >= q.at).length < 2, y = LY + 60 + (solo ? 0 : i) * 92, t = l.true + (v.skew[l.service] ?? 0) + (v.fix?.service === l.service ? v.fix.by * fixK : 0), hot = v.fix?.service === l.service ? bump(f, v.fix.at, 70) : 0; return a <= 0.01 ? null : <g key={l.id} opacity={a}><rect x={LX + 24} y={y - 38} width={1332} height={76} rx={18} fill={SVC[l.service].color} opacity={0.1 + 0.14 * hot} /><T x={LX + 56} y={y} size={44} mono anchor="start">{hms(Math.round(t))}</T><Tile x={LX + 336} y={y - 30} s={60} color={SVC[l.service].color} icon={SVC[l.service].icon} /><T x={LX + 420} y={y} size={42} weight={650} anchor="start">{l.text}</T></g>; })}
        {order && odd > 0.01 && <Label x={LX + 1340} y={LY + 106} text="paid before ordered?" tone="idle" anchor="end" size={34} opacity={odd * on(f, Math.max(...v.lines.map((l) => l.at)) + 26, 14)} />}
        {v.fix && swapDone(f, v.fix.at) > 0 && <Label x={LX + 1340} y={LY + 106} text="1 second after the order" tone="ok" anchor="end" size={34} opacity={swapDone(f, v.fix.at)} />}
      </g>}
      {nk > 0.01 && ntp && <g opacity={nk}>
        <path d={`M960 ${318} C930 318 900 318 ${CLOCK.order!.x + 442} ${CLOCK.order!.y + 86}`} stroke={N.ink2} strokeWidth={4} fill="none" strokeDasharray="4 15" strokeLinecap="round" strokeDashoffset={-f * 0.7} /><path d={`M1290 318 C1340 318 1340 ${CLOCK.payment!.y + 86} ${CLOCK.payment!.x - 12} ${CLOCK.payment!.y + 86}`} stroke={N.ink2} strokeWidth={4} fill="none" strokeDasharray="4 15" strokeLinecap="round" strokeDashoffset={-f * 0.7} />
        <Panel r={{ x: 960, y: 232, w: 330, h: 172 }} color={N.ink2} active={0.35} fill={0.09} /><Icon name="clock" x={1125} y={290} size={70} color={N.ink} /><T x={1125} y={364} size={38}>time server</T>
        <Label x={1125} y={LY + 106} text={ntp.gap} tone="idle" size={42} opacity={on(f, ntp.gapAt, 14)} />
      </g>}
    </g>
  );
};
const swapDone = (f: number, at: number) => on(f, at + 58, 14);
export const StepsView: React.FC<{ p: ServiceMapProps; f: number }> = ({ p, f }) => {
  const v = p.steps!, k = on(f, v.at, 16);
  return k <= 0.01 ? null : (
    <g opacity={k}><T x={960} y={330} size={58}>{v.title}</T>
      {v.items.map((it, i) => { const q = pop(f, it.at), r: Rect = { x: 150 + i * 560, y: 430, w: 500, h: 270 }, c = SVC[it.service]; return <g key={it.text}>{i > 0 && <path d={`M${r.x - 52} 565 h40 M${r.x - 26} 551 l14 14 -14 14`} stroke={N.ink2} strokeWidth={6} fill="none" opacity={q} {...ROUND} />}{q > 0.01 && <g opacity={Math.min(1, q * 1.4)} transform={`translate(0 ${(1 - q) * 24})`}><Panel r={r} color={c.color} active={bump(f, it.at, 44)} /><T x={r.x + 96} y={r.y + 138} size={150} weight={800} fill={c.color}>{`${i + 1}`}</T><T x={r.x + 180} y={r.y + 104} size={54} anchor="start">{it.text}</T><T x={r.x + 180} y={r.y + 172} size={36} weight={600} fill={N.ink2} anchor="start">{c.name}</T></g>}</g>; })}
    </g>
  );
};
export { ROW_F };
