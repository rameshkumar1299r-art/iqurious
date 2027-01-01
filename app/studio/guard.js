/* No board is ever shown unchecked. Each one is first rehearsed on a canvas nobody sees, at several moments. Every word, line and box
   is measured; words that touch words, lines, box edges or the board's edge are moved, fitted or given a clear rim, and a repair is
   kept only when a second rehearsal has fewer faults than the first. */
import { HOOK } from './lib/type.js';
import { RENDER } from './lib/core.js';
export const GUARD = { on: true, ms: 0, boards: 0, repaired: 0 };
let W = 1920, H = 1080, LEFT = 60, RIGHT = 1864, TOP = 200, FLOOR = 1040; const PALE = '#FFFFFF';
const luma = c => { let r, g, b, a = 1, m; if (/^#[0-9a-f]{3}$/i.test(c)) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; if ((m = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(c))) { const v = parseInt(m[1], 16); r = v >> 16; g = v >> 8 & 255; b = v & 255; if (m[2]) a = parseInt(m[2], 16) / 255; } else if ((m = /rgba?\(([^)]+)\)/.exec(c))) { const q = m[1].split(',').map(Number); [r, g, b] = q; a = q[3] ?? 1; } else return .5; return a * Math.max(255 - Math.min(r, g, b), 0) / 255; };

/* ---------- the recorder: listens to a canvas; dry = nothing is painted ---------- */
export function recorder(x, dry) {
  x.iqDry = !!dry;
  const R = { T: [], S: [], C: [], I: new Map(), n: 0, cur: null }; let P = [], at = null, first = null, bb = null, rect = null, one = 0, halo = -9, clip = null; const stack = [];
  // gradients remember their colours, so a word knows what it stands on
  for (const k of ['createLinearGradient', 'createRadialGradient']) { const o = x[k].bind(x); x[k] = (...a) => { const G = o(...a), add = G.addColorStop.bind(G); G.iq = { a: k === 'createLinearGradient' ? a : null, s: [] }; G.addColorStop = (p, c) => { G.iq.s.push([p, c]); add(p, c); }; return G; }; }
  const paint_ = () => { const f = x.fillStyle; if (typeof f === 'string') return f; if (!f.iq || !f.iq.s.length) return null; const a = f.iq.a; return { s: f.iq.s, p: a && px(a[0], a[1]), q: a && px(a[2], a[3]) }; };
  const px = (a, b) => { const m = x.getTransform(); return [m.a * a + m.c * b + m.e, m.b * a + m.d * b + m.f]; };
  const real = {}; const wrap = (k, f, mute) => { if (!x[k]) return; const o = real[k] || (real[k] = x[k].bind(x)); const was = x[k].iq || []; const L = [...was, f], quiet = mute && dry; const w = (...a) => { for (const h of L) h(a); return quiet ? undefined : o(...a); }; w.iq = L; x[k] = w; };
  const add = q => { bb = bb ? [Math.min(bb[0], q[0]), Math.min(bb[1], q[1]), Math.max(bb[2], q[0]), Math.max(bb[3], q[1])] : [...q, ...q]; };
  const to = q => { if (at) P.push([at, q]); else first = q; at = q; add(q); };
  const fresh = () => { P = []; at = first = bb = rect = null; one = 0; };
  wrap('save', () => stack.push(clip)); wrap('restore', () => { if (stack.length) clip = stack.pop(); });
  wrap('clip', () => { if (bb) clip = clip ? [Math.max(clip[0], bb[0]), Math.max(clip[1], bb[1]), Math.min(clip[2], bb[2]), Math.min(clip[3], bb[3])] : bb; });
  wrap('beginPath', fresh); wrap('moveTo', a => { at = first = px(...a); add(at); one++; }); wrap('lineTo', a => to(px(...a)));
  wrap('closePath', () => { if (at && first) { P.push([at, first]); at = first; } });
  const oval = (cx, cy, rx, ry, rot, a0, a1, ccw) => { let d = a1 - a0; const T = Math.PI * 2; if (!ccw) { if (d >= T) d = T; else d = ((d % T) + T) % T; } else if (d <= -T) d = -T; else d = -(((-d % T) + T) % T); const n = Math.max(4, Math.ceil(Math.abs(d) * 4)), c = Math.cos(rot), s = Math.sin(rot); for (let i = 0; i <= n; i++) { const a = a0 + d * i / n, u = rx * Math.cos(a), v = ry * Math.sin(a); to(px(cx + u * c - v * s, cy + u * s + v * c)); } };
  wrap('arc', a => oval(a[0], a[1], a[2], a[2], 0, a[3], a[4], a[5])); wrap('ellipse', a => oval(a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7])); wrap('arcTo', a => { to(px(a[0], a[1])); to(px(a[2], a[3])); });
  wrap('bezierCurveTo', a => { const p = at || px(a[0], a[1]), q = px(a[0], a[1]), r = px(a[2], a[3]), s = px(a[4], a[5]); for (let i = 1; i <= 8; i++) { const t = i / 8, u = 1 - t; to([0, 1].map(d => u * u * u * p[d] + 3 * u * u * t * q[d] + 3 * u * t * t * r[d] + t * t * t * s[d])); } });
  wrap('quadraticCurveTo', a => { const p = at || px(a[0], a[1]), q = px(a[0], a[1]), s = px(a[2], a[3]); for (let i = 1; i <= 6; i++) { const t = i / 6, u = 1 - t; to([0, 1].map(d => u * u * p[d] + 2 * u * t * q[d] + t * t * s[d])); } });
  for (const k of ['rect', 'roundRect']) wrap(k, a => { const c = [[0, 0], [a[2], 0], [a[2], a[3]], [0, a[3]]].map(([u, v]) => px(a[0] + u, a[1] + v)); at = null; c.forEach(to); to(c[0]); at = null; one++; rect = Math.abs(c[0][1] - c[1][1]) < 2 ? [Math.min(c[0][0], c[2][0]), Math.min(c[0][1], c[2][1]), Math.max(c[0][0], c[2][0]), Math.max(c[0][1], c[2][1])] : null; });
  const veil = () => { if (typeof x.fillStyle !== 'string') return x.globalAlpha > .7; const m = /rgba\(.*,\s*([\d.]+)\)$/.exec(x.fillStyle); return (m ? +m[1] : 1) * x.globalAlpha > .6; };
  const solid = () => (typeof x.fillStyle !== 'string' || !/rgba\(.*,\s*0?\.\d+\)$/.test(x.fillStyle)) && x.globalAlpha > .85, seen = B => (clip ? [Math.max(clip[0], B[0]), Math.max(clip[1], B[1]), Math.min(clip[2], B[2]), Math.min(clip[3], B[3])] : B);
  // how far each picture's own ink reaches
  const ink = (B, w = 0) => { const k = HOOK.scene; if (k == null || !B) return; const q = seen([B[0] - w, B[1] - w, B[2] + w, B[3] + w]); if (q[2] <= q[0] || q[3] <= q[1]) return; const o = R.I.get(k); R.I.set(k, o ? [Math.min(o[0], q[0]), Math.min(o[1], q[1]), Math.max(o[2], q[2]), Math.max(o[3], q[3])] : q); };
  const shows = c => (typeof c === 'string' ? luma(c) : .5) * x.globalAlpha > .06;
  const box = (B, paint) => { const q = seen(B); if (q[2] > q[0] && q[3] > q[1]) R.C.push({ B: q, n: R.n, f: paint ? paint_() : null, path: paint && !rect ? P : null, rect: one === 1 && !!rect, solid: paint && solid(), veil: paint && veil(), dot: paint && one <= 1 && !rect && bb && Math.max(bb[2] - bb[0], bb[3] - bb[1]), pale: paint && typeof x.fillStyle === 'string' && luma(x.fillStyle) < .02, in: !!R.cur }); };
  wrap('fill', () => { R.n++; if (bb && !R.cur) { box(bb, true); if (shows(x.fillStyle)) ink(bb); } }, 1);
  wrap('fillRect', a => { R.n++; if (R.cur) return; const p = px(a[0], a[1]), q = px(a[0] + a[2], a[1] + a[3]), b = bb, r = rect, o = one; rect = [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1])]; one = 1; box(rect, true); if (shows(x.fillStyle)) ink(rect); bb = b; rect = r; one = o; }, 1);
  const trail = w0 => { R.n++; if (R.cur || !P.length) return; if (shows(x.strokeStyle)) { const m = x.getTransform(); ink(bb, w0 / 2 * Math.hypot(m.a, m.b)); } if (bb && rect && one === 1) box(bb, false); if (typeof x.strokeStyle !== 'string') return; const k = luma(x.strokeStyle) * x.globalAlpha, m = x.getTransform(), w = w0 * Math.hypot(m.a, m.b); if (k < .3 || w < .5) return; for (const s of P) R.S.push({ s, n: R.n, w, clip }); };
  wrap('stroke', a => { if (a[0]) { R.n++; return; } trail(x.lineWidth); }, 1);
  wrap('strokeRect', a => { R.n++; void a; }, 1); wrap('drawImage', a => { R.n++; if (x.globalAlpha < .2) return; const i = a[0], [X0, Y0, w, h] = a.length > 5 ? a.slice(5) : [a[1], a[2], a[3] ?? i.width, a[4] ?? i.height], p = px(X0, Y0), q = px(X0 + w, Y0 + h); ink([Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1])]); }, 1); wrap('clearRect', () => {}, 1); wrap('strokeText', () => { halo = R.n; }, 1);
  wrap('fillText', a => { R.n++; const s = String(a[0]); if (HOOK.mute || !s.trim() || x.globalAlpha < .3) return; const t = x.getTransform(); if (Math.abs(t.b) > .05 * Math.abs(t.a)) return; const m = x.measureText(s), q = px(a[1] - m.actualBoundingBoxLeft, a[2] - m.actualBoundingBoxAscent), r = px(a[1] + m.actualBoundingBoxRight, a[2] + m.actualBoundingBoxDescent), B = [Math.min(q[0], r[0]), Math.min(q[1], r[1]), Math.max(q[0], r[0]), Math.max(q[1], r[1])]; if (clip && (B[2] < clip[0] || B[0] > clip[2] || B[3] < clip[1] || B[1] > clip[3])) return; ink(B); const c = R.cur; if (c && c.pale) { c.rim(); return; } R.T.push({ t: s, B, n: R.n, halo: R.n - halo < 14, own: c }); }, 1);
  R.clear = () => { R.T = []; R.S = []; R.C = []; R.I = new Map(); R.n = 0; R.cur = null; stack.length = 0; clip = null; fresh(); };
  return R;
}

