/* What every scene is drawn with: the lecture library, plus labels that find their own free place,
   a 3D camera that can be dragged, and small value parsers. Scenes only say what is special about them. */
import { W, H, TAU, PI, INK, MUTE, GREY, FAINT, PAPER, C, clamp, lerp, inv, remap, ease, eo, eo5, eio, back, pulse, tint as tint0, hash1, hash2, noise2, noise3, rng, gauss, RENDER } from './lib/core.js';
import { stroke, line, dot, ring, knob, ping, arrow, head, polyline, arc, brace, guide, rrect } from './lib/draw.js';
export { money, DOLLAR } from './lib/type.js';
import { math, rich, wrap, draw, morph, crosses, melds, groupBox, measure, money, DOLLAR, HOOK } from './lib/type.js';
import { Graph, Circle } from './lib/plane.js';
import { Space, PAL, V, I3, lerpM } from './lib/space.js';
import { mat, matSize, row as mrow, rowWidth } from './lib/matrix.js';
import { toTeX, isChem, chemTeX, tryParse, parse, fn, ev, D, tex, vars, roots, solve, derive, eliminate, balance, simp, fracTeX, norm } from './expr.js';

export { W, H, TAU, PI, INK, MUTE, GREY, FAINT, PAPER, C, clamp, lerp, inv, remap, ease, eo, eo5, eio, back, pulse, hash1, hash2, noise2, noise3, rng, gauss, RENDER, stroke, line, dot, ring, knob, ping, arrow, head, polyline, arc, brace, guide, rrect, mathT as math, rich, wrap, draw, morph, crosses, melds, groupBox, measure, Graph, Circle, Space, V, I3, lerpM, mat, matSize, mrow, rowWidth, toTeX, isChem, chemTeX, tryParse, parse, fn, ev, D, tex, vars, roots, solve, derive, eliminate, balance, simp, fracTeX, norm };

