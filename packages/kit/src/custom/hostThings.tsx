// Things of HostStory (TASK-038): flat line shapes for the tall picture. A guest and its request, a waiter and its server, the host at a stand and the load balancer,
// an order slip. Every pair stands in the same place; `app` (0 … 1) turns the first into the second.
import React from 'react';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { mixHex } from './color';
import { Cross, ROUND, lerp } from './flowShared';
import { HOST, WAITERS } from './hostModel';
import { SvgText } from './zonesShared';

const TONES = [0, 0.16, 0.32, 0.5, 0.64];
/** a guest, feet at (x, y): a round head and a round body, no face. app = 1: a request (a small app window) */
export const GuestShape: React.FC<{ x: number; y: number; tone: number; app: number; bob?: number; /** a lost or stopped request: grey, coral while the server is overloaded */ lost?: boolean; hot?: number; scale?: number; opacity?: number }> = ({ x, y, tone, app, bob = 0, lost = false, hot = 0, scale = 1, opacity = 1 }) => {
  const c = usePalette();
  if (opacity <= 0.01 || scale <= 0.01) return null;
  const body = lost && hot === 0 && app > 0.5 ? c.ink3 : mixHex(c.ink, c.structure, TONES[tone % TONES.length]), a = 1 - app, edge = lost ? mixHex(c.ink3, c.fail, hot) : c.active;
  return (
    <g opacity={opacity} transform={`translate(${x.toFixed(1)} ${(y - bob).toFixed(1)}) scale(${scale.toFixed(3)})`}>
      {a > 0.02 && <g opacity={Math.min(1, a * 1.6)} transform={`translate(0 ${-34 * app}) scale(${(0.35 + 0.65 * a).toFixed(3)})`} stroke={c.bg[2]} strokeWidth={5}>
        <path d="M -27 0 V -14 C -27 -34 -15 -42 0 -42 C 15 -42 27 -34 27 -14 V 0 Z" fill={body} {...ROUND} /><circle cx={0} cy={-55} r={18} fill={body} />
      </g>}
      {app > 0.02 && <g opacity={Math.min(1, app * 1.6)} transform={`translate(0 -34) scale(${(0.4 + 0.6 * app).toFixed(3)})`}>
        <rect x={-29} y={-23} width={58} height={46} rx={9} fill={mixHex(c.bg[1], edge, 0.42)} stroke={edge} strokeWidth={5} strokeDasharray={lost ? '11 8' : undefined} />
        <path d="M -29 -8 H 29" stroke={edge} strokeWidth={5} /><path d="M -15 9 H 13" stroke={mixHex(edge, c.ink, 0.6)} strokeWidth={6} {...ROUND} />
      </g>}
    </g>
  );
};

