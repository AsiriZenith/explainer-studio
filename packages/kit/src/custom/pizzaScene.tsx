// Draws a PizzaView (custom/pizzaModel.ts): the phone, the call line and the pizza shop. The phone stands in the same place as in ServiceMap, so "call line = network line" needs no words.
import React from 'react';
import { mixHex } from './color';
import { SAY_F, type PizzaView, type ShopItem } from './pizzaModel';
import { Glow, Icon, Label, N, PHONE, PacketChip, Panel, Phone, Pizza, ROUND, T, Tile, Trail, bump, lerp, lerpRect, on, pop, sm, tw, win, type IconName, type Rect } from './serviceShared';

export const SHOP: Rect = { x: 1010, y: 196, w: 800, h: 660 };
const BIG: Rect = { x: 770, y: 178, w: 380, h: 680 }, BIG_LEFT: Rect = { ...BIG, x: 390 };
const LINE_Y = PHONE.y + PHONE.h / 2, X0 = PHONE.x + PHONE.w, X1 = SHOP.x;
const ITEM: Record<ShopItem, { name: string; icon: IconName; ok: string; bad: string }> = {
  oven: { name: 'Oven', icon: 'oven', ok: 'hot', bad: 'cold' }, phone: { name: 'Phone', icon: 'handset', ok: 'works', bad: 'dead' },
  driver: { name: 'Driver', icon: 'truck', ok: 'waiting outside', bad: 'gone' }, card: { name: 'Card machine', icon: 'machine', ok: 'works', bad: 'broken' },
};

