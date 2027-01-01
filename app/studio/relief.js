/* Relief: gives any flat shape real volume, light and soft shadow, the way a medical illustrator would.
   Each shape is inflated once (a smooth surface that is zero on the outline), lit once, and kept as a small picture;
   after that a frame only pastes it, cut by the crisp outline. */
import { lab, rgb, parseC } from './look.js';
const SIDE = 300, clampi = (v, a, b) => v < a ? a : v > b ? b : v, mk = (w, h) => { if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const hash = (x, y) => { let n = (x * 374761393 + y * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };
const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 7, y * 2.1 + 3) * .3 + noise(x * 4.3 + 1, y * 4.3 + 9) * .15;

/* what each stuff does with light: gloss, sharpness of the gleam, soft sheen, bounce light, mottling, bump */
export const STUFF = {
  wet: { gloss: .5, sharp: 46, sheen: .16, bounce: .3, mott: .035, bump: .1 }, matte: { gloss: .05, sharp: 14, sheen: .1, bounce: .2, mott: .035, bump: .1 }, soft: { gloss: .12, sharp: 22, sheen: .12, bounce: .22, mott: .012, bump: 0 },
  metal: { gloss: .75, sharp: 60, sheen: .2, bounce: .35, mott: 0, bump: 0, band: .22 }, glass: { gloss: .8, sharp: 90, sheen: .2, bounce: .4, mott: 0, bump: 0 }, plain: { gloss: 0, sharp: 10, sheen: .05, bounce: .1, mott: 0, bump: 0 },
};
const WORD = { wet: /^(blood|vein|flesh|muscle|fat|nerve|cell|plasma|pink|rose)$/, matte: /^(bone|skin|wood|bark|leaf|grass|soil|sand|stone|rock|brick|concrete|cream|brown|snow)$/, metal: /^(steel|iron|brass|copper|silver)$/, glass: /^(glass|water|ice)$/ };
export const stuffOf = w => { for (const k in WORD) if (WORD[k].test(w)) return k; return 'soft'; };

/* from dark to light through the colour itself: shadows deepen and warm, lights lift */
const RAMPS = new Map();
function ramp(c) { let r = RAMPS.get(c); if (r) return r; const [L, a, b] = lab(parseC(c) || [128, 128, 128]), C = Math.hypot(a, b), warm = a > .04; r = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) { const t = i / 255; let l, k = 1, da = 0, db = 0; if (t < .6) { const d = 1 - t / .6, e = d * (.55 + .45 * d); l = L * (1 - .52 * e); k = 1 + (C > .03 ? .22 * d * (1 - d) * 2 - .18 * d * d : 0); if (warm) db = -.018 * d; else if (C < .05) { db = -.012 * d; da = .004 * d; } } else { const d = (t - .6) / .4; l = L + (1 - L) * .62 * d * (.5 + .5 * d) + .05 * d * (1 - L); k = 1 - .45 * d; db = .012 * d * (1 - d); }
    if (!warm && t < .6 && C > .03) k *= Math.pow(l / Math.max(.01, L), .75); const q = rgb([Math.min(1, l), a * k + da, b * k + db]); r[i * 3] = q[0]; r[i * 3 + 1] = q[1]; r[i * 3 + 2] = q[2]; }
  if (RAMPS.size > 400) RAMPS.clear(); RAMPS.set(c, r); return r; }

