/* Thin, clean drawing primitives (the lab's line weights, scaled for a 1080p frame).
   Every stroke can draw itself on: pass u in [0,1] for how much of it exists. */
import { TAU, INK, GREY, MUTE, C, clamp, lerp, eo, tint } from './core.js';

const col = c => (c && C[c]) || c || INK;

export function stroke(g, color, w, dash) {
  g.strokeStyle = col(color); g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
  if (dash) g.setLineDash(dash); g.stroke(); if (dash) g.setLineDash([]);
}
export function line(g, x1, y1, x2, y2, color = INK, w = 2, opt = {}) {
  const u = opt.u ?? 1; if (u <= 0) return;
  const from = opt.from ?? 0;   // draw the segment between fractions [from, u]
  g.beginPath(); g.moveTo(lerp(x1, x2, from), lerp(y1, y2, from)); g.lineTo(lerp(x1, x2, u), lerp(y1, y2, u));
  if (opt.dash) g.lineDashOffset = opt.dashOffset || 0;
  stroke(g, color, w, opt.dash);
}
export function dot(g, x, y, r, color = INK) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = col(color); g.fill(); }
export function ring(g, x, y, r, color = INK, w = 1.5) { g.beginPath(); g.arc(x, y, r, 0, TAU); stroke(g, color, w); }
// a point with a paper halo, the lab's "knob": coloured fill, ink ring
export function knob(g, x, y, r, fill = C.blue, opt = {}) {
  const s = opt.scale ?? 1; if (s <= 0) return;
  const R = r * s;
  if (opt.halo !== false) { g.beginPath(); g.arc(x, y, R + 4, 0, TAU); g.fillStyle = '#fff'; g.fill(); }
  g.beginPath(); g.arc(x, y, R, 0, TAU); g.fillStyle = col(fill); g.fill();
  g.lineWidth = opt.ring ?? Math.max(1.6, R * .28); g.strokeStyle = opt.ringColor ? col(opt.ringColor) : INK; g.stroke();
}
// an expanding ring that thins out as it grows: a "here" accent, not a fade
export function ping(g, x, y, u, color = C.blue, r0 = 10, r1 = 46) {
  if (u <= 0 || u >= 1) return;
  const r = lerp(r0, r1, eo(u)), w = lerp(3, .2, u);
  g.beginPath(); g.arc(x, y, r, 0, TAU); stroke(g, color, w);
}
export function arrow(g, x1, y1, x2, y2, color = INK, w = 2, opt = {}) {
  const u = opt.u ?? 1; if (u <= 0) return;
  const ex = lerp(x1, x2, u), ey = lerp(y1, y2, u);
  const a = Math.atan2(ey - y1, ex - x1), len = Math.hypot(ex - x1, ey - y1), h = Math.min(opt.head ?? w * 5.2, len * .5);
  if (len < .5) return;
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(ex - Math.cos(a) * h * .55, ey - Math.sin(a) * h * .55); stroke(g, color, w, opt.dash);
  g.beginPath(); g.moveTo(ex, ey);
  g.lineTo(ex - h * Math.cos(a - .4), ey - h * Math.sin(a - .4));
  g.quadraticCurveTo(ex - h * .62 * Math.cos(a), ey - h * .62 * Math.sin(a), ex - h * Math.cos(a + .4), ey - h * Math.sin(a + .4));
  g.closePath(); g.fillStyle = col(color); g.fill();
}
// arrowhead alone, pointing along angle a
export function head(g, x, y, a, size, color = INK) {
  g.beginPath(); g.moveTo(x, y);
  g.lineTo(x - size * Math.cos(a - .42), y - size * Math.sin(a - .42));
  g.quadraticCurveTo(x - size * .6 * Math.cos(a), y - size * .6 * Math.sin(a), x - size * Math.cos(a + .42), y - size * Math.sin(a + .42));
  g.closePath(); g.fillStyle = col(color); g.fill();
}
// a polyline drawn by arc length: pts [[x,y]...], u in [0,1] (or [from,to])
export function polyline(g, pts, color = INK, w = 2, opt = {}) {
  if (pts.length < 2) return;
  const u1 = clamp(opt.u ?? 1), u0 = clamp(opt.from ?? 0); if (u1 <= u0) return;
  let total = 0; const seg = [];
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); total += l; }
  const a = total * u0, b = total * u1;
  g.beginPath(); let acc = 0, started = false;
  for (let i = 1; i < pts.length; i++) {
    const l = seg[i - 1], s0 = acc, s1 = acc + l; acc = s1;
    if (s1 < a) continue; if (s0 > b) break;
    const f0 = l > 0 ? clamp((a - s0) / l) : 0, f1 = l > 0 ? clamp((b - s0) / l) : 1;
    const p0 = [lerp(pts[i - 1][0], pts[i][0], f0), lerp(pts[i - 1][1], pts[i][1], f0)], p1 = [lerp(pts[i - 1][0], pts[i][0], f1), lerp(pts[i - 1][1], pts[i][1], f1)];
    if (!started) { g.moveTo(p0[0], p0[1]); started = true; }
    g.lineTo(p1[0], p1[1]);
  }
  stroke(g, color, w, opt.dash);
  if (opt.head && u1 > .02) {
    // arrowhead at the drawn end
    let acc2 = 0; for (let i = 1; i < pts.length; i++) { const l = seg[i - 1]; if (acc2 + l >= b - 1e-6) { const f = l > 0 ? (b - acc2) / l : 1; const x = lerp(pts[i - 1][0], pts[i][0], f), y = lerp(pts[i - 1][1], pts[i][1], f); head(g, x, y, Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]), opt.head, color); break; } acc2 += l; }
  }
}
// sample a function into screen points
export function sample(f, a, b, n = 400) { const out = []; for (let i = 0; i <= n; i++) { const t = lerp(a, b, i / n); out.push(f(t)); } return out; }

