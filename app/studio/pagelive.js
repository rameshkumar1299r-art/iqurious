/* What a table or a figure on the page becomes once it is lifted off: its own numbers fly to the axes and meet as dots, a moving point
   draws the curve through them, two points close in on the limit from both sides, and everything settles back into the page. */
import { clamp, lerp, eo, eio, polyline, line, P } from './kit.js'; import { bookMath, INKY, GREYED, PAPERY, drawAtomBook } from './pageset.js'; import { BOOK } from './lib/fonts.js'; import { toTeX } from './expr.js';
export const glide = u => { u = clamp(u); return u * u * u * (10 - 15 * u + 6 * u * u); };   // how a hand moves: no jerk at either end
export const words = (g, s, x, y, size, c = INKY, al = 'center', st = '') => { g.font = `${st === 'i' ? 'italic ' : ''}${st === 'b' ? 700 : 400} ${size}px "${BOOK.serif}"`; g.textAlign = al; g.fillStyle = c; g.fillText(s, x, y); g.textAlign = 'left'; };
export const formula = (g, src, x, y, size, c = INKY, al = 'center') => { const L = bookMath(src, 48), k = size / 48, X = al === 'center' ? x - L.w * k / 2 : al === 'right' ? x - L.w * k : x; g.save(); g.translate(X, y); g.scale(k, k); for (const a of L.atoms) drawAtomBook(g, a, a.x, a.y, c); g.restore(); return L.w * k; };
const minus = v => String(v).replace('-', '−'), fine = (a, b, n) => { const s = (b - a) / n, p = 10 ** Math.floor(Math.log10(s)), r = s / p; return (r < 1.5 ? 1 : r < 3.5 ? 2 : r < 7.5 ? 5 : 10) * p; };
export const ticks = (a, b, n) => { const s = fine(a, b, n), o = []; for (let v = Math.ceil(a / s - 1e-9) * s; v <= b + s * 1e-6; v += s) o.push(+v.toFixed(10)); return o; };
/* the limit from the numbers themselves: both sides, ever closer; null where they do not agree */
export function limitOf(f, a) { const side = s => { let p = NaN, q = NaN; for (const d of [1e-3, 1e-4, 1e-5]) { p = q; q = f(a + s * d); } return Math.abs(q - p) < 1e-2 * Math.max(1, Math.abs(q)) ? q + (q - p) / 9 : NaN; }, l = side(-1), r = side(1), nice = v => { const z = +v.toPrecision(6), w = Math.round(z * 1e4) / 1e4; return Math.abs(v - w) < 2e-5 * Math.max(1, Math.abs(v)) ? w : z; }; return { l: Number.isFinite(l) ? nice(l) : null, r: Number.isFinite(r) ? nice(r) : null, L: Number.isFinite(l) && Number.isFinite(r) && Math.abs(l - r) < 1e-3 * Math.max(1, Math.abs(l)) ? nice((l + r) / 2) : null }; }
/* the window of the graph */
export function windowOf(f, xs, a, ys, pad = .14) { let x0 = Math.min(...xs), x1 = Math.max(...xs); const px = (x1 - x0) * pad || (pad ? 1 : 0); const low = x0; x0 -= px; x1 += px; if (low >= 0 && x0 < 0) x0 = 0; const Y = [...(ys || [])]; if (f) for (let i = 0; i <= 60; i++) { const v = f(lerp(x0, x1, i / 60)); if (Number.isFinite(v)) Y.push(v); } Y.sort((p, q) => p - q); let y0 = Y[Math.floor(Y.length * .02)], y1 = Y[Math.ceil(Y.length * .98) - 1]; const h = y1 - y0 || 1; if (y0 > 0 && y0 < h * .6) y0 = 0; else y0 -= h * .1; y1 += h * .06; return { x0, x1, y0, y1, a }; }

