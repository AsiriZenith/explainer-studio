// ServiceMap (TASK-039, EP06): the one fixed picture of the video. Phone left, Order in the middle, Payment, Restaurant and Delivery in the right column, curved lines between them.
// Every service keeps its place and its colour for the whole video. States and packets come from services/simulate.ts; the close-ups are in serviceViews.tsx, the pizza shop in pizzaScene.tsx.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { CornerPills } from '../pills/CornerPills';
import { SVCS, sinceAt, stateAt, totalOf, type Packet, type Place, type ServiceSim, type Svc } from '../services';
import { mixHex } from './color';
import { MemoryTags, NameChips } from './flowShared';
import { PizzaScene } from './pizzaScene';
import { buildServices, serviceWindows, type ServiceMapProps } from './serviceModel';
import { BookView, ClocksView, ColumnsView, RowsView, ServersView, SlotsView, StepsView } from './serviceViews';
import { BOX, Broken, Glow, Icon, Label, Line, N, PHONE, PLACE, PacketChip, Panel, Phone, ROUND, SVC, ServiceBox, T, Tile, Trail, bump, curveOf, lerp, lerpRect, on, onCurve, pop, sm, tw, win, type BoxView, type ChipSpec, type Rect, type Tone } from './serviceShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => serviceWindows(props as unknown as ServiceMapProps);

// ── the camera ──────────────────────────────────────────────────────────────────────────────────────────
type Cam = { cx: number; cy: number; z: number; dim: Record<Svc, number>; phone: number };
const HOME: Cam = { cx: 960, cy: 540, z: 1, dim: { order: 1, payment: 1, restaurant: 1, delivery: 1 }, phone: 1 };
export const cameraAt = (p: Pick<ServiceMapProps, 'camera'>, f: number): Cam => {
  let s = HOME;
  for (const c of p.camera) {
    if (f < c.at) break;
    const u = sm(f, c.at, 34);
    let t = HOME;
    if (c.focus !== 'all') {
      const rs = c.focus.map((x) => PLACE[x]), x0 = Math.min(...rs.map((r) => r.x)), x1 = Math.max(...rs.map((r) => r.x + r.w)), y0 = Math.min(...rs.map((r) => r.y)), y1 = Math.max(...rs.map((r) => r.y + r.h));
      // everything in focus stays inside the picture, clear of the chapter label (top) and the tags (bottom)
      const z = Math.max(1, Math.min(c.zoom, 1720 / (x1 - x0), 690 / (y1 - y0))), keep = (v: number, half: number, size: number) => Math.min(size - half / z, Math.max(half / z, v)), foc = c.focus;
      t = { cx: keep((x0 + x1) / 2, 960, 1920), cy: keep((y0 + y1) / 2, 540, 1080), z, dim: Object.fromEntries(SVCS.map((q) => [q, foc.includes(q) ? 1 : 0.28])) as Record<Svc, number>, phone: 0.28 };
      // what the frame would cut in half goes away: half a box reads as a mistake
      const inside = (r: Rect) => (r.x - t.cx) * z + 960 > 24 && (r.x + r.w - t.cx) * z + 960 < 1896 && (r.y - t.cy) * z + 540 > 110 && (r.y + r.h - t.cy) * z + 540 < 1010;
      for (const q of SVCS) if (!foc.includes(q) && !inside(PLACE[q])) t.dim[q] = 0;
      if (!inside(PHONE)) t.phone = 0;
    }
    s = { cx: lerp(s.cx, t.cx, u), cy: lerp(s.cy, t.cy, u), z: lerp(s.z, t.z, u), dim: Object.fromEntries(SVCS.map((q) => [q, lerp(s.dim[q], t.dim[q], u)])) as Record<Svc, number>, phone: lerp(s.phone, t.phone, u) };
  }
  return s;
};

