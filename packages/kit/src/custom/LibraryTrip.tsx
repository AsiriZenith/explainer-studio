// LibraryTrip: a wall of books, a librarian who brings five of them to the table, and a reader who sees nothing else. The same places with the real names: pieces of documents, a search, a prompt, Claude. With two helpers the second one looks for exact words.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { Cloud } from './exampleThings';
import { ROUND, bump, lerp } from './flowShared';
import { Scissors } from './groundThings';
import { Badge, Bubble, Clerk } from './hotelThings';
import { RIGHT_BOOK, RIGHT_CELL, TAKEN_BOOKS, TAKEN_CELLS, TRIP, cellXY, group, tripWindows, type LibraryTripProps } from './searchModel';
import { Bookcase, DishArt, DishSign, LooseBook, PieceCard, SearchBot, bookSpot } from './searchThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => tripWindows(props as unknown as LibraryTripProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);
const clamp = (t: number) => Math.min(1, Math.max(0, t));
/** the way of a helper: 0 = at its place, 1 = at the shelf; there, a short stay, back */
const wayOf = (u: number) => (u <= 0 || u >= 1 ? 0 : u < 0.4 ? EASE.smooth(u / 0.4) : u < 0.56 ? 1 : 1 - EASE.smooth((u - 0.56) / 0.44));

