/* Deterministic randomness and value noise for the forest world. Everything the world builds is a
   pure function of region data and these seeds, so a tile rebuilt later looks exactly the same. */
export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** Park–Miller generator returning floats in [0, 1). */
export function rng(seed) {
  seed = Math.abs(Math.floor(seed)) % 2147483646 + 1;
  return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
}
/** A stable integer seed for a tile of a region. */
export const tileSeed = (seed, i, j) => (Math.imul(seed | 0, 73856093) ^ Math.imul(i + 4096, 19349663) ^ Math.imul(j + 4096, 83492791)) >>> 0;

export function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
/* The world asks for the same noise corners over and over (heights, habitats and colours of neighbouring spots), and a sine
   is slow: the values at whole numbers are kept in a table (one place per corner; a newcomer takes the place over). The
   answers are exactly those of `hash`. */
const BITS = 15, MASK = (1 << BITS) - 1, cornerX = new Int32Array(1 << BITS).fill(0x7fffffff), cornerY = new Int32Array(1 << BITS), cornerV = new Float64Array(1 << BITS);
function corner(xi, yi) {
  const k = (Math.imul(xi, 73856093) ^ Math.imul(yi, 19349663)) >>> 7 & MASK;
  if (cornerX[k] === xi && cornerY[k] === yi) return cornerV[k];
  const v = hash(xi, yi); cornerX[k] = xi; cornerY[k] = yi; cornerV[k] = v; return v;
}
export function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = corner(xi, yi), b = corner(xi + 1, yi), c = corner(xi, yi + 1), d = corner(xi + 1, yi + 1);
  const p = a + (b - a) * u, q = c + (d - c) * u; return p + (q - p) * v;
}
export const fbm = (x, y) => vnoise(x, y) * .55 + vnoise(x * 2.1 + 5, y * 2.1 + 9) * .3 + vnoise(x * 4.3 + 11, y * 4.3 + 3) * .15;

/** Nearest-sample lookup over a dense polyline (brook and trail splines), bucketed for speed. */
export function sampleIndex(points, cell = 4) {
  let i0 = Infinity, i1 = -Infinity, j0 = Infinity, j1 = -Infinity;
  for (const p of points) { const i = Math.floor(p.x / cell), j = Math.floor(p.z / cell); i0 = Math.min(i0, i); i1 = Math.max(i1, i); j0 = Math.min(j0, j); j1 = Math.max(j1, j); }
  // buckets in one flat list: those of bucket k are order[start[k]] … order[start[k + 1] - 1], in the polyline's order
  const N = points.length, W = i1 - i0 + 1, H = j1 - j0 + 1, start = new Int32Array(W * H + 1), order = new Int32Array(N), px = new Float64Array(N), pz = new Float64Array(N);
  const bucket = p => (Math.floor(p.x / cell) - i0) * H + Math.floor(p.z / cell) - j0;
  points.forEach((p, n) => { px[n] = p.x; pz[n] = p.z; start[bucket(p) + 1]++; });
  for (let k = 0; k < W * H; k++) start[k + 1] += start[k];
  { const at = start.slice(); points.forEach((p, n) => { order[at[bucket(p)]++] = n; }); }
  /** Nearest sample within `reach` buckets: {d, i, t}, written into `out` when given (no allocation). */
  return function nearest(x, z, reach = 3, out = {}) {
    const ci = Math.floor(x / cell), cj = Math.floor(z / cell);
    out.d = Infinity; out.i = 0; out.t = 0;
    // no bucket within reach: the polyline is far away
    if (ci + reach < i0 || ci - reach > i1 || cj + reach < j0 || cj - reach > j1) return out;
    let best = Infinity, bi = -1, stop = reach;
    for (let r = 0; r <= stop; r++) {
      if (bi >= 0 && stop > r) stop = r;   // after the first hit, scan one more ring and finish
      for (let i = Math.max(ci - r, i0), last = Math.min(ci + r, i1); i <= last; i++) {
        const rim = i === ci - r || i === ci + r, step = rim || !r ? 1 : 2 * r;   // inside the ring only its two ends
        for (let j = cj - r; j <= cj + r; j += step) {
          if (j < j0 || j > j1) continue;
          const k = (i - i0) * H + j - j0;
          for (let q = start[k], end = start[k + 1]; q < end; q++) { const n = order[q], dx = px[n] - x, dz = pz[n] - z, d = dx * dx + dz * dz; if (d < best) { best = d; bi = n; } }
        }
      }
    }
    if (bi >= 0) { out.d = Math.sqrt(best); out.i = bi; out.t = bi / (N - 1); }
    return out;
  };
}
