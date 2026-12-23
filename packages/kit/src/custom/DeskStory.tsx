// DeskStory: the context window as a desk seen from above. The model sits behind it and can use only what lies on it: pages, messages, tool results, and free space for its answer.
// Loose papers rain down and leave again, a hand picks a paper, several slips become one note. Orange only for the model and what it writes.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { wrapInter } from '../theme/textWidth';
import { mixHex } from './color';
import { Check, Cross, ROUND, bump, inOut, lerp } from './flowShared';
import {
  CLUTTER, DESK, GATHER_F, HELPER, LAND_F, LIFT, MOVE_F, OUTSIDE, OUT_F, PAPER, SHELF, SPACE, STEP, clutterAt, clutterOf, deskPt, deskWindows, papersOn, reachPt, titleLines,
  type DeskPaper, type DeskStoryProps,
} from './deskModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => deskWindows(props as unknown as DeskStoryProps);

const Swap: React.FC<{ x: number; y: number; size: number; a: string; b?: { name: string; at: number }; f: number; fill: string; fillB: string }> = ({ x, y, size, a, b, f, fill, fillB }) => {
  const k = b ? ramp(f, b.at, 20, EASE.smooth) : 0;
  return <>{k < 1 && <SvgText x={x} y={y - 14 * k} size={size} weight={700} fill={fill} opacity={1 - k} halo={false}>{a}</SvgText>}{b && k > 0.01 && <SvgText x={x} y={y + 14 * (1 - k)} size={size} weight={700} fill={fillB} opacity={k} halo={false}>{b.name}</SvgText>}</>;
};
/** the wall behind the desk: two shelves full of books, one board carries the name, the other the remark */
const Shelf: React.FC<{ s: NonNullable<DeskStoryProps['shelf']>; f: number }> = ({ s, f }) => {
  const c = usePalette(), hot = Math.max(0, ...s.pulses.map((a) => bump(f, a, 44)), s.then ? bump(f, s.then.at, 44) : 0), tones = [0.3, 0.52, 0.42, 0.62];
  return (
    <g>
      {SHELF.x.map((x0, si) => {
        let x = x0 + 12;
        const board = ramp(f, s.at + si * 6, 16, EASE.out);
        return (
          <g key={si} opacity={board}>
            {Array.from({ length: 17 }, (_, i) => {
              const n = (si * 5 + i * 7 + (i * i) % 4) % 9, w = 20 + (n % 4) * 5, h = 74 + (n % 5) * 9, k = ramp(f, s.at + 4 + si * 6 + i * 1.6, 14, EASE.out), bx = x;
              x += w + 4;
              return bx + w > x0 + SHELF.w - 8 ? null : <rect key={i} x={bx} y={SHELF.y - h - (1 - k) * 26} width={w} height={h} rx={3} fill={mixHex(mixHex(c.structure, c.surface, tones[n % 4]), c.active, 0.55 * hot)} opacity={k} />;
            })}
            <rect x={x0} y={SHELF.y} width={SHELF.w} height={SHELF.plank} rx={8} fill={c.soft} stroke={mixHex(c.structure, c.active, hot)} strokeWidth={4} />
            {si === 0 && <Swap x={x0 + SHELF.w / 2} y={SHELF.y + SHELF.plank / 2 + 1} size={SHELF.size} a={s.name} b={s.then} f={f} fill={c.ink} fillB={c.activeHi} />}
            {si === 1 && s.note && <SvgText x={x0 + SHELF.w / 2} y={SHELF.y + SHELF.plank / 2 + 1} size={SHELF.size} weight={700} fill={c.ink} opacity={ramp(f, s.note.at, 16, EASE.out)} halo={false}>{s.note.text}</SvgText>}
          </g>
        );
      })}
    </g>
  );
};
const Helper: React.FC<{ h: NonNullable<DeskStoryProps['helper']>; f: number }> = ({ h, f }) => {
  const c = usePalette(), k = ramp(f, h.at, 20, EASE.out), m = h.then ? ramp(f, h.then.at, 22, EASE.smooth) : 0, line = mixHex(c.ink, c.claude, m), fill = mixHex(c.soft, c.claudeSoft, m), r = HELPER.r, x = HELPER.x, y = HELPER.head;
  return k <= 0.01 ? null : ( // from above: shoulders behind the desk, then the head; on the word it becomes the model
    <g opacity={k} transform={`translate(0 ${(1 - k) * -30})`} stroke={line} strokeWidth={6} {...ROUND}>
      <rect x={x - 140} y={HELPER.body - 40} width={280} height={96} rx={lerp(48, 26, m)} fill={fill} />
      <rect x={x - r} y={y - r + 2} width={2 * r} height={2 * r - 10} rx={lerp(r, 22, m)} fill={fill} />
      <path d={`M ${x - 30} ${y - 20} Q ${x} ${y - 44} ${x + 30} ${y - 20}`} fill="none" strokeWidth={5} opacity={1 - m} />
      {m > 0.01 && <g opacity={m}><path d={`M ${x} ${y - r + 2} v -16`} /><circle cx={x} cy={y - r - 18} r={6} fill={line} stroke="none" /><circle cx={x - 19} cy={y - 4} r={7} fill={line} stroke="none" /><circle cx={x + 19} cy={y - 4} r={7} fill={line} stroke="none" /></g>}
      <g stroke="none"><Swap x={x} y={HELPER.body + 1} size={HELPER.size} a={h.name} b={h.then} f={f} fill={c.ink} fillB={c.claudeText} /></g>
    </g>
  );
};
/** ✓ or ✗ on a paper: on a dark disc, so it reads on the light sheet */
const Badge: React.FC<{ x: number; y: number; is: 'ok' | 'fail'; k: number }> = ({ x, y, is, k }) => {
  const c = usePalette();
  return k <= 0.01 ? null : <g opacity={Math.min(1, k)} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * k})`}><circle r={40} fill={c.bg[2]} stroke={is === 'ok' ? c.ok : c.fail} strokeWidth={5} />{is === 'ok' ? <Check x={0} y={2} s={1.15} w={9} /> : <Cross x={0} y={0} s={1.15} w={9} />}</g>;
};
const Paper: React.FC<{ p: DeskStoryProps; x: DeskPaper; i: number; f: number }> = ({ p, x, i, f }) => {
  const c = usePalette(), s = PAPER[x.kind], g = p.gathers.find((q) => q.papers.includes(x.id)), into = g && p.papers.find((q) => q.id === g.into);
  if (f < x.at) return null;
  const land = ramp(f, x.at, LAND_F, EASE.out), lift = x.liftAt !== undefined ? ramp(f, x.liftAt, 18, EASE.out) : 0, out = x.outAt !== undefined ? ramp(f, x.outAt, OUT_F, EASE.swift) : 0;
  const join = g ? ramp(f, g.at + g.papers.indexOf(x.id) * 2, GATHER_F - 6, EASE.smooth) : 0, q = deskPt(x.u, x.v), t = into ? deskPt(into.u, into.v) : q, hot = Math.max(0, ...x.pulses.map((a) => bump(f, a, 44)));
  const ok = x.okAt !== undefined ? ramp(f, x.okAt, 16, EASE.out) : 0, bad = x.failAt !== undefined ? ramp(f, x.failAt, 16, EASE.out) : 0, o = Math.min(1, land * 1.4) * (1 - out) * (1 - ramp(join, 0.75, 0.25, EASE.linear));
  if (o <= 0.01) return null;
  const cx = lerp(q.x, t.x, join) + out * (x.u < 0.5 ? -700 : 700), cy = lerp(q.y, t.y, join) - (1 - land) * 70, k = (1.18 - 0.18 * land) * lerp(1, LIFT, lift) * (1 + 0.04 * hot) * (1 - 0.4 * join), tilt = x.kind === 'page' && !x.liftAt ? (((i * 37) % 7) - 3) * 0.7 : 0;
  const slip = x.kind === 'message', app = slip && x.from === 'app', note = x.kind === 'note', tool = x.kind === 'tool', lines = titleLines(x);
  const paper = mixHex(c.ink, c.structure, 0.1), fill = app ? c.claudeSoft : slip ? c.user : note ? c.activeSoft : tool ? c.soft : paper, edge = app ? c.claude : slip || note ? c.active : tool ? c.structure : paper, dark = c.bg[2], w = s.w, h = s.h;
  return (
    <g opacity={o} transform={`translate(${cx.toFixed(2)} ${cy.toFixed(2)}) rotate(${tilt}) scale(${k.toFixed(4)})`}>
      {x.kind === 'page' && <rect x={-w / 2 + 7} y={-h / 2 + 9} width={w} height={h} rx={10} fill={c.bg[2]} opacity={0.5} />}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={slip ? 26 : 12} fill={fill} stroke={bad > 0.3 ? c.fail : mixHex(edge, c.active, Math.max(hot, ok))} strokeWidth={x.kind === 'page' ? 9 : 5} strokeDasharray={bad > 0.3 ? '18 12' : undefined} />
      {x.kind === 'page' && (
        <>
          {lines.map((l, j) => <SvgText key={j} x={0} y={-h / 2 + 44 + j * 44} size={s.size} weight={700} fill={dark} halo={false}>{l}</SvgText>)}
          {x.big && <SvgText x={0} y={34} size={72} weight={700} mono fill={dark} halo={false}>{x.big}</SvgText>}
          {(x.big ? [0.76, 0.88] : lines.length > 1 ? [0.44, 0.58, 0.72, 0.86] : [0.36, 0.52, 0.68, 0.84]).map((v, j) => <path key={v} d={`M ${-w / 2 + 28} ${-h / 2 + h * v + 14} h ${(w - 56) * [1, 0.86, 0.94, 0.6][j]}`} stroke={dark} strokeWidth={8} opacity={0.32} {...ROUND} />)}
        </>
      )}
      {slip && [0, 1].map((j) => <path key={j} d={`M ${-w / 2 + 34} ${-16 + j * 32} h ${(w - 68) * (j ? 0.45 + ((i * 3) % 4) * 0.1 : 0.96 - ((i * 5) % 3) * 0.08)}`} stroke={app ? c.claudeText : c.ink} strokeWidth={9} opacity={0.85} {...ROUND} />)}
      {tool && <><path d={`M ${-w / 2 + 34} -14 l 16 14 l -16 14 M ${-w / 2 + 58} 16 h 22`} fill="none" stroke={c.ink2} strokeWidth={6} {...ROUND} /><SvgText x={-w / 2 + 96} y={1} size={s.size} weight={600} anchor="start" fill={c.ink} halo={false}>{x.title}</SvgText></>}
      {note && <><SvgText x={0} y={-h / 2 + 48} size={s.size} weight={700} fill={c.activeHi} halo={false}>{x.title}</SvgText>{[0, 1, 2].map((j) => <path key={j} d={`M ${-w / 2 + 38} ${-4 + j * 34} h ${(w - 76) * [1, 0.88, 0.55][j] * ramp(f, x.at + 8 + j * 6, 16, EASE.out)}`} stroke={c.ink} strokeWidth={9} opacity={0.85} {...ROUND} />)}</>}
      <Badge x={w / 2 + 12} y={-h / 2 - 10} is={bad > 0 ? 'fail' : 'ok'} k={Math.max(ok, bad)} />
    </g>
  );
};
const Clutter: React.FC<{ q: NonNullable<DeskStoryProps['clutter']>; f: number; dim: number }> = ({ q, f, dim }) => {
  const c = usePalette(), twins = q.twinsAt !== undefined ? ramp(f, q.twinsAt, 16, EASE.out) * (1 - ramp(f, q.twinsAt + 80, 20, EASE.out)) : 0;
  const order = Array.from({ length: CLUTTER.drawn }, (_, i) => i).sort((a, b) => Number(CLUTTER.twins.includes(a as never)) - Number(CLUTTER.twins.includes(b as never)) || a - b); // the look-alikes lie on top
  return (
    <g opacity={1 - 0.72 * dim}>
      {order.map((i) => {
        const t = clutterAt(q, i), land = ramp(f, t.at, LAND_F, EASE.out), out = t.out < Infinity ? ramp(f, t.out, OUT_F, EASE.swift) : 0, o = Math.min(1, land * 1.5) * (1 - out), z = clutterOf(i), twin = CLUTTER.twins.includes(i as never);
        if (f < t.at || o <= 0.01) return null;
        const tone = mixHex(c.ink, c.surface, 0.34 + ((i * 7) % 5) * 0.07), w = CLUTTER.w, h = CLUTTER.h, k = twin ? twins : 0;
        return (
          <g key={i} opacity={o} transform={`translate(${(z.x + (z.x < 960 ? -1 : 1) * 900 * out).toFixed(1)} ${(z.y - (1 - land) * 260).toFixed(1)}) rotate(${(z.a * (1 + 0.6 * out)).toFixed(2)})`}>
            <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill={mixHex(tone, c.ink, 0.8 * k)} stroke={mixHex(c.bg[1], c.active, k)} strokeWidth={4 + 4 * k} />
            <path d={`M ${-w / 2 + 20} ${-h / 2 + 30} h ${twin ? 110 : 66 + ((i * 11) % 40)}`} stroke={c.bg[2]} strokeWidth={13} opacity={0.75} {...ROUND} />
            {[0, 1, 2, 3].map((j) => <path key={j} d={`M ${-w / 2 + 20} ${-h / 2 + 68 + j * 28} h ${110 * [1, 0.84, 0.95, 0.5][(j + (twin ? 0 : i)) % 4]}`} stroke={c.bg[2]} strokeWidth={6} opacity={0.4} {...ROUND} />)}
          </g>
        );
      })}
    </g>
  );
};
const Arm: React.FC<{ p: DeskStoryProps; f: number }> = ({ p, f }) => {
  const c = usePalette(), m = p.helper?.then ? ramp(f, p.helper.then.at, 22, EASE.smooth) : 0, line = mixHex(c.ink, c.claude, m), fill = mixHex(c.soft, c.claudeSoft, m);
  if (!p.helper || !p.reach.length) return null;
  let pt = reachPt(p, null);
  for (const r of p.reach) { if (f < r.at) break; const to = reachPt(p, r.to), k = ramp(f, r.at, MOVE_F, EASE.smooth); pt = { x: lerp(pt.x, to.x, k), y: lerp(pt.y, to.y, k) }; }
  const a = { x: HELPER.x + (pt.x < HELPER.x - 20 ? -104 : 104), y: DESK.y - 6 }, d = `M ${a.x} ${a.y} Q ${a.x} ${lerp(a.y, pt.y, 0.7)} ${pt.x} ${pt.y - 26}`;
  return (
    <g opacity={ramp(f, p.helper.at + 8, 14, EASE.out)} fill="none" {...ROUND}>
      <path d={d} stroke={line} strokeWidth={50} /><path d={d} stroke={fill} strokeWidth={38} />
      <g transform={`translate(${pt.x} ${pt.y})`} stroke={line} strokeWidth={6} fill={fill}><circle r={27} /><path d="M -13 9 v 14 M 0 12 v 16 M 13 9 v 14" strokeWidth={8} /></g>
    </g>
  );
};

export const DeskStory: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as DeskStoryProps, f = useCurrentFrame(), c = usePalette(), D = DESK, k = ramp(f, p.desk.at, 20, EASE.out);
  const shift = p.outside ? OUTSIDE.shift * ramp(f, p.outside.at - 8, 26, EASE.smooth) : 0, glow = Math.max(0, ...p.glow.map((a) => bump(f, a, 44)), p.desk.then ? bump(f, p.desk.then.at, 50) : 0), dim = Math.max(0, ...p.papers.map((x) => (x.liftAt !== undefined ? ramp(f, x.liftAt, 18, EASE.out) : 0)));
  const under = p.papers.filter((x) => x.liftAt === undefined || f < x.liftAt), over = p.papers.filter((x) => x.liftAt !== undefined && f >= x.liftAt), n = papersOn(p, f), sp = p.space ? ramp(f, p.space.at, 18, EASE.out) : 0, ink = p.space?.writeAt;
  const stepNow = p.steps.reduce((best, s, i) => (f >= s.at ? i : best), -1), one = (i: number) => <Paper key={p.papers[i].id} p={p} x={p.papers[i]} i={i} f={f} />;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g transform={`translate(${shift.toFixed(2)} 0)`}>
          {p.shelf && <Shelf s={p.shelf} f={f} />}
          {p.helper && <Helper h={p.helper} f={f} />}
          <g opacity={k} transform={`translate(0 ${(1 - k) * 40})`}>
            <path d={`M ${D.x + 10} ${D.y + D.h - 16} v ${D.lip + 4} a 14 14 0 0 0 14 14 h ${D.w - 48} a 14 14 0 0 0 14 -14 v ${-D.lip - 4}`} fill={c.soft} stroke={mixHex(c.structure, c.active, glow)} strokeWidth={6} />
            <rect x={D.x} y={D.y} width={D.w} height={D.h} rx={22} fill={c.surface} stroke={mixHex(c.structure, c.active, glow)} strokeWidth={7} />
            <path d={`M ${D.x + 40} ${D.y + 164} h 300 M ${D.x + 420} ${D.y + 164} h 960 M ${D.x + 40} ${D.y + 328} h 820 M ${D.x + 940} ${D.y + 328} h 440`} stroke={c.structure} strokeWidth={3} opacity={0.22} {...ROUND} />
            <Swap x={D.x + D.w / 2} y={D.y + D.h + D.lip / 2 + 4} size={D.name} a={p.desk.name} b={p.desk.then} f={f} fill={c.ink} fillB={c.activeHi} />
          </g>
          {p.space && sp > 0.01 && (
            <g opacity={sp}>
              <rect x={SPACE.x} y={SPACE.y} width={SPACE.w} height={SPACE.h} rx={18} fill={ink !== undefined ? mixHex(c.surface, c.claudeSoft, 0.7 * ramp(f, ink, 20, EASE.out)) : 'none'} stroke={ink !== undefined ? mixHex(c.ink2, c.claude, ramp(f, ink, 16, EASE.out)) : c.ink2} strokeWidth={5} strokeDasharray="20 15" />
              <SvgText x={SPACE.x + SPACE.w / 2} y={SPACE.y + 52} size={SPACE.size} weight={600} fill={ink !== undefined ? mixHex(c.ink, c.claudeText, ramp(f, ink, 16, EASE.out)) : c.ink} halo={false}>{p.space.text}</SvgText>
              {ink !== undefined && [0, 1, 2, 3, 4].map((j) => { const q = ramp(f, ink + 6 + j * 15, 18, EASE.smooth); return q <= 0.01 ? null : <path key={j} d={`M ${SPACE.x + 40} ${SPACE.y + 124 + j * 56} h ${(SPACE.w - 80) * [0.96, 0.88, 1, 0.82, 0.5][j] * q}`} stroke={c.claudeText} strokeWidth={11} opacity={0.9} {...ROUND} />; })}
            </g>
          )}
          {under.map((x) => one(p.papers.indexOf(x)))}
          {p.clutter && <Clutter q={p.clutter} f={f} dim={dim} />}
          {over.map((x) => one(p.papers.indexOf(x)))}
          <Arm p={p} f={f} />
          {p.labels.map((l, i) => { const q = deskPt(l.u, l.v), o = inOut(f, l.at, l.until); return f < l.at || o <= 0.01 ? null : <SvgText key={i} x={q.x} y={q.y} size={38} weight={600} fill={c.ink} opacity={o} halo={false}>{l.text}</SvgText>; })}
        </g>
        {p.outside && f >= p.outside.at && (() => { const q = ramp(f, p.outside.at, 22, EASE.out), O = OUTSIDE, x = O.x + (1 - q) * 160, y = DESK.y + DESK.h / 2 - 30, t = wrapInter(p.outside.title, O.size, O.w - 24, 700), th = p.outside.then, late = th ? ramp(f, th.at, 20, EASE.out) : 0, notes = [{ l: wrapInter(p.outside.note, O.size, 270, 700), o: 1 - Math.min(1, 2 * late) }, ...(th ? [{ l: wrapInter(th.note, O.size, 270, 700), o: Math.max(0, 2 * late - 1) }] : [])]; return ( // a paper that is not on the desk: grey, nothing has failed
          <g opacity={q}>
            <g transform={`rotate(5 ${x} ${y})`}><rect x={x - O.w / 2} y={y - O.h / 2} width={O.w} height={O.h} rx={12} fill={c.surface} stroke={c.ink2} strokeWidth={5} />{t.map((l, j) => <SvgText key={j} x={x} y={y - O.h / 2 + 42 + j * 42} size={O.size} weight={700} fill={c.ink2} halo={false}>{l}</SvgText>)}{[0, 1, 2].map((j) => <path key={j} d={`M ${x - 80} ${y + 14 + j * 36} h ${[160, 136, 90][j]}`} stroke={c.ink3} strokeWidth={8} {...ROUND} />)}</g>
            {notes.map((n, i) => (n.o <= 0.01 ? null : n.l.map((l, j) => <SvgText key={`${i}${j}`} x={x} y={y + O.h / 2 + 48 + j * 44} size={O.size} weight={700} fill={c.ink} opacity={n.o} halo={false}>{l}</SvgText>)))}
          </g>
        ); })()}
        {p.steps.map((s, i) => { const o = ramp(f, p.stepsAt + i * 5, 16, EASE.out), on = ramp(f, s.at, 16, EASE.out) * (i < stepNow ? 1 - ramp(f, p.steps[i + 1].at, 16, EASE.out) : 1), last = p.stepPulses[0], done = i < stepNow ? ramp(f, p.steps[i + 1].at, 14, EASE.out) : i === p.steps.length - 1 && last !== undefined ? ramp(f, last, 14, EASE.out) : 0, hot = Math.max(on, ...p.stepPulses.map((a) => bump(f, a + i * 9, 40))), x = STEP.x + i * (STEP.w + STEP.gap); return (
          <g key={i} opacity={o}>
            <rect x={x} y={STEP.y} width={STEP.w} height={STEP.h} rx={20} fill={mixHex(c.surface, c.activeSoft, hot)} stroke={mixHex(c.structure, c.active, hot)} strokeWidth={6} />
            <SvgText x={x + 46} y={STEP.y + STEP.h / 2 + 1} size={STEP.size} weight={700} mono fill={hot > 0.5 ? c.activeHi : c.ink2} opacity={1 - done} halo={false}>{String(i + 1)}</SvgText>{done > 0.01 && <g opacity={done}><Check x={x + 46} y={STEP.y + STEP.h / 2} s={1.05} w={8} /></g>}
            <SvgText x={x + 88} y={STEP.y + STEP.h / 2 + 1} size={STEP.size} weight={700} anchor="start" fill={hot > 0.3 || done > 0.3 ? c.ink : c.ink2} halo={false}>{s.text}</SvgText>
          </g>
        ); })}
        {p.counter && f >= p.counter.at && (() => { const right = p.steps.length > 0, o = inOut(f, p.counter.at, p.counter.until); return <SvgText x={right ? DESK.x + DESK.w : DESK.x} y={218} size={right ? 54 : 68} weight={700} anchor={right ? 'end' : 'start'} fill={c.ink} opacity={o} halo={false}>{`${n} ${n === 1 ? 'paper' : 'papers'}`}</SvgText>; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
