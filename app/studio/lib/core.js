/* IQurious lecture engine: shared constants, easing, colour and deterministic noise.
   Colour stays rare and always means the same thing (the brand rule):
     blue = the thing you follow   orange = change (distance travelled, rates)
     green = accumulation          red = force (unused in this chapter)
   Nothing here touches the DOM, so Node can import the blocks to read their narration. */

export const W = 1920, H = 1080;
export const TAU = Math.PI * 2, PI = Math.PI;

export const INK = '#1D1D1F', MUTE = '#8E8E93', GREY = '#C7C7CC', FAINT = '#ECECF0', LYR = '#BDBDC2', PAPER = '#FFFFFF';
export const C = { blue: '#3D6FF2', orange: '#F2921D', green: '#1FAF6E', red: '#EC4565', ink: INK, mute: MUTE, grey: GREY };

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, u) => a + (b - a) * u;
export const inv = (a, b, v) => (b === a ? 0 : (v - a) / (b - a));
export const remap = (v, a, b, c, d) => lerp(c, d, clamp(inv(a, b, v)));

/* easing: u in [0,1] */
export const ease = u => { u = clamp(u); return u * u * (3 - 2 * u); };
export const eo = u => 1 - Math.pow(1 - clamp(u), 3);            // cubic out
export const eo5 = u => 1 - Math.pow(1 - clamp(u), 5);           // quint out: fast start, long settle
export const ei = u => Math.pow(clamp(u), 3);
export const eio = u => { u = clamp(u); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const eio5 = u => { u = clamp(u); return u < .5 ? 16 * u ** 5 : 1 - Math.pow(-2 * u + 2, 5) / 2; };
export const expo = u => { u = clamp(u); return u === 1 ? 1 : 1 - Math.pow(2, -10 * u); };
export const back = (u, s = 1.6) => { u = clamp(u); const c3 = s + 1; return 1 + c3 * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2); };
// damped spring from 0 to 1 (overshoots, then settles); k = stiffness in oscillations, z = damping
export const spring = (u, k = 2.2, z = 5.5) => { if (u <= 0) return 0; if (u >= 1.6) return 1; return 1 - Math.exp(-z * u) * Math.cos(TAU * k * u * 0.5); };
export const pulse = (u) => { u = clamp(u); return Math.sin(PI * u); };          // 0 → 1 → 0
export const step = (u, n) => Math.floor(clamp(u) * n) / n;

/* colour */
const hexRGB = hex => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
export const tint = (hex, a) => { const [r, g, b] = hexRGB(hex); return `rgba(${r},${g},${b},${a})`; };
export const mix = (h1, h2, u) => {
  const a = hexRGB(h1), b = hexRGB(h2); u = clamp(u);
  return `rgb(${Math.round(lerp(a[0], b[0], u))},${Math.round(lerp(a[1], b[1], u))},${Math.round(lerp(a[2], b[2], u))})`;
};
export const ink = a => `rgba(29,29,31,${a})`;
export const rgbOf = hexRGB;

/* deterministic random */
export const rng = seed => { let s = (seed >>> 0) % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
export const hash1 = n => { let x = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return x - Math.floor(x); };
export const hash2 = (a, b) => { let x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123; return x - Math.floor(x); };
export const gauss = r => { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); };

