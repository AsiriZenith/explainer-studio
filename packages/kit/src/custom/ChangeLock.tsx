// ChangeLock: cleaning up does not bring the copies back. Change the lock: disable the key, and every copy turns grey. Then a new key goes to the right place, with an end date.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { Key, Safe } from './bankThings';
import { mixHex } from './color';
import { Calendar } from './doorThings';
import { ROUND, bump, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { LOCK, MASKED, copyAt, daysLeft, frameWindows, liveCopies, type ChangeLockProps } from './keyModel';
import { LockCore, Toggle, VersionPhoto } from './keyThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props as unknown as ChangeLockProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const ChangeLock: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ChangeLockProps, f = useCurrentFrame(), c = usePalette();
  const R = LOCK.right, D = LOCK.door, W = LOCK.row, C = p.console, S = LOCK.safe, Y = LOCK.date, O = LOCK.order, ck = ramp(f, C.at, 22, EASE.out), slide = 352 * (1 - soft(f, p.copies.at - 22, 24)), dk = ramp(f, p.door.at, 22, EASE.out) * (1 - soft(f, C.at - 16, 16)), clear = soft(f, C.safe.at - 14, 20), sk = ramp(f, C.safe.at, 20, EASE.out), nk = ramp(f, C.fresh.at, 18, EASE.out), go = soft(f, C.fresh.goAt, LOCK.fly), dt = ramp(f, p.date.at, 18, EASE.out), days = daysLeft(p.date, f), over = f >= p.date.endAt ? ramp(f, p.date.endAt, 14, EASE.out) : 0, fk = ramp(f, p.date.forgottenAt, 18, EASE.out);
  const rowY = (i: number) => W.y + i * (W.h + W.gap), out = soft(f, p.door.outAt, 20), fresh = soft(f, p.door.inAt, 20), turn = 360 * soft(f, p.door.inAt + 12, 30), live = liveCopies(p, f);
  const row = (i: number, name: string, k: number, on: number, hot: number) => k <= 0.01 ? null : <g opacity={k} transform={`translate(${((1 - k) * 50).toFixed(2)} 0)`}><rect x={R.x + 36} y={rowY(i)} width={R.w - 72} height={W.h} rx={22} fill={mixHex(c.bg[2], c.activeSoft, 0.35 * on + 0.65 * hot)} stroke={mixHex(c.structure, c.activeHi, hot)} strokeWidth={5 + 3 * hot} strokeDasharray={on < 0.5 ? '16 13' : undefined} /><Key x={R.x + 116} y={rowY(i) + W.h / 2} s={0.68} turn={-14} color={on < 0.5 ? c.ink3 : undefined} hot={hot} /><SvgText x={R.x + 194} y={rowY(i) + W.h / 2 + 2} size={W.name} weight={700} anchor="start" fill={on < 0.5 ? c.ink2 : c.ink} halo={false}>{name}</SvgText><SvgText x={R.x + 640} y={rowY(i) + W.h / 2 + 2} size={W.key} weight={600} mono fill={c.ink2} halo={false}>{MASKED}</SvgText><Toggle x={R.x + R.w - 130} y={rowY(i) + W.h / 2} on={on} /></g>;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {Array.from({ length: p.copies.count }, (_, i) => { const q = copyAt(i), k = ramp(f, p.copies.at + 5 * i, 18, EASE.overshoot), gone = ramp(f, p.copies.deadAt + 7 * i, 14, EASE.out); return k <= 0.01 ? null : <g key={i} opacity={Math.min(1, k) * (1 - clear)}><g transform={`translate(0 ${(26 * gone).toFixed(2)})`}><Key x={q.x} y={q.y + 4 * Math.sin(f / 15 + i) * (1 - gone)} s={0.98 * k} turn={q.turn} color={gone > 0.5 ? c.ink3 : undefined} hot={bump(f, p.copies.at + 5 * i, 40)} /></g><Badge x={q.x + 62} y={q.y + 60} is="fail" k={live ? 0 : gone} r={24} /></g>; })}
        {p.tries.map((t, i) => { const k = ramp(f, t.at, 20, EASE.out) * (1 - soft(f, p.door.at - 16, 16)), y = R.y + i * (LOCK.tries.h + LOCK.tries.gap), no = ramp(f, t.noAt, 14, EASE.out); return k <= 0.01 ? null : <g key={i} opacity={k} transform={`translate(${((1 - k) * 60 - slide).toFixed(2)} 0)`}><rect x={R.x} y={y} width={R.w} height={LOCK.tries.h} rx={28} fill={c.surface} stroke={no > 0.4 ? c.fail : c.structure} strokeWidth={6} strokeDasharray={no > 0.4 ? '22 15' : undefined} />
          {t.what === 'file' ? <VersionPhoto x={R.x + 44} y={y + 42} w={330} h={LOCK.tries.h - 84} keyOn={false} empty={0.01} /> : <g><rect x={R.x + 50} y={y + 34} width={320} height={LOCK.tries.h - 68} rx={16} fill={mixHex(c.structure, c.bg[2], 0.42)} stroke={c.ink} strokeWidth={6} />{[0, 1, 2, 3].map((j) => <rect key={j} x={R.x + 86 + (j % 2) * 136} y={y + 58 + Math.floor(j / 2) * 108} width={122} height={92} rx={8} fill={mixHex(c.ink, c.structure, 0.1)} stroke={c.structure} strokeWidth={4} />)}{[0, 1, 2, 3].map((j) => <path key={j} d={`M ${R.x + 104 + (j % 2) * 136} ${y + 88 + Math.floor(j / 2) * 108} h 84 m -84 28 h 58`} stroke={mixHex(c.structure, c.bg[2], 0.2)} strokeWidth={9} strokeLinecap="round" />)}</g>}
          <SvgText x={R.x + 420} y={y + LOCK.tries.h / 2} size={LOCK.tries.size} weight={700} anchor="start" fill={c.ink} halo={false}>{t.text}</SvgText><Badge x={R.x + R.w - 12} y={y + 14} is="fail" k={no} r={46} /></g>; })}
        {dk > 0.01 && <g opacity={dk} {...ROUND}><rect x={D.x - D.w / 2 - 34} y={D.y - 6} width={D.w + 68} height={D.h + 6} rx={14} fill={mixHex(c.structure, c.bg[2], 0.74)} stroke={c.ink} strokeWidth={8} /><rect x={D.x - D.w / 2} y={D.y + 28} width={D.w} height={D.h - 28} rx={8} fill={mixHex(c.structure, c.bg[2], 0.32)} stroke={c.ink} strokeWidth={7} />{[0, 1].map((i) => <rect key={i} x={D.x - 168} y={D.y + 74 + i * 414} width={336} height={i ? 170 : 200} rx={10} fill="none" stroke={mixHex(c.structure, c.ink, 0.3)} strokeWidth={6} />)}<circle cx={D.x} cy={D.y + 384} r={84} fill={c.bg[2]} stroke={c.ink} strokeWidth={7} />
          <LockCore x={lerp(D.x, D.x + 390, out)} y={D.y + 384 + 80 * out * out} fresh={false} turn={360 * out} opacity={1 - 0.4 * out} /><Badge x={D.x + 446} y={D.y + 404} is="fail" k={ramp(f, p.door.outAt + 18, 12, EASE.out)} r={32} /><LockCore x={lerp(D.x - 390, D.x, fresh)} y={D.y + 384} fresh turn={turn} opacity={Math.min(1, 3 * fresh)} /></g>}
        {ck > 0.01 && <g opacity={ck} transform={`translate(0 ${((1 - ck) * 40).toFixed(2)})`}><rect x={R.x} y={R.y} width={R.w} height={R.h} rx={28} fill={c.surface} stroke={c.structure} strokeWidth={6} /><path d={`M ${R.x} ${R.y + 90} h ${R.w}`} stroke={c.structure} strokeWidth={5} /><path d={`M ${R.x + 36} ${R.y + 46} v .1 M ${R.x + 64} ${R.y + 46} v .1 M ${R.x + 92} ${R.y + 46} v .1`} stroke={c.ink2} strokeWidth={14} strokeLinecap="round" /><SvgText x={R.x + R.w / 2} y={R.y + 48} size={50} weight={700} fill={c.ink} halo={false}>{C.name}</SvgText>
          {row(0, C.old.name, 1, 1 - ramp(f, C.old.offAt, 14, EASE.smooth), bump(f, C.old.offAt - 14, 40))}{row(1, C.fresh.name, nk, 1 - over, Math.max(bump(f, C.fresh.at, 50), bump(f, p.date.at, 40)))}
          {dt < 0.99 && [p.order.first, p.order.then].map((t, i) => { const k = ramp(f, t.at, 16, EASE.out) * (1 - dt), y = O.y + i * (O.h + O.gap); return k <= 0.01 ? null : <g key={i} opacity={k}><rect x={R.x + 36} y={y} width={R.w - 72} height={O.h} rx={O.h / 2} fill={i ? c.bg[2] : c.activeSoft} stroke={i ? c.ink2 : c.active} strokeWidth={5} /><circle cx={R.x + 92} cy={y + O.h / 2} r={32} fill={i ? c.ink2 : c.active} /><SvgText x={R.x + 92} y={y + O.h / 2 + 2} size={42} weight={700} fill={c.bg[2]} halo={false}>{i + 1}</SvgText><SvgText x={R.x + 150} y={y + O.h / 2 + 2} size={O.size} weight={700} anchor="start" fill={c.ink} halo={false}>{t.text}</SvgText></g>; })}
          {dt > 0.01 && <g opacity={dt}><Calendar x={R.x + 70} y={Y.y + 6} w={216} h={210} day={days} flip={days > 0 && days < p.date.days ? 0.5 + 0.5 * Math.sin(f) : 0} /><SvgText x={R.x + 340} y={Y.y + 112} size={Y.size} weight={700} anchor="start" fill={over > 0.4 ? c.ink2 : c.ink} halo={false}>{over > 0.4 ? 'expired' : `${p.date.text} ${days} ${days === 1 ? 'day' : 'days'}`}</SvgText></g>}</g>}
        {sk > 0.01 && <g><Safe x={S.x} y={S.y + (1 - sk) * 30} w={S.w} h={S.h} name={C.safe.name} opacity={sk} open={soft(f, C.safe.at + 8, 20) * (1 - soft(f, C.fresh.goAt + LOCK.fly + 8, 20))} inside={go >= 1 ? <Key x={S.x + S.w * 0.6} y={S.y + 270} s={1.2} turn={-12} /> : <></>} hot={bump(f, C.fresh.goAt + LOCK.fly, 50)} /><Badge x={S.x + S.w - 8} y={S.y + 6} is="ok" k={ramp(f, C.fresh.goAt + LOCK.fly + 22, 14, EASE.out)} r={40} /></g>}
        {go > 0.001 && go < 1 && <Key x={lerp(R.x + 116, S.x + S.w * 0.6, go)} y={lerp(rowY(1) + W.h / 2, S.y + 270, go) - 70 * Math.sin(Math.PI * go)} s={lerp(0.68, 1.2, go)} hot={1} turn={-14} />}
        {fk > 0.01 && <g opacity={fk}><Key x={416} y={236} s={1.1} turn={-10} color={over > 0.4 ? c.ink3 : undefined} hot={bump(f, p.date.forgottenAt, 50)} /><Badge x={502} y={270} is="fail" k={over} r={30} /></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
