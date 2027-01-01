/* 3D for linear algebra: an orbit camera and thin drawing primitives. World is right-handed with z up.
   Everything is computed from time only (build the Space inside draw()). Every primitive takes u in [0,1].
   Labels are queued and painted last, with a paper halo, by S.labels(g). */
import { INK, MUTE, GREY, PAPER, clamp, lerp, eo, eio, back, tint } from './core.js';
import { line, arrow, knob, head, polyline } from './draw.js';
import { math, draw } from './type.js';

export const PAL = { blue: '#0B3D91', green: '#15803D', violet: '#7C3AED', coral: '#C96F4F', cyan: '#0E7490', ink: INK, mute: MUTE, grey: GREY, floor: '#D2D2DA', axis: '#8A8A93' };
const col = c => PAL[c] || c || INK;

/* vectors and 3×3 matrices (rows) */
export const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]),
  unit: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)],
  comb: (...terms) => terms.reduce((s, [k, v]) => [s[0] + k * v[0], s[1] + k * v[1], s[2] + k * v[2]], [0, 0, 0]),
};
export const I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
export const apply = (M, v) => M.map(r => V.dot(r, v));
// the straight path from matrix A to matrix B (u = 0 → 1): every point moves along a segment
export const lerpM = (A, B, u) => A.map((r, i) => V.lerp(r, B[i], u));

const RAD = Math.PI / 180, O = [0, 0, 0], EPS = 1e-6;
const LIGHT = V.unit([.5, .25, .83]);

export class Space {
  // yaw, pitch in degrees; scale = px per unit; (cx, cy) = screen place of `target`; persp = eye distance in units (0 = orthographic)
  constructor(o = {}) {
    this.base = { cx: 1300, cy: 560, scale: 110, yaw: 35, pitch: 22, persp: 22, target: O, ...o };
    this._labels = []; this._segs = [];
    this._set(this.base);
  }
  _set(s) {
    this.cam = s;
    const a = s.yaw * RAD, p = s.pitch * RAD;
    this.eye = [Math.cos(p) * Math.cos(a), Math.cos(p) * Math.sin(a), Math.sin(p)];
    this.right = [-Math.sin(a), Math.cos(a), 0];
    this.up = [-Math.sin(p) * Math.cos(a), -Math.sin(p) * Math.sin(a), Math.cos(p)];
  }
  // the camera for this frame. keys: [{ at: cue, dur, yaw, pitch, scale, cx, cy, target, persp }], each eased from where the camera is.
  // o.sway = degrees of a slow side-to-side turn, o.period = its seconds.
  view(T, keys = [], o = {}) {
    const s = { ...this.base };
    for (const k of keys) {
      const u = eio(clamp((T.t - T.c(k.at)) / (k.dur ?? 3)));
      if (u <= 0) continue;
      for (const n of ['yaw', 'pitch', 'scale', 'cx', 'cy']) if (k[n] !== undefined) s[n] = lerp(s[n], k[n], u);
      if (k.target) s.target = V.lerp(s.target, k.target, u);
      if (k.persp !== undefined) { const q = lerp(s.persp ? 1 / s.persp : 0, k.persp ? 1 / k.persp : 0, u); s.persp = q > EPS ? 1 / q : 0; }
    }
    if (o.sway) s.yaw += o.sway * Math.sin(T.t * 2 * Math.PI / (o.period ?? 22));
    this._set(s); this._labels = []; this._segs = [];
    return this;
  }
  depth(p) { return V.dot(V.sub(p, this.cam.target), this.eye); }          // larger = nearer
  P(p) {
    const s = this.cam, d = V.sub(p, s.target);
    const f = s.persp ? s.persp / Math.max(s.persp * .25, s.persp - V.dot(d, this.eye)) : 1;
    return [s.cx + s.scale * f * V.dot(d, this.right), s.cy - s.scale * f * V.dot(d, this.up)];
  }