// colours keep one meaning each through a lecture: blue = the thing followed, green = the rate or the gain, violet = the result, cyan = help, coral = loss or warning
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// colours are asked for thousands of times a frame: remember each one (steps of 1/200 are invisible)
const TC = new Map(), MC = new Map(); export const tint = (hex, a) => { const k = Math.round(a * 200), M = TC.get(hex) || TC.set(hex, []).get(hex); if (TC.size > 4000) TC.clear(); return M[k] || (M[k] = tint0(hex, k / 200)); };
export const mix = (a, b, u) => { const k = Math.round(clamp(u) * 200) / 200, M = MC.get(a) || MC.set(a, new Map()).get(a), N = M.get(b) || M.set(b, []).get(b), i = k * 200 | 0; if (MC.size > 3000) MC.clear(); return N[i] || (N[i] = mix0(a, b, k)); };
const mix0 = (a, b, u) => { const A = hx(a), B = hx(b), k = clamp(u); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
export const P = { ...PAL, cyan: '#0E7490', gold: '#B7791F', soft: '#F6F6F8' };
Object.assign(C, { blue: P.blue, green: P.green, violet: P.violet, coral: P.coral, cyan: P.cyan, orange: P.coral, red: P.coral, gold: P.gold });
export const SER = [P.blue, P.green, P.violet, P.coral, P.cyan, P.gold];
const CNAME = { blue: 'blue', green: 'green', violet: 'violet', purple: 'violet', coral: 'coral', red: 'coral', orange: 'coral', cyan: 'cyan', teal: 'cyan', gold: 'gold', yellow: 'gold', grey: 'mute', gray: 'mute', black: 'ink' };
export const colour = s => (s && CNAME[String(s).toLowerCase()] ? P[CNAME[String(s).toLowerCase()]] : null);

/* small parsers, all forgiving */
export const nums = s => (String(s).replace(/(\d)(?:[,\u00a0\u202f\u2009](?=\d{3}(\D|$))| (?=000(\D|$)))/g, '$1').replace(/[−–](?=\s*[\d.])/g, '-').match(/-?\d*\.?\d+(?:e-?\d+)?/g) || []).map(Number);
export const num = (s, d) => { const n = nums(s ?? ''); return n.length ? n[0] : d; };
export const pick = (s, re, d) => { const m = re.exec(s); return m ? parseFloat(m[1]) : d; };
export const cap = s => (s && !/^[b-z](?![a-z-])/.test(s) ? s[0].toUpperCase() + s.slice(1) : s);
export const parts = (s, re = /\s*(?:->|→|=>|;|\||>)\s*/) => String(s).split(re).map(z => z.trim()).filter(Boolean);
export const list = s => { const a = parts(s, /\s*(?:;|\||->|→|>|\n)\s*/); return a.length > 1 ? a : parts(s, /\s*,\s*(?:and\s+)?/); };
// "Heat = 40", "Heat: 40", "Heat 40%", "Heat (loses energy)"
const SUMS = /^(?:[A-Za-z]\w?'?|[a-z]\([a-z]\))\s*=.*[\^*/+\\√]|[×÷+*/^−·-]\s*-?[\d.]+\w?$|^(?:add|subtract|minus|plus|times|multiply|divide|double|square|halve)\b.*\d$|^\w{1,4}\(.*\)$/i;
export const pair = s => { if (SUMS.test(s.trim())) return [s.trim(), '']; const m = /^(.+?)\s*(?:=|:)\s*(.+)$/.exec(s) || /^(.+?)\s*\((.+)\)$/.exec(s) || /^(.*\D)(?<!(?:^|\s)(?:to|of|by|from|at|in|is|are|was|than|about|over|under|and|or|for|on|with|between|after|before|only|nearly|around|every|[-+*\/<>≤≥×]))\s+([$€£₹¥]?-?[\d.,]+\s*\D{0,8})$/i.exec(s); return m ? [m[1].trim(), m[2].trim()] : [s.trim(), '']; };
export const vecs = s => (String(s).match(/[([]\s*-?[\d.]+(?:\s*[, ]\s*-?[\d.]+)+\s*[)\]]/g) || []).map(nums);
export const nice = (v, d = 2) => { const a = Math.abs(v); return a >= 1000 ? Math.round(v).toLocaleString('en-US') : String(+v.toFixed(a >= 100 ? 0 : a >= 10 ? 1 : d)).replace('-', '−'); };
export const step = span => { const p = Math.pow(10, Math.floor(Math.log10(span / 5))), r = span / 5 / p; return (r < 1.5 ? 1 : r < 3.5 ? 2 : r < 7.5 ? 5 : 10) * p; };

/* words or maths, decided by looking: "x^2", "$x$", "v_1", "F" are maths; "Force" is a word */
export const isMath = s => /^\$.*\$$/.test(s) || /\\[a-z]/.test(s) || (/^[A-Za-zΑ-ω](_\w+|\^\w+)?'?$/.test(s) && s !== 'I') || (/[=^_]|\d[a-z]\b|[+*/]/.test(s) && !/[a-zA-Z]{4,}/.test(s.replace(/\\\w+|sin|cos|tan|sqrt|theta|alpha|lambda|omega|sigma|infinity/g, '')) && !/\d\/\d{2,}/.test(s));
const UP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
// in plain words a power is still raised: x^2 reads x², never with the hat
const raise = s => (s.includes('^') && !/[$\\]/.test(s) ? s.replace(/([\w)])\^(?:\((-?\d+)\)|(-?\d+))/g, (_, a, n1, n2) => a + (n1 ?? n2).replace('-', '⁻').replace(/\d/g, d => UP[d])) : s);
export const lay = (s, size, o = {}) => { s = money(String(s ?? '')); if (s.includes(DOLLAR)) o = { ...o, words: true }; if (o.words || !isMath(s)) s = raise(s); if (o.words || !isMath(s)) return rich(s.replace(/\$([^$]+)\$/g, (m, q) => `$${/\\/.test(q) ? q : toTeX(q)}$`), size, o); return math(toTeX(s.replace(/^\$|\$$/g, '')), size * 1.18, o); };
export const lines = (s, maxW, size, o = {}) => wrap(raise(money(String(s))).replace(/\$([^$]+)\$/g, (m, q) => `$${/\\/.test(q) ? q : toTeX(q)}$`), maxW, size, o).map(r => rich(r, size, o));
// text that keeps white air round it, so a curve never runs through a letter
export function halo(g, L, x, y, o = {}) {
  if ((o.reveal ?? 1) <= 0) return;
  // once written, its white air is one ready picture, not ten more words; the layout rehearsal still sees the words
  if (o.halo !== false && (o.reveal ?? 1) >= 1 && !o.when && !o.groups && !HOOK.dry) draw(g, L, x, y, { ...o, of: o.color || INK, color: PAPER, force: true, air: 5 });
  else if (o.halo !== false) for (let i = 0; i < 10; i++) draw(g, L, x + 5 * Math.cos(i * TAU / 10), y + 5 * Math.sin(i * TAU / 10), { ...o, of: o.color || INK, color: PAPER, force: true, groups: undefined });
  draw(g, L, x, y, o);
}
// on the tall board of a tablet a small label is a step larger
export const TALL = { on: false }; /* formulas written straight onto a tall board: their fixed sizes are whole numbers, sizes worked out to fit a width are left alone */ function mathT(s, z, ...o) { return math(s, TALL.on && Number.isInteger(z) && z >= 26 && z <= 54 ? Math.min(62, z * 1.18) + .01 : z, ...o); } const legible = z => (TALL.on && z >= 24 && z < 40 ? Math.min(40, z * 1.24) : z);
export const txt = (g, s, x, y, o = {}) => { const L = typeof s === 'string' ? lay(s, legible(o.size ?? 30), { weight: o.weight, words: o.words }) : s; (o.halo ? halo : draw)(g, L, x, y, { align: o.align || 'center', valign: 'mid', color: o.color || INK, reveal: o.u ?? 1, alpha: o.alpha }); return L; };
// a paragraph centred in a width; returns its height
export function para(g, s, x, y, w, o = {}) {
  const size = o.size ?? 32; const Ls = lines(s, w, size, { weight: o.weight }), lh = size * 1.28, top = y - (Ls.length - 1) * lh / 2;
  if (g) Ls.forEach((L, i) => draw(g, L, x, top + i * lh, { align: o.align || 'center', valign: 'mid', color: o.color || INK, reveal: clamp((o.u ?? 1) * (1 + .25 * (Ls.length - 1)) - i * .25), alpha: o.alpha }));
  return { h: Ls.length * lh, w: Math.max(...Ls.map(L => L.w)), n: Ls.length };
}
export const fitSize = (items, w, size, min = 24, maxLines = 2) => { for (let s = size; s > min; s -= 2) if (items.every(t => { const L = lines(t, w, s); return L.length <= maxLines && L.every(l => l.w <= w); })) return s; return min; };

/* Labels that find a free place once and stay there. */
export class Tags {
  constructor(R) { this.R = R; this.at = new Map(); this.obs = []; }
  block(pts) { this.obs.push(pts); }                       // a curve labels must not sit on: [[x,y]…]
  frame() { this.now = []; }
  // how good is the best place near (x, y)? 0 is free, 8 and more touches something
  cost(L, x, y, o = {}) { const k = Symbol('try'); this.put(null, k, L, x, y, o); const c = this.at.get(k); this.at.delete(k); return c.s; }
  put(g, key, s, x, y, o = {}) {
    const u = o.u ?? 1, size = o.size ?? 30, L = typeof s === 'string' ? lay(s, size, { weight: o.weight, words: o.words }) : s;
    const w = L.w, h = L.asc + L.desc, d = o.gap ?? 16, R = this.R; let c = this.at.get(key);
    if (!c || (!o.dyn && Math.hypot(c.ax - x, c.ay - y) > 8)) {
      let best = null; const dirs = o.dir ? [o.dir, ...DIRS] : DIRS;
      for (let k = 0; k < (o.dyn ? 1 : 4); k++) dirs.forEach(([dx, dy], i) => {
        const gap = d + k * 16, away = o.dir && o.line && !i ? gap + Math.abs(dx) * w / 2 + Math.abs(dy) * h / 2 : 0, cx = x + dx * (away || gap + w / 2), cy = y + dy * (away || gap + h / 2), b = [cx - w / 2 - 9, cy - h / 2 - 8, cx + w / 2 + 9, cy + h / 2 + 8];
        let s = i * .3 + k * 1.2; if (b[0] < R.x - 30) s += 40; if (b[2] > R.x + R.w + 40) s += 40; if (b[1] < R.y - 30) s += 40; if (b[3] > R.y + R.h + 30) s += 40;
        for (const q of this.at.values()) if (q.key !== key) { const ox = Math.min(b[2], q.b[2]) - Math.max(b[0], q.b[0]), oy = Math.min(b[3], q.b[3]) - Math.max(b[1], q.b[1]); if (ox > 0 && oy > 0) s += 30; }
        for (const P of this.obs) for (let j = 1; j < P.length; j++) if (hits(P[j - 1], P[j], b)) { s += 8; break; }
        if (!best || s < best.s) best = { s, ox: cx - x, oy: cy - y, b };
      });
      c = { key, ax: x, ay: y, ...best }; this.at.set(key, c);
    }
    const lx = clamp(x + c.ox, R.x - 40 + w / 2, R.x + R.w + 60 - w / 2);
    if (g) halo(g, L, lx, y + c.oy, { align: 'center', valign: 'mid', color: o.color || INK, reveal: u, halo: o.halo, alpha: o.alpha });
    return [lx, y + c.oy, w, h];
  }
}
const DIRS = [[1, -1], [-1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [1, 0], [-1, 0]];
function hits([x1, y1], [x2, y2], [l, t, r, b]) { if (!isFinite(y1) || !isFinite(y2)) return false; let a = 0, z = 1; const dx = x2 - x1, dy = y2 - y1; for (const [p, q] of [[-dx, x1 - l], [dx, r - x1], [-dy, y1 - t], [dy, b - y1]]) { if (p === 0) { if (q < 0) return false; continue; } const k = q / p; if (p < 0) { if (k > z) return false; if (k > a) a = k; } else { if (k < a) return false; if (k < z) z = k; } } return true; }

/* 3D: a camera that breathes a little, and that a finger or a mouse can turn */
export function cam3(E, o = {}) {
  const R = E.R, S = E.S.sp || (E.S.sp = new Space({ cx: R.x + R.w / 2, cy: R.y + R.h / 2, scale: 100, yaw: 32, pitch: 22, persp: 22, ...o }));
  const s = { ...S.base }; s.yaw += (o.spin ? E.t * o.spin : (o.sway ?? 5) * Math.sin(E.t * TAU / 20)) + (E.live.yaw || 0); s.pitch = clamp(s.pitch + (E.live.pitch || 0), -10, 88); s.scale *= E.live.zoom || 1;
  E.drag3 = true; S._set(s); S._labels = []; S._segs = []; return S;
}
// a shaded ball (atoms, planets, charges)
export function ball(g, x, y, r, c, o = {}) {
  if (r <= .3) return; const G = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); const a = o.alpha ?? 1;
  G.addColorStop(0, mix(c, '#FFFFFF', .62)); G.addColorStop(.5, mix(c, '#FFFFFF', .12)); G.addColorStop(1, mix(c, '#000000', .22));
  g.save(); g.globalAlpha *= a; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = G; g.fill(); g.restore();
}
export const fillPoly = (g, pts, c) => { if (pts.length < 3) return; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = c; g.fill(); };
// smooth curve through points, as a polyline
/* A smooth line through the points. The speed at a point is never more than 1.25 of the leg it enters: without that cap a long straight followed by a short bend swings past the corner and leaves a bump. */
export const curve = (pts, n = 14) => { const o = []; for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2, leg = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) * 1.25, go = (a, b) => { const v = [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2], l = Math.hypot(v[0], v[1]), k = l > leg && l ? leg / l : 1; return [v[0] * k, v[1] * k]; }, u = go(p0, p2), w = go(p1, p3); for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(d => p1[d] + u[d] * t + (3 * (p2[d] - p1[d]) - 2 * u[d] - w[d]) * t2 + (2 * (p1[d] - p2[d]) + u[d] + w[d]) * t3)); } } o.push(pts[pts.length - 1]); return o; };
// a link between two boxes/points that bows a little and ends in a head
export function link(g, a, b, o = {}) { const u = o.u ?? 1; if (u <= 0) return; const bow = o.bow ?? 0, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], q = [mx - dy * bow, my + dx * bow], pts = []; for (let i = 0; i <= 30; i++) { const t = i / 30; pts.push([(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * q[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * q[1] + t * t * b[1]]); } polyline(g, pts, o.color || '#9A9AA2', o.w ?? 2.6, { u, head: o.head === false ? 0 : o.head ?? 15, dash: o.dash }); return pts; }
// 2-D axes with numbers, ready to plot in
export function axes(E, x0, x1, y0, y1, o = {}) {
  const R = E.R, m = { l: o.l ?? 64, r: o.r ?? 40, t: o.t ?? 34, b: o.b ?? 62 }, sx = (R.w - m.l - m.r) / (x1 - x0), sy = (R.h - m.t - m.b) / (y1 - y0);
  const G = new Graph({ ox: R.x + m.l - x0 * sx, oy: R.y + R.h - m.b + y0 * sy, sx, sy, x0, x1, y0, y1 }); G.ax = clamp(0, x0, x1); G.ay = clamp(0, y0, y1); G.o = o; return G;
}
// axis numbers wait until the curves are drawn, so nothing is ever ruled through them
export const LATE = [];
/* a scene says which curves it drew; a number that a curve runs through moves to the other side of its axis, if that side is free */
export const track = (G, f, a, b) => { (G.curves || (G.curves = [])).push(Array.isArray(f) ? [f] : [f, Math.min(a, b), Math.max(a, b)]); };
const through = (P, l, t, r, b) => { for (let i = 1; i < P.length; i++) { const [x, y] = P[i - 1], [X, Y] = P[i]; if (Math.max(x, X) < l || Math.min(x, X) > r || Math.max(y, Y) < t || Math.min(y, Y) > b) continue; for (let j = 0, n = Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y)) / 6) || 1; j <= n; j++) { const q = x + (X - x) * j / n, z = y + (Y - y) * j / n; if (q >= l && q <= r && z >= t && z <= b) return true; } } return false; };
function clear(G, k, s, x, y, o) {
  if (!G.curves || !G.curves.length) return [x, y, o]; const str = typeof s === 'string', w = str ? s.length * 15 : s.w, h = str ? 15 : Math.max(15, (s.asc + s.desc || 0) / 2);
  const hit = (l, yc) => G.curves.some(([f, a, b]) => { if (Array.isArray(f)) return through(f, l - 4, yc - h, l + w + 4, yc + h); let p = null; for (let i = 0; i <= 12; i++) { const v = (l - 7 + (w + 14) * i / 12 - G.ox) / G.sx; if (v < a || v > b) { p = null; continue; } const d = G.Y(f(v)) - yc; if (!Number.isFinite(d)) { p = null; continue; } if (Math.abs(d) < h || (p !== null && p * d < 0)) return true; p = d; } return false; });
  if (k === 'x') { // under its mark, over it, or a step to the side where the curve crosses the axis right there
    if (o.low || !hit(x - w / 2, y)) return [x, y, o]; const q = 2 * G.Y(G.ay) - y, d = w / 2 + 13; for (const [X, Y] of [[x, q], [x + d, y], [x - d, y], [x + d, q], [x - d, q], [x + d + 12, y], [x - d - 12, y]]) if (!hit(X - w / 2, Y)) return [X, Y, o]; return null; }
  const q = 2 * G.X(G.ax) - x; return !hit(x - w, y) ? [x, y, o] : !hit(q, y) ? [q, y, { ...o, align: 'left' }] : null;   // no clean place at all: the mark alone stays
}
export const later = (g, G, k, v, s, x, y, o) => LATE.push({ m: g.getTransform(), a: g.globalAlpha, G, k, v, s, x, y, o: { ...o, halo: true } });
export function flushLate(g) { for (const { m, a, G, k, v, s, x, y, o } of LATE) { if (G.skip.some(q => q[0] === k && Math.abs(q[1] - v) < q[2])) continue; g.save(); g.setTransform(m); g.globalAlpha = a; const at = clear(G, k, s, x, y, o); if (at) txt(g, s, ...at); g.restore(); } LATE.length = 0; }
const dig = s => Math.max(2, Math.min(8, Math.ceil(-Math.log10(s) - 1e-9) + (/^[1-9]$/.test(String(+(s / 10 ** Math.floor(Math.log10(s))).toPrecision(3))) ? 0 : 1)));
export function paintAxes(g, G, u = 1, o = G.o || {}) {
  G.skip = []; G.curves = []; if (u <= 0) return; const big = Math.abs(G.Y(G.y1) - G.Y(G.y0)) > 800, ts = big ? 34 : 26, ls = big ? 42 : 28; const k = eo(u), later = (k, v, s, x, y, o) => LATE.push({ m: g.getTransform(), a: g.globalAlpha, G, k, v, s, x, y, o: { ...o, halo: true } }), X = G.X(G.ax), Y = G.Y(G.ay);
  line(g, X, Y, lerp(X, G.X(G.x0), k), Y, GREY, 1.8); line(g, X, Y, lerp(X, G.X(G.x1) + 14, k), Y, GREY, 1.8); line(g, X, Y, X, lerp(Y, G.Y(G.y0), k), GREY, 1.8); line(g, X, Y, X, lerp(Y, G.Y(G.y1) - 14, k), GREY, 1.8);
  if (u > .6) { head(g, G.X(G.x1) + 18, Y, 0, 13, GREY); head(g, X, G.Y(G.y1) - 18, -PI / 2, 13, GREY); }
  const v = clamp((u - .6) / .4); if (v <= 0) return;
  if (o.ticks !== false) {
    const sx = o.sx || step(G.x1 - G.x0), sy = o.sy || step(G.y1 - G.y0);
    for (let x = Math.ceil(G.x0 / sx) * sx; x <= G.x1 - sx * .25; x += sx) { if (Math.abs(x - G.ax) < sx * .3) continue; line(g, G.X(x), Y - 5, G.X(x), Y + 5, GREY, 1.6); later('x', x, nice(x, dig(sx)), G.X(x), (o.low ? G.Y(G.y0) : Y) + (big ? 34 : 30), { size: ts, color: MUTE, u: v, words: true }); }
    for (let y = Math.ceil(G.y0 / sy) * sy; y <= G.y1 - sy * .25; y += sy) { if (Math.abs(y - G.ay) < sy * .3) continue; line(g, X - 5, G.Y(y), X + 5, G.Y(y), GREY, 1.6); later('y', y, nice(y, dig(sy)), X - 14, G.Y(y), { size: ts, color: MUTE, u: v, align: 'right', words: true }); }
  }
  const xl = o.xl ?? G.o?.xl ?? 'x', yl = o.yl ?? G.o?.yl ?? 'y';
  if (xl) { const L = lay(xl, ls); if (L.w < 40) draw(g, L, G.X(G.x1) + 30, Y, { valign: 'mid', color: MUTE, reveal: v }); else draw(g, L, G.X(G.x1) + 20, Y + ls + 6 + (o.ticks !== false ? ts : 0), { align: 'right', valign: 'mid', color: MUTE, reveal: v }); }
  if (yl) { const L = lay(yl, ls); draw(g, L, L.w < 60 ? X : Math.max(X - 40, 0) , G.Y(G.y1) - (big ? 34 : 40), { align: L.w < 60 ? 'center' : 'left', valign: 'mid', color: MUTE, reveal: v }); }
}

