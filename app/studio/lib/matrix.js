// Bracketed column vectors and matrices, and a line of maths pieces around them.
// Everything is measured inside draw() (math() needs the canvas), and every call is pure in time.
import { INK, clamp, eo, tint } from './core.js';
import { rrect, stroke } from './draw.js';
import { math, rich, draw } from './type.js';

// house sizes: main maths, body, labels (CALC.md §J)
export const SIZE = { main: 48, body: 36, label: 30 };
export const HL = '#0E7490';                          // darker cyan: the active step
const sz = s => (typeof s === 'string' ? SIZE[s] : s) ?? SIZE.main;
const prog = (o, at, dur) => (o.u != null ? o.u : o.T && at != null ? o.T.p(at, dur ?? .9) : 1);

// geometry of a matrix (rows of entries) at size s, with no drawing
export function matSize(rows, size) {
  const s = sz(size), nr = rows.length, nc = rows[0].length;
  const Ls = rows.map(r => r.map(e => math(String(e), s)));
  const cw = Array.from({ length: nc }, (_, j) => Math.max(...Ls.map(r => r[j].w)));
  const gap = s * .72, pad = s * .34, bw = s * .18, lh = s * (rows.some(r => r.some(e => /\\frac/.test(e))) ? 1.62 : 1.08), h = lh * nr + s * .32;
  const w = cw.reduce((a, b) => a + b, 0) + gap * (nc - 1) + 2 * pad;
  return { s, nr, nc, Ls, cw, gap, pad, bw, lh, h, w };
}

// a matrix in square brackets. x is the left edge (align: 'center' | 'right' move it), y the middle.
// o: size (px or 'main'/'body'), color (brackets and default ink), cols [colour per column],
//    colors [[colour per entry]] (null = default), u (0→1) or T + at (+ dur) for draw-on by cue,
//    hl: { row: i | col: j | entry: [i, j], u | at, dur, color } (or an array of them).
// Returns the box { x, y, w, h, top, bot, cell(i, j) → [cx, cy] } (also when not yet drawn).
export function mat(g, x, y, rows, o = {}) {
  const M = matSize(rows, o.size), { s, nr, nc, Ls, cw, gap, pad, bw, lh, h, w } = M;
  if (o.align === 'center') x -= w / 2; else if (o.align === 'right') x -= w;
  const cx = []; { let c = x + pad; for (const wj of cw) { cx.push(c + wj / 2); c += wj + gap; } }
  const ry = i => y + lh * (i - (nr - 1) / 2);
  const box = { x, y, w, h, top: y - h / 2, bot: y + h / 2, size: s, cell: (i, j) => [cx[j], ry(i)], colX: j => cx[j], rowY: ry };
  const u = prog(o, o.at, o.dur); if (u <= 0) return box;
  const c = o.color || INK;
  for (const H of [].concat(o.hl || [])) hilite(g, M, box, H, o);
  const k = eo(clamp(u * 1.8)), top = y - h / 2 * k, bot = y + h / 2 * k;
  g.save(); g.strokeStyle = c; g.lineWidth = Math.max(2.4, s / 18); g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
  g.moveTo(x + bw, top); g.lineTo(x, top); g.lineTo(x, bot); g.lineTo(x + bw, bot);
  g.moveTo(x + w - bw, top); g.lineTo(x + w, top); g.lineTo(x + w, bot); g.lineTo(x + w - bw, bot); g.stroke(); g.restore();
  for (let j = 0; j < nc; j++) {
    const r = clamp((u - .3 - .3 * j / nc) / .4);     // columns write on left to right
    if (r <= 0) continue;
    for (let i = 0; i < nr; i++) {
      const col = (o.colors && o.colors[i] && o.colors[i][j]) || (o.cols && o.cols[j]) || c;
      draw(g, Ls[i][j], cx[j], ry(i), { align: 'center', valign: 'mid', color: col, reveal: r });
    }
  }
  return box;
}

