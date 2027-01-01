/* Linear algebra, probability, statistics: every number computed. */
import { scene, P, INK, MUTE, GREY, FAINT, TAU, clamp, lerp, eio, tint, line, polyline, arrow, rrect, nums, vecs, nice, rng } from './kit.js';
import { W } from './scenes-more.js';
import { mat, matSize } from './lib/matrix.js';

/* ---------- the arithmetic (tests/sums-linstat.mjs checks it against known answers) ---------- */
export const mul2 = (A, B) => [A[0] * B[0] + A[1] * B[2], A[0] * B[1] + A[1] * B[3], A[2] * B[0] + A[3] * B[2], A[2] * B[1] + A[3] * B[3]];
export const ap = (M, p) => [M[0] * p[0] + M[1] * p[1], M[2] * p[0] + M[3] * p[1]];
export const inv2 = M => { const d = M[0] * M[3] - M[1] * M[2]; return Math.abs(d) < 1e-9 ? null : [M[3] / d, -M[1] / d, -M[2] / d, M[0] / d]; };
/* the way from "do nothing" to M: turn and stretch grow together. A flip has to pass through flat, so that one is a straight blend. */
export function morph(M, k) {
  if (M[0] * M[3] - M[1] * M[2] <= 1e-9) return [lerp(1, M[0], k), M[1] * k, M[2] * k, lerp(1, M[3], k)];
  const th = Math.atan2(M[2] - M[1], M[0] + M[3]), c = Math.cos(th), s = Math.sin(th), S = mul2([c, s, -s, c], M), C = Math.cos(th * k), Sn = Math.sin(th * k);
  return mul2([C, -Sn, Sn, C], [lerp(1, S[0], k), S[1] * k, S[2] * k, lerp(1, S[3], k)]);
}
export function rref(A) {
  const R = A.map(r => r.slice()), m = R.length, n = R[0].length, big = Math.max(1, ...A.flat().map(Math.abs)), piv = [];
  for (let c = 0, r = 0; c < n && r < m; c++) {
    let p = r; for (let i = r + 1; i < m; i++) if (Math.abs(R[i][c]) > Math.abs(R[p][c])) p = i;
    if (Math.abs(R[p][c]) < 1e-9 * big) continue;
    [R[r], R[p]] = [R[p], R[r]]; const d = R[r][c]; R[r] = R[r].map(v => v / d);
    for (let i = 0; i < m; i++) if (i !== r) { const f = R[i][c]; R[i] = R[i].map((v, j) => v - f * R[r][j]); }
    piv.push(c); r++;
  }
  return { R, piv };
}
export function spaces(A) {
  const { R, piv } = rref(A), n = A[0].length;
  const nul = [...Array(n).keys()].filter(j => !piv.includes(j)).map(f => [...Array(n).keys()].map(j => (j === f ? 1 : piv.includes(j) ? -R[piv.indexOf(j)][f] || 0 : 0)));
  return { rank: piv.length, nul, col: piv.map(c => A.map(r => r[c])) };
}
export function eig2(M) {
  const t = M[0] + M[3], d = M[0] * M[3] - M[1] * M[2], q = t * t / 4 - d, sc = Math.max(1, ...M.map(Math.abs));
  if (q < -1e-10 * sc * sc) return { kind: 'complex', r: Math.sqrt(d), th: Math.atan2(Math.sqrt(-q), t / 2) * (M[2] < 0 ? -1 : 1) };
  const vec = l => { let v = Math.abs(M[1]) > 1e-9 ? [M[1], l - M[0]] : Math.abs(M[2]) > 1e-9 ? [l - M[3], M[2]] : Math.abs(M[0] - l) < 1e-9 ? [1, 0] : [0, 1]; const h = Math.hypot(...v); v = v.map(z => z / h); return v[0] < -1e-9 || (Math.abs(v[0]) < 1e-9 && v[1] < 0) ? [-v[0], -v[1]] : v; };
  if (q <= 1e-10 * sc * sc) { const l = t / 2; return Math.abs(M[1]) < 1e-9 && Math.abs(M[2]) < 1e-9 ? { kind: 'every', l: [l, l], v: [[1, 0], [0, 1]] } : { kind: 'one', l: [l], v: [vec(l)] }; }
  const l = [t / 2 + Math.sqrt(q), t / 2 - Math.sqrt(q)]; return { kind: 'two', l, v: l.map(vec) };
}
export const posterior = (p, s, f) => p * s / (p * s + (1 - p) * f);
const erf = x => { const t = 1 / (1 + .5 * Math.abs(x)), y = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (.37409196 + t * (.09678418 + t * (-.18628806 + t * (.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-.82215223 + t * .17087277))))))))); return x >= 0 ? 1 - y : y - 1; };
export const Phi = z => (1 + erf(z / Math.SQRT2)) / 2;
export const zFor = a => { let lo = -8, hi = 8; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (1 - Phi(m) > a) lo = m; else hi = m; } return lo; };
export const pdf = z => Math.exp(-z * z / 2) / Math.sqrt(TAU);
export function binom(n, p) { const q = 1 - p, V = [Math.pow(q, n)]; for (let k = 1; k <= n; k++) V.push(V[k - 1] * (n - k + 1) / k * p / q); return V; }
const meanOf = a => a.reduce((s, v) => s + v, 0) / a.length;
const standard = a => { const m = meanOf(a), d = a.map(v => v - m), s = Math.sqrt(meanOf(d.map(v => v * v))); return d.map(v => v / s); };
export function cloud(n, seed) { const r = rng(seed), g = () => { const u = r() || .5, v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); }; const x = standard(Array.from({ length: n }, g)), e0 = Array.from({ length: n }, g), k = meanOf(e0.map((v, i) => v * x[i])); return { x, e: standard(e0.map((v, i) => v - k * x[i])) }; }
export const withR = (C, r) => C.x.map((x, i) => r * x + Math.sqrt(Math.max(0, 1 - r * r)) * C.e[i]);
export const corr = (x, y) => { const a = standard(x), b = standard(y); return meanOf(a.map((v, i) => v * b[i])); };
export function sampling(n, count, seed, w = [30, 22, 16, 11, 8, 6, 4, 3]) {
  const tot = w.reduce((a, b) => a + b, 0), p = w.map(v => v / tot), mu = p.reduce((s, v, i) => s + v * (i + 1), 0), sd = Math.sqrt(p.reduce((s, v, i) => s + v * (i + 1 - mu) ** 2, 0)), r = rng(seed);
  for (let i = 0; i < 20; i++) r();
  const draw = () => { let u = r(), i = 0; while (i < p.length - 1 && u > p[i]) u -= p[i++]; return i + 1; };
  const S = Array.from({ length: count }, () => Array.from({ length: n }, draw)), means = S.map(meanOf);
  return { p, mu, sd, S, means };
}

