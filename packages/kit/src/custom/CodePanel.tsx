// CodePanel (TASK-A01): real code. Lines appear on words, the lines being talked about get a soft band with a solid bar in the active colour, the rest
// steps back but stays readable. The type is as large as the longest line allows (44 … 34 px); too long = the build fails, never a silent shrink or wrap.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { CODE, PICS, codeWindows, fitCode, isBankPic, isCakePic, isDoorPic, isExamplePic, isFormPic, isGroundPic, isKeyPic, isPicArt, isSearchPic, isSessionPic, isToolPic, isSwitchPic, isPlugPic, isSkillPic, lineFocusAt, tokenizeCode, type CodePanelProps } from './codeModel';
import { ReplyCardsView } from './ReplyCards';
import { PLACE_W } from './taxiModel';
import { PlaceArt } from './taxiThings';
import { PhotoAndQuestion } from './pictureThings';
import { DoorPic } from './doorThings';
import { BankPic } from './bankThings';
import { KeyPic } from './keyThings';
import { CakePic } from './cakeThings';
import { ExamplePic } from './exampleThings';
import { FormPic } from './formThings';
import { SessionPic } from './sessionThings';
import { GroundPic } from './groundThings';
import { SearchPic } from './searchThings';
import { ToolPic } from './toolThings';
import { SwitchPic } from './switchThings';
import { PlugPic } from './plugThings';
import { SkillPic } from './cookThings';
import { Abs, Band } from './whiteShared';
import { freeArea } from './whiteArea';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => codeWindows(props as unknown as CodePanelProps);

