// SitterNames: the same kitchen with the real names. The note becomes CLAUDE.md, the sitter becomes a new session (Claude), who has never been here and reads the note; three lines nobody can guess. Then the two places of the file, project and home folder, and the command that writes a first version.
import React from 'react';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { LookLine, RunBot } from './errandThings';
import { EASE, ramp } from '../fixtures/Polish';
import { ROUND, lerp } from './flowShared';
import { Clerk, Person, SwapName } from './hotelThings';
import { House } from './keyThings';
import { MemFolder, NamePlate } from './lightThings';
import { HOME, NOTE, PLACES, nameWindows, type SitterNamesProps } from './sitterModel';
import { Cat, CatBowl, HomeKitchen, KeyBunch, NamedPage, NoteSheet, useBeat } from './sitterThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => nameWindows(props as unknown as SitterNamesProps);
const out = (a: number, b: number, l: number) => ramp(a, b, l, EASE.out);

export const SitterNames: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as SitterNamesProps, { f, on, glow, sm } = useBeat(), c = usePalette(), H = HOME, T = H.table, cut = p.places[0].at - 8, k2 = sm(cut - 6, 16), ny = 478, plateY = 232;
  const m = sm(p.sitter.then!.at, 20), come = sm(p.sitter.then!.at + 4, 50), bx = lerp(1980, H.sitter + 10, come), reading = f >= p.readAt && f < p.lines[0].at + 30, B = PLACES.box, X = PLACES.term, typed = Math.max(0, Math.min(p.command.text.length, Math.round((p.command.text.length * (f - p.command.at)) / Math.max(1, p.command.doneAt - p.command.at)))), wr = Math.min(1, Math.max(0, (f - p.writeAt) / 46));
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {k2 < 0.99 && <g opacity={on(p.at, 16) * (1 - k2)}>
          <HomeKitchen id="sn" f={f} min={300} lampX={1260} study="Study"><KeyBunch x={T.x + 180} y={T.top - 4} />
            {m < 0.99 && <Walker x={H.sitter + 10} y={H.floor + 22} s={0.92} hair="dev" tone="b" side={-1} arm={0.7} opacity={1 - m} />}
            {come > 0 && <RunBot x={bx} y={H.floor + 22} s={0.98} step={come < 1 ? f / 4 : 0} look={-1.2} worry={on(p.freshAt) * (1 - on(p.readAt + 10))} />}
          </HomeKitchen>
          <CatBowl x={H.bowl.x} y={H.bowl.y} food={0.8} /><Cat x={H.cat.x} y={H.cat.y} f={f} look={0.6} />
          <NoteSheet x={NOTE.x} y={ny} rows={p.lines.map((l) => ({ text: l.text, k: on(l.at - 4), hot: glow(l.at - 4, 60) }))} hot={Math.max(glow(p.note.then!.at, 50), glow(p.readAt, 60))} s={lerp(0.8, 1, on(p.at + 4))} opacity={on(p.at + 4)} />
          <NamePlate x={NOTE.x} y={plateY} w={440} h={92} hot={glow(p.note.then!.at, 60)}><SwapName x={NOTE.x} y={plateY + 2} f={f} n={p.note} size={54} ramp={out} /></NamePlate>
          <NamePlate x={H.sitter + 14} y={330} w={320} h={84} hot={glow(p.sitter.then!.at, 60)}><SwapName x={H.sitter + 14} y={332} f={f} n={p.sitter} size={46} ramp={out} /></NamePlate>
          {[0, 1, 2].map((i) => <SvgText key={i} x={[1130, 1448, 1486][i]} y={[470, 470, 560][i] - 8 * Math.sin(f / 12 + i)} size={78} weight={800} fill={c.activeHi} opacity={on(p.freshAt + 8 * i) * (1 - on(p.readAt - 4))}>?</SvgText>)}
          <LookLine a={{ x: H.sitter - 100, y: 560 }} b={{ x: NOTE.x + NOTE.w / 2 + 10, y: 480 }} k={sm(p.readAt, 18)} hot={1} opacity={reading ? 1 : 1 - on(p.lines[0].at + 30)} />
        </g>}
        {/* the two places */}
        {k2 > 0.01 && <g opacity={k2}>{p.places.map((q, i) => { const b = B[i], h = Math.max(glow(q.at, 70), glow(q.whoAt, 60)), k = i === 0 ? 1 : on(q.at - 8), cx = b.x + b.w / 2; return <g key={q.name} opacity={lerp(0.25, 1, k)}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={30} fill={mixHex(c.bg[2], c.structure, 0.14)} stroke={mixHex(c.structure, c.activeHi, h)} strokeWidth={7} /><SvgText x={cx} y={b.y + 56} size={PLACES.name} weight={750} fill={mixHex(c.ink, c.activeHi, h)} halo={false}>{q.name}</SvgText>
          {i === 0 ? <g><MemFolder x={b.x + 236} y={b.y + 268} w={360} h={270} hot={h} pocket={0.3}><NamedPage x={0} y={-24} s={0.78} name="CLAUDE.md" hot={glow(q.at, 60)} /></MemFolder>{[0, 1, 2].map((j) => <Person key={j} x={b.x + 512 + j * 122} y={b.y + 226 - (j === 1 ? 22 : 0)} s={0.62} hair={(['long', 'short', 'dev'] as const)[j]} tone={(['a', 'n', 'b'] as const)[j]} opacity={on(q.whoAt + 6 * j)} happy={0.8} />)}</g>
            : <g><House x={b.x + 216} y={b.y + 412} s={0.46} lit={k} open={0} /><NamedPage x={b.x + 216} y={b.y + 338} s={0.62} name="CLAUDE.md" hot={glow(q.at, 60)} opacity={k} /><Person x={b.x + 458} y={b.y + 250} s={0.66} hair="long" tone="a" opacity={on(q.whoAt)} happy={0.9} />{[0, 1, 2].map((j) => { const ek = on(p.everyAt + 6 * j), y = b.y + 142 + j * 104; return <g key={j} opacity={ek}><path d={`M ${b.x + 552} ${b.y + 270} L ${b.x + 640} ${y}`} stroke={c.activeHi} strokeWidth={7} strokeDasharray="3 17" {...ROUND} /><MemFolder x={b.x + 724} y={y} w={128} h={84} hot={glow(p.everyAt + 6 * j, 50)} pocket={0.4} /></g>; })}</g>}
          <SvgText x={cx} y={b.y + b.h - 48} size={PLACES.who} weight={700} fill={c.activeHi} opacity={on(q.whoAt)} halo={false}>{q.who}</SvgText></g>; })}
          {/* the command: Claude writes a first version */}
          <g opacity={on(p.command.at - 40)}><rect x={X.x} y={X.y} width={X.w} height={X.h} rx={26} fill={c.surface} stroke={mixHex(c.structure, c.activeHi, glow(p.command.doneAt, 60))} strokeWidth={7} /><SvgText x={X.x + 50} y={X.y + X.h / 2 + 2} size={X.size} weight={700} mono anchor="start" fill={c.ink2} halo={false}>&gt;</SvgText><SvgText x={X.x + 120} y={X.y + X.h / 2 + 2} size={X.size} weight={700} mono anchor="start" fill={c.activeHi} halo={false}>{p.command.text.slice(0, typed)}</SvgText>{f < p.writeAt && f % 24 < 13 && <rect x={X.x + 126 + typed * X.size * 0.6} y={X.y + X.h / 2 - 32} width={20} height={64} fill={c.active} />}</g>
          {f >= p.writeAt - 6 && <g opacity={on(p.writeAt - 6)}><Clerk x={1060} y={806} s={0.62} m={1} look={1} /><rect x={1000 - 70} y={888} width={260} height={120} fill={c.bg[2]} opacity={0} /><path d="M 1160 796 H 1290" stroke={c.claude} strokeWidth={10} strokeDasharray="3 20" {...ROUND} /><NamedPage x={1500} y={808} s={0.9} w={360} name="CLAUDE.md" lines={wr} hot={0.4 + 0.6 * glow(p.writeAt + 40, 50)} /></g>}
        </g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
