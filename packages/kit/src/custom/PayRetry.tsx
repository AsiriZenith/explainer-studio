// PayRetry (TASK-041): a tall picture (1080 × 1920) for the short "Idempotency: How to Retry Without Paying Twice". Phone, Payment Service with a notebook, bank statement:
// they never move. One payment dot goes straight down between them, its answer comes back up. pay/model.ts decides what is known, charged and answered.
// All scenes are one take (spec/oneTake.ts): this draws frame `take.start + frame` of the whole story.
import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { BrandMark } from '../brand/BrandMark';
import { alpha } from '../fixtures/Look';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { heldAt, linesAt, phoneAt, type Attempt, type PaySim, type PhoneState } from '../pay/model';
import { ShortsBackdrop } from '../shorts/Backdrop';
import { KineticWords } from '../shorts/KineticWords';
import { LoopBlend } from '../shorts/Loop';
import { cameraAt } from '../shorts/camera';
import { kineticSizes } from '../shorts/words';
import { TALL } from '../theme/tall';
import { interWidth, monoWidth } from '../theme/textWidth';
import { mixHex } from './color';
import { RULE_BOXES, WHATIF, WHATIF_BOX, WORD_BOX, eventOf, inWhatIf, payWindows, simOf, type PayRetryProps } from './payModel';
import { Answer, BANK, BOOK_X, BUTTON, Ball, Check, DISC_X, JOIN_Y, Key, KeyTag, LANE, PAY, PHONE, PORT_Y, Panel, PayDefs, PizzaPie, RESULT, RESULT_X, ROUND, SERVICE, SLOT, T, TAG, Timer, bookY, bump, lerp, lineY, off, on, pop, tagAtJoin, tagInBook } from './payThings';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props, _fps, frames = Infinity) => payWindows(props as unknown as PayRetryProps, frames);

const TONES = { key: PAY.keys[0], new: PAY.keys[1], ok: PAY.ok, wait: PAY.wait, bad: PAY.bad };
/** a calm glide, never much faster than its average, so the eye can follow it */
const smooth = (f: number, a: number, b: number) => (1 - Math.cos(Math.PI * ramp(f, a, b - a, EASE.linear))) / 2;
/** how long a lost answer takes to fall apart */
const BREAK = 30;