  /* ---------- lines ---------- */
  seg(g, a, b, color = INK, w = 2, o = {}) {
    const A = this.P(a), B = this.P(b), u = o.u ?? 1;
    line(g, A[0], A[1], B[0], B[1], col(color), w, { u, dash: o.dash });
    if (w >= 1.7 && u > 0) this._stroke(A, [lerp(A[0], B[0], clamp(u)), lerp(A[1], B[1], clamp(u))]);
  }
  // the line p + t·d for t in [t0, t1], growing both ways from p
  line(g, p, d, o = {}) {
    const u = o.u ?? 1; if (u <= 0) return;
    const [t0, t1] = o.t || [-3, 3];
    const a = V.comb([1, p], [t0 * eo(u), d]), b = V.comb([1, p], [t1 * eo(u), d]);
    this.seg(g, a, b, o.color || INK, o.w ?? 3.5, { dash: o.dash });
    if (o.label && u > .8) { const B = this.P(b), A = this.P(a); this._queue(B, [B[0] - A[0], B[1] - A[1]], o.label, o, (u - .8) / .2); }
  }
  // a grid on the sheet from + s·U + t·W (whole-number steps by default); lines grow from the middle
  mesh(g, U, W, o = {}) {
    const u = o.u ?? 1; if (u <= 0) return;
    const [s0, s1] = o.s || [-3, 3], [t0, t1] = o.t || [-3, 3], step = o.step ?? 1, M = o.M || I3, from = o.from || O;
    const at = (s, t) => apply(M, V.comb([1, from], [s, U], [t, W]));
    const k = eo(u), sm = (s0 + s1) / 2, tm = (t0 + t1) / 2, c = o.color || 'floor', w = o.w ?? 1.4;
    for (let s = s0; s <= s1 + EPS; s += step) this.seg(g, at(s, lerp(tm, t0, k)), at(s, lerp(tm, t1, k)), c, w);
    for (let t = t0; t <= t1 + EPS; t += step) this.seg(g, at(lerp(sm, s0, k), t), at(lerp(sm, s1, k), t), c, w);
  }
  floor(g, o = {}) { const n = o.n ?? 3; this.mesh(g, [1, 0, 0], [0, 1, 0], { s: [-n, n], t: [-n, n], ...o }); }
  // the three axes from the origin. len: number or [x, y, z]; neg = length of the negative stubs
  axes(g, o = {}) {
    const u = o.u ?? 1; if (u <= 0) return;
    const len = Array.isArray(o.len) ? o.len : [o.len ?? 3.4, o.len ?? 3.4, o.len ?? 3.4], neg = o.neg ?? 0;
    const labels = o.labels === false ? [] : (o.labels || ['x', 'y', 'z']), c = col(o.color || 'axis'), O2 = this.P(O);
    len.forEach((L, i) => {
      const e = [0, 0, 0]; e[i] = L * eo(u);
      const B = this.P(e);
      if (neg) this.seg(g, O, V.mul(e, -neg / L), c, o.w ?? 1.8);
      line(g, O2[0], O2[1], B[0], B[1], c, o.w ?? 1.8); this._stroke(O2, B);
      const d = [B[0] - O2[0], B[1] - O2[1]], l = Math.hypot(...d);
      if (u > .6 && l > 20) head(g, B[0], B[1], Math.atan2(d[1], d[0]), 13, c);
      if (labels[i] && u > .8) this._queue(B, d, labels[i], { size: o.size ?? 34, color: MUTE, gap: 10 }, (u - .8) / .2);
    });
  }
  // dashed drop from p straight down to the floor; axes: true adds the two floor lines back to the x and y axes
  drop(g, p, o = {}) {
    const u = o.u ?? 1; if (u <= 0) return;
    const foot = o.to || [p[0], p[1], 0], dash = { dash: [7, 8] }, c = o.color || 'mute', w = o.w ?? 2;
    this.seg(g, p, foot, c, w, { ...dash, u: o.axes ? clamp(u * 2) : u });
    if (o.axes && u > .5) {
      const k = clamp(u * 2 - 1);
      this.seg(g, foot, [foot[0], 0, 0], c, w, { ...dash, u: k });
      this.seg(g, foot, [0, foot[1], 0], c, w, { ...dash, u: k });
    }
  }
  // a small right-angle mark at `at` between directions a and b
  rightAngle(g, at, a, b, o = {}) {
    const u = o.u ?? 1; if (u <= 0) return;
    const r = o.size ?? .28, A = V.mul(V.unit(a), r), B = V.mul(V.unit(b), r);
    polyline(g, [V.add(at, A), V.comb([1, at], [1, A], [1, B]), V.add(at, B)].map(p => this.P(p)), col(o.color || INK), o.w ?? 2, { u });
  }

