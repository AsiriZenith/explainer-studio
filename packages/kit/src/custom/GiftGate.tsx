// GiftGate: the crossing at the end: a long letter came on a Friday, Claude is kind, the barrier comes down, a train passes, a person smiles, and the car gets a present on its roof.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { RAIL, depthY, driveZ, giftMoves, giftWindows, type GiftGateProps } from './crossModel';
import { Barrier, Cross, GiftBox, LitTrain, RailLand, RearCar, Road, lerpPt, lines } from './crossThings';
import { Walker } from './doorThings';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Bubble } from './hotelThings';
import { interWidth } from '../theme/textWidth';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => giftWindows(props as unknown as GiftGateProps);

export const GiftGate: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as GiftGateProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len);
  const cx = 960, cream = creamOf(c), z = driveZ(giftMoves(p), f), open = ramp(f, p.gift.okAt + 4, 28, EASE.smooth), down = ramp(f, p.downAt, 26, EASE.smooth) * (1 - open), wk = ramp(f, p.person.at - 16, 34, EASE.smooth), px = lerp(1990, 1600, wk), smile = on(p.person.smileAt), lk = on(p.letterAt), day = on(p.day.at), give = ramp(f, p.gift.at, 34, EASE.smooth), g = lerpPt({ x: px - 150, y: 640 }, { x: cx, y: RAIL + depthY(z) - 288 * z }, give, 220 * (give < 1 ? 1 : 0)), toHand = ramp(f, p.person.at + 8, 30, EASE.smooth), L = lerpPt({ x: 244, y: 668 }, { x: px - 160, y: 660 }, toHand, 260), nk = interWidth(p.kind.text, 46, 700) + 80;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <RailLand f={f} moon={{ x: 1360, y: 240 }} /><Cross cx={cx}><Road /></Cross><LitTrain run={p.train} f={f} />
        {/* Friday */}
        <g opacity={day * (1 - on(p.train.at - 8))} transform={`translate(96 ${(162 - 20 * (1 - day)).toFixed(1)})`} {...ROUND}><rect width={290} height={210} rx={20} fill={cream} stroke={mixHex(c.structure, c.activeHi, hot(p.day.at, 60))} strokeWidth={7} /><path d="M 0 62 V 20 Q 0 0 20 0 H 270 Q 290 0 290 20 V 62 Z" fill={mixHex(c.structure, c.bg[2], 0.3)} /><path d="M 72 -16 v 32 M 218 -16 v 32" stroke={c.ink} strokeWidth={11} /><SvgText x={145} y={138} size={62} weight={800} fill={c.bg[2]} halo={false}>{p.day.text}</SvgText></g>
        <Walker x={px} y={886} s={0.86} hair="dev" tone="a" side={-1} arm={0.35 + 0.4 * give} happy={lerp(-0.1, 1, smile)} step={wk > 0 && wk < 1 ? f / 3 : 0} opacity={wk > 0 ? 1 : 0} />
        <Cross cx={cx}>{f >= p.car.at && <RearCar id="kind" z={z} text={p.car.text} then={{ text: p.car.then, k: ramp(f, p.gift.at + 24, 18, EASE.smooth) }} size={72} face={{ kind: 'claude' }} brake={on(p.car.stopAt - 20) * (1 - open)} />}</Cross>
        {give > 0 && <GiftBox x={g.x} y={g.y} s={1.08 * z} hot={hot(p.gift.at + 26, 40)} opacity={Math.min(1, (z - 0.09) * 14)} />}
        <Cross cx={cx}><Barrier f={f} up={1 - down} blink={f >= p.downAt - 10 && open < 0.3 ? 1 : 0} hot={Math.max(hot(p.downAt, 60), hot(p.gift.okAt + 4, 50))} limit={p.limit} plate={56} /></Cross>
        {give > 0 && <Badge x={cx + 268} y={RAIL + 256} is="ok" k={on(p.gift.okAt)} r={58} />}
        {/* the long letter */}
        <g opacity={lk * (1 - give)} transform={`translate(${L.x.toFixed(1)} ${(L.y + 40 * (1 - lk)).toFixed(1)}) rotate(${(-5 + 9 * toHand).toFixed(1)}) scale(${lerp(1, 0.52, toHand).toFixed(3)})`} {...ROUND}><rect x={-130} y={-200} width={260} height={400} rx={14} fill={cream} stroke={c.structure} strokeWidth={8} /><path transform="translate(-98 0)" d={lines(9, 196, -156, 39)} fill="none" stroke={c.bg[2]} strokeWidth={8} opacity={0.42} /></g>
        <Bubble x={cx - 210 - nk / 2} y={RAIL + 222} w={nk} h={100} k={inOut(f, p.kind.at, p.kind.until)} lines={[p.kind.text]} size={46} line={56} by="claude" tail={{ x: cx - 140, y: RAIL + 226 }} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
