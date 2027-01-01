/* The two stages of this chapter: the unit circle and the graph of a function.
   Screen y grows downward; every method here takes maths coordinates (y up). */
import { TAU, PI, INK, GREY, MUTE, FAINT, C, clamp, lerp, eo, hash1, noise2 } from './core.js';
import { line, arrow, arc, knob, dot, stroke, polyline, guide, head } from './draw.js';
import { math, draw } from './type.js';

const col = c => (c && C[c]) || c || INK;

/* a multiple of π as a TeX label: piLabel(3, 4) → \frac{3\pi}{4} */
export function piLabel(k, d = 1) {
  if (k === 0) return '0';
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const q = gcd(k, d); k /= q; d /= q;
  const s = k < 0 ? '-' : ''; const a = Math.abs(k);
  const num = a === 1 ? '\\pi' : `${a}\\pi`;
  return d === 1 ? s + num : `${s}\\frac{${num}}{${d}}`;
}

export class Circle {
  constructor({ cx = 600, cy = 560, R = 300 } = {}) { this.cx = cx; this.cy = cy; this.R = R; }
  X(x) { return this.cx + this.R * x; }
  Y(y) { return this.cy - this.R * y; }
  P(t, r = 1) { return [this.cx + this.R * r * Math.cos(t), this.cy - this.R * r * Math.sin(t)]; }
  // axes through the origin; u draws them out from the centre
  axes(g, o = {}) {
    const u = o.u ?? 1, ext = o.ext ?? 1.32, c = o.color || GREY, w = o.w ?? 1.6;
    if (u <= 0) return;
    const e = ext * eo(u);
    for (const s of [1, -1]) {
      line(g, this.cx, this.cy, this.X(s * e), this.cy, c, w);
      line(g, this.cx, this.cy, this.cx, this.Y(s * e), c, w);
    }
    if (u > .6 && o.heads !== false) { head(g, this.X(e), this.cy, 0, 13, c); head(g, this.cx, this.Y(e), -PI / 2, 13, c); }
    if (o.labels !== false && u > .8) {
      const k = clamp((u - .8) / .2);
      draw(g, math('x', 34), this.X(e) + 14, this.cy + 11, { reveal: k, color: MUTE });
      draw(g, math('y', 34), this.cx - 8, this.Y(e) - 18, { reveal: k, color: MUTE, align: 'right' });
    }
    if (o.ticks && u > .9) {
      const k = clamp((u - .9) / .1);
      // labels sit just inside the circle so the circle's own line never runs through them
      for (const [x, y, lab, dx, dy, al] of [[1, 0, '1', -18, 34, 'right'], [-1, 0, '-1', 18, 34, 'left'], [0, 1, '1', -14, 34, 'right'], [0, -1, '-1', -14, -16, 'right']]) {
        const X = this.X(x), Y = this.Y(y);
        if (y === 0) line(g, X, Y - 6, X, Y + 6, c, w); else line(g, X - 6, Y, X + 6, Y, c, w);
        draw(g, math(lab, 26), X + dx, Y + dy, { reveal: k, color: MUTE, align: al });
      }
    }
  }
  // the circle itself, drawn counter-clockwise from (1,0) as u goes 0 → 1
  circle(g, o = {}) {
    const u = o.u ?? 1; if (u <= 0) return;
    arc(g, this.cx, this.cy, this.R * (o.r ?? 1), o.a0 ?? 0, (o.a0 ?? 0) + TAU, o.color || INK, o.w ?? 2.4, { u });
  }
  // a dust halo hugging the circle: grains shimmer and drift slowly, so the drawing never sits still
  stipple(g, time, o = {}) {
    const n = o.n ?? 2600, sig = o.spread ?? 7, k = o.u ?? 1, R = this.R * (o.r ?? 1), c = o.color || INK;
    if (k <= 0) return;
    g.fillStyle = col(c);
    const show = Math.floor(n * clamp(k));
    for (let i = 0; i < show; i++) {
      const h1 = hash1(i * 3.1 + 1), h2 = hash1(i * 7.7 + 2), h3 = hash1(i * 1.3 + 3), h4 = hash1(i * 5.9 + 4);
      const a = h1 * TAU + time * (0.012 + h4 * .02) * (h3 > .5 ? 1 : -1);
      // gaussian-ish radial offset, a little heavier outside the line
      const gsn = (h2 + hash1(i * 2.3 + 9) + h3 - 1.5) * 1.6;
      const d = gsn * sig + Math.sin(time * .7 + i) * .6 + (o.out ?? 1.2);
      const r = R + d;
      const s = (h4 < .82 ? 1.1 : 1.8) * (o.size ?? 1);
      g.globalAlpha = (o.alpha ?? .5) * (1 - Math.min(1, Math.abs(d) / (sig * 3.2))) * (.55 + .45 * h3);
      g.fillRect(this.cx + r * Math.cos(a) - s / 2, this.cy - r * Math.sin(a) - s / 2, s, s);
    }
    g.globalAlpha = 1;
  }
  // a distance t along the circle, drawn as a slightly offset arc (orange = distance travelled)
  arcT(g, t0, t1, o = {}) {
    const u = o.u ?? 1; if (u <= 0 || Math.abs(t1 - t0) < 1e-4) return;
    arc(g, this.cx, this.cy, this.R * (1 + (o.off ?? 0)), t0, t1, o.color || C.orange, o.w ?? 5, { u, head: o.head ?? 15 });
  }
  point(g, t, o = {}) {
    const [x, y] = this.P(t);
    knob(g, x, y, o.r ?? 10, o.color || C.blue, { scale: o.scale ?? 1 });
    return [x, y];
  }
  // dashed drops from P to the axes, and the coordinate segments
  proj(g, t, o = {}) {
    const u = o.u ?? 1; if (u <= 0) return;
    const [px, py] = this.P(t);
    if (o.drop !== false) { guide(g, px, py, px, this.cy, o.dropColor || GREY, 1.6, u); guide(g, px, py, this.cx, py, o.dropColor || GREY, 1.6, u); }
    if (o.x) line(g, this.cx, this.cy, px, this.cy, o.x, o.xw ?? 5, { u });
    if (o.y) line(g, px, this.cy, px, py, o.y, o.yw ?? 5, { u });
  }
  radius(g, t, o = {}) { const [px, py] = this.P(t); line(g, this.cx, this.cy, px, py, o.color || INK, o.w ?? 2, { u: o.u ?? 1 }); }
  // label near the point, pushed outward along the radius
  label(g, t, tex, o = {}) {
    const L = math(tex, o.size ?? 36, { color: o.color });
    const d = o.dist ?? 46, [px, py] = this.P(t);
    const ax = Math.cos(t + (o.turn || 0)), ay = Math.sin(t + (o.turn || 0));
    const x = px + ax * d, y = py - ay * d;
    // align so the text grows away from the circle
    const align = ax > .35 ? 'left' : ax < -.35 ? 'right' : 'center';
    const yy = y + (L.asc - L.desc) / 2 - (ay > .35 ? 6 : ay < -.35 ? -6 : 0);
    draw(g, L, x + (align === 'left' ? -6 : align === 'right' ? 6 : 0), yy, { align, reveal: o.reveal ?? 1, groups: o.groups });
    return L;
  }
  ticks(g, list, o = {}) {
    for (const t of list) { const [x1, y1] = this.P(t, 1 - (o.len ?? .035)), [x2, y2] = this.P(t, 1 + (o.len ?? .035)); line(g, x1, y1, x2, y2, o.color || INK, o.w ?? 2, { u: o.u ?? 1 }); }
  }
  quadrants(g, o = {}) {
    const k = o.reveal ?? 1, d = this.R * (o.d ?? .62);
    const labs = [['\\mathrm{I}', 1, 1], ['\\mathrm{II}', -1, 1], ['\\mathrm{III}', -1, -1], ['\\mathrm{IV}', 1, -1]];
    labs.forEach(([s, sx, sy], i) => draw(g, math(s, o.size ?? 44, { color: o.color || GREY }), this.cx + sx * d * .72, this.cy - sy * d * .72 + 14, { align: 'center', reveal: clamp(k * 4 - i) }));
  }
}

