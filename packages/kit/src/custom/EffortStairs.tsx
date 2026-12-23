// EffortStairs: the five effort levels as stairs. Example jobs stand on their steps; a marker goes one step down, your real examples are checked again,
// and it stays or goes back up. Which examples fail is computed from `good`.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { LEVELS, STAIRS, failing, levelNo, stairTop, stairX, stairsWindows, type StairsProps } from './effortModel';
import { Check, Cross, ROUND, bump, lerp } from './flowShared';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => stairsWindows(props as unknown as StairsProps);

export const EffortStairs: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as StairsProps, f = useCurrentFrame(), c = usePalette(), S = STAIRS, E = p.examples;
  const pos = p.runs.reduce((q, r, i) => { const n = levelNo(r.level), k = i ? ramp(f, r.at, S.hop, EASE.smooth) : 1; return { x: lerp(q.x, stairX(n) + S.w / 2, k), y: lerp(q.y, stairTop(n), k) - (i ? 60 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - r.at) / S.hop))) : 0), n: lerp(q.n, n, k) }; }, { x: stairX(levelNo(p.runs[0].level)) + S.w / 2, y: stairTop(levelNo(p.runs[0].level)), n: levelNo(p.runs[0].level) });
  const here = ramp(f, p.runs[0].at, 18, EASE.overshoot), ek = ramp(f, E.at, 16, EASE.out), glow = Math.max(0, ...p.pulses.map((a) => bump(f, a, 44)));
  // a new level = nothing checked yet: the old result goes when the marker moves
  const now = p.runs.filter((r) => f >= r.at).at(-1), run = now?.checkAt !== undefined && f >= now.checkAt ? now : undefined, bad = run?.good !== undefined ? failing(E.count, run.good) : new Set<number>(), seen = run ? (f - run.checkAt!) / S.check * E.count : 0, count = run ? Array.from({ length: E.count }, (_, i) => i).filter((i) => i < seen && !bad.has(i)).length : 0;
  const last = p.runs.filter((r) => r.verdict && f >= r.verdict.at).at(-1), next = last ? p.runs[p.runs.indexOf(last) + 1] : undefined, rows = Math.ceil(E.count / S.cols), G = S.grid, over = run !== undefined && seen >= E.count, fails = over && bad.size > 0;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {LEVELS.map((l, i) => {
          const k = ramp(f, i * 5, 20, EASE.out), y = stairTop(i), on = Math.max(0, 1 - Math.abs(pos.n - i) * 1.4) * here, job = p.jobs.find((j) => levelNo(j.level) === i), jk = job ? ramp(f, job.at, 16, EASE.out) : 0;
          return (
            <g key={l} opacity={k} transform={`translate(0 ${(1 - k) * 60})`}>
              <rect x={stairX(i)} y={y} width={S.w} height={S.base - y} rx={14} fill={mixHex(c.surface, c.activeSoft, on)} stroke={mixHex(c.structure, c.active, on)} strokeWidth={5} />
              <SvgText x={stairX(i) + S.w / 2} y={y + 42} size={46} weight={700} mono fill={mixHex(c.ink, c.activeHi, on)} halo={false}>{l}</SvgText>
              {job && jk > 0.01 && <SvgText x={stairX(i) + S.w / 2} y={y + 94} size={36} weight={600} fill={c.ink} opacity={jk} halo={false}>{job.text}</SvgText>}
            </g>
          );
        })}
        {here > 0.01 && ( // the marker: your setting
          <g opacity={Math.min(1, here)} transform={`translate(${pos.x} ${pos.y - 8}) scale(${1 + 0.12 * glow})`} stroke={c.activeHi} strokeWidth={6} {...ROUND}>
            <path d="M 0 0 C -16 -26 -36 -40 -36 -64 A 36 36 0 0 1 36 -64 C 36 -40 16 -26 0 0 Z" fill={c.active} /><circle cx={0} cy={-64} r={13} fill={c.bg[2]} stroke="none" />
          </g>
        )}
        {ek > 0.01 && (
          <g opacity={ek}>
            <SvgText x={G.x} y={G.y - 42} size={44} weight={700} anchor="start" fill={mixHex(c.ink, c.activeHi, glow)} halo={false}>{E.text}</SvgText>
            {Array.from({ length: E.count }, (_, i) => {
              const x = G.x + (i % S.cols) * S.cell, y = G.y + Math.floor(i / S.cols) * S.cell, k = ramp(f, E.at + i, 12, EASE.out), done = run && i < seen, no = done && bad.has(i), w = S.cell - 10;
              return <g key={i} opacity={k}><rect x={x} y={y} width={w} height={w} rx={9} fill={done ? (no ? c.surface : c.activeSoft) : c.soft} stroke={no ? c.fail : done ? c.active : c.structure} strokeWidth={4} strokeDasharray={no ? '9 7' : undefined} />{done ? (no ? <Cross x={x + w / 2} y={y + w / 2} s={0.8} w={6} /> : <Check x={x + w / 2 - 3} y={y + w / 2 + 1} s={0.75} w={6} />) : <path d={`M ${x + 12} ${y + 18} h ${w - 24} M ${x + 12} ${y + 32} h ${(w - 24) * 0.6}`} stroke={c.ink2} strokeWidth={4} {...ROUND} />}</g>;
            })}
            {run && <SvgText x={G.x} y={G.y + rows * S.cell + 34} size={46} weight={700} anchor="start" fill={fails ? c.fail : over ? c.ok : c.ink} halo={false}>{`${count} of ${E.count} good`}</SvgText>}
            {last && (() => { const o = ramp(f, last.verdict!.at, 16, EASE.out) * (next ? 1 - ramp(f, next.at + 4, 12, EASE.swift) : 1); return <SvgText x={G.x} y={G.y + rows * S.cell + 96} size={44} weight={700} anchor="start" fill={c.ink} opacity={o} halo={false}>{last.verdict!.text}</SvgText>; })()}
          </g>
        )}
        <SvgText x={1824} y={1010} size={32} weight={600} anchor="end" fill={c.ink2} halo={false}>{p.label}</SvgText>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
