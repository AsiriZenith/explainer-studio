// CakeParty: a new note with the whole story, the same baker, the same party as in CakeOrder. Every child gets one slice, and the plate is empty.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { CHILDREN, FEST, PARTY, partyWindows, slicesLeft, type CakePartyProps } from './cakeModel';
import { Baker, Children, FlySlice, OrderNote, PartyTable, RoundCake, sliceSlot } from './cakeThings';
import { bump, lerp } from './flowShared';
import { Band } from './whiteShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => partyWindows(props as unknown as CakePartyProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const CakeParty: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as CakePartyProps, f = useCurrentFrame(), B = FEST.big, N = PARTY.note, D = FEST.plate, S = p.slices;
  const nk = ramp(f, p.note.at, 20, EASE.out), mv = soft(f, p.note.moveAt, 30), bk = ramp(f, p.baker.at, 20, EASE.out) * (1 - soft(f, p.baker.until - 8, 18)), pk = ramp(f, p.party.at, 20, EASE.out), left = slicesLeft(p, f), done = ramp(f, p.emptyAt, 16, EASE.out), h = lerp(B.h, N.h, mv), w = lerp(B.w, N.w, mv);
  const landed = (i: number) => ramp(f, S.at + i * S.every + FEST.fly - 4, 14, EASE.out);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <Baker x={FEST.baker.x} y={FEST.baker.y} s={FEST.baker.s} opacity={bk} happy={1} />
        <OrderNote x={lerp(lerp((1920 - B.w) / 2, B.x, soft(f, p.baker.at - 12, 26)), N.x, mv)} y={B.y} w={w} h={h} size={lerp(B.size, N.size, mv)} line={lerp(B.line, N.line, mv)} opacity={nk} hot={bump(f, p.baker.at, 60)} lines={p.note.lines.map((t, i) => ({ text: t, typed: ramp(f, p.note.writeAt[i], Math.max(14, t.length), EASE.linear) }))} />
        {pk > 0.01 && <g><Children f={f} k={(i) => ramp(f, p.party.at + 2 * i, 18, EASE.overshoot)} happy={(i) => 0.4 + 0.6 * landed(i)} age={{ text: p.party.age, k: ramp(f, p.party.at + 10, 20, EASE.out) }} /><PartyTable k={pk} />
          <RoundCake x={D.x} y={D.y} rx={D.rx} ry={D.ry} n={S.count} left={left} k={ramp(f, p.cake.at, 18, EASE.overshoot)} shine={done > 0 ? Math.min(1, (f - p.emptyAt) / 60) : 0} />
          {CHILDREN.map((q, i) => { const a = S.at + i * S.every, t = (f - a) / FEST.fly; if (t <= 0) return null; const e = EASE.smooth(Math.min(1, t)), from = sliceSlot(i, S.count, D.rx, D.ry), eat = ramp(f, p.emptyAt - 6 + 2 * i, 18, EASE.smooth), hx = q.x + 74 * q.s, hy = q.y + 128 * q.s; return <FlySlice key={i} x={lerp(D.x + from.x, hx, e)} y={lerp(D.y + from.y, hy, e) - 130 * Math.sin(Math.PI * e)} s={lerp(1, 0.72, e) * (1 - 0.5 * eat)} opacity={1 - eat} />; })}</g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
