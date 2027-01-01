/* Dust: the brand's motion material.
   Snap  — any raster breaks into grains along a patchy noise front and drifts away; the new frame waits underneath.
   In    — the same, run backwards: grains fly in and settle into the crisp drawing.
   Flow  — grains streaming along a path.
   Everything is a closed-form function of time, so a frame renders the same in the player and the encoder. */
import { W, H, TAU, INK, C, clamp, lerp, eo, ei, hash1, hash2, fbm2, noise2, rgbOf, RENDER } from './core.js';

const PAL = [INK, '#8E8E93', C.blue, C.orange, C.green, C.red].map(h => ({ hex: h, rgb: rgbOf(h) }));
const LEVELS = 6;

function classify(r, g, b) {
  // which palette ink, laid over white paper, best explains this pixel, and how much of it
  let best = -1, bestErr = 1e9, bestA = 0;
  for (let p = 0; p < PAL.length; p++) {
    const P = PAL[p].rgb; let sa = 0, n = 0, err = 0; const as = [];
    for (let c = 0; c < 3; c++) { const den = 255 - P[c]; if (den < 24) continue; const a = (255 - [r, g, b][c]) / den; as.push(a); sa += a; n++; }
    if (!n) continue;
    const a = sa / n; for (const v of as) err += (v - a) * (v - a);
    // the neutral inks explain grey pixels; penalise them for clearly coloured pixels
    if (a < -.05 || a > 1.25) continue;
    if (err < bestErr) { bestErr = err; best = p; bestA = a; }
  }
  return [best, clamp(bestA)];
}

