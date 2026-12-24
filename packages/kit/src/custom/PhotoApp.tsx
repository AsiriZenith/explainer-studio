// PhotoApp: somebody takes pictures of papers, an app with Claude reads them, one row for each. Later a closed box stands between the picture and the app: something happened on the way.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Person } from './hotelThings';
import { LETTER, RECEIPT_PAPER, TOTAL } from './pictureArt';
import { PHOTO, photoWindows, type PhotoAppProps, type Picture } from './pictureModel';
import { CoffeeCup, SharpArt } from './pictureThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => photoWindows(props as unknown as PhotoAppProps);
/** how the paper is framed: size of the whole picture, and the point of it that stands in the middle */
const shot = (p: Picture) => (p.art === 'receipt' ? { s: 900, cx: 0.5, cy: 0.42 } : { s: 640, cx: 0.5, cy: 0.5 });

export const PhotoApp: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as PhotoAppProps, f = useCurrentFrame(), c = usePalette(), Q = PHOTO.person, H = PHOTO.photo, B = PHOTO.box, W = PHOTO.panel, R = PHOTO.row, U = PHOTO.cup, on = ramp(f, 0, 18, EASE.out), ak = ramp(f, p.app.at, 20, EASE.out), desk = mixHex(c.structure, c.bg[2], 0.72);
  let happy = p.person.moods[0]?.happy ?? 0.5; for (const m of p.person.moods.slice(1)) happy = lerp(happy, m.happy, ramp(f, m.at, 18, EASE.smooth));
  const b = p.box, bk = b ? ramp(f, b.at, 18, EASE.out) : 0, bh = b ? Math.max(0, ...b.pulses.map((a) => bump(f, a, 40))) : 0, gone = b?.goneAt !== undefined ? ramp(f, b.goneAt, 34, EASE.exit) : 0, live = p.app.live ? ramp(f, p.app.live.at, 14, EASE.out) : 0;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <defs><clipPath id="photoWin"><rect x={H.x} y={H.y} width={H.w} height={H.h} rx={20} /></clipPath></defs>
        <g opacity={on}><Person x={Q.x} y={Q.y} s={Q.s} hair={p.person.hair} tone={p.person.tone} happy={happy} /><SvgText x={Q.x} y={Q.y + 268} size={48} weight={700} fill={c.ink} halo={false}>{p.person.name}</SvgText></g>
        {p.cup && (() => { const k = ramp(f, p.cup.at, 18, EASE.out), t = ramp(f, p.cup.textAt, 14, EASE.out), wd = p.cup.text.length * 28 + 44; return <g opacity={k} transform={`translate(0 ${((1 - k) * 30).toFixed(2)})`}><CoffeeCup x={U.x - 60} y={U.y + 40} s={0.95} t={f / 30} /><g opacity={t} transform={`translate(${U.x + 76} ${U.y + 10}) rotate(${4 * t})`}><path d={`M ${-wd / 2} 0 L ${-wd / 2 + 26} -38 H ${wd / 2} V 38 H ${-wd / 2 + 26} Z`} fill={mixHex(c.ink, c.structure, 0.1)} stroke={c.active} strokeWidth={5} strokeLinejoin="round" /><SvgText x={12} y={2} size={44} weight={700} fill={c.bg[2]} halo={false}>{p.cup.text}</SvgText></g></g>; })()}
        <rect x={H.x} y={H.y} width={H.w} height={H.h} rx={20} fill={desk} opacity={on} />
        <g clipPath="url(#photoWin)">
          {p.jobs.map((j, i) => { const next = p.jobs[i + 1], k = inOut(f, j.at, next ? next.at - 2 : undefined); if (k <= 0.01) return null; const z = shot(j.picture), sh = j.show !== undefined ? ramp(f, j.show, 16, EASE.out) : 0, x = H.x + H.w / 2 - z.cx * z.s, y = H.y + H.h / 2 - z.cy * z.s + (1 - k) * 60, rd = j.read ? ramp(f, j.read.at, j.read.until - j.read.at, EASE.linear) * LETTER.rows : -1; return (
            <g key={i} opacity={k} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}><SharpArt picture={j.picture} s={z.s} id={`photoArt${i}`} noCup />
              {j.read && j.picture.art === 'letter' && Array.from({ length: LETTER.rows }, (_, r) => { const o = Math.min(1, Math.max(0, rd - r)); return o <= 0 ? null : <rect key={r} x={(LETTER.left - 0.025) * z.s} y={(LETTER.top + (r - 0.62) * LETTER.step + 0.008) * z.s} width={0.66 * z.s * o} height={LETTER.step * 0.86 * z.s} rx={8} fill={c.active} opacity={0.34} />; })}
              {sh > 0.01 && <rect x={(RECEIPT_PAPER.x + 0.022) * z.s} y={(TOTAL.y - 0.022) * z.s} width={(RECEIPT_PAPER.w - 0.044) * z.s} height={(TOTAL.h + 0.044) * z.s} rx={12} fill={c.active} fillOpacity={0.2} stroke={c.active} strokeWidth={7} opacity={sh} />}
              {j.flash !== undefined && <rect width={z.s} height={z.s} fill={c.ink} opacity={0.85 * bump(f, j.flash, 14)} />}
            </g>); })}
        </g>
        <rect x={H.x} y={H.y} width={H.w} height={H.h} rx={20} fill="none" stroke={c.ink2} strokeWidth={5} opacity={on} />
        {p.jobs.map((j, i) => { if (j.flash === undefined) return null; const k = inOut(f, j.at, j.flash + 24), g = 34 - 10 * bump(f, j.flash, 14), x0 = H.x + g, x1 = H.x + H.w - g, y0 = H.y + g, y1 = H.y + H.h - g; return <path key={i} d={`M ${x0} ${y0 + 60} V ${y0} H ${x0 + 60} M ${x1 - 60} ${y0} H ${x1} V ${y0 + 60} M ${x1} ${y1 - 60} V ${y1} H ${x1 - 60} M ${x0 + 60} ${y1} H ${x0} V ${y1 - 60}`} fill="none" stroke={c.activeHi} strokeWidth={9} opacity={k} {...ROUND} />; })}
        {ak > 0.01 && <g opacity={ak} transform={`translate(${((1 - ak) * 40).toFixed(2)} 0)`}>
          <rect x={W.x} y={W.y} width={W.w} height={W.h} rx={30} fill={c.surface} stroke={c.structure} strokeWidth={5} /><path d={`M ${W.x} ${W.y + W.bar} h ${W.w}`} stroke={c.structure} strokeWidth={5} /><SvgText x={W.x + 36} y={W.y + W.bar / 2 + 1} size={42} weight={700} anchor="start" fill={c.ink} halo={false}>{p.app.title}</SvgText>
          <SvgText x={W.x + W.w - 36} y={W.y + W.bar / 2 + 1} size={36} weight={700} anchor="end" fill={c.claudeText} opacity={1 - live} halo={false}>{p.app.claude}</SvgText>{p.app.live && live > 0.01 && <g opacity={live}><circle cx={W.x + W.w - 52 - p.app.live.text.length * 20} cy={W.y + W.bar / 2} r={11} fill={c.active} /><SvgText x={W.x + W.w - 36} y={W.y + W.bar / 2 + 1} size={38} weight={700} anchor="end" fill={c.activeHi} halo={false}>{p.app.live.text}</SvgText></g>}
          {p.jobs.map((j, i) => { const k = ramp(f, j.send + 26, 14, EASE.out), t = ramp(f, j.row.at, 14, EASE.out), m = ramp(f, j.row.isAt, 14, EASE.out), bad = j.row.is === 'fail' && m > 0.5, y = R.y + i * R.step, hot = Math.max(0, ...j.pulses.map((a) => bump(f, a, 40))); return k <= 0.01 ? null : (
            <g key={i} opacity={k}><rect x={W.x + 28 - 6 * hot} y={y - 5 * hot} width={W.w - 56 + 12 * hot} height={R.h + 10 * hot} rx={20} fill={mixHex(c.claudeSoft, c.claude, 0.22 * hot)} stroke={bad ? c.fail : c.claude} strokeWidth={5} strokeDasharray={bad ? '18 13' : undefined} fillOpacity={0.35 + 0.65 * t} strokeOpacity={0.4 + 0.6 * t} />
              <g transform={`translate(${W.x + 48} ${y + 18})`}><SharpArt picture={j.picture} s={R.h - 36} id={`photoRow${i}`} /></g>
              <SvgText x={W.x + 206} y={y + 48} size={R.name} weight={600} anchor="start" fill={c.ink2} halo={false}>{j.row.name}</SvgText><SvgText x={W.x + 206} y={y + 108} size={R.text} weight={700} anchor="start" fill={c.ink} opacity={t} halo={false}>{j.row.text}</SvgText><Badge x={W.x + W.w - 84} y={y + R.h / 2} is={j.row.is} k={m} r={38} /></g>); })}
        </g>}
        {p.jobs.map((j, i) => { const u = ramp(f, j.send, 34, EASE.smooth); if (f < j.send || u >= 0.999) return null; const s = lerp(420, R.h - 36, u), x = lerp(H.x + H.w / 2, W.x + 48 + (R.h - 36) / 2, u), y = lerp(H.y + H.h / 2, R.y + i * R.step + R.h / 2, u); return <g key={i} opacity={Math.min(1, 6 * u)} transform={`translate(${(x - s / 2).toFixed(2)} ${(y - s / 2).toFixed(2)}) scale(${(s / 420).toFixed(4)})`}><SharpArt picture={j.picture} s={420} id={`photoFly${i}`} /><rect width={420} height={420} fill="none" stroke={c.active} strokeWidth={10} /></g>; })}
        {b && bk > 0.01 && gone < 0.99 && <g opacity={bk * (1 - gone)} transform={`translate(${B.x + B.w / 2} ${(B.y + B.h / 2 + 420 * gone).toFixed(2)}) rotate(${(26 * gone).toFixed(2)}) scale(${(1 + 0.12 * bh).toFixed(4)})`}>
          <path d={`M ${-B.w / 2 - 30} 0 h 26 M ${B.w / 2 + 4} 0 h 26`} stroke={c.ink2} strokeWidth={8} strokeLinecap="round" /><rect x={-B.w / 2} y={-B.h / 2} width={B.w} height={B.h} rx={22} fill={mixHex(c.bg[2], c.activeSoft, bh)} stroke={mixHex(c.ink2, c.activeHi, Math.max(0.35, bh))} strokeWidth={8} />
          {b.name ? <path d="M -40 -40 L -14 -14 M -14 -36 V -14 H -36 M 40 40 L 14 14 M 14 36 V 14 H 36 M 40 -40 L 14 -14 M 14 -36 V -14 H 36 M -40 40 L -14 14 M -14 36 V 14 H -36" fill="none" stroke={c.activeHi} strokeWidth={9} {...ROUND} /> : <SvgText x={0} y={4} size={110} weight={700} fill={mixHex(c.ink, c.activeHi, bh)} halo={false}>?</SvgText>}
          {b.name && <g opacity={ramp(f, b.name.at, 14, EASE.out)} transform="translate(0 144)"><rect x={-b.name.text.length * 11.6 - 24} y={-36} width={b.name.text.length * 23.2 + 48} height={72} rx={16} fill={c.bg[2]} stroke={c.structure} strokeWidth={5} /><SvgText x={0} y={1} size={38} weight={700} mono fill={c.ink} halo={false}>{b.name.text}</SvgText></g>}
        </g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
