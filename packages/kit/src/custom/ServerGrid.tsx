// ServerGrid (TASK-039, EP06 S13): many small machines. One change lands on all of them in one wave and every processor jumps to the top; then the better way: one machine, a few, all, with a check in between.
// How far the change has come at each frame is computed (gridReach), never drawn by hand.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { CornerPills, type CornerPill } from '../pills/CornerPills';
import { interWidth } from '../theme/textWidth';
import { mixHex } from './color';
import { MemoryTags, NameChips, bandProblems, type MemoryTag, type NameChip } from './flowShared';
import { beatWindows } from './pizzaModel';
import { Icon, Label, N, Panel, T, bump, lerp, on, pop, sm, win, type Rect } from './serviceShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export type ServerGridProps = {
  pills: CornerPill[]; tags: MemoryTag[]; chips: NameChip[];
  at: number; cols: number; rows: number; name: string; nameAt: number;
  rule: { at: number; text: string; hiddenAt: number; hidden: string };
  /** short notes under the rule, one at a time */
  notes: Array<{ at: number; until: number; text: string; tone: 'ok' | 'idle' }>;
  /** one line under the name */
  about?: { at: number; text: string };
  wave: { at: number; frames: number };
  busy: { at: number; label: string }; errorsAt: number;
  facts: Array<{ at: number; text: string }>;
  network?: { at: number; until: number; text: string };
  /** the better way: how many machines have the change after each step */
  steps?: { at: number; items: Array<{ at: number; count: number; text: string }>; checksAt: number[] };
};
/** order in which the wave reaches the machines: by distance from the middle, ties by index */
export const waveOrder = (cols: number, rows: number): number[] => Array.from({ length: cols * rows }, (_, i) => i).sort((a, b) => { const d = (i: number) => ((i % cols) - (cols - 1) / 2) ** 2 + 2.2 * (Math.floor(i / cols) - (rows - 1) / 2) ** 2; return d(a) - d(b) || a - b; });
/** how many machines have the change at frame f */
export const gridReach = (p: Pick<ServerGridProps, 'cols' | 'rows' | 'wave' | 'steps'>, f: number): number => {
  const n = p.cols * p.rows;
  if (p.steps && f >= p.steps.at) return p.steps.items.reduce((a, s) => (f >= s.at ? s.count : a), 0);
  return f < p.wave.at ? 0 : Math.min(n, Math.ceil(((f - p.wave.at) / p.wave.frames) * n));
};
export const gridProblems = (p: ServerGridProps): string[] => {
  const n = p.cols * p.rows, s = p.steps?.items ?? [];
  return [
    ...bandProblems('ServerGrid', p.tags, p.chips), ...(n > 60 ? [`${n} machines are too many to see one`] : []),
    ...(s.length && (s.length !== 3 || s[0].count !== 1 || s.at(-1)!.count !== n || s.some((x, i) => i > 0 && x.count <= s[i - 1].count)) ? [`the better way goes 1 → a few → all ${n}`] : []),
    ...(p.steps && p.steps.checksAt.length !== s.length - 1 ? ['one check between two steps'] : []), ...(p.busy.at < p.wave.at ? ['the processors are busy before the change arrives'] : []),
    ...(interWidth(p.rule.text, 38, 700) > 360 ? [`rule "${p.rule.text}" is too long`] : []), ...(interWidth(p.rule.hidden, 31, 700) > 350 ? [`"${p.rule.hidden}" is too long`] : []), ...p.facts.flatMap((q) => (interWidth(q.text, 40, 700) > 545 ? [`"${q.text}" runs into the grid`] : [])),
  ];
};
export const timeline: CustomTimeline = (props) => { const p = props as unknown as ServerGridProps; return [...beatWindows(p), { from: p.wave.at, to: p.wave.at + p.wave.frames }].sort((a, b) => a.from - b.from); };