// ── one program ─────────────────────────────────────────────────────────────────────────────────────────
const MONO: Rect = { x: 455, y: 150, w: 1010, h: 720 };
const HOMES: Record<Svc, Rect> = { order: { x: 500, y: 270, ...BOX }, payment: { x: 990, y: 270, ...BOX }, restaurant: { x: 500, y: 490, ...BOX }, delivery: { x: 990, y: 490, ...BOX } };
const dots = (r: Rect, n: number, k: number, color: string) => <g>{Array.from({ length: n }, (_, i) => { const a = Math.max(0, Math.min(1, k * n - i)); return a <= 0 ? null : <g key={i} opacity={a} fill={color}><circle cx={r.x + 44 + i * 23} cy={r.y + 138} r={7} /><path d={`M${r.x + 35 + i * 23} ${r.y + 160} a9 9 0 0 1 18 0 z`} /></g>; })}</g>;

const statusOf = (p: ServiceMapProps, sim: ServiceSim, svc: Svc, f: number): { text: string; tone: Tone; at: number } | undefined => {
  const say = [...p.says].reverse().find((s) => s.service === svc && f >= s.at && (s.until === undefined || f < s.until));
  if (say) return { text: say.text, tone: say.tone, at: say.at };
  const since = (t: (s: ReturnType<typeof stateAt>) => unknown) => sinceAt(sim, f, t).since, s = stateAt(sim, f);
  if (s.down.includes(svc)) return { text: 'down', tone: 'fail', at: since((q) => q.down.includes(svc)) };
  if (s.slow.includes(svc)) return { text: 'slow', tone: 'wait', at: since((q) => q.slow.includes(svc)) };
  if (s.timedOut.includes(svc)) return { text: 'no answer', tone: 'wait', at: since((q) => q.timedOut.includes(svc)) };
  if (s.waiting.includes(svc)) return { text: 'waiting…', tone: 'wait', at: since((q) => q.waiting.includes(svc)) };
  if (p.status.mode === 'off' || f < p.status.at) return undefined;
  if (p.status.mode === 'order') { if (svc === 'delivery') return undefined; const v = sinceAt(sim, f, (q) => q.version[svc]); return v.now ? { text: svc === 'payment' ? p.status.paid : p.status.new, tone: 'ok', at: v.since } : { text: p.status.old, tone: 'wait', at: Math.max(p.status.at, v.since) }; }
  if (svc === 'payment' && !p.book && totalOf(s) > 0) return { text: `$${totalOf(s)} charged`, tone: 'ok', at: since(totalOf) };
  if (s.answer[svc] !== undefined) return { text: `got “${s.answer[svc]}”`, tone: 'ok', at: since((q) => q.answer[svc]) };
  return { text: 'running', tone: 'ok', at: Math.max(p.status.at, since((q) => q.down.includes(svc) || q.slow.includes(svc) || q.waiting.includes(svc))) };
};
const chipOf = (pk: Packet): ChipSpec => {
  const from = pk.a === 'phone' ? N.ink2 : SVC[pk.a].color, key = pk.key ? { key: pk.key } : {};
  if (pk.as === 'answer') return { text: pk.text, icon: 'check', color: N.ok, ...key };
  if (pk.as === 'news') return { text: pk.text, icon: 'receipt', color: from, ...key };
  return /^\d+$/.test(pk.text) ? { text: `order ${pk.text}`, icon: 'slice', color: N.yellow } : { text: pk.text, icon: 'wallet', color: from, ...key };
};
/** along the line between two boxes, but never on top of them */
const along = (a: Place, b: Place) => { const c = curveOf(a, b), near = a === 'phone' || b === 'phone'; return (u: number) => onCurve(c, near ? lerp(-0.1, 1.1, u) : lerp(0.14, 0.86, u)); };

