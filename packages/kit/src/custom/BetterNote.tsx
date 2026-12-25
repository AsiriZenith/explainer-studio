// BetterNote: the beach from the hook. The note that the helper had, and the three wrong hotels; a pencil adds what was missing, three other hotels come, and now the dog may come in.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { HotelPhoto, DarkSea } from './errandThings';
import { BETTER, CARDS, betterWindows, type BetterNoteProps } from './errandModel';
import { creamOf } from './cakeThings';
import { ROUND, bump, inOut } from './flowShared';
import { Pencil } from './formThings';
import { Dog } from './groundThings';
import { Badge } from './hotelThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => betterWindows(props as unknown as BetterNoteProps);

export const BetterNote: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as BetterNoteProps, f = useCurrentFrame(), c = usePalette(), on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), hot = (at: number | undefined, len = 46) => (at === undefined ? 0 : bump(f, at, len));
  const G = BETTER, k = on(p.note.at, 20), last = p.note.lines[p.note.lines.length - 1], writing = inOut(f, p.pencilAt, last.at + 34), now = p.note.lines.reduce((b, l, i) => (f >= l.at ? i : b), 0), typed = (at: number) => ramp(f, at, 20, (t) => t), glad = on(p.dogAt), px = G.x + 60 + 480 * (p.note.lines[now].added ? typed(p.note.lines[now].at) : 0);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <DarkSea id="better" x={0} w={1920} y={470} beach={660} bottom={1080} f={f} moon={2} />
        <g opacity={k} {...ROUND}><rect x={G.x} y={G.y} width={G.w} height={G.h} rx={24} fill={creamOf(c)} stroke={c.structure} strokeWidth={7} /><path d={`M ${G.x + 34} ${G.y + G.head} H ${G.x + G.w - 34}`} stroke={c.bg[2]} strokeWidth={5} opacity={0.5} /><SvgText x={G.x + 44} y={G.y + G.head / 2 + 6} size={50} weight={750} anchor="start" fill={c.bg[2]} halo={false}>{p.note.name}</SvgText>
          {p.note.lines.map((l, i) => { const y = G.y + G.head + 24 + G.line * (i + 0.5), h = hot(l.at, 60); return <g key={i} opacity={on(l.at, 8)}>{l.added && <rect x={G.x + 26} y={y - 44} width={G.w - 52} height={88} rx={14} fill={c.active} opacity={0.3 + 0.35 * h} />}<SvgText x={G.x + 44} y={y + 3} size={G.size} weight={700} anchor="start" fill={c.bg[2]} halo={false}>{l.text.slice(0, Math.round(l.text.length * typed(l.at)))}</SvgText>{l.added && <Badge x={G.x + G.w - 70} y={y} is="ok" k={on(l.at + 22)} r={32} />}</g>; })}</g>
        <Pencil x={px} y={G.y + G.head + 60 + G.line * Math.max(1, now) + 6 * Math.sin(f / 2.4)} s={0.9} opacity={writing} />
        {/* the old hotels turn over, the new ones come */}
        {p.hotels.map((h, i) => { const t = ramp(f, h.at - 8, 18, EASE.smooth), flip = Math.abs(Math.cos(Math.PI * t)), cx = CARDS.xs[i] + 150; return <g key={i} opacity={on(p.oldAt + 5 * i)} transform={`translate(${cx} 0) scale(${Math.max(0.02, flip).toFixed(4)} 1) translate(${-cx} 0)`}>{t < 0.5 ? <HotelPhoto id={`old-${i}`} x={CARDS.xs[i]} y={CARDS.y} kind={i} price={p.old[i]} sign={1} dogs={false} tilt={[-1.6, 0.8, 1.8][i]} /> : <HotelPhoto id={`new-${i}`} x={CARDS.xs[i]} y={CARDS.y} kind={3 + i} price={h.price} sign={on(h.at + 6, 12)} dogs hot={hot(h.at, 50)} tilt={[1.2, -1, 1.4][i]} />}</g>; })}
        <Dog x={1340} y={892 - 26 * Math.abs(Math.sin((f - p.dogAt) / 7)) * inOut(f, p.dogAt, p.dogAt + 66)} s={0.76} wag={glad > 0.1 ? f / 2 : 0} happy={-0.2 + 1.2 * glad} opacity={on(p.oldAt)} />
        <path d="M 1120 898 q 220 26 440 0" fill="none" stroke={mixHex(c.bg[2], c.structure, 0.3)} strokeWidth={9} strokeLinecap="round" opacity={0.7} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
