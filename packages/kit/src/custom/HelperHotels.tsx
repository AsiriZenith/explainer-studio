// HelperHotels: a chat about a vacation, the first message names a dog. A small helper runs along the beach, reads sixty pages and brings three photos of hotels. Then every photo gets its sign: no dogs.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { HotelPhoto, LoosePage, PagePile60, RunBot, DarkSea, TopicSign } from './errandThings';
import { CARDS, CHAT, flyAt, hotelsWindows, pagesAt, type HelperHotelsProps } from './errandModel';
import { ROUND, bump, lerp } from './flowShared';
import { Dog, DogSign } from './groundThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => hotelsWindows(props as unknown as HelperHotelsProps);

export const HelperHotels: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as HelperHotelsProps, f = useCurrentFrame(), c = usePalette(), on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), hot = (at: number | undefined, len = 46) => (at === undefined ? 0 : bump(f, at, len));
  const G = CHAT, F = G.first, R = G.reply, first = Math.max(hot(p.chat.first.at, 40), ...p.chat.first.pulses.map((a) => hot(a, 60))), run = ramp(f, p.helper.at, p.helper.thereAt - p.helper.at, EASE.smooth), hx = lerp(G.x + G.w - 60, 1330, run), n = pagesAt(p.pages, f), k = on(p.chat.at, 20), dogIn = ramp(f, p.dog.at, 40, EASE.smooth), dx = lerp(2140, 1010, dogIn), sad = on(p.signsAt[2]), asks = on(p.wonderAt);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <DarkSea id="errand" x={0} w={1920} y={470} beach={660} bottom={1080} f={f} moon={0.93} />
        {/* the helper works on the beach */}
        <PagePile60 x={1610} y={868} n={n} opacity={on(p.pages.at)} />
        {Array.from({ length: 12 }, (_, i) => { const a = p.pages.at + ((p.pages.until - p.pages.at) * i) / 12, t = ramp(f, a - 10, 16, EASE.smooth), q = flyAt({ x: 1900, y: 380 + 40 * (i % 4) }, { x: 1610, y: 850 - (300 * i) / 12 }, 60, t); return t <= 0 || t >= 1 ? null : <LoosePage key={i} x={q.x} y={q.y} s={0.9} turn={60 * (1 - t) * (i % 2 ? 1 : -1)} />; })}
        <SvgText x={1730} y={786} size={76} weight={750} mono anchor="start" fill={mixHex(c.ink, c.activeHi, hot(p.pages.until, 40))} opacity={on(p.pages.at)}>{n}</SvgText><SvgText x={1730} y={846} size={44} weight={700} anchor="start" opacity={on(p.pages.at)}>pages</SvgText>
        <RunBot x={hx} y={872} s={0.62} step={run > 0 && run < 1 ? f / 2.6 : 0} lean={run > 0 && run < 1 ? 7 : 0} look={run >= 1 && f < p.pages.until ? 0.9 : f >= p.wonderAt ? -0.9 : 0} worry={asks} opacity={on(p.helper.at, 8)} />
        {f >= p.wonderAt && <g opacity={asks}><circle cx={1444} cy={640} r={46} fill={c.surface} stroke={c.claude} strokeWidth={6} /><SvgText x={1444} y={643} size={62} weight={750} halo={false}>?</SvgText></g>}
        <Dog x={dx} y={872} s={0.72} step={dogIn < 1 ? f / 3 : 0} wag={sad > 0.5 ? 0 : f / 3} happy={1 - 1.2 * sad} opacity={on(p.dog.at, 8)} />
        {/* three wonderful hotels */}
        {p.hotels.map((h, i) => { const t = ramp(f, h.at, 24, EASE.out), q = flyAt({ x: 1240, y: 640 }, { x: CARDS.xs[i], y: CARDS.y }, 90, t); return f < h.at ? null : <HotelPhoto key={i} id={`trip-${i}`} x={q.x} y={q.y} s={lerp(0.3, 1, t)} opacity={Math.min(1, 3 * t)} kind={i} price={h.price} priceK={on(p.pricesAt + 4 * i)} stars={on(p.pricesAt + 16 + 4 * i)} sign={on(p.signsAt[i], 12)} dogs={false} hot={hot(p.pricesAt + 5 * i, 40)} tilt={[-1.6, 0.8, 1.8][i]} />; })}
        {/* the chat */}
        <g opacity={k} {...ROUND}><rect x={G.x} y={G.y} width={G.w} height={G.h} rx={34} fill={c.surface} stroke={c.structure} strokeWidth={6} /><path d={`M ${G.x + 4} ${G.y + G.head} H ${G.x + G.w - 4}`} stroke={c.structure} strokeWidth={5} /><SvgText x={G.x + G.w / 2} y={G.y + G.head / 2 + 3} size={46} weight={750} halo={false}>{p.chat.name}</SvgText></g>
        <g opacity={on(p.chat.first.at)}><rect x={F.x} y={F.y} width={F.w} height={F.h} rx={30} fill={mixHex(c.user, c.active, 0.5 * first)} stroke={mixHex(c.active, c.activeHi, first)} strokeWidth={6 + 4 * first} /><SvgText x={F.x - 22} y={F.y + F.h / 2} size={40} weight={700} anchor="end" fill={c.ink2} halo={false}>{p.chat.who}</SvgText>{p.chat.first.lines.map((l, i) => <SvgText key={i} x={F.x + 30} y={F.y + F.h / 2 + (i - (p.chat.first.lines.length - 1) / 2) * 62 + 3} size={F.size} weight={700} anchor="start" opacity={i === p.chat.first.lines.length - 1 ? on(p.chat.first.dogAt) : 1} halo={false}>{l}</SvgText>)}<DogSign x={F.x + F.w - 106} y={F.y + F.h / 2 + 8} s={0.6 * (1 + 0.14 * first)} opacity={on(p.chat.first.dogAt + 6)} /></g>
        {p.chat.topics.map((t, i) => <g key={i} opacity={on(t.at)}><circle cx={G.topics.xs[i]} cy={G.topics.y} r={58} fill={i % 2 ? c.claudeSoft : c.user} stroke={i % 2 ? c.claude : c.active} strokeWidth={5} /><TopicSign x={G.topics.xs[i]} y={G.topics.y} s={0.92} icon={t.icon} /></g>)}
        <g opacity={on(p.chat.reply.at)}><rect x={R.x} y={R.y} width={R.w} height={R.h} rx={30} fill={c.claudeSoft} stroke={c.claude} strokeWidth={6} /><SvgText x={R.x + 32} y={R.y + R.h / 2 + 3} size={R.size} weight={700} anchor="start" halo={false}>{p.chat.reply.text}</SvgText></g>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
