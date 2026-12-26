// TraceLens: the trace of the hotel, four lines. A lens goes to line 2 and shows the wrong year; the empty list and the friendly guess follow from it; the parcel van stops at line 2. Then the prompt gets the date, and every line after it comes out right.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Bubble, Clerk } from './hotelThings';
import { LENS, lensWindows, type TraceLensProps } from './traceModel';
import { EmptyCrate, ParcelVan, TraceLine } from './traceThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => lensWindows(props as unknown as TraceLensProps);

export const TraceLens: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as TraceLensProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len), sm = (at: number, len = 26) => ramp(f, at, len, EASE.smooth);
  const L = LENS, S = L.side, cream = creamOf(c), cx = S.x + S.w / 2, y = (i: number) => L.y + L.step * i, fixed = on(p.fixAt), wrong = on(p.lens.showAt) * (1 - fixed), lens = on(p.lens.at) * (1 - on(p.lines[2].at - 14, 14)), gw = interWidth(p.guess.text, 46, 700) + 70, van = sm(p.firstAt, 40), gone = on(p.whyAt - 6), land = sm(p.date.landAt, 24), card = on(p.date.at), show = on(p.whyAt), why = on(p.whyAt + 20) * (1 - land), dw = interWidth(p.date.text, 50, 700) + 70, sheet = { x: S.x + 6, y: 520, w: S.w - 12, h: 340 };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {/* the way through the four lines */}
        <path d={[0, 1, 2].map((i) => `M ${L.x + 52} ${y(i) + L.h + 4} V ${y(i + 1) - 4}`).join(' ')} stroke={c.structure} strokeWidth={8} opacity={0.6 * on(p.at)} {...ROUND} />
        {p.lines.map((l, i) => { const later = 14 * Math.max(0, i - 1), k = l.then ? on(p.fixAt + later) : 0, o = on(p.at + 4 * i) * 0.3 + 0.7 * on(l.at), mono = l.kind === 'call' || l.kind === 'result', bad = i === 1 ? wrong : 0, ok = l.then ? k : 0, t = k > 0.5 && l.then ? l.then : l.text, seen = f >= l.at; return <g key={i}><TraceLine x={L.x} y={y(i)} w={L.w} h={L.h} no={i + 1} kind={l.kind} opacity={o} hot={Math.max(hot(l.at, 60), i === 1 ? hot(p.firstAt, 90) : 0, i === 2 ? hot(p.emptyAt, 50) : 0)} bad={bad} ok={ok}>
          {seen && <SvgText x={L.x + 196} y={y(i) + L.h / 2 + 2} size={L.size} weight={700} mono={mono} anchor="start" opacity={on(l.at) * (1 - 0.8 * (l.then ? bump(f, p.fixAt + later, 14) : 0))} halo={false}>{t}</SvgText>}</TraceLine><Badge x={L.x + L.w - 64} y={y(i) + L.h / 2} is={bad > 0.4 ? 'fail' : 'ok'} k={i === 0 ? on(l.at + 40) : i === 1 && bad > 0.4 ? bad : ok} r={38} />{i === 2 && <EmptyCrate x={L.x + L.w - 230} y={y(2) + L.h / 2 - 16} s={0.38} open={sm(p.emptyAt - 8, 20)} opacity={on(p.emptyAt - 10) * (1 - k)} />}</g>; })}
        {/* the van of the wrong road stops at line 2 */}
        <ParcelVan x={lerp(2160, L.x + L.w + 190, van)} y={y(1) + L.h + 4} s={0.78} dir={-1} turn={-700 * van} opacity={(van > 0 ? 1 : 0) * (1 - gone)} />
        {/* the agent, its guess, its prompt */}
        <g opacity={on(p.at + 6) * (1 - on(p.firstAt - 6)) + show}><Clerk x={cx} y={show > 0.5 ? 300 : 560} s={show > 0.5 ? 0.76 : 1.05} m={1} look={-0.9} worry={on(p.lines[2].at + 10) * (1 - fixed)} /></g>
        <Bubble x={cx} y={306} w={gw} h={100} k={inOut(f, p.guess.at, p.firstAt - 8)} lines={[p.guess.text]} size={46} line={56} by="claude" tail={{ x: cx, y: 404 }} />
        {show > 0.01 && <g opacity={show} {...ROUND}><rect x={sheet.x} y={sheet.y} width={sheet.w} height={sheet.h} rx={20} fill={cream} stroke={mixHex(c.structure, c.activeHi, Math.max(hot(p.whyAt, 50), land * 0.8))} strokeWidth={8} /><SvgText x={sheet.x + 34} y={sheet.y + 48} size={44} weight={750} anchor="start" fill={c.bg[2]} halo={false}>{p.prompt}</SvgText><path d={`M ${sheet.x + 34} ${sheet.y + 106} h 400 M ${sheet.x + 34} ${sheet.y + 142} h 330 M ${sheet.x + 34} ${sheet.y + 178} h 370`} stroke={mixHex(cream, c.structure, 0.6)} strokeWidth={15} /><rect x={sheet.x + 26} y={sheet.y + 214} width={sheet.w - 52} height={98} rx={14} fill={mixHex(cream, c.structure, 0.2)} stroke={mixHex(c.structure, c.fail, why)} strokeWidth={6} strokeDasharray="18 13" /><SvgText x={cx} y={sheet.y + 264} size={64} weight={800} fill={mixHex(c.fail, c.bg[2], 0.25)} opacity={why * (1 - card)} halo={false}>?</SvgText></g>}
        {card > 0.01 && <g opacity={card} transform={`translate(${lerp(980, cx, land).toFixed(1)} ${lerp(930, sheet.y + 263, land).toFixed(1)}) rotate(${(-5 * (1 - land)).toFixed(1)})`} {...ROUND}><rect x={-dw / 2} y={-46} width={dw} height={92} rx={14} fill={mixHex(cream, c.active, 0.32)} stroke={c.activeHi} strokeWidth={7} /><SvgText x={0} y={3} size={50} weight={750} fill={c.bg[2]} halo={false}>{p.date.text}</SvgText></g>}
        {/* the lens */}
        {lens > 0.01 && (() => { const q = sm(p.lens.at, 26), x = lerp(1560, 900, q), yy = lerp(430, y(1) + L.h / 2 + 70, q), r = 200, a = on(p.lens.showAt, 10), w = f >= p.lens.showAt; return <g opacity={lens} {...ROUND}><path d={`M ${x + 146} ${yy + 146} L ${x + 268} ${yy + 250}`} stroke={c.ink} strokeWidth={46} /><path d={`M ${x + 160} ${yy + 158} L ${x + 264} ${yy + 246}`} stroke={mixHex(c.structure, c.bg[2], 0.4)} strokeWidth={28} /><circle cx={x} cy={yy} r={r} fill={mixHex(c.bg[2], w ? c.fail : c.structure, w ? 0.26 : 0.24)} stroke={c.ink} strokeWidth={16} /><SvgText x={x} y={yy + 4} size={62} weight={800} fill={c.ink} opacity={w ? a : on(p.lens.at + 14)} halo={false}>{w ? p.lens.text : p.lens.ask}</SvgText><path d={`M ${x - 118} ${yy - 112} Q ${x - 70} ${yy - 158} ${x - 8} ${yy - 162}`} stroke={cream} strokeWidth={11} fill="none" opacity={0.55} /><Badge x={x + 146} y={yy - 146} is="fail" k={a} r={46} /></g>; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
