// MeaningMap: a search by meaning as a map: what means the same stands close together. A sentence with other words finds its place; a code has no meaning, so it only finds pages about codes in general.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { frameWindows } from './keyModel';
import { MAP, WASH, boxW, group, placeXY, type MeaningMapProps } from './searchModel';
import { PagePile, PieceCard, Washer } from './searchThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props, 34);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const MeaningMap: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as MeaningMapProps, f = useCurrentFrame(), c = usePalette(), M = MAP, A = p.first, B = p.second, S = p.start, G = M.group, dark = c.bg[2], cream = creamOf(c), out = soft(f, p.map.at - 14, 22), mk = soft(f, p.map.at, 26), dim = soft(f, B.at, 20), sk = ramp(f, S.at, 18, EASE.out), ck = soft(f, S.countAt, 36);
  const q = placeXY(p.places[A.to - 1]), aw = boxW(A.text), ak = ramp(f, A.at, 16, EASE.overshoot), land = soft(f, A.landAt, 30), ax = lerp(M.ask.x, q.x, land), ay = lerp(M.ask.y, q.y + M.under, land), words = soft(f, A.wordsAt, 22), aok = ramp(f, A.okAt, 14, EASE.overshoot), under = (t: string, w: string, x: number, y: number) => { if (words < 0.01) return null; const x0 = x - interWidth(t, M.size, 700) / 2 + interWidth(t.slice(0, t.indexOf(w)), M.size, 700); return <path d={`M ${x0} ${y + 34} h ${interWidth(w, M.size, 700) * words}`} stroke={c.code.keyword} strokeWidth={10} {...ROUND} />; };
  const bk = ramp(f, B.at, 18, EASE.overshoot), ask = ramp(f, B.askAt, 14, EASE.overshoot), no = soft(f, B.nothingAt, 20), split = soft(f, B.codeAt, 24), gk = soft(f, B.brings.at, 24), bad = ramp(f, B.brings.badAt, 14, EASE.overshoot), chars = [...S.code], cw = 104;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {/* where we are: the code and the tall pile */}
        {out < 1 && <g opacity={1 - out}><path d={`M 96 ${WASH.floor} H 1824`} stroke={c.structure} strokeWidth={9} {...ROUND} /><Washer x={360} base={WASH.floor} w={440} h={570} code={S.code} codeK={sk} water={0.62} wave={f / 9} turn={5 * Math.sin(f / 16)} opacity={sk} id="map-drum" /><PagePile x={1120} base={WASH.floor} w={420} h={600 * ck} /><SvgText x={1330} y={212} size={58} weight={700} fill={c.ink} opacity={ck} halo={false}>{`${group(S.count * ck)} ${S.unit}`}</SvgText></g>}
        {mk > 0.01 && <g opacity={mk} {...ROUND}><rect x={M.x} y={M.y} width={M.w} height={M.h} rx={30} fill={c.surface} stroke={c.structure} strokeWidth={6} />{Array.from({ length: 8 * 20 }, (_, i) => <circle key={i} cx={M.x + 46 + (i % 20) * 86} cy={M.y + 46 + Math.floor(i / 20) * 87.5} r={4} fill={c.structure} opacity={0.42} />)}<SvgText x={M.x + 44} y={M.y + 60} size={46} weight={700} anchor="start" fill={c.ink2} halo={false}>{p.map.name}</SvgText></g>}
        {p.places.map((r, i) => { const k = ramp(f, p.map.at + 12 + 6 * i, 16, EASE.overshoot), { x, y } = placeXY(r), w = boxW(r.text), mine = i === A.to - 1, hot = mine ? ramp(land, 0.7, 0.3) : 0; return k <= 0.01 ? null : <g key={i} opacity={Math.min(1, k) * (1 - 0.62 * dim)} {...ROUND}><rect x={x - w / 2} y={y - 48} width={w} height={96} rx={20} fill={mixHex(cream, c.active, 0.35 * hot)} stroke={mixHex(c.structure, c.activeHi, hot)} strokeWidth={6 + 3 * hot} /><SvgText x={x} y={y + 3} size={M.size} weight={700} fill={dark} halo={false}>{r.text}</SvgText>{mine && under(r.text, A.toWord, x, y)}</g>; })}
        {/* a sentence with other words finds its place */}
        {ak > 0.01 && <g opacity={Math.min(1, ak) * (1 - 0.62 * dim)} {...ROUND}>{land > 0.9 && <path d={`M ${q.x} ${q.y + 50} V ${q.y + M.under - 50}`} stroke={c.activeHi} strokeWidth={11} />}<rect x={ax - aw / 2} y={ay - 48} width={aw} height={96} rx={48} fill={c.activeSoft} stroke={c.activeHi} strokeWidth={7} /><SvgText x={ax} y={ay + 3} size={M.size} weight={700} fill={c.ink} halo={false}>{A.text}</SvgText>{under(A.text, A.word, ax, ay)}<Badge x={q.x + Math.max(aw, boxW(p.places[A.to - 1].text)) / 2 + 24} y={q.y + M.under / 2} is="ok" k={aok} r={46} /></g>}
        {/* a code has no place: only pages about codes in general answer */}
        {gk > 0.01 && Array.from({ length: B.brings.count }, (_, i) => { const x = G.x + (i - 2) * 66, y = G.y - 20 + Math.abs(i - 2) * 12, t = ramp(f, B.brings.at + 5 * i, 22, EASE.out); return t <= 0.01 ? null : <g key={i}><path d={`M ${M.code.x + 190} ${M.code.y} L ${lerp(M.code.x + 190, x - 40, t).toFixed(1)} ${lerp(M.code.y, y + 20, t).toFixed(1)}`} stroke={bad > 0.5 ? c.fail : c.active} strokeWidth={5} strokeDasharray="4 14" {...ROUND} opacity={i === 0 ? 1 : 0} /><g opacity={t} transform={`translate(${x} ${y}) rotate(${(i - 2) * 6})`}><PieceCard x={-G.w / 2} y={-G.h / 2} w={G.w} h={G.h} seed={i} bad={bad} /></g></g>; })}
        {gk > 0.01 && <g opacity={gk}><SvgText x={G.x} y={G.y + 136} size={M.size} weight={700} fill={c.ink} halo={false}>{B.brings.text}</SvgText><Badge x={G.x + 226} y={G.y - 104} is="fail" k={bad} r={54} /></g>}
        {bk > 0.01 && <g opacity={Math.min(1, bk)} transform={`translate(${M.code.x} ${M.code.y}) scale(${(0.7 + 0.3 * bk).toFixed(4)})`} {...ROUND}>{[150, 196].map((r, i) => <circle key={r} r={r + 8 * Math.sin(f / 10 + i)} fill="none" stroke={no > 0.5 ? c.ink3 : c.active} strokeWidth={6} strokeDasharray={no > 0.5 ? '8 22' : undefined} opacity={(0.7 - 0.3 * i) * (1 - 0.5 * split)} />)}
          {chars.map((ch, i) => { const x = (i - (chars.length - 1) / 2) * (cw + 26 * split); return <g key={i}><rect x={x - cw / 2} y={-66} width={cw} height={132} rx={lerp(4, 18, split)} fill={mixHex(dark, c.code.keyword, 0.2)} stroke={c.code.keyword} strokeWidth={7} /><SvgText x={x} y={5} size={M.code.size} weight={700} mono fill={c.ink} halo={false}>{ch}</SvgText></g>; })}
          {ask > 0.01 && split < 0.99 && <g opacity={Math.min(1, ask) * (1 - split)} transform="translate(206 -112)"><circle r={50} fill={dark} stroke={no > 0.5 ? c.ink3 : c.activeHi} strokeWidth={7} /><SvgText x={0} y={3} size={70} weight={700} fill={no > 0.5 ? c.ink2 : c.activeHi} halo={false}>?</SvgText></g>}</g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
