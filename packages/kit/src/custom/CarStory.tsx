// CarStory (TASK-A04): the engine is Claude (orange), the car around it is your app (blue, teal when it arrives). Flat lines, no real car brand, no logo.
// The engine stands alone on the garage floor; then the car appears, and every part lands on its word with its everyday name and its name in the app.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { CAR, ENGINE_PULSE_F, PLATE, PLATES, carWindows, plateW, type CarPart, type CarPartId, type CarStoryProps } from './carModel';
import { mixHex } from './color';
import { Cross, ROUND, bump, lerp } from './flowShared';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => carWindows(props as unknown as CarStoryProps);

const BODY = 'M 398 640 L 398 520 Q 400 476 446 468 L 610 450 L 742 322 Q 756 308 778 308 L 1010 308 Q 1032 308 1046 324 L 1160 452 L 1448 478 Q 1514 488 1520 552 L 1520 640 Q 1520 652 1508 652 L 410 652 Q 398 652 398 640 Z';
const GLASS = 'M 668 448 L 764 356 Q 770 350 780 350 L 1002 350 Q 1012 350 1019 358 L 1100 448 Z';

const Engine: React.FC<{ x: number; y: number; s: number; pulse: number; f: number }> = ({ x, y, s, pulse, f }) => {
  const c = usePalette(), st = { stroke: c.claude, strokeWidth: 6 / Math.sqrt(s), ...ROUND }, shake = pulse * 2.4 * Math.sin(f * 1.9);
  return (
    <g transform={`translate(${x} ${(y + shake).toFixed(2)}) scale(${s})`}>
      {[-1, 1].map((d) => [0, 1].map((i) => <path key={`${d}${i}`} d={`M ${d * (92 + i * 20)} ${-26 - i * 8} Q ${d * (106 + i * 24)} 0 ${d * (92 + i * 20)} ${26 + i * 8}`} fill="none" {...st} opacity={pulse * (1 - i * 0.35)} />))}
      <rect x={-64} y={-22} width={128} height={62} rx={9} fill={c.claudeSoft} {...st} />
      {[-42, -14, 14, 42].map((dx) => <rect key={dx} x={dx - 10} y={-48} width={20} height={26} rx={4} fill={c.claudeSoft} {...st} />)}
      <path d="M -52 40 v 15 M 52 40 v 15 M -64 55 h 26 M 38 55 h 26" fill="none" {...st} />
      <circle cx={-64} cy={10} r={17} fill={c.surface} {...st} /><circle cx={-64} cy={10} r={3.5} fill={c.claude} />
      <path d="M -20 -4 h 60 M -20 12 h 60" fill="none" {...st} opacity={0.75} />
    </g>
  );
};
const Wheel: React.FC<{ x: number; color: string; k: number }> = ({ x, color, k }) => {
  const c = usePalette(), r = CAR.wheelR;
  return (
    <g transform={`translate(${x} ${CAR.wheelY})`} opacity={k}>
      <circle r={r} fill={c.surface} stroke={color} strokeWidth={16} />
      <circle r={r * 0.46} fill="none" stroke={color} strokeWidth={6} />
      {[0, 72, 144, 216, 288].map((a) => <path key={a} d={`M 0 ${-r * 0.46} V ${-r * 0.84}`} stroke={color} strokeWidth={6} transform={`rotate(${a})`} {...ROUND} />)}
    </g>
  );
};
/** the sign with a part's two names, and its line to the part */
const Plate: React.FC<{ id: CarPartId | 'engine'; label: string; name: string; k: number; named: number; edge: string; ink: string; fill: string; dashed?: boolean; cross?: number }> = ({ id, label, name, k, named, edge, ink, fill, dashed, cross = 0 }) => {
  const c = usePalette(), p = PLATES[id], w = plateW(label, name), up = p.y < p.to.y, y0 = p.y + (up ? 1 : -1) * (PLATE.h / 2);
  return k <= 0.01 ? null : (
    <g opacity={k}>
      <line x1={p.x} y1={y0} x2={lerp(p.x, p.to.x, k)} y2={lerp(y0, p.to.y, k)} stroke={edge} strokeWidth={5} {...ROUND} />
      <circle cx={p.to.x} cy={p.to.y} r={8 * k} fill={edge} />
      <rect x={p.x - w / 2} y={p.y - PLATE.h / 2} width={w} height={PLATE.h} rx={20} fill={fill} stroke={edge} strokeWidth={5} strokeDasharray={dashed ? '14 10' : undefined} />
      <SvgText x={p.x} y={lerp(p.y, p.y + 26, named)} size={lerp(38, PLATE.label, named)} weight={500} fill={named > 0.5 ? c.ink2 : c.ink} halo={false}>{label}</SvgText>
      {named > 0.01 && <SvgText x={p.x} y={p.y - 22} size={PLATE.name} weight={700} fill={ink} opacity={named} halo={false}>{name}</SvgText>}
      {cross > 0.01 && <g opacity={cross}><circle cx={p.x + w / 2} cy={p.y - PLATE.h / 2} r={30} fill={c.surface} stroke={c.fail} strokeWidth={5} /><Cross x={p.x + w / 2} y={p.y - PLATE.h / 2} s={0.95} w={7} /></g>}
    </g>
  );
};

