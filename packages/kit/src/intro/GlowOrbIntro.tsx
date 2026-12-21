// GlowOrbIntro — kit #1. Moved from trials/glow-orb-ambient (TASK-004) into the kit; the trial stays as the record.
// TASK-004 changes vs the trial: every auxiliary text ≥ 32px (aesthetic-rules Q11: series line, episode pill,
// "In this episode" label, chips, runtime label were 24–30px); colours from the series tokens; bundled
// Inter / JetBrains Mono via the kit fixtures (the trial rendered with a fallback font). Motion untouched.
//
// GlowOrbIntro — explainer episode intro adapted from video-shotcraft
// glow-flyline-moves · glow-orb-ambient (demos/effects/glow-flyline-moves/GlowOrbAmbient.tsx).
//
// KEPT from the tuned demo (do not change — card "known pitfalls"):
//   orb sizes/peaks/periods, tide() out-sine convergence 115–145f + 25f true hold,
//   glass card backdrop blur 44 + saturate 1.5 (no filter/opacity on ancestors),
//   edge glow distance weighting, directional rim light, camera 1→1.03, card rise 8–34f.
// CHANGED for explainers: content is props-driven (series, episode, title, subtitle,
//   topic chips, runtime); waveform replaced by "In this episode" chips; brand mark removed.
// Sound: card says variant A is silent (sound-design §4.5).
// glow-orb-ambient｜暗场光斑呼吸——三团大光斑有机漂移，中央卡的边缘随最近的光斑靠近而泛光。
//
// 第二轮重设计（深海潮汐 · 磨砂玻璃卡）：
// - look = custom「abyss」：带青色相的深海黑底，三团光斑 = 潮青（主光）/ 深海蓝 / 一小团珊瑚（唯一暖色点缀）。
//   光斑不再是 blur(100px) 的灰团，而是 1200 / 1000 / 760px 的多段径向渐变（screen 叠加，不用实时模糊）。
// - 主角是一张 1100×600 的磨砂玻璃卡（backdrop 模糊 + 提饱和）：光斑从卡后游过时，颜色真的透过玻璃
//   染进卡面——卡和光斑"认识"彼此不再只靠外发光。外缘辉光取最近光斑的颜色与距离，另有一道发丝线宽的
//   定向轮廓光，角度跟着主导光斑转、只在受光一侧亮。
// - 内容是 video-shotcraft 的成片预览卡（品牌轮由助眠 app「Nocta」换来）：镜刻标志 + 字标、160px 标题
//   「Launch film」、36px 卖点说明、64 根随潮汐缓慢起伏的音轨波形条 + 64px 等宽剩余时间（每秒跳一次）——
//   画面在呼吸，但都是慢动作。
// - 节奏：快入场、长呼吸、缓收敛。卡片 8–34f 由虚到实升起（snappy），字逐行跟进；光斑与声波共享一条
//   "潮汐时间"，115–145f 按 out-sine 减速收敛（起始斜率 = 1，速度连续），之后真静止 25f。
//
// 时间表（30fps，共 170f）：
//   0–24     光斑从暗处亮起（第 1 帧就有微光）
//   8–34     卡片升起：translateY 48→0、scale 0.96→1、淡入
//   18–56    卡内文字：标题逐字 blur 揭示（18f 起）→ 说明（32f）→ 声波条从左到右长出（36–60f）
//   0–115    正常速度漂移（周期 96–150f 交叉不等，振幅合计 ≥ 260px）
//   115–145  潮汐时间 out-sine 收敛冻结；镜头 1→1.03 极缓推进同步落定
//   145–170  真静止 hold
import React from 'react';
import { AbsoluteFill, Loop, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { EASE, FONT, Grain, Vignette, ramp } from '../fixtures/Polish';
import { TextReveal, alpha, type } from '../fixtures/Look';
import { BRAND, COLORS, ORB_PALETTE, VIVID } from '../theme/tokens';
import { useVivid } from '../theme/look';
import { BrandMark, Wordmark } from '../brand/BrandMark';
import { mixHex } from '../brand/color';

export const GLOW_ORB_INTRO_DURATION = 170;
/** brand sting: the logo reveal is the card's entrance → 10 frames (0.33 s) longer (TASK-016) */
export const GLOW_ORB_STING_DURATION = 180;
const STING_SHIFT = 40; // frames the card's text waits for the logo reveal // ~5.7s：亮起 → 漂移 → 115–145f 收敛 → 末 25f 真静止

// 自定义 look「abyss」：深海青黑 + 潮青 / 深海蓝 / 品牌紫 (TASK-017: the coral orb became brand violet; palette = ORB_PALETTE in theme/tokens)
const C = COLORS; // same abyss palette as the trial (tokens were taken from it)

const W = 1920;
const H = 1080;
const CX = W / 2;
const CY = H / 2 + 10;
const CARD_W = 1100;
const CARD_H = 600;

const h = (n: number) => {
  const s = Math.sin(n * 127.3) * 43758.5453;
  return s - Math.floor(s);
};
const TAU = Math.PI * 2;

type Orb = { size: number; peak: number; c: string; bx: number; by: number; p1: number; p2: number; ax: number; ay: number; seed: number };
const ORBS: Orb[] = [
  { size: 1200, peak: 0.55, c: ORB_PALETTE.primary, bx: 560, by: 360, p1: 118, p2: 150, ax: 300, ay: 200, seed: 1 },
  { size: 1000, peak: 0.5, c: ORB_PALETTE.secondary, bx: 1420, by: 660, p1: 132, p2: 96, ax: 280, ay: 190, seed: 2 },
  { size: 760, peak: 0.42, c: ORB_PALETTE.tertiary, bx: 1240, by: 220, p1: 104, p2: 142, ax: 300, ay: 160, seed: 3 },
];

const orbPos = (o: Orb, t: number) => {
  const f1 = h(o.seed * 7 + 1) * TAU, f2 = h(o.seed * 7 + 2) * TAU, f3 = h(o.seed * 7 + 3) * TAU, f4 = h(o.seed * 7 + 4) * TAU;
  return {
    x: o.bx + o.ax * (0.62 * Math.sin((TAU * t) / o.p1 + f1) + 0.38 * Math.sin((TAU * t) / o.p2 + f2)),
    y: o.by + o.ay * (0.6 * Math.sin((TAU * t) / o.p2 + f3) + 0.4 * Math.sin((TAU * t) / o.p1 + f4)),
  };
};

// 潮汐时间：0–115 与帧同速；115–145 out-sine 减速（A = 60/π 使起始斜率 = 1，速度连续）；之后冻结
const T0 = 115, TS = 30;
const tide = (f: number, t0 = T0) => (f <= t0 ? f : t0 + (2 * TS / Math.PI) * Math.sin((Math.PI / 2) * Math.min(1, (f - t0) / TS)));


export type OutroAction = { icon: 'like' | 'share' | 'bell' | 'doc'; label: string; at: number; pulse?: boolean; /** timed pill: sits in its own slot (centred left of x = 1200) and fades out here */ until?: number };

/** Generic line icons (24×24). No platform logos or brand colours. */
const ACTION_ICONS: Record<OutroAction['icon'], string> = {
  like: 'M7 10v11H3V10h4zm0 0l4-7c1.7 0 2.7 1.2 2.4 2.8L12.8 9H19c1.4 0 2.3 1.2 2 2.5l-1.8 7.8c-.3 1-1.1 1.7-2.2 1.7H7',
  share: 'M13 5l8 7-8 7v-4C8 15 5 16.500 3 20c0-6 3-10.500 10-11V5z',
  doc: 'M6 3h8l4 4v14H6V3zm8 0v4h4M12 11v6m-3-3l3 3 3-3',
  bell: 'M6 17V11a6 6 0 0 1 12 0v6l2 2H4l2-2zm4 4.500a2.200 2.200 0 0 0 4 0',
};

export type GlowOrbIntroProps = {
  series: string;       // e.g. "System Design · Interview Prep"
  episode: string;      // e.g. "Episode 01"
  title: string;        // e.g. "Load Balancer"
  subtitle: string;     // one line, <= ~55 chars
  topics: string[];     // 2–4 short chips
  runtime: string;      // e.g. "14:20"
  /**
   * OUTRO variant (S15, TASK-014): no episode pill, subtitle, chips or runtime; `actions` pills land on their frames; the orbs converge so the
   * card is TRUE STILL for the last ~25 frames and the last 15 frames fade to black.
   */
  outro?: boolean;
  /** outro: the call-to-action pills, each landing on its own frame */
  actions?: OutroAction[];
  /** outro: channel name + handle under the title */
  channel?: { name: string; handle: string; tagline?: string; branding?: { outro_logo?: boolean } };
  /**
   * TASK-016 logo on the card. 'sting' = the ring draws, the U fades in, the </> pops, the mark settles left and the wordmark + title follow (option B);
   * 'card' = static brand card, same entrance as before (option A); 'classic' (default) = the pre-brand card, kept for comparison.
   */
  brand?: 'sting' | 'card' | 'classic';
  /**
   * TASK-032 outro: the stage behind the card is the looping brand/outro/outro-loop.mp4 (silent, seamless; dim network, busy left/centre, right third
   * almost empty for the end-screen elements) instead of the orbs. Not dimmed further: no vignette, no grain. `durationS` = one loop.
   */
  bgClip?: { durationS: number };
};

/** the outro loop clip, looped for the whole scene (literal path: the render cache hashes this file) */
const OutroLoop: React.FC<{ durationS: number }> = ({ durationS }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Loop durationInFrames={Math.max(1, Math.round(durationS * fps))} name="outro-loop">
        <OffthreadVideo src={staticFile('brand/outro/outro-loop.mp4')} muted style={{ width: '100%', height: '100%' }} />
      </Loop>
    </AbsoluteFill>
  );
};

