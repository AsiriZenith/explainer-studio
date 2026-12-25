// SchemaForm: a form with fields and what kind of value goes in. It travels to Claude with the request; the answer follows it, and everything that does not (a greeting, a missing field, a word instead of a number) bounces off.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { Label } from './exampleThings';
import { ROUND, bump, lerp } from './flowShared';
import { SCHEMA, showValue, type SchemaFormProps } from './formModel';
import { FormSign } from './formThings';
import { Badge, Clerk } from './hotelThings';
import { frameWindows } from './keyModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props, 40);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const SchemaForm: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as SchemaFormProps, f = useCurrentFrame(), c = usePalette(), F = SCHEMA.form, G = SCHEMA.claude, Y = SCHEMA.try, cream = creamOf(c), dark = c.bg[2], k0 = ramp(f, p.at, 20, EASE.out), nm = soft(f, p.then.at, 18), send = soft(f, p.sendAt, 40), api = ramp(f, p.api.at, 18, EASE.out), rh = (F.h - F.head - 20) / 3;
  const midX = lerp(960 - F.x - F.w / 2, 0, soft(f, p.sendAt - 26, 26)), hit = p.tries.reduce((m, t) => Math.max(m, bump(f, t.at + SCHEMA.fly - 3, 26)), 0), claudeK = ramp(f, p.sendAt - 14, 20, EASE.out);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <Clerk x={G.x} y={G.y + 30 * (1 - claudeK)} s={G.s} m={1} opacity={claudeK} look={1} />
        <g opacity={k0} transform={`translate(${midX.toFixed(2)} ${(40 * (1 - k0)).toFixed(2)})`} {...ROUND}><rect x={F.x} y={F.y} width={F.w} height={F.h} rx={28} fill={cream} stroke={c.structure} strokeWidth={7} />
          <path d={`M ${F.x + 4} ${F.y + F.head} V ${F.y + 28} Q ${F.x + 4} ${F.y + 4} ${F.x + 28} ${F.y + 4} H ${F.x + F.w - 28} Q ${F.x + F.w - 4} ${F.y + 4} ${F.x + F.w - 4} ${F.y + 28} V ${F.y + F.head} Z`} fill={mixHex(c.structure, c.bg[2], 0.35)} /><SvgText x={F.x + F.w / 2} y={F.y + F.head / 2 + 2 - 24 * nm} size={70} weight={700} fill={c.ink} opacity={1 - nm} halo={false}>{p.title}</SvgText><SvgText x={F.x + F.w / 2} y={F.y + F.head / 2 + 2 + 24 * (1 - nm)} size={70} weight={700} fill={c.activeHi} opacity={nm} halo={false}>{p.then.name}</SvgText>
          {p.fields.map((x, i) => { const y = F.y + F.head + 10 + rh * (i + 0.5), nk = ramp(f, p.namesAt + 6 * i, 16, EASE.out), kk = ramp(f, x.at, 16, EASE.overshoot), vk = soft(f, p.fillAt + 10 * i, 26), t = p.tries.find((q) => q.what === 'type' && q.field === x.name), alarm = t ? bump(f, t.at + 12, 50) : 0; return <g key={x.name}>{i > 0 && <path d={`M ${F.x + 30} ${y - rh / 2} h ${F.w - 60}`} stroke={c.structure} strokeWidth={4} opacity={0.45 * nk} />}<SvgText x={F.x + 40} y={y + 2} size={F.size} weight={700} mono anchor="start" fill={dark} opacity={nk} halo={false}>{x.name}</SvgText>
            <rect x={F.x + F.w - 400} y={y - 56} width={360} height={112} rx={16} fill="#ffffff" stroke={mixHex(c.structure, c.active, Math.max(bump(f, x.at, 40), alarm))} strokeWidth={6 + 3 * alarm} /><Label x={F.x + 486} y={y} text={x.kindText} tone={c.code.keyword} size={42} k={kk} />
            {vk > 0.01 && <SvgText x={lerp(G.x, F.x + F.w - 220, vk)} y={lerp(G.y + 120, y + 3, vk)} size={52} weight={700} fill={mixHex(c.claudeText, dark, Math.max(0, 2 * vk - 1))} opacity={Math.min(1, 4 * vk)} halo={false}>{showValue(x.value)}</SvgText>}</g>; })}
          {/* the API holds every answer to the form */}
          {api > 0.01 && <g opacity={api}><rect x={F.x - 14} y={F.y - 14} width={F.w + 28} height={F.h + 28} rx={40} fill="none" stroke={mixHex(c.active, c.activeHi, hit)} strokeWidth={9 + 7 * hit} /><Label x={F.x + F.w - 176} y={F.y - 8} text={p.api.name} tone={c.activeHi} size={44} k={api} /></g>}</g>
        {send > 0.01 && <FormSign x={lerp(F.x + 200, G.x, send)} y={lerp(F.y + F.h / 2, G.y + 180, send) - 60 * Math.sin(Math.PI * send)} s={lerp(1.3, 0.5, send)} opacity={Math.min(1, 5 * send)} />}
        {/* what does not follow the form */}
        {p.tries.map((t, i) => { const go = ramp(f, t.at, SCHEMA.fly, EASE.linear), fall = ramp(f, t.at + SCHEMA.fly, SCHEMA.fall, EASE.out), wall = F.x - 18 - Y.w / 2, x = lerp(lerp(G.x, wall, go), Y.x, fall), y = lerp(lerp(G.y + 120, F.y + [110, 300, 420][i], go), Y.y[i], fall), dead = fall > 0.3; return go <= 0 ? null : <g key={t.text} opacity={Math.min(1, 5 * go)} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${lerp(0.6, 1, go).toFixed(3)}) rotate(${(-9 * Math.sin(Math.PI * fall)).toFixed(2)})`}><rect x={-Y.w / 2} y={-Y.h / 2} width={Y.w} height={Y.h} rx={24} fill={dead ? mixHex(c.fail, c.bg[2], 0.8) : c.claudeSoft} stroke={dead ? c.fail : c.claude} strokeWidth={6} strokeDasharray={dead ? '18 13' : undefined} /><SvgText x={-26} y={2} size={Y.size} weight={700} fill={c.ink} halo={false}>{t.text}</SvgText><Badge x={Y.w / 2 - 40} y={0} is="fail" k={fall} r={28} /></g>; })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