export class Grains {
  /* src: a canvas (or OffscreenCanvas) holding the drawing on white or transparent paper.
     ox, oy: where its top-left sits on the frame. */
  constructor(src, o = {}) {
    this.src = src; this.ox = o.ox || 0; this.oy = o.oy || 0;
    const S = this.s = o.scale ?? RENDER.scale;          // raster pixels per design pixel
    this.pw = src.width; this.ph = src.height; this.w = this.pw / S; this.h = this.ph / S;
    this.seed = o.seed ?? 7; this.dur = o.dur ?? 1.1; this.life = o.life ?? 1.5;
    this.dir = o.dir || [.62, -.78]; this.speed = o.speed ?? 1;
    this.front = o.front || 'diag';
    const stride = o.stride ?? 2, cap = o.cap ?? 60000, ps = Math.max(1, Math.round(stride * S));
    const ctx = src.getContext('2d', { willReadFrequently: true });
    const img = ctx.getImageData(0, 0, this.pw, this.ph).data;
    const xs = [], ys = [], ks = [], bs = [];
    const transparent = o.transparent ?? false;
    for (let py = 0; py < this.ph; py += ps) for (let px = 0; px < this.pw; px += ps) {
      const i = (py * this.pw + px) * 4, x = px / S, y = py / S; let r = img[i], g = img[i + 1], b = img[i + 2]; const a = img[i + 3];
      if (a < 12) continue;
      if (transparent || a < 250) { const k = a / 255; r = 255 - (255 - r) * k; g = 255 - (255 - g) * k; b = 255 - (255 - b) * k; }
      if (Math.min(r, g, b) > 238) continue;
      const [p, amt] = classify(r, g, b);
      if (p < 0 || amt < .08) continue;
      xs.push(x + this.ox); ys.push(y + this.oy); ks.push(p); bs.push(amt);
    }
    // thin out evenly when there is too much ink
    let n = xs.length, keep = n > cap ? cap / n : 1;
    this.x = new Float32Array(Math.ceil(n * keep) + 1); this.y = new Float32Array(this.x.length);
    this.k = new Uint8Array(this.x.length); this.a = new Float32Array(this.x.length);
    this.b = new Float32Array(this.x.length); this.vx = new Float32Array(this.x.length); this.vy = new Float32Array(this.x.length);
    let m = 0;
    for (let i = 0; i < n; i++) {
      if (keep < 1 && hash1(i * 1.37 + this.seed) > keep) continue;
      if (m >= this.x.length) break;
      const X = xs[i], Y = ys[i];
      this.x[m] = X + (hash1(i * 3.3 + 1) - .5) * stride; this.y[m] = Y + (hash1(i * 5.1 + 2) - .5) * stride;
      this.k[m] = ks[i]; this.a[m] = bs[i] * Math.min(1.6, 1 / Math.max(keep, .2)) ;
      this.b[m] = this.frontAt(X, Y);
      // drift: the shared wind plus a curl-noise swirl sampled where the grain starts
      const sp = (90 + 220 * hash1(i * 7.9 + 3)) * this.speed;
      const n1 = noise2(X / 260 + this.seed, Y / 260), n2 = noise2(X / 260 - 31, Y / 260 + this.seed);
      this.vx[m] = this.dir[0] * sp + n1 * 160 * this.speed; this.vy[m] = this.dir[1] * sp + n2 * 160 * this.speed;
      m++;
    }
    this.n = m;
    // the front, on a coarse grid, for the mask that keeps the untouched part crisp
    this.cell = 8; this.gw = Math.ceil(this.w / this.cell) + 1; this.gh = Math.ceil(this.h / this.cell) + 1;
    this.grid = new Float32Array(this.gw * this.gh);
    for (let j = 0; j < this.gh; j++) for (let i = 0; i < this.gw; i++) this.grid[j * this.gw + i] = this.frontAt(this.ox + i * this.cell, this.oy + j * this.cell);
    this.mask = new OffscreenCanvas(this.gw, this.gh); this.mctx = this.mask.getContext('2d');
    this.mdata = this.mctx.createImageData(this.gw, this.gh);
    this.tmp = new OffscreenCanvas(this.pw, this.ph); this.tctx = this.tmp.getContext('2d');
  }
  // when the front reaches a point, as a fraction of the sweep (0 first, 1 last)
  frontAt(X, Y) {
    const nx = (X - this.ox) / Math.max(1, this.w), ny = (Y - this.oy) / Math.max(1, this.h);
    const patch = fbm2(X / 210 + this.seed * 3.1, Y / 210 - this.seed, 3);
    let s;
    if (this.front === 'left') s = nx * .78 + .3 * patch;
    else if (this.front === 'right') s = (1 - nx) * .78 + .3 * patch;
    else if (this.front === 'radial') s = Math.hypot(nx - .5, ny - .5) * 1.25 + .3 * patch;
    else s = (nx * .62 + (1 - ny) * .38) * .8 + .32 * patch;           // bottom-left to top-right, like the hero galaxy
    return clamp((s + .12) / 1.18);
  }
  _mask(phase) {
    // phase in [0,1]: the share of the sweep that has passed; untouched cells stay opaque
    const d = this.mdata.data, edge = .035;
    for (let i = 0; i < this.grid.length; i++) { const v = clamp((this.grid[i] - phase) / edge); d[i * 4 + 3] = v * 255; }
    this.mctx.putImageData(this.mdata, 0, 0);
  }
  _drawKept(g, phase, inverse = false) {
    if (!inverse ? phase <= 0 : phase >= 1) { g.drawImage(this.src, this.ox, this.oy, this.w, this.h); return; }
    if (!inverse ? phase >= 1 : phase <= 0) return;
    this._mask(phase);
    const t = this.tctx; t.globalCompositeOperation = 'copy'; t.drawImage(this.src, 0, 0);
    t.globalCompositeOperation = inverse ? 'destination-out' : 'destination-in';
    t.imageSmoothingEnabled = true; t.drawImage(this.mask, 0, 0, this.gw * this.cell * this.s, this.gh * this.cell * this.s);
    t.globalCompositeOperation = 'source-over';
    g.drawImage(this.tmp, this.ox, this.oy, this.w, this.h);
  }
  _grains(g, tau, rev) {
    // tau: seconds since the sweep began; rev: grains fly in instead of out
    const D = this.dur, L = this.life;
    const lists = []; for (let i = 0; i < PAL.length * LEVELS; i++) lists.push([]);
    for (let i = 0; i < this.n; i++) {
      // out: a grain is born when the front passes, then drifts for `life` seconds
      // in:  a grain lands when the front passes; until then it is still flying in
      const age = rev ? this.b[i] * D - tau : tau - this.b[i] * D;
      if (age <= 0 || age >= L) continue;
      const a = age / L;
      const e = Math.pow(a, 1.35) * L;
      const x = this.x[i] + this.vx[i] * e, y = this.y[i] + this.vy[i] * e - 30 * a * a;
      const al = this.a[i] * Math.pow(1 - a, 1.15);
      if (al <= .02) continue;
      const lv = Math.min(LEVELS - 1, Math.floor(al * LEVELS));
      lists[this.k[i] * LEVELS + lv].push(x, y, 2.2 - a * .9);
    }
    for (let p = 0; p < PAL.length; p++) for (let lv = 0; lv < LEVELS; lv++) {
      const L2 = lists[p * LEVELS + lv]; if (!L2.length) continue;
      g.fillStyle = PAL[p].hex; g.globalAlpha = (lv + .5) / LEVELS;
      g.beginPath(); for (let j = 0; j < L2.length; j += 3) { const s = L2[j + 2]; g.rect(L2[j] - s / 2, L2[j + 1] - s / 2, s, s); } g.fill();
    }
    g.globalAlpha = 1;
  }
  // the drawing breaks into dust; tau = seconds since the snap began
  out(g, tau) {
    if (tau <= 0) { g.drawImage(this.src, this.ox, this.oy, this.w, this.h); return; }
    if (tau >= this.dur + this.life) return;
    this._drawKept(g, tau / this.dur);
    this._grains(g, tau, false);
  }
  // dust flies in and settles into the drawing; tau = seconds since the gathering began (done at dur + life)
  in(g, tau) {
    const T = tau - this.life;          // the front starts once the first grains have had `life` seconds to arrive
    if (T >= this.dur) { g.drawImage(this.src, this.ox, this.oy, this.w, this.h); return; }
    if (T > 0) this._drawKept(g, T / this.dur, true);
    this._grains(g, T, true);
  }
  get total() { return this.dur + this.life; }
}