  /* ---------- vectors, points, labels ---------- */
  // arrow from o.from (origin) along v. The label sits past the tip; o.mid = true puts it beside the middle (o.side = ±1);
  // o.angle (screen degrees, 0 = right, 90 = up) overrides the direction; o.dx, o.dy nudge.
  vec(g, v, o = {}) {
    const u = o.u ?? 1; if (u <= 0) return;
    const from = o.from || O, c = col(o.color || 'blue'), w = o.w ?? 5;
    const A = this.P(from), B = this.P(V.add(from, V.mul(v, clamp(u))));
    arrow(g, A[0], A[1], B[0], B[1], c, w, { head: o.head ?? w * 4.4, dash: o.dash }); this._stroke(A, B);
    if (o.label && u > .8) {
      const d = [B[0] - A[0], B[1] - A[1]], k = (u - .8) / .2;
      if (o.mid) { const l = Math.hypot(...d) || 1, s = o.side ?? 1; this._queue([(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], [s * d[1] / l, -s * d[0] / l], o.label, { color: c, ...o }, k); }
      else this._queue(B, d, o.label, { color: c, ...o }, k);
    }
  }
  point(g, p, o = {}) {
    const u = o.u ?? 1; if (u <= 0) return;
    const A = this.P(p), c = col(o.color || 'violet'), O2 = this.P(O);
    knob(g, A[0], A[1], o.r ?? 9, c, { scale: back(u) });
    if (o.label && u > .5) this._queue(A, [A[0] - O2[0], A[1] - O2[1]], o.label, { color: c, gap: 20, ...o }, u * 2 - 1);
  }
  // a free label next to the world point p (default: up and to the right)
  label(g, p, tex, o = {}) { const u = o.u ?? 1; if (u > 0) this._queue(this.P(p), [1, -1], tex, o, u); }
  _stroke(A, B) { this._segs.push([A[0], A[1], B[0], B[1]]); }
  _queue(at, dir, tex, o, reveal) {
    const L = math(tex, o.size ?? 44);
    let [dx, dy] = dir; const l = Math.hypot(dx, dy);
    // a very short arrow (seen end-on) has no stable direction: turn smoothly toward up-right
    const k = Math.max(0, 60 - l); dx += k * .7; dy -= k * .7;
    if (o.angle !== undefined) { dx = Math.cos(o.angle * RAD); dy = -Math.sin(o.angle * RAD); }
    const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
    const w = L.w, h = L.asc + L.desc, r = (o.gap ?? 14) + Math.abs(dx) * w / 2 + Math.abs(dy) * h / 2;
    this._labels.push({ L, w, h, x: at[0] + dx * r + (o.dx || 0), y: at[1] + dy * r + (o.dy || 0), color: col(o.color || INK), reveal: clamp(reveal) });
  }
  // paint all queued labels (call last). Overlapping labels push each other apart; each gets a paper halo.
  // Labels also step off every stroke drawn in this Space (vectors, lines, axes, face edges; not floor or mesh):
  // each label that touches a stroke moves along that stroke's normal until it is clear (at most 48 px a pass).
  labels(g) {
    const q = this._labels, segs = this._segs || [];
    const apart = () => { for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) {
      const a = q[i], b = q[j];
      const ox = (a.w + b.w) / 2 + 8 - Math.abs(a.x - b.x), oy = (a.h + b.h) / 2 + 6 - Math.abs(a.y - b.y);
      if (ox <= 0 || oy <= 0) continue;
      const dx = b.x - a.x || .5, dy = b.y - a.y || .5, n = Math.hypot(dx, dy), m = Math.min(ox, oy) / 2;
      a.x -= dx / n * m; a.y -= dy / n * m; b.x += dx / n * m; b.y += dy / n * m;
    } };
    const dodge = a => { for (const [x1, y1, x2, y2] of segs) {
      const hw = a.w / 2 + 10, hh = a.h / 2 + 8;
      if (!hitsBox(x1, y1, x2, y2, a.x - hw, a.y - hh, a.x + hw, a.y + hh)) continue;
      const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy); if (l < 2) continue;
      let nx = -dy / l, ny = dx / l, s = (a.x - x1) * nx + (a.y - y1) * ny;
      if (s < 0 || (s === 0 && ny > 0)) { nx = -nx; ny = -ny; s = -s; }
      const need = hw * Math.abs(nx) + hh * Math.abs(ny) - s;
      if (need > 0) { const m = Math.min(need + 1, 48); a.x += nx * m; a.y += ny * m; }
    } };
    for (let it = 0; it < 4; it++) apart();
    for (let it = 0; it < 5; it++) { q.forEach(dodge); apart(); }
    for (const a of q) {
      const x = a.x - a.w / 2, y = a.y + (a.L.asc - a.L.desc) / 2;
      for (let i = 0; i < 16; i++) draw(g, a.L, x + 5 * Math.cos(i * Math.PI / 8), y + 5 * Math.sin(i * Math.PI / 8), { of: a.color, color: PAPER, force: true, reveal: a.reveal });
      draw(g, a.L, x, y, { color: a.color, reveal: a.reveal });
    }
    this._labels = [];
  }

  /* ---------- translucent faces: build lists, then paint them together with faces() ---------- */
  face(pts, o = {}) { return { pts, real: pts.map(() => true), color: col(o.color || 'violet'), alpha: o.alpha ?? .16, edge: o.edge ?? .75, w: o.w ?? 2 }; }
  // parallelogram from + s·U + t·W. Draw-on: edge U sweeps along W; grow: 'centre' opens it from the middle.
  patch(U, W, o = {}) {
    const u = o.u ?? 1; if (u <= 0) return [];
    let [s0, s1] = o.s || [0, 1], [t0, t1] = o.t || [0, 1];
    const from = o.from || O, M = o.M || I3;
    if (o.grow === 'centre') { const k = eo(u), sm = (s0 + s1) / 2, tm = (t0 + t1) / 2; s0 = lerp(sm, s0, k); s1 = lerp(sm, s1, k); t0 = lerp(tm, t0, k); t1 = lerp(tm, t1, k); }
    else t1 = lerp(t0, t1, clamp(u));
    const at = (s, t) => apply(M, V.comb([1, from], [s, U], [t, W]));
    return [this.face([at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)], o)];
  }
  // a square piece of the plane spanned by U and W through o.from, of half-width o.size (in units)
  span(U, W, o = {}) {
    const a = V.unit(U), b = V.unit(V.sub(W, V.mul(a, V.dot(W, a)))), r = o.size ?? 2.6;
    return this.patch(a, b, { grow: 'centre', ...o, s: [-r, r], t: [-r, r] });
  }
  // the plane n·x = d, as a square of half-width o.size around the point of the plane closest to o.near (origin)
  plane(n, d = 0, o = {}) {
    const m = V.unit(n), near = o.near || O;
    const c = V.add(near, V.mul(n, (d - V.dot(n, near)) / V.dot(n, n)));
    const a = V.unit(V.cross(Math.abs(m[2]) < .9 ? [0, 0, 1] : [1, 0, 0], m)), b = V.cross(m, a);
    return this.span(a, b, { ...o, from: c });
  }
  // parallelepiped on edges a, b, c; draw-on: the base opens, then rises along c
  box(a, b, c, o = {}) {
    const u = o.u ?? 1; if (u <= 0) return [];
    const from = o.from || O, M = o.M || I3, k = eo(clamp(u * 2)), h = eio(clamp(u * 2 - 1));
    const at = (i, j, l) => apply(M, V.comb([1, from], [i, a], [j * k, b], [l * h, c]));
    const quad = f => this.face([f(0, 0), f(1, 0), f(1, 1), f(0, 1)], o);
    if (h <= 0) return [quad((i, j) => at(i, j, 0))];
    return [0, 1].flatMap(e => [quad((i, j) => at(i, j, e)), quad((i, j) => at(i, e, j)), quad((i, j) => at(e, i, j))]);
  }
  // the unit cube under the matrix M (use lerpM(I3, A, u) to deform it)
  cube(M = I3, o = {}) { return this.box([1, 0, 0], [0, 1, 0], [0, 0, 1], { ...o, M }); }
  // paint face lists, far to near; faces that cut through each other are split along the cut first
  faces(g, ...lists) {
    const all = lists.flat().filter(Boolean), planes = all.map(planeOf);
    const pieces = all.flatMap((f, i) => {
      let part = [f];
      all.forEach((h, j) => { if (i !== j && planes[i] && planes[j] && cuts(f, planes[i], h, planes[j])) part = part.flatMap(p => split(p, planes[j])); });
      return part;
    });
    const z = f => f.pts.reduce((s, p) => s + this.depth(p), 0) / f.pts.length;
    pieces.map(f => [z(f), f]).sort((a, b) => a[0] - b[0]).forEach(([, f]) => {
      const q = f.pts.map(p => this.P(p)), pl = planeOf(f);
      const shade = pl ? .65 + .7 * Math.abs(V.dot(pl.n, LIGHT)) : 1;
      g.beginPath(); q.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath();
      g.fillStyle = tint(f.color, clamp(f.alpha * shade)); g.fill();
      if (f.edge) q.forEach((p, i) => { if (f.real[i]) { const r = q[(i + 1) % q.length]; line(g, p[0], p[1], r[0], r[1], tint(f.color, f.edge), f.w); this._stroke(p, r); } });
    });
  }
}