/* the inflated surface: solves  h'' = h/s2 - 1  inside, 0 outside, coarse grid first; its root is a true dome on a disc */
function inflate(M, w, h, s) {
  let H; if (Math.max(w, h) > 44) { const W = w + 1 >> 1, K = h + 1 >> 1, m = new Float32Array(W * K); for (let y = 0; y < K; y++) for (let x = 0; x < W; x++) { const a = Math.min(w - 1, 2 * x), b = Math.min(h - 1, 2 * y), a1 = Math.min(w - 1, a + 1), b1 = Math.min(h - 1, b + 1); m[y * W + x] = (M[b * w + a] + M[b * w + a1] + M[b1 * w + a] + M[b1 * w + a1]) / 4; } const c = inflate(m, W, K, s / 2); H = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = clampi((x - .5) / 2, 0, W - 1.001), v = clampi((y - .5) / 2, 0, K - 1.001), i = u | 0, j = v | 0, p = u - i, q = v - j, n = j * W + i, i1 = i + 1 < W ? 1 : 0, j1 = j + 1 < K ? W : 0; H[y * w + x] = M[y * w + x] > .5 ? 4 * ((c[n] * (1 - p) + c[n + i1] * p) * (1 - q) + (c[n + j1] * (1 - p) + c[n + j1 + i1] * p) * q) : 0; } } else H = new Float32Array(w * h);
  const it = Math.max(w, h) > 44 ? 14 : 90, k = 1 / (4 + 1 / (s * s)), om = Math.max(w, h) > 44 ? 1.2 : 1.6;
  for (let n = 0; n < it; n++) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (M[i] > .5) H[i] += om * ((H[i - 1] + H[i + 1] + H[i - w] + H[i + w] + 1) * k - H[i]); }
  return H;
}
function blur(A, w, h, r) { r = Math.max(1, Math.round(r)); const B = new Float32Array(A.length); for (let n = 0; n < 3; n++) { for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x <= r; x++) s += A[y * w + clampi(x, 0, w - 1)]; for (let x = 0; x < w; x++) { B[y * w + x] = s / (2 * r + 1); s += A[y * w + Math.min(w - 1, x + r + 1)] - A[y * w + Math.max(0, x - r)]; } } for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += B[clampi(y, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { A[y * w + x] = s / (2 * r + 1); s += B[Math.min(h - 1, y + r + 1) * w + x] - B[Math.max(0, y - r) * w + x]; } } } return A; }

