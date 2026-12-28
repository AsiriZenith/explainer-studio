// ScrollCut: the office again, and the reason. All of the sheet lands on Claude's desk, the important cards fall off; one rule in three ways; the sheet shrinks under a mark; rules for one part go into folders and light up only when Claude works there; one rule is left, and that one was never a job for a note.
import React from 'react';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { Key } from './bankThings';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, lerp } from './flowShared';
import { Badge, Clerk } from './hotelThings';
import { MemFolder, NamePlate } from './lightThings';
import { CUT_ROOM, SHEET, countAt, cutWindows, sheetLength, type ScrollCutProps } from './sitterModel';
import { OfficeWall, PaperTower, RuleSheet, edgeTone, useBeat, woodTone } from './sitterThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => cutWindows(props as unknown as ScrollCutProps);

export const ScrollCut: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ScrollCutProps, { f, on, glow, sm } = useBeat(), c = usePalette(), cream = creamOf(c), R = CUT_ROOM, D = R.desk, S = R.strips;
  const n = countAt(p.count, f), cutting = f >= p.count.at && f < p.count.until, land = sm(p.landAt - 14, 16), pile = lerp(16, 30, sm(p.allAt - 8, 22)) * land * lerp(1, 0.2, sm(p.count.at, Math.max(1, p.count.until - p.count.at))), desk = 1 - sm(p.parts.at - 14, 20), parts = sm(p.parts.at - 4, 20), work = sm(p.parts.workAt, 26), dim = sm(p.odd.at, 18), oddT = on(p.odd.textAt), no = on(p.odd.noAt), key = on(p.odd.keyAt), ly = SHEET.y + sheetLength(p.limit.n), w = interWidth(p.odd.text, R.card.size, 700) + 130;
  const names = p.parts.names;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on(p.at, 16)}><OfficeWall /><g opacity={1 - 0.78 * dim}>
          <RuleSheet n={n} title={p.title} hot={Math.max(cutting ? 0.9 : 0, glow(p.landAt, 40), glow(p.limit.okAt, 50))} />
          <SvgText x={S.x + S.w / 2} y={f < p.count.at ? 740 : lerp(740, 300, sm(p.count.at, 20))} size={92} weight={800} fill={cutting || f >= p.count.until ? c.activeHi : c.ink} opacity={(1 - parts) * on(p.at + 6)}>{`${n} lines`}</SvgText>
          {/* the desk with all of the paper */}
          {desk > 0.01 && <g opacity={desk}>
            <NamePlate x={D.x} y={196} w={380} h={84} hot={glow(p.session.at, 60)} opacity={on(p.session.at)}><SvgText x={D.x} y={198} size={46} weight={700} fill={c.activeHi} halo={false}>{p.session.text}</SvgText></NamePlate>
            <Clerk x={R.bot.x} y={R.bot.y} s={R.bot.s} m={1} look={-0.5} worry={land * (1 - on(p.count.until))} />
            <g {...ROUND}><path d={`M ${D.x - D.w / 2 + 40} ${D.top + 26} V ${SHEET.floor + 10} M ${D.x + D.w / 2 - 40} ${D.top + 26} V ${SHEET.floor + 10}`} stroke={edgeTone(c)} strokeWidth={24} /><rect x={D.x - D.w / 2} y={D.top} width={D.w} height={32} rx={9} fill={woodTone(c)} stroke={edgeTone(c)} strokeWidth={7} /></g>
            {[0, 1, 2].map((i) => { const t = sm(p.pushAt + 9 * i, 20), fallK = Math.max(0, Math.min(1, (f - p.pushAt - 9 * i - 14) / 22)), x0 = D.x - 226 + i * 14 + (i === 2 ? 440 : 0), dir = i === 2 ? 1 : -1; return f < p.pushAt - 60 && land < 0.3 && f < p.landAt - 14 ? <rect key={i} x={x0 - 50} y={D.top - 34 - (i === 1 ? 32 : 0)} width={100} height={30} rx={7} fill={mixHex(cream, c.active, 0.55)} stroke={c.activeHi} strokeWidth={5} /> : <g key={i} transform={`translate(${(x0 + dir * (96 * t + 40 * fallK)).toFixed(1)} ${(D.top - 19 - (i === 1 ? 32 : 0) + (i === 1 ? 210 : 176) * fallK * fallK).toFixed(1)}) rotate(${(dir * 34 * fallK).toFixed(1)})`}><rect x={-50} y={-15} width={100} height={30} rx={7} fill={mixHex(cream, c.active, 0.55)} stroke={c.activeHi} strokeWidth={5} /></g>; })}
            <PaperTower x={D.x} y={lerp(-120, D.top - 4, land)} n={pile} step={10} w={320} />
          </g>}
          {/* one rule, three ways */}
          {p.doubles.map((d, i) => { const k = sm(d.at - 6, 18), drop = i === 0 ? 0 : Math.max(0, Math.min(1, (f - p.count.at - 6 * i) / 26)), back = i === 0 ? sm(p.count.at + 8, 22) : 0, x = lerp(lerp(SHEET.x, S.x, k), SHEET.x, back), y = S.y + i * S.step + 620 * drop * drop, o = Math.min(1, 2 * k) * (1 - drop) * (1 - back); return o <= 0.01 ? null : <g key={d.text} opacity={o} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(drop * (i === 1 ? 14 : -16)).toFixed(1)})`}><rect width={S.w} height={S.h} rx={14} fill={drop > 0 ? mixHex(cream, c.bg[2], 0.5) : cream} stroke={mixHex(c.structure, c.activeHi, Math.max(glow(d.at, 40), on(p.sameAt)))} strokeWidth={7} /><SvgText x={S.w / 2} y={S.h / 2 + 2} size={S.size} weight={700} fill={c.bg[2]} halo={false}>{d.text}</SvgText></g>; })}
          {on(p.sameAt) * (1 - on(p.count.at)) > 0.01 && <g opacity={on(p.sameAt) * (1 - on(p.count.at))} fill="none" stroke={c.activeHi} strokeWidth={9} {...ROUND}><path d={`M ${S.x + S.w + 18} ${S.y + 48} h 28 V ${S.y + 2 * S.step + 48} h -28`} /><path d={`M ${S.x + S.w + 66} ${S.y + S.step + 38} h 40 m 0 22 h -40`} /></g>}
          {/* the mark: how long it may be */}
          <g opacity={on(p.limit.at) * (1 - 0.4 * parts)}><path d={`M ${SHEET.x - 40} ${ly} H ${lerp(SHEET.x, S.x + S.w, sm(p.limit.at, 20))}`} stroke={c.activeHi} strokeWidth={8} strokeDasharray="22 16" {...ROUND} /><g opacity={1 - parts}><SvgText x={S.x + S.w / 2} y={ly - 46} size={56} weight={750}>{p.limit.text}</SvgText><Badge x={S.x + S.w + 40} y={ly - 46} is="ok" k={on(p.limit.okAt)} r={42} /></g></g>
          {/* rules for one part, in their folders */}
          {parts > 0.01 && <g opacity={parts}>{names.map((name, i) => { const q = R.folders[i], here = i === 1 ? work : 0, arrive = sm(p.parts.landAt - 26 + 12 * i, 26), cx = lerp(1262 - q.x, 0, work); return <g key={name}><MemFolder x={q.x} y={q.y} w={R.folder.w} h={R.folder.h} name={name} size={48} mono hot={here} opacity={i === 0 ? 0.75 : 1} pocket={0.3}>{i === 1 && <g><Clerk x={cx} y={-28} s={0.8} m={1} look={lerp(1, 0, work)} /></g>}</MemFolder>
            {(() => { const lift = i === 1 ? work : 0, x = lerp(SHEET.x + 220, q.x, arrive), y = lerp(520, q.y - 30, arrive) - 170 * Math.sin(Math.PI * arrive) - (i === 1 ? 296 * lift : 0), o = i === 0 ? 1 - 0.65 * on(p.parts.landAt + 10) : 1; return f < p.parts.landAt - 26 + 12 * i ? null : <g opacity={o * (i === 1 && arrive >= 1 && lift < 0.05 ? 0.35 : 1)} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}><rect x={-170} y={-42} width={340} height={84} rx={14} fill={mixHex(cream, c.active, 0.35 * lift)} stroke={mixHex(c.structure, c.activeHi, Math.max(lift, 1 - arrive))} strokeWidth={7} />{i === 1 ? <SvgText x={0} y={2} size={42} weight={700} fill={c.bg[2]} halo={false}>{p.parts.rule}</SvgText> : <path d="M -132 -10 h 230 M -132 16 h 160" stroke={c.bg[2]} strokeWidth={10} opacity={0.5} {...ROUND} />}<Badge x={166} y={-40} is="ok" k={lift} r={34} /></g>; })()}</g>; })}</g>}
        </g>
          {/* one rule was different */}
          {dim > 0.01 && <g opacity={dim} transform={`translate(${lerp(340, R.card.x, dim).toFixed(1)} ${lerp(430, R.card.y, dim).toFixed(1)}) scale(${lerp(0.3, 1, dim).toFixed(3)})`}><rect x={-w / 2} y={-R.card.h / 2} width={w} height={R.card.h} rx={22} fill={mixHex(cream, mixHex(c.bg[2], c.fail, 0.3), no)} stroke={no > 0.4 ? c.fail : c.activeHi} strokeWidth={9} strokeDasharray={no > 0.4 ? '28 18' : undefined} />{oddT < 0.99 && <SvgText x={0} y={4} size={96} weight={800} fill={c.bg[2]} opacity={1 - oddT} halo={false}>?</SvgText>}<SvgText x={0} y={4} size={R.card.size} weight={750} fill={no > 0.4 ? c.ink : c.bg[2]} opacity={oddT} halo={false}>{p.odd.text}</SvgText><Badge x={w / 2 - 8} y={-R.card.h / 2 + 6} is="fail" k={no} r={50} /></g>}
          {key > 0.01 && <g><circle cx={R.card.x} cy={740} r={128 + 8 * Math.sin(f / 9)} fill={c.active} opacity={0.18 * key} /><Key x={R.card.x - 30} y={740} s={1.9 * lerp(0.6, 1, key)} hot={1} opacity={key} turn={-14} /></g>}
        </g>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
