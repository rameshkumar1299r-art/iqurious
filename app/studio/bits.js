/* small shared pieces for the everyday scenes: a cell with words in it, a caption, a stepper, a soft box */
import { INK, MUTE, GREY, P, clamp, eo, eio, tint, line, rrect, math, txt, nice, lerp, lay, halo } from './kit.js'; import { W, mono } from './scenes-more.js';
export const RAD = Math.PI / 180, COL = [P.blue, P.coral, P.green, P.violet, P.gold, P.teal || P.cyan];
export const tex = (g, s, x, y, size = 1, o = {}) => txt(g, math(s, size < 8 ? size * 46 : size), x, y, { halo: true, ...o });
export const faded = (g, u, f) => { if (u <= 0) return; g.save(); g.globalAlpha *= clamp(u); f(); g.restore(); };
export const box = (g, x, y, w, h, f, c, r = 10, lw = 3) => { rrect(g, x, y, w, h, r); if (f) { g.fillStyle = f; g.fill(); } if (c) { g.strokeStyle = c; g.lineWidth = lw; g.stroke(); } };
/* a cell centred on x, y */
export const cell = (g, s, x, y, w, h, o = {}) => faded(g, o.u ?? 1, () => { box(g, x - w / 2, y - h / 2, w, h, o.fill ?? tint(o.c || P.blue, .1), o.edge || null, o.r ?? Math.min(12, h * .18), o.lw || 3); if (s !== '' && s != null) W(g, String(s), x, y, { size: o.size || Math.min(44, h * .46), weight: 600, halo: false, color: o.color || INK }); });
/* the one line under a picture */
export const under = (g, R, s, u, c = MUTE, size = 34, dy = 0) => { const weight = c === MUTE ? 500 : 600, wd = q => lay(q, size, { weight, words: true }).w, w = wd(s); if (typeof s === 'string' && w * 27 > R.w * size) { const at = [...s.matchAll(/ /g)].map(m => m.index); if (at.length) { const k = at.reduce((a, b) => { const c2 = i => Math.max(wd(s.slice(0, i)), wd(s.slice(i + 1))) - (/[,:;]/.test(s[i - 1]) ? 60 : 0); return c2(b) < c2(a) ? b : a; }), L = [s.slice(0, k), s.slice(k + 1)], z = Math.max(24, Math.min(size, 31, size * R.w / Math.max(...L.map(wd)))); L.forEach((q, i) => W(g, q, R.x + R.w / 2, R.y + R.h - 28 - dy + (i - .5) * z * 1.22, { size: z, weight, color: c, u })); return; } } return W(g, s, R.x + R.w / 2, R.y + R.h - 28 - dy, { size: w > R.w ? Math.max(24, size * R.w / w) : size, weight, color: c, u }); };
/* which step of n are we on: whole number and how far through it (0..1) */
export const stepper = (E, n, t0 = .6, each = .8) => { const t = clamp((E.t - t0) / each, 0, n), i = Math.min(n, Math.floor(t)); return { i, f: i >= n ? 1 : t - i, done: t >= n }; };
export const pace = (n, total = 7, max = .9) => Math.min(max, total / Math.max(1, n));
export { W, mono };
/* A picture and its working. Side by side when there is room; working underneath when the column is narrow. Never tiny. */
export const split = (R, o = {}) => { const side = R.w >= (o.at ?? 1050), tw = o.tw ?? Math.min(620, R.w * .4), th = Math.min(R.h * .5, o.th ?? 210); return side ? { side, P: { x: R.x, y: R.y, w: R.w - tw - 50, h: R.h }, T: { x: R.x + R.w - tw, y: R.y, w: tw, h: R.h, side } } : { side, P: { x: R.x, y: R.y, w: R.w, h: R.h - th }, T: { x: R.x, y: R.y + R.h - th + 10, w: R.w, h: th - 10, side } }; };
/* n columns of T when it lies underneath, n rows when it stands beside */
export const slot = (T, i, n) => (T.side ? { ...T, y: T.y + T.h * i / n, h: T.h / n } : { ...T, x: T.x + T.w * i / n + 10, w: T.w / n - 20 });
/* rows of working: { s, words, size, color, weight, u, gap } fitted to the width and centred as a block */
export const notes = (g, T, rows) => { const L = rows.map(r => { const mk = z => (r.words ? lay(r.s, z, { weight: r.weight, words: true }) : math(r.s, z)), z = r.size || (r.words ? 34 : 46); let l = mk(z); if (l.w > T.w) l = mk(Math.max(24, z * T.w / l.w)); return l; }), hs = L.map((l, i) => l.asc + l.desc + (i ? rows[i].gap ?? 26 : 0)), sum = hs.reduce((a, b) => a + b, 0), sq = Math.min(1, T.h / sum); let y = T.y + (T.h - sum * sq) / 2; L.forEach((l, i) => { y += (hs[i] - (l.asc + l.desc) / 2) * sq; const r = rows[i]; if ((r.u ?? 1) > 0) halo(g, l, T.side ? T.x : T.x + T.w / 2, y, { align: T.side ? 'left' : 'center', valign: 'mid', color: r.color || INK, reveal: r.u ?? 1 }); y += (l.asc + l.desc) / 2 * sq; }); };
