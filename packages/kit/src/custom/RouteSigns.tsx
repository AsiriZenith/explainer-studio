// RouteSigns: a path that climbs to a summit, with four signs. One request, rails, a guide with a lamp; and before the summit the last question: can you check the result? Without that, the guide walks in circles.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { ROUND, bump, inOut } from './flowShared';
import { RSIGNS, rsignWindows, signGround, type RouteSignsProps } from './mountainModel';
import { Envelope, Flag, Foot, Guide, RailCar, Rails, StationHouse } from './mountainThings';
import { MoonSky } from './plugThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => rsignWindows(props as unknown as RouteSignsProps);

export const RouteSigns: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as RouteSignsProps, f = useCurrentFrame(), c = usePalette(), G = RSIGNS, S = G.sign, on = (at: number, len = 16) => ramp(f, at, len, EASE.out), go = [p.walkAt, ...p.signs.slice(1).map((s) => s.at - 40)].map((a) => ramp(f, a, 44, EASE.smooth)), stops = [-90, ...G.xs.map((x) => x - 168)], wx = go.reduce((a, k, i) => a + k * (stops[i + 1] - stops[i]), stops[0]), moving = go.some((k) => k > 0.02 && k < 0.97), L = p.lost, lost = L ? on(L.at, 20) : 0;
  const line = Array.from({ length: 101 }, (_, i) => `${-40 + 20 * i} ${signGround(-40 + 20 * i).toFixed(1)}`).join(' L '), gx = G.xs[2] + 66, gy = G.ground[2], t = L ? Math.max(0, f - L.at) / 34 : 0, cx = gx + 62 * Math.sin(t) * lost, side: 1 | -1 = lost > 0.5 && Math.cos(t) < 0 ? -1 : 1;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <MoonSky x={470} y={476} s={0.7} opacity={0.6} /><path d="M -40 1100 V 640 L 200 520 L 420 640 L 700 470 L 980 600 L 1260 420 L 1500 520 L 1960 330 V 1100 Z" fill={mixHex(c.bg[1], c.structure, 0.12)} />
        <path d={`M -40 1100 L ${line} L 1960 1100 Z`} fill={mixHex(c.bg[1], c.structure, 0.26)} /><path d={`M ${line}`} fill="none" stroke={mixHex(c.structure, c.ink, 0.3)} strokeWidth={9} {...ROUND} />
        {p.signs.map((s, i) => { const x = G.xs[i], gnd = G.ground[i], up = ramp(f, p.signsAt + 7 * i, 20, EASE.out), now = on(s.at, 14), yes = on(s.yesAt, 18), z = Math.max(bump(f, s.at, 44), bump(f, s.yesAt, 50)), ax = x + 66, o = 0.18 + 0.82 * yes, j = s.hints.reduce((b, q, m) => (f >= q.at ? m : b), -1); return <g key={i} opacity={up} transform={`translate(0 ${(40 * (1 - up)).toFixed(1)})`}>
          <path d={`M ${x - 128} ${S.y + S.h} V ${signGround(x - 128)}`} stroke={mixHex(c.structure, c.ink, 0.3)} strokeWidth={16} {...ROUND} />
          <g opacity={o} transform={`translate(0 ${(-14 * bump(f, s.yesAt, 30)).toFixed(1)})`}>
            {s.art === 'letter' && <g><Envelope x={ax} y={gnd - 96} s={1.75} hot={z} /><circle cx={ax + 100} cy={gnd - 176} r={35} fill={c.claudeSoft} stroke={c.claude} strokeWidth={6} /><path d={`M ${ax + 86} ${gnd - 180} v .1 M ${ax + 114} ${gnd - 180} v .1`} stroke={c.claude} strokeWidth={12} {...ROUND} /><path d={`M ${ax + 88} ${gnd - 164} q 12 9 24 0`} fill="none" stroke={c.claude} strokeWidth={5} {...ROUND} /></g>}
            {s.art === 'train' && <g><StationHouse x={ax + 62} y={gnd - 6} s={0.94} lit={yes} hot={z} id="sign-st" /><Rails x0={x - 150} x1={x + 220} y={() => gnd - 6} hot={z} /><RailCar x={x - 26 + 26 * yes} y={gnd - 6} s={0.94} kind="mail" way={26 * yes} /><RailCar x={x + 82 + 26 * yes} y={gnd - 6} s={0.94} kind="loco" way={26 * yes} /></g>}
            {s.art === 'guide' && <Guide x={cx} y={gy + 2} s={0.5} claude={1} side={side} step={lost > 0.1 ? f / 4 : 0} on={0.4 + 0.6 * yes} />}
            {s.art === 'summit' && <Flag x={ax} y={gnd} s={1.55} f={f} ok={yes} hot={z} />}
          </g>
          <rect x={x - S.w / 2} y={S.y} width={S.w} height={S.h} rx={20} fill={mixHex(c.surface, c.activeSoft, now)} stroke={mixHex(mixHex(c.structure, c.ink2, 0.2), c.activeHi, Math.max(z, 0.6 * now))} strokeWidth={8 + 3 * z} />{now < 0.99 && <SvgText x={x} y={S.y + S.h / 2 + 2} size={96} weight={700} fill={c.ink2} opacity={1 - now} halo={false}>?</SvgText>}{s.lines.map((l, m) => <SvgText key={l} x={x} y={S.y + S.h / 2 + (m - (s.lines.length - 1) / 2) * S.line + 2} size={S.size} weight={700} opacity={now} halo={false}>{l}</SvgText>)}
          {s.art !== 'summit' && <g opacity={yes}><rect x={x - 2} y={S.y + S.h + 24} width={118} height={64} rx={32} fill={c.bg[2]} stroke={c.ok} strokeWidth={6} /><SvgText x={x + 57} y={S.y + S.h + 57} size={42} weight={700} halo={false}>yes</SvgText><path d={`M ${x + 57} ${S.y + S.h + 100} v 34 m -14 -14 l 14 14 l 14 -14`} fill="none" stroke={c.ok} strokeWidth={8} opacity={s.art === 'guide' ? 1 - lost : 1} {...ROUND} /></g>}
          {i < 2 && (() => { const n = on(p.signs[i + 1].at - 36); return <g opacity={n}><SvgText x={x + 204} y={S.y + S.h + 57} size={42} weight={700} fill={c.ink2}>no</SvgText><path d={`M ${x + 244} ${S.y + S.h + 58} h 56 m -15 -14 l 15 14 l -15 14`} fill="none" stroke={c.ink2} strokeWidth={8} {...ROUND} /></g>; })()}
          <SvgText x={x} y={gnd + 70} size={G.name.size} weight={700} fill={c.activeHi} opacity={yes}>{s.name}</SvgText>{s.hints.map((q, m) => <SvgText key={q.text} x={x} y={gnd + 126} size={G.hint.size} weight={650} fill={c.ink} opacity={m === j ? on(q.at, 12) : 0}>{q.text}</SvgText>)}
        </g>; })}
        {/* the steps, written down before anything is built */}
        {p.paper && f >= p.paper.at && f < p.signs[1].yesAt + 20 && (() => { const a = p.paper.at, k = on(a, 14) * (1 - on(p.signs[1].yesAt, 18)), x = G.xs[1] + 66, y = G.ground[1] - 164, cream = creamOf(c); return <g opacity={k} transform={`translate(0 ${(30 * (1 - k)).toFixed(1)})`}><rect x={x - 118} y={y - 128} width={236} height={262} rx={14} fill={cream} stroke={c.activeHi} strokeWidth={7} />{[0, 1, 2].map((i) => { const w = ramp(f, a + 12 + 18 * i, 18, EASE.smooth), ly = y - 76 + 78 * i; return <g key={i}><SvgText x={x - 78} y={ly + 2} size={50} weight={700} fill={c.bg[2]} halo={false} opacity={on(a + 10 + 18 * i, 6)}>{String(i + 1)}</SvgText>{w > 0.01 && <path d={`M ${x - 40} ${ly} h ${(124 - 22 * (i % 2)) * w}`} stroke={c.bg[2]} strokeWidth={15} opacity={0.6} {...ROUND} />}</g>; })}</g>; })()}
        {/* lost: footprints in a circle */}
        {L && lost > 0.01 && <g>{Array.from({ length: Math.min(14, Math.floor((f - L.at) / 8)) }, (_, i) => { const a = (i / 14) * Math.PI * 2; return <Foot key={i} x={gx + 128 * Math.cos(a - 2.4)} y={gy + 2 + 14 * Math.sin(a - 2.4)} a={a - 0.8} s={1.1} color={c.ink2} opacity={0.9} />; })}<SvgText x={cx + 6} y={gy - 276} size={84} weight={700} fill={c.ink} opacity={inOut(f, L.at + 10)}>?</SvgText></g>}
        <Walker x={wx} y={signGround(wx) - 2} s={G.walker} hair="long" tone="b" side={1} arm={0.5 * Math.max(...p.signs.map((s) => bump(f, s.yesAt, 50)))} step={moving ? f / 3.4 : 0} happy={0.8} opacity={on(p.walkAt, 8)} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
