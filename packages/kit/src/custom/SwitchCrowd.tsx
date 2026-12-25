// SwitchCrowd: a wall fills with fifty switches, every label takes a piece of the desk, Claude's look jumps around. Then only a few stay lit.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump } from './flowShared';
import { Badge, Clerk } from './hotelThings';
import { CROWD, crowdAt, crowdWindows, toolsAt, type SwitchCrowdProps } from './plugModel';
import { WallSwitch } from './switchThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => crowdWindows(props as unknown as SwitchCrowdProps);

export const SwitchCrowd: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as SwitchCrowdProps, f = useCurrentFrame(), c = usePalette(), G = CROWD, B = G.bar, on = (at: number, len = 16) => ramp(f, at, len, EASE.out), ck = on(p.claude.at, 20), cream = creamOf(c), n = toolsAt(p, f), labels = on(p.labelsAt, 24), dark = on(p.keepAt, 20), lost = on(p.lostAt, 12) * (1 - on(p.keepAt, 10)), found = on(p.findAt, 16), eye = { x: G.claude.x + 118 * G.claude.s, y: G.floor - 262 * G.claude.s };
  const hop = Math.floor(Math.max(0, f - p.lostAt) / 9), look = found > 0.02 ? p.keep[0] - 1 : (hop * 17 + 6) % p.count, T = crowdAt(look, p.count), share = (n / p.count) * labels * 0.94;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M 96 ${G.floor} H 1824`} stroke={c.structure} strokeWidth={9} {...ROUND} /><rect x={G.x - 22} y={G.y - 14} width={G.w + 44} height={G.h + 28} rx={24} fill={mixHex(c.bg[1], c.structure, 0.26)} stroke={mixHex(c.structure, c.ink, 0.12)} strokeWidth={8} opacity={ck} />
        {Array.from({ length: p.count }, (_, i) => { const q = crowdAt(i, p.count), k = ramp(f, p.fillAt + i / 1.6, 10, EASE.out), keep = p.keep.includes(i + 1), off = keep ? 0 : dark, here = (lost > 0.3 && i === look) || (found > 0.3 && i === look) ? 1 : 0; return <g key={i} opacity={k * (1 - 0.8 * off)}><WallSwitch x={q.x} y={q.y - 12} s={0.4 + 0.04 * (keep ? dark : 0)} hot={Math.max(here, keep ? dark : 0)} dim={off} on={here * found} /><rect x={q.x - 48} y={q.y + 30} width={96} height={18} rx={6} fill={mixHex(cream, c.active, 0.35 * bump(f, p.labelsAt + (i % 10) * 2, 40))} opacity={labels * (1 - 0.6 * off)} />{here > 0 && <circle cx={q.x} cy={q.y - 6} r={60} fill="none" stroke={found > 0.3 ? c.ok : c.activeHi} strokeWidth={7} strokeDasharray={found > 0.3 ? undefined : '14 11'} />}</g>; })}
        {(lost > 0.05 || found > 0.05) && <path d={`M ${eye.x} ${eye.y} L ${T.x - 66} ${T.y}`} stroke={found > 0.3 ? c.ok : c.activeHi} strokeWidth={8} strokeDasharray="4 22" opacity={Math.max(lost, found) * 0.8} {...ROUND} />}
        {found > 0.05 && <Badge x={T.x + 54} y={T.y - 54} is="ok" k={ramp(f, p.findAt + 6, 14, EASE.overshoot)} r={32} />}
        {/* how much of the desk the labels take */}
        <g opacity={labels}><rect x={B.x - 22} y={B.y} width={B.w + 44} height={B.h} rx={16} fill={c.bg[2]} stroke={c.structure} strokeWidth={6} /><rect x={B.x - 14} y={B.y + 8} width={Math.max(8, (B.w + 28) * share)} height={B.h - 16} rx={10} fill={mixHex(c.active, c.bg[2], 0.35)} /><SvgText x={B.x - 18} y={B.y - 24} size={35} weight={700} anchor="start" halo={false}>{p.bar}</SvgText></g>
        {lost > 0.02 && <g opacity={lost} transform={`translate(${G.claude.x} 392)`}><SvgText x={0} y={0} size={110} weight={700} fill={c.activeHi} halo={false}>?</SvgText></g>}<Clerk x={G.claude.x} y={G.floor - 254 * G.claude.s} s={G.claude.s} m={1} look={0.9} worry={lost} opacity={ck} />
        <SvgText x={G.claude.x} y={G.name} size={48} weight={700} fill={c.claudeText} opacity={ck} halo={false}>{p.claude.name}</SvgText><SvgText x={G.x + G.w / 2} y={G.name - 4} size={52} weight={700} opacity={on(p.fillAt, 10)} halo={false}><tspan fill={dark > 0.5 ? c.ok : c.ink}>{n}</tspan><tspan>{` ${p.unit}`}</tspan></SvgText>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
