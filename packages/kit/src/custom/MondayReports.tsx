// MondayReports: an assistant with lines to every system of the team. Three Mondays, three reports, each wrong in another way. The wishes are said in the chat, and the chat is empty again.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ReportSheet } from './cookThings';
import { MONDAYS, mondaysWindows, type MondayReportsProps, type SystemKind } from './cookModel';
import { Walker } from './doorThings';
import { ROUND, bump, lerp } from './flowShared';
import { Badge, Bubble, Clerk } from './hotelThings';
import { ServiceArt } from './plugThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => mondaysWindows(props as unknown as MondayReportsProps);

/** a database, a calendar or a file cabinet, about 130 wide, its middle at (x, y) */
export const SystemArt: React.FC<{ kind: SystemKind; x: number; y: number; s: number; hot: number }> = ({ kind, x, y, s, hot }) => { const c = usePalette(), e = mixHex(c.structure, c.activeHi, hot), b = mixHex(c.structure, c.bg[2], 0.25); return kind !== 'database' ? <ServiceArt x={x} y={y} s={s} kind={kind} hot={hot} /> : <g transform={`translate(${x} ${y}) scale(${s})`} stroke={e} strokeWidth={6} {...ROUND}><path d="M -58 -38 V 40 Q -58 62 0 62 Q 58 62 58 40 V -38" fill={b} /><path d="M -58 -12 Q -58 10 0 10 Q 58 10 58 -12 M -58 16 Q -58 38 0 38 Q 58 38 58 16" fill="none" /><ellipse cy={-38} rx={58} ry={21} fill={mixHex(b, c.ink, 0.6)} /></g>; };