export const LibraryTrip: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as LibraryTripProps, f = useCurrentFrame(), c = usePalette(), T = TRIP, S = T.shelf, books = p.kind === 'books', wide = p.shelf.narrowAt === undefined ? 0 : 1 - soft(f, p.shelf.narrowAt, 40), sw = lerp(S.w, S.full, wide), sk = ramp(f, p.shelf.at, 44, EASE.linear);
  const u = p.helpers.map((h) => clamp((f - h.goAt) / (h.landAt - h.goAt))), way = u.map(wayOf), hy = p.helpers.length > 1 ? T.bot.two : [T.bot.one], hx = (i: number) => T.helper.x - T.helper.reach * way[i] * (i ? 1.25 : 1), claude = p.reader.kind === 'claude', cy = T.floor - 254 * T.reader.claude;
  const right = p.right ? ramp(f, p.right.at, 20, EASE.out) : 0, rp = Math.max(0, ...(p.right?.pulses ?? []).map((a) => bump(f, a, 60))), maybe = p.maybe ? ramp(f, p.maybe.at, 16, EASE.out) * (1 - soft(f, p.maybe.until, 14)) : 0, none = p.noneAt === undefined ? 0 : f - p.noneAt, bad = p.badAt === undefined ? 0 : ramp(f, p.badAt, 14, EASE.overshoot), wall = p.wall ? soft(f, p.wall.at, 26) : 0, wp = p.wall ? Math.max(bump(f, p.wall.at, 60), ...p.wall.pulses.map((a) => bump(f, a, 50))) : 0, only = p.onlyAt === undefined ? 0 : ramp(f, p.onlyAt, 20, EASE.out), merge = p.mergeAt === undefined ? 0 : soft(f, p.mergeAt, 34);
  const rk = ramp(f, p.reader.at, 18, EASE.out), worry = p.reader.worryAt === undefined ? 0 : soft(f, p.reader.worryAt, 16), fine = p.reader.okAt === undefined ? 0 : ramp(f, p.reader.okAt, 14, EASE.overshoot), tk = ramp(f, p.table.at, 20, EASE.out), readU = p.read ? (f - p.read.at) / (p.read.until - p.read.at) : -1, reading = (i: number) => (readU < 0 || readU > 1 ? 0 : Math.max(0, 1 - Math.abs(readU * 5 - 0.5 - i) * 1.2));
  const calm = p.badAt === undefined ? 0 : soft(f, p.badAt, 14);
  const ak = ramp(f, p.ask.at, 16, EASE.overshoot), fly = soft(f, p.ask.goAt, 30), H = p.helpers[0], count = p.shelf.count;
  const tableTop = <g opacity={tk} {...ROUND}><path d={`M ${T.table.x + 34} ${T.table.y + 12} V ${T.floor} M ${T.table.x + T.table.w - 34} ${T.table.y + 12} V ${T.floor}`} stroke={mixHex(c.structure, c.bg[2], 0.35)} strokeWidth={22} strokeLinecap="butt" /><rect x={T.table.x} y={T.table.y} width={T.table.w} height={26} rx={10} fill={mixHex(c.structure, c.bg[2], 0.25)} stroke={c.ink} strokeWidth={6} /></g>;

  // ── books ──
  const book = (i: number) => {
    const uu = u[0], from = bookSpot(TAKEN_BOOKS[i].row, TAKEN_BOOKS[i].i), take = clamp((uu - 0.4 - i * 0.02) / 0.1), carry = { x: hx(0) - 4, y: T.floor - 164 - i * 26 }, side = take ** 2.4, down = 1 - (1 - take) ** 2.4, put = soft(f, H.landAt + i * 4, 20), slot = { x: T.table.x + 48 + i * (T.book.w + T.book.gap) + 4, y: T.table.y - T.book.h / 2 - 4 }, m = i === 2 ? maybe : 0, hop = 26 * reading(i) + 22 * m;
    if (uu < 0.4) return null; const a = take < 1 ? { x: lerp(from.x, carry.x, side), y: lerp(from.y, carry.y, down), w: lerp(from.w, 26, take), h: lerp(from.h, 150, take), r: 90 * take } : { x: lerp(carry.x, slot.x, put), y: lerp(carry.y, slot.y, put) - 90 * Math.sin(Math.PI * put), w: lerp(26, T.book.w, put), h: lerp(150, T.book.h, put), r: 90 * (1 - put) };
    return <g key={i}><LooseBook x={a.x} y={a.y - hop} w={a.w} h={a.h} turn={a.r} i={i} hot={Math.max(0.6 * reading(i), m)} />{m > 0.01 && p.ask.dish && <><DishSign x={slot.x} y={slot.y - 190} s={0.86} dish={p.ask.dish} opacity={m} hot={1} /><Badge x={slot.x + 54} y={slot.y - 240} is="ok" k={m} r={32} /></>}<Badge x={slot.x} y={slot.y - T.book.h / 2 - 36} is="fail" k={p.noneAt === undefined ? 0 : ramp(none, i * 4, 12, EASE.overshoot)} r={26} /></g>;
  };
  // ── pieces ──
  const open = p.shelf.cutAt === undefined ? 1 : soft(f, p.shelf.cutAt, 46), G = T.grid, Q = T.sheet, first = p.helpers[0], second = p.helpers[1], rowY = (r: number) => Q.y + Q.head + 10 + r * Q.row;
  const piece = (h: typeof first, hi: number, i: number) => {
    const cell = h.hit && i === 0 ? RIGHT_CELL : TAKEN_CELLS[i], mine = h.hit && i === 0, a = cellXY(cell.col, cell.row, 1), uu = u[hi], take = clamp((uu - 0.4 - i * 0.025) / 0.12), hold = { x: hx(hi) - 42 + (i - (h.brings - 1) / 2) * 26, y: hy[hi] - 172 }, put = hi === 0 ? soft(f, h.landAt + i * 5, 26) : merge, row = hi === 0 ? i + 1 + merge : 1, slot = { x: Q.x + 20, y: rowY(row) }, out = hi === 0 && second && i === h.brings - 1 ? merge : 0; if (uu < 0.4) return null;
    const x = take < 1 ? lerp(a.x, hold.x, take) : lerp(hold.x, slot.x, put), y = take < 1 ? lerp(a.y, hold.y, take) : lerp(hold.y, slot.y, put), wd = lerp(G.w, Q.w - 40, put), ht = lerp(G.h, Q.row - 12, put), text = mine ? p.right?.label : put > 0.7 ? h.text : undefined;
    return <PieceCard key={`${hi}${i}`} x={x} y={y} w={wd} h={ht} seed={cell.col + cell.row} text={text} size={mine ? lerp(36, 46, put) : 38} hot={mine ? 1 : Math.max(0.5 * only, take < 1 || put < 1 ? 0.7 : 0)} bad={hi === 0 && !mine ? bad * (1 - merge) : 0} dim={hi === 0 && second ? 0.35 * merge : 0} opacity={1 - Math.min(1, 2.5 * out)} />;
  };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M 96 ${T.floor} H 1824`} stroke={c.structure} strokeWidth={9} {...ROUND} opacity={sk > 0 ? 1 : 0} />
        {count && <SvgText x={S.x + 4} y={S.y - 46} size={50} weight={700} anchor="start" fill={c.ink} opacity={ramp(f, count.at, 14, EASE.out)} halo={false}>{`${group(count.n * ramp(f, count.at, 40, EASE.out))} ${count.unit}`}</SvgText>}
        {p.shelf.name && <SvgText x={S.x + 4} y={S.y - 42} size={48} weight={700} anchor="start" fill={c.ink} opacity={sk} halo={false}>{p.shelf.name}</SvgText>}
        {books ? <Bookcase w={sw} k={sk} gone={u[0] >= 0.4 ? 1 : 0} right={right} pulse={rp} /> : <g opacity={sk * (1 - 0.35 * wall)}>
          {open < 1 && [0, 1, 2, 3].map((d) => <rect key={d} x={S.x + 8 + d * 196} y={S.y + 26} width={2 * G.w + 12} height={G.rows * G.h + 14} rx={14} fill="none" stroke={c.structure} strokeWidth={7} opacity={1 - open} />)}
          {Array.from({ length: G.cols * G.rows }, (_, i) => { const col = i % G.cols, row = Math.floor(i / G.cols), q = cellXY(col, row, open), mine = col === RIGHT_CELL.col && row === RIGHT_CELL.row && p.right?.label !== undefined, gone = p.helpers.some((h, hi) => u[hi] >= 0.4 && Array.from({ length: h.brings }, (_, j) => (h.hit && j === 0 ? RIGHT_CELL : TAKEN_CELLS[j])).some((t) => t.col === col && t.row === row)); return <PieceCard key={i} x={q.x} y={q.y} w={G.w} h={G.h} seed={col * 3 + row} joined={1 - open} text={mine && right > 0.3 ? p.right?.label : undefined} hot={mine ? right : 0} opacity={gone ? 0.16 : 1} />; })}
          {open > 0.01 && open < 0.99 && <Scissors x={S.x + 24 + S.w * open} y={S.y + 280} s={1.7} cut={f / 3} turn={0} />}</g>}
        {/* the right one stays where it is and glows */}
        {right > 0.01 && u.every((_, i) => !(p.helpers[i].hit && u[i] >= 0.4)) && (() => { const b = books ? bookSpot(RIGHT_BOOK.row, RIGHT_BOOK.i) : { x: cellXY(RIGHT_CELL.col, RIGHT_CELL.row, 1).x + G.w / 2, y: cellXY(RIGHT_CELL.col, RIGHT_CELL.row, 1).y + G.h / 2 }; return <g opacity={right}><circle cx={b.x} cy={b.y} r={(books ? 86 : 78) + 12 * rp + 4 * Math.sin(f / 12)} fill="none" stroke={c.activeHi} strokeWidth={9 + 5 * rp} />{books && p.ask.dish && <DishSign x={b.x + 118} y={b.y - 74} s={0.94} dish={p.ask.dish} hot={1} />}</g>; })()}
        {/* only the search goes through the wall */}
        {wall > 0.01 && (() => { const x = T.wall.x, W = T.wall.w, top = 150, bot = lerp(top, T.floor, wall), gap = hy[0]; return <g opacity={wall} stroke={mixHex(c.structure, c.activeHi, 0.4 + 0.6 * wp)} strokeWidth={5 + 4 * wp} {...ROUND}>{Array.from({ length: 12 }, (_, i) => { const y = top + i * 59.4; return y + 59 > bot || (y < gap + 178 && y + 59 > gap - 104) ? null : <g key={i}><rect x={x - W / 2} y={y} width={W} height={56} rx={4} fill={mixHex(c.structure, c.bg[2], 0.5)} /><path d={i % 2 ? `M ${x} ${y} v 56` : `M ${x - W / 4} ${y} v 56 M ${x + W / 4} ${y} v 56`} /></g>; })}</g>; })()}
        {tableTop}
        {p.maybe && [[p.maybe.text, maybe, c.activeHi], [p.maybe.other, ramp(f, p.maybe.until + 14, 14, EASE.out), c.fail]].map(([t, k, col], i) => (t ? <SvgText key={i} x={T.table.x + T.table.w / 2} y={T.floor + 46} size={46} weight={700} fill={col as string} opacity={k as number} halo={false}>{t as string}</SvgText> : null))}
        {!books && tk > 0.01 && <g opacity={tk} {...ROUND}><rect x={Q.x} y={Q.y} width={Q.w} height={Q.h} rx={20} fill={c.surface} stroke={mixHex(c.structure, c.activeHi, Math.max(only, merge))} strokeWidth={7 + 4 * Math.max(only * 0.6, merge * 0.6)} /><path d={`M ${Q.x} ${Q.y + Q.head} H ${Q.x + Q.w}`} stroke={c.structure} strokeWidth={5} />{p.table.name && <SvgText x={Q.x + Q.w / 2} y={Q.y + Q.head / 2 + 3} size={48} weight={700} fill={c.ink} halo={false}>{p.table.name}</SvgText>}</g>}
        {/* the helper */}
        {books ? <><Walker x={hx(0)} y={T.floor} s={T.helper.s} hair="long" tone="a" side={-1} arm={u[0] > 0.36 && u[0] < 0.58 ? 1 : 0.25} step={way[0] > 0 && way[0] < 1 ? f / 3 : 0} happy={0.7} opacity={ramp(f, H.at, 18, EASE.out)} /><SvgText x={T.helper.x} y={T.floor + 46} size={46} weight={700} fill={c.ink} opacity={ramp(f, H.at, 18, EASE.out) * (1 - Math.min(1, 5 * way[0]))} halo={false}>{H.name}</SvgText></>
          : p.helpers.map((h, i) => { const k = ramp(f, h.at, 18, EASE.overshoot); return k <= 0.01 ? null : <g key={i} opacity={Math.min(1, k)}><SearchBot x={hx(i)} y={hy[i]} s={(0.8 + 0.2 * k) * (p.helpers.length > 1 ? 0.92 : 1.12)} hot={Math.max(way[i], bump(f, h.at, 50))} look={way[i] > 0 && u[i] < 0.5 ? -1 : 1} bad={i === 0 ? bad * (1 - merge) : 0} /><SvgText x={T.helper.x} y={hy[i] + (p.helpers.length > 1 ? 122 : 146)} size={T.bot.size} weight={700} fill={c.ink} opacity={1 - Math.min(1, 3 * way[i])} halo={false}>{h.name}</SvgText></g>; })}
        {books ? Array.from({ length: 5 }, (_, i) => book(i)) : p.helpers.flatMap((h, hi) => Array.from({ length: h.brings }, (_, i) => piece(h, hi, i)))}
        {!books && <Badge x={Q.x + Q.w - 40} y={Q.y + Q.head / 2} is="ok" k={p.table.okAt === undefined ? 0 : ramp(f, p.table.okAt, 14, EASE.overshoot) * (1 - calm)} r={28} />}{!books && second && <Badge x={Q.x + Q.w - 6} y={rowY(1) + 6} is="ok" k={p.mergeAt === undefined ? 0 : ramp(f, p.mergeAt + 34, 14, EASE.overshoot)} r={36} />}
        {/* the reader and the question */}
        {claude ? <><Clerk x={T.reader.x} y={cy} s={T.reader.claude} m={1} look={-0.9} worry={worry * (1 - merge)} opacity={rk} /><Badge x={T.reader.x + 86} y={cy - 70} is="ok" k={fine * (1 - calm)} r={44} />{p.reader.okText && <SvgText x={T.reader.x} y={cy - 176} size={46} weight={700} fill={c.activeHi} opacity={Math.min(1, fine) * (1 - calm)} halo={false}>{p.reader.okText}</SvgText>}</> : <Walker x={T.reader.x} y={T.floor} s={T.reader.s} hair="dev" tone="b" side={-1} arm={readU > 0 && readU < 1 ? 0.7 : 0.1} happy={0.5 + 0.4 * maybe - 0.9 * worry} opacity={rk} />}
        {books && p.ask.dish && <><Cloud x={1640} y={296} w={330} h={196} k={ak * (1 - soft(f, p.ask.goAt + 26, 16))} tail={{ x: T.reader.x + 6, y: 440 }} id="trip-wish"><DishArt x={0} y={8} s={0.98} dish={p.ask.dish} steam={0.8} /></Cloud>{fly > 0.01 && fly < 1 && <DishSign x={lerp(1640, T.helper.x + 20, fly)} y={lerp(296, 380, fly)} dish={p.ask.dish} hot={1} />}</>}
        {!books && ak > 0.01 && (() => { const land = first ? soft(f, first.landAt - 6, 24) : 0, g = bump(f, p.ask.goAt, 30), h2 = second ? soft(f, second.goAt - 16, 24) : 0, to = { x: Q.x + 20, y: rowY(0), w: Q.w - 40, h: Q.row - 12 }, w0 = p.ask.text ? 300 : 150, a = { x: T.reader.x - w0 / 2, y: cy - 250, w: w0, h: 96 }, b = { x: T.helper.x - w0 / 2, y: hy[0] - 210, w: w0, h: 96 }, x = land > 0 ? lerp(b.x, to.x, land) : lerp(a.x, b.x, fly), y = land > 0 ? lerp(b.y, to.y, land) : lerp(a.y, b.y, fly), w = land > 0 ? lerp(b.w, to.w, land) : w0, h = land > 0 ? lerp(b.h, to.h, land) : 96, col = c.code.keyword, card = (xx: number, yy: number, ww: number, hh: number, o: number) => <g opacity={o} {...ROUND}><rect x={xx} y={yy} width={ww} height={hh} rx={18} fill={mixHex(col, c.surface, 0.62)} stroke={mixHex(col, c.activeHi, g)} strokeWidth={6} /><SvgText x={xx + ww / 2} y={yy + hh / 2 + 3} size={p.ask.text ? T.sheet.size : 60} weight={700} fill={c.ink} halo={false}>{p.ask.text ?? '?'}</SvgText></g>; return <>{card(x, y, w, h, Math.min(1, ak))}{h2 > 0.01 && h2 < 1 && card(lerp(to.x, T.helper.x - 120, h2), lerp(to.y, hy[1] - 40, h2), lerp(to.w, 200, h2), 62, 1 - h2)}</>; })()}
        {p.says && <Bubble {...T.bubble} k={ramp(f, p.says.lines[0].at - 8, 16, EASE.overshoot)} lines={p.says.lines.map((l) => l.text.slice(0, Math.round(l.text.length * ramp(f, l.at, 20, EASE.linear))))} by="guest" tone="b" tail={{ x: T.reader.x - 10, y: 448 }} bad={ramp(f, p.says.lines[p.says.lines.length - 1].at + 26, 14, EASE.overshoot)} />}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
