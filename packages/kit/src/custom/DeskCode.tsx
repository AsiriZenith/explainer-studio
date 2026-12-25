// DeskCode: a few lines of code, and under them the desks they stand for. The desk of the line lights up; a plain check has no Claude, only a machine; one desk is repaired and the others stay as they are.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { monoWidth } from '../theme/textWidth';
import { tokenizeCode } from './codeModel';
import { mixHex } from './color';
import { Pencil } from './formThings';
import { bump } from './flowShared';
import { Badge } from './hotelThings';
import { DCODE, dcodeFit, dcodeWindows, deskTop, type DeskCodeProps } from './newsModel';
import { NewsDesk, NewsRoom, Plate, PromptSlip } from './newsThings';
import { Abs, Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => dcodeWindows(props as unknown as DeskCodeProps);

export const DeskCode: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as DeskCodeProps, f = useCurrentFrame(), c = usePalette(), on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), hot = (at: number | undefined, len = 46) => (at === undefined ? 0 : bump(f, at, len));
  const G = DCODE, P = G.panel, size = dcodeFit(p.lines, monoWidth) ?? 40, lh = size * G.lineH, h = p.lines.length * lh + 2 * P.pad, tokens = tokenizeCode(p.lines, 'python'), cur = p.focus.reduce((b, x, i) => (f >= x.at ? i : b), -1), now = cur >= 0 ? p.focus[cur] : undefined, prev = cur > 0 ? p.focus[cur - 1] : undefined, k = now ? on(now.at, 12) : 0, lit = (no: number) => (now?.lines.includes(no) ? k : 0) + (prev?.lines.includes(no) ? 1 - k : 0), any = (now?.lines.length ? k : 0) + (prev?.lines.length ? 1 - k : 0), top = deskTop(G.s), F = p.fix, lateDesk = p.desks[p.desks.length - 1], shift = p.desks.length < 5 ? 0 : 175 * (1 - ramp(f, lateDesk.at - 10, 26, EASE.smooth));
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <NewsRoom f={f} id="code" windows={[]} />
        {p.desks.map((d, i) => { const x = G.xs[i] + shift, a = on(d.at, 18), fixing = i === F.desk ? on(F.at) * (1 - on(F.okAt)) : 0, work = Math.max(hot(d.workAt, 60), d.plain ? hot(p.plainAt, 60) : 0, d.line !== undefined ? 0.7 * lit(d.line) : 0, fixing), rest = i !== F.desk ? hot(p.restAt + 5 * i, 50) : 0, okk = i === F.desk ? on(F.okAt) : on(p.restAt + 5 * i); return <g key={d.name} transform={`translate(${(60 * (1 - a) * (i === F.desk ? 1 : 0)).toFixed(1)} 0)`}><NewsDesk x={x} s={G.s} w={G.w} who={i} plain={d.plain} claude={1} look={0.6 * Math.sin(f / 22 + i)} opacity={a} hot={Math.max(work, rest)} ok={okk} lamp={0.5 + 0.7 * work} name={<Plate x={x} s={G.s} text={d.name} />}>{!d.plain && <PromptSlip x={x + 102} y={top - 58} s={0.84} hot={work} />}</NewsDesk>
          {i === F.desk && <Pencil x={x + 104 + 12 * Math.sin(f / 3)} y={top - 30} s={0.62} opacity={Math.min(on(F.at), 1 - on(F.okAt + 6))} />}<Badge x={x + G.w * G.s * 0.5 - 6} y={top + 6} is="ok" k={okk} r={34} /></g>; })}
      </svg>
      <Abs x={P.x} y={P.top} w={P.w} h={h} opacity={on(p.codeAt)} style={{ background: c.surface, border: `5px solid ${c.structure}`, borderRadius: 26, overflow: 'hidden' }}>
        {p.lines.map((_, i) => { const o = lit(i + 1); return <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: P.pad - 5 + i * lh, height: lh }}><div style={{ position: 'absolute', inset: 0, background: c.activeSoft, opacity: o }} /><div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 13, background: c.active, opacity: o }} /><div style={{ position: 'absolute', left: 40, top: 0, height: lh, display: 'flex', alignItems: 'center', whiteSpace: 'pre', fontFamily: FONT.mono, fontSize: size, fontWeight: 500, fontVariantLigatures: 'none', opacity: 1 - 0.45 * any * (1 - o) }}>{tokens[i].map((t, j) => <span key={j} style={{ color: c.code[t.k], fontWeight: t.k === 'keyword' ? 700 : 500 }}>{t.t}</span>)}</div></div>; })}
      </Abs>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}><SvgText x={P.x + P.w - 8} y={P.top - 42} size={G.note} weight={650} anchor="end" fill={mixHex(c.ink2, c.ink, 0.4)} opacity={on(p.codeAt + 10)} halo={false}>{p.note}</SvgText>{p.aside && <SvgText x={P.x + P.w - 34} y={P.top + P.pad + (p.aside.line - 0.5) * lh} size={38} weight={650} anchor="end" fill={c.activeHi} opacity={on(p.aside.at)} halo={false}>{`← ${p.aside.text}`}</SvgText>}</svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
