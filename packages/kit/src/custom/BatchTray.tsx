// BatchTray: work that can wait. An empty chair, a window from dark to morning, a pile of reviews that goes into one tray, half the price, and the hours it may take.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { TRAY, hoursX, num, trayWindows, type TrayProps } from './cachingModel';
import { mixHex } from './color';
import { Sheet } from './deskThings';
import { ROUND, bump, lerp } from './flowShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => trayWindows(props as unknown as TrayProps);

export const BatchTray: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as TrayProps, f = useCurrentFrame(), c = usePalette(), T = TRAY, g = T.floor, W = T.window, nk = ramp(f, p.sky.at, 24, EASE.out), day = ramp(f, p.later.at, 70, EASE.smooth), out = 1 - ramp(f, p.pile.at - 14, 14, EASE.swift), ch = ramp(f, p.chair.at, 18, EASE.out), hu = ramp(f, p.hurry.at, 18, EASE.out);
  const pk = ramp(f, p.pile.at, 50, EASE.out), tr = ramp(f, p.tray.at, 22, EASE.out), half = ramp(f, p.half.at, 26, EASE.smooth), hk = ramp(f, p.hours.at, 18, EASE.out), P = T.price, B = T.bar, box = T.box, most = ramp(f, p.hours.most.at, 24, EASE.out), max = ramp(f, p.hours.max.at, 30, EASE.out), cy = g - box.h;
  const px = lerp(T.middle, T.pile.x, ramp(f, p.tray.at - 16, 26, EASE.smooth)), wood = mixHex(c.structure, c.surface, 0.45);
  const chair = <g stroke={c.ink} strokeWidth={12} fill="none" {...ROUND}><path d="M -110 0 V -400 M -110 -178 H 110 V 0" /><rect x={-122} y={-424} width={24} height={170} rx={12} fill={c.soft} /><rect x={-122} y={-206} width={244} height={36} rx={14} fill={c.soft} /></g>;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
      <defs><clipPath id="tray-window"><rect x={W.x} y={W.y} width={W.w} height={W.h} rx={18} /></clipPath></defs>
      <path d={`M ${960 - 864 * nk} ${g} H ${960 + 864 * nk}`} stroke={c.structure} strokeWidth={6} {...ROUND} />
      <g opacity={nk}>
        <rect x={W.x} y={W.y} width={W.w} height={W.h} rx={18} fill={mixHex(c.bg[2], c.structure, 0.45 * day)} />
        <g clipPath="url(#tray-window)">
          {[[60, 60], [150, 130], [380, 70], [300, 210], [90, 230], [410, 180], [220, 50]].map(([x, y], i) => <circle key={i} cx={W.x + x} cy={W.y + y} r={4 + (i % 3)} fill={c.ink} opacity={0.75 * (1 - day)} />)}
          <g transform={`translate(${W.x + lerp(120, 400, Math.min(1, (f / p.later.at) * 0.6 + day * 0.7))} ${W.y + 120 + 210 * day})`}><path d="M 14 -62 A 62 62 0 1 0 62 14 A 50 50 0 0 1 14 -62 Z" fill={c.ink} opacity={1 - day} /></g>
          <circle cx={W.x + W.w / 2} cy={W.y + W.h + 80 - 130 * day} r={78} fill={mixHex(c.structure, c.ink, 0.7)} opacity={day} />
        </g>
        <path d={`M ${W.x + W.w / 2} ${W.y} V ${W.y + W.h} M ${W.x} ${W.y + W.h / 2} H ${W.x + W.w}`} stroke={wood} strokeWidth={10} /><rect x={W.x} y={W.y} width={W.w} height={W.h} rx={18} fill="none" stroke={wood} strokeWidth={14} />
      </g>
      {out > 0.01 && <g opacity={out}>
        {hu > 0.01 && <g opacity={hu} transform={`translate(330 ${g})`}><g transform={`translate(0 ${(1 - hu) * -50})`}><Sheet x={0} y={-150} w={190} h={250} seed={1} /></g><SvgText x={0} y={-330} size={48} weight={700} fill={c.ink} halo={false}>{p.hurry.text}</SvgText></g>}
        {<g opacity={nk} transform={`translate(${960 + (1 - nk) * 60} ${g - 6})`}>{chair}<SvgText x={0} y={-494} size={48} weight={700} fill={c.ink} opacity={ch} halo={false}>{p.chair.text}</SvgText></g>}
      </g>}
      {f >= p.pile.at && Array.from({ length: T.pile.sheets }, (_, i) => {
        const a = ramp(f, p.pile.at + i * 1.6, 14, EASE.out), d = ramp(f, p.dropAt + (T.pile.sheets - i) * 0.5, T.drop - 12, EASE.smooth), x = lerp(px, box.x, Math.min(1, d * 1.25)), y = lerp(g - 14 - i * T.pile.pitch, cy + 60, d) - (1 - a) * 80 - Math.sin(Math.PI * d) * 260;
        return a <= 0.01 || d > 0.985 ? null : <g key={i} opacity={a}><rect x={x - T.pile.w / 2 + ((i * 37) % 11) - 5} y={y - 10} width={T.pile.w * (1 - 0.1 * d)} height={12} rx={4} fill={mixHex(c.ink, c.structure, 0.1 + (i % 3) * 0.1)} stroke={c.bg[1]} strokeWidth={2} /></g>;
      })}
      {f >= p.pile.at && <g opacity={ramp(f, p.pile.at, 14, EASE.out)}><g opacity={1 - ramp(f, p.dropAt, 14, EASE.swift)}><SvgText x={px - T.pile.w / 2} y={g - 380} size={64} weight={700} anchor="start" fill={c.ink} halo={false}>{num(Math.round((p.pile.count * pk) / 100) * 100)}</SvgText><SvgText x={px - T.pile.w / 2} y={g - 318} size={50} weight={700} anchor="start" fill={c.ink2} halo={false}>{p.pile.text}</SvgText></g></g>}
      {f >= p.due.at && <g opacity={ramp(f, p.due.at, 16, EASE.out)} transform={`translate(${W.x + W.w / 2} ${W.y + W.h + 56})`}><SvgText x={0} y={0} size={46} weight={700} fill={c.ink} opacity={1 - ramp(f, p.later.at, 14, EASE.swift)} halo={false}>{p.due.text}</SvgText><SvgText x={0} y={0} size={46} weight={700} fill={c.activeHi} opacity={ramp(f, p.later.at + 10, 16, EASE.out)} halo={false}>{p.later.text}</SvgText></g>}
      {tr > 0.01 && <g opacity={tr} transform={`translate(${box.x} ${g - (1 - tr) * 50})`}>
        <path d={`M ${-box.w / 2 + 30} ${-box.h} H ${box.w / 2 - 30} L ${box.w / 2} -4 H ${-box.w / 2} Z`} fill={mixHex(c.surface, c.activeSoft, 0.8)} stroke={c.active} strokeWidth={8} strokeLinejoin="round" /><rect x={-box.w / 2 + 70} y={-box.h - 8} width={box.w - 140} height={16} rx={8} fill={c.bg[2]} stroke={c.active} strokeWidth={5} />
        <SvgText x={0} y={-box.h / 2 + 6} size={50} weight={700} fill={c.ink} halo={false}>{p.tray.text}</SvgText>
        <g opacity={bump(f, p.dropAt + T.drop - 4, 50)}><rect x={-box.w / 2 + 8} y={-box.h + 4} width={box.w - 16} height={box.h - 14} rx={18} fill="none" stroke={c.activeHi} strokeWidth={8} /></g>
      </g>}
      {f >= p.half.at - 14 && <g opacity={ramp(f, p.half.at - 14, 14, EASE.out)} transform={`translate(${P.x} ${P.y})`}>
        <rect width={P.w} height={72} rx={16} fill={mixHex(c.structure, c.surface, 0.45)} /><SvgText x={24} y={37} size={42} weight={700} anchor="start" fill={c.ink} halo={false}>{p.half.normal}</SvgText>
        <rect y={88} width={P.w} height={72} rx={16} fill={c.soft} /><rect y={88} width={lerp(P.w, P.w / 2, half)} height={72} rx={16} fill={c.active} /><SvgText x={24} y={125} size={42} weight={700} anchor="start" fill={c.bg[2]} halo={false}>{p.half.batch}</SvgText>
        <SvgText x={0} y={212} size={66} weight={700} anchor="start" fill={c.activeHi} opacity={half} halo={false}>{p.half.label}</SvgText>
      </g>}
      {hk > 0.01 && <g opacity={hk}>
        <rect x={B.x} y={B.y} width={B.w} height={B.h} rx={16} fill={c.surface} stroke={c.structure} strokeWidth={5} /><rect x={B.x} y={B.y} width={(hoursX(p, p.hours.max.hours) - B.x) * max} height={B.h} rx={16} fill={mixHex(c.structure, c.surface, 0.45)} /><rect x={B.x} y={B.y} width={Math.max(4, (hoursX(p, p.hours.most.hours) - B.x) * most)} height={B.h} rx={14} fill={c.active} />
        <g opacity={most}><SvgText x={B.x} y={B.y + 92} size={44} weight={700} anchor="start" fill={c.activeHi} halo={false}>{p.hours.most.text}</SvgText></g><g opacity={max}><SvgText x={B.x + B.w} y={B.y + 92} size={44} weight={700} anchor="end" fill={c.ink} halo={false}>{p.hours.max.text}</SvgText></g>
      </g>}
    </svg>
  );
};