/** an order slip that nobody will ever cook; (x, y) = its middle */
export const Slip: React.FC<{ x: number; y: number; rot: number; opacity?: number; scale?: number }> = ({ x, y, rot, opacity = 1, scale = 1 }) => {
  const c = usePalette();
  return opacity <= 0.01 ? null : <g opacity={opacity} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${scale})`}>
    <path d="M -25 -34 H 25 V 30 l -8 7 -8 -7 -9 7 -9 -7 -8 7 -8 -7 Z" fill={c.ink} stroke={c.bg[2]} strokeWidth={4} {...ROUND} /><path d="M -13 -18 H 13 M -13 -3 H 13 M -13 12 H 3" stroke={c.ink3} strokeWidth={5} {...ROUND} />
  </g>;
};

/** waiter → server, in slot i (0 left, 1 middle, 2 right). `hot` = too much work (coral), `ok` = healthy (green), `load` 0 … 4 orders held */
export const WaiterServer: React.FC<{ i: number; k: number; app: number; hot: number; ok: number; load: number; busy: number; f: number; names: [string, string]; dots: number }> = ({ i, k, app, hot, ok, load, busy, f, names, dots }) => {
  const c = usePalette();
  if (k <= 0.01) return null;
  const x = WAITERS.x[i], full = Math.min(1, load / 4), y = WAITERS.feet - (1 - app) * (2.5 + 3 * full) * (1 + Math.sin(f / (full > 0.9 ? 2.6 : 7) + i * 2)), a = 1 - app, edge = mixHex(mixHex(c.structure, c.active, ok), c.fail, hot), shake = hot * 4 * Math.sin(f * 1.9) + (1 - app) * (full > 0.9 ? 4 * Math.sin(f / 2.1) : 0), swap = Math.abs(1 - 2 * app);
  return (
    <g opacity={Math.min(1, k * 1.5)}>
      <ellipse cx={x} cy={WAITERS.feet + 4} rx={118} ry={17} fill={mixHex(c.bg[1], edge, 0.28)} />
      <g transform={`translate(${(x + shake).toFixed(1)} ${y}) scale(${(0.7 + 0.3 * k).toFixed(3)})`}>
        {a > 0.02 && <g opacity={Math.min(1, a * 1.5)} transform={`scale(${(0.8 + 0.2 * a).toFixed(3)} ${(0.6 + 0.4 * a).toFixed(3)})`} stroke={c.bg[2]} strokeWidth={5} {...ROUND}>
          {/* the raised tray on the right hand */}
          <path d="M 40 -74 L 84 -62 L 88 -112" fill="none" stroke={mixHex(c.structure, c.ink, 0.15)} strokeWidth={22} /><path d="M 42 -120 H 134" stroke={c.ink} strokeWidth={11} />
          {Array.from({ length: Math.min(4, load) }, (_, n) => <rect key={n} x={52 + n * 17} y={-161 + (n % 2) * 6} width={26} height={35} rx={4} fill={c.ink} transform={`rotate(${[-6, 4, -3, 7][n]} ${65 + n * 17} -128)`} />)}
          <path d="M -54 0 V -52 C -54 -84 -34 -96 0 -96 C 34 -96 54 -84 54 -52 V 0 Z" fill={mixHex(c.structure, c.ink, 0.08)} />
          <path d="M -30 0 V -40 H 30 V 0 Z" fill={c.ink} /><path d="M -40 -56 L -64 -26" fill="none" stroke={mixHex(c.structure, c.ink, 0.15)} strokeWidth={22} />
          <circle cx={0} cy={-129} r={33} fill={c.ink} /><path d="M 0 -84 l -19 -11 v 22 Z M 0 -84 l 19 -11 v 22 Z" fill={c.bg[2]} stroke="none" />
        </g>}
        {app > 0.02 && <g opacity={Math.min(1, app * 1.5)} transform={`scale(${(0.8 + 0.2 * app).toFixed(3)} ${(0.6 + 0.4 * app).toFixed(3)})`}>
          <rect x={-92} y={-166} width={184} height={164} rx={20} fill={mixHex(c.bg[1], edge, 0.2)} stroke={edge} strokeWidth={6} />
          {[0, 1, 2].map((n) => <g key={n}><rect x={-72} y={-148 + n * 45} width={144} height={35} rx={9} fill={mixHex(c.bg[2], edge, 0.24 + 0.26 * hot)} /><circle cx={-52} cy={-130.5 + n * 45} r={8} fill={mixHex(edge, c.ink, 0.25 * (1 + Math.sin(f / (hot > 0.5 ? 2.2 : 7) + n * 2)))} /><path d={`M -26 ${-130.5 + n * 45} H ${(-26 + 78 * Math.max(0.14, Math.min(1, busy + 0.12 * n))).toFixed(1)}`} stroke={mixHex(edge, c.ink, 0.3)} strokeWidth={8} {...ROUND} /></g>)}
        </g>}
      </g>
      <SvgText x={x} y={WAITERS.name} size={44} weight={700} fill={c.ink} opacity={swap} halo={false}>{app < 0.5 ? names[0] : names[1]}</SvgText>
      {/* one dot for every guest the host has sent here: three equal rows */}
      {Array.from({ length: Math.min(20, dots) }, (_, n) => <circle key={n} cx={x - 108 + (n % 10) * 24} cy={WAITERS.dots + Math.floor(n / 10) * 26} r={9} fill={mixHex(c.active, c.ink, 0.15)} />)}
    </g>
  );
};

/** host at a stand with a lamp → load balancer. `on` = the lamp, `name` = its name comes in */
export const HostBox: React.FC<{ f: number; at: number; app: number; on: number; ok: number; name: number; names: [string, string] }> = ({ f, at, app, on, ok, name, names }) => {
  const c = usePalette(), walk = ramp(f, at, 26, EASE.out), k = Math.min(1, walk * 2);
  if (walk <= 0) return null;
  const a = 1 - app, off = 1 - on, x = lerp(HOST.x + 700, HOST.x, walk), y = HOST.bottom, live = mixHex(mixHex(c.structure, c.active, ok), c.ink, 0.05), edge = mixHex(live, c.fail, off), bob = walk < 1 ? 7 * Math.abs(Math.sin((f - at) / 3)) : 0;
  const w = lerp(176, HOST.bar.w, app), h = lerp(74, HOST.bar.h, app), lamp = { x: lerp(118, -HOST.bar.w / 2 + 74, app), y: lerp(-138, -HOST.bar.h / 2, app) }, glow = mixHex(c.active, c.ink, 0.2);
  const room = HOST.bar.w - 150 - 50, size = Math.floor(Math.min(88, room / interWidth(names[1], 1, 700)));
  return (
    <g opacity={k} transform={`translate(${x.toFixed(1)} ${(y - bob).toFixed(1)})`}>
      {a > 0.02 && <g opacity={Math.min(1, a * 1.6)} transform={`translate(0 ${(50 * app).toFixed(1)})`} stroke={c.bg[2]} strokeWidth={5} {...ROUND}>
        <path d="M -52 -40 V -62 C -52 -94 -34 -104 0 -104 C 34 -104 52 -94 52 -62 V -40 Z" fill={mixHex(c.active, c.ink, 0.25)} /><circle cx={0} cy={-134} r={32} fill={c.ink} />
        <path d="M 0 -92 L -9 -72 L 0 -48 L 9 -72 Z" fill={c.bg[2]} stroke="none" /><path d="M 118 -70 V -126" stroke={c.ink2} strokeWidth={9} />
      </g>}
      <rect x={-w / 2} y={-h} width={w} height={h} rx={lerp(14, 34, app)} fill={mixHex(c.bg[1], edge, 0.24)} stroke={edge} strokeWidth={lerp(6, 8, app)} strokeDasharray={off > 0.5 ? '26 16' : undefined} />
      {a > 0.02 && <path d="M 82 -70 H 134" stroke={edge} strokeWidth={6} {...ROUND} opacity={a} />}
      <g transform={`translate(${lamp.x.toFixed(1)} ${lamp.y.toFixed(1)})`}>
        {on > 0.02 && <><circle r={58 + 3 * Math.sin(f / 8)} fill={glow} opacity={0.16 * on} /><circle r={38} fill={glow} opacity={0.26 * on} /></>}
        <circle r={22} fill={mixHex(c.bg[2], glow, on)} stroke={mixHex(c.fail, c.ink, on)} strokeWidth={5} />{off > 0.5 && <Cross x={0} y={0} s={0.72} w={6} />}
      </g>
      <SvgText x={50} y={-HOST.bar.h / 2 + 2} size={size} weight={800} fill={mixHex(c.ink, c.ink2, off)} opacity={name * app} halo={false}>{names[1]}</SvgText>
      {/* the old name stays in the box until the new one comes */}
      <SvgText x={50} y={-HOST.bar.h / 2 + 2 - 20 * name} size={size} weight={800} fill={c.ink2} opacity={(1 - name) * Math.max(0, app * 2 - 1)} halo={false}>{names[0]}</SvgText>
      <SvgText x={-118} y={-38} size={52} weight={700} anchor="end" fill={c.ink} opacity={Math.max(0, a * 2 - 1) * ramp(f, at + 14, 14, EASE.out)}>{names[0]}</SvgText>
    </g>
  );
};
