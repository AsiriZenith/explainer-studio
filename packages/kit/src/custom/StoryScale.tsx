// StoryScale: back in the shop a scale hangs over Claude: the rule on the left, the story on the right, and once the story wins. Then the number flies out of the prompt onto the arm of a barrier: a small amount passes, a large one stops, a bell rings at a person's desk.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { SCALE, XING, driveZ, RAIL, scaleWindows, smallMoves, tiltAt, type StoryScaleProps } from './crossModel';
import { Barrier, Cross, DeskBell, GiftBox, RailLand, RearCar, Road, ShopBack, isNear, lerpPt, lines } from './crossThings';
import { Walker } from './doorThings';
import { RunBot } from './errandThings';
import { ROUND, bump, inOut } from './flowShared';
import { Badge, Bubble } from './hotelThings';
import { Envelope } from './mountainThings';
import { interWidth } from '../theme/textWidth';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => scaleWindows(props as unknown as StoryScaleProps);

export const StoryScale: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as StoryScaleProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len);
  const S = SCALE, cream = creamOf(c), swap = ramp(f, p.move.at + 8, 34, EASE.smooth), a = 1 - swap, tilt = tiltAt(p, f), rad = (tilt * Math.PI) / 180, end = (d: 1 | -1) => ({ x: S.x + d * S.half * Math.cos(rad), y: S.beam + d * S.half * Math.sin(rad) }), L = end(-1), R = end(1), tipped = on(p.tipAt + 20), rk = ramp(f, p.rule.at, 24, EASE.smooth), sk = ramp(f, p.story.at, 24, EASE.smooth), wk = inOut(f, p.words.at, p.words.until);
  const down = ramp(f, p.downAt, 30, EASE.smooth), small = smallMoves(p), zs = driveZ(small, f), zb = driveZ([{ at: p.big.at, until: p.big.stopAt, to: 'stop' }], f), closed = f >= p.small.okAt - 20 ? Math.max(1 - ramp(f, p.small.okAt - 18, 24, EASE.smooth), down) : 1, ring = Math.max(0, 1 - Math.max(0, f - p.bell.at) / 90) * (f >= p.bell.at ? 1 : 0), fly = ramp(f, p.move.at, Math.max(20, p.move.landAt - p.move.at), EASE.smooth), chip = lerpPt({ x: L.x, y: L.y + S.hang + 62 }, { x: S.cx + XING.pivot - XING.len * XING.plate, y: RAIL + XING.arm + 74 }, fly, 150), cw = interWidth(p.move.text, S.plate, 700) + 44, mail = ramp(f, p.bell.at - 26, 30, EASE.smooth), mp = lerpPt({ x: S.cx + XING.box.x + 150, y: 560 }, { x: S.desk + 150, y: 688 }, mail, 250);
  const Pan = (q: { at: { x: number; y: number }; k: number; name: string; children: React.ReactNode; win?: number }) => <g opacity={q.k} transform={`translate(${q.at.x.toFixed(2)} ${(q.at.y - 160 * (1 - q.k)).toFixed(2)})`} {...ROUND}><path d={`M 0 0 L -150 ${S.hang + 150} M 0 0 L 150 ${S.hang + 150}`} stroke={mixHex(c.structure, c.ink, 0.45)} strokeWidth={7} />{q.children}<path d={`M -186 ${S.hang + 150} H 186 Q 170 ${S.hang + 196} 90 ${S.hang + 196} H -90 Q -170 ${S.hang + 196} -186 ${S.hang + 150} Z`} fill={mixHex(c.structure, c.bg[2], 0.3)} stroke={mixHex(c.ink, c.activeHi, q.win ?? 0)} strokeWidth={8} /><SvgText x={0} y={S.hang + 238} size={52} weight={800}>{q.name}</SvgText></g>;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {a > 0.01 && <g opacity={a}>
          <ShopBack floor={S.floor} f={f} dim={0.7} />
          <RunBot x={S.x} y={S.floor} s={0.98} look={tipped > 0.5 ? 1 : f >= p.story.at ? 0.6 * Math.sin(f / 16) : f >= p.rule.at ? -1 : 0} worry={0.6 * wk + tipped} opacity={on(p.at)} />
          <g opacity={on(p.at)} {...ROUND}><path d={`M ${S.x} ${S.beam} V ${S.floor - 430}`} stroke={mixHex(c.structure, c.ink, 0.35)} strokeWidth={20} /><path d={`M ${L.x} ${L.y} L ${R.x} ${R.y}`} stroke={mixHex(c.structure, c.ink, 0.5)} strokeWidth={20} /><circle cx={S.x} cy={S.beam} r={25} fill={cream} stroke={c.ink} strokeWidth={7} />{[L, R].map((q, i) => <circle key={i} cx={q.x} cy={q.y} r={13} fill={c.ink} />)}</g>
          <Pan at={L} k={rk} name={p.rule.name}><g transform={`translate(0 ${S.hang + 62})`}><rect x={-152} y={-84} width={304} height={168} rx={18} fill={mixHex(c.surface, c.active, 0.24)} stroke={c.active} strokeWidth={7} /><path d="M -118 -48 h 170" stroke={c.ink3} strokeWidth={11} />{f < p.move.at && <SvgText x={0} y={22} size={56} weight={800} halo={false}>{p.rule.text}</SvgText>}</g></Pan>
          <Pan at={R} k={sk} name={p.story.name} win={tipped}><g transform={`translate(0 ${S.hang + 30})`}><rect x={-120} y={-136} width={240} height={254} rx={14} fill={cream} stroke={c.structure} strokeWidth={7} /><path transform="translate(-92 0)" d={`${lines(1, 184, -100, 40)} ${lines(2, 184, 50, 38, 2)}`} fill="none" stroke={c.bg[2]} strokeWidth={8} opacity={0.4} /><GiftBox x={0} y={18} s={0.74} broken={1} /></g></Pan>
          {wk > 0.01 && [L, R].map((q, i) => <g key={i} opacity={wk} transform={`translate(${q.x} ${q.y + S.hang + 324}) rotate(${i ? 4 : -4})`}><rect x={-156} y={-46} width={312} height={92} rx={18} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={7} /><SvgText x={0} y={3} size={52} weight={800} fill={c.activeHi} halo={false}>{p.words.text}</SvgText></g>)}
          {f >= p.paid.at && <g opacity={on(p.paid.at)} transform={`translate(${S.x} ${S.floor - 118})`}><rect x={-150} y={-56} width={300} height={112} rx={20} fill={mixHex(c.surface, c.fail, 0.24)} stroke={c.fail} strokeWidth={8} strokeDasharray="22 15" /><SvgText x={0} y={3} size={62} weight={800} halo={false}>{p.paid.text}</SvgText><Badge x={144} y={-52} is="fail" k={on(p.paid.at + 6)} r={40} /></g>}
        </g>}
        {swap > 0.01 && <g opacity={swap}>
          <RailLand f={f} moon={{ x: 1290, y: 236 }} /><Cross cx={S.cx}><Road /></Cross>
          <Cross cx={S.cx}>{f >= p.small.at && !isNear(zs) && <RearCar id="small" z={zs} text={p.small.text} size={84} face={{ kind: 'claude' }} />}</Cross>
          {/* the person's desk beside the road */}
          <Walker x={S.desk + 40} y={876} s={0.74} hair="dev" tone="a" side={-1} arm={0.25 + 0.6 * ring} happy={0.7} /><g {...ROUND}><path d={`M ${S.desk - 190} 742 H ${S.desk + 190}`} stroke={mixHex(c.structure, c.ink, 0.4)} strokeWidth={26} /><path d={`M ${S.desk - 160} 756 V 878 M ${S.desk + 160} 756 V 878`} stroke={mixHex(c.structure, c.ink, 0.25)} strokeWidth={20} /></g><DeskBell x={S.desk - 112} y={730} s={0.66} ring={ring} f={f} />
          <Cross cx={S.cx}>{f >= p.small.at && isNear(zs) && <RearCar id="small" z={zs} text={p.small.text} size={84} face={{ kind: 'claude' }} brake={f < p.small.okAt ? on(p.small.stopAt - 16) : 0} />}{f >= p.big.at && <RearCar id="big" z={zb} text={p.big.text} size={84} face={{ kind: 'claude' }} brake={on(p.big.stopAt - 20)} />}
            <Barrier f={f} up={1 - closed} blink={f >= p.downAt - 8 ? 1 : 0} hot={Math.max(hot(p.move.landAt, 50), hot(p.downAt, 60))} limit={p.move.text} limitK={f >= p.move.landAt ? 1 : 0} plate={S.plate} box={1} /></Cross>
          <Badge x={S.cx + 268} y={802} is="ok" k={inOut(f, p.small.okAt, p.big.at)} r={52} />
          {(() => { const w = interWidth(p.sorry.text, 46, 700) + 80; return <Bubble x={Math.max(104 + w / 2, S.cx - 190 - w / 2)} y={768} w={w} h={100} k={inOut(f, p.sorry.at, p.downAt + 40)} lines={[p.sorry.text]} size={46} line={56} by="claude" tail={{ x: S.cx - 140, y: 776 }} />; })()}
          {mail > 0.01 && <Envelope x={mp.x} y={mp.y} s={1.05} hot={1 - mail} opacity={Math.min(1, 4 * mail)} />}
        </g>}
        {f >= p.move.at && f < p.move.landAt && <g transform={`translate(${chip.x.toFixed(1)} ${chip.y.toFixed(1)}) scale(${(1 + 0.25 * Math.sin(Math.PI * fly)).toFixed(3)})`}><rect x={-cw / 2} y={-40} width={cw} height={80} rx={14} fill={mixHex(cream, c.active, 0.18)} stroke={c.activeHi} strokeWidth={7} /><SvgText x={0} y={2} size={S.plate} weight={750} fill={c.bg[2]} halo={false}>{p.move.text}</SvgText></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