// circular arc on screen (angles in maths sense: counter-clockwise, y up) drawn from a0 toward a1
export function arc(g, cx, cy, r, a0, a1, color = INK, w = 2, opt = {}) {
  const u = clamp(opt.u ?? 1); if (u <= 0) return;
  const e = lerp(a0, a1, u);
  g.beginPath();
  g.arc(cx, cy, r, -a0, -e, e > a0);
  stroke(g, color, w, opt.dash);
  if (opt.head && Math.abs(e - a0) > .02) {
    const dir = e > a0 ? 1 : -1, x = cx + r * Math.cos(e), y = cy - r * Math.sin(e);
    head(g, x, y, Math.atan2(-Math.cos(e) * dir, -Math.sin(e) * dir), opt.head, color);
  }
}
// a curly brace from (x1,y1) to (x2,y2), bulging to the left of the direction of travel by depth d
export function brace(g, x1, y1, x2, y2, d = 16, color = MUTE, w = 1.6, u = 1) {
  if (u <= 0) return;
  const len = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1);
  g.save(); g.translate(x1, y1); g.rotate(a);
  const L = len, q = d;
  const pts = [];
  for (let i = 0; i <= 80; i++) {
    const s = i / 80, x = s * L;
    // two quarter-cusps meeting in a point at the middle
    const k = s < .5 ? s * 2 : (1 - s) * 2;
    const y = -q * (Math.pow(Math.sin(Math.PI / 2 * Math.min(1, k * 3.2)), .7) * .55 + (k > .94 ? (k - .94) / .06 * .45 : 0));
    pts.push([x, y]);
  }
  polyline(g, pts, color, w, { u });
  g.restore();
}
// dashed guide line
export function guide(g, x1, y1, x2, y2, color = GREY, w = 1.5, u = 1, dash = [5, 7]) { line(g, x1, y1, x2, y2, color, w, { u, dash }); }
export function rect(g, x, y, w, h, color = INK, lw = 1.5) { g.beginPath(); g.rect(x, y, w, h); stroke(g, color, lw); }
export function fillRect(g, x, y, w, h, color) { g.fillStyle = col(color); g.fillRect(x, y, w, h); }
export function rrect(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
// a soft paper panel (no shadow, no box: a hairline card used sparingly)
export function card(g, x, y, w, h, r = 18, opt = {}) {
  rrect(g, x, y, w, h, r); g.fillStyle = opt.fill || '#fff'; g.fill();
  if (opt.line !== false) { g.lineWidth = 1.2; g.strokeStyle = opt.line || 'rgba(0,0,0,.09)'; g.stroke(); }
}
export const hair = a => tint(INK, a);
