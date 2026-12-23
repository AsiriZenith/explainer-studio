// TelegraphOffice: the everyday picture of "you pay for every word". Three looks of one place, all in flat lines:
//   a form with words that are paid one by one (and struck out again), a wire on which the telegram leaves;
//   two meters and their prices; two piles of paper (one sheet = `sheet` tokens) with their cents, and what a cut saves in a day.
// The office never moves, so a later scene is always the same picture with the real names. Orange only when the office is Claude.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { mixHex } from './color';
import { Check, ROUND, bump, inOut, lerp } from './flowShared';
import {
  CUT_F, COUNT_F, FEED_F, FORM, LANE, METER, OFFICE, PILE, SEND_F, SHOW, SUM_Y, centsAt, centsOf, cutK, dollarsPerDay, fmtCents, fmtInt, formCents, labelYs, laneTokens, officeWindows, pileOf, savedCents, wholeCents,
  type Lane, type TelegraphOfficeProps,
} from './officeModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => officeWindows(props as unknown as TelegraphOfficeProps);
const MID = OFFICE.x + OFFICE.w / 2, G = OFFICE.ground;

/** text that changes into another text on a word */
const Swap: React.FC<{ x: number; y: number; size: number; a: string; b?: { name: string; at: number }; f: number; fill: string; fillB?: string; weight?: number }> = ({ x, y, size, a, b, f, fill, fillB, weight = 700 }) => {
  const k = b ? ramp(f, b.at, 20, EASE.smooth) : 0;
  return <>{k < 1 && <SvgText x={x} y={y - 16 * k} size={size} weight={weight} fill={fill} opacity={1 - k} halo={false}>{a}</SvgText>}{b && k > 0.01 && <SvgText x={x} y={y + 16 * (1 - k)} size={size} weight={weight} fill={fillB ?? fill} opacity={k} halo={false}>{b.name}</SvgText>}</>;
};
const Coin: React.FC<{ x: number; y: number; r: number; k?: number; part?: number }> = ({ x, y, r, k = 1, part = 1 }) => {
  const c = usePalette(), id = `coin${Math.round(x)}_${Math.round(y)}`;
  return k <= 0.01 ? null : (
    <g opacity={Math.min(1, k * 1.5)} transform={`translate(${x} ${y - (1 - k) * 26})`}>
      {part < 1 && <><clipPath id={id}><rect x={-r - 4} y={-r - 4} width={(2 * r + 8) * part} height={2 * r + 8} /></clipPath><circle r={r - 2} fill="none" stroke={c.ink3} strokeWidth={3} strokeDasharray="6 7" /></>}
      <g clipPath={part < 1 ? `url(#${id})` : undefined}><circle r={r} fill={c.ink} /><circle r={r - 6} fill="none" stroke={c.bg[1]} strokeWidth={3} /><SvgText x={0} y={1} size={r * 1.15} weight={700} fill={c.bg[2]} halo={false}>¢</SvgText></g>
    </g>
  );
};
/** a small sheet with lines, on its way */
const Doc: React.FC<{ x: number; y: number; color: string; fill: string; o: number }> = ({ x, y, color, fill, o }) => o <= 0.01 ? null : (
  <g opacity={o} transform={`translate(${x} ${y})`} stroke={color} strokeWidth={4} {...ROUND}><rect x={-26} y={-33} width={52} height={66} rx={7} fill={fill} /><path d="M -13 -15 h 26 M -13 0 h 26 M -13 15 h 15" fill="none" /></g>
);
const Office: React.FC<{ p: TelegraphOfficeProps; f: number; busy: number }> = ({ p, f, busy }) => {
  const run = [...p.feeds.map((q) => q.at), ...p.sends].reduce((s, a) => s + Math.max(0, Math.min(FEED_F + 40, f - a - 10)), 0) * 2.4; // the paper tape moves only while the key taps
  const c = usePalette(), cl = p.office.claude, model = p.office.then ? ramp(f, p.office.then.at, 20, EASE.smooth) : 0, edge = cl ? c.claude : mixHex(c.structure, c.active, model), st = { stroke: edge, strokeWidth: 6, ...ROUND };
  const tap = busy * 9 * Math.abs(Math.sin(f * 0.55)), x = OFFICE.x, y = OFFICE.top;
  return (
    <g>
      <rect x={x} y={y} width={OFFICE.w} height={G - y} rx={10} fill={cl ? c.claudeSoft : c.surface} {...st} />
      <path d={`M ${x - 24} ${y} L ${x + 14} ${y - 50} H ${x + OFFICE.w - 14} L ${x + OFFICE.w + 24} ${y} Z`} fill={cl ? c.claudeSoft : c.soft} {...st} />
      {[0.2, 0.4, 0.6, 0.8].map((q) => <path key={q} d={`M ${x + 14 + (OFFICE.w - 28) * q} ${y - 50} L ${x - 24 + (OFFICE.w + 48) * q} ${y}`} {...st} strokeWidth={4} opacity={0.7} />)}
      <Swap x={MID} y={y + 46} size={cl ? OFFICE.signBig : OFFICE.sign} a={p.office.sign} b={p.office.then} f={f} fill={cl ? c.claudeText : c.ink} fillB={c.activeHi} />
      <rect x={x + 36} y={y + 92} width={OFFICE.w - 72} height={188} rx={8} fill={c.bg[2]} {...st} strokeWidth={5} />
      {!cl && model < 1 && ( // the clerk, with a cap
        <g opacity={1 - model} fill={c.surface} stroke={c.ink} strokeWidth={5} {...ROUND}>
          <path d={`M ${MID - 118} ${y + 277} Q ${MID - 114} ${y + 214} ${MID - 60} ${y + 208} Q ${MID - 6} ${y + 214} ${MID - 2} ${y + 277}`} /><circle cx={MID - 60} cy={y + 166} r={33} /><path d={`M ${MID - 97} ${y + 152} Q ${MID - 92} ${y + 118} ${MID - 60} ${y + 118} Q ${MID - 28} ${y + 118} ${MID - 23} ${y + 152} Z`} fill={c.soft} />
        </g>
      )}
      {(cl || model > 0.01) && ( // the paper tape with its dots and dashes
        <g opacity={cl ? 1 : model}>
          <rect x={x + 39} y={y + 118} width={OFFICE.w - 78} height={44} fill={c.ink} opacity={0.92} />
          <path d={`M ${x + 48} ${y + 140} H ${x + OFFICE.w - 48}`} stroke={c.bg[2]} strokeWidth={8} strokeDasharray="8 14 30 14 8 14 8 14 30 22" strokeDashoffset={-run} />
        </g>
      )}
      {/* the telegraph key: it taps while something is counted */}
      <g transform={`translate(${lerp(MID + 66, MID, cl ? 1 : model)} ${y + 262})`} stroke={cl ? c.claude : mixHex(c.ink, c.activeHi, model)} strokeWidth={6} fill="none" {...ROUND}>
        <path d="M -58 10 H 58" strokeWidth={9} /><path d="M 8 8 V -26" />
        <g transform={`rotate(${(-6 + tap * 0.7).toFixed(2)} 8 -26)`}><path d="M -52 -26 H 44" /><circle cx={-50} cy={-40} r={13} fill={cl ? c.claudeSoft : c.surface} /></g>
        {busy > 0.02 && [0, 1].map((i) => <path key={i} d={`M ${-30 + i * 60} ${-78 - i * 2} v ${-14}`} opacity={busy * 0.8} strokeWidth={5} />)}
      </g>
      <rect x={x - 14} y={y + 280} width={OFFICE.w + 28} height={26} rx={8} fill={cl ? c.claudeSoft : c.soft} {...st} />
      <path d={`M ${x + 36} ${y + 330} h 110 v 48 h -110 Z M ${x + OFFICE.w - 146} ${y + 330} h 110 v 48 h -110 Z`} fill="none" {...st} strokeWidth={4} opacity={0.7} />
    </g>
  );
};
/** the display on the roof: what it costs right now */
const Display: React.FC<{ p: TelegraphOfficeProps; f: number }> = ({ p, f }) => {
  const c = usePalette(), at = p.display?.at ?? p.total?.at, x = SHOW.x + SHOW.w / 2;
  if (at === undefined) return null;
  const k = ramp(f, at, 16, EASE.out), day = p.day ? ramp(f, p.day.at, 18, EASE.smooth) : 0, big = p.day ? ramp(f, p.day.totalAt, COUNT_F, EASE.out) : 0;
  const value = p.form && p.display?.then && f >= p.display.then.at ? '?' : p.form ? fmtCents(formCents(p, f)) : big > 0 ? `$${fmtInt(lerp(0, dollarsPerDay(p, centsAt(p, f)), big))}` : fmtCents(centsAt(p, f));
  const cutting = Math.max(0, ...p.cuts.map((q) => Math.max(bump(f, q.at, CUT_F + 16))));
  return k <= 0.01 ? null : (
    <g opacity={k}>
      <path d={`M ${x} ${SHOW.y + SHOW.h} V ${OFFICE.top - 52}`} stroke={c.structure} strokeWidth={8} />
      <rect x={SHOW.x} y={SHOW.y} width={SHOW.w} height={SHOW.h} rx={22} fill={c.bg[2]} stroke={mixHex(c.structure, c.active, Math.max(cutting, bump(f, at, 30)))} strokeWidth={6} />
      {p.total ? <><SvgText x={x} y={SHOW.y + 36} size={SHOW.label} weight={600} fill={c.ink2} opacity={1 - day} halo={false}>{p.total.label}</SvgText>{p.day && day > 0.01 && <SvgText x={x} y={SHOW.y + 36} size={SHOW.label} weight={600} fill={c.ink2} opacity={day} halo={false}>{big > 0 ? 'bill for one day' : `× ${fmtInt(p.day.requests)} a day`}</SvgText>}</>
        : p.display && <Swap x={x} y={SHOW.y + 36} size={SHOW.label} weight={600} a={p.display.label} b={p.display.then} f={f} fill={c.ink2} fillB={c.activeHi} />}
      <SvgText x={x} y={SHOW.y + 98} size={SHOW.value} weight={700} mono fill={c.ink} halo={false}>{value}</SvgText>
    </g>
  );
};
const Form: React.FC<{ p: TelegraphOfficeProps; f: number }> = ({ p, f }) => {
  const c = usePalette(), m = p.form;
  if (!m) return null;
  const k = ramp(f, m.at, 18, EASE.out);
  return (
    <g opacity={k} transform={`translate(${((1 - k) * -40).toFixed(2)} 0)`}>
      <rect x={FORM.x} y={FORM.y} width={FORM.w} height={FORM.h} rx={16} fill={c.surface} stroke={c.structure} strokeWidth={6} />
      <path d={`M ${FORM.x + FORM.padX} ${FORM.y + 100} H ${FORM.x + FORM.w - FORM.padX}`} stroke={c.structure} strokeWidth={5} {...ROUND} />
      <SvgText x={FORM.x + FORM.w / 2} y={FORM.y + 56} size={FORM.title} weight={700} fill={c.ink2} halo={false}>{m.title}</SvgText>
      {m.words.map((w, i) => {
        const x = FORM.x + FORM.padX + (i % 2 ? (m.words[i - 1].length + 1) * FORM.size * 0.6 : 0), y = FORM.y + FORM.top + Math.floor(i / 2) * FORM.row, at = m.payAt + i * m.payEvery, paid = ramp(f, at, 8, EASE.out), hot = paid * (1 - ramp(f, at + m.payEvery, 14, EASE.out));
        const si = m.strike?.words.indexOf(i + 1) ?? -1, gone = si >= 0 ? ramp(f, m.strike!.at + si * 16, 12, EASE.out) : 0, W = w.length * FORM.size * 0.6;
        return (
          <g key={i}>
            <rect x={x - 8} y={y - 42} width={W + 16} height={84} rx={12} fill={c.activeSoft} opacity={hot} />
            <SvgText x={x} y={y} size={FORM.size} weight={700} mono anchor="start" fill={mixHex(c.ink, c.ink3, gone)} halo={false}>{w}</SvgText>
            {gone > 0.01 && <path d={`M ${x - 4} ${y} h ${(W + 8) * gone}`} stroke={c.ink2} strokeWidth={7} {...ROUND} />}
          </g>
        );
      })}
      <SvgText x={FORM.x + FORM.w / 2} y={FORM.y + FORM.h - 56} size={42} weight={600} fill={c.ink2} opacity={p.display?.then ? 1 - ramp(f, p.display.then.at, 14, EASE.out) : 1} halo={false}>{`${m.each}¢ for every word`}</SvgText>
    </g>
  );
};
const POLES = [1330, 1660], WIRE = [[1106, 372], [1330, 352], [1660, 352], [1960, 340]];
const onWire = (t: number) => { const s = Math.min(2.999, Math.max(0, t) * 3), i = Math.floor(s), q = s - i, [a, b] = [WIRE[i], WIRE[i + 1]]; return { x: lerp(a[0], b[0], q), y: lerp(a[1], b[1], q) + 4 * 44 * q * (1 - q) }; };
const Wire: React.FC<{ p: TelegraphOfficeProps; f: number }> = ({ p, f }) => {
  const c = usePalette(), st = { stroke: c.structure, fill: 'none', ...ROUND };
  return (
    <g>
      {POLES.map((x) => <path key={x} d={`M ${x} 330 V ${G} M ${x - 52} 356 h 104 M ${x - 36} 392 h 72`} {...st} strokeWidth={9} />)}
      <path d={WIRE.slice(1).reduce((d, [x, y], i) => `${d} Q ${(WIRE[i][0] + x) / 2} ${(WIRE[i][1] + y) / 2 + 88} ${x} ${y}`, `M ${WIRE[0][0]} ${WIRE[0][1]}`)} {...st} strokeWidth={4} />
      {p.sends.map((a, i) => { const t = (f - a - (p.form ? FEED_F - 12 : 0)) / SEND_F, q = onWire(EASE.smooth(Math.max(0, Math.min(1, t)))); return t <= 0 || t >= 1 ? null : (
        <g key={i} transform={`translate(${q.x} ${q.y})`}><path d="M 0 0 v 16" stroke={c.active} strokeWidth={4} /><rect x={-40} y={14} width={80} height={52} rx={7} fill={c.activeSoft} stroke={c.active} strokeWidth={5} /><path d="M -36 20 L 0 44 L 36 20" fill="none" stroke={c.active} strokeWidth={5} {...ROUND} /></g>
      ); })}
    </g>
  );
};
const Meter: React.FC<{ p: TelegraphOfficeProps; lane: Lane; f: number }> = ({ p, lane, f }) => {
  const c = usePalette(), m = p.meters[lane], x = LANE[lane].x, y = METER.y, cut = p.cuts.find((q) => q.label && p.parts.find((z) => z.id === q.part)?.lane === lane);
  if (!m) return null;
  const k = ramp(f, m.at, 18, EASE.out), over = cut ? ramp(f, cut.at, 16, EASE.out) : 0, feed = Math.max(0, ...p.feeds.filter((q) => q.lane === lane).map((q) => bump(f, q.at, FEED_F + 30)));
  // the needle shows the tokens in this lane, the same scale on both meters; while sheets pass it swings
  const t = Math.min(1, laneTokens(p, lane, f) / 3400), a = -72 + 144 * Math.max(t * ramp(f, m.at, 30, EASE.out), feed * 0.55), hot = bump(f, m.at, 44);
  const past = cut?.until !== undefined ? ramp(f, cut.until, 20, EASE.out) : 0, day = cut?.dayAt !== undefined ? ramp(f, cut.dayAt, 16, EASE.out) : 0, cents = cut?.centsAt !== undefined ? ramp(f, cut.centsAt, 14, EASE.out) : 0;
  return k <= 0.01 ? null : (
    <g opacity={k}>
      <rect x={x} y={y} width={METER.w} height={METER.h} rx={22} fill={c.surface} stroke={mixHex(lane === 'out' && p.office.claude ? c.claude : c.structure, c.active, Math.max(hot, day * (1 - past)))} strokeWidth={6} />
      <g opacity={1 - over}>
        <g transform={`translate(${x + 92} ${y + 104})`} fill="none" stroke={c.ink} {...ROUND}><path d="M -60 0 A 60 60 0 0 1 60 0" strokeWidth={8} /><path d="M -46 -2 h 8 M 0 -46 v 8 M 46 -2 h -8" strokeWidth={5} /><path d="M 0 0 V -40" stroke={c.active} strokeWidth={8} transform={`rotate(${a.toFixed(2)})`} /><circle r={7} fill={c.active} stroke="none" /></g>
        <SvgText x={x + METER.textX} y={y + 50} size={METER.name} weight={700} anchor="start" fill={lane === 'out' && p.office.claude ? c.claudeText : c.ink} halo={false}>{m.name}</SvgText>
        <SvgText x={x + METER.textX} y={y + 104} size={METER.sub} weight={500} anchor="start" fill={c.ink2} halo={false}>{m.sub}</SvgText>
      </g>
      {cut && over > 0.01 && ( // the meter becomes the result of the cut
        <g opacity={over * (1 - 0.35 * past)}>
          <SvgText x={x + METER.w / 2} y={y + 44} size={42} weight={600} fill={c.ink} halo={false}>{cut.label}</SvgText>
          <SvgText x={x + METER.w / 2} y={y + 106} size={METER.saved} weight={700} fill={c.activeHi} opacity={cents * (1 - day)} halo={false}>{`−${fmtCents(savedCents(p, cut))} per request`}</SvgText>
          <SvgText x={x + METER.w / 2} y={y + 106} size={METER.saved} weight={700} fill={mixHex(c.activeHi, c.ink, past)} opacity={day} halo={false}>{`−$${fmtInt(dollarsPerDay(p, savedCents(p, cut)))} a day`}</SvgText>
        </g>
      )}
      {m.coins && Array.from({ length: m.coins.count }, (_, i) => <Coin key={i} x={LANE[lane].label + 44 + (i % 3) * 84} y={400 + Math.floor(i / 3) * 88} r={36} k={ramp(f, m.coins!.at + i * 6, 14, EASE.out)} />)}
      {m.coins && <SvgText x={LANE[lane].label + 8} y={400 + Math.floor((m.coins.count - 1) / 3) * 88 + 76} size={42} weight={600} anchor="start" fill={c.ink} opacity={ramp(f, m.coins.at + m.coins.count * 6, 14, EASE.out)} halo={false}>{`${m.coins.count}× price`}</SvgText>}
    </g>
  );
};
const Pile: React.FC<{ p: TelegraphOfficeProps; lane: Lane; f: number }> = ({ p, lane, f }) => {
  const c = usePalette(), rows = pileOf(p, lane), ys = labelYs(p, lane), x = LANE[lane].x, mine = lane === 'out' && p.office.claude, side = lane === 'in' ? -1 : 1;
  const base = mine ? c.claude : c.structure, anyFocus = p.focus.filter((q) => rows.some((r) => r.part.id === q.part)), sumAt = p.sums[lane], tokens = laneTokens(p, lane, f), cents = centsOf(p, lane, tokens), sum = sumAt !== undefined ? ramp(f, sumAt, 16, EASE.out) : 0;
  const cutting = p.cuts.some((q) => rows.some((r) => r.part.id === q.part) && cutK(q, f) > 0.02), whole = rows.reduce((s, r) => s + r.part.tokens, 0), shown = cutting ? Math.round(tokens / 50) * 50 : tokens;
  const text = `${fmtInt(sum > 0 ? shown : whole)} tokens = ${fmtCents(cutting && Math.abs(tokens - shown) > 1 ? centsOf(p, lane, shown) : cents)}`;
  return (
    <g>
      {rows.map((r) => {
        const focus = Math.max(0, ...anyFocus.filter((q) => q.part === r.part.id).map((q) => inOut(f, q.at, q.until))), other = Math.max(0, ...anyFocus.filter((q) => q.part !== r.part.id).map((q) => inOut(f, q.at, q.until)));
        const cut = p.cuts.find((q) => q.part === r.part.id), next = rows[rows.indexOf(r) + 1], fresh = r.part.label ? ramp(f, r.part.at, 8, EASE.out) * (1 - (next ? ramp(f, next.part.at, 16, EASE.out) : sumAt !== undefined ? ramp(f, sumAt, 20, EASE.out) : 0)) : 0, hot = Math.max(focus, fresh);
        const n = Math.ceil(r.n), ly0 = ys.find((q) => q.id === r.part.id), drop = cut && ly0?.tall ? ((r.n * (1 - cut.keep)) / 2) * PILE.pitch * cutK(cut, f) : 0, ly = ly0 && { ...ly0, y: ly0.y + drop }, lk = ramp(f, r.part.at + 4, 14, EASE.out) * (1 - 0.45 * other);
        const stay = cut ? r.n * cut.keep : r.n;
        return (
          <g key={r.part.id}>
            {Array.from({ length: n }, (_, i) => {
              const k = ramp(f, r.part.at + i * Math.min(1.2, 30 / n), PILE.landF, EASE.out), y = G - 6 - (r.from + i) * PILE.pitch - PILE.h;
              // cut: the sheets above `stay` leave to the side, the top one first
              const off = cut && i + 1 > stay ? Math.max(0, Math.min(1, cutK(cut, f) * 1.6 - 0.6 * ((n - 1 - i) / Math.max(1, n - stay)))) : 0, half = cut && i < stay && i + 1 > stay ? 1 - (1 - (stay - i)) * off : 1, away = half < 1 ? 0 : off;
              return k <= 0.01 || away >= 0.99 ? null : <rect key={i} x={x + (i % 3) * 3 + side * 190 * away} y={y - (1 - k) * 70 - 46 * away} width={(PILE.w - 6) * half} height={PILE.h} rx={3} fill={mixHex(mixHex(base, c.surface, i % 2 ? 0.42 : 0.28), c.active, mine ? 0 : hot)} opacity={k * (1 - away) * (1 - 0.45 * other)} />;
            })}
            {ly && lk > 0.01 && (
              <g opacity={lk}>
                <path d={`M ${x + PILE.w + 6} ${G - 6 - (r.from + r.n / 2) * PILE.pitch + drop} L ${LANE[lane].label - 8} ${ly.y}`} stroke={mixHex(base, c.active, mine ? 0 : hot)} strokeWidth={4} {...ROUND} opacity={0.9} />
                <SvgText x={LANE[lane].label} y={ly.tall ? ly.y - 24 : ly.y} size={PILE.size} weight={600} anchor="start" fill={mine ? c.claudeText : c.ink} halo={false}>{r.part.name}</SvgText>
                <SvgText x={LANE[lane].label + (ly.tall ? 0 : interWidth(r.part.name, PILE.size, 600) + 14)} y={ly.tall ? ly.y + 24 : ly.y} size={PILE.size} weight={700} mono anchor="start" fill={hot > 0.5 && !mine ? c.activeHi : c.ink} halo={false}>{fmtInt(cut && cutK(cut, f) > 0.5 ? r.part.tokens * cut.keep : r.part.tokens)}</SvgText>
              </g>
            )}
            {p.good?.part === r.part.id && f >= p.good.at && <g opacity={ramp(f, p.good.at, 14, EASE.out)}><Check x={LANE[lane].label + 40} y={(ly?.y ?? G - 40) - 74} s={1.5} w={10} /></g>}
          </g>
        );
      })}
      {sum > 0.01 && <SvgText x={x + METER.w / 2 - 20} y={SUM_Y} size={44} weight={700} fill={c.ink} opacity={sum} halo={false}>{text}</SvgText>}
    </g>
  );
};

