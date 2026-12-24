// DoorCrowd: everybody stands at one door and knocks again and again. No bread is baked any more, and every knock takes the last water from the bucket. Bakery and crowd get their real names.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { CROWD, chance, comma, crowdLevel, crowdWindows, doorX, knocksAt, type DoorCrowdProps } from './doorModel';
import { Bakery, Bucket, Cup, Knock, SignText, Walker } from './doorThings';
import { bump, lerp } from './flowShared';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => crowdWindows(props as unknown as DoorCrowdProps);
const HAIRS = ['long', 'short', 'dev'] as const, TONES = ['a', 'n', 'b', 'n'] as const;

export const DoorCrowd: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as DoorCrowdProps, f = useCurrentFrame(), c = usePalette(), H = CROWD.house, B = CROWD.bucket, on = ramp(f, 0, 20, EASE.out), bk = ramp(f, p.bucket.at, 30, EASE.smooth), stop = ramp(f, p.stopAt, 40, EASE.linear), sk = p.sign.then ? ramp(f, p.sign.then.at, 18, EASE.out) : 0, lk = p.label.then ? ramp(f, p.label.then.at, 18, EASE.out) : 0, dx = H.x + doorX(false), hit = Math.max(0, ...p.rounds.map((a) => bump(f, a - 5, 22)));
  const gap = lerp(CROWD.wide, CROWD.tight, bk), mid = CROWD.x + (gap * (CROWD.cols - 1)) / 2, dry = ramp(f, p.bucket.dryAt, 14, EASE.out), known = knocksAt(p, f), nk = p.count ? ramp(f, p.count.at, 16, EASE.out) : 0;
  const crowd = Array.from({ length: CROWD.rows * CROWD.cols }, (_, i) => { const row = CROWD.rows - 1 - Math.floor(i / CROWD.cols), col = i % CROWD.cols; return { i, row, col, x: CROWD.x + col * gap + (row % 2) * gap * 0.5 + 10 * (chance(i, 1) - 0.5), y: CROWD.ground - row * 74, at: p.at + 2 * col + 5 * (CROWD.rows - 1 - row) }; });
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M 96 ${CROWD.ground} H 1824`} stroke={c.ink2} strokeWidth={6} strokeLinecap="round" opacity={on} />
        <Bakery x={H.x} y={H.y} opacity={on} sign={<SignText name={p.sign.name} then={p.sign.then?.text} k={sk} />} open={1} happy={lerp(0.75, 0, Math.min(1, known / p.people / 3))} loaves={6 * (1 - stop)} hot={hit} full={p.full ? { text: p.full.text, k: ramp(f, p.full.at, 16, EASE.overshoot) } : undefined} />
        {crowd.map((q) => { const k = ramp(f, q.at, 26, EASE.smooth), r = p.rounds.map((a) => a + 5 * chance(q.i, 2)), arm = Math.max(0, ...r.map((a) => bump(f, a - 6, 20))); return <Walker key={q.i} x={lerp(q.x + 160, q.x, k)} y={q.y} s={CROWD.s * (1 - 0.05 * q.row)} hair={HAIRS[Math.floor(chance(q.i, 3) * 3)]} tone={TONES[Math.floor(chance(q.i, 4) * 4)]} arm={arm} happy={lerp(0.6, 0, Math.min(1, known / p.people / 2))} step={k > 0 && k < 1 ? f / 3 + q.i : 0} opacity={Math.min(1, 3 * k)} />; })}
        {p.rounds.flatMap((a, j) => [0, 1, 2].map((v) => <Knock key={`${j}-${v}`} x={dx + 104} y={H.y + 380 + 100 * v} t={(f - a - 3 * v) / 26} s={1.25} color={j > 0 ? c.fail : undefined} />))}
        {([[p.label.name, 1 - lk, c.ink], [p.label.then?.text ?? '', lk, c.activeHi]] as const).map(([t, o, fill], i) => (t && o > 0.01 ? <SvgText key={i} x={mid} y={p.count ? 330 : 420} size={CROWD.label} weight={700} fill={fill} opacity={o * ramp(f, p.at + 10, 16, EASE.out)} halo={false}>{t}</SvgText> : null))}
        {p.count && nk > 0.01 && <SvgText x={mid} y={412} size={64} weight={700} fill={known > p.people ? mixHex(c.fail, c.ink, 0.25) : c.ink} opacity={nk} halo={false}>{`${comma(known)} ${p.count.text}`}</SvgText>}
        {bk > 0.01 && <><Bucket id="crowdBucket" x={B.x + 60 * (1 - bk)} y={B.y} s={B.s} level={crowdLevel(p, f)} f={f} dry={dry} opacity={bk} /><SvgText x={B.x - 6} y={B.y + 330 * B.s + 44} size={40} weight={700} fill={c.ink} opacity={bk} halo={false}>{p.bucket.name}</SvgText>
          {p.bucket.takes.map((a, i) => { const t = f - a; if (t < 0 || t > 40) return null; const u = t < 12 ? EASE.smooth(t / 12) : 1 - EASE.smooth(Math.min(1, (t - 12) / 24)); return <Cup key={i} x={lerp(B.x - 230, B.x - 40, u)} y={lerp(B.y - 60, B.y + 210, u)} s={0.8} fill={t > 12 ? 0.7 : 0} opacity={Math.min(1, t / 4, (40 - t) / 6)} />; })}</>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
