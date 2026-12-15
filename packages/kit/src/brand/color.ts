// hex colour mix (deterministic): k = 0 → a, k = 1 → b
export const mixHex = (a: string, b: string, k: number): string => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  const c = x.map((v, i) => Math.round(v + (y[i] - v) * Math.min(1, Math.max(0, k))));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
};
