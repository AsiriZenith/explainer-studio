// CamperCode: the code of one agent in two large parts, each beside what it does. First the call with a job and options; then the options: tools on the wall of the camper, one hook empty, a request that nobody can approve, two fences; then the call again with its two ways to end.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { monoWidth } from '../theme/textWidth';
import { creamOf } from './cakeThings';
import { tokenizeCode } from './codeModel';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { CCODE, ROAD, ccodeFit, ccodeWindows, vanWidth, type CamperCodeProps } from './vanModel';
import { CamperVan, RackSign, WoodFence } from './vanThings';
import { Abs, Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => ccodeWindows(props as unknown as CamperCodeProps);

export const CamperCode: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as CamperCodeProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 50) => bump(f, at, len);
  const G = CCODE, R = G.rack, V = G.van, vs = V.s, vw = vanWidth(V.L, vs), cream = creamOf(c), first = p.lines.slice(0, p.split - 1), second = p.lines.slice(p.split - 1), tokens = tokenizeCode(p.lines, 'python');
  const inA = ramp(f, p.optionsAt, 22, EASE.smooth) * (1 - ramp(f, p.call.at, 22, EASE.smooth)), end = f >= p.call.at, b = 1 - inA, cur = p.focus.reduce((q, x, i) => (f >= x.at ? i : q), -1), now = cur >= 0 ? p.focus[cur] : undefined, prev = cur > 0 ? p.focus[cur - 1] : undefined, k = now ? on(now.at, 12) : 0, lit = (no: number) => (now?.lines.includes(no) ? k : 0) + (prev?.lines.includes(no) ? 1 - k : 0), any = (now?.lines.length ? k : 0) + (prev?.lines.length ? 1 - k : 0);
  const Panel = (q: { box: { x: number; y: number; w: number; pad: number }; lines: string[]; from: number; opacity: number; dx: number }) => { const size = ccodeFit(q.lines, q.box.w, monoWidth) ?? 38, lh = size * G.lineH; return <Abs x={q.box.x + q.dx} y={q.box.y} w={q.box.w} h={q.lines.length * lh + 2 * q.box.pad} opacity={q.opacity * on(p.codeAt)} style={{ background: c.surface, border: `5px solid ${c.structure}`, borderRadius: 26, overflow: 'hidden' }}>
    {q.lines.map((_, i) => { const o = lit(i + q.from); return <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: q.box.pad - 5 + i * lh, height: lh }}><div style={{ position: 'absolute', inset: 0, background: c.activeSoft, opacity: o }} /><div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 13, background: c.active, opacity: o }} /><div style={{ position: 'absolute', left: 36, top: 0, height: lh, display: 'flex', alignItems: 'center', whiteSpace: 'pre', fontFamily: FONT.mono, fontSize: size, fontWeight: 500, fontVariantLigatures: 'none', opacity: 1 - 0.34 * any * (1 - o) }}>{tokens[i + q.from - 1].map((t, j) => <span key={j} style={{ color: c.code[t.k], fontWeight: t.k === 'keyword' ? 700 : 500 }}>{t.t}</span>)}</div></div>; })}
  </Abs>; };
  const hooks = [...p.tools.map((t) => ({ ...t, out: 0 })), { ...p.away, out: 1 }], spot = (i: number) => ({ x: V.x + R.xs[i % 2] * vs, y: ROAD + R.ys[Math.floor(i / 2)] * vs }), ask = ramp(f, p.ask.at, 40, EASE.smooth), no = on(p.ask.noAt), askOut = 1 - on(p.fences[0].at - 34, 14), ax = lerp(1240, 760, ask), dark = on(p.dark.at) * askOut, drive = end ? ramp(f, p.call.at + 10, 70, EASE.smooth) : 0, sx = lerp(-300, 250, drive), out = on(p.ends.doneAt), stop = on(p.ends.stopAt), small = 0.36;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M 0 ${ROAD} H 1920`} stroke={c.structure} strokeWidth={9} />
        {/* the options: what is in the camper */}
        {inA > 0.01 && <g opacity={inA} transform={`translate(${(60 * (1 - inA)).toFixed(1)} 0)`}>
          <path transform="translate(1780 240) scale(0.72)" d="M 6 -62 a 62 62 0 1 0 54 92 a 50 50 0 0 1 -54 -92 Z" fill={mixHex(c.structure, c.ink, 0.5)} opacity={0.35 + 0.65 * on(p.dark.at)} />{[[1290, 210], [1400, 276], [1530, 190], [1660, 290], [1840, 330]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 2 ? 4 : 6} fill={mixHex(c.structure, c.ink, 0.5)} opacity={0.4 + 0.3 * Math.sin(f / 24 + i * 1.7)} />)}
          <CamperVan id="code-van" camper x={V.x} y={ROAD} s={vs} L={V.L} f={f} lit={0.8} engine={1} />
          {hooks.map((t, i) => { const q = spot(i), a = on(t.at), z = Math.max(hot(t.at, 60), t.out ? 0 : hot(p.allowed.at + 6 * i, 50)); return <g key={t.name} opacity={0.25 + 0.75 * a}><RackSign x={q.x} y={q.y} s={0.72} tool={t.tool} hot={z} out={t.out} />{t.out > 0 && <path d={`M ${q.x - 34} ${q.y + 34} L ${q.x + 34} ${q.y - 34}`} stroke={c.ink2} strokeWidth={9} opacity={a} {...ROUND} />}<SvgText x={q.x} y={q.y + 66} size={32} weight={750} fill={t.out ? c.ink2 : c.ink} opacity={a}>{t.name}</SvgText>{!t.out && <Badge x={q.x + 48} y={q.y - 20} is="ok" k={on(p.allowed.at + 8 * i)} r={23} />}</g>; })}
          <SvgText x={V.x + vw / 2} y={352} size={44} weight={750} fill={mixHex(c.ink, c.activeHi, hot(p.allowed.at, 70))} opacity={on(p.allowed.at) * (1 - 0.6 * on(p.ask.at))}>{p.allowed.text}</SvgText>
          {/* a request, and nobody there to say yes */}
          {ask > 0.01 && askOut > 0.01 && <g opacity={askOut} {...ROUND}><g opacity={dark}><path d="M 300 846 V 770 H 408 V 846 M 300 770 V 684" fill="none" stroke={mixHex(c.structure, c.ink, 0.4)} strokeWidth={14} /><circle cx={356} cy={712} r={32} fill="none" stroke={c.ink2} strokeWidth={6} strokeDasharray="13 11" /><path d="M 318 766 Q 320 748 356 748 Q 394 748 396 766" fill="none" stroke={c.ink2} strokeWidth={6} strokeDasharray="13 11" /></g><g opacity={Math.min(1, 2 * ask)}><rect x={ax - 182} y={718} width={364} height={92} rx={20} fill={cream} stroke={no > 0.4 ? c.fail : c.structure} strokeWidth={7} strokeDasharray={no > 0.4 ? '20 14' : undefined} /><SvgText x={ax} y={767} size={42} weight={750} fill={c.bg[2]} halo={false}>{p.ask.text}</SvgText><Badge x={ax + 178} y={720} is="fail" k={no} r={38} /></g></g>}
          {/* two fences */}
          {p.fences.map((x, i) => { const cx = 330 + 520 * i, a = ramp(f, x.at - 12, 24, EASE.out), z = hot(x.at, 60); return <g key={x.text}><WoodFence x0={cx - 240} x1={cx + 240} y={ROAD - 2} h={86} k={a} hot={z} /><g opacity={a} transform={`translate(0 ${(-30 * (1 - a)).toFixed(1)})`}><rect x={cx - 146} y={704} width={292} height={78} rx={16} fill={c.activeSoft} stroke={mixHex(c.active, c.activeHi, z)} strokeWidth={7} /><SvgText x={cx} y={745} size={42} weight={750} halo={false}>{x.text}</SvgText></g></g>; })}
        </g>}
        {/* the call: a job and options go in */}
        {b > 0.01 && !end && <g opacity={b}>{[p.job, p.opts].map((t, i) => { const a = ramp(f, t.at, 22, EASE.out), x = 330 + 430 * i; return <g key={t.text} opacity={a} transform={`translate(${(-50 * (1 - a)).toFixed(1)} 0)`} {...ROUND}><rect x={x - 176} y={696} width={352} height={108} rx={22} fill={cream} stroke={mixHex(c.active, c.activeHi, hot(t.at, 60))} strokeWidth={7} /><SvgText x={x} y={753} size={46} weight={750} fill={c.bg[2]} halo={false}>{t.text}</SvgText><path d={i ? `M ${x + 196} 750 H 1160 m -24 -20 l 24 20 l -24 20` : `M ${x + 190} 750 h 48 M ${x + 214} 726 v 48`} fill="none" stroke={c.active} strokeWidth={10} /></g>; })}<CamperVan id="call-van" camper x={1236} y={ROAD} s={small} L={V.L} f={f} open={0} lit={0.9} engine={on(p.opts.at + 16)} opacity={on(p.codeAt)} /></g>}
        {/* the result: two ways to end */}
        {end && <g opacity={b}><CamperVan id="end-van" camper x={sx} y={ROAD} s={small} L={V.L} f={f} open={0} lit={0.9} engine={1} turn={sx * 2.4} />
          {[{ x: 870, k: out, text: p.ends.done, ok: true }, { x: 1470, k: stop, text: p.ends.stop, ok: false }].map((q) => { const e = q.ok ? c.ok : c.fail; return <g key={q.text} opacity={0.25 + 0.75 * q.k} {...ROUND}><path d={`M ${q.x} ${ROAD} V 782`} stroke={mixHex(c.structure, c.ink, 0.35)} strokeWidth={16} /><rect x={q.x - 210} y={676} width={420} height={108} rx={22} fill={mixHex(c.bg[2], e, 0.24 * q.k)} stroke={mixHex(c.structure, e, q.k)} strokeWidth={8} strokeDasharray={q.ok || q.k < 0.4 ? undefined : '24 16'} /><Badge x={q.x - 146} y={730} is={q.ok ? 'ok' : 'fail'} k={q.k} r={36} /><SvgText x={q.x + 36} y={733} size={50} weight={750} halo={false}>{q.text}</SvgText></g>; })}
          <SvgText x={1824} y={906} size={40} weight={650} anchor="end" fill={c.ink} opacity={on(p.note.at)}>{p.note.text}</SvgText></g>}
      </svg>
      <Panel box={G.call} lines={second} from={p.split} opacity={b} dx={-60 * inA} /><Panel box={G.top} lines={first} from={1} opacity={inA} dx={-60 * (1 - inA)} />
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
