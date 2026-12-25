// ToneFog: are examples a bad idea? No: they turn the wheel. A tone in words disappears in fog; two short replies show it at once, and Claude answers in the same tone.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { creamOf } from './cakeThings';
import { wrapInter } from '../theme/textWidth';
import { CARD_PAD, FOG, type ToneFogProps } from './exampleModel';
import { Apple, Fog, MsgCard, Wheel } from './exampleThings';
import { bump, lerp } from './flowShared';
import { Badge, Clerk } from './hotelThings';
import { frameWindows } from './keyModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const ToneFog: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ToneFogProps, f = useCurrentFrame(), c = usePalette(), L = FOG.left, R = FOG.right, G = FOG.claude, W = FOG.words, A = FOG.answer, V = FOG.wheel;
  const start = ramp(f, p.doubt.at, 18, EASE.out), open = 1 - soft(f, p.doubt.until - 8, 22), no = ramp(f, p.doubt.noAt, 14, EASE.overshoot), steer = soft(f, p.doubt.steerAt, 24), wheel = 62 * Math.sin(Math.PI * 0.5 * steer), lk = ramp(f, p.words.at, 20, EASE.out), first = p.replies[0].at, old = soft(f, first - 6, 22), fog = soft(f, p.words.fogAt, 40), lost = ramp(f, p.words.lostAt, 14, EASE.overshoot) * (1 - old), done = ramp(f, p.done.at, 18, EASE.out);
  const cy = lerp(G.y, 330, open), cs = lerp(G.s, 1.35, open);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {open > 0.01 && <g opacity={open}>
          <g opacity={ramp(f, p.doubt.at, 18, EASE.out)}>{[0, 1, 2].map((i) => <Apple key={i} x={210 + 190 * i} y={[640, 470, 640][i]} s={0.86} turn={[-8, 0, 8][i]} />)}<g transform={`translate(400 260) rotate(${(5 * Math.sin(f / 11) * (1 - no)).toFixed(2)})`} opacity={1 - no}><circle r={70} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={7} /><SvgText x={0} y={5} size={98} weight={700} fill={c.activeHi} halo={false}>?</SvgText></g><Badge x={400} y={260} is="ok" k={no} r={74} /></g>
          <path d={`M ${1250} 850 Q ${1420} 700 ${lerp(1420, 1540, steer)} 470 T ${lerp(1420, 1760, steer)} 170`} fill="none" stroke={mixHex(c.structure, c.bg[2], 0.45)} strokeWidth={120} strokeLinecap="round" opacity={0.9 * start} /><path d={`M ${1250} 850 Q ${1420} 700 ${lerp(1420, 1540, steer)} 470 T ${lerp(1420, 1760, steer)} 170`} fill="none" stroke={c.ink} strokeWidth={9} strokeDasharray="36 34" strokeDashoffset={-2.2 * f} opacity={start} />
        </g>}
        <g transform={`translate(${(270 * (1 - old) * (1 - open)).toFixed(2)} ${(100 * (1 - soft(f, p.done.at - 10, 24)) * (1 - open)).toFixed(2)})`}>
        <Clerk x={G.x} y={cy} s={cs} m={1} look={lerp(lk * (1 - old) * -1.2 + old * 1.2, steer * 1.2, open)} worry={lost} /><Wheel x={V.x} y={V.y} r={V.r} turn={wheel} opacity={open * start} />
        {lost > 0.01 && <g opacity={Math.min(1, lost)} transform={`translate(${G.x} 660) scale(${(0.7 + 0.3 * lost).toFixed(3)})`}><SvgText x={0} y={0} size={110} weight={700} fill={c.ink2} halo={false}>?</SvgText></g>}
        {lk > 0.01 && <g opacity={lk * (1 - 0.5 * old)}><SvgText x={L.x + L.w / 2} y={L.y + 26} size={FOG.head} weight={700} fill={c.ink2} halo={false}>{p.words.title}</SvgText><rect x={L.x} y={L.y + 66} width={L.w} height={L.h - 66} rx={26} fill={mixHex(creamOf(c), c.bg[2], 0.12)} stroke={c.structure} strokeWidth={6} />
          {p.words.lines.map((l, i) => { let n = Math.round(l.text.length * ramp(f, l.at, Math.round(l.text.length * 1.3), EASE.linear)); return wrapInter(l.text, W.size, L.w - 2 * CARD_PAD, 700).map((t, j) => { const show = t.slice(0, Math.max(0, n)); n -= t.length + 1; return <SvgText key={`${i}${j}`} x={L.x + CARD_PAD + 6} y={L.y + 66 + 72 + i * 210 + j * W.line} size={W.size} weight={700} anchor="start" fill={c.bg[2]} halo={false}>{show}</SvgText>; }); })}
          <g clipPath="url(#fogSheet)"><Fog x={L.x + L.w / 2} y={L.y + 66 + (L.h - 66) / 2} w={L.w} h={L.h - 40} k={1.6 * fog} f={f} /></g><clipPath id="fogSheet"><rect x={L.x + 3} y={L.y + 69} width={L.w - 6} height={L.h - 72} rx={24} /></clipPath></g>}
        {old > 0.01 && <g><SvgText x={R.x + R.w / 2} y={R.y + 26} size={FOG.head} weight={700} fill={c.activeHi} opacity={old} halo={false}>{p.title}</SvgText>{p.replies.map((r, i) => { const k = ramp(f, r.at, 20, EASE.out); return <MsgCard key={i} x={R.x + 90 * (1 - k)} y={R.y + 82 + i * (FOG.reply.h + FOG.reply.gap)} w={R.w} h={FOG.reply.h} text={r.text} size={FOG.reply.size} line={FOG.reply.line} opacity={k} hot={Math.max(0.6 * k, bump(f, p.done.at, 40))} />; })}</g>}
        </g>
        {done > 0.01 && <g opacity={done} transform={`translate(0 ${(34 * (1 - done)).toFixed(2)})`}><path d={`M ${G.x - 24} ${A.y + 4} L ${G.x} ${A.y - 40} L ${G.x + 24} ${A.y + 4} Z`} fill={c.claudeSoft} stroke={c.claude} strokeWidth={6} strokeLinejoin="round" /><rect x={G.x - A.w / 2} y={A.y} width={A.w} height={A.h} rx={28} fill={c.claudeSoft} stroke={c.claude} strokeWidth={6} /><SvgText x={G.x} y={A.y + A.h / 2 + 3} size={A.size} weight={700} fill={c.ink} halo={false}>{p.done.text.slice(0, Math.round(p.done.text.length * ramp(f, p.done.at + 6, 34, EASE.linear)))}</SvgText><Badge x={G.x + A.w / 2 - 8} y={A.y + 4} is="ok" k={ramp(f, p.done.at + 38, 14, EASE.overshoot)} r={46} /></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