/* b = bounds in sheet units, paint(g) fills the shape in black, o = { stuff, reach: how far in the rounding goes, sunk, fibre: angle, deep } */
export function makeRelief(b, paint, c, o = {}) {
  const bw = b[2] - b[0], bh = b[3] - b[1], q = Math.min((o.side || SIDE) / Math.max(bw, bh), o.fine || 9), pad = 3, w = Math.max(8, Math.ceil(bw * q) + pad * 2), h = Math.max(8, Math.ceil(bh * q) + pad * 2), cv = mk(w, h), g = cv.getContext('2d', { willReadFrequently: true });
  g.setTransform(q, 0, 0, q, pad - b[0] * q, pad - b[1] * q); g.fillStyle = '#000'; g.strokeStyle = '#000'; paint(g); g.setTransform(1, 0, 0, 1, 0, 0); const im = g.getImageData(0, 0, w, h), D = im.data, M = new Float32Array(w * h); for (let i = 0; i < M.length; i++) M[i] = D[i * 4 + 3] / 255;
  const S = STUFF[o.stuff] || STUFF.soft, reach = Math.max(1.5, (o.reach || 14) * q), H = inflate(M, w, h, reach), Z = new Float32Array(w * h); for (let i = 0; i < Z.length; i++) Z[i] = Math.sqrt(Math.max(0, H[i]) * 2); // a disc becomes a dome
  const R = ramp(c), sg = o.sunk ? -1 : 1, hx = -.32, hy = -.42, hz = .85, fb = o.fibre === undefined ? null : o.fibre * Math.PI / 180, cf = fb === null ? 0 : Math.cos(fb), sf = fb === null ? 0 : Math.sin(fb), N = o.seed || 0, deep = o.deep || 1, un = 1 / q;
  const bump = S.bump || fb !== null ? new Float32Array(w * h) : null; if (bump) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, X = x * un, Y = y * un; let v = S.bump * (fbm(X * .55 + N, Y * .55) - .5) * 2.4 * q; if (fb !== null) { const a = X * cf + Y * sf, e = -X * sf + Y * cf, wv = 1.6 * noise(a * .06 + N, e * .09); v += (fbm(a * .1 + N, (e + wv) * 1.15) - .5) * 1.5 * q * (o.grain ?? 1); } bump[i] = v; }
  const V = o.sunk ? blur(Float32Array.from(M), w, h, Math.max(1, 1.1 * q)) : null, vx = Math.round(1.3 * q), vy = Math.round(1.8 * q); // a hollow gets the shadow of its own rim
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, j = i * 4; if (M[i] <= .02) { D[j + 3] = 0; continue; }
    const l = x > 0 && M[i - 1] > .5 ? i - 1 : i, r = x < w - 1 && M[i + 1] > .5 ? i + 1 : i, u = y > 0 && M[i - w] > .5 ? i - w : i, d = y < h - 1 && M[i + w] > .5 ? i + w : i; let nx = -(Z[r] - Z[l]) / Math.max(1, r - l), ny = -(Z[d] - Z[u]) / Math.max(1, (d - u) / w); if (M[i] <= .5) { nx *= 2; ny *= 2; } nx *= sg * deep; ny *= sg * deep; let bx = nx, by = ny; if (bump) { bx -= (bump[r] - bump[l]) / Math.max(1, r - l) * .8; by -= (bump[d] - bump[u]) / Math.max(1, (d - u) / w) * .8; }
    const n = 1 / Math.sqrt(1 + bx * bx + by * by), X = bx * n, Y = by * n, zz = n; let k = .6 + (X * -.46 + Y * -.6) * .56 + (zz - 1) * .2; const bo = X * .62 + Y * .74; if (bo > .35) k += S.bounce * (bo - .35) * (o.sunk ? .3 : .75); if (S.band) k += S.band * (Math.sin((Y * 2.6 + X * 1.1) * 3.1) * .5) * (1 - zz * .6); if (V) k -= .4 * (1 - (y >= vy && x >= vx ? V[i - vy * w - vx] : 0)) + .16 * (1 - V[i]) * 2; if (S.mott) k += S.mott * (fbm(x * un * .22 + N + 40, y * un * .22) - .5) * 4;
    const sp = Math.max(0, X * hx + Y * hy + zz * hz), gl = S.gloss * Math.pow(sp / 1.001, S.sharp) * (1 - Math.pow(zz, 14) * .92) + S.sheen * Math.pow(sp, 6) * (1 - zz); const t = clampi((k + gl * .22) * 255 | 0, 0, 255) * 3, W = Math.min(.92, gl) * 255 * (o.sunk ? .5 : 1), f = 1 - W / 255; D[j] = R[t] * f + W; D[j + 1] = R[t + 1] * f + W; D[j + 2] = R[t + 2] * f + W * .985; D[j + 3] = 255; }
  // colour bleeds a little past the edge so the crisp cut never shows a hole
  for (let n = 0; n < 2; n++) { const A = new Uint8Array(w * h); for (let i = 0; i < A.length; i++) A[i] = D[i * 4 + 3]; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (A[i]) continue; const e = A[i - 1] ? i - 1 : A[i + 1] ? i + 1 : A[i - w] ? i - w : A[i + w] ? i + w : -1; if (e >= 0) { D[i * 4] = D[e * 4]; D[i * 4 + 1] = D[e * 4 + 1]; D[i * 4 + 2] = D[e * 4 + 2]; D[i * 4 + 3] = 255; } } }
  g.putImageData(im, 0, 0); const out = { cv, x: b[0] - pad / q, y: b[1] - pad / q, w: w / q, h: h / q, sh: null };
  if (o.shadow) { const f = Math.min(1, 90 / Math.max(w, h)), rd = Math.min(o.soft || 1.6, Math.max(bw, bh) * .12), m = Math.ceil(rd * 2.4 * q * f) + 2, sw = Math.ceil(w * f) + 2 * m, sh = Math.ceil(h * f) + 2 * m, A = new Float32Array(sw * sh); for (let y = 0; y < sh - 2 * m; y++) for (let x = 0; x < sw - 2 * m; x++) A[(y + m) * sw + x + m] = M[Math.min(h - 1, y / f | 0) * w + Math.min(w - 1, x / f | 0)]; blur(A, sw, sh, rd * q * f * .55); const s = mk(sw, sh), sx = s.getContext('2d'), I = sx.createImageData(sw, sh); for (let i = 0; i < A.length; i++) { I.data[i * 4] = 38; I.data[i * 4 + 1] = 18; I.data[i * 4 + 2] = 30; I.data[i * 4 + 3] = A[i] * 255 * o.shadow; } sx.putImageData(I, 0, 0); out.sh = { cv: s, x: out.x - m / (q * f) + rd * .22, y: out.y - m / (q * f) + rd * .5, w: sw / (q * f), h: sh / (q * f) }; }
  return out;
}
/* tubes and vessels: a stack of strokes from shadow to gleam, along the same ramp */
export const tones = (c, k = 9) => { const r = ramp(c), o = []; for (let i = 0; i < k; i++) { const t = Math.round(clampi(i / (k - 1), 0, 1) * 255) * 3; o.push('#' + [r[t], r[t + 1], r[t + 2]].map(v => v.toString(16).padStart(2, '0')).join('')); } return o; };