export const ServiceMap: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ServiceMapProps, f = useCurrentFrame(), { sim, rows } = buildServices(p), s = stateAt(sim, f), m = p.mono;
  const cam = cameraAt(p, f), split = m ? sm(f, m.splitAt, 40) : 1;
  const shop = Math.max(0, ...p.shops.map((q) => sm(f, q.at - 4, 14) * (q.until === undefined ? 1 : 1 - sm(f, q.until + 2, 16))));
  const over = Math.max(shop, p.rows ? on(f, p.rows.at - 6, 14) : 0, p.code ? sm(f, p.code.at - 1, 1) * (1 - sm(f, p.code.until, 16)) : 0, p.columns ? on(f, p.columns.at - 6, 16) : 0, p.steps ? on(f, p.steps.at - 6, 16) : 0);
  const servers = p.servers ? sm(f, p.servers.at, 20) * (1 - sm(f, p.servers.until, 20)) : 0, slots = p.slots ? sm(f, p.slots.at, 20) * (1 - sm(f, p.slots.until, 18)) : 0, bigK = p.big ? win(f, p.big.at, p.big.until, 18) : 0;
  const mapK = on(f, p.at, 18) * (1 - over) * (1 - bigK), show = (q: Svc) => p.boxes.includes(q);
  const ntp = p.clocks?.ntp, asked = ntp ? win(f, ntp.at, ntp.until, 14) : 0;
  const lineK = (q: Svc) => (1 - asked) * (m ? on(f, m.linesAt + ['order', 'payment', 'restaurant', 'delivery'].indexOf(q) * 9, 4) : 1), draw = (q: Svc) => (m ? sm(f, m.linesAt + ['order', 'payment', 'restaurant', 'delivery'].indexOf(q) * 9, 26) : 1);
  const boxDim = (q: Svc) => cam.dim[q] * (1 - servers) * (q === 'order' || (q !== 'payment' && slots > 0) ? 1 - slots : 1);
  const hot = (q: Svc) => Math.max(0, ...sim.packets.filter((x) => (x.a === q || x.b === q) && !(q === 'order' && x.a !== 'phone' && x.b !== 'phone' && false)).map((x) => win(f, x.t0, Math.min(x.end, x.breakAt ?? x.t1), 8)));
  const active = (q: Svc) => Math.max(0, ...sim.packets.map((x) => (x.b === q && x.fate === 'ok' ? bump(f, x.t1 - 3, 40) : x.a === q ? bump(f, x.t0 - 8, 34) : 0)), ...p.rings.filter((r) => r.service === q).map((r) => bump(f, r.at, 70)), ...(m ? m.blocks.filter((b) => b.service === q).map((b) => bump(f, b.at, 36)) : []));
  const ph = p.phone, scr = ph ? [...ph.screens].reverse().find((x) => f >= x.at) ?? ph.screens[0] : undefined, tap = ph ? Math.max(0, ...ph.tapsAt.map((t) => bump(f, t, 18))) : 0, phoneK = ph ? on(f, ph.at, 16) * (1 - servers) * (1 - slots) : 0;
  const wait = [...p.events].reverse().find((e) => e.kind === 'wait' && f >= e.at), waitGone = wait ? Math.min(1e9, ...p.events.filter((e) => e.kind === 'reset' && e.at > wait.at).map((e) => e.at)) : 0;
  const box = (svc: Svc) => {
    const st = statusOf(p, sim, svc, f), r = m ? lerpRect(HOMES[svc], PLACE[svc], split) : PLACE[svc], born = m ? pop(f, m.blocks.find((b) => b.service === svc)?.at ?? m.at) : 1;
    const v: BoxView = { svc, r, active: active(svc), down: s.down.includes(svc) ? on(f, sinceAt(sim, f, (q) => q.down.includes(svc)).since, 14) : 0, slow: s.slow.includes(svc) ? on(f, sinceAt(sim, f, (q) => q.slow.includes(svc)).since, 14) : 0, ...(st ? { status: st, statusK: on(f, st.at, 12) } : {}), db: m ? pop(f, m.dataAt + SVCS.indexOf(svc) * 7) : 1, opacity: boxDim(svc) * Math.min(1, born * 1.4) };
    return (
      <ServiceBox key={svc} {...v}>
        {m && split < 0.5 && [m.busy, m.quiet].map((b, i) => (b && b.service === svc && f >= b.at ? <g key={i} opacity={1 - split * 2}>{dots(r, b.dots, sm(f, b.at, 26), SVC[svc].color)}<T x={r.x + 52 + b.dots * 23} y={r.y + 150} size={30} weight={650} anchor="start" fill={N.ink2} opacity={on(f, b.at + 8, 12)}>{b.text}</T></g> : null))}
        {m?.shipAt !== undefined && (() => { const k = win(f, m.shipAt + SVCS.indexOf(svc) * 11, m.splitAt + 6, 12); return k <= 0.01 ? null : <g opacity={k}><circle cx={r.x + r.w - 22} cy={r.y + 14 - 12 * bump(f, m.shipAt + SVCS.indexOf(svc) * 11, 30)} r={32} fill={mixHex(N.surface, SVC[svc].color, 0.3)} stroke={SVC[svc].color} strokeWidth={4} /><Icon name="up" x={r.x + r.w - 22} y={r.y + 14 - 12 * bump(f, m.shipAt + SVCS.indexOf(svc) * 11, 30)} size={40} color={N.ink} /></g>; })()}
      </ServiceBox>
    );
  };
  const camT = `translate(960 540) scale(${cam.z.toFixed(5)}) translate(${(-cam.cx).toFixed(3)} ${(-cam.cy).toFixed(3)})`;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {mapK > 0.01 && <g opacity={mapK} transform={camT}>
          {/* one program: a frame around the four blocks, with one database; it opens when the blocks slide out */}
          {m && split < 0.99 && (() => { const k = on(f, m.at, 18) * (1 - split), r = lerpRect(MONO, { x: 330, y: 110, w: 1540, h: 820 }, split); return <g opacity={k}><Panel r={r} color={N.ink2} fill={0.06} rx={34} /><T x={r.x + 50} y={r.y + 62} size={50} anchor="start">{m.title}</T><g transform={`translate(0 ${split * 60})`}><Icon name="db" x={890} y={782} size={104} color={N.ink2} w={4.5} /><T x={960} y={782} size={36} weight={650} fill={N.ink2} anchor="start">one database</T></g></g>; })()}
          {m?.oneAt !== undefined && (() => { const k = win(f, m.oneAt, m.oneGoneAt ?? m.linesAt - 14, 20); return k <= 0.01 ? null : <g opacity={k}><rect x={404} y={126} width={1452} height={776} rx={40} fill="none" stroke={N.ink2} strokeWidth={4} strokeDasharray="6 18" strokeLinecap="round" /><T x={655} y={186} size={44} fill={N.ink2}>looks like one app</T></g>; })()}

          {ph && phoneK * cam.phone > 0.01 && show('order') && <Line a="phone" b="order" color={mixHex(N.ink2, N.blue, 0.4)} k={phoneK * cam.phone * lineK('order')} draw={draw('order')} hot={hot('phone' as Svc)} />}
          {(['payment', 'restaurant', 'delivery'] as const).filter(show).map((q) => { const dead = s.down.includes(q) ? 1 : 0; return <Line key={q} a="order" b={q} color={mixHex(SVC[q].color, N.ink3, 0.7 * dead)} dashed={dead > 0} k={Math.min(cam.dim[q], cam.dim.order) * (1 - servers) * (1 - slots) * lineK(q)} draw={draw(q)} hot={Math.max(0, ...sim.packets.filter((x) => x.a === q || x.b === q).map((x) => win(f, x.t0, Math.min(x.end, x.breakAt ?? x.t1), 8)))} />; })}
          {ph && scr && <Phone r={PHONE} opacity={phoneK * cam.phone} v={{ screen: scr.screen, k: on(f, scr.at, 9), tap, spin: (f - scr.at) * 9 }} />}
          {SVCS.filter(show).map(box)}
          {m?.callsAt !== undefined && (['order', 'payment', 'restaurant', 'delivery'] as const).filter(show).map((q, i) => { const k = pop(f, m.callsAt! + i * 7), a = q === 'order' ? { x: (PHONE.x + PHONE.w + PLACE.order.x) / 2, y: PHONE.y + PHONE.h / 2 } : onCurve(curveOf('order', q), 0.6); return k <= 0.01 ? null : <g key={q} transform={`translate(${a.x} ${a.y}) scale(${k})`}><circle r={36} fill={N.surface} stroke={q === 'order' ? N.blue : SVC[q].color} strokeWidth={5} /><Icon name="handset" x={0} y={0} size={44} color={N.ink} /></g>; })}

          {/* the wait: a ring above Order that runs out */}
          {wait && wait.kind === 'wait' && (() => {
            const k = win(f, wait.at, Math.min(waitGone, s.answer[wait.service] !== undefined ? sinceAt(sim, f, (q) => q.answer[wait.service]).since + 30 : 1e9)), u = Math.max(0, Math.min(1, (f - wait.at) / (wait.until - wait.at))), x = PLACE.order.x + 70, y = PLACE.order.y - 78, R = 48, L = 2 * Math.PI * R, up = on(f, wait.until, 10), got = s.answer[wait.service] !== undefined;
            return k <= 0.01 ? null : <g opacity={k}><circle cx={x} cy={y} r={R} fill={N.surface} stroke={N.ink3} strokeOpacity={0.5} strokeWidth={9} /><circle cx={x} cy={y} r={R} fill="none" stroke={got ? N.ok : N.wait} strokeWidth={9} strokeDasharray={L} strokeDashoffset={up > 0 ? 0 : L * u} transform={`rotate(-90 ${x} ${y})`} strokeLinecap="round" /><path d={`M${x} ${y} V${y - 27}`} stroke={N.wait} strokeWidth={6} strokeLinecap="round" transform={`rotate(${360 * u} ${x} ${y})`} /><circle cx={x} cy={y} r={5} fill={N.wait} />
              <T x={x + 72} y={y} size={42} fill={N.wait} anchor="start">{got ? '' : up > 0.3 ? 'timeout' : ''}</T></g>;
          })()}
          {p.labels.filter((l) => l.place !== 'top').map((l) => { const k = win(f, l.at, l.until), at = l.place === 'order' ? { x: PLACE.order.x + BOX.w / 2, y: PLACE.order.y - 66 } : l.place === 'phone' ? { x: PHONE.x + PHONE.w / 2, y: PHONE.y + PHONE.h + 60 } : { x: 1130, y: PLACE.order.y + BOX.h + 96 }; return <Label key={l.text + l.at} {...at} text={l.text} tone={l.tone} size={l.place === 'phone' ? 34 : 40} opacity={k * (l.place === 'phone' ? cam.phone : 1)} />; })}

          {/* what travels */}
          {sim.packets.map((pk, i) => {
            if (f < pk.t0 || f > pk.end + 14) return null;
            const c = chipOf(pk), go = along(pk.a, pk.b), near = pk.a === 'phone' || pk.b === 'phone', u = sm(f, pk.t0, pk.t1 - pk.t0), end = 1 - on(f, pk.end, 12), sc = near ? 0.86 : 1;
            if (pk.fate === 'lost' && f >= pk.breakAt!) { const e = go(sm(pk.breakAt!, pk.t0, pk.t1 - pk.t0)); return <Broken key={i} id={`p${i}`} x={e.x} y={e.y} c={c} k={sm(f, pk.breakAt, 14)} opacity={end} {...(pk.label ? { label: pk.label } : {})} />; }
            if (pk.fate === 'stuck' && f >= pk.t1) { const e = go(1), b = bump(f, pk.t1, 16); return <PacketChip key={i} x={e.x - 18 * b - 26} y={e.y} c={c} opacity={end} />; }
            const e = go(u), o = on(f, pk.t0, 6) * (pk.fate === 'ok' ? 1 - on(f, pk.t1 - 2, 8) : 1);
            return o <= 0.01 ? null : <g key={i} opacity={o}><Trail at={go} u={u} color={c.color} /><PacketChip x={e.x} y={e.y} c={c} scale={sc * lerp(0.7, 1, Math.min(1, u * 6))} /></g>;
          })}

          {p.insets.map((q) => { const k = win(f, q.at, q.until), r: Rect = { x: 380, y: 690, w: 550, h: 196 }, off = on(f, q.at + 14, 12); return k <= 0.01 ? null : (
            <g key={q.at} opacity={k} transform={`translate(0 ${(1 - k) * 18})`}>
              <Panel r={r} color={q.kind === 'crash' ? mixHex(N.ink2, N.fail, off) : N.ink2} dashed={q.kind === 'crash' && off > 0.5} fill={0.07} />
              {q.kind === 'copy' ? <><Icon name="db" x={r.x + 160} y={r.y + 74} size={84} color={N.blue} /><Icon name="db" x={r.x + 390} y={r.y + 74} size={84} color={N.blue} /><path d={`M${r.x + 212} ${r.y + 74} h${126 * sm(f, q.at + 8, 20)}`} stroke={N.blue} strokeWidth={5} strokeLinecap="round" /></>
                : <>{SVCS.map((v, i) => <Tile key={v} x={r.x + 68 + i * 108} y={r.y + 28} s={86} color={mixHex(SVC[v].color, N.ink3, 0.9 * off)} icon={SVC[v].icon} />)}<g opacity={off}><path d={`M${r.x + 50} ${r.y + 71} H${r.x + r.w - 50}`} stroke={N.fail} strokeWidth={7} strokeLinecap="round" /></g></>}
              <T x={r.x + r.w / 2} y={r.y + 156} size={34} weight={650} fill={q.kind === 'crash' ? N.failSoft : N.ink2}>{q.text}</T>
            </g>
          ); })}
        </g>}

        {p.servers && <g opacity={1 - over}><ServersView p={p} sim={sim} f={f} /></g>}
        {p.slots && over < 0.99 && <g opacity={1 - over}><SlotsView p={p} sim={sim} f={f} /></g>}
        {p.code && (() => { const c = p.code, k = win(f, c.at, c.until), done = pop(f, c.runAt), r: Rect = { x: 430, y: 270, w: 1060, h: 480 }; return k <= 0.01 ? null : <g opacity={k}><Panel r={r} color={N.blue} fill={0.09} rx={34} /><T x={r.x + 56} y={r.y + 70} size={44} anchor="start">One program</T><Tile x={r.x + r.w - 266} y={r.y + 30} s={78} color={SVC.order.color} icon="receipt" /><path d={`M${r.x + r.w - 176} ${r.y + 69} h${30 * sm(f, c.at + 20, 16)}`} stroke={N.ink2} strokeWidth={6} strokeLinecap="round" /><Tile x={r.x + r.w - 134} y={r.y + 30} s={78} color={SVC.payment.color} icon="card" /><rect x={r.x + 56} y={r.y + 128} width={r.w - 112} height={128} rx={24} fill={N.bg[2]} stroke={N.blue} strokeWidth={3} strokeOpacity={0.6} /><T x={r.x + r.w / 2} y={r.y + 193} size={50} mono weight={650} opacity={on(f, c.at + 14, 14)}>{c.text}</T>{done > 0.01 && <g opacity={Math.min(1, done * 1.4)} transform={`translate(${960} ${r.y + 364}) scale(${0.85 + 0.15 * done})`}><circle cx={-190} cy={0} r={44} fill={mixHex(N.surface, N.ok, 0.2)} stroke={N.ok} strokeWidth={5} /><Icon name="check" x={-190} y={0} size={54} color={N.ok} w={7} /><T x={-120} y={2} size={52} fill={N.ok} anchor="start">done, right there</T></g>}</g>; })()}
        {p.rows && <RowsView p={p} rows={rows} f={f} />}
        {p.clocks && over < 0.99 && <g opacity={1 - over}><ClocksView p={p} f={f} /></g>}
        {p.book && mapK > 0.01 && <g opacity={mapK}><BookView p={p} sim={sim} f={f} /></g>}
        {p.maybes && (() => { const v = p.maybes, o = 1 - sm(f, v.until, 16); return o <= 0.01 ? null : <g opacity={o}>{v.items.map((q, i) => { const k = pop(f, q.at), r: Rect = { x: 110 + i * 432, y: 668, w: 404, h: 214 }, c = q.icon === 'check' ? N.ok : q.icon === 'wait' ? N.wait : q.icon === 'cross' ? N.fail : N.ink2; return k <= 0.01 ? null : <g key={q.text} opacity={Math.min(1, k * 1.4)} transform={`translate(0 ${(1 - k) * 26})`}><Panel r={r} color={N.ink2} fill={0.08} active={0.7 * bump(f, q.at, 36)} /><Icon name={q.icon === 'lost' ? 'lost' : q.icon} x={r.x + 62} y={r.y + 62} size={58} color={c} /><T x={r.x + 112} y={r.y + 62} size={38} weight={600} fill={N.ink2} anchor="start">maybe …</T><T x={r.x + 32} y={r.y + 146} size={38} anchor="start">{q.text}</T></g>; })}</g>; })()}
        {p.columns && <ColumnsView p={p} f={f} />}
        {p.steps && <StepsView p={p} f={f} />}
        {p.shops.map((v, i) => <PizzaScene key={i} v={v} f={f} />)}
        {p.big && bigK > 0.01 && (() => { const b = p.big, L = `${b.left} =`, a = tw(L, 104), w = a + 34 + tw(b.right, 104), x = 960 - w / 2, u = sm(f, b.rightAt + 12, 26); return <g opacity={bigK * on(f, b.at + 14, 14)}>
          <Glow r={{ x: 884, y: 230, w: 152, h: 152 }} rx={76} color={N.wait} k={0.8} /><circle cx={960} cy={306} r={76} fill={N.surface} stroke={N.wait} strokeWidth={11} /><path d="M960 306 V258 M960 306 L992 326" stroke={N.wait} strokeWidth={10} fill="none" {...ROUND} />
          {(p.maybes?.items ?? []).map((q, i) => { const o = on(f, b.rightAt + 24 + i * 5, 14); return <g key={q.text} opacity={o}><Icon name={q.icon} x={960 + (i - 1.5) * 150 - 30} y={740} size={56} color={N.ink2} /><T x={960 + (i - 1.5) * 150 + 26} y={741} size={56} fill={N.ink2}>?</T></g>; })}
          <T x={x} y={520} size={104} weight={800} anchor="start" fill={N.wait}>{L}</T><g opacity={on(f, b.rightAt, 16)}><T x={x + a + 34} y={520} size={104} weight={800} anchor="start">{b.right}</T></g><path d={`M${x + a + 38} 604 h${(w - a - 40) * u}`} stroke={N.okLine} strokeWidth={13} opacity={Math.min(1, u * 5)} {...ROUND} /></g>; })()}
        {p.labels.filter((l) => l.place === 'top').map((l) => <Label key={l.text + l.at} x={1826} y={76} anchor="end" text={l.text} tone={l.tone} size={34} opacity={win(f, l.at, l.until)} />)}
        <NameChips chips={p.chips} f={f} />
      </svg>
      {p.pills.length > 0 && <CornerPills pills={p.pills} />}
      <MemoryTags tags={p.tags} f={f} />
    </div>
  );
};