const Awning: React.FC<{ r: Rect }> = ({ r }) => {
  const n = 8, w = (r.w + 40) / n, x0 = r.x - 20, y = r.y;
  return <g>{Array.from({ length: n }, (_, i) => <path key={i} d={`M${x0 + i * w} ${y} h${w} v52 a${w / 2} 26 0 0 1 ${-w} 0 z`} fill={i % 2 ? mixHex(N.surface, N.yellow, 0.2) : mixHex(N.surface, N.yellow, 0.78)} stroke={N.yellow} strokeWidth={3} {...ROUND} />)}</g>;
};
const Shop: React.FC<{ s: NonNullable<PizzaView['shop']>; f: number }> = ({ s, f }) => {
  const k = on(f, s.at, 18), dark = sm(f, s.darkAt, 18), r = SHOP, lit = 1 - dark;
  return (
    <g opacity={k} transform={`translate(${(1 - k) * 40 - (s.centre ? 450 : 0)} 0)`}>
      <Panel r={{ ...r, y: r.y + 26, h: r.h - 26 }} color={mixHex(N.yellow, N.ink3, 0.55 * dark)} fill={0.07} rx={28} />
      <g opacity={1 - 0.55 * dark}><Awning r={r} /></g>
      <T x={r.x + r.w / 2} y={r.y + 138} size={46} opacity={1 - 0.45 * dark}>{s.title}</T>
      <g opacity={lit}>
        {s.stations.map((x, i) => {
          const cell = { x: r.x + 40 + (i % 2) * 370, y: r.y + 196 + Math.floor(i / 2) * 226, w: 350, h: 204 }, q = pop(f, x.at), b = on(f, x.brokenAt, 12), m = ITEM[x.item], c = mixHex(N.yellow, N.fail, b), hit = Math.max(bump(f, x.at + 4, 36), bump(f, x.lookAt ?? 1e9, 56));
          return q <= 0.01 ? null : (
            <g key={x.item} opacity={Math.min(1, q * 1.4)} transform={`translate(${b > 0 && b < 1 ? Math.sin(f * 2.2) * 6 * (1 - b) : 0} ${(1 - q) * 16})`}>
              <Panel r={cell} color={c} active={Math.max(hit * 0.8, b * 0.7)} fill={0.1} dashed={b > 0.5} rx={24} />
              <Tile x={cell.x + 24} y={cell.y + 24} s={78} color={c} icon={m.icon} />
              <T x={cell.x + 114} y={cell.y + 64} size={tw(m.name, 36) > 214 ? 31 : 36} anchor="start">{m.name}</T>
              <g><Icon name={b > 0.5 ? 'cross' : 'check'} x={cell.x + 48} y={cell.y + 152} size={38} color={b > 0.5 ? N.fail : N.ok} w={6} /><T x={cell.x + 80} y={cell.y + 153} size={33} weight={650} anchor="start" fill={b > 0.5 ? N.failSoft : N.ok}>{b > 0.5 ? m.bad : m.ok}</T></g>
            </g>
          );
        })}
        {s.list && (() => {
          const l = s.list, q = pop(f, l.at), w = 520, x = r.x + (r.w - w) / 2, y = r.y + 186, h = 100 + l.rows.length * 92;
          return <g opacity={Math.min(1, q * 1.4)} transform={`translate(0 ${(1 - q) * 20})`}>
            <rect x={x} y={y} width={w} height={h} rx={18} fill={mixHex(N.surface, N.ink, 0.1)} stroke={N.ink2} strokeWidth={4} /><T x={x + w / 2} y={y + 50} size={38} fill={N.ink2}>Orders</T>
            {l.rows.map((n, i) => { const yy = y + 130 + i * 92, hit = n === l.hit ? sm(f, l.hitAt, 14) : 0; return <g key={n}>{hit > 0.01 && <><Glow r={{ x: x + 24, y: yy - 40, w: w - 48, h: 80 }} rx={18} color={N.ok} k={hit * 0.7} /><rect x={x + 24} y={yy - 40} width={w - 48} height={80} rx={18} fill={mixHex(N.surface, N.ok, 0.16)} stroke={N.ok} strokeWidth={4} opacity={hit} /></>}<T x={x + 56} y={yy} size={44} anchor="start" fill={n === l.hit ? N.ink : N.ink2}>{`Order ${n}`}</T><Icon name="check" x={x + w - 74} y={yy} size={42} color={n === l.hit ? N.ok : N.ink3} w={6} /></g>; })}
          </g>;
        })()}
        {s.rooms && (['counter', 'kitchen'] as const).map((room, i) => {
          const q = pop(f, s.rooms!.at + i * 6), ask = i ? s.rooms!.kitchenAt : s.rooms!.counterAt, a = on(f, ask, 14), c = i ? N.green : N.yellow, cell = { x: r.x + 36 + i * 376, y: r.y + 196, w: 352, h: 420 }, cx = cell.x + cell.w / 2;
          return <g key={room} opacity={Math.min(1, q * 1.4)}>
            <Panel r={cell} color={c} active={Math.max(bump(f, ask, 60), i ? 0 : bump(f, s.rooms!.askAt ?? 1e9, 70))} fill={0.1} /><Tile x={cx - 48} y={cell.y + 30} s={96} color={c} icon={i ? 'oven' : 'receipt'} /><T x={cx} y={cell.y + 172} size={42}>{i ? 'Kitchen' : 'Counter'}</T>
            <g opacity={a} transform={`translate(0 ${(1 - a) * 12})`}><rect x={cx - 142} y={cell.y + 226} width={284} height={150} rx={18} fill={N.surface} stroke={i ? N.ink3 : N.ok} strokeWidth={4} strokeDasharray={i ? '14 12' : undefined} /><T x={cx} y={cell.y + 272} size={38}>Order 42</T><T x={cx} y={cell.y + 328} size={36} fill={i ? N.ink2 : N.ok}>{i ? 'not here yet' : 'paid ✓'}</T></g>
          </g>;
        })}
        {s.rooms?.newsAt !== undefined && f >= s.rooms.newsAt && (() => { const n = s.rooms!, q = pop(f, n.newsAt!), u = sm(f, n.newsAt, 40), x = lerp(r.x + 366, r.x + 412, u), y = r.y + 274; return <g opacity={Math.min(1, q * 1.4)}><path d={`M${r.x + 270} ${r.y + 274} H${r.x + 532}`} stroke={N.ink3} strokeWidth={5} strokeDasharray="4 14" strokeLinecap="round" /><PacketChip x={x} y={y} c={{ text: 'on its way', icon: 'receipt', color: N.yellow }} size={30} /></g>; })()}
        {s.holds && Array.from({ length: s.holds.count }, (_, i) => {
          const cell = { x: r.x + 40 + (i % 3) * 244, y: r.y + 200 + Math.floor(i / 3) * 224, w: 232, h: 204 }, q = pop(f, s.holds!.at + i * s.holds!.every);
          return <g key={i} opacity={Math.min(1, q * 1.4)} transform={`translate(0 ${(1 - q) * 14})`}><Panel r={cell} color={N.wait} fill={0.1} rx={24} /><Icon name="handset" x={cell.x + cell.w / 2} y={cell.y + 78} size={82} color={N.wait} /><T x={cell.x + cell.w / 2} y={cell.y + 160} size={34} fill={N.wait}>on hold</T></g>;
        })}
      </g>
    </g>
  );
};
const CallLine: React.FC<{ c: NonNullable<PizzaView['call']>; f: number }> = ({ c, f }) => {
  const k = sm(f, c.at, 26), b = on(f, c.breaksAt, 10), mid = (X0 + X1) / 2, gap = 62 * b, xEnd = lerp(X0, X1, k), hum = c.breaksAt !== undefined && f >= c.breaksAt ? 0 : k;
  if (k <= 0.01) return null;
  const at = (back?: boolean) => (u: number) => ({ x: back ? lerp(X1 - 170, X0 + 140, u) : lerp(X0 + 140, X1 - 170, u), y: LINE_Y });
  return (
    <g>
      {b < 0.01 ? <g stroke={N.blue} strokeLinecap="round"><path d={`M${X0 + 8} ${LINE_Y} H${xEnd - 8}`} strokeWidth={20} opacity={0.16 * hum} /><path d={`M${X0 + 8} ${LINE_Y} H${xEnd - 8}`} strokeWidth={7} opacity={0.95} /></g> : (
        <g stroke={mixHex(N.blue, N.ink3, b)} strokeWidth={7} strokeDasharray="5 19" strokeLinecap="round"><path d={`M${X0 + 10} ${LINE_Y} H${mid - gap}`} /><path d={`M${mid + gap} ${LINE_Y} H${X1 - 10}`} /></g>
      )}
      {b > 0.01 && <g opacity={b}><Glow r={{ x: mid - 34, y: LINE_Y - 34, w: 68, h: 68 }} rx={34} color={N.fail} k={0.7} /><circle cx={mid} cy={LINE_Y} r={38} fill={N.failFill} stroke={N.fail} strokeWidth={5} /><Icon name="cross" x={mid} y={LINE_Y} size={52} color={N.fail} w={7} /><T x={mid} y={LINE_Y - 78} size={40} fill={N.failSoft}>line dead</T></g>}
      {c.says.map((s, i) => {
        const u = sm(f, s.at, SAY_F), o = on(f, s.at, 6) * (1 - sm(f, s.at + SAY_F - 2, 8)), p = at(s.back)(u);
        return o <= 0.01 ? null : <g key={i} opacity={o}><Trail at={at(s.back)} u={u} color={s.back ? N.ok : N.blue} /><PacketChip x={p.x} y={p.y - 2} c={{ text: s.text, ...(s.icon ? { icon: s.icon } : {}), color: s.back ? N.ok : N.blue }} size={34} /></g>;
      })}
    </g>
  );
};

