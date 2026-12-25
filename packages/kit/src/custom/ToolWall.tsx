// ToolWall: Claude stands in front of a wall with switches, the code is behind it. Only the label comes through: name, description, values. Then the labels that are really there, and nobody in front of the wall can say which one is for dinner.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { Badge, Clerk, Person } from './hotelThings';
import { CodeFile, type FileRow } from './keyThings';
import { WALL, toolWallWindows, type ToolWallProps } from './switchModel';
import { WallSwitch, WantIcon } from './switchThings';
import { CantArt } from './toolThings';
import { Walker } from './doorThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => toolWallWindows(props as unknown as ToolWallProps);
const ROWS: FileRow[] = [{ len: 0.5 }, { len: 0.74, ind: 1 }, { len: 0.6, ind: 1 }, { len: 0.42 }, { len: 0.82, ind: 1 }, { len: 0.5, ind: 1 }, { len: 0.68, ind: 2 }, { len: 0.36, ind: 1 }];

export const ToolWall: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ToolWallProps, f = useCurrentFrame(), c = usePalette(), W = WALL, Q = W.wall, D = p.card, L = p.list, cream = creamOf(c), dark = c.bg[2];
  const ck = ramp(f, p.claude.at, 20, EASE.out), wk = ramp(f, p.wall.at, 24, EASE.out), hid = p.code.hiddenAt === undefined ? 0 : ramp(f, p.code.hiddenAt, 18, EASE.out), kk = ramp(f, p.code.at, 20, EASE.out), you = p.you ? ramp(f, p.you.at, 22, EASE.smooth) : 0, bk = p.builders ? ramp(f, p.builders.at, 22, EASE.out) : 0, miss = p.builders ? ramp(f, p.builders.missingAt, 18, EASE.out) : 0;
  const cx = lerp(W.claude.x, W.close.x, you), cs = lerp(W.claude.s, W.close.s, you), all = D ? bump(f, D.allAt, 70) : 0, asking = p.ask ? ramp(f, p.ask.at, 16, EASE.overshoot) : 0, hop = p.ask && f >= p.ask.at + 14 ? p.ask.between[Math.floor((f - p.ask.at - 14) / 26) % 2] : 0, rowY = (i: number) => W.row.y + i * W.row.gap;
  const eyeY = W.floor - 254 * cs - 8, plate = (x: number, y: number, w: number, h: number, hot: number, o = 1) => <rect x={x} y={y} width={w} height={h} rx={18} fill={cream} stroke={mixHex(c.structure, c.activeHi, hot)} strokeWidth={7 + 4 * hot} opacity={o} />;
  const seen = D ? Math.max(0, ...D.rows.map((r) => ramp(f, r.at, 14, EASE.out))) : 0;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M 96 ${W.floor} H 1824`} stroke={c.structure} strokeWidth={9} {...ROUND} opacity={Math.max(ck, wk)} />
        {/* behind the wall: the code, or the people who wrote it */}
        <CodeFile {...W.code} name={p.code.name} size={38} row={68} rows={ROWS} hot={0} opacity={kk * (1 - 0.62 * hid) * (1 - bk)} />
        {hid > 0.01 && bk < 0.99 && <g opacity={1 - bk}><CantArt x={W.code.x + W.code.w / 2} y={W.code.y + 390} sign="see" s={1.36 * (0.8 + 0.2 * hid)} opacity={hid} /><Badge x={W.code.x + W.code.w / 2 + 82} y={W.code.y + 308} is="fail" k={hid} r={36} /></g>}
        {p.builders && bk > 0.01 && <g opacity={bk}>{W.heads.map((hx, i) => { const k = p.builders!.knows[i]; if (!k) return null; const on = ramp(f, k.at, 16, EASE.overshoot), glow = Math.max(0.9 * miss * (0.7 + 0.3 * Math.sin(f / 9)), bump(f, k.at, 40)), name = L?.[k.n - 1]?.name ?? ''; return <g key={i}><Person x={hx} y={W.floor - 190 * 0.94} s={0.94} hair={i ? 'short' : 'dev'} tone={i ? 'b' : 'n'} happy={0.7} />
          {on > 0.01 && <g opacity={Math.min(1, on)}>{[[34, 118, 14], [18, 82, 9]].map(([dy, , r], j) => <circle key={j} cx={hx + (j ? 4 : -8)} cy={486 + dy + j * 34} r={r} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={5} />)}<rect x={hx - 118} y={196} width={236} height={280} rx={64} fill={mixHex(c.surface, c.activeSoft, 0.5 * glow)} stroke={mixHex(c.ink2, c.activeHi, 0.4 + 0.6 * glow)} strokeWidth={7} strokeDasharray="18 13" /><SvgText x={hx} y={258} size={44} weight={700} mono fill={c.ink} halo={false}>{name}</SvgText><path d={`M ${hx} 292 v 36 M ${hx - 13} 316 l 13 14 l 13 -14`} fill="none" stroke={c.activeHi} strokeWidth={7} {...ROUND} /><WantIcon x={hx} y={398} s={1.36} icon={k.icon} color={c.activeHi} /></g>}</g>; })}</g>}
        {/* the wall, seen from Claude's side; the thick edge is what nobody looks through */}
        <g opacity={wk}><rect x={Q.x} y={Q.y} width={Q.w} height={Q.h} rx={20} fill={mixHex(c.bg[1], c.structure, 0.3)} stroke={mixHex(c.structure, c.ink, 0.15)} strokeWidth={8} /><rect x={Q.x + Q.w} y={Q.y} width={Q.edge} height={Q.h} rx={8} fill={mixHex(c.structure, c.bg[2], 0.2)} stroke={mixHex(c.structure, c.ink, 0.15 + 0.4 * hid)} strokeWidth={8} /><g stroke={c.bg[2]} strokeWidth={5} opacity={0.6}>{Array.from({ length: 11 }, (_, i) => <path key={i} d={`M ${Q.x + Q.w + 4} ${Q.y + 58 + i * 58} h ${Q.edge - 8}`} />)}</g></g>
        {D && W.sw.xs.map((x, i) => { const up = ramp(f, D.at - 14, 24, EASE.smooth), k = ramp(f, p.wall.at + 6 + i * 5, 14, EASE.out), first = i === 0 ? ramp(f, D.at, 16, EASE.out) : 0; return <WallSwitch key={i} x={x} y={lerp(W.sw.wait.y, W.sw.y, up)} s={lerp(W.sw.wait.s, W.sw.s, up) * (1 + 0.1 * first)} hot={first} dim={i ? 0.5 * ramp(f, D.at, 16, EASE.out) : 0} opacity={k * wk} />; })}
        {D && (() => { const o = ramp(f, D.at, 18, EASE.out), C = W.card; return o <= 0.01 ? null : <g opacity={o} transform={`translate(0 ${(24 * (1 - o)).toFixed(2)})`}><path d={`M ${W.sw.xs[0]} ${W.sw.y + 74} V ${C.y}`} stroke={c.activeHi} strokeWidth={10} />{plate(C.x, C.y, C.w, C.h, 0.5 + 0.5 * all)}{D.rows.map((r, i) => { const k = ramp(f, r.at, 14, EASE.out), y = C.y + 14 + i * C.row, h = bump(f, r.at, 50); return <g key={i}>{i > 0 && <path d={`M ${C.x + 34} ${y + 1} h ${C.w - 68}`} stroke={dark} strokeWidth={4} opacity={0.2} />}<rect x={C.x + 16} y={y + 8} width={C.w - 32} height={C.row - 16} rx={12} fill={c.active} opacity={0.34 * h} /><path d={`M ${C.x + 40} ${y + 46} h 150 M ${C.x + 40} ${y + 92} h 380`} stroke={dark} strokeWidth={16} opacity={0.16 * (1 - k)} {...ROUND} /><g opacity={k}><SvgText x={C.x + 40} y={y + 38} size={C.label} weight={600} mono anchor="start" fill={mixHex(c.active, dark, 0.55)} halo={false}>{r.label}</SvgText><SvgText x={C.x + 40} y={y + 90} size={C.size} weight={700} mono={r.code} anchor="start" fill={dark} halo={false}>{r.text}</SvgText></g></g>; })}</g>; })()}
        {L && L.map((r, i) => { const y = rowY(i), k = ramp(f, r.at, 16, EASE.out), sel = p.ask && hop === i + 1 && (!p.builders || miss < 0.5) ? 1 : 0, R = W.row, gap = p.builders?.knows.find((q) => q.n === i + 1); return <g key={i}><WallSwitch x={R.swX} y={y} s={0.74} hot={sel} opacity={wk} /><g opacity={wk}>{plate(R.x, y - R.h / 2, R.w, R.h, sel)}</g><path d={`M ${R.x + 34} ${y - 24} h 170 M ${R.x + 34} ${y + 30} h 300`} stroke={dark} strokeWidth={16} opacity={0.14 * wk * (1 - k)} {...ROUND} /><g opacity={k}><SvgText x={R.x + 32} y={y - (r.text ? 30 : 0)} size={R.name} weight={700} mono anchor="start" fill={dark} halo={false}>{r.name}</SvgText>{r.text ? <SvgText x={R.x + 32} y={y + 32} size={R.text} weight={600} anchor="start" fill={mixHex(dark, c.structure, 0.3)} halo={false}>{r.text}</SvgText> : null}</g>
          {gap && miss > 0.01 && <g opacity={miss}><rect x={R.x + R.w - 104} y={y - 48} width={88} height={96} rx={16} fill="none" stroke={c.fail} strokeWidth={6} strokeDasharray="15 12" /><SvgText x={R.x + R.w - 60} y={y + 2} size={56} weight={700} fill={mixHex(c.fail, dark, 0.2)} halo={false}>?</SvgText></g>}</g>; })}
        {/* in front of the wall */}
        {D && seen > 0.01 && <g fill="none" stroke={c.activeHi} strokeWidth={8} opacity={0.35 + 0.65 * Math.max(all, ...D.rows.map((r) => bump(f, r.at, 40)))} {...ROUND}><path d={`M ${W.card.x - 14} ${eyeY + 6} H ${cx + 118 * cs}`} strokeDasharray="4 22" strokeDashoffset={f * 2.4} /></g>}
        <Clerk x={cx} y={W.floor - 254 * cs} s={cs} m={1} look={0.9} worry={Math.max(0.9 * asking)} opacity={ck} />
        {p.you && you > 0.01 && <Walker x={W.you.x} y={W.floor} s={W.you.s} hair="short" tone="a" side={-1} arm={0} happy={0.15} opacity={you} />}
        {p.ask && asking > 0.01 && (() => { const bx = lerp(cx, 266, you), by = lerp(334, 344, you); return <g opacity={Math.min(1, asking)} transform={`translate(${bx.toFixed(1)} ${by}) scale(${(0.8 + 0.2 * asking).toFixed(3)})`}><rect x={-160} y={-84} width={320} height={150} rx={70} fill={c.bg[2]} stroke={c.ink2} strokeWidth={6} strokeDasharray="16 12" /><circle cx={lerp(0, -74, you)} cy={92} r={11} fill={c.bg[2]} stroke={c.ink2} strokeWidth={5} />{you > 0.2 && <circle cx={92} cy={92} r={11} fill={c.bg[2]} stroke={c.ink2} strokeWidth={5} opacity={you} />}<WantIcon x={-52} y={-9} s={1.28} icon={p.ask!.icon} /><SvgText x={78} y={-6} size={88} weight={700} fill={c.activeHi} halo={false}>?</SvgText></g>; })()}
        <SvgText x={cx} y={W.name} size={you > 0.5 ? 42 : 48} weight={700} fill={c.claudeText} opacity={ck} halo={false}>{p.claude.name}</SvgText>{p.you && <SvgText x={W.you.x} y={W.name} size={42} weight={700} opacity={you} halo={false}>{p.you.name}</SvgText>}
        <SvgText x={Q.x + Q.w / 2} y={W.name} size={48} weight={700} opacity={wk} halo={false}>{p.wall.name}</SvgText><SvgText x={W.code.x + W.code.w / 2} y={W.name} size={48} weight={700} opacity={kk} halo={false}>{p.builders && bk > 0.5 ? 'who built them' : 'your code'}</SvgText>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