/* ---------- what is wrong with a frame ---------- */
const over = (a, b) => [Math.min(a[2], b[2]) - Math.max(a[0], b[0]), Math.min(a[3], b[3]) - Math.max(a[1], b[1])], area = b => Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]), join = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
const within = (z, [l, t, r, b]) => { const [[x0, y0], [x1, y1]] = z.s; let u0 = 0, u1 = 1; const dx = x1 - x0, dy = y1 - y0; if (z.clip) { l = Math.max(l, z.clip[0]); t = Math.max(t, z.clip[1]); r = Math.min(r, z.clip[2]); b = Math.min(b, z.clip[3]); if (l >= r || t >= b) return 0; } for (const [p, q] of [[-dx, x0 - l], [dx, r - x0], [-dy, y0 - t], [dy, b - y0]]) { if (!p) { if (q < 0) return 0; } else { const u = q / p; if (p < 0) u0 = Math.max(u0, u); else u1 = Math.min(u1, u); } } return u1 > u0 ? Math.hypot(dx, dy) * (u1 - u0) : 0; };
// the words of a frame, letters joined back together
export function wordsOf(R, k = 1) {
  const G = []; for (const q of R.T) { const p = G[G.length - 1]; if (p && ((q.own && p.own === q.own) || (!q.own && !p.own && Math.abs(p.B[3] - q.B[3]) < 12 * k && q.B[0] - p.B[2] < 14 * k && q.B[0] >= p.B[2] - 3 * k && q.n - p.n < 4))) { p.t += (q.B[0] - p.B[2] > 5 * k ? ' ' : '') + q.t; p.P.push(q.B); p.B = join(p.B, q.B); p.n = q.n; p.halo = p.halo || q.halo; } else G.push({ ...q, P: [q.B], n0: q.n }); }
  for (const a of G) { if (a.own && a.own.halo) a.halo = true; if (a.P.length > 24) a.P = [a.B]; }
  for (let i = G.length - 1; i > 0; i--) for (let j = Math.max(0, i - 40); j < i; j++) if (!G[i].own && G[i].t === G[j].t && Math.abs(G[i].B[0] - G[j].B[0]) < 12 * k && Math.abs(G[i].B[1] - G[j].B[1]) < 12 * k) { G[i].halo = true; G.splice(j, 1); i--; j--; }
  const cov = (B, from, to) => R.C.some(c => c.solid && c.n > from && c.n < to && c.B[0] <= B[0] + 2 * k && c.B[1] <= B[1] + 2 * k && c.B[2] >= B[2] - 2 * k && c.B[3] >= B[3] - 2 * k);
  for (let i = G.length - 1; i >= 0; i--) if (cov(G[i].B, G[i].n, 1e9)) G.splice(i, 1);
  G.cov = cov; G.veil = (B, from, to) => R.C.some(c => c.veil && c.n > from && c.n < to && c.B[0] <= B[0] + 2 * k && c.B[1] <= B[1] + 2 * k && c.B[2] >= B[2] - 2 * k && c.B[3] >= B[3] - 2 * k); return G;
}
// the box a word lives in: the smallest one drawn before it whose middle it shares
export const home = (R, a, k = 1) => { let h = null; const cx = (a.B[0] + a.B[2]) / 2, cy = (a.B[1] + a.B[3]) / 2, w = a.B[2] - a.B[0], t = a.B[3] - a.B[1]; for (const c of R.C) { if (!c.rect || c.pale || c.n > a.n0) continue; const b = c.B, cw = b[2] - b[0], ch = b[3] - b[1]; if (cx < b[0] || cx > b[2] || cy < b[1] || cy > b[3] || ch < .8 * t || cw < .4 * w || cw < 24 * k || ch < 24 * k || cw * ch > .35 * W * H * k * k) continue; if (!h || cw * ch < area(h.B)) h = c; } return h; };
// a minus, an equals or a fraction bar: a short level stroke standing free between the pieces of a formula is part of it
const sign = (z, a, k) => { const [p, q] = z.s, h = a.B[3] - a.B[1], x0 = Math.min(p[0], q[0]), x1 = Math.max(p[0], q[0]); if (Math.abs(p[1] - q[1]) > k || x1 - x0 > h || a.P.length < 2) return false; const L = a.P.some(b => b[2] <= x0 + 2 * k && x0 - b[2] < h * .7), R = a.P.some(b => b[0] >= x1 - 2 * k && b[0] - x1 < h * .7); return L && R && !a.P.some(b => b[0] < x1 - 2 * k && b[2] > x0 + 2 * k && b[1] < p[1] && b[3] > p[1]); };
export function faultsOf(R, k = 1, G = wordsOf(R, k), inset = 3) {
  const out = [], I = inset * k;
  for (const a of G) if (a.B[0] < 6 * k || a.B[2] > (W - 6) * k || a.B[1] < 4 * k || a.B[3] > (H - 4) * k) out.push({ k: 'off', a, w: 30, say: `off the board: "${a.t.slice(0, 30)}"` });
  for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) { const a = G[i], b = G[j]; if (over(a.B, b.B)[0] <= 3 * k || over(a.B, b.B)[1] <= 3 * k) continue; if (a.t === b.t && over(a.B, b.B)[0] > .9 * (a.B[2] - a.B[0])) continue; let hit = 0, least = 1e9; for (const p of a.P) for (const q of b.P) { const [w, h] = over(p, q); if (w > 3 * k && h > 3 * k) { hit += w * h; least = Math.min(least, area(p), area(q)); } } if (hit > .08 * least) out.push({ k: 'words', a, b, w: 20, say: `words on words: "${a.t.slice(0, 26)}" / "${b.t.slice(0, 26)}"` }); }
  // two different labels side by side with no gap read as one
  if (inset < 3) for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) { const a = G[i], b = G[j]; if (!a.own || !b.own || (a.own.zone && b.own.zone) || a.t.length < 5 || b.t.length < 5 || a.own.m.c === b.own.m.c) continue; const [w, h] = over(a.B, b.B), t = Math.min(a.B[3] - a.B[1], b.B[3] - b.B[1]); if ((h > .5 * t && w <= 3 && w > -.45 * a.own.m.size) || (h > -2 * k && h <= 3 * k && w > .4 * Math.min(a.B[2] - a.B[0], b.B[2] - b.B[0]))) out.push({ k: 'near', a, b, w: 4, say: `too close: "${a.t.slice(0, 26)}" / "${b.t.slice(0, 26)}"` }); }
  for (const a of G) { let hit = 0; const B = [a.B[0] + I, a.B[1] + I, a.B[2] - I, a.B[3] - I]; for (const z of R.S) { if (Math.min(z.s[0][0], z.s[1][0]) > B[2] || Math.max(z.s[0][0], z.s[1][0]) < B[0] || Math.min(z.s[0][1], z.s[1][1]) > B[3] || Math.max(z.s[0][1], z.s[1][1]) < B[1]) continue; if (z.n < a.n && (a.halo || G.veil(a.B, z.n, a.n0))) continue; if (sign(z, a, k)) continue; hit += within(z, B); } if (hit > 7 * k) out.push({ k: 'line', a, w: 10, say: `line through: "${a.t.slice(0, 30)}"` }); }
  if (inset < 3) for (const a of G) { const t = a.B[3] - a.B[1]; if (t < 14 * k || a.halo) continue; const c = R.C.find(c => c.dot && c.veil && !c.pale && c.dot > 5 * k && c.dot < .9 * t && a.P.some(p => { const [w, h] = over(p, c.B); return w > .3 * c.dot && h > .3 * c.dot; }) && !G.veil(a.B, c.n, a.n0)); if (c) out.push({ k: 'dot', a, w: 3, say: `a dot under: "${a.t.slice(0, 30)}"` }); }
  for (const a of G) { const h = home(R, a, k); if (!h) continue; const s = Math.max(h.B[0] - a.B[0], a.B[2] - h.B[2]), v = Math.max(h.B[1] - a.B[1], a.B[3] - h.B[3]); if (s > 2 * k || v > 2 * k) { const mid = Math.abs((a.B[0] + a.B[2] - h.B[0] - h.B[2]) / 2) < .2 * (h.B[2] - h.B[0]); if (mid) out.push({ k: 'box', a, h, w: 12, say: `bigger than its box: "${a.t.slice(0, 30)}"` }); } }
  return out;
}

