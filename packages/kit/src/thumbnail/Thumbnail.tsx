// Thumbnail (TASK-015) — a still in the series look: very large short text + one simple diagram, readable at 160 px wide.
// Props-driven: the words come from the episode's thumbnails.json (tools/studio/thumbnails.mjs).
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { FONT } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { NodeIcon } from '../network/icons';
import { COLORS } from '../theme/tokens';

export type ThumbnailProps = {
  /** 1–3 short lines; `accent` = index of the teal line */
  lines: string[];
  accent: number;
  size: number;
  /** fan = one load balancer → three servers · down = same, one server failed · overload = many requests → one failing server */
  diagram: 'fan' | 'down' | 'overload';
  /** TASK-016: small UncodeDev mark top-left (≈100 px on the 1280×720 export). Default on. */
  brand?: boolean;
  /** TASK-025 text-overlay mode: a background picture (made with an AI tool) as an image URL / data URL. When set, the diagram is not drawn; the logo, a left scrim and the text are added here, never by the AI. `tools/studio/thumbnails.mjs` turns a file path in thumbnails.json into a data URL. */
  background?: string;
};

export const THUMBNAIL_DEFAULTS: ThumbnailProps = { lines: ['LOAD', 'BALANCER'], accent: 1, size: 200, diagram: 'fan' };

const Card: React.FC<{ x: number; y: number; w: number; h: number; kind: 'loadBalancer' | 'server'; bad?: boolean }> = ({ x, y, w, h, kind, bad }) => {
  const col = bad ? COLORS.coral : kind === 'loadBalancer' ? COLORS.teal : COLORS.blueSoft;
  return (
    <div style={{
      position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 34, boxSizing: 'border-box', border: `10px solid ${col}`,
      background: bad ? '#3a1712' : '#0e2c34', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 70px ${alpha(col, 0.45)}`,
    }}>
      <NodeIcon kind={kind} color={bad ? COLORS.coral : COLORS.ink} size={Math.round(h * 0.68)} />
    </div>
  );
};

export const Thumbnail: React.FC<Partial<ThumbnailProps>> = (props) => {
  const p = { ...THUMBNAIL_DEFAULTS, ...props };
  const many = p.diagram === 'overload';
  const hub = { x: 1360, y: 540 };
  const servers = [230, 540, 850];
  const wire = (x0: number, y0: number, x1: number, y1: number, col: string, key: React.Key) => (
    <path key={key} d={`M ${x0} ${y0} C ${(x0 + x1) / 2} ${y0}, ${(x0 + x1) / 2} ${y1}, ${x1} ${y1}`} fill="none" stroke={col} strokeWidth={14} strokeLinecap="round" />
  );
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 90% at 75% 45%, #10414a 0%, ${COLORS.bg[0]} 55%, ${COLORS.bg[2]} 100%)` }}>
      {p.background && <>
        <Img src={p.background} style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, objectFit: 'cover' }} />
        <AbsoluteFill style={{ background: `linear-gradient(90deg, ${alpha(COLORS.bg[0], 0.9)} 0%, ${alpha(COLORS.bg[0], 0.72)} 38%, ${alpha(COLORS.bg[0], 0)} 72%)` }} />
      </>}
      {!p.background && <svg width={1920} height={1080} style={{ position: 'absolute' }}>
        {many
          ? [150, 345, 540, 735, 930].map((y, i) => wire(1060, y, 1520, 540, i % 2 ? COLORS.coral : COLORS.teal, i))
          : servers.map((y, i) => wire(hub.x, hub.y, 1720, y, p.diagram === 'down' && i === 1 ? alpha(COLORS.coral, 0.6) : COLORS.teal, i))}
      </svg>}
      {p.background ? null : many
        ? <Card x={1620} y={540} w={400} h={400} kind="server" bad />
        : <>
          <Card x={hub.x} y={hub.y} w={250} h={250} kind="loadBalancer" />
          {servers.map((y, i) => <Card key={y} x={1720} y={y} w={260} h={220} kind="server" bad={p.diagram === 'down' && i === 1} />)}
        </>}
      {p.brand !== false && <Img src={staticFile('brand/mark-noring.png')} style={{ position: 'absolute', left: 64, top: 52, width: 150, height: 150, opacity: 0.9 }} />}
      <div style={{ position: 'absolute', left: 80, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        {p.lines.map((l, i) => (
          <div key={i} style={{
            fontFamily: FONT.sans, fontSize: p.size, fontWeight: 800, lineHeight: 1.04, letterSpacing: '-0.035em', whiteSpace: 'nowrap',
            color: i === p.accent ? COLORS.teal : '#ffffff', textShadow: `0 8px 40px ${COLORS.shadow}`,
          }}>{l}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
