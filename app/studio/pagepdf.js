/* A real page of a real book on the stage. In: an image of the page (canvas, bitmap or img) and, when there is any, the text with its places.
   Out: the same page model that pageset.js makes, so the camera, the marks, the cut-outs and the tag "p. 42" all work on it unchanged.
     pdfPage({ n, w, h, image, runs, render, changed })
       w, h     page size in points, always the file's own
       runs     [{ s, x, w, h, b }] in points, y down, b = baseline (home/core/extract.mjs, runsOf) or [{ s, x, y, w, h }] with y = top; words or longer pieces
       render   optional: async (scale, [x0, y0, x1, y1] in points) → a sharper canvas of that part; asked for only when the camera is close
       changed  optional: called when a sharper part has arrived, so a still picture can be drawn again
   No text (a scan): lines and paragraphs are found from the white between them. Words are never guessed. */
import { index, norm, PAPERY, U } from './pageset.js';
const HEAD = /^(definition|theorem|lemma|corollary|proposition|law|example|proof|solution|note|remark|exercise|figure|fig\.|table)\b/i, num = s => /^[-−+]?\d*\.?\d+$/.test(s) ? +s.replace('−', '-') : NaN;
const canvas = (w, h) => typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });

export function pdfPage(o) {
  const P = { kind: 'scan', n: o.n, w: o.w * U, h: o.h * U, paras: [], lines: [], blanks: [], paper: PAPERY, made: 1 }; let L = linesFrom(o.runs || [], o); P.mute = !L.length; if (!L.length && o.image) L = linesFromInk(o.image, P); paras(P, L, o);
  const T0 = P.lines.filter(l => l.p.no), T1 = T0.filter(l => l.p.kind !== 'fig'), T = T1.length > 2 ? T1 : T0; P.left = P.X0 = Math.min(...T.map(l => l.x0), P.w * .4); P.right = P.X1 = Math.max(...T.map(l => l.x1), P.w * .6); P.end = P.h; index(P);
  if (o.image) try { const c = canvas(24, 24), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(o.image, 0, 0, o.image.width * .06, o.image.height * .04, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 24).data, m = k => { const v = []; for (let i = k; i < d.length; i += 4) v.push(d[i]); return v.sort((a, b) => a - b)[288]; }, e = [255, 254, 250]; if (d[3] > 250) P.paper = `rgb(${[0, 1, 2].map(k => Math.round(m(k) * e[k] / 255)).join()})`; } catch { /* a picture that may not be read keeps the plain paper */ }
  // the tint without ink is slow to make: the page shows first, and it follows a moment later
  P.wash = null; if (o.image) setTimeout(() => { P.wash = washOf(o.image, P.paper); if (P.wash && o.changed) o.changed(); }, 2600); const slots = {}, iw = o.image ? o.image.width : 0;
  P.paint = (g, v, z, slot = 'page') => {   // each place the page is shown at (the page itself, a figure beside it) keeps its own sharp piece
    const K = slots[slot] ||= { tile: null, busy: false, bad: 0 }, tile = K.tile;
    if (o.image) { g.imageSmoothingQuality = 'high'; g.globalCompositeOperation = 'multiply'; g.drawImage(o.image, 0, 0, P.w, P.h); g.globalCompositeOperation = 'source-over'; }
    if (!o.render) return; const px = g.getTransform().a, need = px * U, have = iw / o.w; if (tile && tile.scale > have * 1.1 && need > have * 1.05) { const q = [tile.r[0] * U, tile.r[1] * U, (tile.r[2] - tile.r[0]) * U, (tile.r[3] - tile.r[1]) * U]; g.fillStyle = PAPERY; g.fillRect(...q); g.globalCompositeOperation = 'multiply'; g.drawImage(tile.c, ...q); g.globalCompositeOperation = 'source-over'; }
    const r = [Math.max(0, v[0] / U), Math.max(0, v[1] / U), Math.min(o.w, v[2] / U), Math.min(o.h, v[3] / U)], fine = tile && tile.scale > need * .85 && tile.r[0] <= r[0] + 1 && tile.r[1] <= r[1] + 1 && tile.r[2] >= r[2] - 1 && tile.r[3] >= r[3] - 1; if (K.busy || K.bad > 3 || need < have * 1.2 || fine) return;
    const m = (r[3] - r[1]) * .12, R = [Math.max(0, r[0] - m), Math.max(0, r[1] - m), Math.min(o.w, r[2] + m), Math.min(o.h, r[3] + m)], scale = Math.min(need, 4600 / (R[2] - R[0]), 4600 / (R[3] - R[1])); K.busy = true; Promise.resolve(o.render(scale, R)).then(c => { if (c) K.tile = { c, r: R, scale }; else K.bad++; }, () => { K.bad++; }).finally(() => { K.busy = false; if (o.changed) o.changed(); });
  };
  return P;
}
/* the page without its ink: letters and thin lines closed up with the colour round them, tinted boxes kept. Laid over the page it makes the ink paler and leaves every tint as printed.
   Strong colours (a heading's bar, a filled shape) fade to the paper as the ink does */