export const CodePanel: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as CodePanelProps;
  const f = useCurrentFrame();
  const c = usePalette();
  const { fit, problems } = fitCode(p), tokens = tokenizeCode(p.lines, p.lang);
  if (!fit) throw new Error(`CodePanel: ${problems.join('; ')}`);
  const shownAt = (no: number): number => { const s = p.show.find((x) => x.lines.includes(no)); return s ? s.at + 3 * s.lines.indexOf(no) : -100; };
  const panel = ramp(f, 0, 16, EASE.out);
  return (
    <>
      <Abs x={fit.x} y={fit.y} w={fit.w} h={fit.h} opacity={panel} style={{ background: c.surface, border: `4px solid ${c.structure}`, borderRadius: 26, overflow: 'hidden' }}>
        {p.lines.map((line, i) => {
          const no = i + 1, k = ramp(f, shownAt(no), 14, EASE.out);
          const { on, back } = lineFocusAt(p, no, f, (at) => ramp(f, at, 12, EASE.out));
          const note = p.note.find((n) => n.line === no && f >= n.at && (n.until === undefined || f < n.until + 12));
          const noteK = note ? ramp(f, note.at, 14, EASE.out) * (note.until !== undefined ? 1 - ramp(f, note.until, 12, EASE.swift) : 1) : 0;
          return (
            <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: CODE.padY - 4 + i * fit.lineH, height: fit.lineH }}>
              <div style={{ position: 'absolute', inset: 0, background: c.activeSoft, opacity: on * k }} />
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 12, background: c.active, opacity: on * k }} />
              <div style={{
                position: 'absolute', left: CODE.padX - 4, top: 0, height: fit.lineH, display: 'flex', alignItems: 'center', whiteSpace: 'pre', fontFamily: FONT.mono, fontSize: fit.size, fontWeight: 500, fontVariantLigatures: 'none',
                opacity: k * (1 - (1 - CODE.dim) * back), transform: `translateX(${((1 - k) * -14).toFixed(2)}px)`,
              }}>
                {tokens[i].map((t, ti) => <span key={ti} style={{ color: c.code[t.k], fontWeight: t.k === 'keyword' ? 700 : 500 }}>{t.t}</span>)}
                {note && <span style={{ marginLeft: CODE.noteGap, fontFamily: FONT.sans, fontSize: CODE.noteSize, fontWeight: 600, color: c.activeText, opacity: noteK }}>← {note.text}</span>}
              </div>
            </div>
          );
        })}
      </Abs>
      {p.beside && <ReplyCardsView p={p.beside.props} side={p.side === 'left' ? 'right' : 'left'} area={freeArea(p)} />}
      {p.pics && (() => { const i = p.pics.reduce((b, x, j) => (f >= x.at ? j : b), -1), q = p.pics[i], prev = p.pics[i - 1], area = freeArea(p), y = (area.top + area.bottom - PICS.h) / 2, k = q ? ramp(f, q.at, 14, EASE.out) : 0, one = (x: NonNullable<typeof q>, o: number, dx: number) => { const s = isPicArt(x.place) || isDoorPic(x.place) || isBankPic(x.place) || isKeyPic(x.place) || isCakePic(x.place) || isExamplePic(x.place) || isFormPic(x.place) || isSessionPic(x.place) || isGroundPic(x.place) || isSearchPic(x.place) || isToolPic(x.place) || isSwitchPic(x.place) || isPlugPic(x.place) || isSkillPic(x.place) ? 1 : Math.min(1, (PICS.w - 60) / PLACE_W[x.place]); return o <= 0.01 ? null : <g opacity={o} transform={`translate(${dx.toFixed(2)} 0)`}>{isPicArt(x.place) ? <PhotoAndQuestion x={PICS.x} y={y} w={PICS.w} h={416} what={x.place} /> : isDoorPic(x.place) ? <DoorPic x={PICS.x} y={y} w={PICS.w} h={416} what={x.place} f={f} /> : isBankPic(x.place) ? <BankPic x={PICS.x} y={y} w={PICS.w} h={416} what={x.place} t={f - x.at} /> : isKeyPic(x.place) ? <KeyPic x={PICS.x} y={y} w={PICS.w} h={416} what={x.place} t={f - x.at} /> : isCakePic(x.place) ? <CakePic x={PICS.x} y={y} w={PICS.w} h={416} what={x.place} t={f - x.at} /> : isExamplePic(x.place) ? <ExamplePic x={PICS.x} y={y} w={PICS.w} h={416} what={x.place} t={f - x.at} /> : isFormPic(x.place) ? <FormPic x={PICS.x} y={y} w={PICS.w} h={416} what={x.place} t={f - x.at} /> : isSessionPic(x.place) ? <SessionPic x={PICS.x} y={y} w={PICS.w} h={416} what={x.place} t={f - x.at} /> : isGroundPic(x.place) ? <GroundPic x={PICS.x} y={y} w={PICS.w} h={416} what={x.place} t={f - x.at} /> : isSearchPic(x.place) ? <SearchPic x={PICS.x} y={y} w={PICS.w} h={416} what={x.place} t={f - x.at} /> : isToolPic(x.place) ? <ToolPic x={PICS.x} y={y} w={PICS.w} h={416} what={x.place} t={f - x.at} /> : isSwitchPic(x.place) ? <SwitchPic x={PICS.x} y={y} w={PICS.w} h={416} what={x.place} t={f - x.at} /> : isPlugPic(x.place) ? <PlugPic x={PICS.x} y={y} w={PICS.w} h={416} what={x.place} t={f - x.at} /> : isSkillPic(x.place) ? <SkillPic x={PICS.x} y={y} w={PICS.w} h={416} what={x.place} t={f - x.at} /> : <PlaceArt place={x.place} x={PICS.x + (PICS.w - PLACE_W[x.place] * s) / 2} y={y + 414} s={s} lit={1} open={x.place === 'gate' ? ramp(f, x.at + 8, 22, EASE.smooth) : 0} bad={x.place === 'meter' ? 1 : 0} t={f / 30} />}{x.text && <SvgText x={PICS.x + PICS.w / 2} y={y + PICS.h - 40} size={PICS.size} weight={700} fill={c.ink} halo={false}>{x.text}</SvgText>}</g>; }; return (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}><defs><clipPath id="codePic"><rect x={PICS.x} y={y} width={PICS.w} height={PICS.h} rx={26} /></clipPath></defs><g opacity={panel}><rect x={PICS.x} y={y} width={PICS.w} height={PICS.h} rx={26} fill={c.bg[2]} stroke={c.structure} strokeWidth={4} /><g clipPath="url(#codePic)"><path d={`M ${PICS.x} ${y + 416} h ${PICS.w}`} stroke={c.structure} strokeWidth={6} />{prev && one(prev, 1 - k, -90 * k)}{q && one(q, k, 90 * (1 - k))}</g></g></svg>); })()}
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