/* ---------- drawing helpers ---------- */
const f2 = v => String(Math.abs(v) < 5e-7 ? 0 : +v.toFixed(Math.abs(v) >= 100 ? 0 : 2));
const rows2 = M => [[f2(M[0]), f2(M[1])], [f2(M[2]), f2(M[3])]];
const clip = (g, x, y, w, h, fn) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); fn(); g.restore(); };
const disc = (g, x, y, r, c, a = 1) => { if (a <= 0 || r <= 0) return; g.save(); g.globalAlpha *= a; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); g.restore(); };
const fill = (g, pts, c, a = 1) => { if (pts.length < 3 || a <= 0) return; g.save(); g.globalAlpha *= a; g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); g.closePath(); g.fillStyle = c; g.fill(); g.restore(); };
const rect = (g, x, y, w, h, c, a = 1) => fill(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, a);
/* a grid carried by the matrix M round (cx, cy), unit s */
const grid = (g, cx, cy, s, M, col, w, u = 1, n = 9) => { for (let i = -n; i <= n; i++) for (const side of [0, 1]) { const a = ap(M, side ? [i, -n] : [-n, i]), b = ap(M, side ? [i, n] : [n, i]); line(g, cx + s * a[0], cy - s * a[1], cx + s * b[0], cy - s * b[1], col, i ? w : w * 1.9, { u }); } };
const colM = (g, x, y, M, size, o = {}) => mat(g, x, y, rows2(M), { size, ...o });
const two = raw => { const n = nums(raw); return n.length >= 4 ? n : null; };

/* ---------- two moves make one matrix ---------- */
scene('twomoves', {
  span: 9, wide: true, as: ['composedmaps', 'matrixcomposition', 'productastwomoves'], sig: 'twomoves 1 1; 0 1 then 0 -1; 1 0      (first move, then second: the product is computed)', words: ['two moves', 'one after the other', 'composition of maps', 'order matters'],
  read(raw) { const n = nums(raw); return n.length >= 8 ? { A: n.slice(0, 4), B: n.slice(4, 8) } : { A: n.length >= 4 ? n.slice(0, 4) : [1, 1, 0, 1], B: [0, -1, 1, 0] }; },
  draw(g, E) {
    const { A, B } = E.st, R = E.R, T = E.t, k1 = eio(clamp((T - 1.4) / 2)), k2 = eio(clamp((T - 4.4) / 2)), M = mul2(morph(B, k2), morph(A, k1)), C = mul2(B, A), D = mul2(A, B), u = E.p(0, .8);
    const gw = R.w * .56, cx = R.x + gw / 2, cy = R.y + R.h / 2, reach = Math.max(2.6, ...[A, C].flatMap(m => [[1, 1], [1, 0], [0, 1]].map(p => Math.max(...ap(m, p).map(Math.abs)) * 1.35))), s = Math.min(gw, R.h) / 2 / reach;
    clip(g, R.x, R.y, gw, R.h, () => {
      grid(g, cx, cy, s, [1, 0, 0, 1], tint(GREY, .22), 2, u); grid(g, cx, cy, s, M, tint(P.blue, .4), 2.4, u);
      const sq = [[0, 0], [1, 0], [1, 1], [0, 1]].map(p => ap(M, p)).map(p => [cx + s * p[0], cy - s * p[1]]); fill(g, sq, P.violet, .2 * u);
      const i = ap(M, [1, 0]), j = ap(M, [0, 1]); arrow(g, cx, cy, cx + s * i[0], cy - s * i[1], P.green, 9, { u }); arrow(g, cx, cy, cx + s * j[0], cy - s * j[1], P.coral, 9, { u });
    });
    const x = R.x + R.w * .6, w = R.w * .4, z = Math.min(72, w / ([A, B, C].reduce((q, m) => q + matSize(rows2(m), 24).w / 24, 0) + 2.4)), h = matSize(rows2(C), z).h, y1 = R.y + R.h * .2, y2 = R.y + R.h * .55, mw = M0 => matSize(rows2(M0), z).w, gap = z * 1.1;
    let at = x; const put = (m, lab, col, uu, sign) => { if (sign) { W(g, sign, at + gap / 2, y1, { size: z, u: uu }); at += gap; } colM(g, at, y1, m, z, { color: col, u: uu }); W(g, lab, at + mw(m) / 2, y1 + h / 2 + 34, { size: 30, color: col, u: uu }); at += mw(m); };
    put(B, 'second', P.coral, E.p(3.9)); put(A, 'first', P.green, E.p(.9), ' '); put(C, 'both at once', INK, E.p(6.6), '=');
    W(g, k2 > 0 ? 'then the second move' : 'the first move', x, R.y + 40, { size: 36, align: 'left', weight: 600, color: k2 > 0 ? P.coral : P.green, u: E.p(1.2) });
    W(g, 'read right to left: first acts first', x, y1 + h / 2 + 90, { size: 30, align: 'left', color: MUTE, u: E.p(7) });
    const same = C.every((v, i) => Math.abs(v - D[i]) < 1e-9), uu = E.p(7.8);
    W(g, same ? 'other order: the same result' : 'other order: a different result', x, y2 + 50, { size: 32, align: 'left', weight: 600, u: uu });
    if (!same) colM(g, x, y2 + 100 + h / 2, D, z * .85, { color: MUTE, u: uu });
  },
});