/**
 * Outro card box. It sits LEFT so YouTube end-screen elements have the right part of the frame (x ≥ OUTRO_END_SCREEN_ZONE.x)
 * for the last 5–20 s without covering the name or the pills.
 */
export const OUTRO_CARD = { x: 80, w: 1060 } as const;
/**
 * TASK-031 fix: the pill rows live INSIDE the card (overflow hidden), so their width must be the card's width. They were 1920 / 1200 wide since
 * TASK-025 and pushed the third pill (Subscribe) past the card edge, where it was clipped (EP01 v9/v10, EP02 v1/v2).
 */
export const OUTRO_PILL_ROW_W = OUTRO_CARD.w;
export const OUTRO_PILL_GAP = 28;
/** visibility 0..1 of an outro pill at frame f (timed pills fade out at `until`) */
export const outroPillK = (a: OutroAction, f: number) => ramp(f, a.at, 14, EASE.snappy) * (a.until !== undefined ? 1 - ramp(f, a.until, 10, EASE.out) : 1);
export const OUTRO_END_SCREEN_ZONE = { x: 1200, y: 120, w: 660, h: 740 } as const;

export const GLOW_ORB_INTRO_DEFAULTS: GlowOrbIntroProps = {
  series: 'System Design · Interview Prep',
  episode: 'Episode 01',
  title: 'Load Balancer',
  subtitle: 'One entry point, many servers, zero overloads',
  topics: ['Round robin', 'Health checks', 'L4 vs L7'],
  runtime: '14:20',
};