/* ---------- the colour a word stands on ---------- */
const rgb = c => { let m; if (/^#[0-9a-f]{3}$/i.test(c)) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; if ((m = /^#([0-9a-f]{6})/i.exec(c))) { const v = parseInt(m[1], 16); return [v >> 16, v >> 8 & 255, v & 255, 1]; } if ((m = /rgba?\(([^)]+)\)/.exec(c))) { const q = m[1].split(',').map(Number); return [q[0], q[1], q[2], q[3] ?? 1]; } return null; };
const inside = (P, x, y) => { let w = 0; for (const [[x0, y0], [x1, y1]] of P) if (y0 > y !== y1 > y && x < x0 + (y - y0) / (y1 - y0) * (x1 - x0)) w++; const a = P[0] && P[0][0], z = P.length && P[P.length - 1][1]; if (a && (a[1] > y !== z[1] > y) && x < z[0] + (y - z[1]) / (a[1] - z[1]) * (a[0] - z[0])) w++; return w % 2 === 1; };
function ground(R, a) {
  const x = (a.B[0] + a.B[2]) / 2, y = (a.B[1] + a.B[3]) / 2, w = a.B[2] - a.B[0]; let o = [255, 255, 255];
  for (const c of R.C) { if (c.n >= a.n0 || !c.f || !c.veil && !c.solid) continue; const b = c.B; if (b[0] > x || b[2] < x || b[1] > y || b[3] < y || b[2] - b[0] < .6 * w) continue;
    let q; if (typeof c.f === 'string') q = rgb(c.f); else { const { s, p, q: e } = c.f; let u = .5; if (p) { const dx = e[0] - p[0], dy = e[1] - p[1], L = dx * dx + dy * dy; u = L ? Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / L)) : 0; } const S = s.slice().sort((g, h) => g[0] - h[0]); let i = S.findIndex(z => z[0] >= u); if (i < 0) i = S.length - 1; const A = rgb(S[Math.max(0, i - 1)][1]), Z = rgb(S[i][1]); if (!A || !Z) continue; const d = S[i][0] - S[Math.max(0, i - 1)][0], v = d ? (u - S[Math.max(0, i - 1)][0]) / d : 0; q = A.map((z, j) => z + (Z[j] - z) * v); }
    if (!q) continue; if (c.path && !inside(c.path, x, y)) continue; o = o.map((z, i) => z + (q[i] - z) * q[3]); }
  return o.map(Math.round);
}