// ── phone ───────────────────────────────────────────────────────────────────────────────────────────────
const LOOKS: Record<PhoneState, { fill: string; ink: string; text: string }> = {
  pay: { fill: PAY.phone, ink: '#ffffff', text: 'Pay' }, wait: { fill: PAY.surface2, ink: PAY.ink2, text: '' }, timeout: { fill: PAY.wait, ink: PAY.dark, text: 'Timeout' }, paid: { fill: PAY.ok, ink: PAY.dark, text: 'Paid' },
};
const Phone: React.FC<{ sim: PaySim; f: number; ring: number; calm: number }> = ({ sim, f, ring, calm }) => {
  const r = PHONE, cx = r.x + r.w / 2, now = phoneAt(sim, f), before = phoneAt(sim, now.at - 1), k = now.at === -Infinity ? 1 : ramp(f, now.at, 10, EASE.out), tap = Math.max(0, ...sim.attempts.map((a) => bump(f, a.at - 6, 14)));
  const active = Math.max(calm, k < 1 ? 0.6 : 0, now.is === 'paid' ? 0.6 : 0.15), edge = mixHex(PAY.phone, PAY.ok, calm);
  const face = (is: PhoneState, o: number) => {
    const q = LOOKS[is], y = BUTTON.y;
    return (
      <g opacity={o}>
        <rect x={cx - BUTTON.w / 2} y={y - BUTTON.h / 2} width={BUTTON.w} height={BUTTON.h} rx={26} fill={q.fill} stroke={is === 'wait' ? PAY.ink3 : mixHex(q.fill, '#ffffff', 0.35)} strokeWidth={3} />
        {is === 'wait' ? [0, 1, 2].map((i) => <circle key={i} cx={cx - 38 + i * 38} cy={y} r={9 + 4 * Math.sin(f / 5 - i)} fill={PAY.wait} />) : <T x={is === 'paid' ? cx - 24 : cx} y={y} size={48} weight={800} fill={q.ink}>{q.text}</T>}
        {is === 'paid' && <Check x={cx + 66} y={y} s={1.1} />}
      </g>
    );
  };
  return (
    <g>
      <Panel id="phone" r={r} color={edge} active={active} rx={50} />
      <rect x={cx - 44} y={r.y + 16} width={88} height={11} rx={5.5} fill={PAY.ink3} />
      {ring > 0.01 && <rect x={cx - 134} y={r.y + 38} width={268} height={62} rx={20} fill={alpha(PAY.ink, 0.12 * ring)} stroke={PAY.ink} strokeWidth={4} opacity={ring} />}
      <T x={cx} y={r.y + 70} size={48} weight={800}>Order 42</T>
      <PizzaPie x={cx} y={r.y + 168 + 2 * Math.sin(f / 17)} r={62} turn={4 * Math.sin(f / 40)} />
      <T x={cx} y={r.y + 268} size={44} weight={650} fill={PAY.ink2}>1 pizza · $20</T>
      <g transform={`translate(${cx} ${BUTTON.y}) scale(${(1 - 0.08 * tap + (now.is === 'pay' ? 0.012 * Math.sin(f / 9) : 0)).toFixed(4)}) translate(${-cx} ${-BUTTON.y})`}>
        {k < 1 && face(before.is, 1 - k)}{face(now.is, k)}
      </g>
      {/* the finger */}
      {sim.attempts.map((a) => {
        const o = on(f, a.at - 14, 8) * off(f, a.at + 5, 9), u = ramp(f, a.at, 18, EASE.out);
        return <g key={a.at}>{f >= a.at && u < 1 && <circle cx={cx} cy={BUTTON.y} r={24 + 120 * u} fill="none" stroke="#fff" strokeWidth={6} opacity={0.75 * (1 - u)} />}{o > 0.01 && <circle cx={cx + 50 * (1 - on(f, a.at - 14, 12))} cy={BUTTON.y + 70 * (1 - on(f, a.at - 14, 12))} r={30 - 6 * tap} fill={alpha('#ffffff', 0.55)} stroke="#fff" strokeWidth={4} opacity={o} />}</g>;
      })}
    </g>
  );
};