/* the scene registry */
export const SCENES = {}, ALIAS = {};
/* When two scenes want the same word, this says who has it. A scene's own name always wins, unless a better one is named here. */
const OWN = { surface: 'form', lineartransformation: 'transform', inequality: 'numberline', epicycles: 'fourier', swing: 'pendulum', infection: 'epidemic', replication: 'dna', proscons: 'compare', encryption: 'cipher', fibonacci: 'golden', factorial: 'arrangements', breathing: 'lungs', parliament: 'election', prisonersdilemma: 'game' };
export function scene(name, def) { def.name = name; SCENES[name] = def; ALIAS[name] = OWN[name] || name; for (const a of def.as || []) if (OWN[a] ? OWN[a] === name : !(ALIAS[a] === a)) ALIAS[a] = name; return def; }
/* A real coil spring between two points: one wire wound round a cylinder and seen a little from the side. The far half of every turn lies behind and is darker, the near half passes in front, and the ends run straight to what they hold. Turns stay the same number when it stretches, so the eye sees the stretch. */
export function coilSpring(g, x0, y0, x1, y1, { n = 9, r = 30, c = '#8A93A3', w = 7, end = 18, u = 1 } = {}) {
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, a = (x1 - x0) / L, b = (y1 - y0) / L, e = Math.min(end, L * .1), s0 = e, s1 = L - e, pitch = (s1 - s0) / n, tilt = clamp(r * .34, pitch * .34, pitch * .46), at = (s, q) => [x0 + a * s - b * q, y0 + b * s + a * q], P1 = [], m = 28, N = Math.round(n * m);
  const ease = f => clamp(f * n * 2) * clamp((1 - f) * n * 2);   // the first and last half turn wind in from the axis
  for (let i = 0; i <= N; i++) { const f = i / N, h = f * n * TAU, R = r * ease(f); P1.push([...at(s0 + (s1 - s0) * f + tilt * ease(f) * Math.sin(h), -R * Math.cos(h)), Math.sin(h)]); }
  const runs = near => { const O = []; let q = null; for (let i = 1; i < P1.length; i++) { const f = (P1[i][2] + P1[i - 1][2]) / 2 >= 0; if (f === near) { (q ||= [P1[i - 1]]).push(P1[i]); } else if (q) { O.push(q); q = null; } } if (q) O.push(q); return O; };
  const put = (p, k, col, dx = 0, dy = 0) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0] + dx, q[1] + dy) : g.moveTo(q[0] + dx, q[1] + dy))); g.lineWidth = w * k; g.strokeStyle = col; g.stroke(); };
  g.save(); g.globalAlpha *= u; g.lineCap = g.lineJoin = 'round'; const dark = mix(c, '#10131C', .5), far = mix(c, '#10131C', .28), lit = mix(c, '#FFFFFF', .62), stub = [[[x0, y0], P1[0]], [P1[P1.length - 1], [x1, y1]]];
  for (const p of [...stub, ...runs(false)]) { put(p, 1, dark); put(p, .7, far); }
  for (const p of runs(true)) { put(p, 1, dark); put(p, .74, c); put(p, .26, lit, -w * .12, -w * .14); }
  g.restore();
}
