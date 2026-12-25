// TwoGuides: one guide only talks, the other one points at the sign. Then the same places with the real names: both become an assistant, and the sign becomes a document.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { ROUND, bump, lerp } from './flowShared';
import { GUIDES, type TwoGuidesProps } from './groundModel';
import { OldTown, PointArm, Tower } from './groundThings';
import { Badge, Bubble, Clerk } from './hotelThings';
import { frameWindows } from './keyModel';
import { Waves } from './radioThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const TwoGuides: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as TwoGuidesProps, f = useCurrentFrame(), c = usePalette(), G = GUIDES, L = p.left, R = p.right, S = p.sign, D = p.doc, cream = creamOf(c), dark = c.bg[2];
  const tk = soft(f, p.at, 30), lk = ramp(f, L.at, 18, EASE.out), rk = soft(f, R.walkAt, 36), ml = L.claudeAt === undefined ? 0 : soft(f, L.claudeAt, 26), mr = R.claudeAt === undefined ? 0 : soft(f, R.claudeAt, 26), point = soft(f, R.pointAt, 24), dim = L.dimAt === undefined ? 0 : soft(f, L.dimAt, 24), doubt = L.doubtAt === undefined ? 0 : ramp(f, L.doubtAt, 14, EASE.overshoot), bad = L.failAt === undefined ? 0 : ramp(f, L.failAt, 14, EASE.overshoot);
  const lit = S ? ramp(f, S.at, 22, EASE.out) : 0, read = S ? bump(f, S.readAt, 60) : 0, pulse = Math.max(0, ...R.pulses.map((a) => bump(f, a, 44))), rx = lerp(G.right.from, G.right.x, rk), my = G.floor - 254 * G.machine, sure = p.sureAt === undefined ? 0 : bump(f, p.sureAt, 90), dk = D ? soft(f, D.at, 30) : 0, only = D ? ramp(f, D.onlyAt, 18, EASE.out) : 0, target = { x: G.sign.x + (D ? G.doc.w : G.sign.w) / 2 - 22 + (D ? 0 : 10), y: G.sign.y };
  const guide = (side: 'l' | 'r', x: number, k: number, m: number) => <>{m < 0.99 && <Walker x={x} y={G.floor} s={G.left.s} hair={side === 'l' ? 'short' : 'long'} tone={side === 'l' ? 'n' : 'b'} side={1} arm={side === 'l' ? 0.55 : 0} happy={side === 'l' ? 0.95 : 0.6} opacity={k * (1 - m)} step={side === 'r' && rk > 0 && rk < 1 ? f / 3.2 : 0} />}<Clerk x={x} y={my} s={G.machine} m={1} opacity={k * m * (side === 'l' ? 1 - 0.55 * dim : 1)} look={side === 'l' ? 0.4 : -0.8} worry={side === 'l' ? bad : 0} /></>;
  const arm = (claude: boolean, o: number) => o <= 0.01 ? null : <g opacity={o}><PointArm a={claude ? { x: rx - 118 * G.machine, y: my + 150 * G.machine } : { x: rx - 96, y: G.floor - 232 }} b={{ x: target.x + 34, y: target.y + 26 }} k={point} claude={claude} /></g>;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <OldTown y={G.floor} k={0.4 + 0.6 * tk} /><Tower k={tk} dim={0.75 * dk} id="old-tower" />
        {/* the light falls on the sign */}
        {S && lit > 0.01 && <path d={`M ${G.sign.x + 300} 176 L ${G.sign.x + G.sign.w / 2 + 8} ${G.sign.y - G.sign.h / 2} L ${G.sign.x - G.sign.w / 2 - 8} ${G.sign.y + G.sign.h / 2} L ${G.sign.x + 180} 176 Z`} fill={c.ink} opacity={0.13 * lit + 0.1 * Math.max(read, pulse)} />}
        {S && tk > 0.9 && <g transform={`translate(${G.sign.x} ${G.sign.y}) scale(${(1 + 0.05 * Math.max(read, pulse)).toFixed(4)})`} {...ROUND}><rect x={-G.sign.w / 2} y={-G.sign.h / 2} width={G.sign.w} height={G.sign.h} rx={14} fill={mixHex(mixHex(c.structure, dark, 0.55), cream, lit)} stroke={mixHex(c.ink2, c.activeHi, lit)} strokeWidth={8 + 5 * Math.max(read, pulse)} />{[-1, 1].map((q) => <circle key={q} cx={q * (G.sign.w / 2 - 20)} cy={-G.sign.h / 2 + 20} r={6} fill={dark} />)}<SvgText x={0} y={-50} size={G.sign.top} weight={700} fill={dark} opacity={lit} halo={false}>{S.top}</SvgText><SvgText x={0} y={30} size={G.sign.big} weight={700} fill={dark} opacity={lit} halo={false}>{S.big}</SvgText></g>}
        <Badge x={G.sign.x + G.sign.w / 2 - 4} y={G.sign.y - G.sign.h / 2 + 2} is="ok" k={S ? ramp(f, S.readAt, 14, EASE.overshoot) : 0} r={44} />
        {/* the document takes the place of the sign */}
        {D && dk > 0.01 && (() => { const W = G.doc, y = lerp(-80, W.y, dk); return <g opacity={Math.min(1, 2 * dk)} {...ROUND}><rect x={W.x - W.w / 2} y={y - W.h / 2} width={W.w} height={W.h} rx={18} fill={cream} stroke={mixHex(c.structure, c.activeHi, only)} strokeWidth={8 + 5 * Math.max(only * 0.6, pulse)} /><path d={`M ${W.x - W.w / 2 + 4} ${y - W.h / 2 + 96} V ${y - W.h / 2 + 20} Q ${W.x - W.w / 2 + 4} ${y - W.h / 2 + 4} ${W.x - W.w / 2 + 20} ${y - W.h / 2 + 4} H ${W.x + W.w / 2 - 20} Q ${W.x + W.w / 2 - 4} ${y - W.h / 2 + 4} ${W.x + W.w / 2 - 4} ${y - W.h / 2 + 20} V ${y - W.h / 2 + 96} Z`} fill={mixHex(c.structure, dark, 0.35)} /><SvgText x={W.x} y={y - W.h / 2 + 52} size={W.size} weight={700} fill={c.ink} halo={false}>{D.name}</SvgText>
          {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M ${W.x - W.w / 2 + 40} ${y - W.h / 2 + 148 + i * 58} h ${[330, 270, 340, 300, 336, 240][i]}`} stroke={i === 2 && point > 0.5 ? c.active : dark} strokeWidth={i === 2 && point > 0.5 ? 20 : 13} opacity={i === 2 && point > 0.5 ? 1 : 0.3} />)}
          <g opacity={only}><rect x={W.x - 150} y={y + W.h / 2 - 84} width={300} height={74} rx={37} fill={c.activeSoft} stroke={c.activeHi} strokeWidth={6} /><SvgText x={W.x} y={y + W.h / 2 - 45} size={50} weight={700} fill={c.ink} halo={false}>{D.only}</SvgText></g><Badge x={W.x - W.w / 2 + 4} y={y - W.h / 2 + 4} is="ok" k={ramp(f, D.okAt, 14, EASE.overshoot)} r={48} /></g>; })()}
        {guide('l', G.left.x, lk, ml)}{guide('r', rx, rk > 0 ? Math.min(1, 3 * rk) : 0, mr)}{arm(false, 1 - mr)}{arm(true, mr)}
        {sure > 0.01 && [G.left.x + 96, rx - 96].map((x, i) => <Waves key={i} x={x} y={492} dir={i ? -1 : 1} k={sure} u={f / 26} color={c.ink} s={0.86} />)}
        {L.says && <g opacity={1 - 0.62 * dim}><Bubble {...G.bubble.left} w={G.bubble.w} h={G.bubble.h} k={ramp(f, L.says.at, 16, EASE.overshoot)} lines={[L.says.text]} size={G.bubble.size} line={80} by={ml > 0.5 ? 'claude' : 'clerk'} tail={{ x: G.left.x + 20, y: ml > 0.5 ? my - 134 : 392 }} bad={bad} /></g>}
        {doubt > 0.01 && <g opacity={Math.min(1, doubt) * (1 - 0.5 * dim)} transform={`translate(${G.bubble.left.x + G.bubble.w / 2 - 6} ${G.bubble.left.y - G.bubble.h / 2 + 6}) scale(${(0.6 + 0.4 * doubt).toFixed(4)})`}><circle r={48} fill={dark} stroke={c.activeHi} strokeWidth={7} /><SvgText x={0} y={3} size={68} weight={700} fill={c.activeHi} halo={false}>?</SvgText></g>}
        {R.says && <Bubble {...G.bubble.right} w={G.bubble.w} h={G.bubble.h} k={ramp(f, R.says.at, 16, EASE.overshoot)} lines={[R.says.text]} size={G.bubble.size} line={80} by={mr > 0.5 ? 'claude' : 'guest'} tone="b" tail={{ x: rx + 20, y: mr > 0.5 ? my - 134 : 392 }} />}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
