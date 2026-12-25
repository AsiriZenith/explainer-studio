// OneTrip: Claude walks the same three switches every time, one round each. Then the three melt into one, and one round brings all three cards.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { Clerk } from './hotelThings';
import { TRIP, roundsAt, tripWindows2, type OneTripProps } from './switchModel';
import { WallSwitch, WantIcon } from './switchThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => tripWindows2(props as unknown as OneTripProps);

export const OneTrip: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as OneTripProps, f = useCurrentFrame(), c = usePalette(), G = TRIP, S = G.start, K = G.card, melt = ramp(f, p.meltAt, 30, EASE.smooth), one = ramp(f, p.one.at, 18, EASE.out), ck = ramp(f, p.claude.at, 20, EASE.out), sk = ramp(f, p.stepsAt, 18, EASE.out), hot = Math.max(0, ...p.pulses.map((a) => bump(f, a, 56)));
  const n = roundsAt(p, f), again = f >= p.one.goAt, first = p.steps[0]?.at ?? 0, cream = creamOf(c), half = G.turn / 2;
  // a round: out to the switch, and back with what it brings
  const way = (at: number, tx: number, ty: number) => { const t = Math.min(1, Math.max(0, (f - at) / G.turn)), out = EASE.smooth(Math.min(1, t * 2)), back = EASE.smooth(Math.max(0, t * 2 - 1)); return { t, out, back, x: t < 0.5 ? lerp(S.x, tx, out) : lerp(tx, S.x, back), y: t < 0.5 ? lerp(S.y, ty, out) : lerp(ty, S.y, back) }; };
  const slot = (i: number) => ({ x: K.x, y: K.ys[i] }), card = (i: number, x: number, y: number, o: number, s = 1, glow = 0) => o <= 0.01 ? null : <g key={`c${i}`} opacity={o} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s.toFixed(3)})`}><rect x={-K.w / 2} y={-K.h / 2} width={K.w} height={K.h} rx={20} fill={cream} stroke={mixHex(c.structure, c.activeHi, glow)} strokeWidth={7 + 3 * glow} /><WantIcon x={0} y={2} s={1.22} icon={p.steps[i].icon} color={c.bg[2]} /></g>;
  const line = (tx: number, ty: number, k: number, o: number) => <path d={`M ${S.x} ${S.y} L ${lerp(S.x, tx, k).toFixed(1)} ${lerp(S.y, ty, k).toFixed(1)}`} stroke={mixHex(c.structure, c.activeHi, 0.5)} strokeWidth={8} strokeDasharray="6 20" opacity={o} fill="none" {...ROUND} />;
  const T = way(p.one.goAt, G.one.x - 130, G.one.y);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M 96 ${G.floor} H 1824`} stroke={c.structure} strokeWidth={9} {...ROUND} opacity={ck} />
        <rect x={1096} y={150} width={728} height={696} rx={24} fill={mixHex(c.bg[1], c.structure, 0.26)} stroke={mixHex(c.structure, c.ink, 0.12)} strokeWidth={8} opacity={sk} />
        <Clerk x={G.claude.x} y={G.floor - 254 * G.claude.s} s={G.claude.s} m={1} look={0.9} opacity={ck} />
        {p.steps.map((s, i) => { const w = way(s.at, G.sw.x - 70, G.sw.ys[i]), on = bump(f, s.at + half - 6, 26), o = 1 - ramp(f, p.meltAt + 16, 16, EASE.out), x = lerp(G.sw.x, G.one.x + 160, melt), y = lerp(G.sw.ys[i], G.one.y, melt); return <g key={i}>
          {f >= s.at && line(G.sw.x - 70, G.sw.ys[i], w.out, (1 - melt) * (1 - ramp(f, s.at + G.turn, 16, EASE.out)))}
          <WallSwitch x={x} y={y} s={G.sw.s * (1 - 0.1 * melt)} on={on} hot={on} opacity={sk * o * ramp(f, p.stepsAt + i * 6, 14, EASE.out)} /><path d={`M ${G.name.x + 8} ${G.sw.ys[i] + 2} h ${250 + 40 * i}`} stroke={c.ink} strokeWidth={18} opacity={0.14 * sk * (1 - ramp(f, s.at - 6, 14, EASE.out))} {...ROUND} /><SvgText x={G.name.x} y={G.sw.ys[i] + 2} size={G.name.size} weight={700} mono anchor="start" opacity={ramp(f, s.at - 6, 14, EASE.out) * (1 - ramp(f, p.meltAt, 12, EASE.out))} halo={false}>{s.name}</SvgText></g>; })}
        {/* the one tool */}
        {melt > 0.4 && <g><WallSwitch x={G.one.x + 160} y={G.one.y - 70} s={G.one.s * (0.7 + 0.3 * melt)} hot={0.4 + 0.6 * Math.max(hot, bump(f, p.one.goAt + half - 6, 30))} on={bump(f, p.one.goAt + half - 6, 30)} opacity={ramp(f, p.meltAt + 14, 14, EASE.out)} /><SvgText x={G.one.x + 160} y={G.one.y + 158} size={G.one.size} weight={700} mono opacity={one} fill={c.activeHi} halo={false}>{p.one.name}</SvgText></g>}
        {again && line(G.one.x - 130, G.one.y, T.out, 1 - ramp(f, p.one.goAt + G.turn, 16, EASE.out))}
        {/* what the rounds bring */}
        {p.steps.map((s, i) => { const w = way(s.at, G.sw.x - 70, G.sw.ys[i]), land = ramp(f, s.at + G.turn, 14, EASE.smooth), q = slot(i), away = 1 - ramp(f, p.meltAt + 4, 16, EASE.out); if (f < s.at + half) return null; return card(i, lerp(w.x, q.x, land), lerp(w.y, q.y, land), away, 0.72 + 0.28 * land, bump(f, s.at + G.turn, 30)); })}
        {p.steps.map((s, i) => { if (f < p.one.goAt + half) return null; const land = ramp(f, p.one.goAt + G.turn + 2, 16, EASE.smooth), q = slot(i), dx = (i - 1) * 40; return card(i, lerp(T.x + dx, q.x, land), lerp(T.y - 40 + i * 40, q.y, land), 1, 0.72 + 0.28 * land, bump(f, p.one.goAt + G.turn, 40)); })}
        {/* the ball that travels */}
        {p.steps.map((s, i) => { const w = way(s.at, G.sw.x - 70, G.sw.ys[i]); return w.t > 0 && w.t < 0.5 ? <circle key={i} cx={w.x} cy={w.y} r={22} fill={c.activeHi} stroke={c.bg[2]} strokeWidth={6} /> : null; })}{T.t > 0 && T.t < 0.5 && <circle cx={T.x} cy={T.y} r={26} fill={c.activeHi} stroke={c.bg[2]} strokeWidth={6} />}
        {/* the counter */}
        {f >= first && <g><circle cx={G.counter.x} cy={G.counter.y} r={74} fill={mixHex(c.bg[2], c.activeSoft, again && n === 1 ? 1 : 0.3)} stroke={again && n === 1 ? c.ok : c.ink2} strokeWidth={8} /><SvgText x={G.counter.x} y={G.counter.y + 3} size={86} weight={700} fill={again && n === 1 ? c.ok : c.ink} halo={false}>{n}</SvgText><SvgText x={G.counter.x - 98} y={G.counter.y + 3} size={48} weight={700} anchor="end" halo={false}>{n === 1 ? p.count.one : p.count.many}</SvgText></g>}
        <SvgText x={G.claude.x} y={892} size={48} weight={700} fill={c.claudeText} opacity={ck} halo={false}>{p.claude.name}</SvgText><SvgText x={1460} y={892} size={48} weight={700} opacity={sk} halo={false}>your tools</SvgText>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