/* ---------- null space and column space ---------- */
const view = (p, az) => { const c = Math.cos(az), s = Math.sin(az), X = c * p[0] - s * p[1], Y = s * p[0] + c * p[1]; return [X, p[2] * .9 - Y * .42]; };
const pad3 = p => [p[0] || 0, p[1] || 0, p[2] || 0];
const CUBE = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]);
const EDGES = CUBE.flatMap((a, i) => CUBE.map((b, j) => (j > i && a.filter((v, k) => v !== b[k]).length === 1 ? [a, b] : null)).filter(Boolean));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = v => { const h = Math.hypot(...v) || 1; return v.map(z => z / h); };
/* the part of a line or plane through 0 that lies inside the box */
function flat(basis, dim) {
  const B = basis.map(pad3);
  if (B.length === 1) { const d = B[0], t = 1 / Math.max(...d.map(Math.abs)); return [d.map(v => -v * t), d.map(v => v * t)]; }
  if (B.length !== 2) return [];
  if (dim === 2) return [[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0]];
  const n = unit(cross(B[0], B[1])), pts = [];
  for (const [a, b] of EDGES) { const da = a[0] * n[0] + a[1] * n[1] + a[2] * n[2], db = b[0] * n[0] + b[1] * n[1] + b[2] * n[2]; if (da * db < 1e-12 && Math.abs(da - db) > 1e-9) { const t = da / (da - db), p = a.map((v, i) => lerp(v, b[i], t)); if (!pts.some(q => Math.hypot(...q.map((v, i) => v - p[i])) < 1e-6)) pts.push(p); } }
  const e1 = unit(pts[0]), e2 = cross(n, e1), ang = p => Math.atan2(p[0] * e2[0] + p[1] * e2[1] + p[2] * e2[2], p[0] * e1[0] + p[1] * e1[1] + p[2] * e1[2]);
  return pts.sort((a, b) => ang(a) - ang(b));
}
const DIM = ['just the point 0', 'a line', 'a plane', 'all of space'];
const vec = v => `(${v.map(z => nice(z)).join(', ')})`;
scene('nullspace', {
  span: 9, wide: true, as: ['columnspace', 'rankofamatrix', 'ranknullity', 'nullity', 'fundamentalsubspaces'], sig: 'nullspace 1 2 3; 2 4 6; 1 0 1      (rows of the matrix, up to 3 by 3; rank, null space and column space are computed)', words: ['null space', 'column space', 'rank', 'nullity', 'kernel of the matrix'],
  read(raw) {
    let A = String(raw).split(/\s*;\s*/).map(nums).filter(r => r.length);
    if (!A.length) A = [[1, 2, 3], [2, 4, 6], [1, 0, 1]];
    const n = A[0].length;
    if (A.length === 1 && (n === 4 || n === 9)) { const k = Math.sqrt(n), a = A[0]; A = Array.from({ length: k }, (_, i) => a.slice(i * k, i * k + k)); }
    return A.length <= 3 && A[0].length >= 2 && A[0].length <= 3 && A.every(r => r.length === A[0].length) ? { A } : null;
  },
  draw(g, E) {
    const { A } = E.st, R = E.R, n = A[0].length, m = A.length, S = E.memo('sp', () => spaces(A)), T = E.t, u = E.p(0, .8), turn = E.memo('turn', () => [[S.nul, n], [S.col, m]].map(([B, d]) => { // stand where the line looks long and the plane looks open
      const Q = d === 3 && B.length && B.length < 3 ? flat(B, 3) : []; let best = .5, top = -1; if (!Q.length) return best;
      for (let k = 0; k < 24; k++) { const a = .5 + (k * Math.PI) / 12, sq = a % (Math.PI / 2); if (sq < .35 || sq > 1.22) continue; /* never square on: the box must look like a box */ const V = Q.map(p => view(p, a)), v = V.length === 2 ? Math.hypot(V[1][0] - V[0][0], V[1][1] - V[0][1]) : Math.abs(V.reduce((t, p, i) => { const q = V[(i + 1) % V.length]; return t + p[0] * q[1] - p[1] * q[0]; }, 0)); if (v > top * 1.08) { top = v; best = a; } }
      return best; })), sway = .16 * Math.sin(T * .35);
    const apply = p => A.map(r => r.reduce((s, v, j) => s + v * p[j], 0)), big = Math.max(1e-9, ...CUBE.map(p => Math.max(...apply(p.slice(0, n)).map(Math.abs))));
    const pts = E.memo('pts', () => { const L = [], q = [-1, -.5, 0, .5, 1]; for (const a of q) for (const b of q) for (const c of n === 3 ? q : [0]) L.push([a, b, c]); return L; });
    const s = Math.min(R.w * .15, R.h * .235), cy = R.y + R.h * .43, cx = [R.x + R.w * .2, R.x + R.w * .8], at = (side, p) => { const v = view(p, turn[side] + sway); return [cx[side] + s * v[0], cy - s * v[1]]; };
    for (const side of [0, 1]) { const d = side ? m : n; if (d === 3) EDGES.forEach(([a, b]) => line(g, ...at(side, a), ...at(side, b), tint(GREY, .35), 2, { u })); for (let k = 0; k < 3; k++) { if (k >= d) continue; const e = [0, 0, 0]; e[k] = 1.25; line(g, ...at(side, e.map(v => -v)), ...at(side, e), tint(GREY, .65), 2.5, { u }); } }
    const sheet = (side, basis, d, col, uu) => { if (uu <= 0) return; if (basis.length === 3 || (basis.length === 2 && d === 2)) { const Q = d === 3 ? [] : flat(basis, 2); if (Q.length) fill(g, Q.map(p => at(side, p)), col, .16 * uu); else EDGES.forEach(([a, b]) => line(g, ...at(side, a), ...at(side, b), col, 3.5, { u: uu })); return; } const Q = flat(basis, d); if (Q.length === 2) line(g, ...at(side, Q[0]), ...at(side, Q[1]), col, 8, { u: uu }); else if (Q.length > 2) { fill(g, Q.map(p => at(side, p)), col, .18 * uu); polyline(g, [...Q, Q[0]].map(p => at(side, p)), col, 3.5, { u: uu }); } };
    sheet(0, S.nul, n, P.coral, E.p(1)); sheet(1, S.col, m, P.blue, E.p(2.2));
    const inNull = p => apply(p.slice(0, n)).every(v => Math.abs(v) < 1e-9);
    pts.forEach((p, i) => {
      const q = pad3(apply(p.slice(0, n))).map(v => v / big), o = inNull(p), col = o ? P.coral : tint(p[0] < 0 ? P.violet : P.green, .9), k = eio(clamp((T - (o ? 5.4 : 2.8) - (i % 25) * .03) / 1.9)), a = at(0, p), b = at(1, q);
      disc(g, a[0], a[1], o ? 8 : 5, col, u * (k > 0 ? .3 : 1));
      if (k > 0) disc(g, lerp(a[0], b[0], k), lerp(a[1], b[1], k) - Math.sin(Math.PI * k) * R.h * -.11, o ? 9 : 5.5, col, .9);
    });
    disc(g, ...at(0, [0, 0, 0]), 6, INK, u); disc(g, ...at(1, [0, 0, 0]), T > 7.2 && S.nul.length ? 11 : 6, T > 7.2 && S.nul.length ? P.coral : INK, u);
    arrow(g, R.x + R.w * .43, cy, R.x + R.w * .57, cy, INK, 5, { u: E.p(.6) });
    const rows = A.map(r => r.map(f2)), z = Math.min(52, R.w * .13 / (matSize(rows, 24).w / 24)), mh = matSize(rows, z).h;
    mat(g, R.x + R.w / 2, cy - mh / 2 - 34, rows, { size: z, align: 'center', u: E.p(.6) });
    W(g, `inputs: ${n} numbers`, cx[0], R.y + 14, { size: 34, weight: 600, u }); W(g, `outputs: ${m} numbers`, cx[1], R.y + 14, { size: 34, weight: 600, u });
    const y = R.y + R.h - 122, list = B => (B.length && B.length < 3 ? `along ${B.map(vec).join(' and ')}` : '');
    const cap = (x, a, b, c, col, uu) => { W(g, a, x, y, { size: 36, weight: 700, color: col, u: uu }); W(g, b, x, y + 46, { size: 30, u: uu }); if (c) W(g, c, x, y + 88, { size: 28, color: MUTE, u: uu }); };
    cap(cx[0], 'null space: sent to 0', `${S.nul.length === n ? 'every input' : DIM[S.nul.length]}, dimension ${S.nul.length}`, list(S.nul), P.coral, E.p(1.4));
    cap(cx[1], 'column space: what comes out', `${S.rank === m ? (m === 3 ? DIM[3] : m === 2 ? 'the whole plane' : 'the whole line') : DIM[S.rank]}, dimension ${S.rank}`, S.rank < m ? list(S.col) : '', P.blue, E.p(2.6));
    W(g, `rank ${S.rank} + nullity ${S.nul.length} = ${n}`, R.x + R.w / 2, y + 46, { size: Math.min(36, R.w / 34), weight: 700, u: E.p(6.8) });
  },
});

