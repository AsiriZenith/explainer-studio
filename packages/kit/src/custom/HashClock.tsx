// HashClock (TASK-033, EP02 v4) — ONE clean 12-hour clock, like the PDF guide's `1-clock.svg`: 12 numbered hour ticks, server pins (one colour + letter each)
// outside the rim, name dots ON the rim, the owner tint on the rim (the hours just before each pin), and a clockwise arrow in the dial. A walk = a dot travels
// clockwise along the rim to the pin it meets, leaving a trail in that server's colour, then takes the colour. Nothing else on the stage except one memory tag
// (bottom) and, where the scene asks, a counter / comparison card / shares bar on the right. Ownership and counts come from clockModel.ts (ring/simulate.ts).
// Colour is never the only cue: every pin carries its letter, every dot its name. Coral is not used (a broken server goes grey, "down").
import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { COLORS } from '../theme/tokens';
import { TitleStamp } from '../stamp/TitleStamp';
import { SvgText } from './zonesShared';
import {
  EVENT_ANIM, TINT_DELAY, buildClock, cellOwner, clockWindows, colorOf, hourPos, hoursOf, movedOn, prevStateAt, shownOwner,
  type ClockModel, type HashClockProps,
} from './clockModel';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => clockWindows(props as unknown as HashClockProps);

/** geometry (1920×1080): the clock sits left of centre so the right panel (x ≥ 1290) can hold a counter or the shares bar */
export const CLOCK = { cx: 800, cy: 528, r: 278, band: 30, pinR: 66, pin: 74, nameR: 64, nameFar: 140, numR: 46, dot: 17, panelX: 1300 } as const;
const GREY = '#6d7f86';
const DARK = '#03100f';

