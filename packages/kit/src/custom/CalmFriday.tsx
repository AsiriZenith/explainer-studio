// CalmFriday: the Friday night of the hook once more: no key in the file, the key in a safe with an end date, and tea.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { Key, Safe } from './bankThings';
import { mixHex } from './color';
import { Calendar, Cup } from './doorThings';
import { bump, lerp } from './flowShared';
import { Badge, Person } from './hotelThings';
import { LEAK, frameWindows, type CalmFridayProps } from './keyModel';
import { CodeFile, LaptopBack, PLAIN_ROWS, SkyWindow, withLine } from './keyThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props as unknown as CalmFridayProps);

export const CalmFriday: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as CalmFridayProps, f = useCurrentFrame(), c = usePalette();
  const W = LEAK.window, B = LEAK.ben, F = LEAK.file, P = LEAK.page, N = LEAK.note, on = ramp(f, p.day.at, 20, EASE.out), fk = ramp(f, p.file.at, 20, EASE.out), ok = ramp(f, p.file.okAt + 10, 14, EASE.out), t = ramp(f, p.safe.keyAt, 36, EASE.smooth), dk = ramp(f, p.date.at, 18, EASE.out), ck = ramp(f, p.cupAt, 24, EASE.out), safe = { x: P.x + 40, y: P.y + 250, w: P.w - 80, h: 450 }, kx = safe.x + safe.w * 0.62, ky = safe.y + 246;
  const shut = ramp(f, p.safe.keyAt + 58, 20, EASE.smooth);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <SkyWindow x={W.x} y={W.y} w={W.w} h={W.h} day={0} id="calmSky" opacity={on} /><SvgText x={N.x + N.w / 2} y={N.y + 48} size={46} weight={700} fill={c.ink} opacity={on} halo={false}>{p.day.name}</SvgText>
        <Person x={B.x} y={B.y} s={B.s} hair="dev" tone="a" happy={0.6 + 0.4 * ck} opacity={on} /><path d={`M 96 ${LEAK.desk} H 566`} stroke={c.ink2} strokeWidth={9} strokeLinecap="round" opacity={on} /><LaptopBack x={B.x} y={LEAK.desk - 4} s={LEAK.laptop} opacity={on} />
        {ck > 0.01 && <g opacity={ck}><Cup x={496} y={lerp(720, 822, ck)} s={0.78} fill={0.8} />{[0, 1, 2].map((i) => <path key={i} d={`M ${478 + i * 17} ${764 - 6 * Math.sin(f / 14 + i)} q 10 -14 0 -28 q -10 -14 0 -28`} fill="none" stroke={c.ink2} strokeWidth={6} strokeLinecap="round" opacity={0.7} />)}</g>}
        <CodeFile x={F.x} y={F.y + (1 - fk) * 30} w={F.w} h={F.h} name={p.file.name} size={F.size} row={F.row} rows={withLine({ text: p.file.line, hot: 0.4 + 0.6 * bump(f, p.file.okAt, 60) })} ok={ok} opacity={fk} /><Badge x={F.x + F.w - 8} y={F.y + 8} is="ok" k={ok} r={42} />
        <Safe x={safe.x} y={safe.y} w={safe.w} h={safe.h} name={p.safe.name} opacity={on} open={1 - shut} inside={t >= 1 ? <Key x={kx} y={ky} s={1.15} turn={-12} hot={0.3} /> : <></>} hot={Math.max(bump(f, p.safe.keyAt + 60, 50), bump(f, p.date.at, 50))} />{t < 1 && <Key x={lerp(safe.x + 80, kx, t)} y={lerp(210, ky, t)} s={lerp(1.5, 1.15, t)} turn={-12} hot={Math.max(1 - t, bump(f, p.date.at, 50))} opacity={ramp(f, p.safe.at, 16, EASE.out)} />}
        {dk > 0.01 && <g opacity={dk} transform={`translate(0 ${((1 - dk) * -24).toFixed(2)})`}><Calendar x={P.x + 44} y={P.y + 26} w={176} h={180} day={30} ok={1} /><SvgText x={P.x + 248} y={P.y + 122} size={42} weight={700} anchor="start" fill={mixHex(c.ink, c.ok, 0.4)} halo={false}>{p.date.text}</SvgText></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
