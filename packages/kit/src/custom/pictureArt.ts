// Pictures as lists of simple shapes in a square of 1 × 1 (lesson 2.5). The same list is drawn as sharp lines AND measured pixel by pixel, so "the same picture with 140 pixels" is calculated, never faked.
// No React. Colours are names; the component gives the table.
export type P2 = readonly [number, number];
export type Shape = { k: 'ell'; x: number; y: number; rx: number; ry: number; c: string } | { k: 'poly'; p: P2[]; c: string } | { k: 'line'; p: P2[]; w: number; c: string };
export type Art = { id: string; shapes: Shape[] };

const poly = (c: string, ...p: P2[]): Shape => ({ k: 'poly', p, c });
const line = (c: string, w: number, ...p: P2[]): Shape => ({ k: 'line', p, w, c });
const ell = (c: string, x: number, y: number, rx: number, ry = rx): Shape => ({ k: 'ell', x, y, rx, ry, c });
const rect = (c: string, x: number, y: number, w: number, h: number): Shape => poly(c, [x, y], [x + w, y], [x + w, y + h], [x, y + h]);
/** points on an ellipse; angles in degrees, 0 = right, 90 = down */
const arc = (x: number, y: number, rx: number, ry: number, a: number, b: number, n = 36): P2[] => Array.from({ length: n + 1 }, (_, i) => { const t = ((a + ((b - a) * i) / n) * Math.PI) / 180; return [x + rx * Math.cos(t), y + ry * Math.sin(t)] as const; });

// ── printed signs, as strokes in a box of 0.6 × 1 ────────────────────────────────────────────────────────
const G: Record<string, P2[][]> = {
  '0': [arc(0.3, 0.5, 0.27, 0.48, 0, 360)], '1': [[[0.1, 0.22], [0.34, 0], [0.34, 1]]], '2': [[...arc(0.3, 0.28, 0.26, 0.27, 195, 395), [0.03, 1], [0.57, 1]]],
  '3': [arc(0.27, 0.26, 0.24, 0.24, 205, 450), arc(0.27, 0.74, 0.28, 0.25, 270, 515)], '4': [[[0.43, 1], [0.43, 0], [0.02, 0.7], [0.58, 0.7]]],
  '5': [[[0.52, 0], [0.12, 0], [0.08, 0.44], ...arc(0.28, 0.68, 0.28, 0.31, 235, 510)]], '6': [arc(0.3, 0.7, 0.27, 0.28, 0, 360), [[0.46, 0.02], [0.14, 0.36], [0.04, 0.68]]], '7': [[[0.03, 0], [0.57, 0], [0.2, 1]]],
  '8': [arc(0.3, 0.25, 0.22, 0.24, 0, 360), arc(0.3, 0.74, 0.27, 0.25, 0, 360)], '9': [arc(0.3, 0.3, 0.27, 0.28, 0, 360), [[0.56, 0.32], [0.46, 0.64], [0.14, 0.98]]],
  '.': [[[0.09, 0.96], [0.1, 0.97]]], T: [[[0, 0], [0.6, 0]], [[0.3, 0], [0.3, 1]]], O: [arc(0.3, 0.5, 0.29, 0.5, 0, 360)], A: [[[0, 1], [0.3, 0], [0.6, 1]], [[0.1, 0.66], [0.5, 0.66]]], L: [[[0.05, 0], [0.05, 1], [0.55, 1]]],
  C: [arc(0.32, 0.5, 0.29, 0.5, 45, 315)], F: [[[0.06, 1], [0.06, 0], [0.56, 0]], [[0.06, 0.48], [0.46, 0.48]]], E: [[[0.56, 0], [0.06, 0], [0.06, 1], [0.56, 1]], [[0.06, 0.48], [0.48, 0.48]]],
};
const adv = (ch: string) => (ch === '.' ? 0.34 : ch === ' ' ? 0.5 : 0.82);
export const signWidth = (t: string, h: number) => [...t].reduce((a, ch) => a + adv(ch), 0) * h - 0.2 * h;
export const canPrint = (t: string) => [...t].every((ch) => ch === ' ' || G[ch] !== undefined);
export const signs = (t: string, x: number, y: number, h: number, w: number, c = 'dark'): Shape[] => { const out: Shape[] = []; let at = x; for (const ch of t) { for (const s of G[ch] ?? []) out.push(line(c, w, ...s.map(([a, b]) => [at + a * h, y + b * h] as const))); at += adv(ch) * h; } return out; };

