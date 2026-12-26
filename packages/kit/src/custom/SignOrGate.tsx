// SignOrGate: the two crossings side by side with their real names. Left the prompt: a sign among many, and a story pushes against it. Right the hook: your own code reads the request of Claude's car, right before the tool, and nobody can talk to it.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { NAMES, XING, driveZ, namesWindows, type SignOrGateProps } from './crossModel';
import { Barrier, Cross, GiftBox, RailLand, RearCar, Road, RoadSign, SmallSign, lines } from './crossThings';
import { ROUND, bump, inOut } from './flowShared';
import { Badge, Bubble } from './hotelThings';
import type { SwapAt } from './newsModel';
import { interWidth } from '../theme/textWidth';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => namesWindows(props as unknown as SignOrGateProps);

export const SignOrGate: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as SignOrGateProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len);
  const N = NAMES, s = N.s, P = N.plate, cream = creamOf(c), right = on(p.gate.then!.at - 6, 22), veil = 0.66 * right, zr = driveZ([{ at: p.reader.at, until: p.reader.stopAt, to: 'stop' }], f), zc = driveZ([{ at: p.car.at, until: p.car.stopAt, to: 'stop' }], f), push = ramp(f, p.story.pushAt, 26, EASE.smooth), no = on(p.noAt), rk = on(p.sign.then!.at + 26), wob = push * 1.6 * Math.sin(f / 6), plea = inOut(f, p.plea.at, p.holdAt);
  const Plate = (q: { x: number; n: SwapAt; gist: { text: string; at: number }; o: number; h: number }) => { const t = ramp(f, q.n.then!.at, 20, EASE.smooth), g = on(q.gist.at), y = P.y + (1 - on(q.n.at)) * -30; return <g opacity={q.o * on(q.n.at)}><rect x={q.x - P.w / 2} y={y} width={P.w} height={P.h} rx={22} fill={mixHex(c.surface, c.active, 0.28 * Math.max(q.h, t))} stroke={mixHex(c.structure, c.activeHi, Math.max(q.h, 0.7 * t))} strokeWidth={7 + 3 * q.h} />{[{ n: q.n.name, o: 1 - t }, { n: q.n.then!.name, o: t }].map((r) => <SvgText key={r.n} x={q.x} y={y + P.h / 2 - 24 * g + 2} size={P.size} weight={800} opacity={r.o} halo={false}>{r.n}</SvgText>)}<SvgText x={q.x} y={y + P.h - 32} size={P.gist} weight={650} fill={c.ink} opacity={g} halo={false}>{q.gist.text}</SvgText></g>; };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <RailLand f={f} k={s} moon={{ x: 890, y: 230 }} />
        <Cross cx={N.left} s={s}><Road /></Cross><Cross cx={N.right} s={s}><Road /></Cross>
        {/* the sign: the prompt */}
        <Cross cx={N.left} s={s}>
          {[[-508, 95, 0.85], [-392, 40, 0.7], [-296, 185, 0.96], [-436, 350, 1.25], [330, 330, 1.3]].map(([x, y, q], i) => <SmallSign key={i} x={x} y={y} s={q * (0.6 + 0.4 * ramp(f, p.crowdAt + 5 * i, 16, EASE.overshoot))} opacity={on(p.crowdAt + 5 * i)} seed={i} w={150} />)}
          <RoadSign lines={p.sign.lines} then={{ lines: p.sign.thenLines, k: ramp(f, p.sign.then!.at, 26, EASE.smooth) }} hot={Math.max(hot(p.sign.then!.at + 8, 60), hot(p.reader.stopAt - 10, 50))} lean={-13 * push + wob} />
          {f >= p.reader.at && <RearCar id="reader" z={zr} face={{ kind: 'claude', look: 1 }} brake={on(p.reader.stopAt - 20)} />}
          <Badge x={-168} y={62} is="ok" k={on(p.reader.okAt) * (1 - on(p.story.pushAt))} r={52} />
          {f >= p.story.at && <g opacity={on(p.story.at) * (1 - on(p.tool.at - 10))} transform={`translate(${(790 - 24 * push + 60 * (1 - on(p.story.at, 22))).toFixed(1)} -150) rotate(${(-6 * push).toFixed(1)})`} {...ROUND}><rect x={-76} y={-110} width={176} height={232} rx={12} fill={cream} stroke={c.structure} strokeWidth={7} /><path transform="translate(-54 0)" d={`${lines(1, 130, -76, 40)} ${lines(2, 130, 56, 38, 2)}`} fill="none" stroke={c.bg[2]} strokeWidth={8} opacity={0.4} /><GiftBox x={12} y={28} s={0.62} broken={1} />{push > 0.1 && [0, 1, 2].map((i) => <path key={i} d={`M ${120 + 8 * i} ${-70 + 62 * i} h ${44 + 9 * Math.sin(f / 5 + i)}`} stroke={c.ink} strokeWidth={8} opacity={0.6 * push} />)}</g>}
        </Cross>
        {/* the left half steps back: one soft shade, so nothing shines through anything */}
        {veil > 0.01 && <><linearGradient id="step-back" gradientUnits="userSpaceOnUse" x1={860} y1={0} x2={1060} y2={0}><stop offset="0" stopColor={c.bg[2]} stopOpacity={veil} /><stop offset="1" stopColor={c.bg[2]} stopOpacity={0} /></linearGradient><rect width={1920} height={1080} fill="url(#step-back)" /></>}
        {/* the barrier: the hook. At the end of its road stands the tool */}
        <Cross cx={N.right} s={s}><g opacity={0.35 + 0.65 * on(p.tool.at)} {...ROUND}><path d="M -62 -108 V -170 H 62 V -108 Z" fill={mixHex(c.structure, c.bg[2], 0.35)} stroke={mixHex(c.ink, c.activeHi, hot(p.tool.at, 60))} strokeWidth={7} /><path d="M -80 -166 L 0 -214 L 80 -166 Z" fill={mixHex(c.structure, c.bg[2], 0.2)} stroke={mixHex(c.ink, c.activeHi, hot(p.tool.at, 60))} strokeWidth={7} /><rect x={-22} y={-152} width={44} height={44} rx={6} fill={cream} /></g><SvgText x={-96} y={-160} size={52} weight={750} anchor="end" opacity={on(p.tool.at)}>{p.tool.name}</SvgText></Cross>
        {hot(p.beforeAt, 90) > 0.01 && <Cross cx={N.right} s={s}><path d="M -190 132 L 190 132 L 246 250 H -246 Z" fill={c.active} opacity={0.42 * hot(p.beforeAt, 90)} /></Cross>}
        <Cross cx={N.right} s={s}>{f >= p.car.at && <RearCar id="ask" z={zc} text={p.car.text} size={N.car} face={{ kind: 'claude', worry: no }} brake={on(p.car.stopAt - 20)} />}</Cross>
        <Cross cx={N.right} s={s} opacity={0.5 + 0.5 * right}><Barrier f={f} up={0.8 - 0.8 * ramp(f, p.car.stopAt - 26, 30, EASE.smooth)} blink={f >= p.car.stopAt - 30 ? 1 : 0} hot={Math.max(hot(p.gate.then!.at, 70), hot(p.noAt, 60), hot(p.holdAt, 80), hot(p.plea.at + 12, 40))} box={on(p.own.at)} boxHot={Math.max(hot(p.own.at, 60), hot(p.look.at, 70))} boxText={f >= p.look.at ? `max ${p.look.limit}` : undefined} /><Badge x={150} y={76} is="fail" k={no} r={52} /></Cross>
        {/* it looks at the request */}
        {hot(p.look.at, 80) > 0.01 && <g opacity={hot(p.look.at, 80)}><path d={`M ${N.right + XING.box.x * s} 590 L ${N.right + 118} 716 V 768 Z`} fill={c.activeHi} opacity={0.35} /></g>}
        {plea > 0.01 && (() => { const w = interWidth(p.plea.text, 44, 700) + 76; return <g><Bubble x={N.right - 160 - w / 2} y={684} w={w} h={96} k={plea} lines={[p.plea.text]} size={44} line={54} by="claude" tail={{ x: N.right - 104, y: 716 }} /></g>; })()}
        <Plate x={N.left} n={p.sign} gist={p.please} o={1 - veil} h={hot(p.sign.then!.at, 60)} /><Plate x={N.right} n={p.gate} gist={p.own} o={0.45 + 0.55 * right} h={Math.max(hot(p.gate.then!.at, 60), hot(p.holdAt, 70))} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
