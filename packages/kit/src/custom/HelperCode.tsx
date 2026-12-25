// HelperCode: the code of one subagent on the left; beside it the helper that comes out of it. Name, description, prompt and tools appear on it in turn. One tool stays out of reach, also when a page asks for it. At the end the main agent writes the note.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { monoWidth } from '../theme/textWidth';
import { creamOf } from './cakeThings';
import { tokenizeCode } from './codeModel';
import { mixHex } from './color';
import { BeltTool, RunBot } from './errandThings';
import { HCODE, flyAt, hcodeFit, hcodeWindows, type HelperCodeProps } from './errandModel';
import { ROUND, bump, inOut } from './flowShared';
import { Badge, Clerk } from './hotelThings';
import { Abs, Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => hcodeWindows(props as unknown as HelperCodeProps);

export const HelperCode: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as HelperCodeProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len);
  const G = HCODE, P = G.panel, size = hcodeFit(p.lines, monoWidth) ?? 34, lh = size * G.lineH, h = p.lines.length * lh + 2 * P.pad, tokens = tokenizeCode(p.lines, 'python'), cur = p.focus.reduce((b, x, i) => (f >= x.at ? i : b), -1), now = cur >= 0 ? p.focus[cur] : undefined, prev = cur > 0 ? p.focus[cur - 1] : undefined, k = now ? on(now.at, 12) : 0, lit = (no: number) => (now?.lines.includes(no) ? k : 0) + (prev?.lines.includes(no) ? 1 - k : 0), any = (now?.lines.length ? k : 0) + (prev?.lines.length ? 1 - k : 0);
  const X = G.col.mid, H = G.helper, page = inOut(f, p.trick.at, p.trick.until), cardsOut = (1 - on(p.main.at - 14, 14)) * (1 - page), cream = creamOf(c), note = ramp(f, p.note.at, 24, EASE.smooth), q = flyAt({ x: G.main.x + 130, y: G.main.y + 30 }, { x: X, y: 828 }, 40, note), chest = H.y - 150 * H.s;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M ${G.col.x} ${H.y + 4} H 1848`} stroke={c.structure} strokeWidth={8} {...ROUND} opacity={on(p.helper.at)} />
        <RunBot x={X} y={H.y} s={H.s} look={f >= p.trick.at && f < p.trick.until ? 0.9 : f >= p.main.at ? -0.8 : 0.4 * Math.sin(f / 26)} opacity={on(p.helper.at)} />
        {/* the badge with its name */}
        <g opacity={on(p.helper.nameAt)} transform={`translate(0 ${(-20 * (1 - on(p.helper.nameAt))).toFixed(1)})`}><rect x={X - 134} y={chest - 34} width={268} height={68} rx={14} fill={cream} stroke={mixHex(c.structure, c.activeHi, hot(p.helper.nameAt, 60))} strokeWidth={6} /><SvgText x={X} y={chest + 3} size={34} weight={700} mono fill={c.bg[2]} halo={false}>{p.helper.name}</SvgText></g>
        {/* when to use it, how to work */}
        {[p.when, p.how].map((t, i) => { const x = G.col.x + 4 + i * (G.card.w + 14), a = on(t.at) * cardsOut, z = Math.max(hot(t.at, 60), ...((i ? undefined : p.when.pulses) ?? []).map((q) => hot(q, 60))); return <g key={i} opacity={a} {...ROUND}><path d={`M ${x + G.card.w / 2} ${G.card.y + G.card.h} L ${X + (i ? 40 : -40)} ${H.y - 420 * H.s + 10}`} stroke={c.active} strokeWidth={6} strokeDasharray="3 14" /><rect x={x} y={G.card.y} width={G.card.w} height={G.card.h} rx={16} fill={cream} stroke={mixHex(c.active, c.activeHi, z)} strokeWidth={6 + 3 * z} /><SvgText x={x + G.card.w / 2} y={G.card.y + 40} size={G.card.size} weight={750} fill={c.bg[2]} halo={false}>{t.text}</SvgText><path d={`M ${x + 26} ${G.card.y + 78} h ${G.card.w - 60} M ${x + 26} ${G.card.y + 102} h ${G.card.w - 100}`} stroke={c.bg[2]} strokeWidth={9} opacity={0.4} /></g>; })}
        {/* the belt, and the tool that is not on it */}
        {p.tools.map((t, i) => { const x = X - 172 + i * 142; return <g key={t.name} opacity={on(t.at)}><BeltTool x={x} y={G.belt} s={0.92} tool={t.tool} hot={hot(t.at, 50)} /><SvgText x={x} y={G.belt + 78} size={36} weight={700}>{t.name}</SvgText></g>; })}
        <g opacity={on(p.away.at)}><BeltTool x={X + 170} y={G.belt} s={0.92} tool={p.away.tool} out={1} /><path d={`M ${X + 132} ${G.belt + 38} L ${X + 208} ${G.belt - 38}`} stroke={c.ink2} strokeWidth={10} {...ROUND} /><SvgText x={X + 170} y={G.belt + 78} size={36} weight={700} fill={c.ink2}>{p.away.name}</SvgText></g>
        {/* a page wants something else */}
        <g opacity={page} transform={`translate(${(40 * (1 - page)).toFixed(1)} -124)`} {...ROUND}><path d={`M 1690 470 L 1640 520 L 1730 474`} fill={mixHex(cream, c.structure, 0.2)} stroke={c.ink2} strokeWidth={5} /><rect x={1476} y={336} width={360} height={140} rx={14} fill={mixHex(cream, c.structure, 0.2)} stroke={c.ink2} strokeWidth={6} /><SvgText x={1656} y={382} size={40} weight={750} fill={c.bg[2]} halo={false}>{p.trick.text}</SvgText><path d="M 1506 424 h 220 M 1506 450 h 150" stroke={c.bg[2]} strokeWidth={9} opacity={0.4} /><Badge x={1832} y={340} is="fail" k={on(p.trick.at + 14)} r={34} /></g>
        {/* the main agent sends it and writes the note */}
        <Clerk x={G.main.x} y={G.main.y} s={G.main.s} m={1} look={0.9} opacity={on(p.main.at)} /><SvgText x={G.main.x + 106} y={G.main.y - 62} size={40} weight={700} anchor="start" opacity={on(p.main.at)}>{p.main.name}</SvgText>
        <path d={`M ${G.main.x + 96} ${G.main.y + 20} Q ${X + 40} ${G.main.y + 30} ${X + 10} ${H.y - 420 * H.s - 6}`} fill="none" stroke={mixHex(c.active, c.activeHi, hot(p.sendAt, 60))} strokeWidth={9} strokeDasharray="3 18" opacity={on(p.sendAt)} {...ROUND} />
        <g opacity={on(p.note.at, 8)} transform={`translate(${q.x.toFixed(1)} ${(q.y - 58).toFixed(1)}) rotate(${(-6 * (1 - note)).toFixed(2)}) scale(0.8)`}><rect x={-96} y={-46} width={192} height={92} rx={12} fill={cream} stroke={mixHex(c.active, c.activeHi, hot(p.note.at, 60))} strokeWidth={7} /><SvgText x={0} y={3} size={38} weight={750} fill={c.bg[2]} halo={false}>{p.note.text}</SvgText></g>
      </svg>
      <Abs x={P.x} y={P.y} w={P.w} h={h} opacity={on(p.codeAt)} style={{ background: c.surface, border: `5px solid ${c.structure}`, borderRadius: 26, overflow: 'hidden' }}>
        {p.lines.map((_, i) => { const o = lit(i + 1); return <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: P.pad - 5 + i * lh, height: lh }}><div style={{ position: 'absolute', inset: 0, background: c.activeSoft, opacity: o }} /><div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 12, background: c.active, opacity: o }} /><div style={{ position: 'absolute', left: 32, top: 0, height: lh, display: 'flex', alignItems: 'center', whiteSpace: 'pre', fontFamily: FONT.mono, fontSize: size, fontWeight: 500, fontVariantLigatures: 'none', opacity: 1 - 0.34 * any * (1 - o) }}>{tokens[i].map((t, j) => <span key={j} style={{ color: c.code[t.k], fontWeight: t.k === 'keyword' ? 700 : 500 }}>{t.t}</span>)}</div></div>; })}
      </Abs>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
