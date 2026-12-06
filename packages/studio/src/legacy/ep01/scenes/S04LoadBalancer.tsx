// S04 — The fix: load balancer, scale out (storyboard S04-load-balancer.md).
// CHAP + ARCH + CALLOUT + TRANS: title-demote-to-label · NetworkGraph (diagram-cascade / canvas-materialize inside) ·
// marker-underline-title · draw-svg-trace (TraceCallout) · shot-transitions mask-wipe → the next scene's first frame.
// Beat frames come from scenarios.json (scratch-VO timing); nothing below is a literal episode frame.
import React from 'react';
import { Freeze, useCurrentFrame } from 'remotion';
import {
  CHAPTER_CONTENT_DELAY, ChapterTitle, EASE, GraphCamera, MarkerKeyText, MaskWipe, NetworkGraph, SeriesStage, SfxLayer, TraceCallout,
  beatsOf, chapterDemoteAt, chapterHue, nodeMap, nodeRectAt, ramp, resolveSfx, simInputOf, simulate, type GraphEdge, type GraphNode,
} from '../../../kit';
import { EP01, scene } from '../data';
import { SceneCaptions, SceneVo } from './common';
import { S08LeastConnections } from './S08LeastConnections';

const SC = scene('S04');
const B = beatsOf(SC);
const L = EP01.layout;
const schedule = simulate(simInputOf(SC));

export type S04Props = {
  chapterNo: string;
  chapter: string;
  keyText: string;
  /** word of keyText that gets the marker stroke */
  keyWord: number;
  addressChip: string;
  karaoke: string[];
  /** the world the LB card opens into (mask-wipe); rendered frozen at its first frame */
  next: React.ReactNode;
  /** false: picture only (no SFX) */
  withSound: boolean;
};

export const S04_DEFAULTS: S04Props = {
  chapterNo: '02',
  chapter: 'The fix',
  keyText: 'Scale out, not up',
  keyWord: 1,
  addressChip: 'one address',
  karaoke: ["That's horizontal scaling: scale out, not up."],
  next: <S08LeastConnections withSound={false} withCaptions={false} />,
  withSound: true,
};

export const s04Duration = () => SC.frames;

// ── topology over time (storyboard "NetworkGraph schedule"), keyed to beats ──────────────────────
const nodes: GraphNode[] = [
  ...['c1', 'c2', 'c3'].map((id) => ({ id, kind: 'client' as const, label: 'Client', pos: L[id] })),
  // Server 1 starts where S03 left it (graph centre line) and glides up as the others arrive (B2)
  { id: 's1', kind: 'server', label: 'Server 1', pos: { x: L.s1.x, y: L.lb.y }, moves: [{ at: B('B2'), to: L.s1, dur: 12 }] },
  // REPORT-003-feedback Q1: servers 2 and 3 pop in with NO edges — idle until the LB connects them
  { id: 's2', kind: 'server', label: 'Server 2', pos: L.s2, enter: { at: B('B2'), style: 'cascade', from: 'left' } },
  { id: 's3', kind: 'server', label: 'Server 3', pos: L.s3, enter: { at: B('B2', 12), style: 'cascade', from: 'left' } },
  { id: 'lb', kind: 'loadBalancer', label: 'Load balancer', pos: L.lb, enter: { at: B('B4'), style: 'materialize' } },
];
const edges: GraphEdge[] = [
  // before the LB: every client talks to the one server
  ...['c1', 'c2', 'c3'].map((c) => ({ id: `${c}-s1`, from: c, to: 's1', remove: { at: B('B4'), dur: 12, mode: 'retract' as const } })),
  // re-route through the LB; siblings staggered 5f (diagram-cascade)
  ...['c1', 'c2', 'c3'].map((c, i) => ({ id: `${c}-lb`, from: c, to: 'lb', draw: { at: B('B4', 4 + 5 * i) } })),
  ...['s1', 's2', 's3'].map((s, i) => ({ id: `lb-${s}`, from: 'lb', to: s, draw: { at: B('B4', 16 + 5 * i) } })),
];
const lbNode = nodeMap(nodes).get('lb')!;

/** title-demote content growth (card "Grow"): reveal opens from the left (0.3 → 1), rises 30px, fades in; 20f. */
const Grow: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, 20, EASE.out);
  return (
    <div style={{
      position: 'absolute', inset: 0, opacity: Math.min(1, p * 1.6), transform: `translateY(${((1 - p) * 30).toFixed(2)}px)`,
      // the card's left→right reveal (0.3 → 1 of the width) as a soft-edged mask: a hard clip cut a visible
      // vertical edge through the ambient orbs (TASK-004 review F7)
      ...(p < 1 ? (() => {
        const edge = (0.3 + 0.7 * p) * 112; // % of width, overshoots so the soft edge clears the frame at p = 1
        const m = `linear-gradient(90deg, #000 ${(edge - 12).toFixed(2)}%, transparent ${edge.toFixed(2)}%)`;
        return { WebkitMaskImage: m, maskImage: m };
      })() : {}),
    }}>
      {children}
    </div>
  );
};

export const S04LoadBalancer: React.FC<Partial<S04Props>> = (props) => {
  const p = { ...S04_DEFAULTS, ...props };
  const demote = chapterDemoteAt(p.chapter, 0);
  const wipeAt = B('B8', 20); // trace (B7) closes, holds ≥ 20f, then the LB card lifts (storyboard S04 transition out)
  const lbRect = nodeRectAt(lbNode, wipeAt);
  const hue = chapterHue(p.chapterNo); // chapter tint: background glow + orbs only
  return (
    <SeriesStage hue={hue}>
      <Grow at={demote + CHAPTER_CONTENT_DELAY}>
        <GraphCamera camera={SC.camera ?? []} nodes={nodes} edges={edges} schedule={schedule} show={{ counters: false, orbs: true, loadBars: false }}
          settleAt={SC.frames - 45} hue={hue}
          badges={[{ id: 'addr', nodeId: 'lb', text: p.addressChip, at: B('B5'), placement: 'top', tone: 'blue', gap: 46 }]} />
      </Grow>
      <TraceCallout target={lbRect} start={B('B7')} pad={22} fadeAt={wipeAt} />
      <MarkerKeyText text={p.keyText} wordIndex={p.keyWord} start={B('B3')} x={1824} y={112} align="right" />
      <ChapterTitle no={p.chapterNo} title={p.chapter} reveal={0} demote={demote} />
      <SceneCaptions sc={SC} options={{ karaoke: p.karaoke, until: wipeAt }} />
      <MaskWipe start={wipeAt} rect={lbRect}
        face={<NetworkGraph nodes={[lbNode]} edges={[]} show={{ counters: false }} settleAt={SC.frames - 45} />}
        inner={<Freeze frame={0}>{p.next}</Freeze>} />
      <SceneVo sc={SC} />
      {p.withSound && <SfxLayer cues={resolveSfx(SC, { demoteAt: demote, schedule })} />}
    </SeriesStage>
  );
};