/** one PizzaView at frame f */
export const PizzaScene: React.FC<{ v: PizzaView; f: number }> = ({ v, f }) => {
  const k = win(f, v.at, v.until);
  if (k <= 0.01) return null;
  const ph = v.phone, cur = ph ? [...ph.screens].reverse().find((s) => f >= s.at) ?? ph.screens[0] : undefined, tap = ph ? Math.max(0, ...ph.tapsAt.map((t) => bump(f, t, 18))) : 0;
  const slide = sm(f, ph?.slideAt, 28), rect = ph?.big ? lerpRect(BIG, v.shop ? PHONE : BIG_LEFT, slide) : PHONE, buzz = Math.max(0, ...v.notices.map((n) => (f >= n.at && f < n.at + 16 ? Math.sin((f - n.at) * 2.6) * 7 * (1 - (f - n.at) / 16) : 0)).map(Math.abs)) * (f % 2 ? 1 : -1);
  return (
    <g opacity={k}>
      {v.call && <CallLine c={v.call} f={f} />}
      {ph && cur && <Phone r={{ ...rect, x: rect.x + buzz }} glow={0.6 + 1.4 * Math.max(0, ...ph.looksAt.map((t) => bump(f, t, 60)))} opacity={on(f, ph.at, 14)} v={{ screen: cur.screen, k: on(f, cur.at, 9), tap, pick: sm(f, ph.pickAt, 12), spin: (f - cur.at) * 9 }} />}
      {v.shop && <Shop s={v.shop} f={f} />}
      {v.notices.map((n, i) => {
        const q = pop(f, n.at), y = 196 + i * 190, both = v.notices.length > 1 && i < 2;
        return q <= 0.01 ? null : <g key={i} opacity={Math.min(1, q * 1.4)} transform={`translate(${(1 - q) * 70} 0)`}><Panel r={{ x: 900, y, w: 640, h: 160 }} color={N.yellow} active={(both ? 0.4 : 0) + Math.max(0, ...v.noticesLookAt.map((t) => bump(f, t + i * 8, 56)))} fill={0.1} /><Tile x={930} y={y + 34} s={92} color={N.yellow} icon="slice" /><T x={1052} y={y + 48} size={32} weight={600} fill={N.ink2} anchor="start">Food app</T><T x={1052} y={y + 104} size={56} anchor="start">{n.text}</T></g>;
      })}
      {v.oks.map((n, i) => { const q = pop(f, n.at), y = 636 + i * 78; return q <= 0.01 ? null : <g key={i} opacity={Math.min(1, q * 1.4)} transform={`translate(${(1 - q) * 30} 0)`}><circle cx={936} cy={y} r={28} fill={mixHex(N.surface, N.ok, 0.18)} stroke={N.ok} strokeWidth={4} /><Icon name="check" x={936} y={y} size={34} color={N.ok} w={6} /><T x={990} y={y + 1} size={40} weight={650} anchor="start">{n.text}</T></g>; })}
      {v.maybes.map((m, i) => {
        const q = pop(f, m.at), y = 386 + i * 226, r = { x: SHOP.x + 44, y, w: SHOP.w - 88, h: 206 }, o = on(f, m.out?.at, 14);
        return q <= 0.01 ? null : (
          <g key={i} opacity={Math.min(1, q * 1.4)} transform={`translate(0 ${(1 - q) * 24})`}>
            <Panel r={r} color={N.ink2} fill={0.07} active={bump(f, m.at, 40) * 0.6} />
            {m.knows ? <Pizza x={r.x + 96} y={y + 103} r={62} /> : <g><circle cx={r.x + 96} cy={y + 103} r={60} fill="none" stroke={N.ink3} strokeWidth={5} strokeDasharray="13 13" /><T x={r.x + 96} y={y + 105} size={62} fill={N.ink2}>?</T></g>}
            <T x={r.x + 184} y={y + (m.out ? lerp(103, 66, o) : 103)} size={44} anchor="start">{m.text}</T>
            {m.out && o > 0.01 && <g opacity={o}>{m.out.pizzas ? Array.from({ length: m.out.pizzas }, (_, j) => <Pizza key={j} x={r.x + 212 + j * 66} y={y + 142} r={29} />) : <circle cx={r.x + 212} cy={y + 142} r={27} fill="none" stroke={N.ink3} strokeWidth={4} strokeDasharray="8 8" />}<T x={r.x + 262 + Math.max(0, m.out.pizzas - 1) * 66} y={y + 143} size={36} weight={650} fill={N.yellow} anchor="start">{m.out.text}</T></g>}
          </g>
        );
      })}
    </g>
  );
};