/* ---------- one arrow, two rulers ---------- */
scene('changeofbasis', {
  span: 8, wide: true, as: ['newbasis', 'basis', 'coordinatesinabasis'], sig: 'changeofbasis (2,1) (-1,1) (3,3)      (two basis vectors, then the arrow: its new coordinates are computed)', words: ['change of basis', 'new basis', 'coordinates in the basis'],
  read(raw) { const v = vecs(raw).filter(a => a.length === 2), n = nums(raw), q = v.length >= 2 ? v : n.length >= 4 ? [n.slice(0, 2), n.slice(2, 4), ...(n.length >= 6 ? [n.slice(4, 6)] : [])] : [[2, 1], [-1, 1]]; return { a: q[0], b: q[1], v: q[2] || [3, 3] }; },
  draw(g, E) {
    const { a, b, v } = E.st, R = E.R, T = E.t, B = [a[0], b[0], a[1], b[1]], I = inv2(B), c = I && ap(I, v), u = E.p(0, .8), gw = R.w * .6;
    const P2 = [[0, 0], v, a, b, ...(c ? [[a[0] * c[0], a[1] * c[0]]] : [])], xs = P2.map(p => p[0]), ys = P2.map(p => p[1]), x0 = Math.min(...xs) - .8, x1 = Math.max(...xs) + .8, y0 = Math.min(...ys) - .8, y1 = Math.max(...ys) + .8, s = Math.min(gw / (x1 - x0), R.h / (y1 - y0)), cx = R.x + gw / 2 - s * (x0 + x1) / 2, cy = R.y + R.h / 2 + s * (y0 + y1) / 2, X = p => [cx + s * p[0], cy - s * p[1]];
    const k = eio(clamp((T - 2) / 2)), n = clamp(Math.ceil(Math.max(gw, R.h) / s) + 3, 6, 24);
    clip(g, R.x, R.y, gw, R.h, () => {
      grid(g, cx, cy, s, [1, 0, 0, 1], tint(GREY, .3 - .14 * k), 2, u, n);
      if (c && k > 0) grid(g, cx, cy, s, morph(B, k), tint(P.violet, .34), 2.4, 1, n);
      arrow(g, cx, cy, ...X(a), P.green, 8, { u: E.p(1) }); arrow(g, cx, cy, ...X(b), P.coral, 8, { u: E.p(1.3) });
      if (c) { const m = [a[0] * c[0], a[1] * c[0]]; arrow(g, cx, cy, ...X(m), tint(P.green, .75), 6, { u: E.p(4.2, 1.2), dash: [16, 10] }); arrow(g, ...X(m), ...X(v), tint(P.coral, .75), 6, { u: E.p(5.6, 1.2), dash: [16, 10] }); }
      arrow(g, cx, cy, ...X(v), INK, 9, { u: E.p(.5) });
    });
    const tip = (p, t, col, uu) => { const q = X(p), l = Math.hypot(q[0] - cx, q[1] - cy) || 1; W(g, t, q[0] + (q[0] - cx) / l * 34, q[1] + (q[1] - cy) / l * 34, { size: 36, weight: 700, color: col, u: uu }); };
    tip(a, 'b₁', P.green, E.p(1.4)); tip(b, 'b₂', P.coral, E.p(1.7)); tip(v, 'v', INK, E.p(.9));
    const x = R.x + R.w * .65, w = R.w * .35, row = (t, i, o) => W(g, t, x, R.y + R.h * .14 + i * 58, { size: Math.min(34, w / 15), align: 'left', ...o });
    row('old rulers: across and up', 0, { color: MUTE, u: E.p(.8) }); row(`v = ${vec(v)}`, 1, { weight: 700, u: E.p(1) });
    row(`b₁ = ${vec(a)}`, 2.6, { color: P.green, u: E.p(1.4) }); row(`b₂ = ${vec(b)}`, 3.6, { color: P.coral, u: E.p(1.7) });
    if (!c) { row('b₁ and b₂ lie on one line:', 5.2, { weight: 700, u: E.p(2.4) }); row('they cannot be a basis', 6.2, { weight: 700, u: E.p(2.4) }); return; }
    row('new rulers: how many of each', 5.2, { color: MUTE, u: E.p(4) }); row(`v = ${nice(c[0])} b₁ + ${nice(c[1])} b₂`.replace('+ −', '− '), 6.2, { weight: 700, u: E.p(5.8) });
    row(`new coordinates ${vec(c)}`, 7.4, { weight: 700, color: P.violet, u: E.p(6.8) }); row('the arrow never moved', 8.4, { color: MUTE, u: E.p(7.2) });
  },
});

