// LetterOrForm: tell us your name and your birthday. In a hundred letters the birthday stands in a hundred places: a person finds it, a program does not. In a form every answer has its own box.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { CodeBot } from './bankThings';
import { mixHex } from './color';
import { linesOf } from './exampleThings';
import { bump, lerp } from './flowShared';
import { LETTER, type LetterOrFormProps } from './formModel';
import { FormSheet, LetterSheet } from './formThings';
import { Badge, Bubble, Person } from './hotelThings';
import { frameWindows } from './keyModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const LetterOrForm: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as LetterOrFormProps, f = useCurrentFrame(), c = usePalette(), P = LETTER.person, R = LETTER.bot, S = LETTER.sheet, Q = LETTER.pile, F = LETTER.form, N = LETTER.need, A = LETTER.ask, G = p.letters, E = p.ends;
  const needOut = soft(f, G.at - 8, 18), mv = soft(f, p.form.at - 6, 28), fk = ramp(f, p.form.at + 4, 22, EASE.out), bot = ramp(f, G.botAt - 12, 20, EASE.out), scan = ramp(f, G.botAt, 60, EASE.linear), lost = ramp(f, G.botAt + 16, 14, EASE.overshoot) * (1 - mv), read = ramp(f, p.form.readAt, 46, EASE.linear), done = ramp(f, p.form.readAt + 44, 14, EASE.overshoot), knows = ramp(f, G.personAt + 10, 14, EASE.overshoot);
  const hotL = bump(f, E.letterAt, 70), hotF = Math.max(bump(f, E.formAt, 70), bump(f, E.pulseAt, 60)), py = 150 * (1 - soft(f, G.botAt - 20, 24)), sx = lerp(500, 1810, scan);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {/* what we need to know */}
        {needOut < 0.99 && p.need.map((n, i) => { const k = ramp(f, n.at, 18, EASE.overshoot); return k <= 0.01 ? null : <g key={n.name} opacity={Math.min(1, k) * (1 - needOut)} transform={`translate(${N.x[i]} ${N.y + 40 * (1 - k)})`}><rect x={-N.w / 2} y={-N.h / 2} width={N.w} height={N.h} rx={30} fill={c.surface} stroke={mixHex(c.structure, c.activeHi, bump(f, n.at, 40))} strokeWidth={7} /><SvgText x={0} y={-72} size={76} weight={700} fill={c.ink} halo={false}>{n.name}</SvgText><path d="M -160 104 H 160" stroke={c.ink2} strokeWidth={9} strokeDasharray="22 16" strokeLinecap="round" /><SvgText x={0} y={32} size={76} weight={700} fill={c.activeHi} halo={false}>?</SvgText></g>; })}
        {/* three letters, the birthday always in another place; more of them behind */}
        {f >= G.at - 2 && [0, 1, 2].map((i) => { const k = ramp(f, G.at + 7 * i, 24, EASE.out), hit = G.found[i], x = lerp(S.x[i], Q.x + (i - 1) * 108, mv), y = lerp(S.y - 860 * (1 - k), Q.y + [10, -14, 14][i], mv), s = lerp(1, Q.s, mv), tilt = lerp([-1.6, 1.1, -0.8][i], [-7, 0, 7][i], mv); return <g key={i}>{[1, 2].map((j) => <LetterSheet key={j} x={x + (j === 1 ? 15 : -13) * s} y={y + (j === 1 ? 9 : -10) * s} s={s} w={S.w} h={S.h} rows={S.rows} tilt={tilt + (j === 1 ? 3.4 : -3)} seed={3 * i + j} opacity={0.55 * ramp(f, G.at + 26 + 6 * i + 4 * j, 14, EASE.out)} />)}
          <LetterSheet x={x} y={y} s={s} w={S.w} h={S.h} rows={S.rows} tilt={tilt} seed={2 * i} fact={{ text: p.fact, row: hit.row, k: ramp(f, hit.at, 18, EASE.out) * (1 - soft(f, G.botAt - 12, 14) * (1 - soft(f, E.letterAt, 16))), size: S.size }} /></g>; })}
        {scan > 0 && scan < 1 && <g opacity={Math.min(1, 8 * scan, 8 * (1 - scan)) * (1 - mv)}><path d={`M ${R.x + 100} ${R.y - 10} L ${sx} ${S.y - 330} V ${S.y + 330} Z`} fill={c.activeHi} opacity={0.1} /><rect x={sx - 120} y={S.y - 330} width={120} height={660} fill={c.activeHi} opacity={0.16} /><path d={`M ${sx} ${S.y - 330} v 660`} stroke={c.activeHi} strokeWidth={9} strokeLinecap="round" /></g>}
        {/* the form */}
        {fk > 0.01 && <g transform={`translate(${(90 * (1 - fk)).toFixed(2)} 0)`}><FormSheet x={F.x} y={F.y} w={F.w} h={F.h} title={p.form.title} opacity={fk} size={58} value={86} head={116} edge={mixHex(c.structure, c.activeHi, hotF)} rows={p.form.boxes.map((b, i) => { const seen = read > (i + 0.6) / p.form.boxes.length ? 1 : 0; return { name: b.name, k: ramp(f, b.at, 14, EASE.out), hot: Math.max(bump(f, b.at, 40), 0.8 * seen * (1 - soft(f, p.form.readAt + 70, 30))), value: b.value.slice(0, Math.round(b.value.length * ramp(f, b.at + 18, 20, EASE.linear))) }; })} />
          {read > 0 && read < 1 && (() => { const y = lerp(F.y + 130, F.y + F.h - 14, read); return <g><path d={`M ${R.x + 100} ${R.y - 10} L ${F.x} ${y - 36} V ${y + 36} Z`} fill={c.activeHi} opacity={0.2} /><path d={`M ${F.x} ${y} h ${F.w}`} stroke={c.active} strokeWidth={10} strokeLinecap="round" /></g>; })()}</g>}
        {/* who belongs to what */}
        {[[hotL, P.y + 40, Q.x - 226], [hotF, R.y + 10, F.x - 20]].map(([k, y, x], i) => k > 0.01 && <path key={i} d={`M ${P.x + 170} ${y} H ${lerp(P.x + 170, x, Math.min(1, 2 * k))}`} stroke={c.active} strokeWidth={11} strokeLinecap="round" strokeDasharray="24 20" opacity={Math.min(1, 2 * k)} />)}
        <Person x={P.x} y={P.y + py} s={P.s * (1 + 0.04 * hotL)} hair="short" tone="a" happy={0.5 + 0.4 * knows} opacity={ramp(f, p.person.at, 18, EASE.out)} /><Badge x={P.x + 112} y={P.y - 62 + py} is="ok" k={knows} r={46} />
        <CodeBot x={R.x} y={R.y + 40 * (1 - bot)} s={R.s * (1 + 0.04 * hotF)} opacity={bot} hot={Math.max(scan > 0 && scan < 1 ? 0.7 : 0, read > 0 && read < 1 ? 1 : 0, hotF)} mark={lost > 0.5 ? '?' : '</>'} /><Badge x={R.x + 122} y={R.y - 66} is="fail" k={lost} r={46} /><Badge x={R.x + 122} y={R.y - 66} is="ok" k={done} r={46} />
        <Bubble x={A.x} y={A.y} w={A.w} h={A.h} k={ramp(f, p.ask.at, 16, EASE.out) * (1 - needOut)} lines={linesOf(p.ask.text, A.size, A.w - 50)} size={A.size} line={58} by="guest" tone="a" tail={{ x: P.x + 124, y: P.y + 130 }} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