export const MondayReports: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as MondayReportsProps, f = useCurrentFrame(), c = usePalette(), G = MONDAYS, C = G.chat, on = (at: number, len = 16) => ramp(f, at, len, EASE.out), ak = on(p.assistant.at, 20), cy = G.floor - 254 * G.claude.s, gone = on(p.chat.goneAt, 18), ck = on(p.chat.at, 18), wrongs = p.weeks.filter((w) => f >= w.badAt).length, idea = ramp(f, p.idea.at, 16, EASE.overshoot), no = on(p.idea.noAt, 14), reach = on(p.reachAt, 12);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M 96 ${G.floor} H 1824`} stroke={c.structure} strokeWidth={9} {...ROUND} />
        {/* everything is connected */}
        {p.systems.map((s, i) => { const y = G.sys.ys[i], k = on(s.at, 18), go = ramp(f, s.at + 6, 22, EASE.smooth), h = Math.max(bump(f, s.at, 40), bump(f, p.reachAt + 5 * i, 50), bump(f, p.idea.noAt + 6 * i, 56)), a = { x: G.sys.x + 92, y }, b = { x: G.claude.x - 108 * G.claude.s, y: lerp(cy - 20, cy + 70, i / 2) }; return <g key={s.name} opacity={k}>
          <path d={`M ${a.x} ${a.y} C ${a.x + 110} ${a.y} ${b.x - 130} ${b.y} ${b.x} ${b.y}`} fill="none" stroke={mixHex(c.structure, c.activeHi, 0.35 + 0.65 * h)} strokeWidth={9} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - go} {...ROUND} />{reach > 0.5 && f < p.weeks[0].badAt && [0, 1].map((j) => { const u = ((f - p.reachAt) / 46 + j / 2 + i / 6) % 1, v = 1 - u; return <circle key={j} cx={v * v * v * a.x + 3 * v * v * u * (a.x + 110) + 3 * v * u * u * (b.x - 130) + u * u * u * b.x} cy={v * v * v * a.y + 3 * v * v * u * a.y + 3 * v * u * u * b.y + u * u * u * b.y} r={10} fill={c.activeHi} opacity={Math.sin(Math.PI * u) * reach} />; })}
          <SystemArt kind={s.kind} x={G.sys.x} y={y} s={1.16 + 0.08 * h} hot={h} /><SvgText x={G.sys.x} y={y + 104} size={G.sys.name} weight={700} halo={false}>{s.name}</SvgText><Badge x={G.sys.x - 84} y={y - 40} is="ok" k={ramp(f, p.reachAt + 5 * i, 14, EASE.overshoot) * (1 + 0.25 * bump(f, p.idea.noAt + 6 * i, 40))} r={34} /></g>; })}
        <Clerk x={G.claude.x} y={cy} s={G.claude.s} m={1} look={f >= p.weeks[0].at ? 1 : -1} worry={Math.min(1, wrongs / 2)} opacity={ak} /><SvgText x={G.claude.x} y={G.name} size={48} weight={700} fill={c.claudeText} opacity={ak} halo={false}>{p.assistant.name}</SvgText>
        {/* the boss waits for one page */}
        <Walker x={G.boss.x} y={G.floor} s={G.boss.s} hair="dev" tone="n" side={-1} arm={0.35 * bump(f, p.chat.at, 60)} happy={wrongs ? 0 : 0.6} opacity={on(p.boss.at, 18)} /><SvgText x={G.boss.x} y={G.name} size={44} weight={700} opacity={on(p.boss.at, 18)} halo={false}>boss</SvgText>
        {/* three Mondays, three reports */}
        {p.weeks.map((w, i) => { const S = G.sheet, x = S.xs[i], k = ramp(f, w.at, 24, EASE.smooth), bad = on(w.badAt, 12), last = i < wrongs - 1 && f < p.chat.at ? 0.72 : 1, x0 = G.claude.x + 120, y0 = cy - 40; return k <= 0.01 ? null : <g key={i} opacity={Math.min(1, 4 * k) * last}><ReportSheet x={lerp(x0, x, k)} y={lerp(y0, S.y, k) - 60 * Math.sin(Math.PI * k)} s={lerp(0.4, 1, k)} w={S.w} h={S.h} money={w.wrong === 'euros' ? '€' : '$'} returns={w.wrong !== 'returns'} pages={w.count ?? 1} bad={bad} /><SvgText x={x} y={G.week} size={40} weight={650} fill={c.ink2} opacity={k} halo={false}>{`week ${i + 1}`}</SvgText><Badge x={x + S.w / 2} y={S.y - S.h / 2 + 4} is="fail" k={ramp(f, w.badAt, 14, EASE.overshoot)} r={38} /><SvgText x={x} y={G.label.y} size={G.label.size} weight={700} fill={c.fail} opacity={bad} halo={false}>{w.label}</SvgText></g>; })}
        {/* said in the chat, and gone */}
        {ck > 0.01 && idea < 0.5 && <g opacity={ck * (1 - Math.min(1, 2 * idea))} {...ROUND}><rect x={C.x} y={C.y} width={C.w} height={C.h} rx={22} fill={c.surface} stroke={mixHex(c.structure, c.ink2, gone)} strokeWidth={6} strokeDasharray={gone > 0.5 ? '18 13' : undefined} /><SvgText x={C.x + 30} y={C.y + 32} size={34} weight={650} anchor="start" fill={c.ink2} halo={false}>{p.chat.title}</SvgText>
          {p.chat.lines.map((l, i) => { const k = ramp(f, l.at, 14, EASE.overshoot), y = C.y + 92 + i * 70, w = C.w - 90, out = ramp(f, p.chat.goneAt + 5 * i, 18, EASE.smooth); return k <= 0.01 ? null : <g key={l.text} opacity={Math.min(1, k) * (1 - out)} transform={`translate(${(70 * out).toFixed(1)} 0)`}><rect x={C.x + C.w - w - 26} y={y - 30} width={w} height={60} rx={18} fill={c.activeSoft} /><SvgText x={C.x + C.w - w / 2 - 26} y={y + 2} size={C.size} weight={700} halo={false}>{l.text}</SvgText></g>; })}</g>}
        {p.wish && <Bubble x={G.idea.x} y={G.idea.y} w={G.idea.w} h={G.idea.h} line={50} size={G.idea.size} k={ramp(f, p.wish.at, 16, EASE.overshoot) * (1 - on(p.wish.until, 12))} lines={[p.wish.text]} by="guest" tone="n" tail={{ x: G.boss.x - 66, y: 640 }} />}
        {/* one more connection? */}
        <Bubble x={G.idea.x} y={G.idea.y} w={G.idea.w} h={G.idea.h} line={50} size={G.idea.size} k={idea} lines={[p.idea.text]} by="thought" tail={{ x: G.boss.x - 66, y: 628 }} bad={no} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
