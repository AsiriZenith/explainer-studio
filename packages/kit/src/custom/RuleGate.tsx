// RuleGate: a gate with a hard rule stands on the road before the comparison starts. Two models may not pass and turn grey, the third drives through.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { Check, Cross, ROUND, lerp } from './flowShared';
import { CornerIcon } from './ThreeCorners';
import { CORNERS, GATE, gateWindows, type GateProps } from './vehicleModel';
import { Wagon } from './vehicles';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => gateWindows(props as unknown as GateProps);

export const RuleGate: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as GateProps, f = useCurrentFrame(), c = usePalette(), G = GATE, gate = ramp(f, p.gateAt, 22, EASE.out), sign = ramp(f, p.signAt, 18, EASE.out), rule = ramp(f, p.ruleAt, 16, EASE.out), open = ramp(f, p.passAt, 22, EASE.smooth), S = G.sign, later = ramp(f, p.later.at, 14, EASE.out);
  const van = (i: number) => {
    if (i === 2) { const a = ramp(f, p.passAt - 14, G.drive, EASE.smooth); return { x: lerp(G.start, G.end, a), k: 1, stop: 0, ok: ramp(f, p.passAt - 14 + G.drive, 14, EASE.overshoot) }; }
    // the ones that must stop back out of the way before the third one comes
    const a = ramp(f, p.arriveAt + i * 6, 44, EASE.out), stop = ramp(f, p.stops[i], 14, EASE.out), leave = ramp(f, p.passAt - 16, 14, EASE.smooth);
    return { x: lerp(G.start, G.wait[i], a), k: 1 - leave, stop, ok: 0 };
  };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={ramp(f, 0, 16, EASE.out)}>
          <path d={`M 96 ${G.ground} H 1824`} stroke={c.ink3} strokeWidth={6} {...ROUND} />
          <path d={`M 96 ${G.ground + 34} H 1824`} stroke={c.ink3} strokeWidth={5} strokeDasharray="60 44" opacity={0.6} {...ROUND} />
          {CORNERS.map((id, i) => <CornerIcon key={id} id={id} x={1510 + i * 128} y={300} s={1.25} color={mixHex(c.structure, c.ink3, later)} turn={f * 4} />)}
          <SvgText x={1638} y={400} size={42} weight={600} fill={mixHex(c.ink, c.ink2, later)} opacity={later} halo={false}>{p.later.text}</SvgText>
        </g>
        {[0, 1, 2].map((i) => { const v = van(i); if (v.k <= 0.01 || v.x <= G.start + 1) return null; const col = i === 2 ? c.active : mixHex(c.structure, c.ink3, v.stop); return (
          <g key={i} opacity={v.k * (1 - 0.25 * v.stop)} transform={`translate(${v.x} ${G.ground + (1 - v.k) * 40})`}>
            <g transform={`scale(${G.s})`}><Wagon color={col} turn={(v.x / 40) * 57.3} text={p.names[i]} ink={mixHex(c.ink, c.ink2, v.stop)} /></g>
            {v.stop > 0.01 && <g opacity={v.stop}><circle cx={0} cy={-262} r={36} fill={c.surface} stroke={c.ink2} strokeWidth={5} /><Cross x={0} y={-262} s={1} w={8} color={c.ink2} /></g>}
            {v.ok > 0.01 && <g opacity={Math.min(1, v.ok)} transform={`translate(0 -262) scale(${0.7 + 0.3 * v.ok})`}><circle r={40} fill={c.activeSoft} stroke={c.ok} strokeWidth={6} /><Check x={0} y={1} s={1.1} w={9} /></g>}
          </g>); })}
        {gate > 0.01 && <g opacity={gate} transform={`translate(0 ${(1 - gate) * -60})`}>
          <path d={`M ${G.post} ${G.ground} V ${S.y + S.h / 2}`} stroke={c.structure} strokeWidth={26} {...ROUND} />
          <g transform={`translate(${G.post} ${G.ground - G.armY}) rotate(${open * 82})`}><path d={`M 0 0 H ${-G.arm}`} stroke={c.ink} strokeWidth={30} {...ROUND} /><path d={`M -24 0 H ${-G.arm}`} stroke={c.structure} strokeWidth={22} strokeDasharray="44 44" /><circle r={28} fill={c.surface} stroke={c.ink} strokeWidth={7} /></g>
          <rect x={S.x - S.w / 2} y={S.y - S.h / 2} width={S.w} height={S.h} rx={24} fill={c.surface} stroke={mixHex(c.structure, c.active, Math.max(sign, 0))} strokeWidth={7} />
          <SvgText x={S.x} y={S.y - 42 * rule} size={lerp(60, 44, rule)} weight={700} fill={mixHex(c.ink, c.ink2, rule)} opacity={sign} halo={false}>{p.sign}</SvgText>
          <SvgText x={S.x} y={S.y + 34} size={62} weight={700} fill={c.activeHi} opacity={rule} halo={false}>{p.rule}</SvgText>
        </g>}
        <SvgText x={1824} y={1010} size={32} weight={600} anchor="end" fill={c.ink2} halo={false}>{p.label}</SvgText>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