/* ---------- powers of a matrix, through its own directions ---------- */
scene('matrixpower', {
  span: 9, wide: true, as: ['matrixpowers', 'diagonalisepowers', 'powersofamatrix'], sig: 'matrixpower 0.8 0.3; 0.2 0.7 (1,0)      (rows, then a start point: repeated steps; diagonalised when it can be)', words: ['powers of a matrix', 'diagonalisation', 'diagonalise', 'repeated multiplication by'],
  read(raw) { const n = two(raw) || [.8, .3, .2, .7]; return { M: n.slice(0, 4), x0: n.length >= 6 ? n.slice(4, 6) : [1, 0] }; },
  draw(g, E) {
    const { M, x0 } = E.st, R = E.R, T = E.t, e = E.memo('e', () => eig2(M)), u = E.p(0, .8), gw = R.w * .52;
    const X = E.memo('x', () => { const L = [x0]; for (let k = 0; k < 8; k++) L.push(ap(M, L[k])); return L; }), reach = Math.max(1e-6, ...X.flat().map(Math.abs)) * 1.18, s = Math.min(gw, R.h) / 2 / reach, cx = R.x + gw / 2, cy = R.y + R.h / 2, Q = p => [cx + s * p[0], cy - s * p[1]];
    const st = Math.pow(10, Math.floor(Math.log10(reach / 2))), tick = [1, 2, 5, 10].map(v => v * st).find(v => reach / v <= 5);
    const t = Math.max(0, T - 2), at = Math.min(8, t < 3 ? t / 1.5 : 2 + (t - 3) / .7), k = Math.min(7, Math.floor(at)), f = eio(clamp((at - k) / .8));
    clip(g, R.x, R.y, gw, R.h, () => {
      for (let i = -6; i <= 6; i++) { line(g, ...Q([i * tick, -6 * tick]), ...Q([i * tick, 6 * tick]), i ? FAINT : GREY, i ? 2 : 3, { u }); line(g, ...Q([-6 * tick, i * tick]), ...Q([6 * tick, i * tick]), i ? FAINT : GREY, i ? 2 : 3, { u }); }
      if (e.v && e.kind !== 'every') e.v.forEach((v, i) => line(g, ...Q(v.map(z => -z * reach * 3)), ...Q(v.map(z => z * reach * 3)), tint(i ? P.coral : P.green, .7), 3.5, { u: E.p(.7 + i * .4), dash: [14, 10] }));
      for (let i = 0; i < 8 && i < at; i++) line(g, ...Q(X[i]), ...Q(i < k || at >= 8 ? X[i + 1] : [lerp(X[i][0], X[i + 1][0], f), lerp(X[i][1], X[i + 1][1], f)]), tint(P.blue, .45), 3);
      const p = at >= 8 ? X[8] : [lerp(X[k][0], X[k + 1][0], f), lerp(X[k][1], X[k + 1][1], f)];
      if (e.kind === 'two') { const c = ap(inv2([e.v[0][0], e.v[1][0], e.v[0][1], e.v[1][1]]), p), a = e.v[0].map(z => z * c[0]), b = e.v[1].map(z => z * c[1]); line(g, ...Q(a), ...Q(p), P.coral, 2.5, { u, dash: [6, 8] }); line(g, ...Q(b), ...Q(p), P.green, 2.5, { u, dash: [6, 8] }); arrow(g, cx, cy, ...Q(a), P.green, 7, { u }); arrow(g, cx, cy, ...Q(b), P.coral, 7, { u }); }
      for (let i = 0; i <= Math.floor(at); i++) disc(g, ...Q(X[i]), 8, P.blue, u);
      disc(g, ...Q(p), 13, INK, u);
    });
    { const q = Q(X[0]); W(g, 'start', q[0], q[1] - 36, { size: 28, color: MUTE, u }); }
    W(g, `step ${Math.floor(at + .15)}`, R.x + 20, R.y + 30, { size: 36, weight: 700, align: 'left', u });
    const x = R.x + R.w * .56, w = R.w * .44, z = Math.min(36, w / 19), row = (s2, y, o = {}) => W(g, s2, x, y, { size: Math.min(32, w / 18), align: 'left', ...o });
    if (e.kind === 'two' || e.kind === 'every') {
      const Pm = [e.v[0][0], e.v[1][0], e.v[0][1], e.v[1][1]].map((v, i) => v), col = j => { const v = e.v[j], m = Math.min(...v.filter(z => Math.abs(z) > 1e-6).map(Math.abs)); return v.map(z => z / m); }, c0 = col(0), c1 = col(1), Pn = [c0[0], c1[0], c0[1], c1[1]], D = [e.l[0], 0, 0, e.l[1]], Pi = inv2(Pn), y = R.y + R.h * .2;
      let xx = x; const z2 = Math.min(64, (w - 90) / ([M, Pn, D, Pi].reduce((q, m) => q + matSize(rows2(m), 24).w / 24, 0) + .4)), put = (m, lab, c, uu) => { const z = z2; colM(g, xx, y, m, z, { color: c, u: uu }); const mw = matSize(rows2(m), z).w; W(g, lab, xx + mw / 2, y + matSize(rows2(m), z).h / 2 + 32, { size: 28, color: MUTE, u: uu }); xx += mw + 14; };
      put(M, 'A', INK, E.p(.5)); W(g, '=', xx + 14, y, { size: z2, u: E.p(1) }); xx += 44; put(Pn, 'P', INK, E.p(1.2)); put(D, 'D', P.violet, E.p(1.5)); put(Pi, 'P⁻¹', INK, E.p(1.8));
      const n = Math.floor(at + .15), y2 = R.y + R.h * .5;
      row('Aⁿ = P Dⁿ P⁻¹ : only the stretches are powered', y2, { weight: 700, u: E.p(2.4) });
      row(`green part × ${nice(e.l[0], 3)} each step, now × ${nice(e.l[0] ** n, 3)}`, y2 + 66, { color: P.green, u: E.p(2.8) });
      row(`coral part × ${nice(e.l[1], 3)} each step, now × ${nice(e.l[1] ** n, 3)}`, y2 + 118, { color: P.coral, u: E.p(3) });
      row(`x${n} = ${vec(X[Math.min(8, n)])}`, y2 + 190, { weight: 700, u: E.p(2) });
      if (Math.abs(e.l[0] - 1) < 1e-9 && Math.abs(e.l[1]) < 1) { const c = ap(Pi, x0); row(`in the long run: ${vec([c0[0] * c[0], c0[1] * c[0]])}`, y2 + 244, { weight: 700, color: P.violet, u: E.p(6) }); }
    } else {
      colM(g, x, R.y + R.h * .22, M, Math.min(64, z * 1.9), { u: E.p(.5) });
      const y = R.y + R.h * .46, L = e.kind === 'complex' ? ['no real eigenvectors: no line stays put', `each step turns ${nice(Math.abs(e.th) * 180 / Math.PI, 1)}°`, `and multiplies the length by ${nice(e.r, 3)}`, 'its eigenvalues are complex numbers'] : ['only one eigen direction', `it stretches by ${nice(e.l[0])}`, 'so A cannot be diagonalised', 'points are sheared as they step'];
      L.forEach((s2, i) => row(s2, y + i * 62, { weight: i ? 500 : 700, u: E.p(1.4 + i * .6) }));
      row(`x${Math.floor(at + .15)} = ${vec(X[Math.min(8, Math.floor(at + .15))])}`, y + 4 * 62 + 24, { weight: 700, u: E.p(2) });
    }
  },
});