// ── service with its notebook ───────────────────────────────────────────────────────────────────────────
const Service: React.FC<{ sim: PaySim; f: number; calm: number }> = ({ sim, f, calm }) => {
  const r = SERVICE, busy = Math.max(0, ...sim.attempts.map((a) => on(f, a.enter, 12) * off(f, a.known ? a.back + 6 : a.write + 10, 16)));
  return (
    <g>
      <Panel id="service" r={r} color={mixHex(PAY.service, PAY.ok, calm)} active={Math.max(busy, calm)} />
      <rect x={LANE - 38} y={PORT_Y - 38} width={76} height={76} rx={20} fill={mixHex(PAY.surface, PAY.service, 0.34)} />
      <path d={`M${LANE - 25} ${PORT_Y - 17} h50 v34 h-50 z M${LANE - 25} ${PORT_Y - 5} h50 M${LANE - 15} ${PORT_Y + 8} h12`} stroke={PAY.service} strokeWidth={5} fill="none" {...ROUND} />
      <T x={LANE + 62} y={PORT_Y} size={48} weight={800} anchor="start">Payment Service</T>
      {/* what the notebook says: seen before (a tick), or new although this order is in it already */}
      {sim.attempts.filter((a) => a.key && (a.known || a.row > 0)).map((a) => {
        const k = pop(f, a.write + 2, 14) * off(f, a.known ? a.back + 10 : (sim.entries.find((x) => x.key === a.key)?.gone ?? Infinity)), x = r.x + r.w - 26, c = a.known ? PAY.ok : PAY.keys[sim.keys.indexOf(a.key!)];
        return k <= 0.01 ? null : a.known ? <g key={a.at} opacity={Math.min(1, k)} transform={`translate(${x - 32} ${PORT_Y}) scale(${k.toFixed(3)})`}><circle r={32} fill={c} /><Check x={-2} y={0} s={1.15} k={on(f, a.write + 5, 10)} /></g>
          : <g key={a.at} opacity={Math.min(1, k)} transform={`translate(${x - 58} ${PORT_Y}) scale(${k.toFixed(3)})`}><rect x={-58} y={-32} width={116} height={64} rx={32} fill={c} /><T x={0} y={-2} size={44} weight={800} fill={PAY.dark}>new</T></g>;
      })}
      {/* the notebook: a page with two ruled lines */}
      <rect x={r.x + 12} y={bookY(0) - 46} width={r.w - 24} height={168} rx={26} fill={mixHex(PAY.surface, PAY.ink, 0.075)} stroke={alpha(PAY.ink2, 0.28)} strokeWidth={2.5} />
      {[0, 1].map((i) => <path key={i} d={`M${r.x + 40} ${bookY(i) + 26} H${r.x + r.w - 40}`} stroke={alpha(PAY.ink2, 0.3)} strokeWidth={4} strokeDasharray="4 16" opacity={sim.entries.some((x) => x.row === i && f >= x.at && f < x.gone) ? 0 : 1} {...ROUND} />)}
      {sim.entries.map((x) => {
        const o = (f >= x.at ? 1 : 0) * off(f, x.gone), hit = Math.max(0, ...sim.attempts.filter((a) => a.known && a.key === x.key).map((a) => on(f, a.write - 2, 8) * off(f, a.back + 8, 20) * (0.8 + 0.2 * Math.cos((f - a.write) / 7)))), w = on(f, x.paidAt, 14), y = bookY(x.row);
        return o <= 0.01 ? null : (
          <g key={x.at} opacity={o}>
            {hit > 0.01 && <rect x={r.x + 14} y={y - 42} width={r.w - 28} height={84} rx={24} fill={alpha(PAY.ok, 0.16 * hit)} stroke={PAY.ok} strokeWidth={5} opacity={hit} />}
            {sim.attempts.filter((a) => a.known && a.key === x.key && f >= a.write + 20 && f < a.back - 20).map((a) => { const u = ((f - a.write - 20) % 48) / 48; return <rect key={a.at} x={r.x + 14 - 16 * u} y={y - 42 - 16 * u} width={r.w - 28 + 32 * u} height={84 + 32 * u} rx={24 + 16 * u} fill="none" stroke={PAY.ok} strokeWidth={6} opacity={0.7 * Math.sin(Math.PI * Math.min(1, u * 4) / 2) * (1 - u)} />; })}
            <KeyTag x={tagInBook(x.key)} y={y} name={x.key} idx={sim.keys.indexOf(x.key)} lit={Math.max(hit, bump(f, x.at, 30))} />
            <g opacity={w} transform={`translate(${(-14 * (1 - w)).toFixed(1)} 0)`}>
              <path d={`M${RESULT_X - 34} ${y} h20 m-10 -10 l11 10 l-11 10`} stroke={PAY.ink2} strokeWidth={5} fill="none" {...ROUND} />
              <T x={RESULT_X} y={y} size={RESULT.size} anchor="start" fill={PAY.ok}>{RESULT.text}</T>
            </g>
          </g>
        );
      })}
    </g>
  );
};