/* a function graph: origin pixel (ox, oy), scales sx, sy (px per unit), axis extents */
export class Graph {
  constructor({ ox, oy, sx, sy, x0 = -.4, x1 = 7, y0 = -1.4, y1 = 1.4 }) { Object.assign(this, { ox, oy, sx, sy, x0, x1, y0, y1 }); }
  X(x) { return this.ox + this.sx * x; }
  Y(y) { return this.oy - this.sy * y; }
  axes(g, o = {}) {
    const u = o.u ?? 1; if (u <= 0) return;
    const c = o.color || GREY, w = o.w ?? 1.6;
    const xa = this.X(lerp(0, this.x0, eo(u))), xb = this.X(lerp(0, this.x1, eo(u))), ya = this.Y(lerp(0, this.y0, eo(u))), yb = this.Y(lerp(0, this.y1, eo(u)));
    line(g, xa, this.oy, xb, this.oy, c, w); line(g, this.ox, ya, this.ox, yb, c, w);
    if (u > .6 && o.heads !== false) { head(g, xb, this.oy, 0, 13, c); head(g, this.ox, yb, -PI / 2, 13, c); }
    if (o.labels !== false && u > .8) {
      const k = clamp((u - .8) / .2);
      draw(g, math(o.xl || 'x', 34), xb + 14, this.oy + 11, { reveal: k, color: MUTE });
      draw(g, math(o.yl || 'y', 34), this.ox - 10, yb - 16, { reveal: k, color: MUTE, align: 'right' });
    }
  }
  // tick marks at multiples of π/d with labels; list = [[k, d], ...]
  piTicks(g, list, o = {}) {
    const k = o.reveal ?? 1; if (k <= 0) return;
    const c = o.color || MUTE, size = o.size ?? 28;
    list.forEach(([n, d], i) => {
      const v = clamp(k * 1.6 - i / Math.max(1, list.length) * .6);
      const X = this.X(n * PI / d);
      line(g, X, this.oy - 6, X, this.oy + 6, o.tick || GREY, 1.6, { u: v });
      if (o.labels !== false) draw(g, math(piLabel(n, d), size), X, this.oy + (o.below ?? 46), { align: 'center', reveal: v, color: c });
    });
  }
  yTicks(g, list, o = {}) {
    const k = o.reveal ?? 1; if (k <= 0) return;
    for (const v of list) {
      const Y = this.Y(v);
      line(g, this.ox - 6, Y, this.ox + 6, Y, o.tick || GREY, 1.6, { u: k });
      draw(g, math(o.fmt ? o.fmt(v) : (v < 0 ? '-' + Math.abs(v) : '' + v), o.size ?? 26), this.ox - 16, Y + 9, { align: 'right', reveal: k, color: o.color || MUTE });
    }
  }
  pts(f, a, b, n = 500) { const out = []; for (let i = 0; i <= n; i++) { const x = lerp(a, b, i / n); out.push([this.X(x), this.Y(f(x))]); } return out; }
  plot(g, f, a, b, o = {}) {
    const pts = this.pts(f, a, b, o.n ?? Math.max(120, Math.round(Math.abs(b - a) * this.sx / 3)));
    polyline(g, pts, o.color || INK, o.w ?? 3, { u: o.u ?? 1, from: o.from ?? 0, dash: o.dash, head: o.head });
    return pts;
  }
  // dust along a curve: grains sit near the line, densest on it (the stipple look)
  stipple(g, f, a, b, time, o = {}) {
    const n = o.n ?? 1600, sig = o.spread ?? 6, u = clamp(o.u ?? 1);
    g.fillStyle = col(o.color || INK);
    for (let i = 0; i < n; i++) {
      const h1 = hash1(i * 3.7 + 11), h2 = hash1(i * 9.1 + 5), h3 = hash1(i * 4.3 + 7);
      if (h1 > u) continue;
      const x = lerp(a, b, h1);
      const X = this.X(x), Y = this.Y(f(x));
      // normal offset
      const e = 1e-3, dy = (f(x + e) - f(x - e)) / (2 * e) * this.sy / this.sx;
      const nl = Math.hypot(1, dy), nx = -dy / nl, ny = -1 / nl;
      const gsn = (h2 + h3 + hash1(i * 6.1 + 2) - 1.5) * 1.6;
      const d = gsn * sig + Math.sin(time * .9 + i * 1.7) * .7;
      const s = h3 < .85 ? 1.1 : 1.7;
      g.globalAlpha = (o.alpha ?? .45) * (1 - Math.min(1, Math.abs(d) / (sig * 3))) * (.5 + .5 * h2);
      g.fillRect(X + nx * d - s / 2, Y + ny * d - s / 2, s, s);
    }
    g.globalAlpha = 1;
  }
}