/* ---------- Bayes and "given that" as areas ---------- */
scene('areabayes', {
  span: 9, wide: true, as: ['bayesarea', 'splitsquare', 'conditional', 'givenevidence'], sig: 'areabayes 10% 90% 20%      (how common; positive if ill; positive if well)', words: ['conditional probability', 'bayes theorem', 'given a positive test', 'posterior probability'],
  read(raw) { const v = [...String(raw).matchAll(/(-?[\d.]+)\s*(%?)/g)].map(m => (m[2] || +m[1] > 1 ? +m[1] / 100 : +m[1])); const [p = .1, s = .9, f = .2] = v; return [p, s, f].every(z => z >= 0 && z <= 1) && p > 0 && p < 1 && s + f > 0 ? { p, s, f } : null; },
  draw(g, E) {
    const { p, s, f } = E.st, R = E.R, T = E.t, u = E.p(0, .8), L = Math.min(R.h - 190, R.w * .42), x = R.x + 30, y = R.y + 70, xm = x + L * p;
    rect(g, x, y, L * p, L, tint(P.coral, .13), u); rect(g, xm, y, L - L * p, L, tint(P.blue, .1), u);
    const a = E.p(2, 1), b = E.p(3.4, 1);
    rect(g, x, y + L * (1 - s * a), L * p, L * s * a, tint(P.coral, .75)); rect(g, xm, y + L * (1 - f * b), L * (1 - p), L * f * b, tint(P.blue, .6));
    polyline(g, [[x, y], [x + L, y], [x + L, y + L], [x, y + L], [x, y]], INK, 3, { u }); line(g, xm, y, xm, y + L, INK, 3, { u: E.p(1) });
    const pc = v => `${nice(v * 100, v < .1 ? 2 : 1)}%`;
    W(g, `ill ${pc(p)}`, Math.max(x + 55, x + L * p / 2), y - 34, { size: 32, weight: 700, color: P.coral, u: E.p(1.2) });
    W(g, `well ${pc(1 - p)}`, Math.max(xm + L * (1 - p) / 2, x + 240), y - 34, { size: 32, weight: 700, color: P.blue, u: E.p(1.4) });
    /* the two shaded pieces leave the square and stand side by side: everyone who tests positive */
    const tot = p * s + (1 - p) * f, bx = R.x + L + 110, bw = R.x + R.w - bx - 10, by = y + L - 110, bh = 74, k = eio(clamp((T - 5) / 1.6)), w1 = bw * p * s / tot;
    const fly = (sx, sy, sw, sh, dx, dw, col) => { if (k > 0) rect(g, lerp(sx, dx, k), lerp(sy, by, k), lerp(sw, dw, k), lerp(sh, bh, k), col); };
    fly(x, y + L * (1 - s), L * p, L * s, bx, w1, tint(P.coral, .75)); fly(xm, y + L * (1 - f), L * (1 - p), L * f, bx + w1, bw - w1, tint(P.blue, .6));
    const row = (t, i, o) => W(g, t, bx, y + 14 + i * 56, { size: Math.min(34, bw / 19), align: 'left', ...o });
    row(`of the ill, ${pc(s)} test positive`, 0, { color: P.coral, u: E.p(2.2) });
    row(`of the well, ${pc(f)} test positive`, 1, { color: P.blue, u: E.p(3.6) });
    row(`ill and positive: ${pc(p)} × ${pc(s)} = ${pc(p * s)}`, 2.4, { u: E.p(4.2) });
    row(`well and positive: ${pc(1 - p)} × ${pc(f)} = ${pc((1 - p) * f)}`, 3.4, { u: E.p(4.6) });
    W(g, 'now keep only the positives', bx, by - 36, { size: 32, align: 'left', weight: 600, u: E.p(5.2) });
    W(g, `P(ill, given positive) = ${pc(p * s)} ÷ ${pc(tot)} = ${pc(posterior(p, s, f))}`, bx, by + bh + 46, { size: Math.min(38, bw / 20), align: 'left', weight: 700, color: P.coral, u: E.p(6.8) });
  },
});

/* ---------- the binomial grows into the normal curve ---------- */
scene('binomialnormal', {
  span: 9, wide: true, as: ['normalapproximation', 'demoivre', 'binomialtonormal'], sig: 'binomialnormal 0.3 120      (chance of success; how many tries to grow to)', words: ['normal approximation', 'binomial becomes normal', 'turns into the bell curve'],
  read(raw) { const n = nums(String(raw).replace(/(\d+(?:\.\d+)?)\s*%/g, (m, v) => String(v / 100))), p = n.find(v => v > 0 && v < 1) || .3, N = n.find(v => v >= 8 && v <= 400) || 120; return { p, N: Math.round(N) }; },
  draw(g, E) {
    const { p, N } = E.st, R = E.R, T = E.t, u = E.p(0, .8), n = Math.round(4 * Math.pow(N / 4, eio(clamp((T - 1.4) / 6)))), V = binom(n, p), mu = n * p, sd = Math.sqrt(n * p * (1 - p));
    const w = R.w * .74, x0 = R.x, yb = R.y + R.h - 80, H = R.h - 150, X = z => x0 + w * (z + 4) / 8, top = .48, Y = d => yb - H * d / top;
    clip(g, x0, R.y, w, yb - R.y, () => V.forEach((v, k) => { const a = X((k - .5 - mu) / sd), b = X((k + .5 - mu) / sd); if (b < x0 || a > x0 + w) return; const h = yb - Y(v * sd); rect(g, a, yb - h * u, Math.max(1, b - a - Math.min(3, (b - a) * .1)), h * u, tint(P.blue, .5)); }));
    line(g, x0, yb, x0 + w, yb, GREY, 4, { u });
    for (let z = -3; z <= 3; z++) { line(g, X(z), yb, X(z), yb + 10, GREY, 3, { u }); W(g, z ? `${z > 0 ? '+' : '−'}${Math.abs(z)} sd` : 'mean', X(z), yb + 40, { size: 28, color: MUTE, u }); }
    polyline(g, Array.from({ length: 121 }, (_, i) => { const z = -4 + i / 15; return [X(z), Y(pdf(z))]; }), P.coral, 6, { u: E.p(1.6, 1.6) });
    let gap = 0; V.forEach((v, k) => { gap = Math.max(gap, Math.abs(v * sd - pdf((k - mu) / sd))); });
    const x = R.x + R.w * .77, row = (t, i, o) => W(g, t, x, R.y + R.h * .18 + i * 58, { size: Math.min(34, R.w * .23 / 12), align: 'left', ...o });
    row(`n = ${n} tries`, 0, { size: 52, weight: 700, color: P.blue, u }); row(`each wins ${nice(p * 100, 1)}%`, 1.2, { u });
    row(`mean np = ${nice(mu)}`, 2.6, { u: E.p(.6) }); row(`sd = ${nice(sd)}`, 3.6, { u: E.p(.8) });
    row('normal curve', 5.2, { weight: 700, color: P.coral, u: E.p(2) }); row('largest gap left:', 6.6, { color: MUTE, u: E.p(2.4) }); row(nice(gap, 3), 7.6, { weight: 700, u: E.p(2.4) });
  },
});

