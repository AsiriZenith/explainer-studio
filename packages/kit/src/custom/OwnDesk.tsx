// OwnDesk: the kitchen again, now with the real names: main agent, subagent, task. Then two desks with a wall between them. On the left the whole chat, with the dog in it; on the right an empty desk that gets its own instructions and one task. The work stays there, one report comes back.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { Cook } from './cookThings';
import { Walker } from './doorThings';
import { BigNote, KitchenStreet, LookLine, PagePile60, ReportCard, RunBot, TopicSign } from './errandThings';
import { GROUND, PLACES, ROOMS, SHEET, flyAt, ownDeskWindows, type OwnDeskProps } from './errandModel';
import { ROUND, bump, lerp } from './flowShared';
import { Dog, DogSign } from './groundThings';
import { Badge } from './hotelThings';
import { deskTop } from './newsModel';
import { NewsDesk, NewsRoom, Plate } from './newsThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => ownDeskWindows(props as unknown as OwnDeskProps);

export const OwnDesk: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as OwnDeskProps, f = useCurrentFrame(), c = usePalette(), on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), hot = (at: number | undefined, len = 46) => (at === undefined ? 0 : bump(f, at, len));
  const P = PLACES, R = ROOMS, B = R.board, a = p.you.then ? ramp(f, p.you.then.at, 22, EASE.smooth) : 0, b = p.neighbor.then ? ramp(f, p.neighbor.then.at, 22, EASE.smooth) : 0, n = p.note.then ? on(p.note.then.at, 20) : 0, give = ramp(f, p.giveAt, 24, EASE.smooth), T = ramp(f, p.desksAt - 14, 26, EASE.smooth), top = deskTop(R.s), pile = 26 * ramp(f, p.workAt, p.report.at - p.workAt, (t) => t), home = ramp(f, p.report.at, p.report.homeAt - p.report.at, EASE.smooth), rep = flyAt({ x: R.pile - 20, y: top - 150 }, { x: R.home, y: top - 78 }, 150, home), blind = hot(p.chat.blindAt, 60), blindDog = hot(p.dog.blindAt, 60), sees = Math.max(on(p.sees.own.at), on(p.sees.task.at)), eye = { x: R.sub - 100, y: top - 160 }, look = f < p.sees.own.at ? (f >= p.chat.blindAt ? -1 : 0) : f < p.workAt ? (f < p.sees.task.at ? -0.8 : 0.8) : 0.5;
  const swap = (x: number, name: OwnDeskProps['you'], t: number) => <><SvgText x={x} y={906 - 12 * t} size={50} weight={700} opacity={on(name.at) * (1 - t)}>{name.name}</SvgText>{name.then && <SvgText x={x} y={906 + 12 * (1 - t)} size={50} weight={750} fill={c.activeHi} opacity={t}>{name.then.name}</SvgText>}</>;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {T < 1 && <g>
          <KitchenStreet f={f} name={p.store} lit={1}><Cook x={P.cook} y={GROUND} s={P.people} claude={a} side={1} arm={0.75 * (1 - give)} look={0.8} /></KitchenStreet>
          <Walker x={P.door} y={GROUND + 6} s={P.people} hair="dev" tone="a" side={-1} arm={0.6} happy={0.8} opacity={1 - b} /><RunBot x={P.door + 10} y={GROUND + 4} s={0.84} look={-0.8} opacity={b} />
          {swap(P.cook, p.you, a)}{swap(P.door + 20, p.neighbor, b)}
          <BigNote x={lerp(SHEET.x, P.door + 14, give)} y={lerp(SHEET.y, 724, give)} s={lerp(1, 0.34, give)} w={SHEET.w} h={SHEET.h} word={p.note.word} size={SHEET.size} hot={Math.max(hot(p.note.at, 40), hot(p.note.then?.at, 40))} /><SvgText x={SHEET.x} y={SHEET.y + 164} size={SHEET.name} weight={700} fill={mixHex(c.ink, c.activeHi, n)} opacity={1 - give}>{n > 0.5 && p.note.then ? p.note.then.name : p.note.name}</SvgText>
        </g>}
        {T > 0 && <g opacity={T}>
          <NewsRoom f={f} id="own" windows={[]} lamps={[R.sub]} lampK={0.7} />
          {/* on this side: the chat, the dog, the main agent */}
          <g opacity={on(p.chat.at)} {...ROUND}><rect x={B.x} y={B.y} width={B.w} height={B.h} rx={24} fill={c.surface} stroke={mixHex(c.structure, c.activeHi, blind)} strokeWidth={6 + 3 * blind} /><SvgText x={B.x + B.w / 2} y={B.y + 42} size={40} weight={700} halo={false}>{p.chat.name}</SvgText><path d={`M ${B.x + 4} ${B.y + 76} H ${B.x + B.w - 4}`} stroke={c.structure} strokeWidth={5} />
            <rect x={B.x + 130} y={B.y + 98} width={236} height={128} rx={24} fill={mixHex(c.user, c.active, 0.4 * blindDog)} stroke={mixHex(c.active, c.activeHi, blindDog)} strokeWidth={5 + 3 * blindDog} /><DogSign x={B.x + 238} y={B.y + 164} s={0.58} /><rect x={B.x + 24} y={B.y + 246} width={196} height={64} rx={20} fill={c.claudeSoft} stroke={c.claude} strokeWidth={5} /><path d={`M ${B.x + 50} ${B.y + 278} h 140`} stroke={c.claude} strokeWidth={9} opacity={0.7} /><rect x={B.x + 150} y={B.y + 330} width={216} height={70} rx={20} fill={c.user} stroke={c.active} strokeWidth={5} /><TopicSign x={B.x + 208} y={B.y + 365} s={0.5} icon="sea" /><TopicSign x={B.x + 260} y={B.y + 365} s={0.5} icon="sun" /><TopicSign x={B.x + 312} y={B.y + 365} s={0.5} icon="money" /></g>
          <Dog x={R.dog.x} y={GROUND} s={R.dog.s} wag={f / 5} happy={0.8} opacity={on(p.dog.at)} />
          <NewsDesk x={R.main} s={R.s} w={R.w} who={2} claude={1} look={home > 0.6 ? 0.8 : -0.5} hot={hot(p.report.homeAt, 50)} ok={0} name={<Plate x={R.main} s={R.s} text={p.you.then?.name ?? p.you.name} />} />
          {/* on that side: an empty desk */}
          <NewsDesk x={R.sub} s={R.s} w={R.w} who={1} claude={1} look={look} hot={Math.max(hot(p.emptyAt, 60), 0.6 * hot(p.workAt, 60))} lamp={1} name={<Plate x={R.sub} s={R.s} text={p.neighbor.then?.name ?? p.neighbor.name} />}><PagePile60 x={R.pile - 26} y={top - 8} n={pile} s={0.82} w={170} /></NewsDesk>
          {[{ K: R.own, text: p.sees.own.text, at: p.sees.own.at, own: true }, { K: R.task, text: p.sees.task.text, at: p.sees.task.at, own: false }].map(({ K, text, at, own }) => { const h = hot(at, 60); return <g key={text} opacity={on(at)} transform={`translate(0 ${(-22 * (1 - on(at))).toFixed(1)})`} {...ROUND}><rect x={K.x} y={K.y} width={K.w} height={K.h} rx={16} fill={mixHex(c.ink, c.structure, 0.12)} stroke={mixHex(c.active, c.activeHi, h)} strokeWidth={7 + 3 * h} /><rect x={K.x + 5} y={K.y + 5} width={K.w - 10} height={62} rx={12} fill={mixHex(c.active, c.bg[2], 0.35)} /><SvgText x={K.x + K.w / 2 - 8} y={K.y + 38} size={36} weight={750} halo={false}>{text}</SvgText>{own ? <path d={`M ${K.x + 30} ${K.y + 100} h ${K.w - 80} M ${K.x + 30} ${K.y + 134} h ${K.w - 130} M ${K.x + 30} ${K.y + 168} h ${K.w - 100}`} stroke={c.bg[2]} strokeWidth={13} opacity={0.42} /> : p.sees.task.lines.map((l, i) => <SvgText key={l} x={K.x + 24} y={K.y + 106 + 54 * i} size={38} weight={700} anchor="start" fill={c.bg[2]} halo={false}>{l}</SvgText>)}<Badge x={K.x + K.w + 2} y={K.y - 6} is="ok" k={on(at + 10)} r={32} /></g>; })}
          {/* the wall: no look goes through it */}
          <rect x={R.wall - 17} y={126} width={34} height={GROUND - 126} fill={mixHex(c.structure, c.bg[2], 0.35)} stroke={mixHex(c.structure, c.ink, 0.3)} strokeWidth={6} />
          <g opacity={1 - sees}><LookLine a={eye} b={{ x: R.wall + 40, y: 420 }} k={ramp(f, p.chat.blindAt, 20, EASE.smooth)} /><Badge x={R.wall} y={414} is="fail" k={on(p.chat.blindAt + 16)} r={38} /><LookLine a={{ x: eye.x, y: eye.y + 40 }} b={{ x: R.wall + 40, y: 640 }} k={ramp(f, p.dog.blindAt, 16, EASE.smooth)} /><Badge x={R.wall} y={646} is="fail" k={on(p.dog.blindAt + 12)} r={38} /></g>
          <ReportCard x={rep.x} y={rep.y} s={lerp(0.9, 0.84, home)} turn={-7 * Math.sin(Math.PI * home)} opacity={on(p.report.at - 6)} hot={hot(p.report.at, 40)} ok={on(p.report.homeAt)} />
          <SvgText x={R.sub} y={908} size={R.fork} weight={650} fill={c.ink2} opacity={on(p.fork.at)}>{p.fork.text}</SvgText>
        </g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