const G = { x: 676, y: 176, w: 1140, h: 700 };
export const ServerGrid: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ServerGridProps, f = useCurrentFrame(), n = p.cols * p.rows, order = waveOrder(p.cols, p.rows), st = p.steps, better = st ? sm(f, st.at, 20) : 0, inBetter = !!st && f >= st.at;
  const cw = G.w / p.cols, ch = G.h / p.rows, w = cw - 18, h = ch - 18;
  // rank → the frame it got the change
  const gotAt = (rank: number) => (inBetter ? st!.items.find((s) => rank < s.count)!.at + Math.min(14, rank * 0.5) : p.wave.at + (rank / n) * p.wave.frames);
  const ruleK = pop(f, p.rule.at), hid = on(f, p.rule.hiddenAt, 14), errs = on(f, p.errorsAt, 14) * (1 - better), left: Rect = { x: 110, y: 270, w: 500, h: 240 };
  const step = st?.items.reduce((a, s, i) => (f >= s.at ? i : a), -1) ?? -1;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {order.map((cell, rank) => {
          const x = G.x + (cell % p.cols) * cw, y = G.y + Math.floor(cell / p.cols) * ch, k = pop(f, p.at + Math.floor(rank * 0.45)), has = f >= gotAt(rank) ? on(f, gotAt(rank), 10) : 0;
          const load = inBetter ? 0.24 + 0.03 * Math.sin(f / 19 + cell * 2.1) : lerp(0.2 + 0.04 * Math.sin(f / 17 + cell * 1.7), 0.985, sm(f, Math.max(gotAt(rank) + 5, p.busy.at + rank * 0.35), 16)), hot = !inBetter && load > 0.6 ? Math.min(1, (load - 0.6) / 0.3) : 0, c = mixHex(inBetter && has > 0.5 ? N.ok : N.blue, N.fail, hot);
          return k <= 0.01 ? null : (
            <g key={cell} opacity={Math.min(1, k * 1.4)}>
              <rect x={x} y={y} width={w} height={h} rx={16} fill={mixHex(N.surface, c, 0.12 + 0.1 * bump(f, gotAt(rank), 24))} stroke={c} strokeWidth={3.5} strokeOpacity={0.5 + 0.5 * Math.max(has, hot)} />
              <circle cx={x + 22} cy={y + 24} r={6} fill={c} />{has > 0.01 && <g opacity={has}><rect x={x + w - 50} y={y + 12} width={36} height={42} rx={7} fill={inBetter ? N.ok : N.yellow} /><path d={`M${x + w - 42} ${y + 26} h20 M${x + w - 42} ${y + 38} h13`} stroke={N.bg[2]} strokeWidth={4} strokeLinecap="round" /></g>}
              <rect x={x + 16} y={y + h - 30} width={w - 32} height={14} rx={7} fill={N.bg[2]} /><rect x={x + 16} y={y + h - 30} width={(w - 32) * load} height={14} rx={7} fill={c} />
            </g>
          );
        })}
        {/* left: the rule, then what happened, then the better way */}
        <g opacity={1 - better}>
          <T x={left.x} y={186} size={46} anchor="start" opacity={on(f, p.nameAt, 14)}>{p.name}</T>
          {ruleK > 0.01 && <g opacity={Math.min(1, ruleK * 1.4)} transform={`translate(0 ${(1 - ruleK) * 22})`}><Panel r={left} color={N.yellow} active={0.5 * bump(f, p.rule.at, 50)} fill={0.1} /><Icon name="shield" x={left.x + 66} y={left.y + 72} size={66} color={N.yellow} /><T x={left.x + 120} y={left.y + 72} size={38} anchor="start">{p.rule.text}</T>
            <g opacity={hid}><rect x={left.x + 28} y={left.y + 136} width={left.w - 56} height={86} rx={18} fill={N.bg[2]} /><Icon name="search" x={left.x + 74} y={left.y + 178} size={46} color={N.ink} /><T x={left.x + 118} y={left.y + 180} size={31} weight={650} anchor="start">{p.rule.hidden}</T></g></g>}
          {p.notes.map((q) => <Label key={q.text} x={left.x} y={556} anchor="start" text={q.text} tone={q.tone} size={30} opacity={win(f, q.at, q.until)} />)}
          {p.about && <T x={left.x} y={232} size={30} weight={600} anchor="start" fill={N.ink2} opacity={on(f, p.about.at, 14)}>{p.about.text}</T>}
          {(() => { const k = on(f, p.busy.at, 14); return k <= 0.01 ? null : <g opacity={k}><T x={left.x} y={600} size={104} weight={800} anchor="start" fill={N.failSoft}>{p.busy.label}</T><T x={left.x + 4} y={676} size={36} weight={600} anchor="start" fill={N.ink2}>processor load</T></g>; })()}
          {errs > 0.01 && <g opacity={errs}><Icon name="cross" x={left.x + 20} y={738} size={42} color={N.fail} w={7} /><T x={left.x + 52} y={739} size={38} anchor="start" fill={N.failSoft}>websites show errors</T></g>}
          {p.facts.map((q, i) => { const k = pop(f, q.at); return k <= 0.01 ? null : <T key={q.text} x={left.x} y={806 + i * 54} size={40} anchor="start" opacity={Math.min(1, k * 1.4)}>{q.text}</T>; })}
          {p.network && <Label x={G.x + G.w} y={80} anchor="end" text={p.network.text} tone="ok" size={34} opacity={win(f, p.network.at, p.network.until)} />}
        </g>
        {st && better > 0.01 && <g opacity={better}>
          <T x={left.x} y={240} size={50} anchor="start">Small steps</T>
          {st.items.map((q, i) => { const y = 350 + i * 178, k = pop(f, q.at), now = i === step; return <g key={q.text}>
            {i > 0 && <g opacity={on(f, st.checksAt[i - 1], 12)}><path d={`M${left.x + 58} ${y - 118} v22`} stroke={N.ok} strokeWidth={5} strokeLinecap="round" /><Icon name="check" x={left.x + 112} y={y - 106} size={36} color={N.ok} w={7} /><T x={left.x + 142} y={y - 105} size={32} weight={650} anchor="start" fill={N.ok}>looks good</T></g>}
            {k > 0.01 && <g opacity={Math.min(1, k * 1.4)} transform={`translate(${(1 - k) * -20} 0)`}><Panel r={{ x: left.x, y: y - 48, w: 500, h: 100 }} color={now ? N.ok : N.ink2} active={now ? 0.5 : 0} fill={0.1} /><T x={left.x + 36} y={y + 3} size={44} anchor="start">{q.text}</T></g>}
          </g>; })}
        </g>}
        <NameChips chips={p.chips} f={f} />
      </svg>
      {p.pills.length > 0 && <CornerPills pills={p.pills} />}
      <MemoryTags tags={p.tags} f={f} />
    </div>
  );
};
