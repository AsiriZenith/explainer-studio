// HookCheck: the function of a hook, large, and beside it the barrier it moves: an amount above the limit stops, the reason flies to Claude; a small amount gets an empty answer and passes.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { CodeSheet } from './CodeSheet';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { CHECK, checkMoves, checkWindows, codeFit, driveZ, type HookCheckProps } from './crossModel';
import { Barrier, Cross, RailLand, RearCar, Road, isNear, lerpPt } from './crossThings';
import { bump, inOut } from './flowShared';
import { Badge } from './hotelThings';
import { interWidth } from '../theme/textWidth';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => checkWindows(props as unknown as HookCheckProps);

export const HookCheck: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as HookCheckProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len);
  const K = CHECK, V = K.view, cream = creamOf(c), zb = driveZ(checkMoves(p.big), f), zs = driveZ(checkMoves(p.small), f), second = f >= p.small.at, no = on(p.noAt) * (1 - on(p.small.at - 14)), open = ramp(f, p.small.okAt - 14, 24, EASE.smooth), size = codeFit(p.lines, K.code.w, K.sizes) ?? 36, lh = size * K.lineH, rowY = (n: number) => K.code.y + K.code.pad + (n - 0.5) * lh, why = p.lines.findIndex((l) => l.includes('"permissionDecisionReason"')) + 2, fly = ramp(f, p.reason.at, 34, EASE.smooth), rw = interWidth(p.reason.text, 46, 700) + 70, q = lerpPt({ x: 860, y: rowY(why) }, { x: V.x + V.w / 2, y: V.y + V.h - 70 }, fly, 60), look = hot(p.readAt, 80);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <clipPath id="checkV"><rect x={V.x} y={V.y} width={V.w} height={V.h} rx={26} /></clipPath>
        <g clipPath="url(#checkV)" opacity={on(p.at)}><rect x={V.x} y={V.y} width={V.w} height={V.h} fill={c.bg[1]} /><RailLand f={f} rail={V.rail} k={V.s} moon={{ x: V.x + 90, y: V.y + 76 }} /><Cross cx={V.cx} rail={V.rail} s={V.s}><Road /></Cross>
          <Cross cx={V.cx} rail={V.rail} s={V.s}>{second && !isNear(zs) && <RearCar id="cs" z={zs} text={p.small.text} size={84} face={{ kind: 'claude' }} />}</Cross>
          <Cross cx={V.cx} rail={V.rail} s={V.s}>{f >= p.big.at && <RearCar id="cb" z={zb} text={p.big.text} size={84} face={{ kind: 'claude', worry: no }} brake={on(p.big.stopAt - 18)} opacity={1 - on(p.small.at - 16, 14)} />}{second && isNear(zs) && <RearCar id="cs" z={zs} text={p.small.text} size={84} face={{ kind: 'claude' }} brake={f < p.small.okAt ? on(p.small.stopAt - 16) : 0} />}
            <Barrier f={f} up={open} blink={no} hot={Math.max(hot(p.noAt, 60), look, hot(p.small.okAt, 50))} limit={p.limit} plate={62} /></Cross>
          {look > 0.01 && <path d={`M ${V.cx - 30} ${V.rail + 120} L ${V.cx - 96} ${V.rail + 158} H ${V.cx + 96} L ${V.cx + 30} ${V.rail + 120} Z`} fill={c.activeHi} opacity={0.4 * look} />}
          <Badge x={V.x + V.w - 74} y={V.rail + 212} is="fail" k={no} r={46} /><Badge x={V.x + V.w - 74} y={V.rail + 212} is="ok" k={on(p.small.okAt)} r={46} /></g>
        <rect x={V.x} y={V.y} width={V.w} height={V.h} rx={26} fill="none" stroke={c.structure} strokeWidth={5} opacity={on(p.at)} />
      </svg>
      <CodeSheet box={K.code} sizes={K.sizes} lineH={K.lineH} lines={p.lines} focus={p.focus} opacity={on(p.at)} />
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {f >= p.reason.at && <g opacity={inOut(f, p.reason.at, p.small.at - 20)} transform={`translate(${q.x.toFixed(1)} ${q.y.toFixed(1)})`}><rect x={-rw / 2} y={-44} width={rw} height={88} rx={20} fill={mixHex(cream, c.active, 0.16)} stroke={c.activeHi} strokeWidth={7} /><SvgText x={0} y={3} size={46} weight={750} fill={c.bg[2]} halo={false}>{p.reason.text}</SvgText></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