/* a plot in any rectangle; the page's small figure and the big live one are the same drawing */
export function plot(g, Q, box, o = {}) {
  const [bx0, by0, bx1, by1] = box, s = o.s ?? 1, { x0, x1, y0, y1 } = Q.W, X = x => lerp(bx0, bx1, (x - x0) / (x1 - x0)), Y = y => lerp(by1, by0, (y - y0) / (y1 - y0)), u = o.axes ?? 1, ink = o.ink || INKY, lw = 2.2 * s;
  if (u <= .01) return { X, Y }; line(g, bx0, by1, lerp(bx0, bx1 + 14 * s, u), by1, ink, lw * .8); line(g, bx0, by1, bx0, lerp(by1, by0 - 14 * s, u), ink, lw * .8);
  if (u > .9) { const v = (u - .9) * 10; g.save(); g.globalAlpha *= v; formula(g, Q.v || 'x', bx1 + 30 * s, by1 + 8 * s, 27 * s, ink); formula(g, Q.y || 'y', bx0, by0 - 28 * s, 27 * s, ink); g.restore(); }
  for (const [v, w] of o.tx || []) { line(g, X(v), by1, X(v), by1 + 7 * s * w, ink, lw * .7); g.save(); g.globalAlpha *= w; words(g, minus(v), X(v), by1 + 33 * s, 25 * s, ink); g.restore(); }
  for (const [v, w] of o.ty || []) { line(g, bx0, Y(v), bx0 - 7 * s * w, Y(v), ink, lw * .7); g.save(); g.globalAlpha *= w; words(g, minus(v), bx0 - 15 * s, Y(v) + 8 * s, 25 * s, ink, 'right'); g.restore(); }
  if (Q.f && (o.curve ?? 1) > 0) { const n = 260, all = Q.pts || (Q.pts = Array.from({ length: n + 1 }, (_, i) => { const x = lerp(x0, x1, i / n); return [x, Q.f(x)]; })), end = lerp(x0, x1, o.curve ?? 1); let run = []; const go = () => { if (run.length > 1) polyline(g, run, o.c || P.blue, (o.lw || 4) * s); run = []; }; for (const [x, y] of all) { if (x > end) break; if (!Number.isFinite(y) || y > y1 + (y1 - y0) * .06 || y < y0 - (y1 - y0) * .06) { go(); continue; } run.push([X(x), Y(y)]); } const ye = Q.f(end); if (run.length && Number.isFinite(ye) && ye <= y1 * 1.06 + 1e-9) run.push([X(end), Y(ye)]); go(); }
  return { X, Y };
}
export const dotAt = (g, x, y, r, c, open) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = open ? '#FFFEFA' : c; g.fill(); if (open) { g.lineWidth = r * .42; g.strokeStyle = c; g.stroke(); } };

