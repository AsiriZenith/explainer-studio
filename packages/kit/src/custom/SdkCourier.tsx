// SdkCourier: your app calls once, a courier (the SDK) goes to the door, waits and knocks again, and brings back one reply. Beside it the tries are counted; later the number of retries is changed in the code.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { COURIER, clamp01, courierWindows, courierX, doorX, type SdkCourierProps } from './doorModel';
import { Bakery, Knock, SignText, Walker } from './doorThings';
import { Check, Cross, ROUND, bump, inOut, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => courierWindows(props as unknown as SdkCourierProps);

export const SdkCourier: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as SdkCourierProps, f = useCurrentFrame(), c = usePalette(), C = COURIER, A = C.app, P = C.panel, H = C.house, ak = ramp(f, p.app.at, 20, EASE.out), ck = ramp(f, p.courier.at, 22, EASE.out), x = courierX(p, f, EASE.smooth), moving = Math.abs(courierX(p, f + 1, EASE.smooth) - x) > 0.8, last = p.tries[p.tries.length - 1], got = f >= last.knock + 16, home = ramp(f, p.backAt + 34, 20, EASE.smooth), arm = Math.max(0, ...p.tries.map((t) => bump(f, t.knock - 6, 20))), wait = p.tries.find((t) => t.wait && f >= t.wait.at && f < t.wait.until + 8)?.wait, m = p.more, mk = m ? ramp(f, m.at, 18, EASE.out) : 0, nk = m ? ramp(f, m.countAt, 20, EASE.out) : 0, slots = m ? m.retries + 1 : p.tries.length, dx = H.x + doorX(true);
  const letter = (lx: number, ly: number, s: number, o: number) => <g opacity={o} transform={`translate(${lx.toFixed(2)} ${ly.toFixed(2)}) scale(${s})`} {...ROUND}><rect x={-62} y={-42} width={124} height={84} rx={12} fill={c.claudeSoft} stroke={c.claude} strokeWidth={7} /><path d="M -36 -14 H 36 M -36 12 H 14" stroke={c.claude} strokeWidth={8} /></g>;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M 96 ${C.ground} H 1824`} stroke={c.ink2} strokeWidth={6} strokeLinecap="round" opacity={ak} />
        <Bakery flip x={H.x} y={H.y} opacity={ak} sign={<SignText name={p.sign} />} open={Math.max(0, ...p.tries.map((t) => inOut(f, t.knock + 2, t.is === 'fail' ? t.knock + 34 : p.backAt + 30)))} happy={got ? 0.8 : 0.3} hot={arm} loaves={got ? 6 : 3} />
        {ak > 0.01 && <g opacity={ak}><rect x={A.x} y={A.y} width={A.w} height={A.h} rx={24} fill={c.surface} stroke={mixHex(c.structure, c.active, bump(f, p.call.at, 50))} strokeWidth={7} /><path d={`M ${A.x} ${A.y + 52} h ${A.w} M ${A.x + 26} ${A.y + 27} v 1 M ${A.x + 52} ${A.y + 27} v 1 M ${A.x + 78} ${A.y + 27} v 1`} stroke={c.structure} strokeWidth={9} strokeLinecap="round" />
          {home < 0.5 ? <g opacity={1 - 2 * home}>{f >= p.call.at ? <g fill={c.ink2}>{[0, 1, 2].map((i) => <circle key={i} cx={A.x + A.w / 2 + (i - 1) * 46} cy={A.y + 150 - 14 * Math.max(0, Math.sin(f / 7 - i * 0.9))} r={13} />)}</g> : <path d={`M ${A.x + 44} ${A.y + 104} h 200 M ${A.x + 44} ${A.y + 150} h 150 M ${A.x + 44} ${A.y + 196} h 180`} stroke={c.ink2} strokeWidth={13} strokeLinecap="round" />}</g> : <Badge x={A.x + A.w - 6} y={A.y + 4} is="ok" k={home} r={40} />}
          <SvgText x={A.x + A.w / 2} y={A.y + A.h + 44} size={46} weight={700} fill={c.ink} halo={false}>{p.app.name}</SvgText><SvgText x={A.x + A.w / 2} y={A.y - 44} size={50} weight={700} fill={c.activeHi} opacity={ramp(f, p.call.at, 16, EASE.out)} halo={false}>{p.call.text}</SvgText></g>}
        {(() => { const k = ramp(f, p.triesLabel.at, 18, EASE.out), gap = Math.min(110, (P.w - 60) / slots), n = p.tries.length; return k <= 0.01 ? null : <g opacity={k}><SvgText x={P.x + P.w / 2} y={P.y + (m ? 150 : 40)} size={40} weight={700} fill={nk > 0.5 ? c.activeHi : c.ink2} halo={false}>{m && nk > 0.5 ? `1 try + ${m.retries} retries` : p.triesLabel.text}</SvgText>{Array.from({ length: slots }, (_, i) => { const t = p.tries[i], extra = i >= n, o = extra ? nk : 1, at = lerp(P.x + P.w / 2 + (i - (n - 1) / 2) * 110, P.x + P.w / 2 + (i - (slots - 1) / 2) * gap, nk), y = P.y + (m ? 220 : 116), state = t && f >= t.knock + 14 ? t.is : undefined, hot = extra ? bump(f, m!.countAt, 40) : t ? inOut(f, t.go, t.knock + 14) : 0; return o <= 0.01 ? null : <g key={i} opacity={o} transform={`translate(${at.toFixed(2)} ${y})`}><circle r={40} fill={mixHex(c.surface, c.active, 0.3 * hot)} stroke={state === 'ok' ? c.ok : state === 'fail' ? c.fail : mixHex(c.structure, c.activeHi, hot)} strokeWidth={6} strokeDasharray={state === 'fail' ? '13 10' : undefined} />{state === 'ok' ? <Check x={0} y={2} s={1.1} w={9} /> : state === 'fail' ? <Cross x={0} y={0} s={1.1} w={9} /> : <SvgText x={0} y={2} size={42} weight={700} fill={c.ink} halo={false}>{i + 1}</SvgText>}</g>; })}</g>; })()}
        {m && mk > 0.01 && (() => { const wd = m.code.length * 44 * 0.6 + 70; return <g opacity={mk} transform={`translate(0 ${((1 - mk) * -24).toFixed(2)})`}><rect x={96} y={150} width={wd} height={92} rx={20} fill={c.surface} stroke={c.active} strokeWidth={6} /><SvgText x={130} y={197} size={44} weight={600} mono anchor="start" fill={c.code.string} halo={false}>{m.code}</SvgText></g>; })()}
        {p.tries.map((t, i) => <Knock key={i} x={dx - 106} y={H.y + 470} t={(f - t.knock) / 24} dir={-1} />)}
        {ck > 0.01 && <Walker x={x} y={C.ground} s={C.s} hair="short" tone="a" cap={p.courier.name} side={got ? -1 : 1} arm={got ? 0 : arm} step={moving ? f / 3 : 0} happy={got ? 1 : 0.55} opacity={ck} />}
        {got && home < 0.99 && letter(lerp(x - 96, A.x + A.w / 2, home), lerp(C.ground - 120, A.y + 152, home), 1, ramp(f, last.knock + 16, 12, EASE.out))}{home >= 0.99 && letter(A.x + A.w / 2, A.y + 152, 1.25, 1)}
        {p.tries.map((t, i) => { if (!t.code) return null; const k = inOut(f, t.knock + 6, t.wait ? t.wait.at + 4 : t.knock + 50); return k <= 0.01 ? null : <g key={`c${i}`} opacity={k} transform={`translate(${lerp(dx, C.door - 94, k).toFixed(2)} 418)`}><rect x={-84} y={-48} width={168} height={96} rx={18} fill={mixHex(c.surface, c.fail, 0.24)} stroke={c.fail} strokeWidth={6} strokeDasharray="14 10" /><SvgText x={0} y={2} size={60} weight={700} mono fill={c.ink} halo={false}>{t.code}</SvgText></g>; })}
        {wait && (() => { const k = inOut(f, wait.at, wait.until - 4), u = clamp01((f - wait.at - 6) / Math.max(1, wait.until - wait.at - 12)), left = Math.ceil(wait.seconds * (1 - u)), cx = C.wait + 172, cy = 500, r = 54, a = 2 * Math.PI * u; return <g opacity={k}><circle cx={cx} cy={cy} r={r} fill={c.bg[2]} stroke={c.ink2} strokeWidth={7} /><path d={`M ${cx} ${cy} L ${cx} ${cy - r + 8} A ${r - 8} ${r - 8} 0 ${u > 0.5 ? 1 : 0} 1 ${(cx + (r - 8) * Math.sin(a)).toFixed(2)} ${(cy - (r - 8) * Math.cos(a)).toFixed(2)} Z`} fill={c.active} opacity={0.75} /><SvgText x={cx} y={cy + 2} size={46} weight={700} fill={c.ink} >{Math.max(0, left)}</SvgText>{wait.text && <g><SvgText x={cx - 88} y={cy + 92} size={38} weight={700} mono anchor="start" fill={c.activeHi}>{wait.text}</SvgText></g>}</g>; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
