// PageTrain: the pages of one conversation in a row. A pencil changes an old page: the cache keeps only the pages before it, and the thinking block that was written after it can make the request
// fail ✗. Rewind: nothing old is touched, the news lands on a new page at the end ✓. Last, a clean cut: a new start with a summary.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth, wrapInter } from '../theme/textWidth';
import { mixHex } from './color';
import { Cross, ROUND, bump, inOut, lerp } from './flowShared';
import { TRAIN, keptPages, trainWindows, trainX, type PageTrainProps } from './hotelModel';
import { Badge } from './hotelThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => trainWindows(props as unknown as PageTrainProps);

const Pencil: React.FC<{ x: number; y: number; k: number; flip?: boolean }> = ({ x, y, k, flip }) => { const c = usePalette(); return k <= 0.01 ? null : <g opacity={k} transform={`translate(${x} ${y}) rotate(${flip ? 218 : 38})`} {...ROUND}><path d="M 0 0 L -17 -40 H 17 Z" fill={c.ink} stroke={c.bg[2]} strokeWidth={4} /><rect x={-17} y={-170} width={34} height={130} fill={c.code.keyword} stroke={c.bg[2]} strokeWidth={4} /><rect x={-17} y={-202} width={34} height={32} rx={7} fill={c.ink2} stroke={c.bg[2]} strokeWidth={4} /></g>; };
export const PageTrain: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as PageTrainProps, f = useCurrentFrame(), c = usePalette(), T = TRAIN, n = p.pages, un = 1 - ramp(f, p.rewindAt, 24, EASE.smooth), kept = keptPages(n, Math.min(p.edit.page, p.erase.page));
  const ed = ramp(f, p.edit.at + 8, 18, EASE.out) * un, er = ramp(f, p.erase.at + 8, 18, EASE.out) * un, brk = ramp(f, p.cache.breakAt, 26, EASE.smooth) * un, th = ramp(f, p.think.at, 16, EASE.out) * (1 - ramp(f, p.cut.at, 12, EASE.swift)), link = ramp(f, p.think.linkAt, 26, EASE.smooth) * un, bad = ramp(f, p.think.failAt, 14, EASE.out) * un;
  const news = ramp(f, p.news.at, 22, EASE.out), cut = ramp(f, p.cut.at, 34, EASE.smooth), cx = ramp(f, p.cut.textAt, 18, EASE.out), keep = bump(f, p.keepAt, 50), add = inOut(f, p.addAt, p.edit.at), mid = trainX(3) + T.w / 2;
  const paper = mixHex(c.ink, c.structure, 0.1), dark = c.bg[2], cacheTo = lerp(trainX(n - 1) + T.w, trainX(kept - 1) + T.w, brk), ck = ramp(f, p.cache.at, 18, EASE.out) * (1 - ramp(f, p.cut.at, 12, EASE.swift));
  const words = (t: string, x: number, y: number, col: string, size = 40) => wrapInter(t, size, T.w - 30, 700).map((l, j, a) => <SvgText key={j} x={x} y={y + (j - (a.length - 1) / 2) * (size + 8)} size={size} weight={700} fill={col} halo={false}>{l}</SvgText>);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {ck > 0.01 && <g opacity={ck}><path d={`M ${T.x} ${T.y - 18} V ${T.cache.y + 34} H ${cacheTo} V ${T.y - 18}`} fill="none" stroke={c.active} strokeWidth={8} {...ROUND} /><SvgText x={T.x} y={T.cache.y - 6} size={T.cache.size} weight={700} anchor="start" fill={c.activeHi} halo={false}>{p.cache.text}</SvgText></g>}
        {Array.from({ length: n }, (_, i) => {
          const k = ramp(f, i * 4, 18, EASE.out), no = i + 1, hit = no > kept, grey = hit ? brk : 0, isE = no === p.edit.page, isX = no === p.erase.page, isT = no === p.think.page, hitK = isE && p.think.hitAt !== undefined ? bump(f, p.think.hitAt, 50) : 0, x = lerp(trainX(i), mid - T.w / 2, cut), o = k * (1 - ramp(cut, 0.7, 0.3, EASE.linear)), fill = mixHex(paper, c.surface, 0.7 * grey), edge = isT && bad > 0.4 ? c.fail : mixHex(mixHex(paper, c.bg[1], 0.4), c.active, Math.max(keep, 0));
          return o <= 0.01 ? null : (
            <g key={i} opacity={o} transform={`translate(${x} ${T.y + (1 - k) * 40 - 22 * hitK}) rotate(${(cut * (i - 2.5) * 2).toFixed(2)})`}>
              <rect width={T.w} height={T.h} rx={14} fill={fill} stroke={hitK > 0.1 ? c.fail : edge} strokeWidth={6 + 4 * keep + 5 * hitK + 3 * bad * (isT ? 1 : 0)} strokeDasharray={isT && bad > 0.4 ? '18 12' : undefined} />
              <SvgText x={T.w / 2} y={44} size={44} weight={700} fill={dark} opacity={1 - 0.35 * grey} halo={false}>{String(no)}</SvgText>
              {no === 1 ? <g>{words(p.first, T.w / 2, 150, dark)}{[0, 1, 2, 3].map((j) => <path key={j} d={`M 28 ${254 + j * T.line} h ${[160, 130, 150, 110][j]}`} stroke={dark} strokeWidth={10} opacity={0.35} {...ROUND} />)}</g>
                : [0, 1, 2, 3, 4, 5, 6, 7].map((j) => { const y = 100 + j * T.line, erased = isX && (j === 2 || j === 3 || j === 4), word = isE && j === 2, tb = isT && th > 0.01 && j > 1 && j < 5; return <path key={j} d={`M 28 ${y} h ${[160, 128, 150, 100, 164, 140, 90, 120][(j + i) % 8]}`} stroke={word && ed > 0.3 ? c.fail : dark} strokeWidth={word ? 10 + 6 * ed : 10} opacity={(word ? 0.35 + 0.65 * ed : 0.35) * (erased ? 1 - er : 1) * (tb ? 1 - th : 1)} {...ROUND} />; })}
              {isX && er > 0.01 && <rect x={22} y={100 + 1.5 * T.line} width={T.w - 44} height={3 * T.line} rx={10} fill="none" stroke={c.fail} strokeWidth={5} strokeDasharray="14 10" opacity={er} />}
              {isT && th > 0.01 && <g opacity={th}><rect x={12} y={100 + 1.5 * T.line} width={T.w - 24} height={3 * T.line} rx={14} fill={c.claudeSoft} stroke={bad > 0.4 ? c.fail : c.claude} strokeWidth={5} />{words(p.think.text, T.w / 2, 100 + 3 * T.line, c.ink, 36)}</g>}
            </g>
          );
        })}
        {link > 0.01 && (() => { const x1 = trainX(p.think.page - 1) + 20, y = T.y + T.h + 44, x0 = lerp(x1, T.x + 20, link); return <g opacity={link}><path d={`M ${x1 + 90} ${T.y + T.h + 12} V ${y} H ${x0} V ${T.y + T.h + 12}`} fill="none" stroke={bad > 0.4 ? c.fail : c.claude} strokeWidth={8} strokeDasharray={bad > 0.4 ? '20 14' : undefined} {...ROUND} /></g>; })()}
        {p.think.link && link > 0.01 && <SvgText x={(trainX(0) + trainX(p.think.page - 1) + T.w) / 2} y={T.foot + 56} size={46} weight={700} fill={c.claudeText} opacity={link * (1 - bad)} halo={false}>{p.think.link}</SvgText>}
        {bad > 0.01 && (() => { const tw = interWidth(p.think.fail, 46, 700), x = trainX(2); return <g opacity={bad}><rect x={x} y={T.foot + 4} width={tw + 130} height={84} rx={24} fill={c.bg[2]} stroke={c.fail} strokeWidth={6} strokeDasharray="18 12" /><Cross x={x + 52} y={T.foot + 46} s={1.2} w={9} /><SvgText x={x + 100} y={T.foot + 47} size={46} weight={700} anchor="start" fill={c.ink} halo={false}>{p.think.fail}</SvgText></g>; })()}
        <Pencil x={trainX(p.edit.page - 1) + 120 + 60 * ramp(f, p.edit.at + 8, 18, EASE.smooth)} y={T.y + 96 + 2 * T.line} k={inOut(f, p.edit.at, p.erase.at)} />
        <Pencil flip x={trainX(p.erase.page - 1) + 60 + 100 * Math.abs(Math.sin((f - p.erase.at) / 7))} y={T.y + 110 + 3 * T.line} k={inOut(f, p.erase.at, p.erase.at + 44)} />
        {(() => { const k = inOut(f, p.noEdit.at, p.news.at), x = trainX(0) + 96, y = T.y + 366; return k <= 0.01 ? null : <g><Pencil x={x} y={y} k={k * 0.8} /><g opacity={ramp(f, p.noEdit.at + 14, 12, EASE.out) * k}><circle cx={x + 40} cy={y - 60} r={92} fill="none" stroke={c.fail} strokeWidth={12} /><path d={`M ${x - 25} ${y - 125} l 130 130`} stroke={c.fail} strokeWidth={12} {...ROUND} /></g></g>; })()}
        {(() => { const k = Math.max(add, inOut(f, p.rewindAt + 10, p.news.at)); return k <= 0.01 ? null : <g opacity={k}><rect x={trainX(n)} y={T.y} width={T.w} height={T.h} rx={14} fill={mixHex(c.surface, c.activeSoft, 0.5)} stroke={c.active} strokeWidth={6} strokeDasharray="20 14" /><path d={`M ${trainX(n) + T.w / 2 - 34} ${T.y + 130} h 68 m -34 -34 v 68`} stroke={c.active} strokeWidth={12} {...ROUND} />{words(p.add, trainX(n) + T.w / 2, T.y + 240, c.activeHi, 38)}</g>; })()}
        {news > 0.01 && cut < 1 && (() => { const x = lerp(trainX(n), mid - T.w / 2, cut), o = news * (1 - ramp(cut, 0.7, 0.3, EASE.linear)); return <g opacity={o} transform={`translate(${x} ${T.y - (1 - news) * 120}) rotate(${cut * 7})`}><rect width={T.w} height={T.h} rx={14} fill={c.activeSoft} stroke={c.active} strokeWidth={7} /><SvgText x={T.w / 2} y={44} size={44} weight={700} fill={c.activeHi} halo={false}>{String(n + 1)}</SvgText>{words(p.news.text, T.w / 2, 180, c.ink)}<Badge x={T.w - 20} y={T.h - 16} is="ok" k={ramp(f, p.news.at + 16, 14, EASE.out)} /></g>; })()}
        {p.cut.title && <SvgText x={960} y={T.cache.y - 14} size={52} weight={700} fill={c.ink} opacity={cx} halo={false}>{p.cut.title}</SvgText>}
        {cut > 0.6 && (() => { const o = ramp(cut, 0.6, 0.4, EASE.out), w0 = 420, x0 = 960 - w0 - 30 + (1 - cx) * (w0 / 2 + 30); return <g>
          <g opacity={o}><rect x={x0} y={T.y - 20} width={w0} height={T.h + 60} rx={20} fill={c.activeSoft} stroke={c.active} strokeWidth={7} />{wrapInter(p.cut.text, 60, w0 - 60, 700).map((l, j) => <SvgText key={j} x={x0 + w0 / 2} y={T.y + 62 + j * 66} size={60} weight={700} fill={c.activeHi} halo={false}>{l}</SvgText>)}{[0, 1, 2, 3].map((j) => <path key={j} d={`M ${x0 + 56} ${T.y + 200 + j * 50} h ${(w0 - 112) * [1, 0.8, 0.92, 0.5][j] * ramp(f, p.cut.at + 26 + j * 5, 16, EASE.out)}`} stroke={c.ink} strokeWidth={13} opacity={0.8} {...ROUND} />)}</g>
          {cx > 0.01 && <g opacity={cx} transform={`translate(${(1 - cx) * 80} 0)`}><rect x={990} y={T.y - 20} width={w0} height={T.h + 60} rx={20} fill={paper} stroke={mixHex(paper, c.bg[1], 0.4)} strokeWidth={6} /><path d={`M ${990 + w0 / 2 - 44} ${T.y + 195} h 88 m -44 -44 v 88`} stroke={dark} strokeWidth={15} opacity={0.6} {...ROUND} /></g>}
        </g>; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
