// PageAsk: Claude asks, your app writes. Three commands fly from Claude to the app, the app opens the folder, adds a file, changes a line. Then the folder hops over three places: you decide where it lies.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Bubble, Clerk } from './hotelThings';
import { interWidth, monoWidth } from '../theme/textWidth';
import { ASK, askWindows, type PageAskProps } from './lightModel';
import { FileCard, InkPen, LampRoom, MemFolder } from './lightThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => askWindows(props as unknown as PageAskProps);

export const PageAsk: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as PageAskProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len), sm = (at: number, len = 26) => ramp(f, at, len, EASE.smooth);
  const A = ASK, X = A.app, F = A.folder, B = A.bot, cream = creamOf(c), rowY = (i: number) => X.y + 250 + i * 108, land = (i: number) => p.asks[i].at + 6 + A.fly, act = (i: number) => land(i) + 3, [view, create, edit] = [act(0), act(1), act(2)], small = sm(p.places[0].at - 14, 24), pen = on(p.writeAt), appHot = Math.max(hot(p.writeAt, 70), ...p.asks.map((_, i) => hot(land(i), 40)));
  const at = p.places.reduce((q, x, i) => (f >= x.at ? i : q), 0), hop = at > 0 ? sm(p.places[at].at, 18) : 1, px = lerp(A.places.xs[Math.max(0, at - 1)], A.places.xs[at], hop), jump = at > 0 ? 70 * Math.sin(Math.PI * hop) : 0, fx = lerp(F.x, px, small), fy = lerp(F.y, A.places.y - 212, small) - jump, fs = lerp(1, A.places.s, small), cw = F.w - 60, cardY = (i: number) => -F.h / 2 + 88 + i * 88, fixed = sm(edit, 24);
  const ex = X.x + X.w, reach = { x: F.x - F.w / 2 + 40, y: F.y + 40 };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on(p.at, 20)}><LampRoom id="pa" f={f} on={0} angle={0} lampX={null} /></g><rect width={1920} height={1080} fill={c.bg[2]} opacity={0.42} />
        <Clerk x={B.x} y={B.y} s={B.s} m={1} opacity={on(p.claudeAt)} look={0.8} />
        {/* your app: a box with a list of what it was asked */}
        <g opacity={on(p.app.at)} {...ROUND}><rect x={X.x} y={X.y} width={X.w} height={X.h} rx={34} fill={c.surface} stroke={mixHex(c.structure, c.activeHi, appHot)} strokeWidth={8 + 4 * appHot} /><path d={`M ${X.x + 4} ${X.y + 172} H ${X.x + X.w - 4}`} stroke={c.structure} strokeWidth={6} /><SvgText x={X.x + X.w / 2} y={X.y + 54} size={62} weight={700} mono fill={c.activeHi} halo={false}>{'{ }'}</SvgText><SvgText x={X.x + X.w / 2} y={X.y + 124} size={X.size} weight={750} halo={false}>{p.app.name}</SvgText>
          {p.asks.map((q, i) => { const k = f >= land(i) ? 1 : 0; return k ? <g key={i}><rect x={X.x + 32} y={rowY(i) - 42} width={X.w - 64} height={84} rx={16} fill={mixHex(c.bg[2], c.active, 0.18 + 0.2 * hot(land(i), 50))} stroke={mixHex(c.structure, c.activeHi, hot(land(i), 50))} strokeWidth={5} /><SvgText x={X.x + 60} y={rowY(i) + 2} size={X.row} weight={650} mono anchor="start" halo={false}>{q.command}</SvgText><Badge x={X.x + X.w - 78} y={rowY(i)} is="ok" k={on(act(i) + 5, 10)} r={28} /></g> : null; })}</g>
        {/* where the folder lies: three places */}
        {p.places.map((q, i) => { const k = on(q.at), x = A.places.xs[i], y = A.places.y, h = at === i ? hot(q.at, 60) : 0, e = mixHex(c.structure, c.activeHi, Math.max(h, at === i ? 0.6 : 0)); return k <= 0.01 ? null : <g key={i} opacity={k} {...ROUND}><g transform={`translate(${x} ${y - 50})`} fill={mixHex(c.structure, c.bg[2], 0.5)} stroke={e} strokeWidth={7}>{q.kind === 'disk' ? <><rect x={-74} y={-36} width={148} height={76} rx={14} /><circle cx={44} cy={2} r={9} fill={c.activeHi} stroke="none" /><path d="M -50 2 h 60" /></> : q.kind === 'database' ? <><path d="M -62 -30 V 26 Q -62 48 0 48 Q 62 48 62 26 V -30" /><ellipse cy={-30} rx={62} ry={20} /><path d="M -62 -2 Q -62 20 0 20 Q 62 20 62 -2" fill="none" /></> : <path d="M -58 42 a 34 34 0 0 1 -4 -66 a 46 46 0 0 1 86 -18 a 36 36 0 0 1 40 84 Z" />}</g><SvgText x={x} y={y + 38} size={40} weight={700} fill={at === i ? c.ink : c.ink2} halo={false}>{q.name}</SvgText></g>; })}
        {/* the folder with its files; only the app touches it */}
        <MemFolder x={fx} y={fy} w={F.w} h={F.h} s={fs} opacity={on(p.folder.at)} hot={Math.max(hot(view, 50), hot(create, 50), hot(edit, 50))} name={p.folder.name} size={48} mono pocket={0.27}>
          <FileCard x={-cw / 2} y={cardY(0)} w={cw} h={76} text="stores.md" size={42} mono opacity={on(p.folder.at)} hot={Math.max(hot(view, 60), hot(edit, 60))} /><g opacity={fixed}><rect x={cw / 2 - 128} y={cardY(0) - 24} width={92} height={48} rx={10} fill={c.active} /><path d={`M ${cw / 2 - 112} ${cardY(0)} h 60`} stroke={c.bg[2]} strokeWidth={9} /></g>
          {f >= create && <FileCard x={-cw / 2 - 190 * (1 - on(create, 20))} y={cardY(1) + 30 * (1 - on(create, 20))} w={cw} h={76} text="progress.md" size={42} mono opacity={on(create)} hot={hot(create, 60)} />}</MemFolder>
        {/* the arm of the app holds the pen */}
        {p.asks.map((_, i) => { const t = f - act(i); return t < -4 || t > 26 ? null : <path key={i} d={`M ${ex} ${rowY(i)} C ${ex + 70} ${rowY(i)} ${reach.x - 90} ${reach.y} ${lerp(ex, reach.x, ramp(t, -4, 12, EASE.out)).toFixed(1)} ${lerp(rowY(i), reach.y, ramp(t, -4, 12, EASE.out)).toFixed(1)}`} fill="none" stroke={c.activeHi} strokeWidth={12} opacity={1 - ramp(t, 16, 10, EASE.out)} {...ROUND} />; })}
        {pen > 0.01 && <g opacity={pen * (1 - small)}><path d={`M ${ex} 752 Q ${ex + 66} 760 ${ex + 92} 684`} fill="none" stroke={c.structure} strokeWidth={26} {...ROUND} /><InkPen x={ex + 170 + 6 * Math.sin(f / 5)} y={576 + 4 * Math.cos(f / 5)} s={1.15} turn={180} /></g>}
        {/* what Claude says, and the slip that flies */}
        {p.asks.map((q, i) => { const next = p.asks[i + 1]?.at ?? p.writeAt, w = interWidth(q.text, 44, 700) + 70, t = ramp(f, q.at + 6, A.fly, EASE.smooth), sw = monoWidth(q.command, 40) + 44; return <g key={i}><Bubble x={Math.max(96 + w / 2, B.x)} y={336} w={w} h={96} k={inOut(f, q.at, next - 8)} lines={[q.text]} size={44} line={54} by="claude" tail={{ x: B.x, y: 424 }} />{t > 0 && t < 1 && <g transform={`translate(${lerp(B.x + 160, X.x + 60, t).toFixed(1)} ${(lerp(560, rowY(i), t) - 70 * Math.sin(Math.PI * t)).toFixed(1)})`}><rect x={-sw / 2} y={-36} width={sw} height={72} rx={14} fill={cream} stroke={c.claude} strokeWidth={6} /><SvgText x={0} y={2} size={40} weight={700} mono fill={c.bg[2]} halo={false}>{q.command}</SvgText></g>}</g>; })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