const angleOf = (pos: number) => (pos / 12) * Math.PI * 2 - Math.PI / 2;
export const at = (pos: number, r: number) => ({ x: CLOCK.cx + Math.cos(angleOf(pos)) * r, y: CLOCK.cy + Math.sin(angleOf(pos)) * r });
/** SVG arc path along a circle of radius r from position a to b, clockwise (a, b in hours, b may exceed a by up to 12) */
export const arcPath = (a: number, b: number, r: number) => {
  if (b - a >= 11.999) { const p0 = at(a, r), p1 = at(a + 6, r); return `M${p0.x},${p0.y} A${r},${r} 0 1 1 ${p1.x},${p1.y} A${r},${r} 0 1 1 ${p0.x},${p0.y}`; }
  const p0 = at(a, r), p1 = at(b, r);
  return `M${p0.x.toFixed(2)},${p0.y.toFixed(2)} A${r},${r} 0 ${b - a > 6 ? 1 : 0} 1 ${p1.x.toFixed(2)},${p1.y.toFixed(2)}`;
};
const mixHex = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((pa >> s) & 255) + (((pb >> s) & 255) - ((pa >> s) & 255)) * t);
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`;
};

export type PinView = { key: string; server: string; label: string; pos: number; k: number; down: number; color: string };
/** every pin on screen at f: landing (scale k), moving (pos glides the short way), leaving (k → 0), crashed (down → 1) */
const pinsAt = (m: ClockModel, f: number): PinView[] => {
  const { p } = m;
  const out: PinView[] = [];
  for (const s of p.servers) {
    const color = colorOf(p.servers, s.id);
    let hours = s.hours.map(hourPos), joinAt = s.active ? s.at : -1, goneAt = -1, downAt = -1;
    let move: { at: number; from: number[] } | null = null;
    for (const e of p.events) {
      if (e.server !== s.id || e.at > f) continue;
      if (e.kind === 'move' && e.hours) { move = { at: e.at, from: hours }; hours = e.hours.map(hourPos); }
      else if (e.kind === 'join') { joinAt = e.at; goneAt = -1; downAt = -1; move = null; if (e.hours) hours = e.hours.map(hourPos); }
      else if (e.kind === 'leave') goneAt = e.at;
      else if (e.kind === 'crash') downAt = e.at;
    }
    if (joinAt < 0 || f < joinAt) continue;
    const land = ramp(f, joinAt, 18, EASE.overshoot);
    const leave = goneAt >= 0 ? 1 - ramp(f, goneAt, 16, EASE.swift) : 1;
    if (leave <= 0.01) continue;
    const down = downAt >= 0 ? ramp(f, downAt, 14, EASE.out) : 0;
    hours.forEach((h, i) => {
      let pos = h, k = land * leave;
      if (move) {
        const ph = move.from[i];
        if (ph !== undefined) { let d = h - ph; if (d > 6) d -= 12; if (d < -6) d += 12; pos = ph + d * ramp(f, move.at, EVENT_ANIM, EASE.smooth); }
        else k *= ramp(f, move.at + (i - move.from.length) * 6, 18, EASE.overshoot); // a new sticker drops in
      }
      out.push({ key: `${s.id}${i}`, server: s.id, label: s.label, pos, k, down, color });
    });
  }
  return out;
};

export const Pin: React.FC<{ v: PinView }> = ({ v }) => {
  if (v.k <= 0.01) return null;
  const c = mixHex(v.color, GREY, v.down);
  const rim = at(v.pos, CLOCK.r + CLOCK.band / 2), head = at(v.pos, CLOCK.r + CLOCK.pinR);
  const s = CLOCK.pin * Math.max(0, v.k);
  return (
    <g opacity={Math.min(1, v.k * 1.4)}>
      <line x1={rim.x} y1={rim.y} x2={head.x} y2={head.y} stroke={c} strokeWidth={6} strokeLinecap="round" />
      <rect x={head.x - s / 2} y={head.y - s / 2} width={s} height={s} rx={s * 0.2} fill={c} stroke={COLORS.bg[2]} strokeWidth={4} />
      <text x={head.x} y={head.y + 2} fontSize={46 * v.k} fontWeight={800} fill={DARK} textAnchor="middle" dominantBaseline="central" fontFamily={FONT.sans}>{v.label}</text>
      {v.down > 0.05 && (
        <g opacity={v.down}>
          <line x1={head.x - s * 0.42} y1={head.y - s * 0.42} x2={head.x + s * 0.42} y2={head.y + s * 0.42} stroke={COLORS.ink} strokeWidth={6} strokeLinecap="round" />
          <SvgText x={head.x} y={head.y + s / 2 + 30} size={30} fill={COLORS.ink2} weight={700} mono>down</SvgText>
        </g>
      )}
    </g>
  );
};

const Panel: React.FC<{ m: ClockModel; f: number }> = ({ m, f }) => {
  const { p } = m;
  const x = CLOCK.panelX;
  const parts: React.ReactNode[] = [];
  if (p.counter && f >= p.counter.at) {
    const k = ramp(f, p.counter.at, 18, EASE.overshoot);
    const n = movedOn(m, p.counter.event), total = p.people.length;
    parts.push(
      <g key="counter" opacity={Math.min(1, k * 1.4)}>
        <text x={x} y={430} fontSize={92 * (0.9 + 0.1 * k)} fontWeight={800} fill={COLORS.tealHi} fontFamily={FONT.mono}>{`${n} of ${total}`}</text>
        <SvgText x={x} y={500} size={46} anchor="start" weight={700} halo={false}>moved</SvgText>
        {p.counter.ghost && (
          <g opacity={0.55 * ramp(f, p.counter.at + 14, 16, EASE.out)}>
            <SvgText x={x} y={600} size={40} anchor="start" fill={COLORS.ink2} weight={600} halo={false}>{p.counter.ghost}</SvgText>
            <line x1={x - 6} y1={602} x2={x + p.counter.ghost.length * 22} y2={602} stroke={COLORS.ink3} strokeWidth={4} />
          </g>
        )}
      </g>,
    );
  }
  if (p.compare && f >= p.compare.at) {
    // TASK-033 stills: "almost everyone moves" at 50 px ran past a fixed 540 px card. Fit the card to the longest value (≤ 620 px,
    // the screen edge leaves 40 px), and shrink the value type only if even that is not enough (≈ 0.56 em per character, Inter 800).
    const longest = Math.max(...p.compare.rows.map((r) => r.value.length));
    const vSize = Math.min(50, Math.floor(548 / (0.56 * longest)));
    const w = Math.min(620, Math.max(540, Math.ceil(0.56 * vSize * longest) + 72));
    parts.push(
      <g key="compare" opacity={ramp(f, p.compare.at, 16, EASE.out)}>
        <rect x={x - 34} y={290} width={w} height={390} rx={26} fill={alpha(COLORS.surface, 0.92)} stroke={alpha(COLORS.ink2, 0.35)} strokeWidth={3} />
        {p.compare.rows.map((r, i) => {
          const k = ramp(f, r.at, 16, EASE.out);
          const y = 370 + i * 170;
          return (
            <g key={i} opacity={k} transform={`translate(${(1 - k) * 24} 0)`}>
              <SvgText x={x} y={y} size={36} anchor="start" fill={COLORS.ink2} weight={650} halo={false}>{r.label}</SvgText>
              <SvgText x={x} y={y + 62} size={vSize} anchor="start" fill={r.tone === 'teal' ? COLORS.tealHi : COLORS.ink} weight={800} halo={false}>{r.value}</SvgText>
            </g>
          );
        })}
      </g>,
    );
  }
  if (p.shares && f >= p.shares.at) {
    const { prev, cur, since } = prevStateAt(m, f);
    const t = ramp(f, since + TINT_DELAY, 24, EASE.smooth);
    const ids = p.servers.filter((s) => cur.active.includes(s.id) || prev.active.includes(s.id)).map((s) => s.id);
    const k0 = ramp(f, p.shares.at, 18, EASE.out);
    const unit = 34; // px per hour → 12 h = 408 px
    parts.push(
      <g key="shares" opacity={k0}>
        <SvgText x={x} y={300} size={34} anchor="start" fill={COLORS.ink2} weight={650} halo={false}>Hours each server looks after</SvgText>
        {ids.map((id, i) => {
          const h = hoursOf(prev, id) + (hoursOf(cur, id) - hoursOf(prev, id)) * t;
          const y = 380 + i * 96, c = colorOf(p.servers, id);
          const label = p.servers.find((s) => s.id === id)!.label;
          return (
            <g key={id}>
              <rect x={x} y={y - 28} width={56} height={56} rx={11} fill={c} />
              <text x={x + 28} y={y + 2} fontSize={34} fontWeight={800} fill={DARK} textAnchor="middle" dominantBaseline="central" fontFamily={FONT.sans}>{label}</text>
              <rect x={x + 76} y={y - 20} width={12 * unit} height={40} rx={10} fill={alpha(COLORS.ink3, 0.22)} />
              <rect x={x + 76} y={y - 20} width={Math.max(0, h * unit * k0)} height={40} rx={10} fill={c} />
              <text x={x + 76 + 12 * unit + 18} y={y + 2} fontSize={36} fontWeight={700} fill={COLORS.ink} dominantBaseline="central" fontFamily={FONT.mono}>{`${Math.round(h)} h`}</text>
            </g>
          );
        })}
        {p.shares.fair && (
          <g opacity={0.8}>
            <line x1={x + 76 + 4 * unit} y1={330} x2={x + 76 + 4 * unit} y2={380 + (ids.length - 1) * 96 + 40} stroke={COLORS.ink2} strokeWidth={3} strokeDasharray="8 8" />
            <SvgText x={x + 76 + 4 * unit} y={380 + (ids.length - 1) * 96 + 70} size={28} fill={COLORS.ink2} weight={600} halo={false}>fair = 4 h</SvgText>
          </g>
        )}
      </g>,
    );
  }
  p.notes.forEach((n, i) => {
    if (f < n.at) return;
    const k = ramp(f, n.at, 16, EASE.out);
    parts.push(
      <g key={`n${i}`} opacity={k} transform={`translate(${(1 - k) * 20} 0)`}>
        <SvgText x={x} y={740 + i * 66} size={36} anchor="start" fill={COLORS.tealHi} weight={800} halo={false}>+</SvgText>
        <SvgText x={x + 36} y={740 + i * 66} size={36} anchor="start" fill={COLORS.ink} weight={650} halo={false}>{n.text}</SvgText>
      </g>,
    );
  });
  return <>{parts}</>;
};

/** hour ticks (notches through the band) + numbers, on the CLOCK geometry (also used by PizzaShare, scaled) */
export const HourTicks: React.FC = () => {
  const R = CLOCK.r;
  return (
    <>
      {Array.from({ length: 12 }, (_, i) => {
        const h = i + 1, a = at(h, R - CLOCK.band / 2 - 2), b = at(h, R + CLOCK.band / 2 + 2), n = at(h, R - CLOCK.band / 2 - CLOCK.numR);
        return (
          <g key={h}>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={COLORS.bg[2]} strokeWidth={5} />
            <SvgText x={n.x} y={n.y} size={40} fill={COLORS.ink2} weight={600} mono halo={false}>{String(h)}</SvgText>
          </g>
        );
      })}
    </>
  );
};

export const HashClock: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as HashClockProps;
  const f = useCurrentFrame();
  const m = useMemo(() => buildClock(p), [p]);
  const { prev, cur, since } = prevStateAt(m, f);
  const tintK = p.tintAt !== undefined ? ramp(f, p.tintAt, 24, EASE.out) : 0;
  const tintT = ramp(f, since + TINT_DELAY, 20, EASE.smooth);
  const pins = pinsAt(m, f);
  const occupied = new Set(pins.filter((v) => v.k > 0.3).map((v) => hourPos(Math.round(v.pos))));
  const R = CLOCK.r;

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
      {/* dial */}
      <circle cx={CLOCK.cx} cy={CLOCK.cy} r={R + CLOCK.band / 2 + 4} fill={alpha(COLORS.surface, 0.55)} />
      <circle cx={CLOCK.cx} cy={CLOCK.cy} r={R} fill="none" stroke={alpha(COLORS.ink3, 0.55)} strokeWidth={CLOCK.band} />
      {/* owner tint: cell (h-1, h] in the colour of the server whose pin comes next clockwise */}
      {tintK > 0.01 && Array.from({ length: 12 }, (_, i) => {
        const h = i + 1;
        const a = cellOwner(prev, h), b = cellOwner(cur, h);
        if (!a && !b) return null;
        const ca = a ? colorOf(p.servers, a) : COLORS.bg[1], cb = b ? colorOf(p.servers, b) : COLORS.bg[1];
        const col = a === b ? cb : mixHex(ca, cb, tintT);
        return <path key={h} d={arcPath(h - 1, h, R)} stroke={col} strokeWidth={CLOCK.band} fill="none" opacity={0.78 * tintK} />;
      })}
      <HourTicks />
      {/* clockwise arrow in the dial */}
      <g opacity={0.55}>
        <path d={arcPath(10.3, 13.7, 120)} stroke={COLORS.ink3} strokeWidth={6} fill="none" strokeLinecap="round" />
        {(() => { const t = at(13.7, 120), b1 = at(13.25, 142), b2 = at(13.25, 98); return <polygon points={`${t.x + 8},${t.y + 14} ${b1.x},${b1.y} ${b2.x},${b2.y}`} fill={COLORS.ink3} />; })()}
      </g>
      {p.centerLabel && f >= p.centerLabel.at && (
        <g opacity={ramp(f, p.centerLabel.at, 18, EASE.out)}>
          <SvgText x={CLOCK.cx} y={CLOCK.cy + 30} size={44} fill={COLORS.ink} weight={750} halo={false}>{p.centerLabel.text}</SvgText>
        </g>
      )}
      {/* walk trails (under the dots) */}
      {m.walks.map((w, wi) => w.legs.map((l) => {
        const t = ramp(f, w.at, l.frames, EASE.swift);
        if (f < w.at || f > w.at + l.frames + 34) return null;
        const d = (l.to - l.from + 12) % 12;
        const fade = 1 - ramp(f, w.at + l.frames + 10, 24, EASE.out);
        const c = colorOf(p.servers, l.server);
        return d > 0 ? <path key={`${wi}${l.who}`} d={arcPath(l.from, l.from + d * t, R)} stroke={c} strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.95 * fade} /> : null;
      }))}
      {/* pins */}
      {pins.map((v) => <Pin key={v.key} v={v} />)}
      {/* people: dot on the rim at their hour, name outside (further out when a pin sits at that hour) */}
      {p.people.map((x) => {
        if (f < x.at) return null;
        const pop = ramp(f, x.at, 14, EASE.overshoot);
        const so = shownOwner(m, x.name, f);
        const col = so.owner ? colorOf(p.servers, so.owner) : undefined;
        const prevCol = so.prev ? colorOf(p.servers, so.prev) : undefined;
        const ct = ramp(f, so.since, 12, EASE.out);
        const fill = col ? (prevCol ? mixHex(prevCol, col, ct) : col) : COLORS.bg[2];
        const moved = so.prev !== undefined && so.owner !== so.prev && f < so.since + 30 ? ramp(f, so.since, 30, EASE.out) : null;
        const hp = hourPos(x.hour);
        const c = at(hp, R);
        const far = occupied.has(hp);
        const nm0 = at(hp, R + (far ? CLOCK.nameFar : CLOCK.nameR));
        // names at 3 and 9 o'clock sit beside the dot: push them out by about half their width so they never touch it
        const ux = (nm0.x - CLOCK.cx) / Math.hypot(nm0.x - CLOCK.cx, nm0.y - CLOCK.cy);
        const nm = { x: nm0.x + ux * Math.abs(ux) * Math.max(0, 36 * 0.3 * x.name.length - 34), y: nm0.y };
        const pulse = p.pulses.find((q) => q.who.includes(x.name) && f >= q.at && f < q.at + 36);
        const pk = pulse ? ramp(f, pulse.at, 36, EASE.out) : null;
        // a walking ghost of the dot
        const leg = m.walks.flatMap((w) => w.legs.map((l) => ({ w, l }))).find(({ w, l }) => l.who === x.name && f >= w.at && f < w.at + l.frames);
        const ghost = leg ? (() => { const d = (leg.l.to - leg.l.from + 12) % 12; return at(leg.l.from + d * ramp(f, leg.w.at, leg.l.frames, EASE.swift), R); })() : null;
        return (
          <g key={x.name} opacity={Math.min(1, pop * 1.5)}>
            {moved !== null && <circle cx={c.x} cy={c.y} r={CLOCK.dot + 8 + 40 * moved} fill="none" stroke={COLORS.tealHi} strokeWidth={5} opacity={1 - moved} />}
            {pk !== null && <circle cx={c.x} cy={c.y} r={CLOCK.dot + 6 + 22 * pk} fill="none" stroke={COLORS.ink} strokeWidth={4} opacity={0.8 * (1 - pk)} />}
            <circle cx={c.x} cy={c.y} r={CLOCK.dot * (0.5 + 0.5 * pop)} fill={fill} stroke={COLORS.ink} strokeWidth={4} />
            {ghost && <circle cx={ghost.x} cy={ghost.y} r={CLOCK.dot - 3} fill={COLORS.ink} opacity={0.95} />}
            <SvgText x={nm.x} y={nm.y} size={36} fill={col ? mixHex(COLORS.ink, col, 0.55) : COLORS.ink} weight={700}>{x.name}</SvgText>
          </g>
        );
      })}
      <Panel m={m} f={f} />
    </svg>
    {/* memory tags (bottom band), one at a time */}
    {p.tags.map((t, i) => {
      if (f < t.at) return null;
      const out = t.until !== undefined ? 1 - ramp(f, t.until, 12, EASE.swift) : 1;
      if (out <= 0.01) return null;
      return <div key={i} style={{ position: 'absolute', inset: 0, opacity: out }}><TitleStamp text={t.text} at={t.at} accentWord={t.accent?.word} tone={t.accent?.tone ?? 'teal'} place="bottom" /></div>;
    })}
    </div>
  );
};
