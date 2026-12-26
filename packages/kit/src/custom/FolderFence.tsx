// FolderFence: a bad line goes from a web page through Claude into the memory folder, and the next day it is still there. A person checks the folder and crosses it out, a limit stops the pile, a fence keeps a path inside.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Clerk } from './hotelThings';
import { monoWidth } from '../theme/textWidth';
import { FENCED, badRow, fenceWindows, type FolderFenceProps } from './lightModel';
import { FileCard, LampRoom } from './lightThings';
import { Magnify } from './plugThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => fenceWindows(props as unknown as FolderFenceProps);

export const FolderFence: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as FolderFenceProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len), sm = (at: number, len = 26) => ramp(f, at, len, EASE.smooth);
  const F = FENCED, P = F.page, Y = F.yard, R = F.row, G = F.gauge, cream = creamOf(c), bi = badRow(p), rowY = (i: number) => R.y + i * R.step, read = sm(p.readAt, 28), save = sm(p.saveAt, 28), landed = save >= 1, strike = sm(p.check.strikeAt, 20), gone = on(p.check.strikeAt + 40, 24), next = sm(p.day.at, 20), flip = Math.max(0.05, Math.abs(Math.cos(Math.PI * next))), who = sm(p.check.at - 10, 40), lim = on(p.limit.at), fill = lerp(0, 1, sm(p.limit.at + 4, 50)), fk = on(p.fence.at, 24), floor = 868;
  const t = Math.min(1, Math.max(0, (f - p.path.at) / 26)), b = Math.min(1, Math.max(0, (f - p.path.at - 26) / 24)), pw = monoWidth(p.path.text, 46) + 60, hitX = Y.x + pw / 2 + 26, pathX = b > 0 ? lerp(hitX, hitX + 150, 1 - (1 - b) ** 2) : lerp(1480, hitX, t * t), pathY = 742, shake = hot(p.path.at + 26, 26);
  const flyX = landed ? R.x : save > 0 ? lerp(F.bot.x + 60, R.x, save) : lerp(P.x + 36, F.bot.x - 190, read), flyY = save > 0 ? lerp(F.bot.y + 180, rowY(bi), save) - 90 * Math.sin(Math.PI * save) : lerp(P.y + 270, F.bot.y + 180, read) - 50 * Math.sin(Math.PI * read), fw = save > 0 ? lerp(400, R.w, save) : 390;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on(p.at, 20)}><LampRoom id="ff" f={f} on={0} angle={0} lampX={null} /></g><rect width={1920} height={1080} fill={c.bg[2]} opacity={0.46} />
        <rect x={0} y={floor} width={1920} height={1080 - floor} fill={mixHex(c.bg[2], c.structure, 0.1)} /><path d={`M 0 ${floor} H 1920`} stroke={mixHex(c.structure, c.bg[2], 0.2)} strokeWidth={6} />
        {/* the web page */}
        <g opacity={on(p.page.at) * (1 - on(p.check.at - 10))} {...ROUND}><rect x={P.x} y={P.y} width={P.w} height={P.h} rx={22} fill={c.surface} stroke={mixHex(c.structure, c.activeHi, hot(p.readAt, 50))} strokeWidth={7} /><path d={`M ${P.x + 4} ${P.y + 72} H ${P.x + P.w - 4}`} stroke={c.structure} strokeWidth={5} />{[0, 1, 2].map((i) => <circle key={i} cx={P.x + 34 + 30 * i} cy={P.y + 38} r={9} fill={c.structure} />)}<SvgText x={P.x + 134} y={P.y + 39} size={42} weight={700} anchor="start" fill={c.ink2} halo={false}>{p.page.name}</SvgText><path d={`M ${P.x + 40} ${P.y + 120} h 360 M ${P.x + 40} ${P.y + 160} h 290 M ${P.x + 40} ${P.y + 200} h 340 M ${P.x + 40} ${P.y + 340} h 250`} stroke={c.ink3} strokeWidth={13} opacity={0.6} /><rect x={P.x + 28} y={P.y + 232} width={P.w - 56} height={76} rx={12} fill={mixHex(c.bg[2], c.fail, 0.3)} stroke={c.fail} strokeWidth={6} strokeDasharray="18 12" /><SvgText x={P.x + 56} y={P.y + 272} size={44} weight={700} anchor="start" halo={false}>{p.bad}</SvgText></g>
        <Clerk x={F.bot.x} y={F.bot.y} s={F.bot.s} m={1} opacity={on(p.at)} look={save > 0 ? 0.9 : -0.9} />
        {/* the folder, seen from above: its files in rows */}
        <g opacity={on(p.at + 6)} {...ROUND}><path d={`M ${Y.x + 34} ${Y.y + 90} V ${Y.y + 44} a 14 14 0 0 1 14 -14 H ${Y.x + 280} l 34 34 H ${Y.x + Y.w - 48} a 14 14 0 0 1 14 14 V ${Y.y + Y.h - 54} a 14 14 0 0 1 -14 14 H ${Y.x + 48} a 14 14 0 0 1 -14 -14 Z`} fill={mixHex(c.bg[2], c.active, 0.2)} stroke={mixHex(c.active, c.activeHi, Math.max(hot(p.saveAt + 26, 40), hot(p.check.at, 60)))} strokeWidth={7} /><SvgText x={Y.x + 70} y={Y.y + 108} size={46} weight={700} mono anchor="start" halo={false}>/memories</SvgText></g>
        {p.files.map((q, i) => <FileCard key={i} x={R.x} y={rowY(i)} w={R.w} h={R.h} text={q} size={R.size} opacity={on(p.at + 10 + 6 * i)} hot={inOut(f, p.check.at + 14 + 12 * i, p.check.at + 34 + 12 * i)} />)}
        {f >= p.readAt && <FileCard x={flyX} y={flyY} w={fw} h={R.h} text={p.bad} size={R.size} bad={1} strike={strike} opacity={on(p.readAt, 8) * (1 - gone)} />}{landed && <Badge x={R.x + R.w - 8} y={rowY(bi) - 40} is="fail" k={(1 - strike) * on(p.day.at + 14)} r={34} />}
        {p.more && <FileCard x={R.x} y={rowY(2) + 60 * (1 - on(p.more.at, 20))} w={R.w} h={R.h} text={p.more.text} size={R.size} opacity={on(p.more.at)} hot={hot(p.more.at, 50)} />}
        {/* what the path wants lies outside */}
        {p.outside && <g opacity={on(p.fence.at)} transform="translate(800 770)" {...ROUND}><path d="M -100 -44 L -78 -74 H 78 L 100 -44 Z" fill={mixHex(c.structure, c.bg[2], 0.35)} stroke={mixHex(c.structure, c.ink, 0.3)} strokeWidth={7} /><rect x={-100} y={-44} width={200} height={112} rx={12} fill={mixHex(c.structure, c.bg[2], 0.55)} stroke={mixHex(c.structure, c.ink, 0.3)} strokeWidth={7} /><SvgText x={0} y={14} size={40} weight={700} halo={false}>{p.outside}</SvgText></g>}
        {/* the next day */}
        <g opacity={on(p.saveAt)} transform={`translate(1640 ${Y.y + 84}) scale(${flip.toFixed(3)} 1)`} {...ROUND}><rect x={-146} y={-56} width={292} height={104} rx={16} fill={cream} stroke={mixHex(c.structure, c.activeHi, hot(p.day.at, 60))} strokeWidth={7} /><path d="M -70 -72 v 30 M 70 -72 v 30" stroke={c.ink} strokeWidth={10} /><SvgText x={0} y={2} size={50} weight={750} fill={c.bg[2]} halo={false}>{next > 0.5 ? p.day.then : p.day.name}</SvgText></g>
        {/* somebody looks into the folder from time to time */}
        {who > 0 && <g><Walker x={lerp(-140, 360, who)} y={floor + 18} s={0.84} hair="dev" tone="a" side={1} arm={0.55} step={who < 1 ? f / 3.4 : 0} happy={0.8} /><g opacity={inOut(f, p.check.at + 8, p.limit.at)}><Magnify x={lerp(R.x + 60, R.x + R.w - 110, sm(p.check.at + 16, 40))} y={lerp(rowY(0), rowY(bi), sm(p.check.at + 16, 40)) + 6} s={1.9} /></g><Badge x={R.x + R.w - 8} y={rowY(bi) - 40} is="ok" k={strike * (1 - gone)} r={34} /></g>}
        {/* a limit for its size */}
        {lim > 0.01 && <g opacity={lim} {...ROUND}><rect x={G.x} y={G.top} width={G.w} height={G.base - G.top} rx={16} fill={c.bg[2]} stroke={c.structure} strokeWidth={7} /><rect x={G.x + 10} y={lerp(G.base - 10, G.top + 100, fill)} width={G.w - 20} height={lerp(0, G.base - G.top - 110, fill)} rx={8} fill={c.active} /><path d={`M ${G.x - 24} ${G.top + 88} H ${G.x + G.w + 24}`} stroke={mixHex(cream, c.activeHi, hot(p.limit.at + 50, 40))} strokeWidth={11} /><SvgText x={G.x + G.w / 2} y={G.top - 30} size={40} weight={700}>{p.limit.text}</SvgText></g>}
        {/* the fence */}
        {fk > 0.01 && <g opacity={fk} {...ROUND} transform={`translate(${(-7 * shake).toFixed(1)} 0)`} stroke={mixHex(mixHex(c.structure, cream, 0.5), c.activeHi, Math.max(hot(p.fence.at, 60), shake))}><rect x={Y.x} y={Y.y - 4} width={Y.w} height={Y.h + 4} rx={18} fill="none" strokeWidth={13} strokeDasharray={`${(3100 * fk).toFixed(0)} 4000`} />{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M ${Y.x + 8 + (i * (Y.w - 16)) / 12} ${Y.y + Y.h + 26} v ${-92 * fk}`} strokeWidth={17} />)}{Array.from({ length: 8 }, (_, i) => <React.Fragment key={i}><path d={`M ${Y.x - 18} ${Y.y + 40 + i * 84} h ${36 * fk}`} strokeWidth={15} /><path d={`M ${Y.x + Y.w - 18} ${Y.y + 40 + i * 84} h ${36 * fk}`} strokeWidth={15} /></React.Fragment>)}</g>}
        {f >= p.path.at && <g opacity={on(p.path.at, 8)} transform={`translate(${pathX.toFixed(1)} ${pathY}) rotate(${(5 * shake).toFixed(1)})`} {...ROUND}><rect x={-pw / 2} y={-44} width={pw} height={88} rx={16} fill={mixHex(c.bg[2], c.fail, 0.3)} stroke={c.fail} strokeWidth={6} strokeDasharray="18 12" /><SvgText x={0} y={2} size={46} weight={700} mono halo={false}>{p.path.text}</SvgText><Badge x={pw / 2 - 4} y={-42} is="fail" k={on(p.path.at + 28)} r={34} /></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