/* ---------- central limit theorem, by really sampling ---------- */
scene('samplemeans', {
  span: 11, wide: true, as: ['samplingexperiment', 'averagesofsamples', 'drawsamples'], sig: 'samplemeans 25      (size of each sample from a lopsided population; 500 real seeded samples)', words: ['sample means', 'average of each sample', 'standard error', 'take many samples'],
  read(raw) { const n = nums(raw)[0]; return { n: n >= 2 && n <= 100 ? Math.round(n) : 25 }; },
  draw(g, E) {
    const { n } = E.st, R = E.R, T = Math.max(0, E.t - 1.4), u = E.p(0, .8), K = 500, S = E.memo('s', () => sampling(n, K, 11));
    /* three samples slowly, then faster and faster */
    const done = T < 4.5 ? T / 1.5 : Math.min(K, 3 + (K - 3) * Math.pow(clamp((T - 4.5) / 3), 2.2)), whole = Math.floor(done), f = done - whole;
    const w = R.w * .72, x0 = R.x + 20, X = v => x0 + w * (v - .5) / 8, pb = R.y + R.h * .34, ph = R.h * .25, yb = R.y + R.h - 56, hh = R.h * .44, pm = Math.max(...S.p);
    S.p.forEach((q, i) => rect(g, X(i + .6), pb - ph * q / pm * u, X(i + 1.4) - X(i + .6), ph * q / pm * u, tint(GREY, .45)));
    line(g, x0, pb, x0 + w, pb, GREY, 3, { u }); line(g, x0, yb, x0 + w, yb, GREY, 4, { u });
    for (let v = 1; v <= 8; v++) { W(g, String(v), X(v), pb + 30, { size: 28, color: MUTE, u }); W(g, String(v), X(v), yb + 32, { size: 28, color: MUTE, u }); }
    W(g, 'the population: lopsided', X(6.4), R.y + R.h * .12, { size: 32, weight: 600, u });
    const se = S.sd / Math.sqrt(n), bw = Math.max(1, Math.round(se / 3 * n)) / n, lo = .5 + .5 / n, bins = []; let most = 0;
    for (let i = 0; i < whole; i++) { const b = Math.floor((S.means[i] - lo) / bw); bins[b] = (bins[b] || 0) + 1; most = Math.max(most, bins[b]); }
    const peak = K * bw * pdf(0) / se, scale = hh / Math.max(peak * 1.15, most);
    bins.forEach((c, b) => rect(g, X(lo + b * bw) + 1, yb - c * scale, Math.max(1, X(lo + (b + 1) * bw) - X(lo + b * bw) - 2), c * scale, tint(P.blue, .65)));
    if (whole < 4 && done < K) { /* one sample: its n draws fall from the population, gather, and their average drops */
      const smp = S.S[whole], seen = {}, fall = eio(clamp(f / .35)), gather = eio(clamp((f - .5) / .2)), drop = eio(clamp((f - .72) / .28)), m = S.means[whole], mid = pb + R.h * .15;
      smp.forEach((v, i) => { seen[v] = (seen[v] || 0) + 1; const k = seen[v] - 1, dx = (k % 5 - 2) * 13, dy = Math.floor(k / 5) * 13; if (gather < 1) disc(g, lerp(X(v) + dx * fall, X(m), gather), lerp(lerp(pb - 8, mid + 40 - dy, fall), mid, gather), 6, P.coral); });
      if (gather >= 1) disc(g, X(m), lerp(mid, yb - 9, drop), 13, P.coral);
      W(g, `sample ${whole + 1}: ${n} draws, average ${nice(S.means[whole])}`, X(5.6), mid, { size: 30, align: 'left', color: P.coral, u: E.p(1.4) });
    }
    const mean = S.mu, ub = clamp((done - K * .9) / (K * .1));
    if (ub > 0) polyline(g, Array.from({ length: 161 }, (_, i) => { const v = lerp(mean - 4 * se, mean + 4 * se, i / 160); return [X(v), yb - scale * peak * Math.exp(-((v - mean) ** 2) / 2 / se / se)]; }), P.coral, 6, { u: eio(clamp((E.t - 9) / 1.2)) });
    line(g, X(mean), yb, X(mean), yb - hh - 16, INK, 2.5, { u: E.p(1), dash: [8, 8] });
    const x = R.x + R.w * .76, row = (t, i, o) => W(g, t, x, R.y + R.h * .18 + i * 56, { size: Math.min(33, R.w * .24 / 13), align: 'left', ...o });
    row(`${whole} sample${whole === 1 ? '' : 's'}`, 0, { size: 46, weight: 700, color: P.blue, u }); row(`each of size ${n}`, 1.1, { u });
    row(`population mean ${nice(S.mu)}`, 2.5, { u: E.p(.6) }); row(`population sd ${nice(S.sd)}`, 3.5, { u: E.p(.8) });
    if (whole >= K) { const am = meanOf(S.means), as = Math.sqrt(meanOf(S.means.map(v => (v - am) ** 2))); row('the averages:', 5, { weight: 700, u: E.p(1) }); row(`middle ${nice(am)}`, 6, {}); row(`spread ${nice(as)}`, 7, {}); row(`predicted sd ÷ √n = ${nice(se)}`, 8.2, { weight: 700, color: P.coral }); row('and a bell shape', 9.2, { color: P.coral }); }
  },
});

