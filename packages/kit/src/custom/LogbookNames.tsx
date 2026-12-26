// LogbookNames: the keeper gets the real name (Session) and becomes Claude; the desk is cleared and somebody new sits down; the logbook becomes a folder with small files that stands outside; the next one looks into it, and writes a new file.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { Badge, Clerk, SwapName } from './hotelThings';
import { NAMED, namedWindows, type LogbookNamesProps } from './lightModel';
import { CoverBook, FileCard, LampRoom, MemFolder, NamePlate, Keep } from './lightThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => namedWindows(props as unknown as LogbookNamesProps);

export const LogbookNames: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as LogbookNamesProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len), sm = (at: number, len = 26) => ramp(f, at, len, EASE.smooth);
  const N = NAMED, F = N.frame, B = N.bot, G = N.folder, cream = creamOf(c), m = sm(p.keeper.then!.at, 24), clear = sm(p.endAt, 34), leave = sm(p.endAt + 10, 34), enter = sm(p.goneAt + 14, 36), toFolder = sm(p.book.then!.at, 26), look = sm(p.look.at, 40), wr = sm(p.write.at, 16), fly = sm(p.write.landAt - 26, 26), files = [...p.files, { name: p.write.name, at: p.write.landAt }], fileY = (i: number) => -G.h / 2 + 92 + i * N.file.step;
  const papers: Array<[number, number, number]> = [[-190, -58, -7], [-20, -66, 4], [168, -56, 9]], lit = Math.max(hot(p.look.at, 90), hot(p.write.landAt, 60), hot(p.book.at, 50));
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on(p.at, 20)}><LampRoom id="ln" f={f} on={0.55} angle={0.5 + f / 60} lampX={196} /></g><rect width={1920} height={1080} fill={c.bg[2]} opacity={0.42} />
        {/* one session: a frame around the one who works and the desk */}
        <rect x={F.x} y={F.y} width={F.w} height={F.h} rx={34} fill={mixHex(c.bg[2], c.structure, 0.1)} fillOpacity={0.78} stroke={mixHex(c.structure, c.activeHi, hot(p.endAt, 60))} strokeWidth={7} opacity={on(p.at)} />
        <clipPath id="ln-f"><rect x={F.x + 4} y={F.y + 4} width={F.w - 8} height={F.h - 8} rx={30} /></clipPath>
        <g clipPath="url(#ln-f)">
          <g transform={`translate(${(-760 * leave).toFixed(1)} 0)`} opacity={on(p.at)}>{m < 0.99 && <Keep head x={B.x} y={B.y} s={B.s} hair="dev" tone="b" happy={0.4} opacity={1 - m} />}{m > 0.01 && <Clerk x={B.x} y={B.y} s={B.s} m={1} opacity={m} />}</g>
          {enter > 0.01 && <Clerk x={B.x + 760 * (1 - enter)} y={B.y} s={B.s} m={1} look={look > 0 && f < p.write.at ? 1 : 0} worry={1 - on(p.look.at + 30)} />}
          <g opacity={on(p.at)} {...ROUND}>{papers.map(([dx, dy, r], i) => { const t = Math.min(1, Math.max(0, clear * 1.5 - 0.2 * i)); return <g key={i} opacity={1 - t} transform={`translate(${B.x + dx + 120 * t * (i - 1)} ${N.desk.y + dy - 190 * t}) rotate(${r + 40 * t * (i - 1)})`}><rect x={-74} y={-48} width={148} height={100} rx={8} fill={cream} stroke={c.structure} strokeWidth={5} /><path d="M -50 -20 h 96 M -50 4 h 70 M -50 28 h 86" stroke={c.bg[2]} strokeWidth={8} opacity={0.5} /></g>; })}
            <path d={`M ${B.x - N.desk.w / 2} ${N.desk.y} H ${B.x + N.desk.w / 2} V ${N.desk.y + 220} H ${B.x - N.desk.w / 2} Z`} fill={mixHex(c.bg[2], c.structure, 0.3)} stroke={c.structure} strokeWidth={7} /><path d={`M ${B.x - N.desk.w / 2 - 20} ${N.desk.y} H ${B.x + N.desk.w / 2 + 20}`} stroke={mixHex(c.structure, c.ink, 0.35)} strokeWidth={20} /></g>
          <g opacity={on(p.skills.at)}><Badge x={B.x - 256} y={N.desk.y + 66} is="ok" k={on(p.skills.at)} r={30} /><SvgText x={B.x - 206} y={N.desk.y + 68} size={46} weight={700} anchor="start" halo={false}>{p.skills.text}</SvgText></g>
          <g opacity={on(p.last.at) * (1 - (p.known ? on(p.known.at) : 0))}><circle cx={B.x - 256} cy={N.desk.y + 138} r={30} fill={c.bg[2]} stroke={c.ink3} strokeWidth={5} /><path d={`M ${B.x - 270} ${N.desk.y + 138} h 28`} stroke={c.ink2} strokeWidth={8} {...ROUND} /><SvgText x={B.x - 206} y={N.desk.y + 140} size={46} weight={700} anchor="start" fill={c.ink2} halo={false}>{p.last.text}</SvgText></g>
          {p.known && <g opacity={on(p.known.at)}><Badge x={B.x - 256} y={N.desk.y + 138} is="ok" k={on(p.known.at)} r={30} /><SvgText x={B.x - 206} y={N.desk.y + 140} size={46} weight={700} anchor="start" halo={false}>{p.known.text}</SvgText></g>}
        </g>
        <NamePlate x={B.x} y={N.plate.y} w={440} h={N.plate.h} hot={hot(p.keeper.then!.at, 50)} opacity={on(p.at)}><SwapName x={B.x} y={N.plate.y + 2} f={f} n={p.keeper} size={N.plate.size} ramp={(a, b, l) => ramp(a, b, l, EASE.out)} /></NamePlate>
        {/* the logbook, outside of the frame */}
        <NamePlate x={G.x} y={N.plate.y} w={500} h={N.plate.h} hot={hot(p.book.then!.at, 50)} opacity={on(p.book.at)}><SwapName x={G.x} y={N.plate.y + 2} f={f} n={p.book} size={N.plate.size} ramp={(a, b, l) => ramp(a, b, l, EASE.out)} /></NamePlate>
        <CoverBook x={G.x} y={G.y} w={330} h={430} s={0.8 + 0.2 * on(p.book.at)} opacity={on(p.book.at) * (1 - toFolder)} hot={hot(p.book.at, 60)} turn={-4} />
        <MemFolder x={G.x} y={G.y} w={G.w} h={G.h} opacity={toFolder} hot={lit}>{files.map((q, i) => { const a = i < 2 ? on(q.at, 20) : f >= p.write.landAt ? 1 : 0; return a <= 0.01 ? null : <FileCard key={i} x={-G.w / 2 + 26} y={fileY(i) - 60 * (1 - a)} w={G.w - 52} h={N.file.h} text={q.name} size={N.file.size} mono opacity={a} hot={Math.max(hot(q.at, 50), look > 0.15 * i && f < p.look.at + 70 && i < 2 ? hot(p.look.at + 12 * i, 60) : 0)} />; })}</MemFolder>
        {/* reading: light goes from the folder to the desk; writing: a card goes back */}
        {look > 0 && f < p.look.at + 74 && <g opacity={1 - ramp(f, p.look.at + 54, 20, EASE.out)}><path d={`M ${G.x - G.w / 2 - 20} 420 Q 1250 330 ${lerp(G.x - G.w / 2 - 20, B.x + 130, look).toFixed(1)} ${lerp(420, B.y, look).toFixed(1)}`} fill="none" stroke={c.activeHi} strokeWidth={11} strokeDasharray="4 24" {...ROUND} /></g>}
        {wr > 0.01 && f < p.write.landAt && <FileCard x={lerp(B.x - 190, G.x - G.w / 2 + 26, fly)} y={lerp(N.desk.y - 56, G.y + fileY(2), fly) - 120 * Math.sin(Math.PI * fly)} w={G.w - 52} h={N.file.h} text={p.write.name} size={N.file.size} mono opacity={wr} hot={0.8} />}
        <g opacity={on(p.frame.at)}><SvgText x={G.x} y={G.y + G.h / 2 + 62} size={42} weight={700} fill={c.activeHi}>{p.frame.text}</SvgText></g>
        {p.note && <SvgText x={960} y={968} size={42} weight={650} fill={c.ink2} opacity={on(p.note.at)}>{p.note.text}</SvgText>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
