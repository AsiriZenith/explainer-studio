// Node icons (stroke-only, 3px+ at 1080p). Shape + icon + text carry the node kind, never colour alone.
// client/cache/database glyphs follow technical-story-engine's ArchitectureNode NodeIcon; LB + server are new.
import React from 'react';
import type { NodeKind } from './types';

const S = { fill: 'none', strokeWidth: 3.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export const NodeIcon: React.FC<{ kind: NodeKind; color: string; size?: number }> = ({ kind, color, size = 40 }) => {
  const common = { width: size, height: size, viewBox: '0 0 48 48', 'aria-hidden': true } as const;
  if (kind === 'client') {
    // laptop
    return (
      <svg {...common}>
        <g {...S} stroke={color}>
          <rect x={9} y={11} width={30} height={20} rx={3} />
          <path d="M4 37 h40 M17 37 l2 -4 h10 l2 4" />
        </g>
      </svg>
    );
  }
  if (kind === 'loadBalancer') {
    // one stream in, split into three
    return (
      <svg {...common}>
        <g {...S} stroke={color}>
          <path d="M4 24 h12" />
          <path d="M16 24 C 24 24 24 10 32 10 h8 M16 24 h24 M16 24 C 24 24 24 38 32 38 h8" />
          <path d="M36 6 l4 4 -4 4 M36 20 l4 4 -4 4 M36 34 l4 4 -4 4" />
        </g>
      </svg>
    );
  }
  if (kind === 'server') {
    // two-unit rack with status LEDs
    return (
      <svg {...common}>
        <g {...S} stroke={color}>
          <rect x={7} y={8} width={34} height={13} rx={3} />
          <rect x={7} y={27} width={34} height={13} rx={3} />
          <path d="M13 14.5 h2 M13 33.5 h2 M22 14.5 h13 M22 33.5 h13" />
        </g>
      </svg>
    );
  }
  if (kind === 'database') {
    return (
      <svg {...common}>
        <g {...S} stroke={color}>
          <ellipse cx={24} cy={11} rx={16} ry={5} />
          <path d="M8 11 v26 c0 3 7 5 16 5 s16 -2 16 -5 V11 M8 24 c0 3 7 5 16 5 s16 -2 16 -5" />
        </g>
      </svg>
    );
  }
  // cache
  return (
    <svg {...common}>
      <g {...S} stroke={color}>
        {[9, 21, 33].map((y) => (
          <rect key={y} x={7} y={y} width={34} height={7} rx={3.5} />
        ))}
      </g>
    </svg>
  );
};
