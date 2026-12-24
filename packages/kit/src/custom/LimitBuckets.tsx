// LimitBuckets: three buckets under slow taps = requests, tokens in, tokens out per minute. One comes close: small scoops never empty it, everything at once does. Then a waiting time runs down while the tap fills it, and a cached scoop passes without taking water.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { BUCKET, allTakes, bucketLevel, clamp01, levelAt, noteLines, bucketWindows, type LimitBucketsProps } from './doorModel';
import { Bucket, Cup } from './doorThings';
import { bump, inOut, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => bucketWindows(props as unknown as LimitBucketsProps);

export const LimitBuckets: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as LimitBucketsProps, f = useCurrentFrame(), c = usePalette(), T = BUCKET.three, G = BUCKET.big, C = BUCKET.card, zoom = ramp(f, p.close.at, 38, EASE.smooth), lvl = bucketLevel(p, f), n0 = p.close.bucket - 1, rimY = lerp(T.y, G.y, zoom), away = ramp(f, p.burst.emptyAt - 14, 30, EASE.smooth), gx = lerp(G.x, BUCKET.side, away), bx = lerp(T.x[n0], gx, zoom), bs = lerp(T.s, G.s, zoom);
  const dry = inOut(f, p.burst.emptyAt, p.retry.until), left = p.retry.seconds * (1 - clamp01((f - p.retry.at - 14) / Math.max(1, p.retry.until - p.retry.at - 14))), scoops = allTakes(p), cupS = Math.min(0.72, 2.2 / p.burst.cups), hotTap = p.tap !== undefined ? bump(f, p.tap, 60) : 0;
  /** a cup dives in from the right, fills and leaves to the upper right */
  const path = (t: number, off: number, one: boolean) => { const inX = bx + (one ? 60 * bs : 0) + off * 0.74, topY = rimY - 90, water = rimY + (330 - 14 - 280 * Math.max(0.05, lvl)) * bs - 10; if (t < BUCKET.dip) { const u = EASE.smooth(t / BUCKET.dip); return { x: lerp(bx + 330 + off, inX, u), y: lerp(topY - 40, water, u), fill: 0 }; } const s = clamp01((t - BUCKET.dip) / BUCKET.sip), v = clamp01((t - BUCKET.dip - BUCKET.sip) / 24), e = EASE.smooth(v); return { x: lerp(inX, bx + 420 + off, e), y: lerp(water, topY - 70, e), fill: s }; };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {p.code && (() => { const k = inOut(f, p.code.at, p.close.at), u = p.per ? ramp(f, p.per.at - 14, 26, EASE.smooth) : 1, s = lerp(3.4, 1, u); return k <= 0.01 ? null : <g opacity={k} transform={`translate(${lerp(960, 194, u).toFixed(2)} ${lerp(500, 193, u).toFixed(2)}) scale(${s.toFixed(4)}) translate(-194 -193)`}><rect x={96} y={150} width={196} height={86} rx={20} fill={mixHex(c.surface, c.active, 0.18)} stroke={c.active} strokeWidth={6} /><SvgText x={194} y={195} size={56} weight={700} mono fill={c.ink} halo={false}>{p.code.text}</SvgText></g>; })()}
        {p.per && <SvgText x={960} y={196} size={50} weight={700} fill={c.activeHi} opacity={inOut(f, p.per.at, p.close.at)} halo={false}>{p.per.text}</SvgText>}
        {p.buckets.map((b, i) => { const known = ramp(f, b.at, 24, EASE.out), k = p.per ? ramp(f, p.per.at + 4 * i, 24, EASE.out) : known, me = i === n0, o = k * (0.35 + 0.65 * known) * (me ? 1 : 1 - zoom); return o <= 0.01 ? null : <g key={i} opacity={o} transform={`translate(0 ${((1 - k) * 50).toFixed(2)})`}><Bucket id={`limit${i}`} x={me ? bx : T.x[i]} y={me ? rimY : T.y} s={me ? bs : T.s} f={f + 7 * i} level={known * (me ? lvl : levelAt([0.62, 0, 0.8][i], p.rate * 0.4, [], Math.min(f, p.close.at + 40)))} hot={me ? hotTap : bump(f, b.at, 40)} dry={me ? dry : 0} drip={known} /><SvgText opacity={known} x={me ? bx : T.x[i]} y={lerp(T.y + 330 + 56, G.y + 330 * G.s + 52, me ? zoom : 0)} size={BUCKET.name} weight={700} fill={c.ink} halo={false}>{me && zoom > 0.5 ? p.close.name : b.name}</SvgText></g>; })}
        {scoops.map((s, i) => { const t = f - s.at; if (t < 0 || t > 56) return null; const many = i >= p.takes.length, q = path(t, many ? (i - p.takes.length - (p.burst.cups - 1) / 2) * 205 * cupS : 0, !many); return <Cup key={i} x={q.x} y={q.y} s={many ? cupS : 1.3} fill={q.fill * (many && i === scoops.length - 1 ? 0.3 : 0.85)} opacity={Math.min(1, t / 5, (56 - t) / 8, many ? clamp01((p.burst.emptyAt - f) / 8) : 1)} />; })}
        {p.notes.map((n, i) => { const k = inOut(f, n.at, n.until ?? p.burst.emptyAt - 26), ls = noteLines(n.text), x = n.side === 'left' ? 96 : 1824, N = BUCKET.note; return k <= 0.01 ? null : <g key={i} opacity={k} transform={`translate(${((1 - k) * (n.side === 'left' ? -30 : 30)).toFixed(2)} 0)`}>{ls.map((l, j) => <SvgText key={j} x={x} y={G.y + 200 + (j - (ls.length - 1) / 2) * N.line} size={N.size} weight={700} anchor={n.side === 'left' ? 'start' : 'end'} fill={c.ink} halo={false}>{l}</SvgText>)}</g>; })}
        {f >= p.burst.emptyAt - 10 && f < p.retry.until + 14 && (() => { const t = f - (p.burst.emptyAt - 10), u = EASE.smooth(clamp01(t / 26)), k = 1 - ramp(f, p.retry.at + 6, 12, EASE.swift); return <Cup x={lerp(gx + 330, gx + 30, u)} y={lerp(G.y - 130, G.y + 290, u)} s={1.3} fill={0} bad={ramp(f, p.burst.emptyAt + 14, 12, EASE.out)} opacity={Math.min(1, t / 6) * k} />; })()}
        {(() => { const k = ramp(f, p.burst.emptyAt, 18, EASE.out), gone = ramp(f, p.cached.at - 10, 14, EASE.swift), rk = ramp(f, p.retry.at, 18, EASE.out), ok = ramp(f, p.retry.until, 14, EASE.out), o = k * (1 - gone); return o <= 0.01 ? null : <g opacity={o}>
          <g transform={`translate(${((1 - k) * 50).toFixed(2)} 0)`}><rect x={C.x} y={C.y + 40} width={C.w} height={210} rx={30} fill={mixHex(c.surface, c.fail, 0.18)} stroke={c.fail} strokeWidth={7} strokeDasharray="22 15" /><SvgText x={C.x + C.w / 2 - 50} y={C.y + 148} size={150} weight={700} mono fill={c.ink} halo={false}>{p.burst.code}</SvgText><Badge x={C.x + C.w - 110} y={C.y + 145} is="fail" k={k} r={46} /></g>
          {rk > 0.01 && <g opacity={rk} transform={`translate(0 ${((1 - rk) * 30).toFixed(2)})`}><rect x={C.x} y={C.y + 300} width={C.w} height={140} rx={26} fill={mixHex(c.surface, c.active, 0.18)} stroke={ok > 0.5 ? c.ok : c.active} strokeWidth={6} /><SvgText x={C.x + C.w / 2} y={C.y + 372} size={60} weight={700} mono fill={c.ink} halo={false}>{`${p.retry.text}: ${p.retry.seconds}`}</SvgText>
            <rect x={C.x + 4} y={C.y + 500} width={C.w - 190} height={30} rx={15} fill={c.soft} /><rect x={C.x + 4} y={C.y + 500} width={(C.w - 190) * (1 - left / p.retry.seconds)} height={30} rx={15} fill={c.active} />{ok < 0.5 ? <SvgText x={C.x + C.w} y={C.y + 516} size={64} weight={700} mono anchor="end" fill={c.ink} halo={false}>{`${Math.ceil(left)} s`}</SvgText> : <Badge x={C.x + C.w - 60} y={C.y + 515} is="ok" k={ok} r={42} />}</g>}</g>; })()}
        {(() => { const t = f - p.cached.at; if (t < 0) return null; const k = ramp(f, p.cached.at, 18, EASE.out), u = ramp(f, p.cached.at + 16, 80, EASE.smooth), nk = ramp(f, p.cached.noteAt, 18, EASE.out), x = lerp(gx + 175, gx + 900, u), y = rimY - 92 - 40 * Math.sin(Math.PI * u); return <><Cup x={x} y={y} s={1.7} fill={0.85} own={1} opacity={k} /><SvgText x={x - 4} y={y + 0} size={38} weight={700} fill={c.bg[2]} opacity={k} halo={false}>{p.cached.label}</SvgText>
          {nk > 0.01 && <g opacity={nk} transform={`translate(${((1 - nk) * 40).toFixed(2)} 0)`}><rect x={C.x} y={C.y + 330} width={C.w} height={150} rx={28} fill={mixHex(c.surface, c.ok, 0.14)} stroke={c.ok} strokeWidth={6} /><SvgText x={C.x + C.w / 2 - 36} y={C.y + 407} size={50} weight={700} fill={c.ink} halo={false}>{p.cached.note}</SvgText><Badge x={C.x + C.w - 54} y={C.y + 405} is="ok" k={nk} r={34} /></g>}</>; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