/* rasterise a drawing once and keep it: key → { canvas, grains }. Keys are scoped to the block being drawn. */
const RASTERS = new Map();
let SCOPE = '';
export function scope(id) { SCOPE = id || ''; }
export function raster(key, w, h, paint, o = {}) {
  key = SCOPE + ':' + key;
  let R = RASTERS.get(key);
  if (!R) {
    const S = RENDER.scale;
    const cv = new OffscreenCanvas(Math.ceil(w * S), Math.ceil(h * S)); const c = cv.getContext('2d', { willReadFrequently: true });
    c.setTransform(S, 0, 0, S, 0, 0); paint(c);
    R = { canvas: cv, grains: null, o };
    RASTERS.set(key, R);
  }
  return R;
}
export function grainsOf(key, w, h, paint, o = {}) {
  const R = raster(key, w, h, paint, o);
  if (!R.grains) R.grains = new Grains(R.canvas, { transparent: true, ...o });
  return R.grains;
}
export function clearRasters(id = '') { for (const k of [...RASTERS.keys()]) if (k.startsWith(id + ':') || !id) RASTERS.delete(k); }

/* grains streaming along a polyline (screen points); speed in path-fractions per second */
export function flow(g, pts, time, o = {}) {
  const n = o.n ?? 160, sp = o.speed ?? .25, spread = o.spread ?? 3, u = o.u ?? 1;
  if (pts.length < 2 || u <= 0) return;
  let total = 0; const cum = [0];
  for (let i = 1; i < pts.length; i++) { total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); cum.push(total); }
  g.fillStyle = (o.color && C[o.color]) || o.color || INK;
  let j = 1;
  const items = [];
  for (let i = 0; i < n; i++) items.push(((hash1(i * 2.7 + 3) + time * sp * (.7 + .6 * hash1(i * 9.3))) % 1));
  items.sort((a, b) => a - b);
  items.forEach((s, i) => {
    if (s > u) return;
    const d = s * total; while (j < cum.length - 1 && cum[j] < d) j++;
    const f = (d - cum[j - 1]) / Math.max(1e-6, cum[j] - cum[j - 1]);
    const x = lerp(pts[j - 1][0], pts[j][0], f), y = lerp(pts[j - 1][1], pts[j][1], f);
    const ox = (hash1(i * 4.1) - .5) * spread * 2, oy = (hash1(i * 6.7) - .5) * spread * 2;
    const sz = hash1(i * 8.3) < .8 ? 1.6 : 2.4;
    g.globalAlpha = (o.alpha ?? .7) * (.5 + .5 * hash1(i * 5.5));
    g.fillRect(x + ox - sz / 2, y + oy - sz / 2, sz, sz);
  });
  g.globalAlpha = 1;
}