// ── bank ────────────────────────────────────────────────────────────────────────────────────────────────
const Bank: React.FC<{ sim: PaySim; f: number; calm: number }> = ({ sim, f, calm }) => {
  const r = BANK, extra = Math.max(0, ...sim.lines.filter((x) => x.extra).map((x) => on(f, x.at, 10) * off(f, x.gone))), hit = Math.max(0, ...sim.lines.map((x) => bump(f, x.at - 3, 46)));
  const shake = Math.max(0, ...sim.lines.filter((x) => x.extra).map((x) => (f >= x.at && f < x.at + 16 ? 1 - (f - x.at) / 16 : 0))) * 9 * Math.sin(f * 2.1);
  const color = mixHex(mixHex(PAY.bank, PAY.ok, Math.max(calm, 0.8 * hit)), PAY.bad, extra);
  return (
    <g transform={`translate(${shake.toFixed(1)} 0)`}>
      <Panel id="bank" r={r} color={color} active={Math.max(hit, extra * (0.75 + 0.25 * Math.sin(f / 6)), calm)} />
      <path d={`M${DISC_X - 28} ${r.y + 36} l28 -17 l28 17 z M${DISC_X - 18} ${r.y + 42} v17 M${DISC_X} ${r.y + 42} v17 M${DISC_X + 18} ${r.y + 42} v17 M${DISC_X - 28} ${r.y + 65} h56`} stroke={PAY.ink2} strokeWidth={5} fill="none" {...ROUND} />
      <T x={DISC_X + 50} y={r.y + 44} size={48} weight={800} anchor="start">Your bank</T>
      {[0, 1].map((i) => {
        const y = lineY(i), line = sim.lines.find((x) => x.row === i && f >= x.at && f < x.gone + 12);
        const o = line ? off(f, line.gone) : 0, k = line ? pop(f, line.at, 14) : 0, c = line?.extra ? PAY.bad : PAY.ok, x0 = r.x + 18, w = r.w - 36;
        return (
          <g key={i}>
            <rect x={x0} y={y - 34} width={w} height={68} rx={22} fill="none" stroke={alpha(PAY.ink2, 0.26)} strokeWidth={3} strokeDasharray="4 14" opacity={1 - o} {...ROUND} />
            {line && o > 0.01 && (
              <g opacity={o}>
                <rect x={x0} y={y - 34} width={w} height={68} rx={22} fill={alpha(c, 0.2)} stroke={c} strokeWidth={4} opacity={Math.min(1, k)} />
                <circle cx={DISC_X} cy={y} r={24 * k} fill={c} />
                {line.extra ? <path d={`M${DISC_X} ${y - 12} v13 M${DISC_X} ${y + 12} v.1`} stroke={PAY.dark} strokeWidth={7} opacity={Math.min(1, k)} {...ROUND} /> : <Check x={DISC_X - 1} y={y} s={0.85} k={on(f, line.at + 5, 10)} />}
                <g opacity={on(f, line.at + 3, 10)}><T x={DISC_X + 50} y={y} size={46} weight={650} anchor="start">Order 42</T><T x={r.x + r.w - 44} y={y} size={54} weight={800} anchor="end" fill={line.extra ? PAY.bad : PAY.ink}>$20</T></g>
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

// ── the lane and what travels on it ─────────────────────────────────────────────────────────────────────
const L1 = [PHONE.y + PHONE.h, SERVICE.y] as const, L2 = [SERVICE.y + SERVICE.h, BANK.y] as const;
const Lanes: React.FC<{ sim: PaySim; f: number; calm: number }> = ({ sim, f, calm }) => {
  const up = Math.max(0, ...sim.attempts.map((a) => on(f, a.at, 8) * off(f, a.reply === 'none' ? (a.land ?? a.write) : a.end, 14)));
  const down = Math.max(0, ...sim.attempts.map((a) => (a.land === null ? 0 : on(f, a.write - 4, 8) * off(f, a.reply === 'none' ? a.land : a.back + 12, 14))));
  // the payment is known: the way to the bank goes quiet, nothing is sent
  const quiet = Math.max(0, ...sim.attempts.map((a) => (a.known ? on(f, a.quiet, 16) * off(f, a.end + 24, 20) : 0)));
  const lane = ([a, b]: readonly [number, number], hot: number, dim: number) => (
    <g opacity={1 - 0.72 * dim}>
      <path d={`M${LANE} ${a + 6} V${b - 6}`} stroke={mixHex(PAY.ink3, PAY.ok, calm)} strokeWidth={9} strokeDasharray={dim > 0.5 ? '2 20' : undefined} {...ROUND} />
      {hot > 0.01 && <><path d={`M${LANE} ${a + 6} V${b - 6}`} stroke={PAY.phone} strokeWidth={26} opacity={0.2 * hot} {...ROUND} /><path d={`M${LANE} ${a + 6} V${b - 6}`} stroke={mixHex(PAY.phone, '#ffffff', 0.25)} strokeWidth={9} opacity={hot} {...ROUND} /></>}
    </g>
  );
  return <g>{lane(L1, up, 0)}{lane(L2, down, quiet)}</g>;
};

/** the dot of one tap: where it is on frame f, or null */
export const ballAt = (a: Attempt, f: number): { x: number; y: number; s: number; o: number } | null => {
  const born = a.waited ? a.waited.at : a.at + 3;
  if (f < born) return null;
  if (a.known) {
    // known: the dot waits at the door of the service, then it is not needed any more
    if (f >= a.back) return null;
  } else if (f >= a.land!) return null;
  const s = pop(f, born, 12), y0 = a.waited ? JOIN_Y : lerp(BUTTON.y, JOIN_Y, smooth(f, born, a.join)), hover = f >= a.join - 4 && f < a.enter ? 4 * Math.sin(f / 6) * on(f, a.join, 10) * (1 - on(f, a.enter - 6, 6)) : 0;
  if (f < a.enter) return { x: LANE, y: y0 + (a.waited && f < a.at ? 5 * Math.sin(f / 7) * (1 - on(f, a.at - 10, 10)) : hover), s, o: Math.min(1, s) };
  if (a.known) { const out = ramp(f, a.back - 12, 12, EASE.swift); return { x: LANE, y: lerp(JOIN_Y, PORT_Y, smooth(f, a.enter, a.write)), s: 1 - 0.6 * out, o: 1 - out }; }
  const y1 = lineY(a.line), door = a.key ? lerp(JOIN_Y, PORT_Y, smooth(f, a.enter, a.write)) : JOIN_Y, u = smooth(f, a.write, a.land!), from = a.key ? PORT_Y : JOIN_Y;
  return { x: lerp(LANE, DISC_X, EASE.smooth(Math.max(0, (u - 0.7) / 0.3))), y: u > 0 ? lerp(from, y1, u) : door, s: 1 - 0.5 * EASE.smooth(Math.max(0, (u - 0.75) / 0.25)), o: 1 };
};
const Trip: React.FC<{ a: Attempt; sim: PaySim; f: number }> = ({ a, sim, f }) => {
  const reset = sim.resets.find((r) => r > a.at) ?? Infinity, fade = off(f, reset), b = fade > 0.01 ? ballAt(a, f) : null, out: React.ReactNode[] = [];
  if (fade <= 0.01) return null;
  if (a.key) {
    const idx = sim.keys.indexOf(a.key), from = a.waited ? a.waited.keyAt : a.at + 3, to = a.waited ? a.waited.keyAt + 24 : a.join, u = smooth(f, from, to), v = smooth(f, a.enter, a.write), gone = a.known ? off(f, a.write + 2, 10) : f < a.write ? 1 : 0;
    const jx = tagAtJoin(a.key), bob = b && f < a.enter ? b.y - JOIN_Y : 0;
    // the app's key is copied onto the request; at the service it lies down in the notebook, on its own line or on the one it matches
    if (f >= from && gone > 0.01) out.push(<KeyTag key="tag" name={a.key} idx={idx} x={v > 0 ? lerp(jx, tagInBook(a.key), v) : lerp(SLOT.cx, jx, u)} y={v > 0 ? lerp(JOIN_Y, bookY(a.row), v) : lerp(SLOT.tag, JOIN_Y + (u >= 1 ? bob : 0), u)} opacity={on(f, from, 2) * gone * fade} lit={0.6 + 0.4 * Math.sin(f / 6)} />);
  }
  if (b) out.push(<Ball key="ball" {...b} opacity={b.o * fade} f={f} />);
  if (a.reply !== 'none' && f >= a.back) {
    const lost = a.reply === 'lost', stop = a.end + (lost ? BREAK : 0), u = smooth(f, a.back, a.end), inn = on(f, a.back, 8);
    if (f < stop + 1) {
      const y0 = a.known ? bookY(a.row) : lineY(a.line), drift = lost ? -34 * ramp(f, a.end - 6, BREAK + 6, EASE.out) : 0, y1 = lost ? JOIN_Y + 14 : BUTTON.y;
      // from the notebook the saved answer first swings over to the lane; from the bank it goes straight up
      const e = u, x0 = RESULT_X + 80, x = a.known ? (1 - e) ** 3 * x0 + 3 * (1 - e) ** 2 * e * 830 + 3 * (1 - e) * e ** 2 * LANE + e ** 3 * LANE : LANE, y = a.known ? (1 - e) ** 3 * y0 + 3 * (1 - e) ** 2 * e * (JOIN_Y - 60) + 3 * (1 - e) * e ** 2 * (JOIN_Y + 60) + e ** 3 * y1 : lerp(y0, y1, e);
      out.push(<Answer key="answer" x={x} y={y + drift} opacity={inn * fade * (lost ? 1 : 1 - on(f, a.end - 4, 5))} s={lost ? 1 : 1 - 0.25 * on(f, a.end - 8, 8)} breaking={lost ? ramp(f, a.end, BREAK, EASE.linear) : 0} />);
    }
  }
  if (a.reply === 'lost') {
    const gaveUp = sim.phone.find((x) => x.is === 'timeout' && x.at >= a.end)?.at ?? a.end + 40, k = pop(f, a.end + 6, 14), o = k * off(f, gaveUp + 12, 10) * fade;
    if (o > 0.01) out.push(<g key="lost" opacity={Math.min(1, o)} transform={`translate(${LANE} ${JOIN_Y}) scale(${k.toFixed(3)})`}><circle r={34} fill={PAY.surface} stroke={PAY.wait} strokeWidth={6} /><path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke={PAY.wait} strokeWidth={8} fill="none" {...ROUND} /></g>);
  }
  return <g>{out}</g>;
};

// ── beside the phone: what the app holds ────────────────────────────────────────────────────────────────
const Slot: React.FC<{ p: PayRetryProps; sim: PaySim; f: number; calmAt: number }> = ({ p, sim, f, calmAt }) => {
  const first = sim.attempts[0], retry = sim.attempts[1], tries = eventOf(p, 'tries'), { cx } = SLOT;
  const pizza = Math.max(1 - ramp(f, first?.at ?? Infinity, 20, EASE.swift), ramp(f, calmAt + 6, 22, EASE.overshoot));
  // without a key, the app can only wait: its clock runs from the charge to the timeout
  const timeoutAt = p.events.find((e) => e.kind === 'timeout')?.at ?? Infinity, waits = first && !first.key && first.land !== null, from = waits ? first.at + 18 : 0;
  return (
    <g>
      <PizzaPie x={cx} y={SLOT.cy + 8 * Math.sin(f / 19)} r={168 * Math.max(0.01, pizza)} opacity={Math.min(1, pizza * 1.4)} turn={6 * Math.sin(f / 45)} steam={f} steamO={on(f, calmAt + 10, 16) * off(f, (eventOf(p, 'pill')?.at ?? Infinity) - 10, 10)} />
      {waits && <Timer x={cx} y={SLOT.cy} left={1 - ramp(f, from, timeoutAt - from, EASE.linear)} out={ramp(f, timeoutAt, 14, EASE.linear)} opacity={on(f, from, 14) * off(f, (retry?.at ?? Infinity) + 4, 16)} f={f} />}
      {sim.held.map((h) => {
        const o = on(f, h.at, 10) * off(f, Math.min(h.until, calmAt), 12); if (o <= 0.01) return null;
        const idx = sim.keys.indexOf(h.key), k = pop(f, h.at, 20), used = Math.max(0, ...sim.attempts.filter((a) => a.key === h.key).map((a) => bump(f, a.at - 12, 46))), nk = on(f, h.tagAt, 14), letters = Math.max(0, Math.min(h.key.length, Math.ceil((f - h.nameAt) * 0.9))), lk = h.label ? pop(f, h.labelAt, 14) : 0, y = 6 * Math.sin(f / 16);
        return (
          <g key={h.at} opacity={o}>
            <Key x={cx} y={SLOT.key + y} s={(0.5 + 0.5 * k) * (1.02 + 0.1 * used)} idx={idx} turn={-26 * (1 - k) + 3 * Math.sin(f / 23)} glow={0.75 + 0.25 * Math.sin(f / 11) + 0.5 * used} />
            {nk > 0.01 && <g opacity={nk}><path d={`M${cx} ${SLOT.key + y + 18} V${SLOT.tag - TAG.h / 2}`} stroke={PAY.keys[idx]} strokeWidth={4} strokeDasharray="1 9" {...ROUND} />
              <rect x={cx - 226} y={SLOT.tag - 37} width={452} height={74} rx={22} fill={mixHex(PAY.surface, PAY.keys[idx], 0.2)} stroke={PAY.keys[idx]} strokeWidth={4 + 2 * used} />{letters ? <T x={cx - monoWidth(h.key, 44) / 2} y={SLOT.tag} size={44} anchor="start" mono>{h.key.slice(0, letters)}</T> : <T x={cx} y={SLOT.tag} size={48} weight={800} fill={PAY.keys[idx]} opacity={0.65 + 0.35 * Math.sin(f / 6)}>#</T>}</g>}
            {lk > 0.01 && h.label!.map((t, i) => <T key={t} x={cx} y={SLOT.label + i * 60 + 16 * (1 - lk)} size={i ? 60 : 50} weight={800} fill={i ? PAY.ink : PAY.keys[idx]} opacity={Math.min(1, lk)}>{t}</T>)}
          </g>
        );
      })}
      {tries && Array.from({ length: tries.count }, (_, i) => {
        const a = sim.attempts.filter((x) => x.at >= tries.at)[i], k = pop(f, tries.at + i * 4, 14) * off(f, tries.until), lit = a ? on(f, a.at, 10) : 0, x = cx + (i - (tries.count - 1) / 2) * 104;
        return k <= 0.01 ? null : <g key={i} opacity={Math.min(1, k)} transform={`translate(${x} ${SLOT.label + 24}) scale(${(k * (1 + 0.14 * (a ? bump(f, a.at, 24) : 0))).toFixed(3)})`}><circle r={38} fill={mixHex(PAY.surface, PAY.phone, lit)} stroke={mixHex(PAY.ink3, '#ffffff', lit)} strokeWidth={5} /><T x={0} y={0} size={46} weight={800} fill={lit > 0.5 ? '#fff' : PAY.ink2}>{i + 1}</T></g>;
      })}
    </g>
  );
};

/** the word grows out of the key: every letter flies from the key to its place, first ones first */
const GrownWord: React.FC<{ text: string; at: number; until: number; f: number }> = ({ text, at, until, f }) => {
  if (f < at || f >= until) return null;
  const size = kineticSizes([{ text, at }], WORD_BOX)[0] * 0.98, total = interWidth(text, size, 700), y1 = (WORD_BOX.top + WORD_BOX.bottom) / 2, leave = ramp(f, until - 8, 8, EASE.swift);
  let x = WORD_BOX.cx - total / 2;
  return (
    <g opacity={1 - leave} transform={`translate(0 ${(-44 * leave).toFixed(1)})`}>
      <ellipse cx={WORD_BOX.cx} cy={y1} rx={520} ry={150} fill="url(#payKeyGlow0)" opacity={0.55 * on(f, at + 20, 20) * (0.85 + 0.15 * Math.sin(f / 10))} />
      {[...text].map((ch, i) => {
        const w = interWidth(ch, size, 700), cx = x + w / 2; x += w;
        const u = ramp(f, at + i * 1.6, 24, EASE.out), rise = Math.sin(Math.PI * u) * 40;
        return u <= 0 ? null : <text key={i} x={0} y={0} transform={`translate(${lerp(SLOT.cx, cx, u).toFixed(1)} ${(lerp(SLOT.key, y1, u) - rise).toFixed(1)}) scale(${lerp(0.15, 1, u).toFixed(3)})`} fontSize={size} fontWeight={800} fontFamily={FONT.sans} fill={mixHex(PAY.keys[0], PAY.ink, 0.55 * u)} textAnchor="middle" dominantBaseline="central" opacity={Math.min(1, u * 3)}>{ch}</text>;
      })}
    </g>
  );
};

const Picture: React.FC<{ p: PayRetryProps; sim: PaySim; f: number }> = ({ p, sim, f }) => {
  const cam = cameraAt(p.beats, p.take.total, f), what = eventOf(p, 'whatif'), word = eventOf(p, 'word'), rule = eventOf(p, 'rule'), pill = eventOf(p, 'pill'), calmAt = eventOf(p, 'calm')?.at ?? Infinity;
  const calm = ramp(f, calmAt, 24, EASE.out), wk = what ? on(f, what.at - 10, 10) * off(f, what.until - 2, 12) : 0, dim = rule ? on(f, rule.at - 6, 14) * off(f, rule.until - 4, 14) : 0;
  const held = heldAt(sim, f), ring = held?.label ? on(f, held.labelAt, 12) * (0.75 + 0.25 * Math.sin(f / 7)) : 0;
  const pk = pill ? ramp(f, pill.at, 16, EASE.overshoot) : 0, twice = linesAt(sim, f).some((x) => x.extra);
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <ShortsBackdrop f={f} cameraX={cam.x} cameraScale={cam.scale} gold={PAY.ok} colors={[PAY.service, PAY.phone]} />
      <svg width={TALL.w} height={TALL.h} style={{ position: 'absolute', inset: 0, filter: cam.blur > 0.2 ? `blur(${cam.blur.toFixed(1)}px)` : undefined }} data-twice={twice || undefined}>
        <PayDefs />
        {/* "What if…": a dashed frame round the whole picture, so nobody takes it for what really happened */}
        {wk > 0.01 && <rect x={46} y={WHATIF.y} width={988} height={1602 - WHATIF.y} rx={56} fill={alpha(PAY.keys[1], 0.035)} stroke={PAY.keys[1]} strokeWidth={5} strokeDasharray="3 24" strokeDashoffset={-f * 0.6} opacity={0.75 * wk} {...ROUND} />}
        <g opacity={1 - 0.88 * dim} transform={`translate(${(TALL.w / 2 + cam.x).toFixed(2)} 950) scale(${cam.scale.toFixed(4)}) translate(${-TALL.w / 2} -950)`}>
          <Lanes sim={sim} f={f} calm={calm} />
          <Phone sim={sim} f={f} ring={ring} calm={calm} />
          <Service sim={sim} f={f} calm={calm} />
          <Bank sim={sim} f={f} calm={calm} />
          <Slot p={p} sim={sim} f={f} calmAt={calmAt} />
          {sim.attempts.map((a) => <Trip key={a.at} a={a} sim={sim} f={f} />)}
        </g>
        {word && <GrownWord text={word.text} at={word.at} until={word.until} f={f} />}
        {what && wk > 0.01 && <g opacity={wk} transform={`translate(${TALL.w / 2} ${WHATIF.y})`}><rect x={-122} y={-WHATIF.half} width={244} height={2 * WHATIF.half} rx={WHATIF.half} fill={mixHex(PAY.surface, PAY.keys[1], 0.24)} stroke={PAY.keys[1]} strokeWidth={WHATIF.line} /><T x={0} y={0} size={48} weight={800}>{what.text}</T></g>}
        {/* the arrows between the lines of the rule */}
        {rule?.lines.slice(1).map((l, i) => { const k = on(f, l.at - 4, 12) * off(f, rule.until - 8, 8), y = (RULE_BOXES[i].bottom + RULE_BOXES[i + 1].top) / 2; return k <= 0.01 ? null : <path key={i} d={`M540 ${y - 30} v${54 * k} m-22 -22 l22 22 l22 -22`} stroke={PAY.ink2} strokeWidth={10} fill="none" opacity={k} {...ROUND} />; })}
      </svg>
      <KineticWords blocks={p.words.filter((b) => !inWhatIf(p, b))} f={f} box={WORD_BOX} tones={TONES} />
      <KineticWords blocks={p.words.filter((b) => inWhatIf(p, b))} f={f} box={WHATIF_BOX} tones={TONES} />
      {rule?.lines.map((l, i) => <KineticWords key={i} blocks={[{ lines: [l], until: rule.until }]} f={f} box={RULE_BOXES[i]} tones={TONES} />)}
      {pill && f >= pill.at && (
        <div style={{ position: 'absolute', left: 0, width: TALL.w, top: 140, height: 190, display: 'flex', justifyContent: 'center', alignItems: 'center', opacity: Math.min(1, pk), transform: `translateY(${(40 * (1 - pk)).toFixed(1)}px) scale(${(0.8 + 0.2 * pk).toFixed(3)})` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 26, padding: '16px 52px 16px 26px', borderRadius: 100, background: alpha(PAY.surface, 0.94), border: `4px solid ${alpha(PAY.ok, 0.8)}`, boxShadow: `0 0 ${(40 + 14 * Math.sin(f / 9)).toFixed(0)}px ${alpha(PAY.ok, 0.4)}` }}>
            <div style={{ position: 'relative', width: 118, height: 118 }}><BrandMark size={118} /></div>
            <div style={{ fontFamily: FONT.sans, color: PAY.ink, lineHeight: 1.1, whiteSpace: 'nowrap' }}><div style={{ fontSize: 50, fontWeight: 700 }}>{pill.lines[0]}</div><div style={{ fontSize: 74, fontWeight: 800 }}>{pill.lines[1]}</div></div>
          </div>
        </div>
      )}
    </div>
  );
};

export const PayRetry: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as PayRetryProps, f = p.take.start + useCurrentFrame(), sim = useMemo(() => simOf(p), [p]);
  return (
    <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${PAY.bg[0]} 0%, ${PAY.bg[1]} 52%, ${PAY.bg[2]} 100%)` }}>
      <LoopBlend f={f} total={p.take.total} render={(at) => <Picture p={p} sim={sim} f={at} />} />
    </div>
  );
};
