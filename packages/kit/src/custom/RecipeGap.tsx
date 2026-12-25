// RecipeGap: a cabinet with three rows. The tools are there, the doors are open, the third row is empty. The wishes were said in a chat, and a new chat knows nothing. Then they fly into one small folder, and it slides into the empty row.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { KnifeBoard, ReportSheet, SkillFolder } from './cookThings';
import { GAPS, gapRow, gapWindows, wishSpot, type RecipeGapProps } from './cookModel';
import { ROUND, bump, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { PlugHead, SocketSide, Wrench } from './plugThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => gapWindows(props as unknown as RecipeGapProps);

export const RecipeGap: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as RecipeGapProps, f = useCurrentFrame(), c = usePalette(), G = GAPS, X = G.box, C = G.chat, on = (at: number, len = 16) => ramp(f, at, len, EASE.out), R = p.rows, row = [R.tools, R.doors, R.recipe], start = ramp(f, -8, 20, EASE.out), empty = on(R.recipe.emptyAt), fold = ramp(f, p.folder.at, 30, EASE.smooth), have = on(p.folder.at + G.fly + 6, 16), turn = ramp(f, p.chat.fresh.at, 28, EASE.smooth), ck = on(p.chat.at, 20), blank = on(p.chat.blankAt), plug = on(p.plug.at, 12) * (1 - on(p.folder.at - 6, 12)), FX = G.art, FY = gapRow(2).cy;
  const card = (dx: number, title: string, inside: React.ReactNode, o: number) => o <= 0.01 ? null : <g opacity={o} transform={`translate(${dx.toFixed(1)} 0)`} {...ROUND}><rect x={C.x} y={C.y} width={C.w} height={C.h} rx={26} fill={c.surface} stroke={c.structure} strokeWidth={7} /><path d={`M ${C.x + 4} ${C.y + 84} H ${C.x + C.w - 4}`} stroke={c.structure} strokeWidth={5} opacity={0.7} /><SvgText x={C.x + 38} y={C.y + 45} size={42} weight={700} anchor="start" fill={c.ink2} halo={false}>{title}</SvgText>{inside}</g>;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <defs><clipPath id="gap-chat"><rect x={C.x - 6} y={C.y - 6} width={C.w + 12} height={C.h + 12} rx={28} /></clipPath></defs>
        {/* the cabinet */}
        <g opacity={start} {...ROUND}><rect x={X.x} y={X.y} width={X.w} height={X.h} rx={20} fill={mixHex(c.bg[1], c.structure, 0.24)} stroke={c.ink} strokeWidth={9} />{[1, 2].map((i) => <path key={i} d={`M ${X.x + 4} ${gapRow(i).y} H ${X.x + X.w - 4}`} stroke={c.ink} strokeWidth={9} />)}</g>
        {[bump(f, R.tools.at, 50), bump(f, R.doors.at, 50), Math.max(bump(f, R.recipe.emptyAt, 60), bump(f, p.folder.at + G.fly, 60))].map((h, i) => h > 0.01 && <rect key={i} x={X.x + 14} y={gapRow(i).y + 14} width={X.w - 28} height={gapRow(i).h - 28} rx={12} fill={i === 2 && have < 0.5 ? mixHex(c.fail, c.bg[2], 0.7) : c.activeSoft} opacity={h * 0.8} />)}
        {row.map((r, i) => <SvgText key={i} x={G.text.x} y={gapRow(i).cy + 2} size={G.text.size} weight={700} anchor="start" opacity={on(r.at)} halo={false}>{r.name}</SvgText>)}
        <g opacity={0.25 * start + 0.75 * on(R.tools.at)}><KnifeBoard x={600} y={gapRow(0).cy + 44} s={1.16} cut={f > R.tools.at && f < R.tools.at + 60 ? f - R.tools.at : 0} hot={bump(f, R.tools.at, 50)} /><Wrench x={762} y={gapRow(0).cy + 2} s={1.1} turn={18} /></g>
        <g opacity={0.25 * start + 0.75 * on(R.doors.at)}>{[0, 1].map((i) => { const g = ramp(f, R.doors.at + 7 * i, 18, EASE.smooth), y = gapRow(1).cy - 46 + 92 * i; return <g key={i}><path d={`M 500 ${y} H ${lerp(600, 668, g) - 98}`} stroke={c.ink2} strokeWidth={11} {...ROUND} /><PlugHead x={lerp(600, 668, g)} y={y} s={0.82} hot={g} /><SocketSide x={672} y={y} s={0.82} hot={g} /></g>; })}</g>
        {[R.tools.okAt, R.doors.okAt, p.folder.at + G.fly + 10].map((a, i) => <Badge key={i} x={X.x + X.w - 4} y={gapRow(i).y + 40} is="ok" k={ramp(f, a, 14, EASE.overshoot)} r={42} />)}
        {/* the third row */}
        <g opacity={on(R.recipe.at) * (1 - have)}><rect x={FX - 160} y={FY - 88} width={320} height={176} rx={16} fill={c.bg[2]} fillOpacity={0.55} stroke={empty > 0.4 ? c.fail : c.ink2} strokeWidth={8} strokeDasharray="22 15" /><SvgText x={FX} y={FY + 4} size={110} weight={700} opacity={empty * (1 - fold)} halo={false}>?</SvgText></g><Badge x={X.x + X.w - 4} y={gapRow(2).y + 40} is="fail" k={ramp(f, R.recipe.emptyAt + 6, 14, EASE.overshoot) * (1 - fold)} r={42} />
        {/* the chat: last week's goes away with everything in it, the new one is empty */}
        <g clipPath="url(#gap-chat)">{card(-(C.w + 40) * turn, p.chat.title, p.chat.wishes.map((w, i) => { const k = ramp(f, w.at, 16, EASE.overshoot), q = wishSpot(i), ww = 700; return k <= 0.01 ? null : <g key={w.text} opacity={Math.min(1, k)} transform={`translate(${(30 * (1 - Math.min(1, k))).toFixed(1)} 0)`}><rect x={q.x - ww} y={q.y - 38} width={ww} height={G.wish.h} rx={26} fill={c.activeSoft} stroke={c.active} strokeWidth={5} /><SvgText x={q.x - ww / 2} y={q.y + 16} size={C.size} weight={700} halo={false}>{w.text}</SvgText></g>; }), ck * (turn < 0.99 ? 1 : 0))}
          {card((C.w + 40) * (1 - turn), p.chat.fresh.name, <>{blank > 0.01 && <SvgText x={C.x + C.w / 2} y={C.y + 330} size={170} weight={700} fill={c.ink2} opacity={blank * (1 - plug) * (1 - fold)} halo={false}>?</SvgText>}<rect x={C.x + 40} y={C.y + C.h - 120} width={C.w - 80} height={80} rx={22} fill={c.bg[2]} stroke={c.structure} strokeWidth={5} /><path d={`M ${C.x + 76} ${C.y + C.h - 100} v 40`} stroke={c.activeHi} strokeWidth={6} opacity={Math.sin(f / 5) > 0 ? 1 : 0.15} /></>, turn)}</g>
        {/* and the next report is right */}
        {(() => { const a = p.folder.at + G.fly + 22, k = ramp(f, a, 22, EASE.out); return k <= 0.01 ? null : <g><ReportSheet x={C.x + C.w / 2} y={C.y + 322 + 40 * (1 - k)} w={300} h={392} money="$" returns chart={ramp(f, a + 8, 22, EASE.out)} money2={on(a + 20)} row={on(a + 30)} ok={on(a + 38)} opacity={k} /><Badge x={C.x + C.w / 2 + 150} y={C.y + 132} is="ok" k={ramp(f, a + 40, 14, EASE.overshoot)} r={46} /></g>; })()}
        {/* not one more connection */}
        {plug > 0.01 && <g opacity={plug} {...ROUND}><circle cx={C.x + C.w / 2} cy={C.y + 320} r={164} fill={c.bg[2]} stroke={c.ink2} strokeWidth={8} /><PlugHead x={C.x + C.w / 2 + 34} y={C.y + 320} s={1.6} opacity={0.75} /><path d={`M ${C.x + C.w / 2 - 116} ${C.y + 436} l ${(232 * on(p.plug.at + 14, 16)).toFixed(1)} ${(-232 * on(p.plug.at + 14, 16)).toFixed(1)}`} stroke={c.ink} strokeWidth={14} opacity={on(p.plug.at + 14, 4)} /></g>}
        {/* the four wishes go into one small folder */}
        {fold > 0.001 && <SkillFolder x={lerp(FX + 40, FX, have)} y={FY + 6} s={0.4 + 0.44 * ramp(f, p.folder.at, 16, EASE.overshoot)} name={p.folder.name} size={33} hot={bump(f, p.folder.at + G.fly, 60)} opacity={on(p.folder.at, 10)} />}
        {p.chat.wishes.map((w, i) => { const a = p.folder.at + 2 + 5 * i, t = ramp(f, a, G.fly, EASE.smooth), q = wishSpot(i); return f < a || t > 0.985 ? null : <g key={w.text} transform={`translate(${lerp(q.x - 330, FX, t).toFixed(1)} ${(lerp(q.y, FY, t) - 90 * Math.sin(Math.PI * t)).toFixed(1)}) scale(${lerp(0.9, 0.25, t).toFixed(3)})`} opacity={Math.min(1, 5 * t) * (t > 0.85 ? (1 - t) / 0.15 : 1)}><rect x={-300} y={-46} width={600} height={92} rx={24} fill={c.activeSoft} stroke={c.activeHi} strokeWidth={7} /><SvgText x={0} y={3} size={C.size} weight={700} halo={false}>{w.text}</SvgText></g>; })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