// ── the pictures ─────────────────────────────────────────────────────────────────────────────────────────
/** where the total stands on the receipt: the lens looks there */
export const TOTAL = { x: 0.7, y: 0.56, h: 0.043, w: 0.0068 } as const;
export const RECEIPT_PAPER = { x: 0.26, y: 0.05, w: 0.48, h: 0.9 } as const;
export const totalBox = (total: string) => { const w = signWidth(total, TOTAL.h); return { x: TOTAL.x - w, y: TOTAL.y, w, h: TOTAL.h }; };
export const receiptArt = (total: string, head = 'COFFEE'): Art => {
  const R = RECEIPT_PAPER, l = R.x + 0.04, r = TOTAL.x, zig: P2[] = Array.from({ length: 17 }, (_, i) => [R.x + R.w - (R.w * i) / 16, R.y + R.h - (i % 2 ? 0.02 : 0)] as const);
  const bars = [[0.17, 0.05], [0.22, 0.06], [0.13, 0.045]] as const, code = [3, 1, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1]; let bx = l;
  return { id: `receipt-${total}-${head}`, shapes: [
    rect('desk', 0, 0, 1, 1), line('desk2', 0.012, [0, 0.33], [1, 0.33]), line('desk2', 0.012, [0, 0.71], [1, 0.71]), ell('cup', 0.9, 0.17, 0.145), ell('cup2', 0.9, 0.17, 0.112), ell('coffee', 0.9, 0.17, 0.095), line('cup', 0.022, ...arc(0.9, 0.33, 0.045, 0.055, -20, 200)),
    poly('paper', [R.x, R.y], [R.x + R.w, R.y], ...zig), ...signs(head, 0.5 - signWidth(head, 0.05) / 2, 0.115, 0.05, 0.009), line('faint', 0.005, [l, 0.21], [r, 0.21]),
    ...bars.flatMap(([w, v], i): Shape[] => [line('grey', 0.013, [l, 0.27 + i * 0.065], [l + w, 0.27 + i * 0.065]), line('grey', 0.013, [r - v, 0.27 + i * 0.065], [r, 0.27 + i * 0.065])]), line('dark', 0.005, [l, 0.49], [r, 0.49]),
    ...signs('TOTAL', l, TOTAL.y, TOTAL.h, TOTAL.w), ...signs(total, totalBox(total).x, TOTAL.y, TOTAL.h, TOTAL.w), line('faint', 0.005, [l, 0.67], [r, 0.67]),
    ...code.flatMap((w): Shape[] => { const x = bx; bx += w * 0.0052 + 0.0063; return x < r - 0.01 ? [rect('dark', x, 0.735, w * 0.0052, 0.1)] : []; }), line('grey', 0.01, [0.42, 0.88], [0.58, 0.88]),
  ] };
};
/** an old letter: words as one line of ink, like joined-up handwriting */
export const LETTER = { rows: 9, top: 0.25, step: 0.069, left: 0.2 } as const;
const words = (row: number): number[] => [[0.13, 0.09, 0.17, 0.1], [0.08, 0.16, 0.12, 0.13], [0.15, 0.07, 0.11, 0.16], [0.1, 0.18, 0.08, 0.11], [0.17, 0.11, 0.14], [0.07, 0.13, 0.1, 0.17], [0.14, 0.16, 0.09, 0.08], [0.11, 0.08, 0.17, 0.12], [0.16, 0.12]][row % 9];
const script = (x: number, y: number, w: number, h: number, seed: number, c: string, t: number): Shape => { const n = Math.max(8, Math.round((w / h) * 26)); return line(c, t, ...Array.from({ length: n + 1 }, (_, i): P2 => { const u = i / n, s = u * (w / h) * 6.6 + seed, tall = Math.sin(s * 0.53 + seed * 2.1) > 0.55 ? 1.8 : 1; return [x + u * w + 0.2 * h * Math.cos(s), y - h * 0.5 * (1 + Math.sin(s)) * tall]; })); };
export const letterArt = (): Art => ({ id: 'letter', shapes: [
  rect('desk', 0, 0, 1, 1), line('desk2', 0.012, [0, 0.33], [1, 0.33]), line('desk2', 0.012, [0, 0.71], [1, 0.71]), poly('old', [0.12, 0.045], [0.5, 0.055], [0.885, 0.04], [0.875, 0.5], [0.89, 0.955], [0.47, 0.945], [0.115, 0.96], [0.125, 0.52]), line('fold', 0.005, [0.12, 0.5], [0.88, 0.495]),
  script(0.2, 0.17, 0.24, 0.042, 1.3, 'inkblue', 0.007), ...Array.from({ length: LETTER.rows }, (_, r) => { let x: number = LETTER.left; return words(r).map((w, i) => { const s = script(x, LETTER.top + r * LETTER.step + 0.012, w, 0.024, r * 1.7 + i * 2.3, 'inkblue', 0.0052); x += w + 0.034; return s; }); }).flat(), script(0.55, 0.905, 0.2, 0.04, 4.1, 'inkblue', 0.007),
] });
export const LASH = { x: 0.37, y: 0.43, w: 0.27, h: 0.2 } as const;
/** a face for the mosaic: only light stone, blue, violet and teal */
export const faceArt = (): Art => {
  const eye = (x: number, d: 1 | -1): Shape[] => [poly('white', ...arc(x, 0.505, 0.082, 0.05, 180, 360), ...arc(x, 0.495, 0.082, 0.04, 0, 180)), ell('iris', x, 0.497, 0.037), ell('dark', x, 0.497, 0.018), line('dark', 0.013, ...arc(x, 0.505, 0.084, 0.052, 180, 360)), ...[-0.85, -0.45, 0, 0.45, 0.85].map((t) => line('dark', 0.0105, [x + 0.08 * t, 0.505 - 0.052 * Math.sqrt(1 - t * t * 0.85)], [x + 0.112 * t + 0.006 * d, 0.408 + 0.05 * t * t])), line('hair', 0.022, ...arc(x, 0.42, 0.1, 0.055, 200, 335))];
  return { id: 'face', shapes: [
    rect('wall', 0, 0, 1, 1), ...[0.46, 0.4].map((r, i) => ell(i ? 'wall' : 'halo', 0.5, 0.46, r)), poly('hair', ...arc(0.5, 0.46, 0.35, 0.39, 175, 365), [0.87, 0.95], [0.72, 1], [0.28, 1], [0.13, 0.95]), poly('shirt', [0.08, 1], [0.2, 0.93], [0.4, 0.88], [0.6, 0.88], [0.8, 0.93], [0.92, 1]), poly('skin2', [0.4, 0.75], [0.6, 0.75], [0.62, 0.92], [0.5, 0.965], [0.38, 0.92]), ell('skin', 0.5, 0.53, 0.272, 0.335),
    poly('hair', [0.22, 0.5], ...arc(0.5, 0.46, 0.3, 0.33, 190, 350), [0.78, 0.5], ...arc(0.5, 0.5, 0.262, 0.265, -4, -176)), ell('blush', 0.315, 0.635, 0.05, 0.034), ell('blush', 0.685, 0.635, 0.05, 0.034), ...eye(0.375, -1), ...eye(0.625, 1), line('skin2', 0.016, [0.51, 0.5], [0.535, 0.635], [0.485, 0.65]), poly('lip', ...arc(0.5, 0.735, 0.085, 0.036, 180, 360), ...arc(0.5, 0.735, 0.085, 0.045, 0, 180)), line('lip2', 0.009, [0.415, 0.735], [0.46, 0.742], [0.5, 0.737], [0.54, 0.742], [0.585, 0.735]),
  ] };
};