// does the segment (x1,y1)-(x2,y2) pass through the box [l, t, r, b]? (Liang–Barsky)
function hitsBox(x1, y1, x2, y2, l, t, r, b) {
  let a = 0, z = 1; const dx = x2 - x1, dy = y2 - y1;
  for (const [p, q] of [[-dx, x1 - l], [dx, r - x1], [-dy, y1 - t], [dy, b - y1]]) {
    if (p === 0) { if (q < 0) return false; continue; }
    const k = q / p; if (p < 0) { if (k > z) return false; if (k > a) a = k; } else { if (k < a) return false; if (k < z) z = k; }
  }
  return true;
}

/* face splitting */
function planeOf(f) {
  const n = [0, 0, 0];
  f.pts.forEach((p, i) => { const q = f.pts[(i + 1) % f.pts.length]; n[0] += (p[1] - q[1]) * (p[2] + q[2]); n[1] += (p[2] - q[2]) * (p[0] + q[0]); n[2] += (p[0] - q[0]) * (p[1] + q[1]); });
  if (V.len(n) < 1e-5) return null;
  const m = V.unit(n);
  return { n: m, d: V.dot(m, f.pts[0]) };
}
// where polygon f meets the plane, as an interval along `dir` (null if it does not pass through it)
function trace(f, pl, dir) {
  const ds = f.pts.map(p => V.dot(pl.n, p) - pl.d);
  if (!(Math.min(...ds) < -1e-4 && Math.max(...ds) > 1e-4)) return null;
  const hit = [];
  f.pts.forEach((p, i) => {
    const j = (i + 1) % f.pts.length, a = ds[i], b = ds[j];
    if (Math.abs(a) <= 1e-4) hit.push(V.dot(dir, p)); else if (a * b < 0) hit.push(V.dot(dir, V.lerp(p, f.pts[j], a / (a - b))));
  });
  return [Math.min(...hit), Math.max(...hit)];
}
function cuts(f, pf, h, ph) {
  const dir = V.cross(pf.n, ph.n); if (V.len(dir) < 1e-4) return false;
  const a = trace(f, ph, dir), b = trace(h, pf, dir);
  return !!(a && b && Math.min(a[1], b[1]) - Math.max(a[0], b[0]) > 1e-4);
}
// cut a convex polygon by a plane; the new edge along the cut is marked not real (never stroked)
function split(f, pl) {
  const side = [{ pts: [], real: [] }, { pts: [], real: [] }];
  const ds = f.pts.map(p => { const d = V.dot(pl.n, p) - pl.d; return Math.abs(d) < 1e-4 ? 0 : d; });
  const put = (k, p, r) => { side[k].pts.push(p); side[k].real.push(r); };
  f.pts.forEach((p, i) => {
    const j = (i + 1) % f.pts.length, a = ds[i], b = ds[j], r = f.real[i];
    if (a > 0) put(0, p, r); else if (a < 0) put(1, p, r); else { put(0, p, b < 0 ? false : r); put(1, p, b > 0 ? false : r); }
    if (a * b < 0) { const x = V.lerp(p, f.pts[j], a / (a - b)); put(0, x, a > 0 ? false : r); put(1, x, a < 0 ? false : r); }
  });
  return side.filter(s => s.pts.length > 2).map(s => ({ ...f, pts: s.pts, real: s.real }));
}
