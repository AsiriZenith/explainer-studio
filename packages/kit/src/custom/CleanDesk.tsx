// CleanDesk: the main desk with three wishes on it, and a helper's desk where sixty pages land. Then the other way: all pages fall on the main desk, on top of the wishes. Back again, only one short report travels over.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { LoosePage, PagePile60, ReportCard, TopicSign } from './errandThings';
import { CLEAN, cleanWindows, flyAt, mainPages, pagesAt, type CleanDeskProps } from './errandModel';
import { creamOf } from './cakeThings';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { DogSign } from './groundThings';
import { Badge } from './hotelThings';
import { deskTop } from './newsModel';
import { NewsDesk, NewsRoom, Plate } from './newsThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => cleanWindows(props as unknown as CleanDeskProps);

export const CleanDesk: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as CleanDeskProps, f = useCurrentFrame(), c = usePalette(), on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), hot = (at: number | undefined, len = 46) => (at === undefined ? 0 : bump(f, at, len));
  const G = CLEAN, top = deskTop(G.s), W = G.wish, n = pagesAt(p.pages, f), m = mainPages(p, f), sweep = ramp(f, p.sweepAt, G.sweep, EASE.smooth), over = on(p.whatif.overAt - 14) * (1 - sweep), home = ramp(f, p.report.at, p.report.homeAt - p.report.at, EASE.smooth), rep = flyAt({ x: G.helper - 170, y: top - 74 }, { x: G.main + 236, y: top - 226 }, 160, home), mess = hot(p.messAt, 50), clean = hot(p.cleanAt, 70);
  const rain = (P: { count: number; at: number; until: number }, x: number, base: number, step: number, key: string, from = -80) => Array.from({ length: 16 }, (_, i) => { const t = ramp(f, P.at + ((P.until - P.at) * i) / 16 - 10, 16, (z) => z * z), y = lerp(from, base - (P.count * step * i) / 16, t); return t <= 0 || t >= 1 ? null : <LoosePage key={key + i} opacity={from > 0 ? Math.min(1, 5 * t) : 1} x={x + ((i * 61) % 180) - 90} y={y} turn={(1 - t) * 50 * (i % 2 ? 1 : -1)} />; });
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <NewsRoom f={f} id="clean" windows={[{ x: 96, w: 768 }, { x: 1056, w: 768 }]} y={150} h={250} />
        {/* the main desk: three wishes stand on it */}
        <NewsDesk x={G.main} s={G.s} w={G.w} who={2} claude={1} look={home > 0.4 ? 0.8 : 0.3 * Math.sin(f / 24)} hot={Math.max(hot(p.main.at, 50), clean)} bad={over} ok={on(p.cleanAt)} opacity={on(p.main.at)} name={<Plate x={G.main} s={G.s} text={p.main.name} />} />
        {W.xs.map((d, i) => { const a = on(p.wishesAt + 6 * i), x = G.main + d, y = top - 8 - W.h / 2 - 5 * mess * Math.sin(f / 2 + i), h = Math.max(clean, hot(p.wishesAt + 6 * i, 40)); return <g key={i} opacity={a} {...ROUND}><rect x={x - W.w / 2} y={y - W.h / 2} width={W.w} height={W.h} rx={14} fill={creamOf(c)} stroke={mixHex(c.active, c.activeHi, h)} strokeWidth={6 + 3 * h} />{i === 0 ? <DogSign x={x - 10} y={y + 2} s={0.52} /> : <TopicSign x={x} y={y} s={1.1} icon={i === 1 ? 'sea' : 'money'} color={c.bg[2]} />}</g>; })}
        {/* the desk of the helper */}
        <g transform={`translate(${(340 * (1 - ramp(f, p.helper.at, 26, EASE.out))).toFixed(1)} 0)`}><NewsDesk x={G.helper} s={G.s} w={G.w} who={1} claude={1} look={-0.4} hot={hot(p.pages.at, 60)} opacity={on(p.helper.at)} name={<Plate x={G.helper} s={G.s} text={p.helper.name} />} /></g>
        <PagePile60 x={G.helper + 196} y={top - 8} n={n} step={5.4} opacity={1 - 0.75 * over} />{rain(p.pages, G.helper + 196, top - 60, 5.4, 'h')}
        <g opacity={on(p.pages.at) * (1 - 0.75 * over)}><SvgText x={G.helper - 170} y={top - 250} size={104} weight={750} mono fill={mixHex(c.ink, c.activeHi, hot(p.pages.until, 40))}>{n}</SvgText><SvgText x={G.helper - 170} y={top - 180} size={46} weight={700}>pages</SvgText></g>
        {/* what if the main agent had read them all */}
        {m > 0 && <g opacity={1 - sweep} transform={`translate(${(960 * sweep).toFixed(1)} ${(-80 * Math.sin(Math.PI * sweep)).toFixed(1)})`}>{[-150, 0, 150].map((d, i) => <PagePile60 key={d} x={G.main + d} y={top - 8} n={Math.max(0, m / 3 - (i === 1 ? 0 : 0.5))} w={196} step={13} bad={over} />)}</g>}{rain({ ...p.whatif, count: p.pages.count }, G.main, top - 100, 3.6, 'm', 190)}
        <g opacity={on(p.whatif.at) * (1 - sweep)}><SvgText x={G.main + 330} y={top - 250} size={104} weight={750} mono fill={over > 0.4 ? c.fail : c.ink}>{m}</SvgText><SvgText x={G.main + 330} y={top - 180} size={46} weight={700}>pages</SvgText></g><Badge x={G.main + G.w * G.s * 0.5 - 10} y={top - 4} is="fail" k={over} r={46} />
        <SvgText x={G.main} y={912} size={46} weight={700} fill={c.ink2} opacity={inOut(f, p.whatif.at - 40, p.sweepAt)}>what if?</SvgText>
        {/* one short report */}
        <ReportCard x={rep.x} y={rep.y} s={1.12} turn={-8 * Math.sin(Math.PI * home)} opacity={on(p.report.at - 8)} hot={hot(p.report.at, 40)} ok={on(p.report.homeAt)} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
