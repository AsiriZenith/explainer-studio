// DnsPhase — "several active load balancers, users spread across them with DNS" (S12, TASK-015). The nodes are the kit's
// NetworkGraph cards; every motion frame comes from dnsSchedule().
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { COLORS } from '../theme/tokens';
import { DNS_CONNECT_FRAMES, DNS_LOOKUP_FRAMES, dnsSchedule, type DnsPhaseSpec } from './dnsPhase';
import type { GraphEdge, GraphNode } from './graph';
import { NetworkGraph } from './NetworkGraph';

const DNS = { x: 700, y: 255, w: 260, h: 110 };
const CLIENT_Y = [450, 600, 750];
const LB_Y = [400, 590, 780];
const CLIENT_X = 340;
const LB_X = 1360;

export const DnsPhase: React.FC<{ spec: DnsPhaseSpec; settleAt?: number; hue?: string }> = ({ spec, settleAt, hue }) => {
  const f = useCurrentFrame();
  if (f < spec.at) return null;
  const lookups = dnsSchedule(spec);
  const nodes: GraphNode[] = [
    ...CLIENT_Y.map((y, i): GraphNode => ({ id: `c${i + 1}`, kind: 'client', label: 'Client', pos: { x: CLIENT_X, y }, enter: { at: spec.at, style: 'fade' } })),
    ...LB_Y.map((y, i): GraphNode => ({ id: `lb${i + 1}`, kind: 'loadBalancer', label: `LB ${i + 1} · active`, pos: { x: LB_X, y }, enter: { at: spec.lbsAt + i * 6, style: 'materialize' } })),
  ];
  const edges: GraphEdge[] = lookups.map((l) => ({ id: `${l.client}-${l.lb}`, from: l.client, to: l.lb, draw: { at: l.connect, dur: DNS_CONNECT_FRAMES } }));
  const badges = lookups.map((l, i) => ({ id: `dns${i}`, nodeId: l.client, text: `→ LB ${l.lb.slice(2)}`, at: l.answer + DNS_LOOKUP_FRAMES, placement: 'left' as const, tone: 'teal' as const, gap: 12 }));
  const dnsOp = ramp(f, spec.dnsAt, 12, EASE.out);
  return (
    <AbsoluteFill>
      <NetworkGraph nodes={nodes} edges={edges} badges={badges} settleAt={settleAt} hue={hue} show={{ counters: false, orbs: true }} />
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {lookups.map((l, i) => {
          if (f < l.ask) return null;
          const from = { x: CLIENT_X + 110, y: CLIENT_Y[i] - 20 };
          const to = { x: DNS.x - DNS.w / 2 + 30 + i * 50, y: DNS.y + DNS.h / 2 + 6 };
          const asking = f < l.answer;
          const k = ramp(f, asking ? l.ask : l.answer, DNS_LOOKUP_FRAMES, EASE.swift);
          const t = asking ? k : 1 - k;
          const op = 1 - ramp(f, l.connect, 14, EASE.out);
          return (
            <g key={l.client} opacity={op}>
              <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={COLORS.ink3} strokeWidth={3} strokeDasharray="3 10" strokeLinecap="round" />
              {f < l.connect && <circle cx={from.x + (to.x - from.x) * t} cy={from.y + (to.y - from.y) * t} r={9} fill={asking ? COLORS.bg[1] : COLORS.teal} stroke={asking ? COLORS.ink2 : COLORS.teal} strokeWidth={3} />}
            </g>
          );
        })}
      </svg>
      {dnsOp > 0 && (
        <div style={{
          position: 'absolute', left: DNS.x - DNS.w / 2, top: DNS.y - DNS.h / 2, width: DNS.w, height: DNS.h, borderRadius: 20, boxSizing: 'border-box', opacity: dnsOp,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, background: alpha(COLORS.surface, 0.96), border: `3px solid ${alpha(COLORS.blueSoft, 0.78)}`,
          fontFamily: FONT.sans, fontSize: 48, fontWeight: 650, color: COLORS.ink, transform: `scale(${(0.86 + 0.14 * dnsOp).toFixed(4)})`,
        }}>
          <svg width={52} height={52} viewBox="0 0 24 24" fill="none" stroke={COLORS.ink2} strokeWidth={1.7}>
            <circle cx={12} cy={12} r={9} /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
          </svg>
          DNS
        </div>
      )}
    </AbsoluteFill>
  );
};
