// ThreeBoxes: three boxes: code, settings, secrets. Every card falls into its own box; the build refuses a secret in the wrong one. Then a phone opens and shows why no key may be shipped.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { Key } from './bankThings';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { ROUND, bump, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { BOXES, boxWindows, placed, type BoxKind, type ThreeBoxesProps } from './keyModel';
import { PlaceSign } from './keyThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => boxWindows(props as unknown as ThreeBoxesProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const ThreeBoxes: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ThreeBoxesProps, f = useCurrentFrame(), c = usePalette();
  const B = BOXES, T = B.tile, O = B.top, P = B.phone, U = B.user, out = soft(f, p.phone.at - 6, 22), pk = ramp(f, p.phone.at + 4, 24, EASE.out), open = soft(f, p.phone.openAt, 24), fall = ramp(f, p.phone.fallAt, 30, EASE.smooth), lock = ramp(f, p.lockAt, 18, EASE.overshoot), idx = (k: BoxKind) => Math.max(0, p.boxes.findIndex((b) => b.kind === k)), secret = B.x[idx('secret')], setting = B.x[idx('setting')], codeX = B.x[idx('code')], away = p.never.length ? soft(f, p.never[0].at - 24, 18) : 0;
  const slot = (kind: BoxKind, i: number) => { const n = p.items.filter((x) => x.box === kind).length; return T.y + (3 - n + i) * T.step; };
  const lockSign = (x: number, y: number, s: number, k: number) => <g opacity={Math.min(1, k)} transform={`translate(${x} ${y}) scale(${(s * k).toFixed(3)})`} {...ROUND}><path d="M -24 -10 V -34 a 24 24 0 0 1 48 0 V -10" fill="none" stroke={c.activeHi} strokeWidth={10} /><rect x={-40} y={-12} width={80} height={62} rx={12} fill={c.activeSoft} stroke={c.activeHi} strokeWidth={7} /><path d="M 0 10 v 16" stroke={c.activeHi} strokeWidth={10} /></g>;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {out < 0.99 && <g opacity={1 - out}>
          <g opacity={1 - 0.88 * away}>{p.boxes.map((b, i) => { const k = ramp(f, b.at, 22, EASE.out), hot = Math.max(bump(f, b.at, 50), ...b.pulses.map((a) => bump(f, a, 46)), ...p.items.filter((x) => x.box === b.kind).map((x) => bump(f, x.at + B.fly - 6, 26))), x = B.x[i], y = B.front.y, wait = 0.32 + 0.68 * k, edge = mixHex(mixHex(c.structure, c.bg[2], 0.4 * (1 - k)), c.activeHi, hot), gk = ramp(f, b.gist.at, 16, EASE.out); return (
            <g key={b.kind} opacity={wait}><path d={`M ${x + 16} ${y + 10} V ${B.back} H ${x + B.w - 16} V ${y + 10} Z`} fill={mixHex(c.bg[2], c.structure, 0.14)} stroke={mixHex(edge, c.bg[2], 0.4)} strokeWidth={5} strokeLinejoin="round" />
              {p.items.map((it, j) => ({ it, j })).filter(({ it }) => it.box === b.kind).map(({ it }, q) => { const t = ramp(f, it.at, B.fly, EASE.smooth), sw = it.then ? soft(f, it.then.at, 18) : 0, ty = lerp(196, slot(b.kind, q), t), tx = x + (B.w - T.w) / 2; return t <= 0.01 ? null : <g key={q} opacity={Math.min(1, 4 * t)}><rect x={tx} y={ty} width={T.w} height={T.h} rx={18} fill={mixHex(c.surface, c.activeSoft, Math.max(bump(f, it.at + 10, 40), ...p.places.filter((z) => z.sets && placed([z], it.text, z.at) !== it.text).map((z) => bump(f, z.at, 40)), it.then ? bump(f, it.then.at, 50) : 0))} stroke={it.kind === 'secret' ? c.active : it.kind === 'setting' ? mixHex(c.structure, c.activeHi, it.then ? bump(f, it.then.at, 50) : 0) : c.structure} strokeWidth={5} />
                {it.icon === 'key' ? <Key x={tx + 62} y={ty + T.h / 2} s={0.52} turn={-10} /> : it.icon === 'password' ? <g stroke={c.active} strokeWidth={13} strokeLinecap="round">{[0, 1, 2].map((d) => <path key={d} d={`M ${tx + 40 + d * 24} ${ty + T.h / 2} v .1`} />)}</g> : null}
                <SvgText x={tx + T.w / 2 + (it.icon ? 44 : 0)} y={ty + T.h / 2 + 2 - 14 * sw} size={T.size} weight={600} mono fill={c.ink} opacity={1 - sw} halo={false}>{placed(p.places, it.text, f)}</SvgText>{it.then && sw > 0.01 && <SvgText x={tx + T.w / 2} y={ty + T.h / 2 + 2 + 14 * (1 - sw)} size={T.size} weight={700} mono fill={c.activeHi} opacity={sw} halo={false}>{it.then.text}</SvgText>}</g>; })}
              <rect x={x} y={y} width={B.w} height={B.front.h} rx={22} fill={mixHex(mixHex(c.structure, c.bg[2], 0.6), c.activeSoft, 0.6 * hot)} stroke={edge} strokeWidth={6 + 3 * hot} /><SvgText x={x + B.w / 2} y={y + (gk > 0.01 ? lerp(112, 82, gk) : 112)} size={B.name} weight={700} fill={c.ink} halo={false}>{b.name}</SvgText><SvgText x={x + B.w / 2} y={y + 160} size={B.gist} weight={600} fill={c.ink2} opacity={gk} halo={false}>{b.gist.text}</SvgText></g>); })}</g>
          {(() => { const end = p.boxes[0].at, t = Math.min(1, Math.max(0, f / Math.max(1, end - 10))), k = ramp(f, 0, 16, EASE.out) * (1 - ramp(f, end - 12, 14, EASE.swift)), x = B.x[1] + B.w / 2 - Math.cos(2 * Math.PI * t) * 590; return k <= 0.01 ? null : <g opacity={k}><Key x={x} y={236 + 8 * Math.sin(f / 10)} s={1.35} hot={0.6} turn={-12} /><SvgText x={x + 136} y={214 + 8 * Math.sin(f / 10)} size={84} weight={700} fill={c.activeHi} halo={false}>?</SvgText></g>; })()}
          {lock * (1 - away) > 0.01 && lockSign(secret + B.w - 74, B.front.y + 74, 0.95, lock * (1 - away))}
          {(() => { const k = ramp(f, p.seenAt, 16, EASE.out) * (1 - ramp(f, p.boxes[1]?.at ?? 9e9, 14, EASE.out)); return k <= 0.01 ? null : <g opacity={k}><PlaceSign x={codeX + B.w / 2} y={O.y + 66} icon="eye" s={1.5} color={c.activeHi} /></g>; })()}
          {p.places.map((q, i) => { const k = ramp(f, q.at, 16, EASE.out) * (1 - away), x = setting + (B.w - 3 * B.place.w - 2 * B.place.gap) / 2 + i * (B.place.w + B.place.gap), hot = bump(f, q.at, 50); return k <= 0.01 ? null : <g key={i} opacity={k} transform={`translate(0 ${((1 - k) * -20).toFixed(2)})`}><rect x={x} y={O.y} width={B.place.w} height={O.h + 12} rx={18} fill={mixHex(c.surface, c.activeSoft, hot)} stroke={mixHex(c.structure, c.activeHi, hot)} strokeWidth={5} /><PlaceSign x={x + B.place.w / 2} y={O.y + 54} icon={(['laptop', 'test', 'real'] as const)[i]} s={0.96} /><SvgText x={x + B.place.w / 2} y={O.y + 120} size={B.place.size} weight={700} fill={c.ink} halo={false}>{q.name}</SvgText></g>; })}
          {p.never.map((q, i) => { const k = ramp(f, q.at - 16, 16, EASE.out), no = ramp(f, q.at + 14, 12, EASE.out), x = B.x[i], V = B.never; return k <= 0.01 ? null : <g key={i} opacity={k} transform={`translate(0 ${((1 - k) * 40).toFixed(2)})`}><rect x={x} y={V.y} width={B.w} height={V.h} rx={28} fill={mixHex(c.surface, c.fail, 0.16 * no)} stroke={no > 0.4 ? c.fail : c.structure} strokeWidth={7} strokeDasharray={no > 0.4 ? '22 15' : undefined} /><Key x={x + B.w / 2 - 12} y={V.y + 128} s={1.5} turn={-12} color={no > 0.5 ? c.ink3 : undefined} hot={k * (1 - no)} /><SvgText x={x + B.w / 2} y={V.y + V.h - 74} size={V.size} weight={700} fill={c.ink} halo={false}>{q.name}</SvgText><Badge x={x + B.w - 14} y={V.y + 14} is="fail" k={no} r={44} /></g>; })}
        </g>}
        {pk > 0.01 && (() => { const k = lerp(1, -0.46, open), kx = lerp(P.x + P.w * 0.56, U.x - 178 * U.s, fall), ky = lerp(P.y + 372, 862 - (404 - 118) * U.s - 8, fall) + 60 * Math.sin(Math.PI * fall); return <g opacity={pk} transform={`translate(0 ${((1 - pk) * 40).toFixed(2)})`}>
          <path d="M 260 862 H 1660" stroke={c.ink2} strokeWidth={7} strokeLinecap="round" /><rect x={P.x} y={P.y} width={P.w} height={P.h} rx={44} fill={c.bg[2]} stroke={fall > 0.05 ? c.fail : c.ink} strokeWidth={9} strokeDasharray={fall > 0.05 ? '24 16' : undefined} />
          {[0.62, 0.8, 0.5, 0.7].map((w, i) => <path key={i} d={`M ${P.x + 48} ${P.y + 92 + i * 52} h ${(P.w - 110) * w}`} stroke={c.structure} strokeWidth={15} strokeLinecap="round" />)}{[0.7, 0.5, 0.76].map((w, i) => <path key={i} d={`M ${P.x + 48} ${P.y + 490 + i * 52} h ${(P.w - 110) * w}`} stroke={c.structure} strokeWidth={15} strokeLinecap="round" />)}<rect x={P.x + 36} y={P.y + 312} width={P.w - 72} height={122} rx={16} fill="none" stroke={fall > 0.05 ? c.fail : c.active} strokeWidth={5} strokeDasharray="16 12" />
          <g transform={`translate(${P.x} ${P.y}) skewY(${(-7 * open).toFixed(2)}) scale(${(Math.abs(k) < 0.02 ? 0.02 : k).toFixed(4)} 1)`}><rect width={P.w} height={P.h} rx={44} fill={mixHex(c.structure, c.bg[2], 0.55)} stroke={c.ink} strokeWidth={9} /><rect x={30} y={70} width={P.w - 60} height={P.h - 150} rx={18} fill={c.surface} /><path d={`M ${P.w / 2 - 34} 38 h 68`} stroke={c.ink2} strokeWidth={9} strokeLinecap="round" /><circle cx={P.w / 2} cy={P.h - 40} r={17} fill="none" stroke={c.ink2} strokeWidth={6} /><g opacity={1 - open}><rect x={58} y={110} width={190} height={74} rx={24} fill={c.activeSoft} /><rect x={112} y={212} width={190} height={74} rx={24} fill={c.soft} /><rect x={58} y={314} width={220} height={74} rx={24} fill={c.activeSoft} /></g></g>
          <Walker x={U.x + (1 - pk) * 90} y={862} s={U.s} hair="long" tone="b" side={-1} arm={fall} happy={0.6} /><SvgText x={U.x + 250} y={560} size={52} weight={700} fill={c.ink} opacity={1} halo={false}>{p.phone.user}</SvgText>
          <Key x={kx} y={ky} s={lerp(1.15, 1.02, fall)} opacity={ramp(f, p.phone.openAt + 8, 12, EASE.out)} hot={Math.max(bump(f, p.phone.fallAt, 60), 0.3)} turn={lerp(-8, -390, fall)} /><Badge x={P.x + P.w + 6} y={P.y + 6} is="fail" k={ramp(f, p.phone.fallAt + 18, 14, EASE.out)} r={46} /></g>; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
