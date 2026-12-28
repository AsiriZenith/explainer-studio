// SitterKitchen: a kitchen after dark. You leave, a sitter comes who has never been here; a note rises from the table and every line shows its thing (the cat, the trash, the heater); two keys, a locked study without a key; then the note is forty pages high, the clock goes to seven, and the cat looks at an empty bowl.
import React from 'react';
import { usePalette } from '../theme/palette';
import { Walker } from './doorThings';
import { lerp } from './flowShared';
import { Badge } from './hotelThings';
import { Suitcase } from './sessionThings';
import { HOME, NOTE, clockAt, kitchenWindows, minutesOf, type SitterKitchenProps } from './sitterModel';
import { Cat, CatBowl, FlatNote, HomeKitchen, KeyBunch, NoteSheet, PaperTower, SoundArcs, TagKey, useBeat } from './sitterThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => kitchenWindows(props as unknown as SitterKitchenProps);

export const SitterKitchen: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as SitterKitchenProps, { f, on, glow, sm } = useBeat(), c = usePalette(), H = HOME, T = H.table;
  const away = Math.min(1, Math.max(0, (f - p.leaveAt) / 70)), come = sm(p.sitterAt, 64), rise = sm(p.noteAt + 18, 22) * (1 - sm(p.keysAt - 4, 20)), lay = on(p.noteAt), ringUp = sm(p.keysAt + 6, 22) * (1 - sm(p.pages.at - 16, 18)), pages = Math.max(1, p.pages.n * sm(p.pages.at, Math.max(1, p.pages.until - p.pages.at))), tower = f >= p.pages.at, top = T.top - pages * NOTE.paper;
  const what = (w: string) => { const l = p.lines.find((q) => q.what === w); return l ? glow(l.at - 4, 66) : 0; }, min = clockAt({ from: minutesOf(p.clock.from), to: minutesOf(p.clock.to), at: p.clock.at, until: p.clock.until }, f), late = on(p.hungryAt), ring = Math.max(glow(p.clock.until, 60), what('cat')), page = Math.min(p.reading.page, Math.max(1, Math.round(p.reading.page * sm(p.pages.until, Math.max(1, p.reading.at - p.pages.until))))), readK = on(p.reading.at), heater = what('heater');
  const sx = lerp(2060, H.sitter, come), nod = tower ? 3 * Math.sin(f / 16) : 0;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on(p.at, 20)}>
          <HomeKitchen id="sk" f={f} min={min} clockHot={ring} heat={heater} heatHot={heater} binHot={what('bin')} study={p.study.name} doorHot={Math.max(glow(p.study.at, 90), glow(p.study.goneAt, 50))} shake={9 * Math.sin(f * 1.7) * glow(p.study.lockAt, 26)} swing={tower ? 2.6 * Math.sin((f - p.pages.at) / 11) * Math.max(0, 1 - (f - p.pages.at) / 170) : 0}>
            <SoundArcs x={H.clock.x} y={H.clock.y} r={H.clock.r + 16} t={f >= p.clock.until ? ((f - p.clock.until) % 34) / 34 * (f < p.clock.until + 68 ? 1 : 0) : 0} />
            {/* you go, the sitter comes */}
            {away < 1 && <g transform={`translate(${lerp(1190, 2120, away * away * 0.5 + away * 0.5).toFixed(1)} 0)`}><Walker x={0} y={H.floor + 22} s={0.92} hair="long" tone="a" side={1} arm={0.1} happy={0.9} step={away > 0 ? f / 4 : 0} /><Suitcase x={150} y={H.floor + 22} s={0.8} /></g>}
            {come > 0 && <Walker x={sx} y={H.floor + 22} s={0.92} hair="dev" tone="b" side={-1} arm={tower ? 0.85 : lerp(0.15, 0.7, on(p.noteAt + 16))} step={come < 1 ? f / 4 : 0} happy={tower ? lerp(0.4, -0.5, on(p.pages.until)) : 0.6} />}
            {[0, 1, 2].map((i) => <SvgText key={i} x={H.sitter - 104 + i * 104} y={330 - (i === 1 ? 34 : 0) - 10 * Math.sin(f / 12 + i)} size={82} weight={800} fill={c.activeHi} opacity={on(p.newAt + 8 * i) * (1 - on(p.noteAt - 4))}>?</SvgText>)}
            {/* the table: a note, keys; later a tower */}
            <FlatNote x={T.x - 90} y={T.top - 6} opacity={lay * (tower ? 0 : 1)} hot={glow(p.noteAt, 40)} /><KeyBunch x={T.x + 130} y={T.top - 4} opacity={on(p.keysAt - 20) * (tower ? 1 - on(p.pages.at + 8) : 1)} hot={glow(p.keysAt)} />
            {tower && <PaperTower x={T.x} y={T.top - 4} n={pages} lean={10 * Math.sin(f / 19)} />}
            {tower && f >= p.pages.until - 10 && <g transform={`translate(${H.sitter - 176} ${(H.floor - 268 + nod).toFixed(1)}) rotate(-7)`} opacity={on(p.pages.until - 10)}><rect x={-62} y={-80} width={124} height={156} rx={8} fill={c.ink} stroke={c.structure} strokeWidth={6} /><path d="M -42 -50 h 84 M -42 -22 h 64 M -42 6 h 80 M -42 34 h 52" stroke={c.bg[2]} strokeWidth={9} strokeLinecap="round" opacity={0.5} /></g>}
          </HomeKitchen>
          {/* the big note: every line shows its thing */}
          <NoteSheet x={NOTE.x} y={lerp(T.top - 24, NOTE.y, rise)} s={rise} opacity={rise} rows={p.lines.map((l) => ({ text: l.text, k: on(l.at - 4), hot: glow(l.at - 4, 66) }))} hot={Math.max(glow(p.noteAt + 20, 40), glow(p.half.at, 50))} />
          <g opacity={on(p.half.at) * rise}><path d={`M ${NOTE.x + NOTE.w / 2 + 28} ${NOTE.y - NOTE.h / 2} h 26 V ${NOTE.y + NOTE.h / 2} h -26`} fill="none" stroke={c.activeHi} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></g><SvgText x={NOTE.x} y={NOTE.y - NOTE.h / 2 - 44} size={54} weight={750} fill={c.activeHi} opacity={on(p.half.at) * rise}>{p.half.text}</SvgText>
          {/* the big keys */}
          {ringUp > 0.01 && <g opacity={ringUp} transform={`translate(${T.x} ${lerp(T.top - 30, 0, ringUp).toFixed(1)}) scale(${lerp(0.3, 1, ringUp).toFixed(3)}) translate(${-T.x} 0)`}><path d={`M ${T.x - 226} 356 Q ${T.x} 262 ${T.x + 226} 356`} fill="none" stroke={c.ink2} strokeWidth={12} strokeLinecap="round" />{p.keys.map((k, i) => <TagKey key={k.text} x={T.x - 226 + 226 * i} y={i === 0 ? 356 : 309} text={k.text} hot={glow(k.at, 60)} turn={8 * glow(k.at, 30) * Math.sin(f / 3)} />)}<g opacity={on(p.study.at)}><TagKey x={T.x + 226} y={356} text={p.study.name} ghost /><Badge x={T.x + 226} y={452} is="fail" k={on(p.study.goneAt)} r={36} /></g></g>}
          <SvgText x={T.x} y={T.top + 104} size={70} weight={800} fill={c.activeHi} opacity={on(p.pages.at)}>{`${Math.round(pages)} ${p.pages.word}`}</SvgText>
          <g opacity={readK}><rect x={H.sitter - 190} y={254} width={380} height={92} rx={24} fill={c.surface} stroke={c.ink2} strokeWidth={6} /><SvgText x={H.sitter} y={302} size={48} weight={700} halo={false}>{`page ${page} of ${p.pages.n}`}</SvgText></g>
          {/* in front: the cat and its bowl */}
          <CatBowl x={H.bowl.x} y={H.bowl.y} food={tower ? 0 : 0.0} hot={what('cat')} bad={late} /><Badge x={H.bowl.x + 92} y={H.bowl.y - 86} is="fail" k={late} r={36} />
          <Cat x={H.cat.x} y={H.cat.y - 16 * glow(p.lines[0].at, 24)} f={f} look={tower && f >= p.clock.at + 30 ? 1 : what('cat') > 0.05 ? 0.8 : 0.2 * Math.sin(f / 50)} happy={lerp(0.4, -1, late)} hot={what('cat')} />
        </g>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
