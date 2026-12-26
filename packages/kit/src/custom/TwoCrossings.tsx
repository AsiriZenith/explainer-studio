// TwoCrossings: a country road at dark crosses a railroad. At the first crossing there is only a sign: one driver stops, one slips over the rails just before the train. The camera moves along the rails to the next crossing: lamps, a barrier, and no discussion.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { PAN, crossingsWindows, driveZ, goodMoves, slipMoves, type DriverKind, type TwoCrossingsProps } from './crossModel';
import { Barrier, Cross, LitTrain, RailLand, RearCar, Road, RoadSign, isNear } from './crossThings';
import { ROUND, bump, inOut } from './flowShared';
import { Badge, Bubble, Person } from './hotelThings';
import { interWidth } from '../theme/textWidth';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => crossingsWindows(props as unknown as TwoCrossingsProps);

export const TwoCrossings: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as TwoCrossingsProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len);
  const cam = -1920 * ramp(f, p.panAt, PAN, EASE.smooth), good = goodMoves(p), slip = slipMoves(p), last = [{ at: p.car.at, until: p.car.stopAt, to: 'stop' as const }], zg = driveZ(good, f), zs = driveZ(slip, f), zc = driveZ(last, f), a = cam > -1919, b = cam < -1, both = on(p.bothAt), cream = creamOf(c), failed = on(p.slip.failAt), gone = 1 - on(p.panAt - 6, 14);
  const down = ramp(f, p.barrier.downAt, 34, EASE.smooth), blink = f >= p.barrier.blinkAt ? 1 : 0, shake = Math.max(0, ...p.excuses.map((e) => hot(e.at + 14, 40)));
  const slipCar = f >= p.slip.at && f < p.panAt + PAN && <RearCar id="slip" z={zs} face={{ kind: 'person', hair: 'short', tone: 'b', happy: 0.9 }} brake={f < p.slip.goAt ? on(p.slip.stopAt - 20) : 0} bob={f > p.slip.goAt ? 2 * Math.sin(f) : 0} />;
  const goodCar = f >= p.good.at && f < p.slip.at + 30 && <RearCar id="good" z={zg} face={{ kind: 'person', hair: 'long', tone: 'a', happy: 0.8 }} brake={f < p.good.goAt ? on(p.good.stopAt - 24) : 0} />;
  const Face = (q: { kind: DriverKind; x: number; k: number; text: string }) => <g opacity={Math.min(1, 1.4 * q.k)} transform={`translate(${q.x} 730) scale(${(0.6 + 0.3 * q.k).toFixed(3)})`} {...ROUND}><clipPath id={`face-${q.kind}`}><circle r={92} /></clipPath><circle r={92} fill={mixHex(c.bg[2], c.structure, 0.3)} /><g clipPath={`url(#face-${q.kind})`}><Person x={0} y={6} s={0.66} hair={q.kind === 'late' ? 'dev' : q.kind === 'tired' ? 'long' : 'short'} tone={q.kind === 'late' ? 'n' : q.kind === 'tired' ? 'a' : 'b'} happy={q.kind === 'sure' ? 1 : q.kind === 'late' ? -0.6 : 0} />{q.kind === 'tired' && <path d="M -34 6 h 28 M 6 6 h 28" stroke={mixHex(c.soft, c.ink, 0.13)} strokeWidth={17} />}{q.kind === 'tired' && <path d="M -30 12 q 11 8 22 0 M 8 12 q 11 8 22 0" stroke={c.ink} strokeWidth={6} fill="none" />}</g><circle r={92} fill="none" stroke={mixHex(c.structure, c.ink, 0.5)} strokeWidth={8} />
    {q.kind === 'late' && <g transform="translate(74 -74)"><circle r={36} fill={cream} stroke={c.bg[2]} strokeWidth={6} /><path d={`M 0 0 V -20 M 0 0 L ${(20 * Math.cos(f / 9)).toFixed(1)} ${(20 * Math.sin(f / 9)).toFixed(1)}`} stroke={c.bg[2]} strokeWidth={7} /></g>}{q.kind === 'tired' && [0, 1, 2].map((i) => <SvgText key={i} x={64 + 24 * i} y={-66 - 26 * i + 4 * Math.sin(f / 12 + i)} size={34 + 8 * i} weight={800} fill={c.ink}>z</SvgText>)}
    <SvgText x={0} y={132} size={42} weight={750}>{q.text}</SvgText></g>;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <RailLand f={f} x={cam} moon={{ x: 1180, y: 212 }} rails={on(p.railsAt - 10, 30)} hot={hot(p.railsAt, 60)} />
        {a && <Cross cx={960 - cam}><Road /></Cross>}{b && <Cross cx={-960 - cam}><Road /></Cross>}
        {!isNear(zs) && a && <Cross cx={960 - cam}>{slipCar}</Cross>}{!isNear(zg) && a && <Cross cx={960 - cam}>{goodCar}</Cross>}
        {b && f >= p.barrier.lightAt && <g opacity={on(p.barrier.lightAt, 40) * (1 - on(p.trains[2].at + 10, 30))}><linearGradient id="far-light" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor={cream} stopOpacity={0.42} /><stop offset="1" stopColor={cream} stopOpacity={0} /></linearGradient><path d="M 0 430 L 900 516 V 566 L 0 584 Z" fill="url(#far-light)" /></g>}
        {p.trains.map((t, i) => <LitTrain key={i} run={t} f={f} dx={i < 2 ? -cam : -1920 - cam} />)}
        {a && <Cross cx={960 - cam}><RoadSign lines={p.sign.lines} k={ramp(f, p.sign.at, 20, EASE.overshoot)} hot={hot(p.sign.at + 10, 70)} />{isNear(zg) && goodCar}{isNear(zs) && slipCar}</Cross>}
        {a && <g transform={`translate(${-cam} 0)`}><Badge x={1190} y={690} is="ok" k={inOut(f, p.good.okAt, p.good.goAt + 10)} r={50} />{p.drivers.map((d, i) => <Face key={d.kind} kind={d.kind} x={146 + 190 * i + (i > 1 ? 12 : 0)} k={ramp(f, d.at, 16, EASE.overshoot) * gone} text={d.text} />)}
          {failed > 0.01 && <g opacity={failed}><path d="M 846 578 H 1074 L 1170 736 H 750 Z" fill="none" stroke={c.fail} strokeWidth={9} strokeDasharray="26 18" {...ROUND} /><Badge x={960} y={657} is="fail" k={failed} r={56} /></g>}</g>}
        {b && <Cross cx={-960 - cam}>{f >= p.car.at && <RearCar id="wait" z={zc} face={{ kind: 'person', hair: 'dev', tone: 'n', happy: f >= p.okAt ? 0.4 : -0.5 }} brake={on(p.car.stopAt - 24)} />}</Cross>}
        {b && <Cross cx={-960 - cam}><Barrier f={f} up={1 - down} blink={blink} hot={Math.max(hot(p.barrier.at, 60), hot(p.barrier.downAt + 6, 50), shake, hot(p.bothAt, 70))} /></Cross>}
        {b && p.excuses.map((e, i) => { const w = interWidth(e.text, 46, 700) + 76; return <Bubble key={i} x={690 - w / 2 + 40} y={706} w={w} h={100} k={inOut(f, e.at, e.until)} lines={[e.text]} size={46} line={56} by="guest" tone="n" tail={{ x: 806, y: 730 }} />; })}
        {b && <Badge x={1352} y={690} is="ok" k={on(p.okAt)} r={52} />}
        {both > 0.01 && <g opacity={both} transform={`translate(${(-60 * (1 - both)).toFixed(1)} 0)`}><Cross cx={-150} s={0.86}><RoadSign lines={p.sign.lines} dim={0.55} /></Cross></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
