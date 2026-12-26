// CamperInside: the camper cut open like a dollhouse. What is built in lights up on its word: three tools, the loop in the engine, permissions, hooks, subagents, sessions that go on tomorrow. The driver's seat stays free until you come with the job, your tools and the rules.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { RunBot } from './errandThings';
import { ROUND, bump, lerp } from './flowShared';
import { FarMountains } from './mountainThings';
import { INSIDE, ROAD, cabX, insideWindows, partX, type CamperInsideProps } from './vanModel';
import { CamperVan, LeafTree, LoopSign, RackSign, VanPart } from './vanThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => insideWindows(props as unknown as CamperInsideProps);

export const CamperInside: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as CamperInsideProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 50) => bump(f, at, len);
  const G = INSIDE, L = G.L, s = G.s, at = (x: number) => (x - G.x) / s, cream = creamOf(c), k = on(p.at, 22), eng = on(p.loop.at), you = on(p.you.at + 10), sun = ramp(f, p.sessions.nextAt - 6, 34, EASE.smooth), cab = { x: G.x + cabX(L) * s, y: ROAD - 354 * s }, hood = G.x + (L + 216) * s, bedY = 520;
  /* a part that stands somewhere else than in the small van */
  const Moved: React.FC<{ kind: 'bed' | 'tank' | 'stove' | 'lamp' | 'lock'; x: number; hot?: number }> = ({ kind, x, hot: h = 0 }) => <g transform={`translate(${(at(x) - partX(kind, L)).toFixed(1)} 0)`}><VanPart kind={kind} L={L} f={f} hot={h} /></g>;
  const Label: React.FC<{ t: { text: string; at: number }; x: number; y: number; color?: string }> = ({ t, x, y, color }) => <SvgText x={x} y={y + 14 * (1 - on(t.at))} size={G.size} weight={750} fill={mixHex(color ?? c.ink, c.activeHi, hot(t.at, 60))} opacity={on(t.at)}>{t.text}</SvgText>;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <FarMountains y={ROAD} f={f} opacity={0.7} /><LeafTree x={1850} y={ROAD} s={0.9} autumn={0} f={f} seed={3} />
        <path d={`M 0 ${ROAD} H 1920`} stroke={c.structure} strokeWidth={9} />
        <CamperVan id="doll" camper roof={false} x={G.x} y={ROAD} s={s} L={L} f={f} open={on(p.openAt, 26)} lit={0.85} opacity={k} engine={0.22 + 0.78 * eng} hot={0.5 * hot(p.openAt, 50)} driver={{ hair: 'short', tone: 'a', k: you }}>
          <Moved kind="tank" x={236} /><Moved kind="stove" x={372} /><Moved kind="lamp" x={1040} /><Moved kind="bed" x={G.bed} hot={Math.max(hot(p.sessions.at, 70), 0.6 * hot(p.sessions.nextAt, 60))} /><Moved kind="lock" x={1204} hot={hot(p.permissions.at, 60)} />
        </CamperVan>
        <g opacity={on(p.openAt + 8, 20)}>
          {/* three tools on the wall */}
          <path d={`M ${G.rack.xs[0] - 86} 254 H ${G.rack.xs[2] + 86}`} stroke={mixHex(c.structure, c.ink, 0.35)} strokeWidth={11} {...ROUND} />
          {p.tools.map((t, i) => <g key={t.text}><RackSign x={G.rack.xs[i]} y={G.rack.y} s={1 + 0.1 * hot(t.at)} tool={t.tool} hot={Math.max(0.12 * on(t.at), hot(t.at, 60))} opacity={0.45 + 0.55 * on(t.at)} /><Label t={t} x={G.rack.xs[i]} y={G.rack.label} /></g>)}
          {/* hooks */}
          <g transform={`translate(${G.hooks.x} ${G.hooks.y})`} stroke={mixHex(c.ink, c.activeHi, hot(p.hooks.at, 60))} strokeWidth={8} fill="none" {...ROUND} opacity={0.45 + 0.55 * on(p.hooks.at)}><path d="M -92 -44 H 92" strokeWidth={19} /><path d="M -58 -36 V 10 q 0 20 -18 20 M 0 -36 V 10 q 0 20 -18 20 M 58 -36 V 10 q 0 20 -18 20" /><path d="M 26 30 h 34 v 40 q 0 8 -8 8 h -18 q -8 0 -8 -8 Z M 60 40 q 16 0 16 12 t -16 12" fill={cream} strokeWidth={6} /></g>
          <Label t={p.hooks} x={G.hooks.x} y={G.hooks.label} />
          {/* a window over the bed: the same session goes on tomorrow */}
          <g {...ROUND}><clipPath id="doll-window"><rect x={G.bed - 82} y={bedY - 50} width={164} height={92} rx={14} /></clipPath><g clipPath="url(#doll-window)"><rect x={G.bed - 82} y={bedY - 50} width={164} height={92} fill={mixHex(mixHex(c.bg[2], c.structure, 0.2), mixHex(c.structure, cream, 0.5), sun)} /><path transform={`translate(${G.bed} ${bedY + 90 * sun}) scale(0.4)`} d="M 6 -62 a 62 62 0 1 0 54 92 a 50 50 0 0 1 -54 -92 Z" fill={mixHex(c.structure, c.ink, 0.6)} /><circle cx={G.bed} cy={bedY + 74 * (1 - sun)} r={27} fill={cream} /></g><rect x={G.bed - 82} y={bedY - 50} width={164} height={92} rx={14} fill="none" stroke={mixHex(c.ink, c.activeHi, hot(p.sessions.nextAt, 60))} strokeWidth={6} /></g>
          <Label t={p.sessions} x={G.bed} y={G.band} />
          {/* two small helpers */}
          {G.bots.map((x, i) => <RunBot key={x} x={x} y={ROAD - 112 * s} s={0.4 + 0.03 * hot(p.subagents.at + 8 * i, 40)} look={i ? -0.8 : 0.8} opacity={0.35 + 0.65 * on(p.subagents.at + 8 * i)} />)}
          <Label t={p.subagents} x={(G.bots[0] + G.bots[1]) / 2} y={G.band} /><Label t={p.permissions} x={1200} y={G.band} />
        </g>
        {/* the loop is the engine */}
        {hot(p.loop.at, 70) > 0.01 && <LoopSign x={hood} y={ROAD - 176 * s} s={1.3 + 0.9 * (1 - hot(p.loop.at, 70))} turn={f * 3} color={c.claude} opacity={0.6 * hot(p.loop.at, 70)} />}<Label t={p.loop} x={hood - 150} y={650} />
        {/* the free seat, then you */}
        <g opacity={(1 - you) * on(p.openAt + 14)}><circle cx={cab.x} cy={cab.y + 6} r={44} fill="none" stroke={c.ink} strokeWidth={6} strokeDasharray="14 12" /><SvgText x={cab.x} y={cab.y + 9} size={54} weight={750} halo={false}>?</SvgText></g>
        <Label t={p.you} x={cab.x + 8} y={138} />{on(p.you.at) > 0.01 && <path d={`M ${cab.x + 8} 162 V 192`} stroke={c.activeHi} strokeWidth={7} opacity={on(p.you.at)} {...ROUND} />}
        {p.bring.map((b, i) => { const t = ramp(f, b.at - 6, 22, EASE.out), B = G.bring; return t <= 0.01 ? null : <g key={b.text} opacity={Math.min(1, 2 * t)} transform={`translate(${lerp(140, 0, t).toFixed(1)} 0)`} {...ROUND}><rect x={B.x - B.w / 2} y={B.ys[i] - B.h / 2} width={B.w} height={B.h} rx={18} fill={cream} stroke={mixHex(c.active, c.activeHi, hot(b.at, 60))} strokeWidth={6 + 3 * hot(b.at, 60)} /><SvgText x={B.x} y={B.ys[i] + 3} size={G.size} weight={750} fill={c.bg[2]} halo={false}>{b.text}</SvgText></g>; })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
