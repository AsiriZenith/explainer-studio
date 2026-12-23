// ThreeCorners: quality, speed and cost are the corners of a triangle, each with its question. Your job starts in the middle; two examples go to the corner that decides.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { CORNERS, TRI, cornersWindows, type CornerId, type CornersProps } from './vehicleModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => cornersWindows(props as unknown as CornersProps);

export const CornerIcon: React.FC<{ id: CornerId; x: number; y: number; s?: number; color: string; turn?: number }> = ({ id, x, y, s = 1, color, turn = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={color} strokeWidth={6} fill="none" {...ROUND}>
    {id === 'quality' && <><circle r={34} /><circle r={18} /><circle r={4} fill={color} /><path d={`M 4 -4 L 40 -40 M 30 -44 v 14 h 14`} /></>}
    {id === 'speed' && <><circle cy={4} r={32} /><path d="M 0 -28 V -40 M -12 -40 H 12 M 26 -22 L 33 -29" /><path d="M 0 4 V -17" transform={`rotate(${turn} 0 4)`} /></>}
    {id === 'cost' && <>{[0, 1, 2].map((i) => <path key={i} d={`M -30 ${20 - i * 20} v 10 a 30 11 0 0 0 60 0 v -10`} />)}<ellipse cy={-20} rx={30} ry={11} /></>}
  </g>
);

export const ThreeCorners: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as CornersProps, f = useCurrentFrame(), c = usePalette(), T = TRI, enter = ramp(f, 0, 30, EASE.out), j0 = p.jobs[0], mid = 1 - (j0 ? ramp(f, j0.at - 6, 10, EASE.swift) : 0);
  const order = CORNERS.map((id) => p.corners[id].at), hotOf = (id: CornerId, i: number) => { const n = p.corners[id], next = order[i + 1] ?? p.decideAt, job = p.jobs.findIndex((j) => j.corner === id && f >= j.land), later = p.jobs[job + 1]; return Math.max(f >= n.at && f < next ? 1 : 0, bump(f, p.decideAt + i * 18, 26), job >= 0 ? ramp(f, p.jobs[job].land + 10, 12, EASE.out) * (later ? 1 - ramp(f, later.land, 12, EASE.out) : 1) : 0); };
  const pts = [T.quality, T.speed, T.cost];
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {pts.map((a, i) => { const b = pts[(i + 1) % 3]; return <path key={i} d={`M ${a.x} ${a.y} L ${lerp(a.x, b.x, enter)} ${lerp(a.y, b.y, enter)}`} stroke={c.structure} strokeWidth={7} {...ROUND} />; })}
        {CORNERS.map((id, i) => {
          const n = p.corners[id], at = T[id], ask = ramp(f, p.askAt + i * 7, 16, EASE.overshoot) * (1 - ramp(f, n.at, 10, EASE.swift)), k = ramp(f, n.at, 16, EASE.out), q = ramp(f, n.qAt, 16, EASE.out), hot = hotOf(id, i), W = T.card.w, H = T.card.h, col = mixHex(c.structure, c.active, hot);
          return (
            <g key={id} transform={`translate(${at.x} ${at.y})`}>
              {f < n.at + 12 && <g opacity={Math.max(enter * 0.9, 0) * (1 - k)}><circle r={56 * (0.7 + 0.3 * ask)} fill={c.surface} stroke={c.structure} strokeWidth={6} />{ask > 0.01 && <SvgText x={0} y={3} size={64} weight={700} fill={c.ink} opacity={Math.min(1, ask)} halo={false}>?</SvgText>}</g>}
              {k > 0.01 && <g opacity={k} transform={`scale(${0.92 + 0.08 * k})`}>
                <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={26} fill={mixHex(c.surface, c.activeSoft, hot)} stroke={col} strokeWidth={6} />
                <g transform={`translate(0 ${lerp(0, -30, q)})`}><CornerIcon id={id} x={-150} y={0} s={0.95} color={mixHex(c.ink, c.activeHi, hot)} turn={f * 4} /><SvgText x={-84} y={2} size={66} weight={700} anchor="start" fill={mixHex(c.ink, c.activeHi, hot)} halo={false}>{n.name}</SvgText></g>
                <SvgText x={0} y={52} size={42} weight={600} fill={c.ink} opacity={q} halo={false}>{n.q}</SvgText>
              </g>}
            </g>
          );
        })}
        {mid > 0.01 && (() => { const s = 1 + 0.06 * bump(f, p.askAt, 40), dx = 26 * (bump(f, p.decideAt + 36, 26) - bump(f, p.decideAt + 18, 26)), dy = -20 * bump(f, p.decideAt, 26); return <g opacity={enter * mid} transform={`translate(${T.mid.x + dx} ${T.mid.y + dy}) scale(${s})`}><rect x={-T.job.w / 2} y={-T.job.h / 2} width={T.job.w} height={T.job.h} rx={T.job.h / 2} fill={c.activeSoft} stroke={c.active} strokeWidth={6} /><SvgText x={0} y={2} size={52} weight={700} fill={c.ink} halo={false}>{p.center}</SvgText></g>; })()}
        {p.jobs.map((j) => { const k = ramp(f, j.at, 14, EASE.overshoot), m = ramp(f, j.land, 26, EASE.smooth), to = T.seat[j.corner]; return k <= 0.01 ? null : <g key={j.text} opacity={Math.min(1, k)} transform={`translate(${lerp(T.mid.x, to.x, m)} ${lerp(T.mid.y, to.y, m)}) scale(${0.86 + 0.14 * k})`}><rect x={-T.job.w / 2} y={-T.job.h / 2} width={T.job.w} height={T.job.h} rx={T.job.h / 2} fill={c.activeSoft} stroke={c.active} strokeWidth={6} /><SvgText x={0} y={2} size={44} weight={700} fill={c.ink} halo={false}>{j.text}</SvgText></g>; })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
