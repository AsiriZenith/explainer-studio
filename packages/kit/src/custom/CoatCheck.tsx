// CoatCheck: a file is handed in once, it gets a place on the rack, and a ticket comes back. After that only the ticket travels. With `reads` Claude still opens the file for every request, and every reading costs; a ticket from a stranger brings somebody else's coat.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Clerk, Person, toneOf } from './hotelThings';
import { OpenBook } from './deskThings';
import { COAT, coatWindows, readCost, slowCount, type CoatCheckProps } from './pictureModel';
import { Coat, Manual, Ticket } from './pictureThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => coatWindows(props as unknown as CoatCheckProps);

export const CoatCheck: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as CoatCheckProps, f = useCurrentFrame(), c = usePalette(), A = COAT.app, K = COAT.rack, D = COAT.counter, E = COAT.clerk, Z = COAT.claude, B = COAT.bars, q = p.stranger, sk = q ? ramp(f, q.at, 24, EASE.smooth) : 0, ak = ramp(f, p.app.at, 18, EASE.out) * (1 - sk), zk = ramp(f, p.claude.at, 18, EASE.out), ck = ramp(f, p.counter.at, 28, EASE.smooth), wood = mixHex(c.structure, c.bg[2], 0.55);
  const spot = (i: number) => K.x + (K.w / COAT.spots) * (i + 0.5), home = { x: spot(3), y: K.y + 128 }, u = p.upload, up = u ? ramp(f, u.at, 46, EASE.smooth) : 1, tk = u ? ramp(f, u.ticketAt, 30, EASE.smooth) : 1, pickup = { x: A.x, y: A.y + 290 }, paper = u?.ticket ?? p.file.ticket ?? 'file_…', tones = [toneOf(c, 'b'), toneOf(c, 'a'), '', '', c.ink2].map((t) => (t ? mixHex(t, c.bg[2], 0.42) : t)), nos = ['12', '7', '', '', '31'];
  const file = (() => { const seen = ramp(f, p.file.at, 16, EASE.out); if (!u) return { ...home, k: ck, w: 142, h: 176 }; const m = up < 0.55 ? up / 0.55 : 1, n = up > 0.55 ? (up - 0.55) / 0.45 : 0, x = lerp(lerp(pickup.x, E.x + 70, m), home.x, n), y = lerp(lerp(pickup.y, D.y - 90, m) - 60 * Math.sin(Math.PI * m), home.y, n); return { x, y, k: seen, w: lerp(170, 142, up), h: lerp(216, 176, up) }; })();
  const reading = p.reads ? p.sends.map((a) => ({ a, u: (f - a - 16) / 44 })).filter((r) => r.u >= 0 && r.u < 1).pop() : undefined, slow = p.slow && f >= p.slow.at && f < p.slow.until + 12 ? p.slow : undefined, bad = q ? ramp(f, q.badAt, 14, EASE.out) : 0, take = q ? ramp(f, q.badAt - 26, 26, EASE.smooth) : 0;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {p.code.map((l, i) => { const k = inOut(f, l.at, l.until), C = COAT.code; return k <= 0.01 ? null : <g key={i} opacity={k}><rect x={C.x} y={C.y} width={C.w} height={C.h} rx={20} fill={c.surface} stroke={c.active} strokeWidth={5} /><SvgText x={C.x + 34} y={C.y + C.h / 2 + 1} size={C.size} weight={600} anchor="start" mono fill={c.code.string} halo={false}>{l.text}</SvgText></g>; })}
        {ck > 0.01 && <g opacity={ck}>
          <path d={`M ${K.x - 20} ${K.y} H ${K.x + K.w + 20} M ${K.x - 10} ${K.y} V ${D.y} M ${K.x + K.w + 10} ${K.y} V ${D.y}`} stroke={mixHex(c.structure, c.ink, 0.25)} strokeWidth={12} strokeLinecap="round" />
          {tones.map((t, i) => (t && !(i === 1 && take > 0) ? <Coat key={i} x={spot(i)} y={K.y} s={0.98} fill={t} no={nos[i]} /> : null))}
        </g>}
        {ck > 0.01 && <g opacity={ck} transform={`translate(0 ${((1 - ck) * 60).toFixed(2)})`}><Clerk x={E.x} y={E.y} s={E.s} m={0} /></g>}
        {(!u || up >= 0.55) && <><path d={`M ${home.x} ${K.y} V ${home.y - 60}`} stroke={c.ink2} strokeWidth={6} opacity={ck * (up > 0.98 ? 1 : 0)} /><Manual x={file.x} y={file.y} w={file.w} h={file.h} name={p.file.name} size={29} opacity={file.k} hot={Math.max(bump(f, (u?.at ?? -99) + 40, 40), reading ? Math.sin(Math.PI * reading.u) : 0)} />{p.file.no && ck > 0.5 && <g opacity={u ? ramp(f, u.ticketAt - 6, 14, EASE.out) : 1}><rect x={home.x - 28} y={home.y + 40} width={60} height={42} rx={8} fill={c.ink} /><SvgText x={home.x + 2} y={home.y + 62} size={32} weight={700} fill={c.bg[2]} halo={false}>{p.file.no}</SvgText></g>}</>}
        {ck > 0.01 && <g opacity={ck} transform={`translate(0 ${((1 - ck) * 60).toFixed(2)})`}><rect x={D.x} y={D.y} width={D.w} height={D.h} rx={14} fill={wood} stroke={mixHex(c.structure, c.ink, 0.25)} strokeWidth={6} /><rect x={D.x - 22} y={D.y - 14} width={D.w + 44} height={34} rx={12} fill={mixHex(c.structure, c.bg[2], 0.2)} stroke={c.ink} strokeWidth={5} />
          <SvgText x={D.x + D.w / 2} y={D.y + 66} size={52} weight={700} fill={c.ink} opacity={ramp(f, p.counter.sign.at, 14, EASE.out)} halo={false}>{p.counter.sign.text}</SvgText>
          {p.facts.map((x, i) => { const k = inOut(f, x.at, x.until); return k <= 0.01 ? null : <g key={i} opacity={k}><SvgText x={D.x + D.w / 2 - (x.is === 'ok' ? 34 : 0)} y={D.y + 134} size={COAT.fact} weight={700} fill={x.is === 'ok' ? c.ok : c.ink} halo={false}>{x.text}</SvgText>{x.is === 'ok' && <Badge x={D.x + D.w / 2 + x.text.length * 12 + 26} y={D.y + 134} is="ok" k={k} r={27} />}</g>; })}
        </g>}
        {ak > 0.01 && <g opacity={ak} transform={`translate(${A.x} ${A.y})`}><rect x={-130} y={-120} width={260} height={210} rx={22} fill={c.surface} stroke={c.structure} strokeWidth={7} /><path d="M -130 -72 H 130 M -104 -97 v 1 M -80 -97 v 1 M -56 -97 v 1" stroke={c.structure} strokeWidth={9} strokeLinecap="round" /><path d="M -92 -26 H 92 M -92 12 H 50 M -92 50 H 76" stroke={c.ink2} strokeWidth={11} {...ROUND} /><SvgText x={0} y={136} size={46} weight={700} fill={c.ink} halo={false}>{p.app.name}</SvgText></g>}
        {q && sk > 0.01 && <g opacity={sk} transform={`translate(${((1 - sk) * -80).toFixed(2)} 0)`}><Person x={A.x - 44} y={A.y - 30} s={0.95} hair="dev" tone="n" happy={0.7 * (1 - bad)} /><SvgText x={A.x - 44} y={A.y + 206} size={46} weight={700} fill={c.ink} halo={false}>{q.name}</SvgText></g>}
        {zk > 0.01 && <g opacity={zk}><Clerk x={Z.x} y={Z.y} s={Z.s} m={1} look={-1} /><SvgText x={Z.x} y={Z.y + 180} size={44} weight={700} fill={c.ink} halo={false}>{reading ? '' : p.claude.name}</SvgText>{reading && <OpenBook x={Z.x} y={Z.y + 178} w={150} h={150} open={Math.min(1, 5 * Math.min(reading.u, 1 - reading.u))} page={(reading.u * 3) % 1} hot={0.5} />}</g>}
        {u && up < 0.55 && !slow && <Manual x={file.x} y={file.y} w={file.w} h={file.h} name={p.file.name} size={36} opacity={file.k} hot={bump(f, u.at, 40)} />}
        {slow && (() => { const n = Math.ceil((slow.until - slow.at) / slow.every); return <g>{Array.from({ length: n }, (_, i) => { const t = (f - slow.at - i * slow.every) / 64; if (t <= 0 || t >= 1) return null; const e = EASE.swift(t); return <Manual key={i} x={lerp(A.x + 190, Z.x - 190, e)} y={A.y + 20 - 50 * Math.sin(Math.PI * e)} w={150} h={190} name={p.file.name} size={33} opacity={Math.min(1, 8 * t, 8 * (1 - t))} />; })}<SvgText x={900} y={A.y + 290} size={92} weight={700} fill={c.ink} halo={false}>{`${slowCount(p, f)} ×`}</SvgText><SvgText x={900} y={A.y + 366} size={46} weight={600} fill={c.ink2} halo={false}>{slow.unit}</SvgText></g>; })()}
        {u && tk > 0.001 && <Ticket x={lerp(E.x - 40, pickup.x, tk)} y={lerp(D.y - 60, pickup.y - 60, tk) - 70 * Math.sin(Math.PI * tk)} text={u.ticket} s={1.08} hot={bump(f, u.ticketAt + 20, 50)} tilt={-4} />}
        {!u && ak > 0.01 && ck > 0.5 && <Ticket x={pickup.x} y={pickup.y - 60} text={paper} s={1.08} tilt={-4} opacity={ak} />}
        {p.sends.map((a, i) => { const t = (f - a) / 34; if (t <= 0 || t >= 1) return null; const e = EASE.smooth(t); return <Ticket key={i} x={lerp(pickup.x, Z.x - 20, e)} y={lerp(pickup.y - 60, Z.y + 110, e) - 210 * Math.sin(Math.PI * e) ** 2} text={paper} s={0.85} hot={0.8} opacity={Math.min(1, 8 * t, 8 * (1 - t))} />; })}
        {p.reads && (() => { const r = p.reads, k = ramp(f, r.at, 16, EASE.out), hot = Math.max(0, ...r.big.map((a) => bump(f, a, 44))), n = Math.max(6, p.sends.length), wd = B.w / n, cache = r.cacheAt !== undefined ? ramp(f, r.cacheAt, 16, EASE.out) : 0; return k <= 0.01 ? null : <g opacity={k * (1 - 0.75 * sk)}><path d={`M ${B.x} ${B.y} h ${B.w}`} stroke={c.ink2} strokeWidth={5} strokeLinecap="round" /><SvgText x={B.x + B.w / 2} y={B.y - B.h - 40} size={38} weight={700} fill={mixHex(c.ink2, c.activeHi, hot)} halo={false}>{r.title}</SvgText>
          {p.sends.map((a, i) => { const g = ramp(f, a + 20, 34, EASE.smooth), h = B.h * readCost(p, i) * g, cached = readCost(p, i) < r.full; return g <= 0.001 ? null : <rect key={i} opacity={!cached && r.cacheAt !== undefined && a < r.cacheAt ? 1 - 0.6 * cache : 1} x={B.x + i * wd + 8} y={B.y - 3 - h} width={wd - 16} height={h} rx={8} fill={cached ? c.ok : mixHex(c.active, c.bg[2], 0.2 - 0.2 * hot)} stroke={hot > 0.2 ? c.activeHi : 'none'} strokeWidth={4 * hot} />; })}
          {r.cacheName && cache > 0.01 && <SvgText x={B.x + B.w / 2} y={B.y + 36} size={38} weight={700} fill={c.ok} opacity={cache} halo={false}>{r.cacheName}</SvgText>}{r.note && <SvgText x={B.x + B.w / 2} y={B.y + 36} size={34} weight={600} fill={c.ink2} opacity={1 - cache} halo={false}>{r.note}</SvgText>}</g>; })()}
        {q && (() => { const t = ramp(f, q.giveAt, 30, EASE.smooth); return f < q.giveAt - 12 ? null : <><Ticket x={lerp(A.x + 40, spot(1) + 8, t)} y={lerp(A.y + 90, D.y - 44, t) - 60 * Math.sin(Math.PI * t)} text={q.ticket} bad={bad} opacity={ramp(f, q.giveAt - 12, 12, EASE.out)} />{take > 0 && <Coat x={lerp(spot(1), 372, take)} y={lerp(K.y, K.y + 40, take)} s={0.98} fill={tones[1]} no={nos[1]} bad={bad} />}<Badge x={372 + 44} y={K.y + 74} is="fail" k={bad} r={40} /></>; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