/* a field of slow ambient dust (very sparse), for big empty moments */
export function ambient(g, time, o = {}) {
  const n = o.n ?? 500, x0 = o.x ?? 0, y0 = o.y ?? 0, w = o.w ?? W, h = o.h ?? H;
  g.fillStyle = (o.color && C[o.color]) || o.color || INK;
  for (let i = 0; i < n; i++) {
    const hx = hash1(i * 1.9 + 1), hy = hash1(i * 3.7 + 2), hs = hash1(i * 5.3 + 3);
    const x = x0 + ((hx * w + time * (6 + 10 * hs) + noise2(i, time * .05) * 30) % w + w) % w;
    const y = y0 + ((hy * h - time * (3 + 6 * hs) + noise2(time * .05, i) * 30) % h + h) % h;
    const s = hs < .85 ? 1.2 : 2;
    g.globalAlpha = (o.alpha ?? .22) * (.4 + .6 * hash1(i * 7.1));
    g.fillRect(x, y, s, s);
  }
  g.globalAlpha = 1;
}

/* ---------------- dots to dots ----------------
   The dots of one frame fly into the drawing of the next: every ink pixel of frame A becomes a grain,
   every grain lands on an ink pixel of frame B. Grains are paired along a Hilbert curve, so neighbours
   stay neighbours and the dust flows as one material rather than a swarm. */
