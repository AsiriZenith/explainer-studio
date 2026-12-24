// WhoDoes: Claude left, your code right. Every question appears in the middle and flies to the one who has to answer it.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { WHO, whoWindows, type DutySide, type WhoDoesProps } from './bankModel';
import { CodeBot, DutySign } from './bankThings';
import { mixHex } from './color';
import { bump, lerp } from './flowShared';
import { Clerk } from './hotelThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => whoWindows(props as unknown as WhoDoesProps);

export const WhoDoes: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as WhoDoesProps, f = useCurrentFrame(), c = usePalette(), H = WHO.head, C = WHO.card;
  const side = (s: DutySide, i: 0 | 1) => {
    const x = WHO.x[i], k = ramp(f, s.at, 22, EASE.out), hot = Math.max(0, ...s.pulses.map((a) => bump(f, a, 50))), g = ramp(f, s.gist.at, 16, EASE.out), edge = i ? c.active : c.claude, fy = H.y + 100 - 8 * hot;
    return <g key={i}><g opacity={k} transform={`translate(0 ${((1 - k) * 30).toFixed(2)})`}><rect x={x} y={H.y} width={WHO.w} height={H.h} rx={28} fill={i ? mixHex(c.surface, c.activeSoft, 0.35 + 0.5 * hot) : mixHex(c.surface, c.claudeSoft, 0.5 + 0.5 * hot)} stroke={edge} strokeWidth={6 + 3 * hot} />
      <clipPath id={`who${i}`}><rect x={x} y={H.y - 20} width={WHO.w} height={H.h + 17} rx={26} /></clipPath><g clipPath={`url(#who${i})`}>{i ? <CodeBot x={x + H.figure} y={fy} s={0.74} hot={hot} /> : <Clerk x={x + H.figure} y={fy} s={0.74} m={1} />}</g><SvgText x={x + 264} y={H.y + 84} size={H.name} weight={700} anchor="start" fill={i ? c.activeHi : c.claudeText} halo={false}>{s.name}</SvgText><SvgText x={x + 264} y={H.y + 158} size={H.gist} weight={600} anchor="start" fill={c.ink} opacity={g} halo={false}>{s.gist.text}</SvgText></g>
      {s.items.map((q, j) => <rect key={`slot${j}`} x={x} y={C.y + j * C.step} width={WHO.w} height={C.h} rx={24} fill={mixHex(c.bg[2], c.structure, 0.07)} stroke={mixHex(c.structure, c.bg[2], 0.5)} strokeWidth={4} strokeDasharray="16 14" opacity={ramp(f, s.at + 8 + 4 * j, 18, EASE.out)} />)}
      {s.items.map((q, j) => { const u = ramp(f, q.at, 10, EASE.out), m = ramp(f, q.at + 8, WHO.fly - 8, EASE.smooth), tx = x + WHO.w / 2, ty = C.y + j * C.step + C.h / 2, cx = lerp(WHO.from.x, tx, m), cy = lerp(C.y + C.h / 2 + 60, ty, m), sc = lerp(1.08, 1, m) * (0.8 + 0.2 * u); return u <= 0.01 ? null : <g key={j} opacity={u} transform={`translate(${cx.toFixed(2)} ${cy.toFixed(2)}) scale(${sc.toFixed(4)})`}><rect x={-WHO.w / 2} y={-C.h / 2} width={WHO.w} height={C.h} rx={24} fill={mixHex(c.surface, edge, 0.07 + 0.12 * bump(f, q.at, 50))} stroke={mixHex(c.structure, edge, m)} strokeWidth={5} /><DutySign x={-WHO.w / 2 + 74} y={0} icon={q.icon} s={0.95} color={i ? c.activeHi : c.claude} /><SvgText x={-WHO.w / 2 + C.textX} y={2} size={C.size} weight={700} anchor="start" fill={c.ink} halo={false}>{q.text}</SvgText></g>; })}</g>;
  };
  return <><svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>{side(p.claude, 0)}{side(p.app, 1)}</svg><Band tags={p.tags} chips={p.chips} f={f} /></>;
};