/* simplex noise 2D/3D (Stefan Gustavson, public domain), seeded permutation */
const grad3 = [[1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0], [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1], [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1]];
const perm = new Uint8Array(512), permMod12 = new Uint8Array(512);
(() => { const p = new Uint8Array(256); for (let i = 0; i < 256; i++) p[i] = i; const r = rng(1337); for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) { perm[i] = p[i & 255]; permMod12[i] = perm[i] % 12; } })();
const F2 = .5 * (Math.sqrt(3) - 1), G2 = (3 - Math.sqrt(3)) / 6;
export function noise2(xin, yin) {
  let n0 = 0, n1 = 0, n2 = 0;
  const s = (xin + yin) * F2, i = Math.floor(xin + s), j = Math.floor(yin + s), t = (i + j) * G2;
  const x0 = xin - (i - t), y0 = yin - (j - t);
  const i1 = x0 > y0 ? 1 : 0, j1 = x0 > y0 ? 0 : 1;
  const x1 = x0 - i1 + G2, y1 = y0 - j1 + G2, x2 = x0 - 1 + 2 * G2, y2 = y0 - 1 + 2 * G2;
  const ii = i & 255, jj = j & 255;
  let t0 = .5 - x0 * x0 - y0 * y0; if (t0 >= 0) { const g = grad3[permMod12[ii + perm[jj]]]; t0 *= t0; n0 = t0 * t0 * (g[0] * x0 + g[1] * y0); }
  let t1 = .5 - x1 * x1 - y1 * y1; if (t1 >= 0) { const g = grad3[permMod12[ii + i1 + perm[jj + j1]]]; t1 *= t1; n1 = t1 * t1 * (g[0] * x1 + g[1] * y1); }
  let t2 = .5 - x2 * x2 - y2 * y2; if (t2 >= 0) { const g = grad3[permMod12[ii + 1 + perm[jj + 1]]]; t2 *= t2; n2 = t2 * t2 * (g[0] * x2 + g[1] * y2); }
  return 70 * (n0 + n1 + n2);
}
const F3 = 1 / 3, G3 = 1 / 6;
export function noise3(xin, yin, zin) {
  let n0, n1, n2, n3;
  const s = (xin + yin + zin) * F3, i = Math.floor(xin + s), j = Math.floor(yin + s), k = Math.floor(zin + s);
  const t = (i + j + k) * G3, x0 = xin - (i - t), y0 = yin - (j - t), z0 = zin - (k - t);
  let i1, j1, k1, i2, j2, k2;
  if (x0 >= y0) { if (y0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 1; k2 = 0; } else if (x0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 0; k2 = 1; } else { i1 = 0; j1 = 0; k1 = 1; i2 = 1; j2 = 0; k2 = 1; } }
  else { if (y0 < z0) { i1 = 0; j1 = 0; k1 = 1; i2 = 0; j2 = 1; k2 = 1; } else if (x0 < z0) { i1 = 0; j1 = 1; k1 = 0; i2 = 0; j2 = 1; k2 = 1; } else { i1 = 0; j1 = 1; k1 = 0; i2 = 1; j2 = 1; k2 = 0; } }
  const x1 = x0 - i1 + G3, y1 = y0 - j1 + G3, z1 = z0 - k1 + G3, x2 = x0 - i2 + 2 * G3, y2 = y0 - j2 + 2 * G3, z2 = z0 - k2 + 2 * G3, x3 = x0 - 1 + 3 * G3, y3 = y0 - 1 + 3 * G3, z3 = z0 - 1 + 3 * G3;
  const ii = i & 255, jj = j & 255, kk = k & 255;
  let t0 = .6 - x0 * x0 - y0 * y0 - z0 * z0; if (t0 < 0) n0 = 0; else { const g = grad3[permMod12[ii + perm[jj + perm[kk]]]]; t0 *= t0; n0 = t0 * t0 * (g[0] * x0 + g[1] * y0 + g[2] * z0); }
  let t1 = .6 - x1 * x1 - y1 * y1 - z1 * z1; if (t1 < 0) n1 = 0; else { const g = grad3[permMod12[ii + i1 + perm[jj + j1 + perm[kk + k1]]]]; t1 *= t1; n1 = t1 * t1 * (g[0] * x1 + g[1] * y1 + g[2] * z1); }
  let t2 = .6 - x2 * x2 - y2 * y2 - z2 * z2; if (t2 < 0) n2 = 0; else { const g = grad3[permMod12[ii + i2 + perm[jj + j2 + perm[kk + k2]]]]; t2 *= t2; n2 = t2 * t2 * (g[0] * x2 + g[1] * y2 + g[2] * z2); }
  let t3 = .6 - x3 * x3 - y3 * y3 - z3 * z3; if (t3 < 0) n3 = 0; else { const g = grad3[permMod12[ii + 1 + perm[jj + 1 + perm[kk + 1]]]]; t3 *= t3; n3 = t3 * t3 * (g[0] * x3 + g[1] * y3 + g[2] * z3); }
  return 32 * (n0 + n1 + n2 + n3);
}
export const fbm2 = (x, y, oct = 3) => { let a = 0, f = 1, s = 0, m = 0; for (let i = 0; i < oct; i++) { a += noise2(x * f, y * f) / f; m += 1 / f; f *= 2; } return a / m; };
// curl of a noise potential: a divergence-free drift for dust (x, y in noise units, z = time)
export function curl(x, y, z) {
  const e = .01;
  const a = noise3(x, y + e, z), b = noise3(x, y - e, z), c = noise3(x + e, y, z), d = noise3(x - e, y, z);
  return [(a - b) / (2 * e), -(c - d) / (2 * e)];
}

/* small helpers for math */
export const fmt = (v, d = 2) => (Math.abs(v) < 1e-9 ? 0 : v).toFixed(d).replace(/\.?0+$/, '');
export const angWrap = a => ((a % TAU) + TAU) % TAU;

/* render scale: the design space is always 1920 × 1080; the encoder may draw it at 2× (4K) or 4/3 (1440p) */
export const RENDER = { scale: 1 };
