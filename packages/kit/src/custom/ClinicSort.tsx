// ClinicSort: messages fly into a clinic, Claude sorts them into two trays, three examples hang above. Then one polite message comes in; the build works out in which tray it lands.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { SORT, landing, messageText, pileCount, sortFlights, sortWindows, type ClinicSortProps, type Pile } from './exampleModel';
import { Clinic, MiniMsg, MsgCard, Tray, labelTone, pileTop } from './exampleThings';
import { bump, lerp } from './flowShared';
import { Badge, Clerk } from './hotelThings';
import { SkyWindow } from './keyThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => sortWindows(props as unknown as ClinicSortProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const ClinicSort: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ClinicSortProps, f = useCurrentFrame(), c = usePalette(), S = SORT, E = S.ex, B = S.big, C = S.claude, T = S.tray, m = p.message, text = messageText(p), to = landing(p), right = to === m.means;
  const desk = ramp(f, p.sortAt, 20, EASE.out), big = ramp(f, m.at, 20, EASE.out), go = soft(f, m.landAt, S.fall), down = f >= m.landAt + S.fall, count = (k: Pile) => pileCount(p, k, f), dim = 1 - 0.55 * big * (1 - go), out = p.clinic ? 1 - soft(f, p.clinic.until - 4, 18) : 0;
  const typed = m.parts.reduce((n, q, i) => { const from = m.parts.slice(0, i).reduce((a, x) => a + x.text.length + 1, 0); return f >= q.at ? from + q.text.length * ramp(f, q.at, Math.max(12, Math.round(q.text.length * 0.95)), EASE.linear) : n; }, 0);
  const endS = S.small, ex = T.x[to] - (B.w * endS) / 2, ey = pileTop(count(to) + 1) - B.h * endS + 6, ms = lerp(1, endS, go), mx = lerp(B.x, ex, go) + 34 * Math.sin(go * Math.PI * 3) * (1 - go), my = lerp(B.y + 40 * (1 - big), ey, go * go), mark = ramp(f, m.landAt + S.fall - 2, 14, EASE.overshoot), read = p.readAt !== undefined ? ramp(f, p.readAt, 54, EASE.linear) : 0, ask = p.askAt !== undefined ? ramp(f, p.askAt, 16, EASE.overshoot) : 0;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {p.clinic && out > 0.01 && <g opacity={out * ramp(f, p.clinic.at, 20, EASE.out)}><path d="M 96 862 H 1824" stroke={c.ink2} strokeWidth={8} strokeLinecap="round" /><Clinic x={960} base={858} name={p.clinic.name} s={1.18} hot={bump(f, p.clinic.at + 40, 80)} />
          {Array.from({ length: 24 }, (_, i) => { const a = p.clinic!.at + 6 + i * 5, t = (f - a) / 36, left = i % 2 === 0; return t <= 0 || t >= 1 ? null : <MiniMsg key={i} x={lerp(left ? 60 : 1860, 960, EASE.smooth(t))} y={lerp([300, 520, 700, 420, 610][i % 5], 690, t) - 90 * Math.sin(Math.PI * t)} s={lerp(1.5, 0.7, t)} turn={(left ? -16 : 16) * (1 - t)} opacity={Math.min(1, 6 * t, 5 * (1 - t))} loud={i % 4 === 1} />; })}</g>}
        {desk > 0.01 && <g opacity={desk}>
          {p.sky && <SkyWindow x={1236} y={452} w={150} h={210} day={soft(f, p.sky.at, 50)} id="clinicSky" opacity={dim} />}
          <g opacity={dim}><Clerk x={C.x} y={C.y + 30 * (1 - desk)} s={C.s} m={1} look={read > 0 && read < 1 ? lerp(-1.4, 1.4, read) : 0} worry={Math.max(ask, right ? 0 : 0.4 * mark)} /></g>
          {(['urgent', 'normal'] as const).map((k) => <Tray key={k} x={T.x[k]} base={T.base} w={T.w} h={T.h} name={p.trays[k].name} tone={labelTone(c, k)} n={count(k)} size={T.size} hot={Math.max(bump(f, p.trays[k].at, 40), k === to ? bump(f, m.landAt + S.fall - 6, 40) : 0)} k={ramp(f, p.trays[k].at - 8, 16, EASE.out)} />)}
          {sortFlights(p).map((q, i) => { const t = (f - q.at) / S.fly, e = EASE.smooth(Math.min(1, t)); return t <= 0 || t >= 1.35 ? null : <g key={i}>{t < 1 && <MiniMsg x={lerp(C.x, T.x[q.to], e)} y={lerp(C.y + 190, pileTop(count(q.to) + 1), e) - 150 * Math.sin(Math.PI * e)} s={1.25} turn={(q.to === 'urgent' ? -1 : 1) * 14 * Math.sin(Math.PI * e)} loud={q.to === 'urgent'} opacity={Math.min(1, 5 * t)} />}</g>; })}
          {p.tests && (['urgent', 'normal'] as const).map((k) => <Badge key={k} x={T.x[k] + T.w / 2 - 4} y={T.base - T.h} is="ok" k={ramp(f, p.tests!.at + (k === 'urgent' ? S.fly * 2 : S.fly), 14, EASE.overshoot) * (1 - ramp(f, m.at, 12, EASE.out))} r={44} />)}
        </g>}
        {p.examples.map((x, i) => { const k = ramp(f, x.at, 20, EASE.out), X0 = (1920 - 3 * E.w - 2 * E.gap) / 2, turn = x.then ? (f - x.then.at) / 20 : 0, flip = x.then && turn > 0 && turn < 1 ? Math.abs(Math.cos(Math.PI * turn)) : 1, q = x.then && turn >= 0.5 ? x.then : x, xx = X0 + i * (E.w + E.gap), hot = Math.max(read > 0 && read < 1 ? Math.max(0, 1 - Math.abs(read * 3 - i - 0.5) * 1.1) : 0, x.okAt !== undefined ? bump(f, x.okAt, 34) : 0); return <g key={i} opacity={dim}><MsgCard x={xx} y={E.y - 70 * (1 - k)} w={E.w} h={E.h} text={q.text} size={E.size} line={E.line} opacity={k} hot={hot} flip={flip} label={{ text: q.label, k: ramp(f, x.at + 10, 14, EASE.overshoot) }} />{x.okAt !== undefined && <Badge x={xx + 34} y={E.y + E.h - 2} is="ok" k={ramp(f, x.okAt, 14, EASE.overshoot)} r={36} />}</g>; })}
        {big > 0.01 && <g><MsgCard x={mx} y={my} s={ms} w={B.w} h={B.h} text={text} size={B.size} line={B.line} typed={typed} opacity={big} hot={0.5 * (1 - go)} edge={down ? (right ? c.ok : c.fail) : undefined} dash={down && !right} />{mark > 0.01 && !right && <rect x={ex - 9} y={ey - 9} width={B.w * endS + 18} height={B.h * endS + 18} rx={18} fill="none" stroke={c.fail} strokeWidth={6} strokeDasharray="20 14" opacity={Math.min(1, mark)} />}{mark > 0.01 && <Badge x={ex + B.w * endS} y={ey + 6} is={right ? 'ok' : 'fail'} k={mark} r={48} />}</g>}
        {ask > 0.01 && <g opacity={Math.min(1, ask)} transform={`translate(${C.x + 226} ${C.y - 60}) scale(${(0.7 + 0.3 * ask).toFixed(3)}) rotate(${(5 * Math.sin(f / 11)).toFixed(2)})`}><circle r={62} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={7} /><SvgText x={0} y={5} size={86} weight={700} fill={c.activeHi} halo={false}>?</SvgText></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
