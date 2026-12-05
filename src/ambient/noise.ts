/** Cheap seeded value noise + fbm. */
const N = 256;
const table = new Float32Array(N * N);
(() => {
  let s = 1337;
  for (let i = 0; i < table.length; i++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    table[i] = s / 4294967296;
  }
})();

const sm = (t: number) => t * t * (3 - 2 * t);

export function vnoise(x: number, y: number): number {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = sm(x - ix), fy = sm(y - iy);
  const x0 = ix & 255, x1 = (ix + 1) & 255, y0 = (iy & 255) * N, y1 = ((iy + 1) & 255) * N;
  const a = table[y0 + x0], b = table[y0 + x1], c = table[y1 + x0], d = table[y1 + x1];
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

export function fbm(x: number, y: number, oct = 3): number {
  let v = 0, amp = 0.5, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) {
    v += vnoise(x * f, y * f) * amp;
    norm += amp; amp *= 0.5; f *= 2.03;
  }
  return v / norm;
}
