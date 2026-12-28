// DenyFirst: a hall with three gates, deny, ask, allow, always in this order. Claude sends three commands: the first gate stops one, the second one waits for a person, the last one runs. Then a "yes" and a "no" meet over the gates, and the no wins. Where a card stops is computed from the lists.
import React from 'react';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { mixHex } from './color';
import { RunBot } from './errandThings';
import { ROUND, lerp } from './flowShared';
import { Badge, Bubble } from './hotelThings';
import { NamePlate } from './lightThings';
import { GATES, LIST_ORDER, denyWindows, stopOf, type DenyFirstProps } from './sitterModel';
import { CommandTile, DoorLock, SoundArcs, edgeTone, useBeat } from './sitterThings';
import { WallPhone } from './toolThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => denyWindows(props as unknown as DenyFirstProps);

export const DenyFirst: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as DenyFirstProps, { f, on, glow, sm } = useBeat(), c = usePalette(), G = GATES, e = edgeTone(c), wall = mixHex(c.bg[1], c.structure, 0.13);
  const cards = p.cards.map((q) => ({ ...q, ...stopOf(p.lists, q.text) })), denied = cards.find((q) => q.list === 'deny'), asked = cards.find((q) => q.list === 'ask'), ran = cards.find((q) => q.list === 'allow'), win = sm(p.winAt - 4, 18), meet = sm(p.no.at + 4, 16), midX = 1112, tileW = 236;
  const shut = (list: string) => (list === 'deny' && denied ? sm(denied.arriveAt - 16, 10) * (asked ? 1 - sm(asked.arriveAt - 24, 10) : 1) : list === 'ask' && asked ? 0.62 * sm(asked.arriveAt - 14, 10) : 0);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on(p.at, 16)}><rect x={-20} y={-20} width={1960} height={G.floor + 20} fill={wall} /><rect x={-20} y={G.floor} width={1960} height={300} fill={mixHex(c.bg[2], c.structure, 0.14)} /><path d={`M -20 ${G.floor} H 1940`} stroke={mixHex(c.bg[2], c.structure, 0.42)} strokeWidth={7} /><path d={`M 420 ${G.floor + 56} H 1840`} stroke={mixHex(c.structure, c.active, 0.5)} strokeWidth={9} strokeDasharray="4 30" {...ROUND} />
          {LIST_ORDER.map((l, i) => { const x = G.x[l], k = on(p.at + 12 + 7 * i), mine = cards.find((q) => q.list === l), hot = Math.max(mine ? glow(mine.arriveAt - 8, 60) : 0, glow(p.numbersAt + 6 * i, 40)), H = G.floor - G.top, s = shut(l); return <g key={l} opacity={k}>
            <rect x={x - G.w / 2 - 26} y={G.top - 26} width={G.w + 52} height={H + 26} rx={14} fill={mixHex(c.structure, c.bg[2], 0.42)} stroke={mixHex(e, c.activeHi, hot)} strokeWidth={8} /><rect x={x - G.w / 2} y={G.top} width={G.w} height={H} fill={mixHex(c.bg[2], c.structure, l === 'allow' ? 0.32 : 0.16)} />
            {s > 0.01 && <g {...ROUND}><rect x={x - G.w / 2} y={G.top} width={G.w} height={H * s} fill={mixHex(c.structure, c.bg[2], 0.24)} stroke={e} strokeWidth={6} />{Array.from({ length: Math.floor((H * s) / 58) }, (_, j) => <path key={j} d={`M ${x - G.w / 2 + 8} ${G.top + H * s - 34 - 58 * j} h ${G.w - 16}`} stroke={e} strokeWidth={5} opacity={0.5} />)}</g>}
            {l === 'deny' && <DoorLock x={x} y={G.top + 84} s={1.35} hot={hot} />}
            {l === 'ask' && <g><WallPhone x={x} y={G.top + 90 + 3 * Math.sin(f * 1.5) * hot} s={1.05} hot={hot} /><SoundArcs x={x} y={G.top + 86} r={64} t={asked && f >= asked.arriveAt - 6 && f < asked.arriveAt + 72 ? ((f - asked.arriveAt + 6) % 26) / 26 : 0} /></g>}
            {l === 'allow' && <Badge x={x} y={G.top + 84} is="ok" k={1} r={46} />}
            <NamePlate x={x} y={G.plate} w={300} h={88} hot={hot}><SvgText x={x + 26} y={G.plate + 2} size={54} weight={750} mono halo={false}>{l}</SvgText></NamePlate><g opacity={on(p.numbersAt + 6 * i)}><circle cx={x - 128} cy={G.plate} r={42} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={7} /><SvgText x={x - 128} y={G.plate + 3} size={54} weight={800} fill={c.activeHi} halo={false}>{i + 1}</SvgText></g></g>; })}
          <RunBot x={G.bot.x} y={G.floor + 14} s={G.bot.s} look={1.2} worry={denied ? on(denied.arriveAt) * (1 - (ran ? on(ran.arriveAt) : 0)) : 0} />
          <Bubble x={250} y={278} w={interWidth(p.think.text, 42, 700) + 76} h={92} k={on(p.think.at) * (1 - on(p.think.until))} lines={[p.think.text]} size={42} line={50} by="thought" tail={{ x: 240, y: 440 }} />
          {/* the three commands */}
          {cards.map((q, i) => { const t = sm(q.at, q.arriveAt - q.at), w = q.text.length * G.tile * 0.6 + 46, there = on(q.arriveAt), y0 = G.lane[i], bounce = q.list === 'deny' ? Math.max(0, Math.min(1, (f - q.arriveAt) / 26)) : 0, x = lerp(G.start + 40, q.list === 'allow' ? G.end : q.x, t) - 70 * Math.sin((Math.PI / 2) * bounce); return f < q.at ? null : <g key={q.text} opacity={on(q.at, 10)}><CommandTile x={x} y={y0 + (q.list === 'deny' ? 74 * bounce * bounce : 0)} w={w} text={q.text} size={G.tile} tone={there < 0.5 ? 'claude' : q.list === 'deny' ? 'fail' : q.list === 'allow' ? 'ok' : 'wait'} turn={q.list === 'deny' ? -5 * bounce : 0} /><Badge x={x + w / 2 - 4} y={y0 - 44 + (q.list === 'deny' ? 74 * bounce * bounce : 0)} is={q.list === 'deny' ? 'fail' : 'ok'} k={q.list === 'ask' ? 0 : there} r={36} /></g>; })}
          <g opacity={on(p.checker.at) * (1 - on(p.yes.at - 16))}><SvgText x={midX} y={200} size={54} weight={750} fill={c.activeHi}>{p.checker.text}</SvgText></g>
          {/* yes and no meet: the no wins */}
          {f >= p.yes.at - 6 && <g opacity={on(p.yes.at - 6) * lerp(1, 0.3, win)} transform={`translate(${(lerp(lerp(G.x.allow, midX + 130, meet), midX + 470, win)).toFixed(1)} ${(190 + 26 * win).toFixed(1)}) rotate(${(12 * win).toFixed(1)}) scale(${lerp(1, 0.72, win).toFixed(3)})`}><rect x={-tileW / 2} y={-58} width={tileW} height={116} rx={24} fill={mixHex(c.surface, c.ok, 0.22 * (1 - win))} stroke={win > 0.5 ? c.ink3 : c.ok} strokeWidth={8} /><SvgText x={-26} y={3} size={64} weight={800} halo={false}>{p.yes.text}</SvgText><Badge x={72} y={0} is="ok" k={1 - win} r={30} /></g>}
          {f >= p.no.at - 6 && <g opacity={on(p.no.at - 6)} transform={`translate(${(lerp(lerp(G.x.deny, midX - 130, meet), midX, win)).toFixed(1)} 190) scale(${lerp(1, 1.26, win).toFixed(3)})`}><rect x={-tileW / 2} y={-58} width={tileW} height={116} rx={24} fill={mixHex(c.bg[2], c.fail, 0.34)} stroke={c.fail} strokeWidth={8} strokeDasharray="22 15" /><SvgText x={-26} y={3} size={64} weight={800} halo={false}>{p.no.text}</SvgText><Badge x={66} y={0} is="fail" k={1} r={30} /></g>}
          {p.note && <SvgText x={960} y={990} size={42} weight={650} fill={c.ink2} opacity={on(p.note.at)}>{p.note.text}</SvgText>}
        </g>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
