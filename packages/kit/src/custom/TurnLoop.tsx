// TurnLoop: one turn of a chat as a round trip in four stations: load the folder, add the question, send everything to Claude, add the reply and save. The folder travels from station to
// station and gets a page thicker twice; then the way back starts the next turn.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { wrapInter } from '../theme/textWidth';
import { mixHex } from './color';
import { ROUND, lerp } from './flowShared';
import { LOOP, loopPages, loopWindows, type LoopIcon, type TurnLoopProps } from './hotelModel';
import { Clerk, Folder } from './hotelThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => loopWindows(props as unknown as TurnLoopProps);

const Icon: React.FC<{ icon: LoopIcon; x: number; y: number; hot: number }> = ({ icon, x, y, hot }) => {
  const c = usePalette(), st = { stroke: mixHex(c.structure, c.activeHi, hot), strokeWidth: 7, fill: 'none', ...ROUND };
  if (icon === 'claude') return <Clerk x={x} y={y - 36} s={0.66} m={1} />;
  return (
    <g transform={`translate(${x} ${y}) scale(1.12)`} {...st}>
      {icon === 'shelf' && <><rect x={-92} y={-62} width={184} height={124} rx={10} /><path d="M -92 0 H 92" />{[-66, -34, -2, 30].map((v, i) => <rect key={v} x={v} y={-48} width={22} height={44} rx={3} fill={mixHex(c.structure, c.surface, 0.3 + 0.12 * i)} strokeWidth={4} />)}{[-50, -18, 14, 46].map((v, i) => <rect key={v} x={v} y={14} width={22} height={44} rx={3} fill={mixHex(c.structure, c.surface, 0.5 - 0.1 * i)} strokeWidth={4} />)}</>}
      {icon === 'ask' && <><path d="M -86 -56 H 86 Q 98 -56 98 -44 V 30 Q 98 42 86 42 H -22 L -52 70 V 42 H -86 Q -98 42 -98 30 V -44 Q -98 -56 -86 -56 Z" fill={c.user} /><path d="M -18 -22 Q -18 -40 2 -40 Q 22 -40 22 -22 Q 22 -10 2 -2 V 6" strokeWidth={9} /><circle cx={2} cy={24} r={6} fill={c.activeHi} stroke="none" /></>}
      {icon === 'save' && <><path d="M -70 -58 H 46 L 70 -34 V 58 H -70 Z" fill={c.surface} /><path d="M -38 -58 V -22 H 30 V -58 M -44 58 V 10 H 44 V 58" /></>}
    </g>
  );
};
export const TurnLoop: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as TurnLoopProps, f = useCurrentFrame(), c = usePalette(), L = LOOP, n = p.steps.reduce((b, s, i) => (f >= s.at ? i : b), -1);
  const nx = p.next ? ramp(f, p.next.at, L.home, EASE.smooth) : 0, pages = loopPages(p, f), W = L.folder.w, H = L.folder.h, on = ramp(f, p.steps[0].at, 18, EASE.out);
  // the folder waits under the first station, goes on with every step, and at last rides home for the next turn
  let fx: number = L.x[0]; p.steps.forEach((s, i) => { if (i && f >= s.at) fx = lerp(L.x[i - 1], L.x[i], ramp(f, s.at, L.go, EASE.smooth)); }); if (nx > 0) fx = lerp(L.x[3], L.x[0], nx);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g fill="none" strokeWidth={9} {...ROUND}>
          {[0, 1, 2].map((i) => { const k = ramp(f, p.at + 8 + i * 8, 16, EASE.out), a = L.x[i] + L.r + 18, b = L.x[i + 1] - L.r - 22; return k <= 0.01 ? null : <path key={i} d={`M ${a} ${L.y} H ${lerp(a, b, k)} m -20 -20 l 20 20 l -20 20`} stroke={n > i ? c.active : c.structure} />; })}
          {(() => { const k = ramp(f, p.at + 32, 30, EASE.smooth); return k <= 0.01 ? null : <path d={`M ${L.x[0] - 130} ${L.track} H ${lerp(L.x[0] - 130, L.x[3] + 130, k)}`} stroke={c.structure} />; })()}
          {n > 0 && nx <= 0 && <path d={`M ${L.x[0]} ${L.track} H ${fx}`} stroke={c.active} />}
          {nx > 0 && nx < 1 && <path d={`M ${L.x[3]} ${L.track} H ${fx}`} stroke={c.active} />}
        </g>
        {p.steps.map((s, i) => {
          const k = ramp(f, p.at + i * 6, 18, EASE.out), hot = n === i && nx <= 0.02 ? ramp(f, s.at, 14, EASE.out) : 0, done = n > i || nx > 0.02 ? 1 : 0, lines = wrapInter(s.text, L.size, 400, 700), cl = s.icon === 'claude', edge = cl ? c.claude : mixHex(c.structure, c.active, Math.max(hot, 0.6 * done));
          return k <= 0.01 ? null : (
            <g key={i} opacity={k} transform={`translate(0 ${(1 - k) * 30})`}>
              <circle cx={L.x[i]} cy={L.y} r={L.r + 6 * hot} fill={cl ? mixHex(c.surface, c.claudeSoft, 0.35 + 0.4 * hot) : mixHex(c.surface, c.activeSoft, hot)} stroke={edge} strokeWidth={6 + 5 * hot} />
              <Icon icon={s.icon} x={L.x[i]} y={L.y} hot={hot} />
              <circle cx={L.x[i] - L.r * 0.74} cy={L.y - L.r * 0.74} r={36} fill={c.bg[2]} stroke={edge} strokeWidth={5} /><SvgText x={L.x[i] - L.r * 0.74} y={L.y - L.r * 0.74 + 1} size={42} weight={700} fill={c.ink} halo={false}>{String(i + 1)}</SvgText>
              {lines.map((t, j) => <SvgText key={j} x={L.x[i]} y={L.label + j * L.line} size={L.size} weight={700} fill={hot > 0.3 || done ? c.ink : c.ink2} halo={false}>{t}</SvgText>)}
            </g>
          );
        })}
        {on > 0.01 && <g opacity={on} transform={`translate(${fx} ${L.folder.y + 22 - (1 - on) * 40})`}>
          {Array.from({ length: pages }, (_, i) => <rect key={i} x={-W / 2 + 14 + i * 7} y={-H / 2 - 22 - i * 11} width={W - 52} height={H - 10} rx={7} fill={mixHex(c.ink, i % 2 ? c.claude : c.active, 0.28)} stroke={c.bg[2]} strokeWidth={3} />)}
          <Folder x={0} y={12} w={W} h={H - 24} tone="a" hot={0.5} name={`${pages} pages`} size={42} />
        </g>}
        {p.next && nx > 0.01 && <SvgText x={960} y={L.track + 64} size={48} weight={700} fill={c.activeHi} opacity={ramp(f, p.next.at + 26, 16, EASE.out)} halo={false}>{p.next.text}</SvgText>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