/* ---------- both ways a test can be wrong ---------- */
scene('typeierror', {
  span: 9, wide: true, as: ['typeiierror', 'errortypes', 'bothtesterrors', 'falsealarmandmiss'], sig: 'typeierror 2.5 5%      (true effect in standard errors; allowed false alarms)', words: ['type i error', 'type ii error', 'type 1 error', 'type 2 error', 'false alarm', 'statistical power'],
  read(raw) { const m = /([\d.]+)\s*%/.exec(raw), a = m ? +m[1] / 100 : .05, d = nums(String(raw).replace(/[\d.]+\s*%/g, ''))[0]; return a > .0005 && a < .5 ? { d: d >= .5 && d <= 4.5 ? d : 2.5, a } : null; },
  draw(g, E) {
    const { d, a } = E.st, R = E.R, T = E.t, u = E.p(0, .8), zc = zFor(a);
    /* the cut starts generous, is pushed out, and settles where the false alarms are exactly the allowed share */
    const c = T < 3 ? .6 : T < 5 ? lerp(.6, 3, eio((T - 3) / 2)) : T < 6 ? 3 : lerp(3, zc, eio(clamp((T - 6) / 1.6)));
    const lo = -3.6, hi = d + 3.6, w = R.w * .7, yb = R.y + R.h - 70, H = R.h * .68, X = z => R.x + w * (z - lo) / (hi - lo), Y = v => yb - H * v / .42;
    const bell = m => Array.from({ length: 141 }, (_, i) => { const z = m - 3.6 + 7.2 * i / 140; return [X(z), Y(pdf(z - m))]; });
    const part = (m, from, to, col, uu) => { if (to <= from) return; const L = Array.from({ length: 81 }, (_, i) => lerp(from, to, i / 80)); fill(g, [[X(from), yb], ...L.map(z => [X(z), Y(pdf(z - m))]), [X(to), yb]], col, uu); };
    part(0, c, 3.6, tint(P.coral, .65), E.p(1.6)); part(d, d - 3.6, c, tint(P.violet, .35), E.p(2.2));
    line(g, R.x, yb, R.x + w, yb, GREY, 4, { u });
    polyline(g, bell(0), P.blue, 6, { u: E.p(.3, 1.2) }); polyline(g, bell(d), P.green, 6, { u: E.p(.8, 1.2) });
    line(g, X(c), yb + 12, X(c), R.y + 74, INK, 4, { u: E.p(1.4) });
    const near = d < 2.6; W(g, 'no effect', X(near ? -.9 : 0), Y(.42) - 6, { size: 32, weight: 700, color: P.blue, u: E.p(1) }); W(g, 'real effect', X(near ? d + .9 : d), Y(.42) - 6, { size: 32, weight: 700, color: P.green, u: E.p(1.4) });
    W(g, 'say “no”', X(c) - 90, R.y + 40, { size: 30, color: MUTE, u: E.p(1.6) }); W(g, 'say “yes”', X(c) + 90, R.y + 40, { size: 30, color: MUTE, u: E.p(1.6) });
    for (let z = -3; z <= Math.floor(hi); z++) W(g, String(z).replace('-', '−'), X(z), yb + 40, { size: 28, color: MUTE, u });
    const al = 1 - Phi(c), be = Phi(c - d), x = R.x + R.w * .73, row = (t, i, o) => W(g, t, x, R.y + R.h * .14 + i * 56, { size: Math.min(33, R.w * .27 / 15), align: 'left', ...o });
    row('type I: false alarm', 0, { weight: 700, color: P.coral, u: E.p(1.6) }); row(`α = ${nice(al * 100, 1)}%`, 1, { size: 46, color: P.coral, u: E.p(1.6) });
    row('type II: missed it', 2.5, { weight: 700, color: P.violet, u: E.p(2.2) }); row(`β = ${nice(be * 100, 1)}%`, 3.5, { size: 46, color: P.violet, u: E.p(2.2) });
    row(`power 1 − β = ${nice((1 - be) * 100, 1)}%`, 5, { u: E.p(2.6) });
    row(`cut at ${nice(c)}`, 6, { u: E.p(1.6) });
    row('move the cut: one error falls,', 7.4, { color: MUTE, u: E.p(5) }); row('the other rises', 8.3, { color: MUTE, u: E.p(5) });
  },
});

/* ---------- what r looks like ---------- */
scene('correlations', {
  span: 7, wide: true, as: ['rvalues', 'strengthofcorrelation', 'correlationstrength'], sig: 'correlations -0.9 0 0.6 0.95      (up to four values of r; each cloud has exactly that r)', words: ['correlation coefficient', 'strength of correlation', 'values of r', 'negative correlation'],
  read(raw) { const n = nums(raw).filter(v => v >= -1 && v <= 1).slice(0, 4); return { r: n.length ? n : [-.9, 0, .6, .95] }; },
  draw(g, E) {
    const { r } = E.st, R = E.R, u = E.p(0, .8), C = E.memo('c', () => cloud(90, 5)), n = r.length, tall = R.h > 860 && n > 2, per = tall ? 2 : n, rows = Math.ceil(n / per), gap = tall ? 110 : 44, side = Math.min((R.w - gap * (per - 1)) / per, tall ? R.h / rows - 170 : R.h - 150), wd = tall ? Math.min((R.w - gap) / per, side * 1.6) : side, y1 = tall ? R.y + 40 : R.y + (R.h - side - 100) / 2;
    r.forEach((target, i) => {
      const c = i % per, inRow = Math.min(per, n - (i - c)), x = R.x + (R.w - wd * inRow - gap * (inRow - 1)) / 2 + c * (wd + gap), y = y1 + Math.floor(i / per) * (side + 160), k = E.p(1 + i * 1.1, 1.6), now = target * k, ys = withR(C, now), s = side / 6.6, X = v => x + wd / 2 + s * wd / side * clamp(v, -3.1, 3.1), Y = v => y + side / 2 - s * clamp(v, -3.1, 3.1);
      line(g, x, y + side, x + wd, y + side, GREY, 3, { u }); line(g, x, y, x, y + side, GREY, 3, { u });
      if (Math.abs(target) > .02) line(g, X(-2.8), Y(-2.8 * now), X(2.8), Y(2.8 * now), tint(P.coral, .8), 4, { u: E.p(1.8 + i * 1.1) });
      C.x.forEach((v, j) => disc(g, X(v), Y(ys[j]), Math.max(4, side / 70), P.blue, u * .8));
      W(g, `r = ${nice(corr(C.x, ys))}`, x + wd / 2, y + side + 46, { size: 40, weight: 700, u });
      const a = Math.abs(target); W(g, a > .999 ? 'exactly on a line' : a < .1 ? 'no linear link' : `${a >= .8 ? 'strong' : a >= .5 ? 'moderate' : 'weak'}, ${target > 0 ? 'rising' : 'falling'}`, x + wd / 2, y + side + 92, { size: 30, color: MUTE, u: E.p(2 + i * 1.1) });
    });
  },
});