export const TelegraphOffice: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as TelegraphOfficeProps, f = useCurrentFrame(), c = usePalette(), enter = ramp(f, 0, 18, EASE.out);
  const busy = Math.max(0, ...p.feeds.map((q) => bump(f, q.at + 14, FEED_F + 40)), ...p.sends.map((a) => bump(f, a + 20, 70)), p.form ? Math.min(1, bump(f, p.form.payAt - 6, p.form.words.length * p.form.payEvery + 24) * 2) : 0);
  const docs = [...p.feeds.map((q) => ({ ...q, n: 4 })), ...(p.form ? p.sends.map((at) => ({ lane: 'in' as Lane, at, n: 1 })) : [])];
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: enter }}>
        <path d={`M 60 ${G} H 1860`} stroke={c.ink3} strokeWidth={5} {...ROUND} />
        {p.wire && <Wire p={p} f={f} />}
        <Form p={p} f={f} />
        <Pile p={p} lane="in" f={f} /><Pile p={p} lane="out" f={f} />
        {docs.flatMap((q, i) => Array.from({ length: q.n }, (_, j) => {
          const t = ramp(f, q.at + j * 8, FEED_F - 10, EASE.smooth), from = q.lane === 'in' ? (p.form ? 640 : 400) : MID, to = q.lane === 'in' ? MID : 1400, o = t <= 0 || t >= 1 ? 0 : Math.min(1, 6 * t, 6 * (1 - t));
          const mine = q.lane === 'out' && p.office.claude;
          return <Doc key={`${i}${j}`} x={lerp(from, to, t)} y={644 - 26 * Math.sin(Math.PI * t)} color={mine ? c.claude : c.active} fill={mine ? c.claudeSoft : c.activeSoft} o={o} />;
        }))}
        <Office p={p} f={f} busy={busy} />
        <Meter p={p} lane="in" f={f} /><Meter p={p} lane="out" f={f} />
        <Display p={p} f={f} />
        {p.label && <SvgText x={1824} y={92} size={OFFICE.label} weight={600} anchor="end" fill={c.ink2} halo={false}>{p.label}</SvgText>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
