// InvoiceBelt: every night invoices ride along a belt, Claude turns each one into an answer, a program saves it. The last answer has some words in front of its JSON: it does not fit into the slot. Or it has an empty box, and the app's own rule sends it to a person.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { OrderNote } from './cakeThings';
import { mixHex } from './color';
import { linesOf } from './exampleThings';
import { ROUND, bump, lerp } from './flowShared';
import { BELT, beltArrivals, beltJams, beltWindows, savedAt, showValue, type InvoiceBeltProps } from './formModel';
import { FormSign, InvoiceCard, JsonCard } from './formThings';
import { Badge, Clerk, Person } from './hotelThings';
import { SkyWindow } from './keyThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => beltWindows(props as unknown as InvoiceBeltProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const InvoiceBelt: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as InvoiceBeltProps, f = useCurrentFrame(), c = usePalette(), B = BELT, L = p.last, G = B.big, M = B.machine, D = B.grid, T = B.tray, jams = beltJams(p), n = savedAt(p, f), full = p.total;
  const stopF = jams ? L.goAt + 12 : Infinity, roll = B.v * Math.min(f, stopF), crash = jams ? ramp(f, L.goAt + 10, 10, EASE.out) : 0, arr = beltArrivals(p), counter = ramp(f, p.counterAt, 18, EASE.out), read = p.readAt !== undefined ? bump(f, p.readAt, 60) : 0;
  const flip = (x: number) => { const t = Math.max(-1, Math.min(1, (x - B.claude.x) / 70)); return { sx: Math.max(0.03, Math.abs(Math.sin((Math.PI / 2) * t))), card: t > 0 }; };
  // the last answer: it comes, waits in front of the slot, then goes in, gets stuck, or goes up to the tray
  const rest = B.wall - 36 - G.w / 2, come = soft(f, L.at, B.come), go = p.person ? 0 : soft(f, L.goAt, jams ? 12 : B.up), up = p.person ? soft(f, p.person.at, B.up) : 0, lx = p.person ? lerp(lerp(-G.w, rest, come), T.x + T.w / 2, up) : lerp(-G.w, rest, come) + (jams ? 30 * go - 9 * soft(f, L.goAt + 12, 10) : (G.w + 90) * go), ls = lerp(1, T.s, up), ly = lerp(B.y - 8 - G.h / 2, T.y - 4 - (G.h * T.s) / 2, up), lf = flip(lx);
  const look = p.morning ? ramp(f, p.morning.lookAt, 20, EASE.out) : 0, open = L.leadAt !== undefined ? ramp(f, L.leadAt, 16, EASE.out) : 0, typed = L.lead && L.leadAt !== undefined ? L.lead.slice(0, Math.round(L.lead.length * ramp(f, L.leadAt + 6, 40, EASE.linear))) : '', edge = crash > 0.4 ? c.fail : c.structure, tray = p.person ? ramp(f, p.person.at - 10, 18, EASE.out) : 0;
  const now = arr.filter((a) => a <= f).pop(), pop = now !== undefined ? bump(f, now, 22) : 0;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <defs><clipPath id="beltIn"><rect x={0} y={0} width={B.wall + B.recess} height={1080} /></clipPath></defs>
        {p.told.text && <OrderNote x={B.note.x} y={B.note.y - 40 * (1 - ramp(f, p.told.at, 18, EASE.out))} w={B.note.w} h={B.note.h} lines={linesOf(p.told.text, B.note.size, B.note.w - 56).map((t) => ({ text: t }))} size={B.note.size} line={B.note.line} opacity={ramp(f, p.told.at, 18, EASE.out)} hot={Math.max(bump(f, p.told.at + 10, 50), read)} />}
        {p.told.form && <FormSign x={B.note.x + B.note.w / 2} y={B.note.y + 146} s={1.08} title={p.told.form} opacity={ramp(f, p.told.at, 18, EASE.out)} />}
        {p.morning && <SkyWindow x={B.window.x} y={B.window.y} w={B.window.w} h={B.window.h} day={soft(f, p.morning.at, 40)} id="beltSky" />}
        {p.morning && look > 0.01 && <Person x={B.look.x} y={B.look.y + 30 * (1 - look)} s={B.look.s} hair="dev" tone="n" happy={-0.5} opacity={look} />}
        {/* the program: a slot, a counter, a shelf with one place for each invoice */}
        <g {...ROUND}><rect x={B.wall} y={M.y} width={M.w} height={M.h} rx={30} fill={mixHex(c.surface, c.structure, 0.12)} stroke={edge} strokeWidth={8} strokeDasharray={crash > 0.4 ? '26 17' : undefined} /><rect x={B.wall - 3} y={B.y - G.h - 22} width={B.recess} height={G.h + 26} fill={c.bg[2]} stroke={edge} strokeWidth={6} />
          <rect x={B.wall + 40} y={M.y + 36} width={M.w - 80} height={174} rx={20} fill={c.bg[2]} stroke={mixHex(edge, c.activeHi, crash > 0.4 ? 0 : pop)} strokeWidth={6} /><g opacity={counter}><SvgText x={B.wall + 70} y={M.y + 126} size={132} weight={700} mono anchor="start" fill={crash > 0.4 ? c.fail : c.activeHi} halo={false}>{String(n)}</SvgText><SvgText x={B.wall + M.w - 74} y={M.y + (crash > 0.4 ? 86 : 126 - 40 * soft(f, (p.person?.at ?? 1e6) + B.up - 8, 14))} size={52} weight={700} anchor="end" fill={c.ink} halo={false}>saved</SvgText><SvgText x={B.wall + M.w - 74} y={M.y + 160} size={52} weight={700} anchor="end" fill={c.fail} opacity={crash} halo={false}>stopped</SvgText>{p.person && <SvgText x={B.wall + M.w - 74} y={M.y + 160} size={44} weight={700} anchor="end" fill={c.activeHi} opacity={soft(f, p.person.at + B.up - 4, 14)} halo={false}>{p.person.count}</SvgText>}</g>
          {Array.from({ length: full }, (_, i) => { const col = i % 10, row = Math.floor(i / 10), x = D.x + col * (D.d + D.gap), y = D.y + row * (D.d + D.gap), on = i < n, last = i === full - 1; return <rect key={i} x={x} y={y} width={D.d} height={D.d} rx={7} fill={on ? mixHex(c.ok, c.surface, i === n - 1 ? 0.4 - 0.4 * pop : 0.4) : c.bg[2]} stroke={last && crash > 0.4 ? c.fail : last && up > 0.5 ? c.activeHi : mixHex(c.structure, c.bg[2], on ? 1 : 0.4)} strokeWidth={last && (crash > 0.4 || up > 0.5) ? 5 : 3} strokeDasharray={last && (crash > 0.4 || up > 0.5) ? '8 6' : undefined} />; })}</g>
        {/* the belt */}
        <path d={`M 40 ${B.y + 92} V ${B.y + 60} M ${B.wall - 60} ${B.y + 92} V ${B.y + 60}`} stroke={c.structure} strokeWidth={16} strokeLinecap="round" /><rect x={-60} y={B.y} width={B.wall + 57} height={60} rx={14} fill={mixHex(c.structure, c.bg[2], 0.62)} stroke={crash > 0.4 ? c.ink3 : c.structure} strokeWidth={6} /><path d={`M -60 ${B.y + 30} H ${B.wall - 12}`} stroke={c.ink2} strokeWidth={10} strokeDasharray="34 40" strokeDashoffset={(-roll).toFixed(1)} opacity={0.75} />
        <g clipPath="url(#beltIn)">{arr.map((a, i) => { const x = B.wall + B.recess + B.card.w / 2 - B.v * (a - f); if (a <= f || x < -200) return null; const q = flip(x), y = B.y - 8 - B.card.h / 2; return q.card ? <JsonCard key={i} x={x} y={y} w={B.card.w} h={B.card.h} sx={q.sx} /> : <InvoiceCard key={i} x={x} y={y} w={B.card.w - 40} h={B.card.h} sx={q.sx} />; })}
          {f >= L.at && (lf.card ? <g>{L.lead && <g opacity={lf.sx} transform={`translate(${(lx + G.w / 2 - B.lead.w).toFixed(2)} ${B.y - 8 - G.h - B.lead.h + 4})`}><rect width={B.lead.w} height={B.lead.h} rx={26} fill={c.claudeSoft} stroke={crash > 0.4 ? c.fail : c.claude} strokeWidth={7} strokeDasharray={crash > 0.4 ? '20 14' : undefined} />{open < 0.99 && <g opacity={1 - open}><path d={`M 40 ${B.lead.h / 2} h ${B.lead.w - 210} M ${B.lead.w - 130} ${B.lead.h / 2} h 86`} stroke={c.claude} strokeWidth={20} strokeLinecap="round" opacity={0.55} /></g>}{open > 0.01 && <SvgText x={B.lead.w / 2 - 6} y={B.lead.h / 2 + 2} size={B.lead.size} weight={700} fill={c.ink} opacity={open} halo={false}>{typed}</SvgText>}</g>}
            {up <= 0.01 && <JsonCard x={lx} y={ly} w={G.w} h={G.h} sx={lf.sx} rows={L.fields.map((r) => ({ name: r.name, value: showValue(r.value), k: 1, empty: r.value === null, hot: r.value === null ? bump(f, r.at, 60) : ramp(f, r.at, 14, EASE.out) * (1 - 0.5 * crash) }))} size={G.size} row={G.row} />}</g>
            : <InvoiceCard x={lx} y={ly} w={250} h={G.h} sx={lf.sx} no={String(p.total)} />)}</g>
        <g opacity={ramp(f, 0, 14, EASE.out)}><Clerk x={B.claude.x} y={B.claude.y} s={B.claude.s} m={1} look={0} worry={0.8 * open} /></g>
        {jams && <Badge x={lx + G.w / 2 - B.lead.w - 8} y={B.y - 8 - G.h - B.lead.h - 10} is="fail" k={ramp(f, L.goAt + 14, 14, EASE.overshoot)} r={46} />}
        {/* the tray of the person who checks */}
        {p.person && <g opacity={tray}><Person x={T.x + T.w / 2} y={T.person.y + 30 * (1 - tray)} s={T.person.s} hair="short" tone="a" happy={0.5 + 0.4 * up} /><path d={`M ${T.x} ${T.y - 46} V ${T.y} M ${T.x + T.w} ${T.y - 46} V ${T.y}`} stroke={c.active} strokeWidth={8} strokeLinecap="round" />{up > 0.01 && <JsonCard x={lx} y={ly} s={ls} w={G.w} h={G.h} rows={L.fields.map((r) => ({ name: r.name, value: showValue(r.value), k: 1, empty: r.value === null, hot: r.value === null ? bump(f, r.at, 80) : 0 }))} size={G.size} row={G.row} />}<rect x={T.x} y={T.y} width={T.w} height={T.h} rx={18} fill={mixHex(c.active, c.bg[2], 0.72)} stroke={mixHex(c.active, c.activeHi, bump(f, p.person.at + B.up - 6, 40))} strokeWidth={8} /><SvgText x={T.x + T.w / 2} y={T.y + T.h / 2 + 2} size={T.size} weight={700} fill={c.ink} halo={false}>{p.person.name}</SvgText></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
