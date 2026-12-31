// Shorts motion kit (TASK-040): big words that pop in word by word with a little overshoot, glow softly and leave with a quick slide.
// Words whose `at` is 0 or less are simply there on the first frame (a short starts inside its story).
import React from 'react';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { COLORS } from '../theme/tokens';
import { WORDS, kineticSizes, type KineticBlock, type WordBox } from './words';

export const KineticWords: React.FC<{ blocks: KineticBlock[]; f: number; box: WordBox; tones?: Record<string, string> }> = ({ blocks, f, box, tones = {} }) => (
  <>
    {blocks.map((b, bi) => {
      // (frames before 0 are the end of the loop: the first words are there too)
      if (f >= b.until || (b.lines[0].at > 0 && f < b.lines[0].at)) return null;
      const sizes = kineticSizes(b.lines, box), height = sizes.reduce((n, s) => n + s * WORDS.step, 0), leave = ramp(f, b.until - WORDS.out, WORDS.out, EASE.swift);
      return (
        <div key={bi} style={{ position: 'absolute', left: box.cx - box.width / 2, width: box.width, top: (box.top + box.bottom - height) / 2, opacity: 1 - leave, transform: `translateY(${(-44 * leave).toFixed(1)}px)`, filter: leave > 0 ? `blur(${(5 * leave).toFixed(1)}px)` : undefined }}>
          {b.lines.map((l, li) => (
            <div key={li} style={{ display: 'flex', justifyContent: 'center', gap: sizes[li] * 0.26, height: sizes[li] * WORDS.step, alignItems: 'center', whiteSpace: 'nowrap' }}>
              {l.text.split(' ').map((w, wi) => {
                const at = l.at + wi * WORDS.stagger, k = l.at <= 0 ? 1 : ramp(f, at, WORDS.in, EASE.overshoot), o = l.at <= 0 ? 1 : ramp(f, at, 5, EASE.out);
                const color = tones[l.tones?.[wi] ?? ''] ?? COLORS.ink, glow = 0.42 + 0.16 * Math.sin((f - at) / 11);
                return <span key={wi} style={{ display: 'inline-block', fontFamily: l.mono ? FONT.mono : FONT.sans, fontWeight: 800, fontSize: sizes[li], lineHeight: 1, letterSpacing: '-0.01em', color, opacity: o, transform: `translateY(${(40 * (1 - k)).toFixed(1)}px) scale(${(0.6 + 0.4 * k).toFixed(3)})`, textShadow: `0 0 ${(sizes[li] * 0.28).toFixed(0)}px ${alpha(color === COLORS.ink ? COLORS.teal : color, glow)}, 0 6px 18px ${alpha('#000000', 0.5)}` }}>{w}</span>;
              })}
            </div>
          ))}
        </div>
      );
    })}
  </>
);
