// SkillShelf: Claude at a desk under a shelf of thin books. First it reads only the titles; a request comes, one book opens on the desk; a second page comes only when a step names it. The desk stays clean, and the shelf grows.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ReportSheet } from './cookThings';
import { SHELF, shelfWindows, slotX, titleTokens, type SkillShelfProps } from './cookModel';
import { ROUND, bump, lerp } from './flowShared';
import { Clerk } from './hotelThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => shelfWindows(props as unknown as SkillShelfProps);

export const SkillShelf: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as SkillShelfProps, f = useCurrentFrame(), c = usePalette(), G = SHELF, cream = creamOf(c), d = c.bg[2], on = (at: number, len = 16) => ramp(f, at, len, EASE.out), T = p.titles, R = p.right - 1, ck = on(p.claude.at, 18), wood = mixHex(c.structure, d, 0.35), h = G.board - G.top;
  const ask = ramp(f, p.ask.at, 16, EASE.overshoot) * (1 - on(p.pull.at + 14, 12)), card = on(T.nameAt, 16) * (1 - on(p.ask.at - 10, 12)), pull = ramp(f, p.pull.at, 32, EASE.smooth), open = ramp(f, p.pull.at + 26, 20, EASE.smooth), step = (i: number) => ramp(f, p.pull.readAt + 9 * i, 16, EASE.out), ex = on(p.extra.at, 14), page = ramp(f, p.extra.openAt, 28, EASE.smooth), clean = bump(f, p.cleanAt, 60), tones = [mixHex(c.structure, d, 0.2), mixHex(c.code.keyword, d, 0.35), mixHex(c.structure, c.ink, 0.18), mixHex(c.active, d, 0.5)];
  const B = G.book, E = G.extra, K = G.card, look = ask > 0.3 ? 0.9 : pull > 0.3 ? 1 : 0.5, rows = p.pull.steps, gap = (B.h - 24) / rows, rowY = (i: number) => by + 12 + gap * (i + 0.5), bx = B.x - B.w / 2, by = B.y - B.h / 2;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {/* the shelf: the backs of the books are the titles */}
        <SvgText x={G.x + 4} y={G.head.y} size={G.head.size} weight={700} anchor="start" opacity={on(T.at)} halo={false}>{T.text}</SvgText>
        <g {...ROUND}><rect x={G.x - 8} y={G.board} width={G.w + 16} height={24} rx={8} fill={wood} stroke={c.ink} strokeWidth={6} />
          {p.skills.map((s, i) => { const late = i >= p.start, k = late ? ramp(f, p.growAt + 6 * (i - p.start), 20, EASE.out) : ramp(f, -6 + i, 14, EASE.out), seen = Math.max(bump(f, T.at + 4 * i, 26), late ? bump(f, p.growAt + 6 * (i - p.start), 40) : 0), mine = i === R, x = slotX(i), hh = h - 4 - 18 * ((i * 7) % 3 === 1 ? 1 : 0), hot = Math.max(seen, mine ? Math.max(card, bump(f, p.pull.at - 10, 40)) : 0), o = mine ? 1 - 0.85 * pull : 1; return k <= 0.01 ? null : <g key={s} opacity={k * o} transform={`translate(${x.toFixed(1)} ${(G.board - 3 - 14 * hot - 60 * (1 - k)).toFixed(1)})`}><rect x={-G.spine.w / 2} y={-hh} width={G.spine.w} height={hh} rx={7} fill={mixHex(tones[i % 4], c.active, 0.55 * hot)} stroke={mixHex(d, c.activeHi, hot)} strokeWidth={5} /><g transform={`translate(2 ${(-hh / 2).toFixed(1)}) rotate(-90)`}><SvgText x={0} y={0} size={G.spine.size} weight={700} mono halo={false}>{s}</SvgText></g></g>; })}</g>
        {/* one title, large */}
        {card > 0.01 && <g opacity={card} transform={`translate(0 ${(24 * (1 - card)).toFixed(1)})`} {...ROUND}><path d={`M ${slotX(R)} ${G.board + 30} Q ${slotX(R) + 10} ${K.y - 10} ${Math.max(K.x + 50, slotX(R))} ${K.y}`} fill="none" stroke={c.activeHi} strokeWidth={7} strokeDasharray="4 16" /><rect x={K.x} y={K.y} width={K.w} height={K.h} rx={24} fill={c.surface} stroke={c.active} strokeWidth={7} /><SvgText x={K.x + 44} y={K.y + 62} size={58} weight={700} mono anchor="start" fill={c.activeHi} halo={false}>{p.skills[R]}</SvgText><SvgText x={K.x + 44} y={K.y + 132} size={44} weight={650} anchor="start" opacity={on(T.whenAt)} halo={false}>{T.about}</SvgText>
          <g opacity={on(T.costAt)}><SvgText x={K.x + 44} y={K.y + 206} size={44} weight={700} anchor="start" fill={c.ink2} halo={false}><tspan fill={c.activeHi}>{`about ${T.tokens} tokens`}</tspan>{`  ·  ${p.start} titles: about ${titleTokens(p)}`}</SvgText></g></g>}
        <path d={`M 96 ${G.floor} H 1824`} stroke={mixHex(c.structure, c.activeHi, clean)} strokeWidth={9 + 5 * clean} {...ROUND} />
        <Clerk x={G.claude.x} y={G.floor - 254 * G.claude.s} s={G.claude.s} m={1} look={look} opacity={ck} /><SvgText x={G.claude.x} y={G.name} size={48} weight={700} fill={c.claudeText} opacity={ck} halo={false}>{p.claude.name}</SvgText>
        {/* the request */}
        {ask > 0.01 && <g opacity={Math.min(1, ask)} transform={`translate(${(G.ask.x + 60 * (1 - Math.min(1, ask))).toFixed(1)} ${G.ask.y})`} {...ROUND}><rect x={-G.ask.w / 2} y={-G.ask.h / 2} width={G.ask.w} height={G.ask.h} rx={30} fill={c.activeSoft} stroke={c.active} strokeWidth={7} /><SvgText x={0} y={2} size={G.ask.size} weight={700} halo={false}>{p.ask.text}</SvgText></g>}
        {/* the book comes down and opens */}
        {pull > 0.01 && open < 0.5 && <g transform={`translate(${lerp(slotX(R), B.x, pull).toFixed(1)} ${(lerp(G.board - h / 2, B.y, pull) - 30 * Math.sin(Math.PI * pull)).toFixed(1)})`} opacity={1 - open * 2} {...ROUND}><rect x={lerp(-45, -B.w / 4, pull)} y={-B.h / 2} width={lerp(90, B.w / 2, pull)} height={B.h} rx={10} fill={mixHex(tones[R % 4], c.active, 0.6)} stroke={c.activeHi} strokeWidth={7} /></g>}
        {open > 0.01 && <g opacity={Math.min(1, open * 2)} {...ROUND}><rect x={B.x - (B.w / 2 + 10) * open} y={by - 10} width={(B.w + 20) * open} height={B.h + 20} rx={14} fill={mixHex(c.active, d, 0.45)} stroke={c.activeHi} strokeWidth={6} /><rect x={B.x - (B.w / 2) * open} y={by} width={B.w * open} height={B.h} rx={6} fill={cream} />{open > 0.9 && <><g opacity={(open - 0.9) * 10}>{Array.from({ length: rows }, (_, i) => { const y = rowY(i), k = step(i), last = i === rows - 1; return <g key={i}>{last && ex > 0.01 && <rect x={bx + 78} y={y - 24} width={B.w - 96} height={48} rx={10} fill={c.active} opacity={0.42 * ex} />}<circle cx={bx + 44} cy={y} r={21} fill={mixHex(c.structure, mixHex(c.active, d, 0.35), k)} /><SvgText x={bx + 44} y={y + 2} size={29} weight={700} fill={c.ink} halo={false}>{i + 1}</SvgText>{last ? <SvgText x={bx + 86} y={y + 2} size={29} weight={700} mono anchor="start" fill={d} opacity={0.35 + 0.65 * ex} halo={false}>{p.extra.line}</SvgText> : <path d={`M ${bx + 88} ${y} h ${(B.w - 150) * [0.9, 0.62, 1, 0.76][i % 4]}`} stroke={d} strokeWidth={14} opacity={0.24 + 0.3 * k} />}</g>; })}</g></>}</g>}
        {/* the second page, only now */}
        {page > 0.01 && <g><path d={`M ${B.x + B.w / 2 + 14} ${rowY(rows - 1)} H ${lerp(B.x + B.w / 2 + 14, E.x - E.w / 2 - 14, page)}`} stroke={c.activeHi} strokeWidth={9} strokeDasharray="4 20" strokeDashoffset={-f * 1.6} {...ROUND} /><ReportSheet x={E.x} y={lerp(G.board + 40, E.y, page)} s={0.7 + 0.3 * page} w={E.w - 20} h={E.h} money="$" returns chart={ramp(f, p.extra.openAt + 16, 20, EASE.out)} opacity={page} /></g>}
        <SvgText x={B.x} y={G.name} size={46} weight={700} opacity={on(p.pull.readAt)} halo={false}>{p.pull.text}</SvgText><SvgText x={E.x} y={G.name} size={46} weight={700} opacity={on(p.extra.openAt + 12)} halo={false}>{p.extra.text}</SvgText>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