// ── measuring ────────────────────────────────────────────────────────────────────────────────────────────
const inside = (p: P2[], x: number, y: number) => { let on = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) on = !on; } return on; };
const near = (a: P2, b: P2, x: number, y: number) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l)) : 0; return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); };
export type Cells = { n: number; /** colour of every square, row by row */ hex: string[] };
const memo = new Map<string, Cells>();
/** the picture with n × n squares: every square gets the average colour of what lies under it. `steps` = colour levels, so equal squares can be drawn together */
export const measure = (art: Art, n: number, table: Record<string, string>, steps = 60): Cells => {
  const key = `${art.id}|${n}|${steps}|${Object.values(table).join('')}`, old = memo.get(key); if (old) return old;
  const ss = n >= 100 ? 4 : n >= 40 ? 6 : 24, N = n * ss, buf = new Uint8Array(N * N), names = [...new Set(art.shapes.map((s) => s.c))], rgb = names.map((c) => { const v = parseInt((table[c] ?? '#ff00ff').slice(1), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; });
  const fill = (x0: number, y0: number, x1: number, y1: number, col: number, hit: (x: number, y: number) => boolean) => { for (let j = Math.max(0, Math.floor(y0 * N)); j < Math.min(N, Math.ceil(y1 * N) + 1); j++) for (let i = Math.max(0, Math.floor(x0 * N)); i < Math.min(N, Math.ceil(x1 * N) + 1); i++) if (hit((i + 0.5) / N, (j + 0.5) / N)) buf[j * N + i] = col; };
  for (const s of art.shapes) {
    const col = names.indexOf(s.c);
    if (s.k === 'ell') fill(s.x - s.rx, s.y - s.ry, s.x + s.rx, s.y + s.ry, col, (x, y) => ((x - s.x) / s.rx) ** 2 + ((y - s.y) / s.ry) ** 2 <= 1);
    else if (s.k === 'poly') { const xs = s.p.map((p) => p[0]), ys = s.p.map((p) => p[1]); fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), col, (x, y) => inside(s.p, x, y)); }
    else for (let i = 1; i < s.p.length; i++) { const a = s.p[i - 1], b = s.p[i], h = s.w / 2; fill(Math.min(a[0], b[0]) - h, Math.min(a[1], b[1]) - h, Math.max(a[0], b[0]) + h, Math.max(a[1], b[1]) + h, col, (x, y) => near(a, b, x, y) <= h); }
  }
  const q = (v: number) => Math.round((Math.round((v / 255) * steps) / steps) * 255), hex: string[] = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { let R = 0, B = 0, Gn = 0; for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) { const t = rgb[buf[(r * ss + j) * N + c * ss + i]]; R += t[0]; Gn += t[1]; B += t[2]; } const k = ss * ss; hex.push(`#${[R / k, Gn / k, B / k].map((v) => q(v).toString(16).padStart(2, '0')).join('')}`); }
  const out = { n, hex }; memo.set(key, out); return out;
};
/** one path for each colour. `gap` 0..1 = the joint between two squares (0 = none, squares next to each other become one); `show` = only these squares */
export const cellPaths = (m: Cells, size: number, gap = 0, show?: (col: number, row: number) => boolean): Array<{ c: string; d: string }> => {
  const by = new Map<string, string[]>(), s = size / m.n, g = (gap * s) / 2, z = (v: number) => +v.toFixed(2);
  for (let r = 0; r < m.n; r++) for (let c = 0; c < m.n; c++) {
    if (show && !show(c, r)) continue; const h = m.hex[r * m.n + c]; let e = c;
    if (!gap) while (e + 1 < m.n && m.hex[r * m.n + e + 1] === h && (!show || show(e + 1, r))) e++;
    const list = by.get(h) ?? []; list.push(`M${z(c * s + g)} ${z(r * s + g)}h${z((e - c + 1) * s - 2 * g + (gap ? 0 : 0.4))}v${z(s - 2 * g + (gap ? 0 : 0.4))}h${-z((e - c + 1) * s - 2 * g + (gap ? 0 : 0.4))}z`); by.set(h, list); c = e;
  }
  return [...by].map(([c, d]) => ({ c, d: d.join('') }));
};
/** the part of a picture that lies in the box, as a picture of its own */
export const cropArt = (a: Art, id: string, x: number, y: number, side: number): Art => { const m = (p: P2): P2 => [(p[0] - x) / side, (p[1] - y) / side]; return { id: `${a.id}-${id}`, shapes: a.shapes.map((s) => { if (s.k === 'ell') { const [u, v] = m([s.x, s.y]); return { ...s, x: u, y: v, rx: s.rx / side, ry: s.ry / side }; } return s.k === 'line' ? { ...s, p: s.p.map(m), w: s.w / side } : { ...s, p: s.p.map(m) }; }) }; };
/** visual tokens: how many tiles of 28 × 28 pixels a picture needs (docs: ⌈w / 28⌉ × ⌈h / 28⌉) */
export const TILE = 28;
export const tilesOf = (px: number) => Math.ceil(px / TILE);
export const visualTokens = (w: number, h = w) => tilesOf(w) * tilesOf(h);