/* the whole life of a lifted table or figure. M = { p: paragraph, f, a, t: {a, dots, curve, limit, back} }, R = where it lives, at(x, y) = page point on the stage, z = page scale */
export function live(g, M, t, R, at, z) {
  const T = M.t, S = Math.min(R.w / 860, R.h / 800), full = [R.x + 104 * S, R.y + 118 * S, R.x + R.w - 74 * S, R.y + R.h - 122 * S], back = T.back === undefined ? 0 : clamp((t - T.back) / 1.3), gone = eio(back); if (t < T.a || back >= 1) return;
  const Q = M.Q, home = M.p.kind === 'fig' ? [...at(M.p.plot[0], M.p.plot[1]), ...at(M.p.plot[2], M.p.plot[3])] : null, uf = home ? glide((t - T.a) / 1.3) * (1 - glide(back)) : 1, box = home ? home.map((v, i) => lerp(v, full[i], uf)) : full, s = home ? lerp(z * 1.32, S, uf) : S, f = Q.f, lim = T.limit !== undefined && t > T.limit ? (t - T.limit) / (T.limDur || 5) : 0, A = M.a;
  // a figure leaves on its own piece of the page: at the first moment it is exactly the printed one, and nothing it passes shows through
  if (home && uf < 1) { const a = clamp((1 - uf) / .22), up = Math.sin(Math.PI * uf), b = [box[0] - 62 * s, box[1] - 60 * s, box[2] + 52 * s, box[3] + 44 * s], w = b[2] - b[0], h = b[3] - b[1]; g.save(); g.globalAlpha *= a; for (let i = 7; i > 0 && up > .02; i--) { const e = i * i * .8 * S * up; g.fillStyle = 'rgba(40,34,20,.016)'; g.beginPath(); g.roundRect(b[0] - e * .6, b[1] - e * .3, w + e * 1.2, h + e * 1.3, 6 + e); g.fill(); } g.fillStyle = PAPERY; g.beginPath(); g.roundRect(b[0], b[1], w, h, 6 * S * clamp(uf * 8)); g.fill(); g.restore(); }
  g.save(); if (!home) g.globalAlpha *= 1 - gone * gone;
  const cu = Q.f ? (home ? 1 : T.curve === undefined ? 0 : glide((t - T.curve) / (T.curDur || 3))) : 0, ax = home ? 1 : eio(clamp((t - T.a - .5) / .9));
  // tick numbers: with a table they are the table's own numbers, kept where there is room
  const tx = [], ty = [], room = (L, v, d) => L.every(q => Math.abs(q[0] - v) > d), rowsN = M.rows.length, D = T.rowDur || [], dx = (Q.W.x1 - Q.W.x0) * 66 * S / (full[2] - full[0]), dy = (Q.W.y1 - Q.W.y0) * 36 * S / (full[3] - full[1]), L0 = A !== null && M.lim.L !== null ? M.lim.L : null;
  if (home) { const w = 1; ticks(Q.W.x0, Q.W.x1, 5).forEach(v => tx.push([v, w])); ticks(Q.W.y0, Q.W.y1, 4).forEach(v => ty.push([v, w])); }
  const near = A === null ? 0 : eo(clamp(lim * 6)); if (near > 0) { tx.unshift([A, near]); }
  const settled = lim >= .8 && L0 !== null ? eo((lim - .8) * 6) : 0; const fly = [];
  M.rows.forEach((r, i) => { const q = (t - T.dots - D[i][0]) / D[i][1]; if (q <= 0) return; fly.push([r, i, clamp(q)]); if (A !== null && Math.abs(r.x - A) < dx) return; if (q >= .5 && room(tx, r.x, dx)) tx.push([r.x, clamp((q - .5) * 8)]); if (q >= .55 && room(ty, r.y, dy) && (L0 === null || Math.abs(r.y - L0) > dy)) ty.push([r.y, clamp((q - .55) * 8)]); });
  if (settled) { for (let i = ty.length - 1; i >= 0; i--) if (Math.abs(ty[i][0] - L0) < dy) ty.splice(i, 1); }
  const { X, Y } = plot(g, Q, box, { s, axes: ax, tx, ty, curve: cu, lw: home ? lerp(3.1, 4.4, uf) : 4.4, c: P.blue });
  if (home && uf < 1 && M.p.lim && M.p.lim.L !== null && settled < .5) { const F = M.p.G.a, L = M.p.lim.L; g.save(); g.globalAlpha *= 1 - uf; line(g, X(F), box[3], X(F), Y(L), GREYED, 1.5 * s, { dash: [4.5 * s, 4.5 * s] }); line(g, X(F), Y(L), box[0], Y(L), GREYED, 1.5 * s, { dash: [4.5 * s, 4.5 * s] }); dotAt(g, X(F), Y(L), 5.3 * s, P.blue); g.restore(); }
  if (cu > 0 && cu < 1 && !home) { const xe = lerp(Q.W.x0, Q.W.x1, cu), ye = f(xe); if (Number.isFinite(ye)) dotAt(g, X(xe), Y(ye), 10 * S, P.blue); }
  // what is drawn is always named
  if (Q.src && cu >= .98 && uf > .9) { g.save(); g.globalAlpha *= home ? (uf - .9) * 10 : clamp((t - T.curve - (T.curDur || 3)) / .5 + .1); formula(g, `${Q.y || 'y'} = ${toTeX(Q.src).replace(/(?<![A-Za-z\\])x(?![A-Za-z])/g, Q.v || 'x')}`, (box[0] + box[2]) / 2, box[3] + 92 * S, 32 * S, P.blue); g.restore(); }
  // rows on their way: a number from the x column goes to the x axis, its partner to the other axis, and where they meet is the dot
  for (const [r, , q] of fly) {
    const u1 = glide(q / .5), u2 = glide((q - .08) / .5), gx = X(r.x), gy = Y(r.y), cut = eio((q - .5) / .28), done = clamp((q - .78) / .14), fade = 1 - clamp((q - .86) / .14), num = (c, tx1, ty1, u, al) => { if (u >= 1 && q > .62) return; const [cx, cy] = at((c.x0 + c.x1) / 2, c.base), s0 = c.size * z, bend = Math.sin(Math.PI * u) * 46 * S, x = lerp(cx, tx1, u), y = lerp(cy, ty1, u) - bend; g.save(); g.globalAlpha *= u >= 1 ? clamp((.62 - q) / .1) : 1; words(g, c.t, x, y, lerp(s0, 25 * S, u), P.blue, al); g.restore(); };
    num(r.cx, gx, box[3] + 33 * S, u1, 'center'); num(r.cy, box[0] - (17 + r.cy.t.length * 6.2) * S, gy + 8 * S, u2, 'center');
    if (cut > 0 && fade > 0) { g.save(); g.globalAlpha *= fade * .8; line(g, gx, box[3], gx, lerp(box[3], gy, cut), P.blue, 2 * S, { dash: [6 * S, 6 * S] }); line(g, box[0], gy, lerp(box[0], gx, cut), gy, P.blue, 2 * S, { dash: [6 * S, 6 * S] }); g.restore(); }
    if (done > 0) { const b = eio(back), home2 = b > 0 ? at((r.cx.x0 + r.cy.x1) / 2, r.cx.base - r.cx.size * .3) : null; dotAt(g, home2 ? lerp(gx, home2[0], b) : gx, home2 ? lerp(gy, home2[1], b) : gy, 8 * S * eo(done), INKY); }
  }
  if (lim > 0 && A !== null) limit(g, M, lim, X, Y, box, home ? s : S, R, settled, S, clamp(1 - back * 4));
  g.restore();
}
/* both sides close in. The coloured stretch on the x axis is how near x is; the one on the y axis is how near that keeps f(x) */
function limit(g, M, lim, X, Y, box, S, R, settled, Z = S, title = 1) {
  const { f, W, src } = M.Q, A = M.a, far = Math.min(A - W.x0, W.x1 - A) * .8, u = glide(lim / .72), d = far * (.001 / far) ** u, L = M.lim; const cl = P.coral, cr = P.violet, one = (x, c) => { const y = f(x); if (!Number.isFinite(y)) return; const a = 1 - settled; if (a > 0) { g.save(); g.globalAlpha *= a * .85; line(g, X(x), box[3], X(x), Y(y), c, 2 * S, { dash: [5 * S, 6 * S] }); line(g, X(x), Y(y), box[0], Y(y), c, 2 * S, { dash: [5 * S, 6 * S] }); g.restore(); line(g, X(x), box[3], X(A), box[3], c, 7 * S * a); const yl = c === cl ? L.l : L.r; if (yl !== null) line(g, box[0], Y(y), box[0], Y(yl), c, 7 * S * a); } dotAt(g, X(x), Y(y), 9.5 * S, c); };
  one(A - d, cl); one(A + d, cr);
  const say = (x, c, px) => { const y = f(x); g.save(); g.globalAlpha *= clamp(lim * 8) * clamp(1 - settled * 2.2); words(g, 'x', px, R.y + 34 * S, 29 * S, c, 'left', 'i'); words(g, `= ${minus(x.toFixed(3))}`, px + 22 * S, R.y + 34 * S, 29 * S, c, 'left'); formula(g, 'f(x)', px + 152 * S, R.y + 34 * S, 29 * S, c, 'left'); words(g, `= ${minus(y.toFixed(3))}`, px + 206 * S, R.y + 34 * S, 29 * S, c, 'left'); g.restore(); };
  if (settled < 1) { say(A - d, cl, R.x + 66 * S); say(A + d, cr, R.x + 458 * S); }
  if (L.L !== null && settled > 0) { const hole = !Number.isFinite(f(A)) || Math.abs(f(A) - L.L) > 1e-3; g.save(); line(g, X(A), box[3], X(A), lerp(box[3], Y(L.L), settled), P.blue, 2.4 * S, { dash: [7 * S, 7 * S] }); line(g, X(A), Y(L.L), lerp(X(A), box[0], settled), Y(L.L), P.blue, 2.4 * S, { dash: [7 * S, 7 * S] }); dotAt(g, X(A), Y(L.L), 11 * S, P.blue, hole); words(g, minus(L.L), box[0] - 15 * S, Y(L.L) + 9 * S, 30 * S, P.blue, 'right', 'b'); g.globalAlpha *= clamp(settled * 2 - 1) * title; formula(g, `\\lim_{x \\to ${A}} ${/[+-]/.test(toTeX(src).slice(1)) ? `\\left(${toTeX(src)}\\right)` : toTeX(src)} = ${L.L}`, R.x + R.w / 2, R.y + 34 * Z, 44 * Z, INKY); g.restore(); }
  else if (L.L === null && lim > .8) { g.save(); g.globalAlpha *= eo((lim - .8) * 6); words(g, L.l !== null && L.r !== null ? `from the left ${minus(L.l)}, from the right ${minus(L.r)}: no single limit` : 'the values do not settle: no limit', R.x + R.w / 2, R.y + 84 * S, 29 * S, INKY); g.restore(); }
  void GREYED;
}