/* ---------- the repair ---------- */
const name = m => m.s + '|' + m.size + (luma(String(m.c)) < .12 ? '|w' : '');   // white words are never mistaken for dark ones
function listener(F, rec, tap, U) {   // called for every piece of writing; F = repairs by name
  const n = new Map(); let id = 0;
  return (g, run, m) => {
    const key = name(m), i = n.get(key) || 0; if (!m.pale) n.set(key, i + 1); const f = F.get(key), b = f && (f.all || f.near.length === 1 ? f.near[0] : f.near.find(q => q.i === i)), T = g.getTransform(), sc = RENDER.scale;
    if (rec) { const c = { id: m.pale ? -1 : id++, key, i, zone: HOOK.zone, m, pale: m.pale, rim: () => { rec.rims.add(key + i); } }; c.halo = rec.rims.has(key + i) || !!(b && b.halo); rec.cur = c; }
    if (tap) { const r = tap.rims || (tap.rims = new Set()); tap.cur = { m, zone: HOOK.zone, pale: m.pale, rim() { r.add(key + i); }, halo: r.has(key + i) || !!(b && b.halo) }; }
    try {
      const un = U && U.get(key + i); if (m.pale && un && !b) return run({ color: un, force: true });
      if (!b || HOOK.zone) return run();
      const p = new DOMPoint((m.B[0] + m.B[2]) / 2, (m.B[1] + m.B[3]) / 2).matrixTransform(T), dx = b.dx * sc, dy = b.dy * sc, s = b.s; g.save();
      const put = (ax, ay, o) => { g.setTransform(new DOMMatrix([1, 0, 0, 1, p.x + dx + ax * sc, p.y + dy + ay * sc]).scale(s, s).translate(-p.x, -p.y).multiply(T)); run(o); };
      const hush = HOOK.mute; HOOK.mute = true; if (b.halo && !m.pale && !rec) for (let j = 0; j < 8; j++) put(4.5 * Math.cos(j * Math.PI / 4), 4.5 * Math.sin(j * Math.PI / 4), { color: un || (luma(String(m.c)) > .35 ? PALE : '#14141F'), of: m.c, force: true, groups: undefined });
      HOOK.mute = hush; put(0, 0, m.pale && un ? { color: un, force: true } : undefined); g.restore();
    } finally { if (rec) rec.cur = null; if (tap) tap.cur = null; }
  };
}
let X = null, REC = null;
function* rehearse(b, F, times) {   // the board at each moment, as words, lines and boxes
  if (!X) { X = document.createElement('canvas').getContext('2d'); REC = recorder(X, true); }
  const out = [];
  for (const t of times) { const was = RENDER.scale; RENDER.scale = 1; try { X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.save(); REC.clear(); REC.rims = new Set(); HOOK.f = listener(F, REC); HOOK.dry = true; try { b.paint(X, t, {}); } finally { HOOK.dry = false; HOOK.f = null; HOOK.zone = null; X.restore(); } const R = { T: REC.T, S: REC.S, C: REC.C, I: REC.I }, G = wordsOf(R); out.push({ t, R, G, L: faultsOf(R, 1, G, 0) }); } finally { RENDER.scale = was; } yield; }
  return out;
}
const total = Q => Q.reduce((s, q) => s + q.L.reduce((a, f) => a + f.w, 0), 0);
const moments = b => { const out = []; b.Sc.forEach((e, i) => { const z = b.solo && b.Sc[i + 1] ? b.Sc[i + 1].at - .05 : b.dur - .1; for (const f of [.45, .75, 1]) out.push(e.at + (z - e.at) * f); }); out.push(b.dur - .1); return [...new Set(out.map(t => +t.toFixed(2)))].sort((p, q) => p - q).slice(-9); };
const shift = (B, dx, dy, s) => { const cx = (B[0] + B[2]) / 2 + dx, cy = (B[1] + B[3]) / 2 + dy, w = (B[2] - B[0]) / 2 * s, h = (B[3] - B[1]) / 2 * s; return [cx - w, cy - h, cx + w, cy + h]; };
const TRY = [[0, 0]]; for (const r of [8, 14, 22, 32, 44, 58, 76, 96]) for (let i = 0; i < 12; i++) TRY.push([r * Math.cos(i * Math.PI / 6) * 1.35, r * Math.sin(i * Math.PI / 6)]);
// lines of one paragraph move as one
function block(q, a) { const o = [a], S = a.own.m.size; for (const d of [-1, 1]) { let p = a; for (let i = q.G.indexOf(a) + d; q.G[i]; i += d) { const z = q.G[i]; if (!z.own || z.own.zone || Math.abs(z.own.m.size - S) > .5 || Math.abs(Math.abs(z.B[1] + z.B[3] - p.B[1] - p.B[3]) / 2 - S * 1.25) > S * .42 || over(z.B, p.B)[0] < .5 * Math.min(z.B[2] - z.B[0], p.B[2] - p.B[0])) break; o.push(z); p = z; } } return o; }
function solve(Q, F, round) {
  const done = new Set(); const all = Q.flatMap((q, i) => q.L.map(f => ({ f, q, i }))).sort((x, y) => y.f.w - x.f.w || (x.f.a.B[2] - x.f.a.B[0]) - (y.f.a.B[2] - y.f.a.B[0]));
  for (const { f, q } of all) {
    const can = [f.a, f.b].filter(a => a && a.own && !a.own.zone); if (!can.length) continue; const a = can.sort((p, r) => (p.B[2] - p.B[0]) - (r.B[2] - r.B[0]))[0], id = a.own.key + a.own.i; if (done.has(id) || (f.b && f.b.own && done.has(f.b.own.key + f.b.own.i))) continue;
    const M = block(q, a), ids = new Set(M.map(z => z.own.key + z.own.i));
    // everywhere this word is seen, with what surrounds it there
    const V = Q.map(p => { const me = p.G.filter(z => z.own && ids.has(z.own.key + z.own.i)); if (!me.length) return null; const B = me.map(z => z.B).reduce(join), h = home(p.R, me[0]), n = me[0].n, reach = [B[0] - 150, B[1] - 130, B[2] + 150, B[3] + 130]; return { B, h: h && area(h.B) < .3 * W * H ? h.B : null, n, H: p.R.C.filter(c => { const q = c.B, cw = q[2] - q[0], ch = q[3] - q[1]; return c.rect && !c.pale && c.n < me[0].n0 && cw > .4 * (B[2] - B[0]) && cw > 24 && ch > 24 && ch > .8 * (B[3] - B[1]) && cw * ch < .35 * W * H && over(q, reach)[0] > 0 && over(q, reach)[1] > 0; }).map(c => c.B), O: p.G.filter(z => !me.includes(z) && over(z.B, reach)[0] > 0 && over(z.B, reach)[1] > 0).flatMap(z => (z.P.length > 6 ? [z.B] : z.P)), S: p.R.S.filter(z => within(z, reach) > 0 && !(z.n < n && p.G.veil(B, z.n, me[0].n0))), D: p.R.C.filter(c => c.dot && c.veil && !c.pale && c.dot > 5 && c.dot < .9 * a.own.m.size && over(c.B, reach)[0] > 0 && over(c.B, reach)[1] > 0), cov: me[0].halo }; }).filter(Boolean);
    let best = null; const sizes = f.k === 'box' ? [Math.min(1, .94 * Math.min((f.h.B[2] - f.h.B[0] - 8) / (a.B[2] - a.B[0]), (f.h.B[3] - f.h.B[1] - 4) / (a.B[3] - a.B[1])))] : [1, .88];
    for (const s of sizes) for (const [dx, dy] of TRY) for (const rim of f.k === 'dot' ? [true] : [false, true]) {
      if (s < .5) continue; let c = Math.hypot(dx, dy * 1.2) * .06 + (1 - s) * 16 + (rim ? 2.2 : 0);
      for (const v of V) { const B = shift(v.B, dx, dy, s), side = Math.max(5, .5 * a.own.m.size * s), wide = [B[0] - side, B[1] - 3, B[2] + side, B[3] + 3]; if (B[0] < 12 || B[2] > W - 12 || B[1] < TOP - 4 || B[3] > H - 14) c += 60; for (const o of v.O) { const [w, h] = over(wide, o); if (w > 0 && h > 0) c += 25 + Math.min(20, w * h / 200); } if (v.h && (B[0] < v.h[0] + 2 || B[2] > v.h[2] - 2 || B[1] < v.h[1] + 1 || B[3] > v.h[3] - 1)) c += 40; if (rim && v.h) c += 1; for (const q of v.H) { const X = (B[0] + B[2]) / 2, Y = (B[1] + B[3]) / 2; if (X > q[0] && X < q[2] && Y > q[1] && Y < q[3] && (B[0] < q[0] || B[2] > q[2] || B[1] < q[1] || B[3] > q[3])) { c += 25; break; } } for (const d of v.D) { const [w, h] = over(B, d.B); if (w > 0 && h > 0) { c += rim || v.cov ? .4 : 3; break; } } let l = 0; for (const z of v.S) { const w = within(z, B); if (w > 0 && !(rim || v.cov) ) l += w; else if (w > 0 && z.n > v.n) l += w; } if (l > 5) c += 14 + Math.min(12, l / 12); if (best && c > best.c) break; }
      if (!best || c < best.c) best = { c, dx, dy, s, halo: rim };
    }
    if (!best || (!best.dx && !best.dy && best.s === 1 && !best.halo)) continue;
    const c0 = M.map(z => z.B).reduce(join), mx = (c0[0] + c0[2]) / 2, my = (c0[1] + c0[3]) / 2;
    for (const z of M) { const k = z.own.key, was = F.get(k) || { near: [], all: false }, old = was.near.find(e => e.i === z.own.i), zx = (z.B[0] + z.B[2]) / 2 - mx, zy = (z.B[1] + z.B[3]) / 2 - my, nw = { i: z.own.i, dx: (old ? old.dx : 0) + best.dx + zx * (best.s - 1), dy: (old ? old.dy : 0) + best.dy + zy * (best.s - 1), s: (old ? old.s : 1) * best.s, halo: best.halo || (old && old.halo) }; if (old) was.near.splice(was.near.indexOf(old), 1); was.near.push(nw); was.all = Q.every(p => p.G.filter(e => e.own && e.own.key === k).length <= 1); F.set(k, was); done.add(k + z.own.i); }
  }
  void round; return done.size;
}
const copy = F => new Map([...F].map(([k, v]) => [k, { all: v.all, near: v.near.map(q => ({ ...q })) }]));
// a picture whose ink reaches past its own space is drawn smaller and moved until all of it is inside
// the space this board is laid out in (a zoomed board has its own)
export const space = b => { const M = b.M; W = M.W; H = M.H; LEFT = M.X0 - 36; RIGHT = M.X1 + 40; TOP = M.Y0 - 36; FLOOR = M.Y1 + (b.z > 1 ? 36 : 72); };
function fitAll(b, Q) {
  let any = false; b.Sc.forEach((e, i) => {
    if (b.full || b.fills(e)) return; let B = null; for (const q of Q) { const z = q.R.I.get(i); if (z) B = B ? join(B, z) : z; } if (!B) return;
    const A = [b.rows.length || e.R.x > LEFT + 60 ? e.R.x - 34 : LEFT, TOP, b.Sc.some(z => z !== e && z.R.x > e.R.x + 10) ? e.R.x + e.R.w + 30 : RIGHT, b.strip ? Math.min(FLOOR, b.strip) : FLOOR];
    if (B[0] >= A[0] - 4 && B[1] >= A[1] - 4 && B[2] <= A[2] + 4 && B[3] <= A[3] + 4) return;
    const s = Math.max(.45, Math.min(1, (A[2] - A[0]) / (B[2] - B[0]), (A[3] - A[1]) / (B[3] - B[1]))), w = (B[2] - B[0]) * s, h = (B[3] - B[1]) * s, at = (lo, hi, v, z) => (z >= hi - lo ? (lo + hi - z) / 2 : Math.max(lo, Math.min(hi - z, v)));
    const x = at(A[0], A[2], (B[0] + B[2] - w) / 2, w), y = at(A[1], A[3], (B[1] + B[3] - h) / 2, h), o = b.fit[i] || { s: 1, x: 0, y: 0 };
    b.fit[i] = { s: o.s * s, x: o.x * s + x - B[0] * s, y: o.y * s + y - B[1] * s }; b.G.fits.push(i + ': ' + s.toFixed(2)); any = true;
  }); return any;
}
// a picture that leaves its space half empty is drawn larger, in the middle of it
function growAll(b, Q, most) {
  let any = false; if (b.Sc.length !== 1) return any; b.Sc.forEach((e, i) => {
    if (b.full || e.set || b.fills(e) || e.k === 'thought' || e.art && e.art.enter === 'none') return; let B = null; for (const q of Q) { const z = q.R.I.get(i); if (z) B = B ? join(B, z) : z; } if (!B) return;
    const A = [Math.max(LEFT + 8, e.R.x - 20), Math.max(TOP + 8, e.R.y - 10), Math.min(RIGHT - 8, e.R.x + e.R.w + 20), Math.min(FLOOR - 24, b.strip || FLOOR, e.R.y + e.R.h + 40)], bw = B[2] - B[0], bh = B[3] - B[1]; if (bw < 60 || bh < 40) return;
    const s = Math.min(most, .93 * (A[2] - A[0]) / bw, .93 * (A[3] - A[1]) / bh); if (s < 1.06) return; const o = b.fit[i] || { s: 1, x: 0, y: 0 }, x = (A[0] + A[2] - bw * s) / 2, y = (A[1] + A[3] - bh * s) / 2;
    b.fit[i] = { s: o.s * s, x: o.x * s + x - B[0] * s, y: o.y * s + y - B[1] * s }; b.G.grown = +s.toFixed(2); any = true;
  }); return any;
}
function* work(b) {   // b stands in for a board: its own repairs, everything else shared
  b.G = { F: new Map(), left: [], fits: [], U: new Map(), first: 0 }; b.fit = {};
  try {
    for (const f of b.early ? b.early() : []) while (!f()) yield;   // heavy shapes are built in slices first
    const T = moments(b); let Q = yield* rehearse(b, b.G.F, T); if (fitAll(b, Q)) Q = yield* rehearse(b, b.G.F, T); let now = total(Q); for (const most of [1.7, 1.3]) { const keep = b.fit; b.fit = { ...keep }; if (!growAll(b, Q, most)) { b.fit = keep; break; } yield; const N = yield* rehearse(b, b.G.F, T), v = total(N); if (v <= now) { Q = N; now = v; break; } b.fit = keep; b.G.grown = 0; } b.G.first = Q.reduce((s, q) => s + q.L.length, 0);
    for (let r = 0; r < 4 && now > 0; r++) { const F = copy(b.G.F); if (!solve(Q, F, r)) break; yield; const N = yield* rehearse(b, F, T), v = total(N); if (v < now) { b.G.F = F; Q = N; now = v; } else { if (GUARD.log) console.log('round', r, now, v, N.flatMap(q => q.L.map(f => f.say)).join(' | ')); break; } }
    // a picture that still reaches into the writing beside it, or past the edge, is made a little smaller
    if (now > 0 && Q.some(q => q.L.some(f => f.k === 'off' || (f.a.own && f.a.own.zone) || (f.b && f.b.own && f.b.own.zone)))) for (const [s, dx] of [[.92, 0], [.92, 24], [.84, 20], [.76, 0]]) { const keep = b.fit; b.fit = { ...keep }; b.Sc.forEach((e, i) => { if (b.fills(e)) return; const o = keep[i] || { s: 1, x: 0, y: 0 }, cx = e.R.x + e.R.w / 2, cy = e.R.y + e.R.h / 2; b.fit[i] = { s: o.s * s, x: o.x * s + cx * (1 - s) + dx, y: o.y * s + cy * (1 - s) }; }); const N = yield* rehearse(b, b.G.F, T), v = total(N); if (v < now) { Q = N; now = v; if (!v) break; } else b.fit = keep; }
    // every rim takes the colour behind its word
    for (const q of Q) for (const a of q.G) if (a.own && !a.own.zone && a.halo) { const k = a.own.key + a.own.i; if (b.G.U.has(k)) continue; const u = ground(q.R, a); if (Math.min(...u) < 250) b.G.U.set(k, 'rgb(' + u.join(',') + ')'); }
    b.G.left = [...new Set(Q.flatMap(q => q.L.map(f => f.say)))]; if (b.G.F.size || b.G.fits.length) GUARD.repaired++;
  } catch (e) { console.warn('guard', e); b.G.F = new Map(); b.fit = {}; }
}
const stand = b => Object.create(b, { G: { value: undefined, writable: true }, fit: { value: {}, writable: true } });
const settle = (b, w, ms) => { b.G = w.G; b.fit = w.fit; GUARD.boards++; GUARD.ms += b.G.ms = ms; return b.G; };
export function guard(b) { const t0 = performance.now(), w = stand(b); space(b); for (const q of work(w)) void q; return settle(b, w, performance.now() - t0); }
// the same, a few milliseconds at a time, while the lecture plays. until() says how long this turn may last
export function guardSlowly(b) { const w = stand(b), J = work(w), mark = b.S; let ms = 0, over = false; return { b, turn(until) { space(b); while (!over) { const t = performance.now(); over = J.next().done || b.S !== mark; ms += performance.now() - t; if (!until()) break; } if (over && b.S === mark && w.G) settle(b, w, ms); return over; } }; }
const NONE = new Map();
export const dress = b => (GUARD.tap ? listener(b.G ? b.G.F : NONE, null, GUARD.tap, b.G && b.G.U) : b.G && (b.G.F.size || b.G.U.size) ? listener(b.G.F, null, null, b.G.U) : null);
