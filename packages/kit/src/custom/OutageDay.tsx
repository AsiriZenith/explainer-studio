// OutageDay: Monday morning. One phone large, a thousand small, and under them two rows on one time line: how long the API had a problem, and how long the app had one.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { mixHex } from './color';
import { OUTAGE, clockText, minuteAt, minuteX, outageWindows, chance, type OutageDayProps } from './doorModel';
import { MiniPhone } from './doorThings';
import { Cross, ROUND, bump, inOut } from './flowShared';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => outageWindows(props as unknown as OutageDayProps);

export const OutageDay: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as OutageDayProps, f = useCurrentFrame(), c = usePalette(), P = OUTAGE.phone, G = OUTAGE.grid, A = OUTAGE.axis, L = OUTAGE.lane, on = ramp(f, 0, 18, EASE.out), lk = ramp(f, p.lanesAt, 20, EASE.out), now = minuteAt(p, f, EASE.smooth), started = now >= p.app.from && f >= (p.clock.find((x) => x.min >= p.app.from)?.at ?? 0), trouble = started && now < p.app.to, down = trouble && p.app.is === 'down' ? 1 : 0, slow = trouble && p.app.is === 'slow' ? 1 : 0, hot = (w: 'api' | 'app' | 'phone') => Math.max(0, ...p.pulses.filter((x) => x.what === w).map((x) => bump(f, x.at, 40))), code = p.code, ck = code ? inOut(f, code.at, code.until) : 0, loop = code && f >= code.loopAt ? f - code.loopAt : -1, tries = loop < 0 ? 0 : 1 + Math.floor(loop / 9), px = P.x + P.w / 2, startAt = p.clock.find((x) => x.min >= p.app.from)?.at ?? 0;
  const lane = (y: number, name: string, from: number, to: number, kind: 'down' | 'slow', label: OutageDayProps['api']['label'] | undefined, h: number) => { const end = Math.max(from, Math.min(to, now)), x0 = minuteX(A.from), xn = minuteX(now), a = minuteX(from), b = minuteX(end), show = started && end > from, edge = kind === 'down' ? c.fail : c.ink2, k = label ? ramp(f, label.at, 16, EASE.out) : 0; return (
    <g opacity={lk}><SvgText x={x0} y={y - 32} size={40} weight={700} anchor="start" fill={c.ink} halo={false}>{name}</SvgText><rect x={x0} y={y} width={A.w} height={L.h} rx={16} fill={c.soft} opacity={0.55} /><rect x={x0} y={y} width={Math.max(0, xn - x0)} height={L.h} rx={16} fill={mixHex(c.active, c.bg[2], 0.35)} />
      {show && <><rect x={a} y={y - 6 * h} width={Math.max(4, b - a)} height={L.h + 12 * h} rx={10} fill={kind === 'down' ? mixHex(c.bg[2], c.fail, 0.42 + 0.2 * h) : mixHex(c.bg[2], c.ink2, 0.55)} stroke={edge} strokeWidth={5} strokeDasharray={kind === 'down' ? '15 11' : undefined} />{kind === 'down' && b - a > 60 && Array.from({ length: Math.floor((b - a) / 96) }, (_, i) => <Cross key={i} x={a + 50 + i * 96} y={y + L.h / 2} s={0.8} w={7} />)}</>}
      {label && k > 0.01 && <SvgText x={Math.max(a - 4, x0 + interWidth(name, 40, 700) + 44)} y={y - 32} size={42} weight={700} anchor="start" fill={kind === 'down' ? mixHex(c.fail, c.ink, 0.35) : c.ink} opacity={k} halo={false}>{label.text}</SvgText>}</g>); };
  const ph = hot('phone');
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on}><rect x={P.x} y={P.y} width={P.w} height={P.h} rx={52} fill={c.surface} stroke={down ? mixHex(c.fail, c.ink, 0.15) : mixHex(c.ink, c.activeHi, ph)} strokeWidth={9 + 3 * ph} /><path d={`M ${px - 44} ${P.y + 34} h 88`} stroke={c.ink2} strokeWidth={10} strokeLinecap="round" />
          <SvgText x={P.x + 44} y={P.y + 96} size={44} weight={700} anchor="start" fill={c.ink} halo={false}>{p.title}</SvgText><SvgText x={px} y={P.y + P.h - 74} size={76} weight={700} fill={c.ink} halo={false}>{clockText(now)}</SvgText>
          {down ? <g opacity={ramp(f, startAt, 12, EASE.out)}><rect x={P.x + 36} y={P.y + 150} width={P.w - 72} height={380} rx={28} fill={mixHex(c.surface, c.fail, 0.16)} stroke={c.fail} strokeWidth={6} strokeDasharray="20 14" /><Cross x={px} y={P.y + 286} s={4.4} w={20} /><SvgText x={px} y={P.y + 440} size={56} weight={700} fill={c.ink} halo={false}>Error</SvgText></g>
            : slow ? <g><rect x={P.x + 36} y={P.y + 150} width={P.w - 72} height={380} rx={28} fill={c.soft} /><path d={`M ${px} ${P.y + 240} a 74 74 0 1 1 -70 50`} fill="none" stroke={c.activeHi} strokeWidth={18} strokeLinecap="round" transform={`rotate(${(f * 7) % 360} ${px} ${P.y + 314})`} /><SvgText x={px} y={P.y + 460} size={50} weight={700} fill={c.ink} halo={false}>loading …</SvgText></g>
              : <g {...ROUND}><rect x={P.x + 36} y={P.y + 150} width={P.w - 72} height={190} rx={28} fill={c.activeSoft} stroke={c.active} strokeWidth={5} /><path d={`M ${px - 26} ${P.y + 202} l 58 42 l -58 42 z`} fill={c.active} stroke={c.active} strokeWidth={10} /><path d={`M ${P.x + 44} ${P.y + 396} h 250 M ${P.x + 44} ${P.y + 446} h 300 M ${P.x + 44} ${P.y + 496} h 190`} stroke={c.ink2} strokeWidth={14} /></g>}</g>
        {ck < 0.99 && <g opacity={1 - ck}><SvgText x={G.x} y={G.y - 42} size={42} weight={700} anchor="start" fill={c.ink} opacity={ramp(f, p.people.at, 14, EASE.out)} halo={false}>{`${p.people.count.toLocaleString('en-US')} people`}</SvgText><SvgText x={G.x + 1160} y={G.y - 42} size={36} weight={600} anchor="end" fill={c.ink2} opacity={ramp(f, p.people.at + 10, 14, EASE.out)} halo={false}>{`1 phone = ${p.people.count / G.n} people`}</SvgText>
          {Array.from({ length: G.n }, (_, i) => { const col = i % G.cols, row = Math.floor(i / G.cols), late = 18 * chance(i, 5), bad = trouble && f >= startAt + late; return <MiniPhone key={i} x={G.x + col * G.dx} y={G.y + row * G.dy} w={G.w} h={G.h} fail={bad && down ? 1 : 0} wait={bad && slow ? 1 : 0} f={f + 5 * i} k={ramp(f, p.people.at + 0.6 * i, 14, EASE.out)} />; })}</g>}
        {code && ck > 0.01 && (() => { const C = OUTAGE.code, rx = C.x + C.w - 150, ry = C.y + C.h / 2 - 24; return <g opacity={ck} transform={`translate(0 ${((1 - ck) * 20).toFixed(2)})`}><rect x={C.x} y={C.y} width={C.w} height={C.h} rx={28} fill={c.surface} stroke={loop >= 0 ? c.active : c.structure} strokeWidth={6} />{code.lines.map((l, i) => <text key={i} x={C.x + 48} y={C.y + C.h / 2 + (i - (code.lines.length - 1) / 2) * 76} fontSize={C.size} fontWeight={600} fontFamily="JetBrains Mono" dominantBaseline="central" fill={i === code.lines.length - 1 && loop >= 0 ? c.activeHi : c.ink} style={{ whiteSpace: 'pre' }}>{l}</text>)}
          <g transform={`rotate(${loop >= 0 ? (loop * 12) % 360 : 0} ${rx} ${ry})`} fill="none" stroke={loop >= 0 ? c.activeHi : c.ink2} strokeWidth={14} {...ROUND}><path d={`M ${rx + 62} ${ry - 26} A 68 68 0 1 0 ${rx + 67} ${ry + 14}`} /><path d={`M ${rx + 68} ${ry - 62} L ${rx + 63} ${ry - 24} L ${rx + 26} ${ry - 32}`} /></g>{tries > 0 && <SvgText x={rx} y={C.y + C.h - 44} size={44} weight={700} fill={c.ink} halo={false}>{`try ${tries}`}</SvgText>}</g>; })()}
        {lane(L.api, p.api.name, p.api.from, p.api.to, 'down', p.api.label, hot('api'))}{lane(L.app, p.app.name, p.app.from, p.app.to, p.app.is, p.app.label, hot('app'))}
        <g opacity={lk}>{[0, 5, 10, 15, 20].map((m) => <g key={m}><path d={`M ${minuteX(m)} ${L.app + L.h + 12} v 14`} stroke={c.ink2} strokeWidth={5} strokeLinecap="round" /><SvgText x={minuteX(m)} y={OUTAGE.ticks + 16} size={38} weight={600} fill={c.ink2} halo={false}>{clockText(m)}</SvgText></g>)}<path d={`M ${minuteX(now)} ${L.api - 8} v ${L.h + 16} M ${minuteX(now)} ${L.app - 8} v ${L.h + 16}`} stroke={c.ink} strokeWidth={6} strokeLinecap="round" /></g>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
