// TraceSigns: three typical signs in a trace, drawn: an open box with nothing in it, a loop that counts the same call, an error under a rug. Then the two repairs of the hotel: a date on the prompt, and a tool that says what is wrong.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { monoWidth, interWidth } from '../theme/textWidth';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { Badge, Clerk } from './hotelThings';
import { SIGNS, signsWindows, timesAt, type TraceSignsProps } from './traceModel';
import { Broom, EmptyCrate, LumpyRug, StepSign, edgeOf } from './traceThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => signsWindows(props as unknown as TraceSignsProps);

export const TraceSigns: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as TraceSignsProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len), sm = (at: number, len = 26) => ramp(f, at, len, EASE.smooth);
  const S = SIGNS, cream = creamOf(c), dark = c.bg[2], away = sm(p.homeAt - 8, 26), home = on(p.homeAt + 4, 20), R = p.repairs, a = on(R.prompt.at), land = sm(R.prompt.at + 8, 22), b = on(R.tool.at), ok = on(p.okAt), pw = interWidth(R.prompt.text, 56, 700) + 70, tw = Math.max(...R.tool.lines.map((l) => interWidth(l, 72, 700))) + 72, tn = monoWidth(R.tool.name, 46);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {away < 0.99 && <g opacity={1 - away} transform={`translate(0 ${(-50 * away).toFixed(1)})`}>{p.signs.map((s, i) => { const x = S.x + i * (S.w + S.gap), cx = x + S.w / 2, k = on(s.at), n = timesAt(s.at, p.times, f), turn = Math.min(p.times, Math.max(0, (f - s.at - 6) / 13)); return <g key={s.kind}><rect x={x} y={S.y} width={S.w} height={S.h} rx={34} fill={mixHex(c.bg[2], c.structure, 0.1 + 0.08 * k)} stroke={mixHex(c.structure, c.activeHi, hot(s.at, 70))} strokeWidth={7} opacity={on(p.at + 5 * i) * (0.35 + 0.65 * k)} /><path d={`M ${x + 50} ${S.y + 500} h ${S.w - 100}`} stroke={mixHex(c.structure, dark, 0.3)} strokeWidth={7} opacity={on(p.at + 5 * i)} {...ROUND} />
          {k > 0.01 && <g opacity={k}>{s.kind === 'empty' && <><EmptyCrate x={cx} y={S.y + 322} s={1.06} open={sm(s.at + 4, 26)} /><SvgText x={cx} y={S.y + 150 - 14 * Math.sin(f / 16)} size={96} weight={800} mono fill={c.ink2} opacity={on(s.at + 24)} halo={false}>[ ]</SvgText></>}
            {s.kind === 'again' && <g><g transform={`translate(${cx} ${S.y + 262}) rotate(${(360 * turn).toFixed(1)})`} fill="none" stroke={c.activeHi} strokeWidth={20} {...ROUND}><path d="M 158 0 A 158 158 0 1 1 90 -130" /><path d="M 90 -130 l -52 -12 M 90 -130 l -16 50" /></g><StepSign x={cx} y={S.y + 214} s={1.15} kind="call" /><SvgText x={cx} y={S.y + 314} size={92} weight={800} halo={false}>{`×${Math.max(1, n)}`}</SvgText></g>}
            {s.kind === 'rug' && <><LumpyRug x={cx} y={S.y + 440} s={1.06} k={sm(s.at + 2, 24)} peek={sm(s.at + 14, 18)} /><Broom x={cx + lerp(-10, -190, sm(s.at + 8, 26))} y={S.y + 408} s={0.98} turn={lerp(-22, 10, sm(s.at + 8, 26))} /></>}
            <SvgText x={cx} y={S.y + 582} size={S.size} weight={750} halo={false}>{s.text}</SvgText></g>}</g>; })}</g>}
        {/* the two repairs */}
        {home > 0.01 && <g opacity={home} {...ROUND}><path d="M 0 868 H 1920" stroke={mixHex(c.structure, dark, 0.2)} strokeWidth={6} /><rect x={0} y={868} width={1920} height={212} fill={mixHex(dark, c.structure, 0.12)} />
          <rect x={96} y={170} width={590} height={620} rx={26} fill={cream} stroke={mixHex(c.structure, c.activeHi, Math.max(land, 0))} strokeWidth={9} /><SvgText x={136} y={236} size={46} weight={750} anchor="start" fill={dark} halo={false}>{R.prompt.name}</SvgText><path d="M 136 310 h 470 M 136 362 h 390 M 136 414 h 440 M 136 466 h 300" stroke={mixHex(cream, c.structure, 0.55)} strokeWidth={18} /><rect x={126} y={540} width={530} height={150} rx={18} fill={mixHex(cream, c.structure, 0.18)} stroke={c.structure} strokeWidth={6} strokeDasharray="20 14" />
          <Clerk x={904} y={506} s={1.12} m={1} look={b > 0.5 ? 0.9 : -0.9 * a} />
          {/* the tool: a machine with a slot */}
          <rect x={1130} y={170} width={694} height={250} rx={34} fill={mixHex(c.structure, dark, 0.5)} stroke={mixHex(edgeOf(c), c.activeHi, hot(R.tool.at, 70))} strokeWidth={9} /><StepSign x={1477 - tn / 2 - 40} y={262} kind="call" s={1.1} /><SvgText x={1477 + 24} y={264} size={46} weight={750} mono halo={false}>{R.tool.name}</SvgText><path d="M 1220 372 h 514" stroke={dark} strokeWidth={26} />
          {b > 0.01 && <g transform={`translate(1477 ${lerp(400, 588, sm(R.tool.at, 26)).toFixed(1)})`} opacity={b}><rect x={-tw / 2} y={-52 * R.tool.lines.length - 40} width={tw} height={104 * R.tool.lines.length + 80} rx={20} fill={mixHex(cream, c.active, 0.3)} stroke={c.activeHi} strokeWidth={8} />{R.tool.lines.map((l, i) => <SvgText key={l} x={0} y={(i - (R.tool.lines.length - 1) / 2) * 104 + 4} size={72} weight={800} fill={dark} halo={false}>{l}</SvgText>)}</g>}
          <path d="M 1190 420 V 868 M 1764 420 V 868" stroke={edgeOf(c)} strokeWidth={20} />
          {a > 0.01 && <g opacity={a} transform={`translate(391 ${lerp(470, 615, land).toFixed(1)}) rotate(${(-6 * (1 - land)).toFixed(1)})`}><rect x={-pw / 2} y={-54} width={pw} height={108} rx={16} fill={mixHex(cream, c.active, 0.32)} stroke={c.activeHi} strokeWidth={8} /><SvgText x={0} y={3} size={56} weight={800} fill={dark} halo={false}>{R.prompt.text}</SvgText></g>}
          <Badge x={680} y={180} is="ok" k={ok} r={54} /><Badge x={1814} y={180} is="ok" k={on(p.okAt + 8)} r={54} /></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
