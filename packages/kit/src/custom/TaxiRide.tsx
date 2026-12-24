// TaxiRide: a taxi drives along a road with one to four stops. It stops, the passenger looks up from the book: have we arrived, or is it something else? The driver can become Claude and the
// roof sign can change its word, so the same ride is later a reply and every stop is a stop_reason. A meter counts tokens, a gate opens, cards fly between passenger, driver and gate.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth, monoWidth } from '../theme/textWidth';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Bubble } from './hotelThings';
import { RIDE, carAt, meterAt, plateScale, plateWidth, rideAt, rideScale, rideWidth, roundAt, sayLines, screenLines, slotLeft, taxiWindows, thingAt, thousands, worryAt, type TaxiRideProps } from './taxiModel';
import { PlaceArt, Skyline, Taxi } from './taxiThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => taxiWindows(props as unknown as TaxiRideProps);

export const TaxiRide: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as TaxiRideProps, f = useCurrentFrame(), c = usePalette(), s = rideScale(p), G = RIDE.ground, base = G + RIDE.sky.lift, car = rideAt(p, f), slot = rideWidth(p) / p.stops.length, on = ramp(f, 0, 18, EASE.out);
  const askK = Math.max(0, ...p.looks.filter((l) => l.ask).map((l) => inOut(f, l.at, l.until))), m = p.claudeAt !== undefined ? ramp(f, p.claudeAt, 24, EASE.smooth) : 0, look = Math.max(0, ...p.looks.map((l) => ramp(f, l.at, 14, EASE.out) * (1 - ramp(f, l.until, 14, EASE.smooth)))), rk = p.roof.then ? ramp(f, p.roof.then.at, 24, EASE.smooth) : 0, roofY = base - 350 * s;
  // camera: the whole road, or close to the car
  const cam = (() => { const at = (k: TaxiRideProps['camera'][number]) => (k.on === 'all' ? { x: 960, y: 540, z: 1 } : { x: car.x + 30 * s, y: base - 176 * s, z: k.zoom }); let v = p.camera.length ? at(p.camera[0]) : { x: 960, y: 540, z: 1 }; p.camera.slice(1).forEach((k) => { if (f < k.at) return; const t = ramp(f, k.at, 36, EASE.smooth), b = at(k); v = { x: lerp(v.x, b.x, t), y: lerp(v.y, b.y, t), z: lerp(v.z, b.z, t) }; }); return v; })(), cy = lerp(540, 520, Math.min(1, (cam.z - 1) * 3));
  const M = p.meter, left = meterAt(p, f), raised = M?.raise ? ramp(f, M.raise.at, 20, EASE.out) : 0, full = M ? Math.max(M.limit, M.raise?.to ?? 0) : 1, dry = M && left === 0 && car.move >= 0, mk = M ? ramp(f, M.at, 18, EASE.out) : 0, mh = M ? Math.max(0, ...M.pulses.map((a) => bump(f, a, 40)), M.raise ? bump(f, M.raise.at, 40) : 0) : 0, B = RIDE.meter;
  const seat = (who: 'rider' | 'driver' | 'thing', i: number) => (who === 'thing' ? { x: thingAt(p, i) + 150 * s, y: G - 150 * s } : { x: car.x + (who === 'rider' ? -84 : 62) * s, y: base - 214 * s });
  const here = Math.max(0, Math.min(p.stops.length - 1, Math.round(car.v) - 1));
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on} transform={`translate(960 ${cy.toFixed(2)}) scale(${cam.z.toFixed(4)}) translate(${(-cam.x).toFixed(2)} ${(-cam.y).toFixed(2)})`}>
          <Skyline y={G} moon={!M && !p.paper && !p.panel} />
          <rect x={-900} y={G} width={3800} height={RIDE.road} fill={mixHex(c.bg[2], c.structure, 0.2)} /><path d={`M -900 ${G} H 2900 M -900 ${G + RIDE.road} H 2900`} stroke={mixHex(c.structure, c.bg[2], 0.25)} strokeWidth={5} /><path d={`M -900 ${G + 50} H 2900`} stroke={mixHex(c.structure, c.ink, 0.3)} strokeWidth={6} strokeDasharray="54 46" opacity={0.6} />
          {p.stops.map((q, i) => {
            const k = ramp(f, q.at, 20, EASE.out), lit = q.litAt !== undefined ? ramp(f, q.litAt, 16, EASE.out) : k, hot = Math.max(0, ...q.pulses.map((a) => bump(f, a, 40)));
            if (q.place === 'sign') {
              const x = slotLeft(p, i) + slot / 2, W = slot - 40, H = RIDE.boardH, y = RIDE.boardY, v = q.is ? ramp(f, q.is.at, 14, EASE.out) : 0, won = q.okAt !== undefined ? ramp(f, q.okAt, 14, EASE.out) : 0, bad = q.is?.is === 'fail' ? v * (1 - won) : 0, good = q.is?.is === 'ok' ? v : won, edge = bad > 0.4 ? c.fail : good > 0.4 ? c.ok : mixHex(c.structure, c.activeHi, Math.max(hot, 0.5 * lit));
              return <g key={i} opacity={(0.45 + 0.55 * lit) * k}><path d={`M ${x} ${y + H} V ${G}`} stroke={mixHex(c.structure, c.ink, 0.2)} strokeWidth={14} /><rect x={x - W / 2} y={y} width={W} height={H} rx={18} fill={mixHex(c.surface, c.active, 0.28 * hot)} stroke={edge} strokeWidth={6 + 3 * hot} strokeDasharray={bad > 0.4 ? '18 13' : undefined} /><SvgText x={x} y={q.sub ? y + 36 : y + H / 2 + 1} size={RIDE.board.size} weight={700} fill={c.ink} halo={false}>{q.text}</SvgText>{q.sub && <SvgText x={x} y={y + 82} size={RIDE.board.sub} weight={700} fill={c.ink2} halo={false}>{q.sub}</SvgText>}{q.is && <Badge x={q.sub ? x - W / 2 + 14 : x + W / 2 - 46} y={y + (q.sub ? H - 4 : H / 2)} is={bad > good ? 'fail' : 'ok'} k={Math.max(bad, good)} r={27} />}</g>;
            }
            const drain = q.place === 'meter' ? (() => { const d = p.moves.find((z) => z.to === i + 1); return d ? Math.max(0, 1 - ramp(f, d.at, d.until - d.at, (t) => t)) : 0; })() : 0;
            return <g key={i} opacity={k * (0.5 + 0.5 * Math.max(lit, hot))} transform={`translate(0 ${((1 - k) * 24).toFixed(2)})`}><PlaceArt place={q.place} x={thingAt(p, i)} y={G + 4} s={s} lit={Math.max(lit * 0.75, hot)} open={q.openAt !== undefined ? ramp(f, q.openAt, 26, EASE.smooth) : 0} bad={q.place === 'meter' && lit > 0.5 && drain === 0 ? 1 : 0} value={`$${Math.ceil(12 * drain)}`} t={f / 30} /></g>;
          })}
          <Taxi x={car.x} y={base} s={s} turn={(car.way / (44 * s)) * 57.3} roof={p.roof.name} roofThen={p.roof.then?.name} rk={rk} m={m} look={look} rider={p.rider} happy={0.6 * (1 - worryAt(p, f))} opacity={car.seen} />
          {askK > 0.01 && !p.says.some((q) => f >= q.at - 6 && f < q.until + 10) && <Bubble x={car.x - 150 * s} y={roofY - 28} w={112} h={88} k={askK} lines={['?']} size={62} line={60} by="thought" tail={{ x: car.x - 128 * s, y: roofY + 64 * s }} />}
          {p.stops.map((q, i) => {
            if (!q.name) return null;
            const N = RIDE.plate, cov = q.name.coveredAt, k = inOut(f, cov ?? q.name.at, q.plateUntil), open = cov !== undefined ? ramp(f, q.name.at, 18, EASE.smooth) : 1, t = q.then ? ramp(f, q.then.at, 18, EASE.smooth) : 0, g = q.gist ? ramp(f, q.gist.at, 14, EASE.out) : 0, g2 = q.gistThen ? ramp(f, q.gistThen.at, 18, EASE.smooth) : 0, v = q.is ? ramp(f, q.is.at, 14, EASE.out) : 0, W = plateWidth(q), hw = (W / 2) * plateScale(p, q), x = Math.max(96 + hw, Math.min(1824 - hw, q.plateSlot !== undefined ? carAt(p, q.plateSlot) : slotLeft(p, i) + slot / 2)), hot = Math.max(0, ...q.pulses.map((a) => bump(f, a, 40)), bump(f, q.name.at, 40)), is = q.is?.is, edge = open < 0.5 ? mixHex(c.structure, c.activeHi, hot) : v > 0.4 && is === 'fail' ? c.fail : v > 0.4 && is === 'ok' ? c.ok : mixHex(c.structure, c.activeHi, Math.max(hot, is === 'go' ? v : 0)), dx = q.is ? -34 : 0, yn = lerp(N.y + N.h / 2, N.y + 42, g);
            const nm = (n: { text: string; mono: boolean }, o: number, dy: number) => (o <= 0.01 ? null : <SvgText x={x + dx} y={yn + dy} size={N.name} weight={700} mono={n.mono} fill={c.ink} opacity={o} halo={false}>{n.text}</SvgText>);
            return (
              <g key={i} opacity={Math.min(1, k) * (1 - Math.max(0, Math.min(1, (cam.z - 1.1) * 2.5)))} transform={`translate(${x} ${(N.y + (1 - k) * 20).toFixed(2)}) scale(${plateScale(p, q)}) translate(${-x} ${-N.y})`}>
                <path d={`M ${x} ${N.y} V ${G + RIDE.road + 4}`} stroke={edge} strokeWidth={6} />
                <g transform={`translate(${x} 0) scale(${(cov !== undefined && open < 1 && open > 0 ? Math.max(0.04, Math.abs(Math.cos(Math.PI * open))) : 1).toFixed(3)} 1) translate(${-x} 0)`}>
                  <rect x={x - W / 2} y={N.y} width={W} height={N.h} rx={20} fill={mixHex(c.surface, c.active, 0.26 * hot * (is === 'fail' ? 1 - v : 1))} stroke={edge} strokeWidth={6 + 2 * hot} strokeDasharray={open >= 0.5 && v > 0.4 && is === 'fail' ? '18 13' : undefined} />
                  {open < 0.5 ? <SvgText x={x} y={N.y + N.h / 2 + 2} size={84} weight={700} fill={c.ink2} halo={false}>?</SvgText> : <>{nm(q.name, 1 - t, -10 * t)}{q.then && nm(q.then, t, 10 * (1 - t))}{q.gist && <SvgText x={x + dx} y={N.y + 94} size={N.gist} weight={600} fill={c.ink2} opacity={g * (1 - g2)} halo={false}>{q.gist.text}</SvgText>}{q.gistThen && <SvgText x={x + dx} y={N.y + 94} size={N.gist} weight={600} fill={c.ink2} opacity={g2} halo={false}>{q.gistThen.text}</SvgText>}
                    {is === 'go' ? (v > 0.01 && <g opacity={v} transform={`translate(${x + W / 2 - 52} ${N.y + N.h / 2})`}><circle r={33} fill={c.bg[2]} stroke={c.active} strokeWidth={5} /><path d="M -15 0 H 14 M 3 -12 L 15 0 L 3 12" fill="none" stroke={c.activeHi} strokeWidth={8} {...ROUND} /></g>) : is && <Badge x={x + W / 2 - 52} y={N.y + N.h / 2} is={is} k={v} r={33} />}</>}
                </g>
              </g>
            );
          })}
          {p.says.map((q, i) => { const k = inOut(f, q.at, q.until); if (k <= 0.01) return null; const n = roundAt(q, f), L = sayLines(q.text), rest = q.rounds ? ` ${n}` : '', W = Math.max(...L.map((l, j) => interWidth(l + (j === L.length - 1 && q.rounds ? ` ${q.rounds.count}` : ''), RIDE.say.size, 700))) + 64, H = L.length * RIDE.say.line + 38, hx = car.x + (q.by === 'rider' ? -84 : 62) * s, x = Math.max(110 + W / 2, Math.min(1810 - W / 2, hx + (q.by === 'rider' ? -20 : 90))), y = roofY - 34 - H / 2; return <Bubble key={i} x={x} y={y} w={W} h={H} k={k} lines={L.map((l, j) => (j === L.length - 1 ? l + rest : l))} size={RIDE.say.size} line={RIDE.say.line} by={q.by === 'driver' && m > 0.5 ? 'claude' : 'guest'} tone={q.by === 'rider' ? p.rider.tone : 'n'} tail={{ x: hx + (q.by === 'rider' ? -34 : 46 * s), y: roofY + (q.by === 'rider' ? 66 : 80) * s }} />; })}
          {p.hands.map((h, i) => { if (f < h.at || f > h.land + 12) return null; const u = ramp(f, h.at, h.land - h.at, EASE.smooth), a = seat(h.from, here), b = seat(h.to, here), W = interWidth(h.text, 40, 700) + 60, up = h.to === 'thing' ? 120 : 270, x = lerp(a.x, b.x, u) + (h.to === 'thing' ? 0 : (h.from === 'rider' ? 1 : -1) * 40 * Math.sin(Math.PI * u)), y = lerp(a.y, b.y, u) - up * Math.sin(Math.PI * u), o = Math.min(1, u * 7) * (1 - ramp(f, h.land, 12, EASE.swift)), cl = h.from === 'driver' && m > 0.5; return <g key={i} opacity={o} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(0.7 + 0.3 * Math.sin(Math.PI * Math.min(1, u + 0.2))).toFixed(3)})`}><rect x={-W / 2} y={-38} width={W} height={76} rx={16} fill={cl ? c.claudeSoft : c.bg[2]} stroke={cl ? c.claude : c.activeHi} strokeWidth={6} /><SvgText x={0} y={1} size={40} weight={700} fill={c.ink} halo={false}>{h.text}</SvgText></g>; })}
        </g>
        {M && mk > 0.01 && (
          <g opacity={mk}>
            <rect x={B.x} y={B.y} width={B.w} height={B.h} rx={26} fill={c.surface} stroke={dry ? c.fail : mixHex(c.structure, c.activeHi, mh)} strokeWidth={6 + 2 * mh} strokeDasharray={dry ? '20 14' : undefined} />
            <SvgText x={B.x + 34} y={B.y + (M.note ? 44 : B.h / 2)} size={38} weight={700} anchor="start" fill={c.ink} halo={false}>{M.label}</SvgText>{M.note && <SvgText x={B.x + 34} y={B.y + 88} size={36} weight={600} anchor="start" fill={c.ink2} halo={false}>{M.note}</SvgText>}
            <rect x={B.x + 350} y={B.y + 42} width={(B.bar * (M.limit + ((M.raise?.to ?? M.limit) - M.limit) * raised)) / full} height={42} rx={14} fill={c.bg[2]} stroke={c.structure} strokeWidth={4} />{left > 0 && <rect x={B.x + 350} y={B.y + 42} width={Math.max(12, (B.bar * left) / full)} height={42} rx={14} fill={c.active} />}
            <SvgText x={B.x + B.w - 40} y={B.y + B.h / 2 + 2} size={80} weight={700} anchor="end" fill={c.ink} halo={false}>{thousands(left)}</SvgText>
          </g>
        )}
        {p.paper && (() => { const q = p.paper, R = RIDE.paper, k = inOut(f, q.at, q.until), cw = monoWidth(q.code, R.size), x = R.x + cw + 116, u = ramp(f, q.writeAt, q.hitAt - q.writeAt, (t) => t), txt = q.text.slice(0, Math.round(q.text.length * u)), hit = ramp(f, q.hitAt, 16, EASE.out), tw = interWidth(q.text, R.size, 600), mw = monoWidth(q.mark, R.size); return k <= 0.01 ? null : (
          <g opacity={k}><rect x={R.x} y={R.y} width={R.w} height={R.h} rx={24} fill={c.surface} stroke={c.structure} strokeWidth={5} /><rect x={R.x} y={R.y} width={cw + 68} height={R.h} rx={24} fill={mixHex(c.surface, c.active, 0.18)} stroke={c.structure} strokeWidth={5} /><SvgText x={R.x + 34} y={R.y + R.h / 2 + 1} size={R.size} weight={700} mono anchor="start" fill={c.ink} halo={false}>{q.code}</SvgText>
            <SvgText x={x} y={R.y + R.h / 2 + 1} size={R.size} weight={600} anchor="start" fill={c.ink} halo={false}>{txt}</SvgText>{u > 0 && u < 1 && <path d={`M ${x + interWidth(txt, R.size, 600) + 8} ${R.y + 28} v 48`} stroke={c.claude} strokeWidth={7} {...ROUND} />}
            {hit > 0.01 && <g opacity={hit}><path d={`M ${x + tw + 16} ${R.y + 20} v 64`} stroke={c.ok} strokeWidth={9} {...ROUND} /><rect x={x + tw + 38} y={R.y + 22} width={mw + 36} height={60} rx={12} fill="none" stroke={c.ink3} strokeWidth={4} strokeDasharray="10 9" /><SvgText x={x + tw + 56} y={R.y + R.h / 2 + 1} size={R.size} weight={600} mono anchor="start" fill={c.ink3} halo={false}>{q.mark}</SvgText></g>}
          </g>); })()}
        {p.panel && (() => { const q = p.panel, X = RIDE.panelX, W = RIDE.x1 - X, Y = RIDE.panel.y, H = RIDE.panel.h, k = ramp(f, q.at, 18, EASE.out), z = RIDE.panel.size, sc = q.screen, sy = Y + 92 + q.rows.length * 74 + 24, sk = sc ? ramp(f, sc.at, 18, EASE.out) : 0, h0 = 104 + 74 * q.rows.length, box = lerp(sc ? h0 : H, H, sk), si = sc ? sc.states.reduce((b, x, i) => (f >= x.at ? i : b), -1) : -1, st = si >= 0 ? sc!.states[si] : undefined, a = st ? ramp(f, st.at, 16, EASE.out) : 0, L = screenLines(st?.text ?? ''), sh = Y + H - sy - 28, edge = st?.is === 'fail' ? c.fail : st?.is === 'ok' ? c.ok : c.structure; return k <= 0.01 ? null : (
          <g opacity={k} transform={`translate(${((1 - k) * 40).toFixed(2)} 0)`}>
            <rect x={X} y={Y} width={W} height={box} rx={28} fill={c.bg[2]} stroke={c.structure} strokeWidth={6} /><SvgText x={X + 32} y={Y + 48} size={42} weight={700} anchor="start" fill={c.ink} halo={false}>{q.title}</SvgText><path d={`M ${X} ${Y + 90} h ${W}`} stroke={c.structure} strokeWidth={5} />
            {q.rows.map((r, i) => { const rk2 = ramp(f, r.at, 16, EASE.out), y = Y + 90 + 74 * i + 44, h = bump(f, r.at, 44); return rk2 <= 0.01 ? null : <g key={i} opacity={rk2}><rect x={X + 14} y={y - 34} width={W - 28} height={68} rx={12} fill={c.active} opacity={0.26 * h} /><SvgText x={X + 32} y={y} size={z} weight={600} anchor="start" fill={c.ink2} halo={false}>{r.key}</SvgText><SvgText x={X + W - (r.is === 'ok' ? 92 : 32)} y={y} size={z} weight={700} anchor="end" fill={c.ink} halo={false}>{r.value}</SvgText>{r.is === 'ok' && <Badge x={X + W - 52} y={y} is="ok" k={rk2} r={26} />}</g>; })}
            {sc && sk > 0.01 && <g opacity={sk}><rect x={X + 28} y={sy} width={W - 56} height={sh} rx={24} fill={mixHex(c.surface, c.ink, 0.05)} stroke={edge} strokeWidth={6} strokeDasharray={st?.is === 'fail' ? '18 13' : undefined} /><SvgText x={X + 56} y={sy + 44} size={36} weight={600} anchor="start" fill={c.ink2} halo={false}>{[...sc.states.slice(0, si + 1)].reverse().find((x) => x.title)?.title ?? sc.title}</SvgText>{L.map((l, i) => <SvgText key={`${si}-${i}`} x={X + 56} y={sy + 60 + (sh - 60) / 2 + (i - (L.length - 1) / 2) * 52} size={z} weight={600} anchor="start" fill={c.ink} opacity={a} halo={false}>{l}</SvgText>)}{st && <Badge x={X + W - 76} y={sy + 46} is={st.is === 'ok' ? 'ok' : 'fail'} k={st.is === 'plain' ? 0 : a} r={34} />}</g>}
          </g>); })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