// auto-fit title into the 1100px glass card (≈980px usable)
const titleSize = (t: string) => Math.round(Math.min(160, Math.max(96, 980 / (t.length * 0.56))));

export const GlowOrbIntro: React.FC<Partial<GlowOrbIntroProps>> = (props) => {
  const p = { ...GLOW_ORB_INTRO_DEFAULTS, ...props };
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const outro = !!p.outro;
  const vivid = useVivid();
  const pillHue: Record<OutroAction['icon'], string> = vivid ? { doc: '#ffd23f', like: VIVID.db, share: VIVID.app, bell: VIVID.cache } : { doc: C.teal, like: C.teal, share: C.teal, bell: C.teal };
  const brandIntro = !outro && (p.brand === 'sting' || p.brand === 'card');
  const sting = brandIntro && p.brand === 'sting';
  const logoOutro = outro && !!p.channel?.branding?.outro_logo;
  const D = sting ? STING_SHIFT : 0;                 // text waits for the reveal
  const cardW = outro ? OUTRO_CARD.w : CARD_W;
  const cardH = brandIntro ? 680 : logoOutro ? 670 : CARD_H;
  const cx = outro ? OUTRO_CARD.x + OUTRO_CARD.w / 2 : CX;
  const cy = outro && logoOutro ? 535 : CY;
  // outro: converge late (the card is still for the last 25f before the fade), and fade to black over the last 15f
  const t = tide(f, outro ? Math.max(T0, durationInFrames - 15 - 25 - TS - 30) : T0 + (sting ? 10 : 0));
  const fadeOut = outro ? 1 - ramp(f, durationInFrames - 15, 15, EASE.linear) : 1;

  const orbIn = 0.35 + 0.65 * ramp(f, 0, 24, EASE.out);
  const cardIn = ramp(f, 8, 26, EASE.snappy);
  const cam = 1 + 0.03 * ramp(f, 0, 145 + (sting ? 10 : 0), EASE.smooth);

  const pos = ORBS.map((o) => orbPos(o, t));
  // sting: the deep-blue orb drifts part-way towards the brand violet while the ring draws (the card's glow follows); the third orb is already violet (TASK-017)
  const shift = sting ? ramp(f, 8, 50, EASE.smooth) : 0;
  const orbC = ORBS.map((o, i) => (vivid ? [VIVID.cache, VIVID.db, VIVID.app][i] : i === 1 ? mixHex(o.c, BRAND.violet, shift * 0.5) : o.c));

  let glowK = 0, lead = 0;
  ORBS.forEach((o, i) => {
    const d = Math.hypot(pos[i].x - cx, pos[i].y - cy);
    const pr = Math.min(1, Math.max(0, (760 - d) / 520));
    const g = pr * (o.peak / 0.55);
    if (g > glowK) { glowK = g; lead = i; }
  });
  const leadC = orbC[lead];
  const lp = pos[lead];
  const ang = (Math.atan2(lp.x - cx, -(lp.y - cy)) * 180) / Math.PI;
  const gAng = (ang + 180).toFixed(1);

  const tSize = titleSize(p.title);
  // logo mark position: sting = starts big in the card's centre, settles top-left (f50–76); card = fixed top-left
  const slot = { x: 56, y: 44, s: 210 };
  const mv = sting ? ramp(f, 40, 24, EASE.smooth) : 1;
  const markS = sting ? 330 + (slot.s - 330) * mv : slot.s;
  const markX = sting ? (cardW / 2 - 165) + (slot.x - (cardW / 2 - 165)) * mv : slot.x;
  const markY = sting ? (cardH / 2 - 190) + (slot.y - (cardH / 2 - 190)) * mv : slot.y;
  const wordK = sting ? ramp(f, 58, 16, EASE.out) : ramp(f, 14, 14, EASE.out);

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.bg[0]} 0%, ${C.bg[1]} 55%, ${C.bg[2]} 100%)`, overflow: 'hidden', opacity: fadeOut }}>
      {p.bgClip && <OutroLoop durationS={p.bgClip.durationS} />}
      <AbsoluteFill style={{ transform: `scale(${cam})`, transformOrigin: `${cx}px ${cy}px` }}>
        {!p.bgClip && ORBS.map((o, i) => (
          <div key={i} style={{
            position: 'absolute', left: pos[i].x - o.size / 2, top: pos[i].y - o.size / 2, width: o.size, height: o.size, borderRadius: '50%',
            background: `radial-gradient(circle closest-side, ${alpha(orbC[i], o.peak)} 0%, ${alpha(orbC[i], o.peak * 0.62)} 22%, ${alpha(orbC[i], o.peak * 0.3)} 48%, ${alpha(orbC[i], o.peak * 0.1)} 72%, ${alpha(orbC[i], 0)} 100%)`,
            opacity: orbIn, mixBlendMode: 'screen',
          }} />
        ))}
        {!p.bgClip && <div style={{
          position: 'absolute', inset: -40, opacity: 0.5,
          backgroundImage: `radial-gradient(circle, ${alpha('#cffff4', 0.12)} 1.2px, transparent 1.6px)`, backgroundSize: '40px 40px',
          WebkitMaskImage: 'radial-gradient(ellipse 70% 70% at 50% 50%, #000 20%, transparent 85%)', maskImage: 'radial-gradient(ellipse 70% 70% at 50% 50%, #000 20%, transparent 85%)',
        }} />}

        {/* glass card — ancestors must not carry filter / opacity<1 */}
        <div style={{
          position: 'absolute', left: cx - cardW / 2, top: cy - cardH / 2, width: cardW, height: cardH, borderRadius: 44,
          transform: `translateY(${(1 - cardIn) * 48}px) scale(${0.96 + 0.04 * cardIn})`,
          boxShadow: `0 0 ${(90 * glowK).toFixed(1)}px ${(8 * glowK).toFixed(1)}px ${alpha(leadC, 0.32 * glowK)}, 0 50px 120px -30px rgba(0,0,0,0.85)`,
        }}>
          <div style={{
            position: 'absolute', inset: 0, borderRadius: 44, overflow: 'hidden', opacity: Math.min(1, cardIn * 1.3),
            background: 'linear-gradient(180deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.035) 45%, rgba(255,255,255,0.05) 100%)',
            backdropFilter: 'blur(44px) saturate(1.5)', WebkitBackdropFilter: 'blur(44px) saturate(1.5)',
            boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.10), inset 0 1.5px 0 rgba(255,255,255,0.18)',
          }}>
            <div style={{ position: 'absolute', inset: 0, opacity: 0.7 * glowK, background: `linear-gradient(${gAng}deg, ${alpha(leadC, 0.16)} 0%, ${alpha(leadC, 0)} 55%)` }} />

            {/* top bar: series + episode pill */}
            <div style={{ position: 'absolute', left: 64, right: 64, top: 56, display: 'flex', alignItems: 'center', gap: 18, opacity: ramp(f, 14, 14, EASE.out) }}>
              {!brandIntro && <div style={{ ...type(32, 600, { caps: true }), letterSpacing: '0.1em', color: C.ink2 }}>{p.series}</div>}
              {!outro && <div style={{
                marginLeft: 'auto', opacity: ramp(f, 14 + D + (sting ? 14 : 0), 14, EASE.out), display: 'flex', alignItems: 'center', gap: 12, padding: '10px 22px', borderRadius: 40,
                background: 'rgba(255,255,255,0.07)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.1)', ...type(32, 550), color: C.ink2,
              }}>
                <div style={{ width: 12, height: 12, borderRadius: 6, background: C.teal, boxShadow: `0 0 12px ${C.teal}` }} />
                {p.episode}
              </div>}
            </div>

            {/* title + subtitle */}
            {brandIntro && <>
              {/* logo: the mark sits top-left (the sting starts it big in the card's centre and settles it there); wordmark + series line beside it */}
              <div style={{ position: 'absolute', left: markX, top: markY }}>
                {/* TASK-017: the ring sweep starts WITH the card's entrance (f8) — before, the card was empty for ~0.5 s (ring at f12 and slow to show) */}
                <BrandMark size={markS} ringAt={sting ? 8 : undefined} uAt={sting ? 18 : undefined} codeAt={sting ? 30 : undefined}
                  style={sting ? undefined : { opacity: ramp(f, 14, 14, EASE.out) }} />
              </div>
              <div style={{ position: 'absolute', left: 296, top: 92, clipPath: `inset(-20px ${((1 - wordK) * 100).toFixed(2)}% -20px 0)`, transform: `translateX(${((1 - wordK) * -14).toFixed(2)}px)`, opacity: Math.min(1, wordK * 2) }}>
                <Wordmark width={440} style={{ filter: 'drop-shadow(0 0 12px rgba(2,9,11,0.7)) drop-shadow(0 2px 3px rgba(2,9,11,0.6))' }} />
              </div>
              <div style={{ position: 'absolute', left: 300, top: 178, ...type(32, 600, { caps: true }), letterSpacing: '0.1em', color: C.ink2, whiteSpace: 'nowrap', opacity: ramp(f, 14 + D + (sting ? 6 : 0), 14, EASE.out) }}>{p.series}</div>
            </>}
            <div style={outro ? { position: 'absolute', left: 0, right: 0, top: logoOutro ? 128 : 140, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' } : { position: 'absolute', left: 60, top: brandIntro ? 268 : 150 }}>
              <TextReveal text={p.title} by="char" variant="blur" start={18 + D} each={20} gap={2.2} style={{ ...type(tSize, 650), letterSpacing: '-0.045em', color: C.ink }} />
            </div>
            {!outro && <div style={{ position: 'absolute', left: 66, top: brandIntro ? 420 : 334 }}>
              <TextReveal text={p.subtitle} by="word" variant="blur" start={32 + D} each={16} gap={2.5} style={{ ...type(36, 450), color: C.ink2 }} />
            </div>}

            {outro && p.channel && !logoOutro && <div style={{ position: 'absolute', left: 0, right: 0, top: 306, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 28, whiteSpace: 'nowrap', opacity: ramp(f, 30, 16, EASE.out) }}>
              <div style={{ ...type(64, 650), letterSpacing: '-0.02em', color: C.ink }}>{p.channel.name}</div>
              <div style={{ fontFamily: FONT.mono, fontSize: 48, fontWeight: 500, color: C.teal }}>{p.channel.handle}</div>
            </div>}
            {/* TASK-016 outro lockup: mark + wordmark + handle (+ tagline). Inside the card, so it stays left of the end-screen zone (x ≥ 1200). */}
            {logoOutro && p.channel && <div style={{ position: 'absolute', left: 0, right: 0, top: 246, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28, whiteSpace: 'nowrap' }}>
              <BrandMark size={150} ringAt={14} uAt={22} codeAt={32} />
              <div>
                <div style={{ opacity: ramp(f, 30, 16, EASE.out), transform: `translateX(${((1 - ramp(f, 30, 16, EASE.out)) * -16).toFixed(2)}px)` }}><Wordmark width={400} /></div>
                <div style={{ fontFamily: FONT.mono, fontSize: 44, fontWeight: 500, color: C.teal, marginTop: 14, opacity: ramp(f, 40, 16, EASE.out) }}>{p.channel.handle}</div>
              </div>
            </div>}
            {logoOutro && p.channel?.tagline && <div style={{ position: 'absolute', left: 0, right: 0, top: 414, textAlign: 'center', ...type(36, 450), color: C.ink2, opacity: ramp(f, 48, 16, EASE.out) }}>{p.channel.tagline}</div>}
            {outro && [true, false].map((timed) => <div key={String(timed)} style={{ position: 'absolute', left: 0, width: OUTRO_PILL_ROW_W, bottom: logoOutro ? 56 : 70, display: 'flex', justifyContent: 'center', gap: OUTRO_PILL_GAP }}>
              {(p.actions ?? []).filter((a) => (a.until !== undefined) === timed).map((a) => {
                const k = outroPillK(a, f);
                // one soft swell after landing (not a slam)
                const swell = a.pulse ? Math.sin(Math.PI * ramp(f, a.at + 14, 30, EASE.linear)) : 0;
                return (
                  <div key={a.label} style={{
                    display: 'flex', alignItems: 'center', gap: 18, padding: '22px 40px', borderRadius: 999, ...type(48, 600), color: C.ink, whiteSpace: 'nowrap',
                    background: alpha(pillHue[a.icon], (vivid ? 0.2 : 0.10) + 0.10 * swell),
                    boxShadow: `inset 0 0 0 ${vivid ? 3 : 2}px ${alpha(pillHue[a.icon], (vivid ? 0.9 : 0.55) + 0.35 * swell)}, 0 0 ${(40 * swell + (vivid ? 22 : 0)).toFixed(1)}px ${alpha(pillHue[a.icon], (vivid ? 0.35 : 0) + 0.45 * swell)}`,
                    opacity: k, transform: `translateY(${((1 - k) * 22).toFixed(2)}px) scale(${(1 + 0.05 * swell).toFixed(4)})`,
                  }}>
                    <svg width={52} height={52} viewBox="0 0 24 24" fill="none" stroke={pillHue[a.icon]} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round"><path d={ACTION_ICONS[a.icon]} /></svg>
                    {a.label}
                  </div>
                );
              })}
            </div>)}

            {/* "in this episode" chips (not in the outro) */}
            {!outro && <div style={{ position: 'absolute', left: 66, bottom: 64 }}>
              <div style={{ ...type(32, 600, { caps: true }), letterSpacing: '0.12em', color: C.ink2, marginBottom: 16, opacity: ramp(f, 36 + D, 14, EASE.out) }}>In this episode</div>
              <div style={{ display: 'flex', gap: 12 }}>
                {p.topics.slice(0, 4).map((tp, i) => {
                  const k = ramp(f, 40 + D + i * 5, 14, EASE.snappy);
                  return (
                    <div key={i} style={{
                      padding: '10px 22px', borderRadius: 999, ...type(32, 500), color: C.ink, whiteSpace: 'nowrap',
                      background: 'rgba(255,255,255,0.06)', boxShadow: `inset 0 0 0 1px ${alpha(C.teal, 0.28)}`,
                      opacity: k, transform: `translateY(${(1 - k) * 14}px)`,
                    }}>{tp}</div>
                  );
                })}
              </div>
            </div>}
            {/* TASK-004: lifted above the chip row — with ≥32px chips, four topics reach under the bottom-right corner */}
            {!outro && <div style={{ position: 'absolute', right: 64, bottom: 146, textAlign: 'right', opacity: ramp(f, 40 + D, 16, EASE.out) }}>
              <div style={{ fontFamily: FONT.mono, fontSize: 64, fontWeight: 500, color: C.ink, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>
                {p.runtime}
              </div>
              <div style={{ ...type(32, 500, { caps: true }), letterSpacing: '0.1em', color: C.ink2, marginTop: 12 }}>Runtime</div>
            </div>}
          </div>
          <div style={{
            position: 'absolute', inset: 0, borderRadius: 44, padding: 1.5, boxSizing: 'border-box', pointerEvents: 'none', opacity: cardIn,
            background: `linear-gradient(${gAng}deg, ${alpha(leadC, 0.2 + 0.75 * glowK)} 0%, rgba(255,255,255,${(0.14 * glowK).toFixed(3)}) 35%, rgba(255,255,255,0) 62%)`,
            WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', WebkitMaskComposite: 'xor', maskComposite: 'exclude',
          }} />
        </div>
      </AbsoluteFill>
      {!p.bgClip && <Vignette strength={0.5} inner={0.4} color="#010506" />}
      {!p.bgClip && <Grain opacity={0.1} blend="soft-light" />}
    </AbsoluteFill>
  );
};