function washOf(img, paper) {
  try {
    const w = Math.min(860, img.width), h = Math.round(w * img.height / img.width), c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true }), B = (/\d+,\s*\d+,\s*\d+/.exec(paper) || ['255,254,250'])[0].split(',').map(Number), e = [255, 254, 250]; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h); const bars = barsOf(g, w, h);
    for (const [op, s] of [['lighten', 1], ['darken', -1], ['darken', 1], ['lighten', -1]]) { g.globalCompositeOperation = op; for (const [x, y] of [[1, 0], [0, 1]]) for (const d of [1, 2, 4, 2]) g.drawImage(c, x * d * s, y * d * s); } g.globalCompositeOperation = 'source-over';
    const I = g.getImageData(0, 0, w, h), D = I.data; for (let i = 0; i < D.length; i += 4) { const l = Math.min(D[i], D[i + 1], D[i + 2]) * .5 + (D[i] * .3 + D[i + 1] * .59 + D[i + 2] * .11) * .5, t = Math.max(0, Math.min(1, (l - 168) / 46)), u = t * t * (3 - 2 * t); for (let k = 0; k < 3; k++) D[i + k] = D[i + k] * e[k] / 255 * u + B[k] * (1 - u); } bars(D); g.putImageData(I, 0, 0); return c;
  } catch { return null; }
}
/* a heading's bar with pale letters on it: closing up its ink would leave the colour of the letters. It takes the colour of what lies beside it */
function barsOf(g, w, h) {
  const n = 6, W = Math.ceil(w / n), H = Math.ceil(h / n), D = g.getImageData(0, 0, w, h).data, F = new Uint8Array(W * H), E = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let k = 0, m = 0; for (let j = y * n; j < Math.min(h, y * n + n); j++) for (let i = x * n; i < Math.min(w, x * n + n); i++) { const q = (j * w + i) * 4, a = D[q], b = D[q + 1], c = D[q + 2]; m++; if (Math.max(a, b, c) - Math.min(a, b, c) > 100) k++; } if (k > m * .34) F[y * W + x] = 1; }
  // an arrow's head or a dot is smaller than any bar
  { const K = F.slice(); F.fill(0); for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) { const i = y * W + x; if (K[i] && K[i + 1] && K[i + W] && K[i + W + 1]) F[i] = F[i + 1] = F[i + W] = F[i + W + 1] = 1; } }
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) { if (!F[y * W + x]) continue; let e = y; while (e < H && F[e * W + x]) e++; if (e - y < 5) for (let j = y - 1; j <= e; j++) for (let i = x - 1; i <= x + 1; i++) if (j >= 0 && j < H && i >= 0 && i < W) E[j * W + i] = 1; y = e; }
  return D => { const at = (x, y) => { const q = (Math.min(h - 1, y * n + (n >> 1)) * w + Math.min(w - 1, x * n + (n >> 1))) * 4; return [D[q], D[q + 1], D[q + 2]]; }, C = new Map();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (!E[y * W + x]) continue; let best = null; for (let d = 1; d < 40 && !best; d++) for (const [i, j] of [[x, y + d], [x, y - d], [x - d, y], [x + d, y]]) if (i >= 0 && j >= 0 && i < W && j < H && !E[j * W + i]) { best = at(i, j); break; } if (best) C.set(y * W + x, best); }
    for (const [k, c] of C) { const x = k % W, y = (k - x) / W; for (let j = y * n; j < Math.min(h, y * n + n); j++) for (let i = x * n; i < Math.min(w, x * n + n); i++) { const q = (j * w + i) * 4; D[q] = c[0]; D[q + 1] = c[1]; D[q + 2] = c[2]; } } };
}
function linesFrom(runs, o) {
  const R = runs.filter(r => String(r.s).trim()).map(r => ({ s: String(r.s), x: r.x, w: r.w, h: r.h, b: r.b ?? r.y + r.h * .78 })).sort((a, b) => a.b - b.b || a.x - b.x), rows = [];
  for (const r of R) { const k = rows.findLast ? rows.findLast(q => Math.abs(q.b - r.b) < Math.max(q.h, r.h) * .45 && (r.h > q.h * .5 || true)) : null; if (k) { k.r.push(r); if (r.h > k.h) { k.h = r.h; k.b = r.b; } } else rows.push({ b: r.b, h: r.h, r: [r] }); }
  // two columns stay two: most rows then have white over the middle
  const mid = o.w / 2, split = rows.filter(q => q.r.length > 1 && q.r.some(r => r.x > mid) && gutter(q.r, mid)), two = split.length > 12 && split.length > rows.length * .55, out = [], blocks = two ? [] : insets(rows);
  for (const q of rows) { q.r.sort((a, b) => a.x - b.x); const K = blocks.find(k => k.rows.includes(q)), parts = K ? [q.r.filter(r => r.x + r.w / 2 < K.x), q.r.filter(r => r.x + r.w / 2 >= K.x)] : two && split.includes(q) ? [q.r.filter(r => r.x + r.w / 2 < mid), q.r.filter(r => r.x + r.w / 2 >= mid)] : [q.r]; parts.forEach((p, c) => { if (!p.length) return; const A = []; let last = null; for (const r of p) { const W = r.s.split(/(\s+)/), len = [...r.s].reduce((s, c) => s + wide(c), 0) || 1; let x = r.x; for (const w of W) { const ww = [...w].reduce((s, c) => s + wide(c), 0) / len * r.w; if (w.trim()) { const near = last && x - last.x1 / U < r.h * .12 && !/\s$/.test(last.raw); if (near) { last.t += w; last.raw = w; last.x1 = (x + ww) * U; last.y0 = Math.min(last.y0, (r.b - r.h * .8) * U); } else A.push(last = { t: w, raw: w, word: true, x0: x * U, x1: (x + ww) * U, y0: (r.b - r.h * .8) * U, y1: (r.b + r.h * .24) * U }); } else if (last) last.raw = ' '; x += ww; } } A.forEach(a => { a.s = norm(a.t); }); out.push({ base: q.b * U, size: q.h * U, A, blk: K, col: K ? c + 2 : two && p[0].x >= mid ? 1 : two && p.every(r => r.x + r.w < mid + 4) ? 0 : c }); }); }
  if (two) out.sort((a, b) => a.col - b.col || a.base - b.base); for (const K of blocks) { const at = out.findIndex(l => l.blk === K), I = out.filter(l => l.blk === K).sort((a, b) => a.col - b.col || a.base - b.base), rest = out.filter(l => l.blk !== K); out.length = 0; out.push(...rest.slice(0, at), ...I, ...rest.slice(at)); } return out;
}
/* two columns inside a box or on a part of the page: rows one under the other that all leave the same strip white, with running text on both sides (a table has only short words there) */
function insets(rows) {
  const out = [], done = new Set(), len = R => R.reduce((s, r) => s + r.s.trim().length, 0), holes = rows.map(q => { const R = [...q.r].sort((a, b) => a.x - b.x), H = []; let e = R[0].x + R[0].w; for (const r of R.slice(1)) { if (r.x - e > 9) H.push([e, r.x]); e = Math.max(e, r.x + r.w); } return H; });
  for (let i = 0; i < rows.length; i++) { if (done.has(i)) continue; for (const [a, b] of holes[i]) {
    let lo = a, hi = b, last = i, both = 0, L = 0, D = 0; const take = [];
    for (let j = i; j < rows.length; j++) { if (done.has(j)) break; const q = rows[j]; if (j > last && q.b - rows[j - 1].b > 60) break; const l = q.r.filter(r => r.x + r.w <= (lo + hi) / 2), d = q.r.filter(r => r.x >= (lo + hi) / 2); if (l.length + d.length < q.r.length) break; const n0 = Math.max(lo, ...l.map(r => r.x + r.w)), n1 = Math.min(hi, ...d.map(r => r.x)); if (n1 - n0 < 7) break; lo = n0; hi = n1; take.push(j); if (l.length && d.length) { both++; L += len(l); D += len(d); last = j; } }
    const I = take.filter(j => j <= last); if (both < 5 || L / both < 16 || D / both < 16) continue; I.forEach(j => done.add(j)); out.push({ x: (lo + hi) / 2, rows: I.map(j => rows[j]) }); break; } }
  return out;
}
/* white of a real gutter over the middle, with words close up on both sides of it */
const gutter = (R, mid) => { const L = R.filter(r => r.x + r.w <= mid + 3), D = R.filter(r => r.x >= mid - 3); if (!L.length || !D.length || L.length + D.length < R.length) return false; const g = Math.min(...D.map(r => r.x)) - Math.max(...L.map(r => r.x + r.w)); return g > 9 && g < 60; };
const wide = c => /[iljtf.,;:'|!()\s]/.test(c) ? .32 : /[mwMW]/.test(c) ? .85 : /[A-Z0-9]/.test(c) ? .6 : .5;
/* a scan: rows of ink with white between */
function linesFromInk(img, P) {
  const w = 420, h = Math.round(w * P.h / P.w), c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, at = (x, y) => d[(y * w + x) * 4 + 1], hist = new Uint32Array(256); for (let i = 1; i < d.length; i += 4) hist[d[i]]++; let s = 0, paper = 255; for (let v = 255; v >= 0; v--) { s += hist[v]; if (s > w * h * .4) { paper = v; break; } } const cut = paper * .72, out = [], k = P.w / w; let run = null;
  for (let y = 2; y <= h; y++) { let x0 = w, x1 = -1, n = 0; if (y < h) for (let x = 6; x < w - 6; x++) if (at(x, y) < cut) { n++; if (x < x0) x0 = x; x1 = x; } if (n > 1) { if (!run) run = { y0: y, x0, x1 }; run.x0 = Math.min(run.x0, x0); run.x1 = Math.max(run.x1, x1); run.y1 = y + 1; } else if (run) { if (run.y1 - run.y0 > 2 && run.x1 - run.x0 > 5) out.push(run); run = null; } }
  return out.map(r => { const H = (r.y1 - r.y0) * k, tall = H > 34 * U, size = tall ? 11 * U : H * 1.05; return { base: r.y1 * k - (tall ? 0 : H * .2), size, fig: tall, A: [{ s: '', t: '', x0: r.x0 * k, x1: (r.x1 + 1) * k, y0: r.y0 * k, y1: r.y1 * k }] }; });
}
function paras(P, L, o) {
  const sz = [...L.map(l => l.size)].sort((a, b) => a - b)[L.length >> 1] || 11 * U, gaps = L.slice(1).map((l, i) => l.base - L[i].base).filter(d => d > sz * .8 && d < sz * 2.4).sort((a, b) => a - b), lead = gaps[gaps.length >> 1] || sz * 1.3, body = L.filter(l => l.A.length > 5 || !l.A[0].word), left = (body.map(l => l.A[0].x0).sort((a, b) => a - b))[body.length >> 1] || 0; let p = null, last = null, no = 0; const add = (kind, y) => { p = { kind, lines: [], no: null, B: null, y }; P.paras.push(p); return p; };
  const push = l => { l.p = p; l.i = P.lines.length; l.x0 = Math.min(...l.A.map(a => a.x0)); l.x1 = Math.max(...l.A.map(a => a.x1)); l.y0 = Math.min(...l.A.map(a => a.y0)); l.y1 = Math.max(...l.A.map(a => a.y1)); l.ops = []; p.lines.push(l); P.lines.push(l); };
  const fig = (y0, y1, l) => { add('fig'); const C = l && l.col > (l.blk ? 1 : -1) && L.some(q => q.col !== l.col && q.blk === l.blk && q.A.length > 5 && q.base > y0 && q.base < y1) ? L.filter(q => q.col === l.col && q.blk === l.blk) : null; /* a drawing beside running text keeps to its own column */ p.box = C ? [Math.min(...C.map(q => q.A[0].x0)), y0, Math.max(...C.map(q => q.A[q.A.length - 1].x1)), y1] : [P.w * .14, y0, P.w * .86, y1]; push({ base: y1, size: sz, A: [{ s: '', t: '', x0: p.box[0], x1: p.box[2], y0, y1 }] }); };
  L.forEach(l => { const txt = l.A.map(a => a.t).join(' '), edge = (l.base < P.h * .09 || l.base > P.h * .94) && l.A.length < 14, N = l.A.map(a => num(a.t)), row = N.length > 1 && N.length % 2 === 0 && N.every(Number.isFinite), gap = last ? l.base - last.base : 0, col = last && l.col !== last.col;
    if (edge) { add('run'); p.edge = true; push(l); last = null; return; }
    if (last && !col && gap > lead * 5 && gap > 70 * U && o.image) { fig(last.base + sz * .6, l.base - l.size * 1.2, l); last = null; }
    const m = HEAD.exec(txt), big = l.size > sz * 1.22, was = last && last.size > sz * 1.22, indent = last && l.A[0].x0 > left + sz * .9 && last.A[0].x0 < left + sz * .4 && l.A.length > 6; if (l.fig) add('fig'); else if (!last || col || gap > lead * 1.42 || gap < 0 || m || big !== !!was || indent || row !== !!last.row) { add(row ? 'table' : big ? 'title' : m ? m[1].toLowerCase().replace('fig.', 'fig').replace('figure', 'caption').replace(/^table$/, 'caption') : 'text'); if (m) p.name = m[1]; } l.row = row && p.kind === 'table'; push(l); last = l; });
  // rows of numbers one under the other are a table that can be lifted
  // the short line right above the numbers is the head of the table
  P.paras = P.paras.filter((q, i) => { const T = P.paras[i + 1]; if (!T || T.kind !== 'table' || q.lines.length !== 1 || q.kind === 'run') return true; const l = q.lines[0], f = T.lines[0]; if (l.A.length > f.A.length * 3 || f.base - l.base > lead * 2.4 || l.x0 < Math.min(...T.lines.map(z => z.x0)) - 30 * U || l.x1 > Math.max(...T.lines.map(z => z.x1)) + 30 * U) return true; T.lines.unshift(l); l.p = T; return false; });
  for (const q of P.paras) { if (q.kind === 'table') { const C = q.lines.filter(l => l.row).map(l => l.A.map(a => ({ t: a.t, x0: a.x0, x1: a.x1, base: l.base, size: l.size }))), n = C[0].length; if (C.length > 2 && C.every(r => r.length === n) && (n === 2 || n === 4)) { q.cells = C; q.T = { pair: n === 4, pts: (n === 4 ? [0, 2] : [0]).map(k => C.map(r => num(r[k].t))), f: null, v: 'x' }; const H = q.lines[0].row ? [] : q.lines[0].A.map(a => a.t); if (H.length === n && H.every(s => /^[A-Za-z]$/.test(s))) { q.T.v = H[0]; q.T.y = H[1]; } } } q.B = [Math.min(...q.lines.map(l => l.x0)), Math.min(...q.lines.map(l => l.y0)), Math.max(...q.lines.map(l => l.x1)), Math.max(...q.lines.map(l => l.y1))]; if (q.kind === 'table') { q.B[1] -= 5 * U; q.B[3] += 5 * U; } if (!q.edge) q.no = ++no; }
}
/* an old scan made clean: the light is evened out so paper is paper and ink is ink. Nothing is added */
export function cleanScan(img) {
  const w = img.width, h = img.height, c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); const D = g.getImageData(0, 0, w, h), d = D.data, n = Math.max(12, Math.round(w / 48)), gw = Math.ceil(w / n) + 1, gh = Math.ceil(h / n) + 1, B = new Float32Array(gw * gh * 3);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const v = [[], [], []], cy = Math.min(h - n / 2, Math.max(n / 2, j * n)), cx = Math.min(w - n / 2, Math.max(n / 2, i * n)); for (let y = cy - n / 2 | 0; y < cy + n / 2 && y < h; y += 3) for (let x = cx - n / 2 | 0; x < cx + n / 2 && x < w; x += 3) { const k = (y * w + x) * 4; for (let q = 0; q < 3; q++) v[q].push(d[k + q]); } for (let q = 0; q < 3; q++) { v[q].sort((a, b) => a - b); B[(j * gw + i) * 3 + q] = Math.max(40, v[q][Math.floor(v[q].length * .85)] || 255); } }
  for (let y = 0; y < h; y++) { const fy = y / n, j = fy | 0, v = fy - j; for (let x = 0; x < w; x++) { const fx = x / n, i = fx | 0, u = fx - i, a = j * gw + i, b = Math.min(gh - 1, j + 1) * gw + i, r = Math.min(gw - 1, i + 1) - i, k = (y * w + x) * 4; for (let q = 0; q < 3; q++) { const bg = (B[a * 3 + q] * (1 - u) + B[(a + r) * 3 + q] * u) * (1 - v) + (B[b * 3 + q] * (1 - u) + B[(b + r) * 3 + q] * u) * v; let z = d[k + q] / bg; z = (z - .22) / .7; d[k + q] = (z < 0 ? 0 : z > 1 ? 1 : z) * 255; } } }
  g.putImageData(D, 0, 0); return c;
}