export const CarStory: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as CarStoryProps, f = useCurrentFrame(), c = usePalette();
  const enter = ramp(f, 0, 18, EASE.out), body = ramp(f, p.bodyAt, CAR.moveF, EASE.smooth), engineNamed = ramp(f, p.engine.at, 16, EASE.out);
  const of = (id: CarPartId) => {
    const x = p.parts.find((y) => y.part === id), next = x && p.parts[p.parts.indexOf(x) + 1];
    if (!x) return { k: 0, named: 0, edge: c.structure, hot: 0, gone: 0, x };
    const settle = next ? ramp(f, next.at, 20, EASE.out) : 0, gone = p.missing?.part === id ? ramp(f, p.missing.at, 14, EASE.out) : 0, others = p.missing && p.missing.part !== id ? ramp(f, p.missing.at, 14, EASE.out) : 0;
    const hot = Math.max(1 - settle - others, 0);
    return { k: ramp(f, x.at, 18, EASE.out), named: ramp(f, x.nameAt, 16, EASE.out), edge: gone > 0.5 ? c.fail : mixHex(c.structure, c.active, hot), hot, gone, x };
  };
  const st = of('steering'), wh = of('wheels'), ga = of('gauge'), te = of('test'), br = of('brakes');
  const pulse = Math.max(0, ...p.pulses.map((a) => bump(f, a, ENGINE_PULSE_F)));
  const ex = lerp(CAR.engine.from.x, CAR.engine.x, body), ey = lerp(CAR.engine.from.y, CAR.engine.y, body), es = lerp(CAR.engine.from.s, 1, body);
  const plate = (id: CarPartId, s: ReturnType<typeof of>) => s.x && <Plate id={id} label={s.gone > 0.5 ? p.missing!.text : s.x.label} name={s.x.name} k={s.k} named={s.named} edge={s.edge} ink={s.gone > 0.5 ? c.fail : c.ink} fill={s.hot > 0.5 && s.gone <= 0.5 ? c.activeSoft : c.surface} dashed={s.gone > 0.5} cross={s.gone} />;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <line x1={960 - lerp(420, 840, body) * enter} x2={960 + lerp(420, 840, body) * enter} y1={CAR.ground} y2={CAR.ground} stroke={c.ink3} strokeWidth={5} {...ROUND} />
        {body > 0.01 && (
          <g opacity={body}>
            <path d={BODY} fill={c.surface} stroke={c.structure} strokeWidth={7} {...ROUND} />
            <path d={GLASS} fill={c.soft} stroke={c.structure} strokeWidth={5} {...ROUND} />
            <path d="M 862 350 V 640 M 1140 456 V 640" fill="none" stroke={c.structure} strokeWidth={5} {...ROUND} opacity={0.8} />
            {[CAR.rear, CAR.front].map((x) => <circle key={x} cx={x} cy={CAR.wheelY} r={CAR.wheelR + 15} fill={c.bg[1]} stroke={c.structure} strokeWidth={5} strokeDasharray={wh.k > 0.5 ? undefined : '14 12'} />)}
            <rect x={385} y={CAR.ground - 6} width={1150} height={20} fill="none" />
          </g>
        )}
        {wh.k > 0.01 && [CAR.rear, CAR.front].map((x) => <Wheel key={x} x={x} color={wh.edge} k={wh.k} />)}
        {st.k > 0.01 && ( // steering wheel, seen from the side at a slight angle, with its column
          <g opacity={st.k} transform={`rotate(${((1 - st.k) * -50).toFixed(2)} 985 424)`} fill="none" stroke={st.edge} strokeWidth={9} {...ROUND}>
            <path d="M 988 428 L 1062 500" /><ellipse cx={985} cy={424} rx={26} ry={46} transform="rotate(-38 985 424)" fill={c.surface} /><path d="M 966 440 L 1004 408" strokeWidth={6} />
          </g>
        )}
        {ga.k > 0.01 && ( // fuel gauge: the needle falls a little, because every trip costs something
          <g opacity={ga.k} transform="translate(505 548)" stroke={ga.edge} fill="none" {...ROUND}>
            <path d="M -54 18 A 54 54 0 1 1 54 18 Z" fill={c.surface} strokeWidth={7} />
            <path d="M -38 6 l 8 -2 M 0 -38 v 8 M 38 6 l -8 -2" strokeWidth={5} />
            <path d="M 0 10 V -24" strokeWidth={7} transform={`rotate(${lerp(52, -18, ramp(f, (ga.x?.at ?? 0) + 10, 50, EASE.smooth)).toFixed(2)} 0 10)`} />
          </g>
        )}
        {te.k > 0.01 && ( // the sign beside the road
          <g opacity={te.k} transform={`translate(0 ${((1 - te.k) * 18).toFixed(2)})`} stroke={te.edge} {...ROUND}>
            <path d={`M 1690 596 V ${CAR.ground}`} strokeWidth={10} fill="none" />
            <rect x={1576} y={488} width={228} height={108} rx={14} fill={c.surface} strokeWidth={7} />
            <path d="M 1606 520 h 24 v 22 h -24 z M 1654 520 h 24 v 22 h -24 z M 1702 520 h 24 v 22 h -24 z M 1750 520 h 24 v 22 h -24 z M 1630 542 h 24 v 22 h -24 z M 1678 542 h 24 v 22 h -24 z M 1726 542 h 24 v 22 h -24 z" fill={te.edge} strokeWidth={0} />
          </g>
        )}
        {br.k > 0.01 && ( // the brake: disc and caliper in the front wheel; missing = only a dashed outline
          <g opacity={br.k} transform={`translate(${CAR.front} ${CAR.wheelY})`} fill="none" stroke={br.edge} {...ROUND}>
            <circle r={52} fill={c.surface} strokeWidth={8} strokeDasharray={br.gone > 0.5 ? '14 11' : undefined} />
            {br.gone <= 0.5 ? <><circle r={18} strokeWidth={6} /><path d="M 30 -58 A 66 66 0 0 1 64 -14 L 36 -6 A 38 38 0 0 0 18 -34 Z" fill={br.edge} strokeWidth={4} /></> : <Cross x={0} y={0} s={1.3} w={9} />}
          </g>
        )}
        <Engine x={ex} y={ey} s={es * (0.92 + 0.08 * enter)} pulse={pulse} f={f} />
        {engineNamed > 0.01 && body < 0.5 && <SvgText x={960} y={430} size={64} weight={700} fill={c.claudeText} opacity={engineNamed * (1 - 2 * body)} halo={false}>{p.engine.name}</SvgText>}
        <Plate id="engine" label={p.engine.label} name={p.engine.name} k={ramp(f, Math.max(p.bodyAt + CAR.moveF - 8, p.engine.at), 18, EASE.out)} named={engineNamed} edge={c.claude} ink={c.claudeText} fill={c.claudeSoft} />
        {plate('steering', st)}{plate('wheels', wh)}{plate('gauge', ga)}{plate('test', te)}{plate('brakes', br)}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
