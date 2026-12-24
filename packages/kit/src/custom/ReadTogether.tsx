// ReadTogether: a picture in the middle, a person on the left and Claude on the right. What the person cannot read, Claude cannot read. A picture that is far too large gets smaller by itself.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { inOut, lerp } from './flowShared';
import { Bubble, Clerk, Person } from './hotelThings';
import { READ, readWindows, type ReadTogetherProps } from './pictureModel';
import { CellArt, Frame, SharpArt, TileLines } from './pictureThings';
import { tilesOf } from './pictureArt';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => readWindows(props as unknown as ReadTogetherProps);

export const ReadTogether: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ReadTogetherProps, f = useCurrentFrame(), c = usePalette(), C = READ.card, Y = READ.you, Z = READ.claude, on = ramp(f, 0, 18, EASE.out), cur = p.cards.reduce((b, q, i) => (f >= q.at ? i : b), 0), q0 = p.cards[cur], sad = q0.you?.is === 'fail' ? ramp(f, q0.you.at, 16, EASE.out) : 0, ok = q0.you?.is === 'ok' ? ramp(f, q0.you.at, 16, EASE.out) : 0;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on}>
          <path d={`M ${Y.x + 130} ${Y.y + 10} L ${C.x - 24} ${C.y + 200} M ${Z.x - 140} ${Z.y + 10} L ${C.x + C.s + 24} ${C.y + 200}`} stroke={c.ink2} strokeWidth={5} strokeDasharray="4 18" strokeLinecap="round" opacity={0.7} strokeDashoffset={-f * 0.6} />
          <Person x={Y.x} y={Y.y} s={Y.s} hair={p.person.hair} tone={p.person.tone} happy={0.55 - 0.55 * sad + 0.4 * ok} /><Clerk x={Z.x} y={Z.y} s={Z.s} m={1} look={-1} worry={q0.claude?.is === 'fail' ? ramp(f, q0.claude.at, 16, EASE.out) : 0} />
          <SvgText x={Y.x} y={Y.y + 278} size={48} weight={700} fill={c.ink} halo={false}>{p.person.name}</SvgText><SvgText x={Z.x} y={Z.y + 340} size={48} weight={700} fill={c.claudeText} halo={false}>{p.claude}</SvgText>
        </g>
        {p.cards.map((q, i) => { const next = p.cards[i + 1], k = inOut(f, q.at, next ? next.at - 8 : undefined); if (k <= 0.01) return null; const fit = q.fit ? ramp(f, q.fit.at, 40, EASE.smooth) : 1, z = q.fit ? lerp(1.34, 1, fit) : 1, s = C.s * z, tiny = q.px <= 280, x = C.x - (s - C.s) / 2, y = C.y - (s - C.s) / 2 * 0.3 + (1 - k) * 34, named = q.fit && fit > 0.5 ? q.fit.label : q.label.text; return (
          <g key={i} opacity={k}>
            <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}><g transform={`scale(${z.toFixed(5)})`}>{tiny ? <CellArt picture={q.picture} s={C.s} n={q.px} /> : <SharpArt picture={q.picture} s={C.s} id={`readArt${i}`} />}</g>{q.px <= 1600 && <TileLines px={q.px} s={s} cols={ramp(f, q.at + 10, 30, EASE.linear) * tilesOf(q.px)} color={tiny ? c.activeHi : c.structure} w={tiny ? 5 : 2} opacity={tiny ? 0.95 : 0.5} />}<Frame s={s} color={q.fit && fit > 0.9 ? c.ok : c.ink2} /></g>
            <SvgText x={C.x + C.s / 2} y={C.y + C.s + 26 + Math.max(0, (s - C.s) * 0.85) + 34} size={READ.label} weight={700} fill={c.ink} opacity={ramp(f, q.label.at, 14, EASE.out)} halo={false}>{named}</SvgText>
            {q.you && <Bubble x={Y.x} y={READ.say.y} w={Math.max(150, q.you.text.length * 28 + 70)} h={92} k={ramp(f, q.you.at, 14, EASE.out)} lines={[q.you.text]} size={READ.say.size} line={56} by="guest" tone={p.person.tone} tail={{ x: Y.x, y: READ.say.y + 74 }} bad={q.you.is === 'fail' ? ramp(f, q.you.at + 8, 12, EASE.out) : 0} ok={q.you.is === 'ok' ? ramp(f, q.you.at + 8, 12, EASE.out) : 0} />}
            {q.claude && <Bubble x={Z.x} y={READ.say.y - 20} w={Math.max(150, q.claude.text.length * 28 + 70)} h={92} k={ramp(f, q.claude.at, 14, EASE.out)} lines={[q.claude.text]} size={READ.say.size} line={56} by="claude" tail={{ x: Z.x, y: READ.say.y + 46 }} bad={q.claude.is === 'fail' ? ramp(f, q.claude.at + 8, 12, EASE.out) : 0} ok={q.claude.is === 'ok' ? ramp(f, q.claude.at + 8, 12, EASE.out) : 0} />}
          </g>); })}
        {p.note && <SvgText x={C.x + C.s / 2} y={C.y + C.s + 116} size={36} weight={600} fill={mixHex(c.ink2, c.ink, 0.3)} opacity={ramp(f, p.note.at, 16, EASE.out)} halo={false}>{p.note.text}</SvgText>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