function hilbertKey(x, y, n = 1024) {
  let d = 0;
  for (let s = n >> 1; s > 0; s >>= 1) {
    const rx = (x & s) > 0 ? 1 : 0, ry = (y & s) > 0 ? 1 : 0;
    d += s * s * ((3 * rx) ^ ry);
    if (ry === 0) { if (rx === 1) { x = s - 1 - x; y = s - 1 - y; } const t = x; x = y; y = t; }
  }
  return d;
}
function inkOf(src, stride, cap, seed, S = 1) {
  const w = src.width, h = src.height; stride = Math.max(1, Math.round(stride * S));
  const img = src.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
  const xs = [], ys = [], ks = [], as = [];
  for (let y = 0; y < h; y += stride) for (let x = 0; x < w; x += stride) {
    const i = (y * w + x) * 4; let r = img[i], g = img[i + 1], b = img[i + 2]; const a = img[i + 3];
    if (a < 12) continue;
    if (a < 250) { const k = a / 255; r = 255 - (255 - r) * k; g = 255 - (255 - g) * k; b = 255 - (255 - b) * k; }
    if (Math.min(r, g, b) > 238) continue;
    const [p, amt] = classify(r, g, b);
    if (p < 0 || amt < .08) continue;
    xs.push(x / S); ys.push(y / S); ks.push(p); as.push(amt);
  }
  let n = xs.length; const keep = n > cap ? cap / n : 1;
  const idx = [];
  for (let i = 0; i < n; i++) if (keep >= 1 || hash1(i * 1.37 + seed) < keep) idx.push(i);
  idx.sort((p, q) => hilbertKey(Math.round(xs[p]) >> 1, Math.round(ys[p]) >> 1) - hilbertKey(Math.round(xs[q]) >> 1, Math.round(ys[q]) >> 1));
  const m = idx.length, o = { n: m, x: new Float32Array(m), y: new Float32Array(m), k: new Uint8Array(m), a: new Float32Array(m) };
  idx.forEach((i, j) => { o.x[j] = xs[i] + (hash1(i * 3.1) - .5) * stride / S; o.y[j] = ys[i] + (hash1(i * 5.3) - .5) * stride / S; o.k[j] = ks[i]; o.a[j] = Math.min(1, as[i] * Math.min(1.8, 1 / Math.max(keep, .25))); });
  return o;
}
export class Morph {
  /* A, B: full frames (canvases). dur: seconds for the whole flight. */
  constructor(A, B, o = {}) {
    this.A = A; this.B = B; const S = this.s = o.scale ?? RENDER.scale; this.pw = A.width; this.ph = A.height; this.w = this.pw / S; this.h = this.ph / S;
    this.dur = o.dur ?? 1.15; this.seed = o.seed ?? 3;
    const cap = o.cap ?? 42000, stride = o.stride ?? 2;
    const a = inkOf(A, stride, cap, this.seed, S), b = inkOf(B, stride, cap, this.seed + 1, S);
    const M = Math.max(a.n, b.n);
    this.n = M;
    this.sx = new Float32Array(M); this.sy = new Float32Array(M); this.tx = new Float32Array(M); this.ty = new Float32Array(M);
    this.ka = new Uint8Array(M); this.kb = new Uint8Array(M); this.al = new Float32Array(M); this.bl = new Float32Array(M);
    this.dep = new Float32Array(M); this.arr = new Float32Array(M); this.cx = new Float32Array(M); this.cy = new Float32Array(M);
    const fr = (x, y) => clamp(((x / this.w) * .62 + (1 - y / this.h) * .38) * .78 + .3 * fbm2(x / 230 + this.seed, y / 230, 3) + .1);
    for (let k = 0; k < M; k++) {
      const h1 = hash1(k * 2.17 + 1), h2 = hash1(k * 4.91 + 2);
      if (a.n) { const i = Math.min(a.n - 1, Math.floor(k * a.n / M)); this.sx[k] = a.x[i]; this.sy[k] = a.y[i]; this.ka[k] = a.k[i]; this.al[k] = a.a[i]; }
      if (b.n) { const j = Math.min(b.n - 1, Math.floor(k * b.n / M)); this.tx[k] = b.x[j]; this.ty[k] = b.y[j]; this.kb[k] = b.k[j]; this.bl[k] = b.a[j]; }
      // a missing side: grains appear out of / vanish into a loose cloud near the other end
      if (!a.n) { this.sx[k] = this.tx[k] + (h1 - .5) * 500; this.sy[k] = this.ty[k] + (h2 - .5) * 300; this.ka[k] = this.kb[k]; this.al[k] = 0; }
      // more grains than the new drawing can take (at most ~3 per landing spot): the surplus drifts off as dust
      const surplus = b.n ? 1 - Math.min(1, 3 * b.n / Math.max(1, a.n)) : 1;
      if (!b.n || hash1(k * 7.31 + 5) < surplus) { this.tx[k] = this.sx[k] + (h1 - .3) * 520; this.ty[k] = this.sy[k] - (120 + h2 * 380); this.kb[k] = this.ka[k]; this.bl[k] = 0; }
      this.dep[k] = this.dur * (.28 * fr(this.sx[k], this.sy[k]) + .04 * h1);
      this.arr[k] = this.dur * (.6 + .36 * fr(this.tx[k], this.ty[k]) + .04 * h2);
      // a sideways swirl along the way, from curl noise at the midpoint
      const mx = (this.sx[k] + this.tx[k]) / 2, my = (this.sy[k] + this.ty[k]) / 2;
      const c = curlAt(mx / 300 + this.seed, my / 300);
      const d = Math.hypot(this.tx[k] - this.sx[k], this.ty[k] - this.sy[k]);
      const amp = Math.min(160, 30 + d * .22);
      this.cx[k] = c[0] * amp; this.cy[k] = c[1] * amp;
    }
    // masks on a coarse grid: where A still stands, where B has landed
    this.cell = 8; this.gw = Math.ceil(this.w / this.cell) + 1; this.gh = Math.ceil(this.h / this.cell) + 1;
    this.gd = new Float32Array(this.gw * this.gh); this.ga = new Float32Array(this.gw * this.gh);
    for (let j = 0; j < this.gh; j++) for (let i = 0; i < this.gw; i++) { const f = fr(i * this.cell, j * this.cell); this.gd[j * this.gw + i] = this.dur * .28 * f; this.ga[j * this.gw + i] = this.dur * (.6 + .36 * f); }
    this.mask = new OffscreenCanvas(this.gw, this.gh); this.mctx = this.mask.getContext('2d'); this.mdata = this.mctx.createImageData(this.gw, this.gh);
    this.tmp = new OffscreenCanvas(this.pw, this.ph); this.tctx = this.tmp.getContext('2d');
  }
  _layer(g, src, grid, t, keepBefore) {
    const d = this.mdata.data, edge = this.dur * .05;
    let any = false;
    for (let i = 0; i < grid.length; i++) { const v = keepBefore ? clamp((grid[i] - t) / edge) : clamp((t - grid[i]) / edge); d[i * 4 + 3] = v * 255; if (v > 0) any = true; }
    if (!any) return;
    this.mctx.putImageData(this.mdata, 0, 0);
    const c = this.tctx; c.globalCompositeOperation = 'copy'; c.drawImage(src, 0, 0);
    c.globalCompositeOperation = 'destination-in'; c.imageSmoothingEnabled = true; c.drawImage(this.mask, 0, 0, this.gw * this.cell * this.s, this.gh * this.cell * this.s);
    c.globalCompositeOperation = 'source-over';
    g.drawImage(this.tmp, 0, 0, this.w, this.h);
  }
  draw(g, t) {
    if (t >= this.dur) { g.drawImage(this.B, 0, 0, this.w, this.h); return; }
    g.fillStyle = '#fff'; g.fillRect(0, 0, this.w, this.h);
    this._layer(g, this.A, this.gd, t, true);       // A, where its grains have not left yet
    this._layer(g, this.B, this.ga, t, false);      // B, where its grains have landed
    const lists = []; for (let i = 0; i < PAL.length * LEVELS; i++) lists.push([]);
    for (let k = 0; k < this.n; k++) {
      const t0 = this.dep[k], t1 = this.arr[k];
      if (t <= t0 || t >= t1) continue;
      const u = (t - t0) / (t1 - t0), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, s = Math.sin(Math.PI * u);
      const x = this.sx[k] + (this.tx[k] - this.sx[k]) * e + this.cx[k] * s, y = this.sy[k] + (this.ty[k] - this.sy[k]) * e + this.cy[k] * s;
      const kk = u < .5 ? this.ka[k] : this.kb[k];
      const al = (u < .5 ? this.al[k] : this.bl[k]) * (.55 + .45 * Math.abs(1 - 2 * u));
      if (al <= .03) continue;
      const lv = Math.min(LEVELS - 1, Math.floor(al * LEVELS));
      lists[kk * LEVELS + lv].push(x, y, 1.5 + .9 * s);
    }
    for (let p = 0; p < PAL.length; p++) for (let lv = 0; lv < LEVELS; lv++) {
      const L = lists[p * LEVELS + lv]; if (!L.length) continue;
      g.fillStyle = PAL[p].hex; g.globalAlpha = (lv + .5) / LEVELS;
      g.beginPath(); for (let j = 0; j < L.length; j += 3) { const s = L[j + 2]; g.rect(L[j] - s / 2, L[j + 1] - s / 2, s, s); } g.fill();
    }
    g.globalAlpha = 1;
  }
}
function curlAt(x, y) { const e = .01; const a = noise2(x, y + e), b = noise2(x, y - e), c = noise2(x + e, y), d = noise2(x - e, y); return [(a - b) / (2 * e) * .5, -(c - d) / (2 * e) * .5]; }