// a column vector: mat with one column; colors may be a flat list, one per entry
export function col(g, x, y, entries, o = {}) {
  const colors = o.colors && o.colors.map(c => (Array.isArray(c) ? c : [c]));
  return mat(g, x, y, entries.map(e => [e]), { ...o, colors });
}

// a soft rounded frame round a row, a column or an entry; opens from the centre
function hilite(g, M, box, H, o) {
  const u = H.u != null ? H.u : o.T && H.at != null ? o.T.p(H.at, H.dur ?? .6) : 1;
  if (u <= 0) return;
  const { s, nr, nc, cw, lh } = M, m = s * .16;
  const i0 = H.entry ? H.entry[0] : H.row ?? 0, i1 = H.entry ? H.entry[0] : H.row ?? nr - 1;
  const j0 = H.entry ? H.entry[1] : H.col ?? 0, j1 = H.entry ? H.entry[1] : H.col ?? nc - 1;
  const x0 = box.colX(j0) - cw[j0] / 2 - m, x1 = box.colX(j1) + cw[j1] / 2 + m;
  const y0 = box.rowY(i0) - lh / 2 + 2, y1 = box.rowY(i1) + lh / 2 - 2;
  const k = eo(clamp(u)), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 * k, hh = (y1 - y0) / 2 * (.4 + .6 * k);
  const c = H.color || HL;
  g.save(); rrect(g, mx - hw, my - hh, 2 * hw, 2 * hh, Math.min(12, hw)); g.fillStyle = tint(c, .09); g.fill(); stroke(g, c, 2.6); g.restore();
}

// pieces on one middle line, left to right: { m: tex } | { t: 'rich words' } | { v: [entries] } | { M: rows },
// each with color, cols, colors, hl, u or at (cue). o: size, gap, u, T, dur. Returns the left edges (+ the end) and .boxes.
export function row(g, x, y, items, o = {}) {
  const s = sz(o.size), gap = o.gap ?? s * .3, xs = [], boxes = []; let cx = x;
  for (const it of items) {
    const u = it.u ?? (o.T && it.at != null ? o.T.p(it.at, it.dur ?? o.dur ?? .9) : o.u ?? 1); xs.push(cx);
    if (it.v || it.M) {
      const b = mat(g, cx, y, it.M || it.v.map(e => [e]), { size: s, color: it.color, cols: it.cols, u, T: o.T, hl: it.hl,
        colors: it.colors && (it.M ? it.colors : it.colors.map(c => [c])) });
      boxes.push(b); cx += b.w + gap;
    } else {
      const L = it.t != null ? rich(it.t, it.size ?? SIZE.body, { color: it.color }) : math(it.m, it.size ?? s);
      if (u > 0) draw(g, L, cx, y, { valign: 'mid', color: it.color, reveal: u });
      boxes.push({ x: cx, y, w: L.w, h: L.asc + (L.desc || 0) }); cx += L.w + gap;
    }
  }
  xs.push(cx - gap); xs.boxes = boxes; return xs;
}

// a thin rounded frame that opens left to right round x0…x1 at middle y (marks the active line or item)
export function band(g, x0, x1, y, u, color = HL, h = 46) {
  if (u <= 0) return; g.save(); rrect(g, x0 - 12, y - h / 2, (x1 - x0 + 24) * eo(clamp(u)), h, 10); stroke(g, color, 2.4); g.restore();
}

// the width of a row() before drawing it (for centring or right-aligning a line)
export function rowWidth(items, o = {}) {
  const s = sz(o.size), gap = o.gap ?? s * .3; let w = -gap;
  for (const it of items) w += gap + (it.v || it.M ? matSize(it.M || it.v.map(e => [e]), s).w
    : (it.t != null ? rich(it.t, it.size ?? SIZE.body) : math(it.m, it.size ?? s)).w);
  return w;
}
