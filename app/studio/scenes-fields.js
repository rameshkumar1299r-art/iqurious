/* Electromagnetism, optics, quantum, relativity: true fields, rays and waves. Every curve is solved, never sketched. */
import { ring, dot, scene, P, INK, MUTE, GREY, TAU, PI, clamp, lerp, eo, eio, tint, mix, ball, line, polyline, arrow, fillPoly, rrect, nums, nice } from './kit.js';
import { W } from './scenes-more.js'; import { RAD, tex, under } from './bits.js';

/* ---------- the sums (also checked by tests/sums-fields.mjs) ---------- */
/* complete elliptic integrals K(m), E(m) by the arithmetic-geometric mean */
export function ellipKE(m) { let a = 1, b = Math.sqrt(1 - m), c2 = m, p = .5, s = p * c2; for (let i = 0; i < 12 && c2 > 1e-18; i++) { const an = (a + b) / 2, c = (a - b) / 2; b = Math.sqrt(a * b); a = an; c2 = c * c; p *= 2; s += p * c2; } const K = PI / (2 * a); return [K, K * (1 - s)]; }
/* a ring of current (radius a, centre height z = 0, μ0 I = 1): ψ = ρ·Aφ, so lines of equal ψ are field lines with equal flux between them */
export function loopPsi(r, z, a = 1) { r = Math.abs(r); if (r < 1e-9) return 0; const k2 = Math.min(1 - 1e-9, 4 * a * r / ((a + r) ** 2 + z * z)), [K, E] = ellipKE(k2); return Math.sqrt(a * r / k2) * ((1 - k2 / 2) * K - E) / PI; }
/* contour lines of f on a grid, joined into paths */
export function contours(f, x0, x1, y0, y1, nx, ny, levels) {
  const V = new Float64Array((nx + 1) * (ny + 1)), X = i => x0 + (x1 - x0) * i / nx, Y = j => y0 + (y1 - y0) * j / ny, at = (i, j) => V[j * (nx + 1) + i];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) V[j * (nx + 1) + i] = f(X(i), Y(j));
  return levels.map(L => {
    const P0 = new Map(), N = new Map(), add = (a, b) => { (N.get(a) || N.set(a, []).get(a)).push(b); (N.get(b) || N.set(b, []).get(b)).push(a); };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], v = c.map(q => at(...q) - L), hit = [];
      for (let e = 0; e < 4; e++) { const a = v[e], b = v[(e + 1) % 4]; if ((a > 0) === (b > 0)) continue; const [p, q] = [c[e], c[(e + 1) % 4]], t = a / (a - b), key = e % 2 ? `v${p[0]},${Math.min(p[1], q[1])}` : `h${Math.min(p[0], q[0])},${p[1]}`; P0.set(key, [lerp(X(p[0]), X(q[0]), t), lerp(Y(p[1]), Y(q[1]), t)]); hit.push(key); }
      if (hit.length === 2) add(hit[0], hit[1]); else if (hit.length === 4) { add(hit[0], hit[1]); add(hit[2], hit[3]); }
    }
    const seen = new Set(), out = [], walk = s => { const p = [P0.get(s)]; seen.add(s); let k = s; for (;;) { const n = N.get(k).find(z => !seen.has(z)); if (!n) break; seen.add(n); p.push(P0.get(n)); k = n; } if (p.length > 3 && N.get(k).includes(s)) p.push(p[0]); return p; };
    for (const [k, n] of N) if (n.length === 1 && !seen.has(k)) out.push(walk(k));
    for (const k of N.keys()) if (!seen.has(k)) out.push(walk(k));
    return out;
  });
}
/* follow a field (unit steps, midpoint rule) until stop(x, y) */
export function trace(F, x, y, dir, stop, h = .03, n = 1500) { const p = [[x, y]]; for (let i = 0; i < n; i++) { const [a, b] = F(x, y), m = Math.hypot(a, b) || 1, xm = x + dir * h * a / m / 2, ym = y + dir * h * b / m / 2, [c, d] = F(xm, ym), l = Math.hypot(c, d) || 1; x += dir * h * c / l; y += dir * h * d / l; p.push([x, y]); if (stop(x, y)) break; } return p; }
export const pointV = (Q, x, y) => Q.reduce((s, q) => s + q.q / Math.max(.05, Math.hypot(x - q.x, y - q.y)), 0);
export const pointE = (Q, x, y) => { let a = 0, b = 0; for (const q of Q) { const dx = x - q.x, dy = y - q.y, r = Math.max(.05, Math.hypot(dx, dy)), k = q.q / (r * r * r); a += k * dx; b += k * dy; } return [a, b]; };
/* two plates of finite width held at +1/2 and -1/2: the charge on them is solved, so the fringe is true */
export function plates(w = 4, d = 1.2, n = 44) {
  const S = []; for (const s of [1, -1]) for (let i = 0; i < n; i++) { const e = j => -w / 2 * Math.cos(PI * j / n), a = e(i), b = e(i + 1); S.push({ x: (a + b) / 2, y: s * d / 2, h: b - a, v: s / 2 }); }
  /* the exact potential and field of a uniformly charged strip */
  const mean = (p, x, y) => { const dx = x - p.x, dy = y - p.y, F = u => (u || dy ? u / 2 * Math.log(u * u + dy * dy) - u : 0) + (dy ? dy * Math.atan(u / dy) : 0); return (F(p.h / 2 - dx) - F(-p.h / 2 - dx)) / p.h; };
  const m = S.length, A = S.map(p => [...S.map(q => -mean(q, p.x, p.y) / TAU), p.v]);
  for (let c = 0; c < m; c++) for (let r = c + 1; r < m; r++) { const f = A[r][c] / A[c][c]; for (let k = c; k <= m; k++) A[r][k] -= f * A[c][k]; }
  const q = Array(m); for (let r = m - 1; r >= 0; r--) { let s = A[r][m]; for (let k = r + 1; k < m; k++) s -= A[r][k] * q[k]; q[r] = s / A[r][r]; }
  const V = (x, y) => S.reduce((s, p, i) => s - q[i] * mean(p, x, y) / TAU, 0), E = (x, y) => { let a = 0, b = 0; for (let i = 0; i < m; i++) { const p = S[i], dx = x - p.x, dy = y - p.y, k = q[i] / (TAU * p.h); a += k / 2 * Math.log(Math.max(1e-12, (dx + p.h / 2) ** 2 + dy * dy) / Math.max(1e-12, (dx - p.h / 2) ** 2 + dy * dy)); b += k * Math.atan2(p.h * dy, dx * dx + dy * dy - p.h * p.h / 4); } return [a, b]; };
  return { V, E, w, d, C: q.slice(0, n).reduce((s, z) => s + z, 0) };
}
/* a magnet (dipole) a distance z from a coil of radius 1: flux through the coil, and the voltage as it moves */
export const flux = z => (1 + z * z) ** -1.5;
export const emf = (z, v) => 3 * z * v * (1 + z * z) ** -2.5;
export const slitI = (s, lam, a, d, N) => { const b = PI * a * s / lam, al = PI * d * s / lam, one = Math.abs(b) < 1e-9 ? 1 : (Math.sin(b) / b) ** 2, sa = Math.sin(al); return one * (N < 2 ? 1 : Math.abs(sa) < 1e-9 ? 1 : (Math.sin(N * al) / (N * sa)) ** 2); };
export const filmR = (lam, n, t, n3 = 1) => { const r = (1 - n) / (1 + n), s = (n - n3) / (n + n3), c = Math.cos(4 * PI * n * t / lam); return (r * r + s * s + 2 * r * s * c) / (1 + r * r * s * s + 2 * r * s * c); };
const bump = (x, m, a, b) => Math.exp(-.5 * ((x - m) / (x < m ? a : b)) ** 2);
const cie = l => [1.056 * bump(l, 599.8, 37.9, 31) + .362 * bump(l, 442, 16, 26.7) - .065 * bump(l, 501.1, 20.4, 26.2), .821 * bump(l, 568.8, 46.9, 40.5) + .286 * bump(l, 530.9, 16.3, 31.1), 1.217 * bump(l, 437, 11.8, 36) + .681 * bump(l, 459, 26, 13.8)];
const rgbOf = ([X, Y, Z], k) => '#' + [3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .204 * Y + 1.057 * Z].map(v => { v = clamp(v * k); return Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055)).toString(16).padStart(2, '0'); }).join('');
const lin3 = ([X, Y, Z]) => [3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .204 * Y + 1.057 * Z], hex3 = v => '#' + v.map(q => { q = clamp(q); return Math.round(255 * (q <= .0031308 ? 12.92 * q : 1.055 * q ** (1 / 2.4) - .055)).toString(16).padStart(2, '0'); }).join('');
/* a light the screen cannot show is softened with white instead of clipped, so neighbours never merge into one flat green or red */
const soft = (c, f, w = 1) => { let v = lin3(c); const m = Math.min(0, ...v); v = v.map(q => Math.max(0, q - m * w)); const t = Math.max(...v); return hex3(v.map(q => t > 0 ? q * f / t : 0)); };
/* a smooth bar of colour: one gradient, no seams between strips */
const strip = (g, x, y, w, h, f, n = 60, u = 1) => { if (u <= 0) return; const G = g.createLinearGradient(x, 0, x + w, 0); for (let i = 0; i <= n; i++) G.addColorStop(i / n, f(i / n)); g.fillStyle = G; g.fillRect(x, y, w * clamp(u), h); };
export const hue = l => { const c = cie(l), e = Math.max(c[0], c[1], c[2]); return soft(c, .97 * clamp(e / .28) ** .8, clamp((625 - l) / 35)); };
/* the colour white light takes after reflecting, brightest possible */
export const filmColour = (n, t, n3) => { let S = [0, 0, 0]; for (let l = 390; l <= 730; l += 5) { const c = cie(l), r = filmR(l, n, t, n3); S = S.map((v, i) => v + c[i] * r); } return soft(S, .9); };
/* a wave packet hitting a wall, by Crank-Nicolson (ħ = m = 1) */
export function packet(ratio = 1.2, width = 1.5) {
  const k0 = 1, V0 = ratio * k0 * k0 / 2, s = 9, N = 1600, L = 240, dx = L / N, dt = .1, x = i => -L / 2 + i * dx, x0 = -32, F = 90, every = 8;
  const re = new Float64Array(N), im = new Float64Array(N), V = new Float64Array(N); let norm = 0;
  for (let i = 0; i < N; i++) { const g = Math.exp(-((x(i) - x0) ** 2) / (4 * s * s)); re[i] = g * Math.cos(k0 * x(i)); im[i] = g * Math.sin(k0 * x(i)); norm += g * g * dx; V[i] = V0 * clamp((Math.min(x(i) + dx / 2, width) - Math.max(x(i) - dx / 2, 0)) / dx); }
  for (let i = 0; i < N; i++) { re[i] /= Math.sqrt(norm); im[i] /= Math.sqrt(norm); }
  const a = -dt / (4 * dx * dx), cr = new Float64Array(N), ci = new Float64Array(N), dr = new Float64Array(N), di = new Float64Array(N), frames = [];
  const snap = () => { let T = 0, Rf = 0; const d = new Float32Array(N), r = new Float32Array(N); for (let i = 0; i < N; i++) { d[i] = re[i] ** 2 + im[i] ** 2; r[i] = re[i]; if (x(i) > width) T += d[i] * dx; else if (x(i) < 0) Rf += d[i] * dx; } frames.push({ d, r, T, R: Rf }); };
  snap();
  for (let f = 1; f < F; f++) {
    for (let n = 0; n < every; n++) {
      /* (1 + i dt H/2) new = (1 - i dt H/2) old: diagonal 1 + i b, neighbours i a */
      let pr = 0, pi = 0;
      for (let i = 0; i < N; i++) {
        const b = dt / 2 * (1 / (dx * dx) + V[i]), lr = (i ? re[i - 1] : 0) + (i < N - 1 ? re[i + 1] : 0), li = (i ? im[i - 1] : 0) + (i < N - 1 ? im[i + 1] : 0);
        const rr = re[i] + b * im[i] + a * li, ri = im[i] - b * re[i] - a * lr;
        /* m = diag - (i a) c_prev */
        const mr = 1 + a * (i ? ci[i - 1] : 0), mi = b - a * (i ? cr[i - 1] : 0), q = mr * mr + mi * mi;
        cr[i] = a * mi / q; ci[i] = a * mr / q;
        const tr = rr + a * pi, ti = ri - a * pr; pr = (tr * mr + ti * mi) / q; pi = (ti * mr - tr * mi) / q; dr[i] = pr; di[i] = pi;
      }
      re[N - 1] = dr[N - 1]; im[N - 1] = di[N - 1];
      for (let i = N - 2; i >= 0; i--) { re[i] = dr[i] - (cr[i] * re[i + 1] - ci[i] * im[i + 1]); im[i] = di[i] - (cr[i] * im[i + 1] + ci[i] * re[i + 1]); }
    }
    snap();
  }
  return { frames, N, L, dx, V0, width, k0, s };
}
/* the textbook transmission of one plane wave of wavenumber k through a square wall */
export const squareT = (k, V0, a) => { const E = k * k / 2; if (Math.abs(E - V0) < 1e-9) return 1 / (1 + V0 * a * a / 2); const q = Math.sqrt(2 * Math.abs(V0 - E)), s = E < V0 ? Math.sinh(q * a) : Math.sin(q * a); return 1 / (1 + V0 * V0 * s * s / (4 * E * Math.abs(V0 - E))); };
/* harmonic oscillator state n (lengths in √(ħ/mω)) */
export function ho(n, x) { let a = 0, b = PI ** -.25 * Math.exp(-x * x / 2); for (let k = 0; k < n; k++) [a, b] = [b, Math.sqrt(2 / (k + 1)) * x * b - Math.sqrt(k / (k + 1)) * a]; return b; }
/* hydrogen (lengths in Bohr radii) */
const fact = n => (n < 2 ? 1 : n * fact(n - 1));
const laguerre = (n, a, x) => { let p = 0, c = 1; for (let k = 0; k < n; k++) [p, c] = [c, ((2 * k + 1 + a - x) * c - (k + a) * p) / (k + 1)]; return c; };
export const radial = (n, l, r) => { const q = 2 * r / n; return Math.sqrt((2 / n) ** 3 * fact(n - l - 1) / (2 * n * fact(n + l))) * Math.exp(-q / 2) * q ** l * laguerre(n - l - 1, 2 * l + 1, q); };
export const angular = (l, m, c) => { m = Math.abs(m); const s = Math.sqrt(Math.max(0, 1 - c * c)); let p = 1; for (let i = 1; i <= m; i++) p *= (2 * i - 1) * s; if (l > m) { let a = p; p = c * (2 * m + 1) * a; for (let k = m + 2; k <= l; k++) [a, p] = [p, ((2 * k - 1) * c * p - (k + m - 1) * a) / (k - m)]; } return Math.sqrt((2 * l + 1) / (4 * PI) * fact(l - m) / fact(l + m)) * p; };
export const boost = (b, x, t) => { const g = 1 / Math.sqrt(1 - b * b); return [g * (x - b * t), g * (t - b * x)]; };
/* light past a mass M = 1 (G = c = 1), impact parameter b: u'' + u = 3u² */
export function photon(b, h = .004) { let u = 0, v = 1 / b, f = 0; const pts = [], a = u => 3 * u * u - u; while (f < 12) { const k1 = v, l1 = a(u), k2 = v + h * l1 / 2, l2 = a(u + h * k1 / 2), k3 = v + h * l2 / 2, l3 = a(u + h * k2 / 2), k4 = v + h * l3, l4 = a(u + h * k3), nu = u + h * (k1 + 2 * k2 + 2 * k3 + k4) / 6; v += h * (l1 + 2 * l2 + 2 * l3 + l4) / 6; if (nu >= .5) return { pts, turn: null }; if (nu <= 0) { f += h * u / (u - nu); return { pts, turn: f - PI }; } u = nu; f += h; pts.push([f, 1 / u]); } return { pts, turn: null }; }

/* ---------- drawing helpers ---------- */
const tip = (g, x, y, a, s, c) => fillPoly(g, [[x + s * Math.cos(a), y + s * Math.sin(a)], [x + s * Math.cos(a + 2.5), y + s * Math.sin(a + 2.5)], [x + s * Math.cos(a - 2.5), y + s * Math.sin(a - 2.5)]], c);
/* one arrow head on a path, pointing along the field there */
const onPath = (g, p, F, c, at = .5) => { if (p.length < 8) return; const [x, y] = p[Math.floor(p.length * at)], [a, b] = F(x, y); return [x, y, a, b]; };
const fit = (R, hw, hh, dy = 0) => { const k = Math.min(R.w / 2 / hw, R.h / 2 / hh), cx = R.x + R.w / 2, cy = R.y + R.h / 2 + dy; return { k, cx, cy, X: x => cx + x * k, Y: y => cy - y * k, map: p => p.map(([x, y]) => [cx + x * k, cy - y * k]) }; };
const heads = (g, V, p, F, c, at, s = 14) => { const q = onPath(g, p, F, c, at); if (!q) return; const [x, y, a, b] = q; if (Math.abs(V.X(x) - V.cx) > 4000) return; tip(g, V.X(x), V.Y(y), Math.atan2(-b, a), s, c); };
/* a small graph in a box: f over [x0, x1], drawn as far as u, with its zero line */
const plot = (g, B, f, x0, x1, y0, y1, c, u = 1, o = {}) => { const X = x => B.x + B.w * (x - x0) / (x1 - x0), Y = y => B.y + B.h - B.h * (y - y0) / (y1 - y0), n = o.n || 300, p = []; for (let i = 0; i <= n * clamp(u); i++) { const x = lerp(x0, x1, i / n); p.push([X(x), Y(f(x))]); } line(g, B.x, Y(0), B.x + B.w * clamp(u * 3), Y(0), GREY, 2); if (o.fill && p.length > 1) fillPoly(g, [[p[0][0], Y(0)], ...p, [p[p.length - 1][0], Y(0)]], tint(c, .16)); polyline(g, p, c, o.lw || 4); return { X, Y }; };
const firsts = (raw, D) => { const n = nums(raw); return D.map((d, i) => (n[i] !== undefined ? n[i] : d)); };
const SUB = '₀₁₂₃₄₅₆₇₈₉';

/* ---------- electricity ---------- */
scene('chargefield', {
  span: 7, wide: true, as: ['manycharges', 'chargeconfiguration', 'quadrupole', 'equipotentiallines', 'equipotentialsurfaces', 'superpositionoffields'],
  sig: 'chargefield +1 at (-2,0); -1 at (2,0); +1 at (0,1.5)      (any charges: true field lines, and equipotentials square to them)', words: ['equipotential lines', 'quadrupole', 'several charges'],
  read(raw) { const Q = [...String(raw).matchAll(/([+−-]?\s*\d*\.?\d*)\s*(?:μC|uC|nC|C|q)?\s*(?:at|@)\s*\(\s*([−-]?[\d.]+)\s*,\s*([−-]?[\d.]+)\s*\)/g)].slice(0, 6).map(m => { const s = m[1].replace(/\s/g, '').replace('−', '-'); return { q: parseFloat(/\d/.test(s) ? s : s + '1'), x: clamp(+m[2].replace('−', '-'), -4, 4), y: clamp(+m[3].replace('−', '-'), -2.2, 2.2) }; }).filter(q => q.q);
    return { Q: Q.length ? Q : [{ q: 1, x: -1.6, y: 1.1 }, { q: -1, x: 1.6, y: 1.1 }, { q: 1, x: 1.6, y: -1.1 }, { q: -1, x: -1.6, y: -1.1 }] }; },
  draw(g, E) {
    const { Q } = E.st, R = E.R, mx = Math.max(3, ...Q.map(q => Math.abs(q.x))), my = Math.max(2, ...Q.map(q => Math.abs(q.y))), V = fit({ ...R, h: R.h - 60 }, mx + 1.8, my + 1), hw = R.w / 2 / V.k, hh = (R.h - 60) / 2 / V.k, F = (x, y) => pointE(Q, x, y);
    const S = E.memo('s', () => { const lines = [], out = (x, y) => Math.abs(x) > hw || Math.abs(y) > hh; for (const q of Q) { const s = Math.sign(q.q), n = Math.max(4, Math.round(10 * Math.abs(q.q))); for (let i = 0; i < n; i++) { const a = TAU * (i + .5) / n; let end = null; const p = trace(F, q.x + .12 * Math.cos(a), q.y + .12 * Math.sin(a), s, (x, y) => (end = Q.find(z => Math.hypot(x - z.x, y - z.y) < .11)) || out(x, y)); if (!(s < 0 && end && end.q > 0)) lines.push(p); } }
        const u = Math.min(...Q.map(q => Math.abs(q.q))), lv = [.3, .55, .9, 1.6].map(v => v * u); return { lines, eq: contours((x, y) => pointV(Q, x, y), -hw, hw, -hh, hh, 240, Math.round(240 * hh / hw), [...lv.map(v => -v), 0, ...lv]) }; });
    g.save(); g.beginPath(); g.rect(R.x, R.y, R.w, R.h - 60); g.clip();
    const u = E.p(.5, 2, eio), w = E.p(2.4, 1.2);
    S.lines.forEach(p => { polyline(g, V.map(p), tint(INK, .78), 2.6, { u }); if (u > .55) heads(g, V, p, F, tint(INK, .85), Math.min(.45, 24 / p.length + .12), 12); });
    g.globalAlpha *= w; S.eq.forEach((L, i) => L.forEach(p => polyline(g, V.map(p), i < 4 ? P.blue : i > 4 ? P.coral : GREY, 2.6, { dash: [9, 7] }))); g.restore();
    Q.forEach((q, i) => { const v = eo(E.p(i * .15, .5)), r = 30 * Math.sqrt(Math.min(2.5, Math.abs(q.q))); ball(g, V.X(q.x), V.Y(q.y), r * v, q.q > 0 ? P.coral : P.blue); W(g, q.q > 0 ? '+' : '−', V.X(q.x), V.Y(q.y), { size: 40 * v + 1, weight: 700, color: '#FFFFFF', halo: false }); });
    under(g, R, 'dashed: equal potential, always square to the field', E.p(2.8));
  },
});

scene('fringefield', {
  span: 7, wide: true, as: ['capacitorfield', 'edgeeffect', 'fringingfield', 'parallelplatefield', 'fieldbetweenplates'],
  sig: 'fringefield 4; 1      (plate width, gap: the charges are solved, so the bulge at the edges is true)', words: ['fringing', 'fringe field', 'field between the plates'],
  read(raw) { const [w, d] = firsts(raw, [4, 1.2]); return { w: clamp(w, 1, 8), d: clamp(d, .3, w * .8) }; },
  draw(g, E) {
    const { w, d } = E.st, R = E.R, hw = w / 2 + 2, hh = Math.max(d / 2 + 1.3, hw * .36), V = fit({ ...R, h: R.h - 70 }, hw, hh), xm = R.w / 2 / V.k, ym = (R.h - 70) / 2 / V.k;
    const S = E.memo('s', () => { const C = plates(w, d), W0 = 400, acc = [0]; for (let i = 0; i < W0; i++) { const x = (i + .5) / W0 * xm * .98; acc.push(acc[i] - C.E(x, 0)[1]); }
        const n = 9, tot = acc[W0], step = tot / (n + 1); const at = []; for (let k = 0; k <= n; k++) { const want = k * step; let i = acc.findIndex(v => v >= want); if (i < 1) i = 1; const x = (i - 1 + (want - acc[i - 1]) / (acc[i] - acc[i - 1])) / W0 * xm * .98; if (k) at.push(x, -x); else at.push(0); }
        const stop = (x, y) => (Math.abs(x) <= w / 2 && Math.abs(y) >= d / 2) || Math.abs(x) > xm || Math.abs(y) > ym;
        return { C, lines: at.filter(x => Math.abs(x) < xm * .97).map(x => [...trace(C.E, x, 0, -1, stop, .02, 900).reverse(), ...trace(C.E, x, 0, 1, stop, .02, 900).slice(1)]), eq: contours(C.V, -xm, xm, -ym, ym, 130, Math.round(130 * ym / xm), [-.25, 0, .25]) }; });
    const u = E.p(.8, 2, eio);
    g.save(); g.beginPath(); g.rect(R.x, R.y, R.w, R.h - 70); g.clip();
    S.lines.forEach(p => { polyline(g, V.map(p), tint(INK, .8), 2.8, { u }); if (u > .6) heads(g, V, p, S.C.E, INK, .5, 13); });
    g.globalAlpha *= E.p(2.8, 1); S.eq.forEach(L => L.forEach(p => polyline(g, V.map(p), P.violet, 2.2, { dash: [8, 8] }))); g.restore();
    [1, -1].forEach(s => { const y = V.Y(s * d / 2), c = s > 0 ? P.coral : P.blue, a = E.p(.1, .6); line(g, V.X(-w / 2), y, V.X(-w / 2) + w * V.k * a, y, c, 12); const n = Math.round(w * 3); for (let i = 0; i < n; i++) W(g, s > 0 ? '+' : '−', V.X(-w / 2 + (i + .5) * w / n), y - s * 26, { size: 30, weight: 700, color: c, u: E.p(.3 + i * .03, .3) }); });
    under(g, R, 'even in the middle, bulging at the edges', E.p(2.6));
  },
});

/* ---------- magnetism ---------- */
scene('magfield', {
  span: 7, wide: true, as: ['fieldofawire', 'fieldofacurrent', 'magneticfieldofawire', 'magneticfieldofaloop', 'currentloop', 'solenoidfield', 'biotsavart', 'righthandgriprule', 'ampereslaw'],
  sig: 'magfield solenoid      (or: wire / loop; cut through the current: ⊙ comes out, ⊗ goes in)', words: ['solenoid', 'straight wire', 'current loop', "ampere's law", 'biot'],
  read(raw) { const k = /sole|coil/i.test(raw) ? 'sol' : /loop|ring|circ/i.test(raw) ? 'loop' : /wire|straight|line|amp/i.test(raw) ? 'wire' : 'sol'; return { k }; },
  draw(g, E) {
    const { k } = E.st, R = E.R, H = R.h - 70, V = fit({ ...R, h: H }, k === 'wire' ? 4.2 : 4.6, k === 'wire' ? 2.3 : 2.5), xm = R.w / 2 / V.k, ym = H / 2 / V.k, u = E.p(.7, 2, eio), I = [];
    const cur = (x, y, out, r = 24, i = 0) => { const a = eo(E.p(i * .05, .4)); if (a <= 0) return; ball(g, V.X(x), V.Y(y), r * a, '#FFFFFF'); g.save(); g.beginPath(); g.arc(V.X(x), V.Y(y), r * a, 0, TAU); g.strokeStyle = P.gold; g.lineWidth = 4; g.stroke(); g.restore(); if (out) ball(g, V.X(x), V.Y(y), r * .28 * a, P.gold); else [1, -1].forEach(s => line(g, V.X(x) - r * .5, V.Y(y) - s * r * .5, V.X(x) + r * .5, V.Y(y) + s * r * .5, P.gold, 4)); };
    g.save(); g.beginPath(); g.rect(R.x, R.y, R.w, H); g.clip();
    if (k === 'wire') {
      /* B = μ0 I / 2πr, so equal flux lies between circles whose radii grow by one ratio */
      for (let i = 0; i < 7; i++) { const r = .34 * 1.42 ** i, a = E.p(.5 + i * .18, .9, eio), p = Array.from({ length: 121 }, (_, j) => [V.X(r * Math.cos(TAU * j / 120)), V.Y(r * Math.sin(TAU * j / 120))]); polyline(g, p, tint(P.blue, .9), 3, { u: a }); if (a > .9) { const f = PI / 2 + (i % 2 ? .35 : -.35) + .25 * Math.max(0, E.t - 3) * .34 / r; [f, f + PI].forEach(t => tip(g, V.X(r * Math.cos(t)), V.Y(r * Math.sin(t)), -(t + PI / 2), 13, P.blue)); } }
      g.restore(); cur(0, 0, true, 30);
      under(g, R, 'current out of the page: field circles it anticlockwise, weaker as 1/r', E.p(2.2));
      return;
    }
    const a = k === 'loop' ? 1.3 : .9, L = k === 'loop' ? 0 : 3.6, N = k === 'loop' ? 1 : 11, zs = Array.from({ length: N }, (_, i) => (N > 1 ? -L / 2 + L * i / (N - 1) : 0));
    /* the axis is up and down on screen: ψ is flat across it, its slopes give the field */
    const zz = (x, y) => zs.reduce((s, z) => s + loopPsi(x, y - z, a), 0), B = (x, y) => { const h = .004, r = Math.abs(x) < .02 ? .02 : x, dr = (zz(Math.abs(r) + h, y) - zz(Math.abs(r) - h, y)) / (2 * h), dz = (zz(Math.abs(r), y + h) - zz(Math.abs(r), y - h)) / (2 * h); return [-dz / Math.abs(r) * Math.sign(r), dr / Math.abs(r)]; };
    const S = E.memo('s', () => { const top = zz(a * .93, 0), lv = Array.from({ length: 6 }, (_, i) => top * (i + .55) / 6.6); return contours((x, y) => Math.sign(x || 1) * zz(x, y), -xm, xm, -ym, ym, 200, Math.round(200 * ym / xm), [...lv.map(v => -v).reverse(), ...lv]); });
    const shown = [V.X(0), ...zs.filter(z => Math.abs(z) < .2).flatMap(() => [V.X(a), V.X(-a)])]; /* arrow heads never crowd each other or sit on a wire */
    S.forEach(Ls => Ls.forEach(p => { polyline(g, V.map(p), tint(P.blue, .9), 2.8, { u }); if (u > .7 && p.length > 20) { let best = 0; p.forEach((q, i) => { if (Math.abs(q[1]) < Math.abs(p[best][1])) best = i; }); const [x, y] = p[best]; if (Math.abs(y) < .2 && shown.every(q => Math.abs(q - V.X(x)) > 34)) { shown.push(V.X(x)); const [bx, by] = B(x, y); tip(g, V.X(x), V.Y(y), Math.atan2(-by, bx), 13, P.blue); } } }));
    line(g, V.X(0), V.Y(-ym), V.X(0), V.Y(-ym) + (V.Y(ym) - V.Y(-ym)) * u, P.blue, 2.8); tip(g, V.X(0), V.Y(0), -PI / 2, 14, P.blue);
    g.restore();
    zs.forEach((z, i) => { cur(a, z, false, k === 'loop' ? 30 : 15, i); cur(-a, z, true, k === 'loop' ? 30 : 15, i); });
    under(g, R, k === 'loop' ? 'one ring of current, cut through: up through the middle, back round outside' : 'inside: straight, even, strong. Outside: spread thin, like a bar magnet', E.p(2.4));
  },
});

const PART = { electron: [9.1093837e-31, -1, 'electron'], proton: [1.67262192e-27, 1, 'proton'], alpha: [6.6446573e-27, 2, 'alpha particle'] }, QE = 1.602176634e-19;
export const gyro = (name, v, B, th = PI / 2) => { const [m, z] = PART[name]; const w = Math.abs(z) * QE * B / m; return { r: v * Math.sin(th) / w, T: TAU / w, pitch: v * Math.cos(th) * TAU / w, F: Math.abs(z) * QE * v * B * Math.sin(th) }; };
const len = m => { const a = Math.abs(m); return a >= 1000 ? `${nice(m / 1000)} km` : a >= 1 ? `${nice(m)} m` : a >= .01 ? `${nice(m * 100)} cm` : a >= 1e-3 ? `${nice(m * 1000)} mm` : `${nice(m * 1e6)} μm`; };
const sci = v => { const e = Math.floor(Math.log10(Math.abs(v))); return e >= -2 && e <= 3 ? nice(v) : `${nice(v / 10 ** e)} × 10${[...String(e)].map(c => (c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[c])).join('')}`; };
scene('movingcharge', {
  span: 8, wide: true, as: ['lorentzforce', 'forceonamovingcharge', 'chargeinmagneticfield', 'gyroradius', 'helicalpath', 'cyclotronradius'],
  sig: 'movingcharge proton 2e6 m/s; 0.5 T      (or electron / alpha; add 60° for a spiral)', words: ['lorentz force', 'moving charge', 'f = qv', 'gyroradius'],
  read(raw) { const k = /electron/i.test(raw) ? 'electron' : /alpha/i.test(raw) ? 'alpha' : 'proton', t = /(\d+(?:\.\d+)?)\s*(?:°|deg)/i.exec(raw), B = /([\d.]+(?:e-?\d+)?)\s*(?:T\b|tesla)/.exec(raw), n = nums(raw.replace(t ? t[0] : '', '').replace(B ? B[0] : '', '')); return { k, v: n[0] > 0 ? n[0] : k === 'electron' ? 1e7 : 2e6, B: B && +B[1] > 0 ? +B[1] : n[1] > 0 ? n[1] : k === 'electron' ? .01 : .5, th: t ? clamp(+t[1], 5, 90) * RAD : PI / 2 }; },
  draw(g, E) {
    const { k, v, B, th } = E.st, R = E.R, [, z] = PART[k], G = gyro(k, v, B, th), sg = Math.sign(z), t = Math.max(0, E.t - 1.4), ph = TAU * t / 3.4, w = R.w * .68, c = sg > 0 ? P.coral : P.blue, helix = th < PI / 2 - .01, u = E.p(0, .8);
    if (!helix) {
      const r = Math.min(R.h * .33, w * .3), cx = R.x + w / 2, cy = R.y + R.h / 2;
      /* B out of the page: a positive charge going right is pushed down, so it turns clockwise on screen */
      const at = p => [cx + r * Math.sin(p) , cy - sg * r * Math.cos(p)], n = Math.max(2, Math.round(Math.min(ph, TAU) * 40));
      polyline(g, Array.from({ length: n + 1 }, (_, i) => at(Math.min(ph, TAU) * i / n)), tint(c, .6), 3.4);
      const [x, y] = at(ph), tx = Math.cos(ph), ty = sg * Math.sin(ph), fx = (cx - x) / r, fy = (cy - y) / r, a = E.p(.9);
      /* the field is everywhere, inside the circle too: a dot only fades while the charge, an arrow or a letter passes over it */
      const near = (px, py, dx, dy, len) => { const q = clamp((px - x) * dx + (py - y) * dy, 0, len); return Math.hypot(px - x - q * dx, py - y - q * dy); };
      for (let i = 0; i < 11; i++) for (let j = 0; j < 7; j++) { const px = R.x + 40 + i * (w - 80) / 10, py = R.y + 30 + j * (R.h - 130) / 6, f = clamp((Math.min(near(px, py, tx, ty, 150), near(px, py, fx, fy, r * .55 + 30)) - 30) / 26) * clamp((Math.abs(Math.hypot(px - cx, py - cy) - r) - 8) / 14); if (f * u <= 0) continue; g.save(); g.globalAlpha *= u * f; g.beginPath(); g.arc(px, py, 9, 0, TAU); g.strokeStyle = GREY; g.lineWidth = 2; g.stroke(); ball(g, px, py, 2.6, GREY); g.restore(); }
      arrow(g, x, y, x + tx * 120, y + ty * 120, INK, 6, { u: a }); arrow(g, x, y, x + fx * r * .55, y + fy * r * .55, P.green, 6, { u: a }); ball(g, x, y, 22 * eo(u), c); W(g, sg > 0 ? '+' : '−', x, y, { size: 30, weight: 700, color: '#FFFFFF', halo: false, u });
      W(g, 'v', x + tx * 142, y + ty * 142, { size: 36, weight: 700, u: a }); W(g, 'F', x + fx * r * .55 + fx * 26, y + fy * r * .55 + fy * 26, { size: 36, weight: 700, color: P.green, u: a });
    } else {
      const cy = R.y + R.h / 2 - 20, turns = 3.5, vz = .72, vd = .69, x0 = R.x + 60, x1 = R.x + w - 30, q0 = G.pitch / G.r * vz, rr = Math.min(R.h * .3, (x1 - x0) / (turns * q0 + 2 * vd)), px = rr * q0, n = Math.min(12, (x1 - x0 - 2 * rr * vd) / px);
      /* B runs to the right; a positive charge turns left-handed about it, an electron right-handed */
      const at = p => [x0 + rr * vd + px * p / TAU - rr * vd * Math.sin(p) * sg, cy - rr * Math.cos(p), -Math.sin(p) * sg];
      for (let i = -1; i <= 1; i++) arrow(g, x0 - 20, cy + i * (rr + 56), x1 + 20, cy + i * (rr + 56), i ? GREY : tint(GREY, .6), 3, { u });
      W(g, 'B', x1 + 46, cy - rr - 56, { size: 36, weight: 700, color: MUTE, u });
      const p = Math.min(ph, TAU * n), M = Math.ceil(n * 48), seg = side => { for (let i = 0; i < M; i++) { const f0 = i / M * TAU * n, f1 = (i + 1) / M * TAU * n; if (f0 > p) break; const A = at(f0), Z = at(Math.min(f1, p)), d = (A[2] + Z[2]) / 2; if (d > 0 !== side) continue; line(g, A[0], A[1], Z[0], Z[1], mix('#FFFFFF', c, .62 + .38 * d), 5 + 2.4 * d); } };
      const [x, y, d] = at(p), qx = at(p + .02), ql = Math.hypot(qx[0] - x, qx[1] - y) || 1, dot = () => { ball(g, x, y, (19 + 5 * d) * eo(u), c); W(g, sg > 0 ? '+' : '−', x, y, { size: 28, weight: 700, color: '#FFFFFF', halo: false, u }); };
      g.save(); g.lineCap = 'round'; seg(false); if (d <= 0) dot(); seg(true); if (d > 0) dot(); g.restore();
      const va = E.p(.9); arrow(g, x + (qx[0] - x) / ql * 26, y + (qx[1] - y) / ql * 26, x + (qx[0] - x) / ql * 104, y + (qx[1] - y) / ql * 104, INK, 5, { u: va });
    }
    const tx = R.x + R.w * .72, rows = [[`${PART[k][2]} at ${sci(v)} m/s`, INK], [`field ${nice(B, 4)} T${helix ? `, at ${nice(th / RAD, 0)}°` : ', out of the page'}`, MUTE], [`push  ${sci(G.F)} N`, P.green], [`radius  ${len(G.r)}`, c], helix ? [`pitch  ${len(G.pitch)}`, c] : [`one turn  ${sci(G.T)} s`, MUTE]];
    rows.forEach(([s, col], i) => W(g, s, tx, R.y + R.h * .2 + i * 62, { size: 34, weight: 600, color: col, align: 'left', u: E.p(.6 + i * .5) }));
    tex(g, 'r = \\frac{mv}{qB}', tx + 90, R.y + R.h * .2 + 355, 1.1, { color: INK, u: E.p(3.4) });
    under(g, R, 'the push is always square to the motion: it turns, never speeds up', E.p(3), MUTE, 32);
  },
});

scene('magnetcoil', {
  span: 9, wide: true, as: ['lenzslaw', 'lenz', 'movingmagnet', 'magneticflux', 'faradayslaw', 'inducedcurrent', 'inducedemf'],
  sig: "magnetcoil      (a magnet goes through a ring: the flux, the voltage it makes, and which way the current runs)", words: ["lenz's law", 'induced current', 'magnetic flux', 'induced emf', "faraday's law"],
  read: () => ({}),
  draw(g, E) {
    const R = E.R, T = 6.5, z0 = 3.4, t = Math.max(0, E.t - 1.2), s = Math.min(1, t / T), z = lerp(-z0, z0, s), w = R.w * .5, cx = R.x + w / 2, cy = R.y + R.h * .46, k = (w / 2 - 20) / (z0 + .7), r = Math.min(R.h * .28, k * 1.15), a = E.p(0, .7), e = emf(z, 1), top = emf(.5, 1), I = e / top;
    const ring = (from, to, col, lw) => { const p = []; for (let i = 0; i <= 60; i++) { const f = lerp(from, to, i / 60); p.push([cx + r * .28 * Math.sin(f), cy - r * Math.cos(f)]); } polyline(g, p, col, lw, { u: a }); };
    ring(PI, TAU, tint(P.gold, .5), 12);
    const mx = cx + z * k, mw = k * 1.5, mh = r * .5;
    g.save(); g.beginPath(); g.rect(R.x, R.y, w + 20, R.h - 70); g.clip(); g.globalAlpha *= clamp((z0 - Math.abs(z)) / 1.1); /* gone before it meets the edge */ [.95, 1.5, 2.4, 3.9].forEach((C, i) => [1, -1].forEach(q => { const L = []; for (let j = 0; j <= 80; j++) { const f = lerp(.12, PI - .12, j / 80), d = C * k * Math.sin(f) ** 2; L.push([mx + Math.cos(f) * (d + mw * .34), cy - q * Math.sin(f) * d]); } polyline(g, L, tint(P.blue, .42 - i * .07), 2.4, { u: E.p(.2 + i * .15, 1, eio) }); })); g.restore();
    g.save(); g.globalAlpha *= a; [[mx - mw / 2, P.blue, 'S'], [mx, P.coral, 'N']].forEach(([x, c, n], i) => { const Q = g.createLinearGradient(0, cy - mh / 2, 0, cy + mh / 2); Q.addColorStop(0, mix(c, '#FFFFFF', .34)); Q.addColorStop(.28, c); Q.addColorStop(1, mix(c, '#000000', .3)); g.fillStyle = Q; g.beginPath(); g.roundRect(x, cy - mh / 2, mw / 2, mh, i ? [0, 9, 9, 0] : [9, 0, 0, 9]); g.fill(); W(g, n, x + mw / 4, cy, { size: 38, weight: 700, color: '#FFFFFF', halo: false }); }); g.restore();
    ring(0, PI, P.gold, 12); arrow(g, mx - 30, cy - mh / 2 - 26, mx + 40, cy - mh / 2 - 26, MUTE, 4, { u: a * (s < 1 ? 1 : 0) });
    if (Math.abs(I) > .05) [PI / 2 - .5, PI / 2 + .5].forEach(f => { const d = Math.sign(I), x = cx + r * .28 * Math.sin(f) + 4, y = cy - r * Math.cos(f); tip(g, x, y, Math.atan2(d * r * Math.sin(f), d * r * .28 * Math.cos(f)), 12 + 20 * Math.abs(I), P.violet); });
    W(g, Math.abs(I) < .05 ? 'no current' : 'current', cx, cy + r + 44, { size: 34, weight: 600, color: Math.abs(I) < .05 ? MUTE : P.violet, u: a });
    const gx = R.x + R.w * .58, gw = R.w * .4, gh = R.h * .29, B1 = { x: gx, y: R.y + 60, w: gw, h: gh }, B2 = { x: gx, y: R.y + R.h * .56, w: gw, h: gh }, f = x => flux(x), m = x => emf(x, 1) / top;
    W(g, 'flux through the ring', gx, R.y + 26, { size: 32, weight: 600, color: P.blue, align: 'left', u: a }); W(g, 'voltage = how fast the flux falls', gx, R.y + R.h * .5, { size: 32, weight: 600, color: P.violet, align: 'left', u: E.p(.5) });
    const show = E.t < 1.2 ? 0 : s; const p1 = plot(g, B1, f, -z0, z0, 0, 1.08, P.blue, show, { fill: true }), p2 = plot(g, B2, m, -z0, z0, -1.1, 1.1, P.violet, show);
    line(g, gx, B1.y + gh, gx + gw, B1.y + gh, GREY, 2); ball(g, p1.X(z), p1.Y(f(z)), 9 * a, P.blue); ball(g, p2.X(z), p2.Y(m(z)), 9 * a, P.violet);
    under(g, R, "the current's own field always fights the change (Lenz)", E.p(4));
  },
});

/* ---------- optics ---------- */
const metres = (raw, name, re, d, k) => { const m = re.exec(raw); return m ? +m[1] * k(m[2]) : d; };
const UNIT = u => (/^n/i.test(u) ? 1e-9 : /^(μ|u|µ)/i.test(u) ? 1e-6 : /^mm/i.test(u) ? 1e-3 : /^cm/i.test(u) ? 1e-2 : 1);
scene('slitpattern', {
  span: 7, wide: true, as: ['singleslit', 'youngsexperiment', 'youngsdoubleslit', 'diffractiongrating', 'grating', 'fringepattern', 'fringespacing', 'multipleslits'],
  sig: 'slitpattern 550 nm; width 40 um; apart 160 um; screen 1 m      (or: single / 5 slits; the brightness is computed)', words: ['single slit', "young's", 'diffraction grating', 'fringe spacing', 'slit width'],
  read(raw) { const g = (re, d) => { const m = re.exec(raw); return m ? +m[1] * UNIT(m[2] || '') : d; }, lam = g(/([\d.]+)\s*(nm)/i, 550e-9), a = g(/(?:width|wide|a\s*=)\s*([\d.]+)\s*(nm|μm|µm|um|mm)/i, 40e-6), d = g(/(?:apart|separation|spacing|d\s*=)\s*([\d.]+)\s*(nm|μm|µm|um|mm)/i, Math.max(4 * a, 160e-6)), L = g(/(?:screen|distance|L\s*=)\s*([\d.]+)\s*(cm|mm|m)/i, 1), n = /(\d+)\s*slits/i.exec(raw); return { lam: clamp(lam, 380e-9, 750e-9), a, d: Math.max(d, a * 1.2), L, N: /single|one slit/i.test(raw) ? 1 : n ? clamp(+n[1], 1, 12) : /double|two|young/i.test(raw) ? 2 : /grating/i.test(raw) ? 8 : 2 }; },
  draw(g, E) {
    const { lam, a, d, L, N } = E.st, R = E.R, col = hue(lam * 1e9), half = 1.6 * lam * L / a, x0 = R.x + 30, w = R.w - 60, sh = R.h * .2, sy = R.y + 56, I = y => slitI(y / Math.hypot(y, L), lam, a, d, N), u = E.p(.4, 1.8, eio), B = { x: x0, y: R.y + sh + 96, w, h: R.h - sh - 220 };
    W(g, N === 1 ? 'on the screen, one slit' : `on the screen, ${N} slits`, x0, R.y + 24, { size: 32, weight: 600, color: MUTE, align: 'left', u: E.p(0) });
    g.save(); g.globalAlpha *= u; g.fillStyle = '#0B0B10'; g.fillRect(x0, sy, w, sh); strip(g, x0, sy, w, sh, q => mix('#0B0B10', col, Math.sqrt(I(-half + 2 * half * q))), 400); g.restore();
    const G = plot(g, B, I, -half, half, 0, 1.06, mix(col, INK, .25), u, { n: 1200, fill: true, lw: 3 });
    if (N > 1) plot(g, B, y => slitI(y / Math.hypot(y, L), lam, a, d, 1), -half, half, 0, 1.06, GREY, E.p(2), { lw: 2 });
    const step = N > 1 ? lam * L / d : lam * L / a, y1 = R.y + R.h - 74; for (let m = -Math.floor(half / step); m <= half / step; m++) { const x = G.X(m * step); line(g, x, B.y + B.h, x, B.y + B.h + 10, INK, 3, { u: E.p(1.6) }); }
    const q = E.p(2.6); arrow(g, G.X(0), y1, G.X(step), y1, INK, 3, { u: q }); W(g, `${N > 1 ? 'fringes' : 'first dark'} ${len(step)} ${N > 1 ? 'apart' : 'from the middle'}`, G.X(0) - 18, y1, { size: 32, weight: 600, align: 'right', u: q });
    under(g, R, `light ${nice(lam * 1e9, 0)} nm · width ${len(a)}${N > 1 ? ` · apart ${len(d)}` : ''} · screen ${len(L)} away`, E.p(1.4), MUTE, 30);
  },
});

scene('thinfilm', {
  span: 7, wide: true, as: ['thinfilminterference', 'soapbubble', 'soapfilm', 'oilfilm', 'antireflectioncoating', 'iridescence'],
  sig: 'thinfilm 300 nm; 1.33      (thickness, index of the film: two reflections meet, and the colour is computed)', words: ['thin film', 'soap film', 'oil film', 'anti-reflection', 'iridescent'],
  read(raw) { const t = /([\d.]+)\s*nm/i.exec(raw), n = nums(raw.replace(t ? t[0] : '', '')); const coat = /coat|anti/i.test(raw); return { t: t ? clamp(+t[1], 20, 2000) : n[0] > 20 ? n[0] : coat ? 100 : 300, n: n.find(v => v > 1 && v < 3) || (coat ? 1.38 : /oil/i.test(raw) ? 1.47 : 1.33), n3: coat ? 1.52 : 1 }; },
  draw(g, E) {
    const { t, n, n3 } = E.st, R = E.R, w = R.w * .42, x0 = R.x + 10, y1 = R.y + R.h * .4, y2 = y1 + R.h * .2, a = E.p(0, .6), hx = x0 + w * .28, dx = w * .14, drop = y2 - y1;
    g.save(); g.globalAlpha *= a; g.fillStyle = tint('#38BDF8', .16); g.fillRect(x0, y1, w, drop); if (n3 > 1) { g.fillStyle = tint('#38BDF8', .34); g.fillRect(x0, y2, w, 40); } g.restore(); line(g, x0, y1, x0 + w, y1, P.cyan, 3, { u: a }); line(g, x0, y2, x0 + w, y2, P.cyan, 3, { u: a });
    const seg = (p, q, c, at) => { const s = E.p(at, .6, eio); if (s > 0) arrow(g, p[0], p[1], lerp(p[0], q[0], s), lerp(p[1], q[1], s), c, 5); };
    const top = R.y + 40, sl = dx / drop, inx = hx - sl * (y1 - top);
    seg([inx, top], [hx, y1], INK, .5); seg([hx, y1], [hx + sl * (y1 - top), top], P.coral, 1.1); seg([hx, y1], [hx + dx, y2], INK, 1.3); seg([hx + dx, y2], [hx + 2 * dx, y1], P.violet, 1.9); seg([hx + 2 * dx, y1], [hx + 2 * dx + sl * (y1 - top), top], P.violet, 2.5);
    W(g, `n = ${nice(n)}`, x0 + w - 20, y1 + 30, { size: 30, color: P.cyan, align: 'right', u: a }); arrow(g, x0 + w - 190, y1 + 4, x0 + w - 190, y2 - 4, MUTE, 2.6, { u: E.p(1.5) }); W(g, `${nice(t, 0)} nm`, x0 + w - 170, y2 - 30, { size: 30, weight: 600, align: 'left', u: E.p(1.5) });
    W(g, 'two reflections travel together', x0 + w / 2, y2 + 80, { size: 32, color: MUTE, u: E.p(2.8) });
    const gx = R.x + R.w * .5, gw = R.w * .48, B = { x: gx, y: R.y + 70, w: gw, h: R.h * .36 }, Rm = Math.max(...[...Array(70)].map((_, i) => filmR(390 + i * 5, n, t, n3)), .02), u = E.p(1.6, 1.6, eio);
    W(g, `share reflected (peak ${nice(Rm * 100, 1)}%)`, gx, R.y + 30, { size: 32, weight: 600, align: 'left', u: E.p(1.4) });
    const G = plot(g, B, l => filmR(l, n, t, n3) / Rm, 390, 730, 0, 1.06, INK, u);
    strip(g, gx, B.y + B.h + 6, gw, 22, q => hue(390 + 340 * q), 68, u);
    [400, 500, 600, 700].forEach(l => W(g, String(l), G.X(l), B.y + B.h + 56, { size: 28, color: MUTE, u }));
    const sy = R.y + R.h * .66, sw = gw, s = E.p(3); W(g, 'looks', gx, sy + 24, { size: 32, weight: 600, align: 'left', u: s }); g.save(); g.globalAlpha *= s; rrect(g, gx + 110, sy - 4, 120, 58, 12); g.fillStyle = filmColour(n, t, n3); g.fill(); g.restore();
    const ky = sy + 74, q = E.p(3.6, 1.6, eio); const FC = E.memo('fc', () => Array.from({ length: 161 }, (_, i) => filmColour(n, 100 + i * 5, n3))); strip(g, gx, ky, sw, 34, z => FC[Math.round(z * 160)], 160, q);
    const mx = gx + clamp((t - 100) / 800) * sw; tip(g, mx, ky - 4, PI / 2, 12 * q, INK); W(g, 'colour as the film goes from 100 to 900 nm', gx, ky + 62, { size: 28, color: MUTE, align: 'left', u: q });
  },
});

/* ---------- quantum ---------- */
scene('wavepacket', {
  span: 10, wide: true, as: ['tunnellingpacket', 'barrierpenetration', 'timedependentschrodinger', 'quantumscattering'],
  sig: 'wavepacket 1.2; 1.5      (wall height as a multiple of the energy, wall width: the Schrödinger equation is solved step by step)', words: ['wave packet', 'barrier penetration'],
  read(raw) { const [r, w] = firsts(raw, [1.2, 1.5]); return { r: clamp(r, 0, 3), w: clamp(w, .2, 6) }; },
  draw(g, E) {
    const s = E.st, R = E.R, S = E.memo('p', () => packet(s.r, s.w)), F = S.frames.length, i = Math.round(clamp((E.t - 1.2) / 7.5) * (F - 1)), f = S.frames[i], lo = -85, hi = 85, B = { x: R.x + 20, y: R.y + 120, w: R.w - 40, h: R.h * .4 };
    const at = (A, x) => A[Math.round(clamp((x + S.L / 2) / S.dx, 0, S.N - 1))], top = E.memo('top', () => S.frames.reduce((m, q) => q.d.reduce((n, v) => (v > n ? v : n), m), 0) * 1.04), a = E.p(0, .8), X = x => B.x + B.w * (x - lo) / (hi - lo);
    g.save(); g.globalAlpha *= a; g.fillStyle = tint(P.gold, .34); g.fillRect(X(0), B.y, Math.max(5, X(S.width) - X(0)), B.h); g.restore();
    W(g, 'wall', X(S.width / 2), R.y + 90, { size: 32, weight: 600, color: P.gold, u: a });
    plot(g, B, x => at(f.d, x), lo, hi, 0, top, P.blue, E.p(.2, 1), { n: 700, fill: true });
    const B2 = { x: B.x, y: B.y + B.h + 40, w: B.w, h: R.h * .14 }, am = Math.sqrt(Math.max(...S.frames[0].d)) * 1.1;
    plot(g, B2, x => at(f.r, x), lo, hi, -am, am, P.violet, E.p(.6, 1), { n: 1100, lw: 2.4 });
    W(g, 'chance of finding it', B.x, R.y + 30, { size: 32, weight: 600, color: P.blue, align: 'left', u: a }); W(g, 'the wave itself (real part)', B.x, B2.y + B2.h + 26, { size: 30, color: P.violet, align: 'left', u: E.p(1) });
    const done = E.p(8.2); W(g, `bounced back ${nice(f.R * 100, 0)}%`, X(-45), R.y + 90, { size: 36, weight: 700, color: P.coral, u: done }); W(g, `got through ${nice(f.T * 100, 0)}%`, X(48), R.y + 90, { size: 36, weight: 700, color: P.green, u: done });
    under(g, R, s.r > 1 ? `the wall is ${nice(s.r)} times higher than its energy, yet some gets through` : `the wall is ${nice(s.r)} of its energy, yet some bounces back`, E.p(2), MUTE, 30);
  },
});

scene('oscillatorstates', {
  span: 7, wide: true, as: ['quantumharmonicoscillator', 'quantumoscillator', 'zeropointenergy', 'hermitefunctions', 'vibrationallevels'],
  sig: 'oscillatorstates 4      (how many levels; add density to see where it is found)', words: ['quantum oscillator', 'zero point energy', 'hermite', 'vibrational levels'],
  read(raw) { const n = nums(raw)[0]; return { n: clamp(Math.round(n || 4), 1, 6), sq: /dens|prob|square|found/i.test(raw) }; },
  draw(g, E) {
    const { n, sq } = E.st, R = E.R, xm = Math.sqrt(2 * n + 1) + 1.4, V = R.x + R.w * .46, k = R.w * .34 / xm, top = n + .25, base = R.y + R.h - 70, ky = (R.h - 110) / top, Y = e => base - ky * e, a = E.p(0, .9, eio);
    const par = []; for (let i = 0; i <= 120; i++) { const x = lerp(-1, 1, i / 120) * Math.sqrt(2 * top); par.push([V + x * k, Y(x * x / 2)]); } polyline(g, par, INK, 4, { u: a });
    for (let j = 0; j < n; j++) {
      const e = j + .5, t = .8 + j * .55, u = E.p(t, .8, eio), c = [P.blue, P.coral, P.green, P.violet, P.gold, P.cyan][j], y = Y(e), p = [], amp = ky * (sq ? 1.5 : .7);
      line(g, V - xm * k, y, V - xm * k + 2 * xm * k * u, y, tint(c, .4), 2, { dash: [8, 8] });
      for (let i = 0; i <= 300 * u; i++) { const x = lerp(-xm, xm, i / 300), h = ho(j, x); p.push([V + x * k, y - amp * (sq ? h * h : h)]); }
      if (sq && p.length > 2) fillPoly(g, [[p[0][0], y], ...p, [p[p.length - 1][0], y]], tint(c, .22)); polyline(g, p, c, 3.6);
      const xc = Math.sqrt(2 * e); [-xc, xc].forEach(x => ball(g, V + x * k, y, 6 * u, c));
      W(g, `n = ${j}`, R.x + R.w * .06, y, { size: 32, weight: 600, color: c, u }); W(g, `E = ${nice(e)} ħω`, R.x + R.w * .91, y, { size: 32, color: c, u });
    }
    under(g, R, 'equal steps of ħω, and never zero; dots mark where a classical ball would turn', E.p(1 + n * .55), MUTE, 30);
  },
});

const HL = 'spdfg';
scene('hydrogendensity', {
  span: 7, wide: true, as: ['hydrogenatom', 'hydrogenwavefunction', 'electrondensity', 'radialdistribution', 'electroncloud', 'bohrradius'],
  sig: 'hydrogendensity 3d      (or 2 1 0: a slice through the atom, and how far out the electron is found)', words: ['radial distribution', 'electron cloud', 'hydrogen atom', 'bohr radius', 'probability density'],
  read(raw) { const m = /\b([1-5])\s*([spdfg])\b/i.exec(raw), v = nums(raw), n = m ? +m[1] : clamp(Math.round(v[0] || 2), 1, 5), l = clamp(m ? HL.indexOf(m[2].toLowerCase()) : Math.round(v[1] ?? (v[0] ? 0 : 1)), 0, n - 1); return { n, l, m: m ? 0 : clamp(Math.round(v[2] || 0), -l, l) }; },
  draw(g, E) {
    const { n, l, m } = E.st, R = E.R, side = Math.min(R.h - 70, R.w * .46), x0 = R.x + 20, y0 = R.y + 6, ext = 2.8 * n * n + 5, u = E.p(.2, 1.4);
    const img = E.memo('h', () => { if (typeof document === 'undefined') return null; const S = 420, c = document.createElement('canvas'); c.width = c.height = S; const G = c.getContext('2d'), D = new Float64Array(S * S), sg = new Int8Array(S * S); let top = 0; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const x = (i + .5) / S * 2 * ext - ext, z = ext - (j + .5) / S * 2 * ext, r = Math.hypot(x, z), v = radial(n, l, r) * angular(l, m, r ? z / r : 1) * (m % 2 && x < 0 ? -1 : 1); D[j * S + i] = v * v; sg[j * S + i] = v < 0 ? -1 : 1; if (v * v > top) top = v * v; }
        const I = G.createImageData(S, S), hex = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16)), cs = [hex(P.coral), hex(P.blue)]; for (let i = 0; i < S * S; i++) { const t = Math.pow(D[i] / top, .36), C = cs[sg[i] > 0 ? 1 : 0]; for (let k = 0; k < 3; k++) I.data[4 * i + k] = C[k]; I.data[4 * i + 3] = 255 * clamp(t * 1.15 - .04) * clamp((1 - Math.hypot(i % S / S * 2 - 1, Math.floor(i / S) / S * 2 - 1)) / .16); /* the cloud thins to nothing before the frame */ } G.putImageData(I, 0, 0); return c; });
    if (img) { g.save(); g.globalAlpha *= u; g.drawImage(img, x0, y0, side, side); g.restore(); }
    ball(g, x0 + side / 2, y0 + side / 2, 4 * u, INK);
    const bar = Math.max(1, Math.round(ext / 4)), bx = x0 + 10, by = y0 + side + 16; line(g, bx, by, bx + side * bar / (2 * ext) * u, by, INK, 4); W(g, `${bar} a₀`, bx + side * bar / (2 * ext) + 14, by, { size: 28, color: MUTE, align: 'left', u });
    W(g, `${n}${HL[l]}${m ? `, m = ${m}` : ''}`, x0 + side - 10, y0 + 34, { size: 46, weight: 700, align: 'right', u });
    const gx = R.x + R.w * .56, gw = R.w * .42, B = { x: gx, y: R.y + R.h * .2, w: gw, h: R.h * .5 }, f = r => (r * radial(n, l, r)) ** 2; let peak = 0, rp = 0; for (let i = 1; i <= 600; i++) { const r = i / 600 * ext, v = f(r); if (v > peak) peak = v, rp = r; }
    const q = E.p(1.4, 1.6, eio), G = plot(g, B, f, 0, ext, 0, peak * 1.12, P.violet, q, { fill: true });
    W(g, 'how far from the proton', gx, R.y + R.h * .12, { size: 34, weight: 600, align: 'left', u: E.p(1.2) });
    const mean = (3 * n * n - l * (l + 1)) / 2, s = E.p(2.8); line(g, G.X(rp), G.Y(0), G.X(rp), G.Y(peak), P.violet, 2.4, { u: s, dash: [8, 8] }); line(g, G.X(mean), G.Y(0), G.X(mean), G.Y(0) + 16, INK, 4, { u: s });
    W(g, `most likely ${nice(rp, 1)} a₀`, gx, B.y + B.h + 52, { size: 32, color: P.violet, weight: 600, align: 'left', u: s }); W(g, `average ${nice(mean, 1)} a₀  (a₀ = 52.9 pm)`, gx, B.y + B.h + 100, { size: 32, color: MUTE, align: 'left', u: E.p(3.2) });
  },
});

/* ---------- relativity ---------- */
scene('minkowski', {
  span: 8, wide: true, as: ['spacetimediagram', 'lorentztransform', 'worldline', 'lightcone', 'relativityofsimultaneity', 'simultaneity'],
  sig: 'minkowski 0.6; event 3, 4      (speed as part of light speed; an event at x, ct read by both observers)', words: ['spacetime diagram', 'world line', 'light cone', 'simultaneity', 'lorentz transform'],
  read(raw) { const e = /(?:event|at|\()\s*([−-]?[\d.]+)\s*,\s*([−-]?[\d.]+)/i.exec(raw), n = nums(e ? raw.replace(e[0], '') : raw); return { b: clamp(n[0] ?? .6, -.9, .9) || .6, x: e ? clamp(+e[1], 0, 5) : 3, t: e ? clamp(+e[2], 0, 5) : 4 }; },
  draw(g, E) {
    const { b, x, t } = E.st, R = E.R, M = 5.6, side = R.h - 112, ox = R.x + 90, oy = R.y + side + 6, k = side / (M + .4), X = v => ox + v * k, Y = v => oy - v * k, a = E.p(0, .7), [xp, tp] = boost(b, x, t), gm = 1 / Math.sqrt(1 - b * b), q = E.p(1.2, 1.6, eio), bb = b * q;
    for (let i = 1; i <= 5; i++) { line(g, X(i), Y(0), X(i), Y(M * a), tint(GREY, .25), 1.6); line(g, X(0), Y(i), X(M * a), Y(i), tint(GREY, .25), 1.6); }
    arrow(g, X(0), Y(0), X(M), Y(0), INK, 4, { u: a }); arrow(g, X(0), Y(0), X(0), Y(M), INK, 4, { u: a }); W(g, 'x', X(M) + 26, Y(0), { size: 36, weight: 600, u: a }); W(g, 'ct', X(0) - 36, Y(M) + 8, { size: 36, weight: 600, u: a });
    line(g, X(0), Y(0), X(M * a), Y(M * a), P.gold, 4, { dash: [14, 9] }); W(g, 'light', X(M) + 34, Y(M) + 4, { size: 30, weight: 600, color: P.gold, u: a });
    g.save(); g.beginPath(); g.rect(X(0) - 2, Y(M), M * k + 4, M * k + 2); g.clip();
    const g2 = 1 / Math.sqrt(1 - bb * bb); for (let i = 1; i <= 7; i++) { line(g, X(i / g2), Y(i / g2 * 0), X(i / g2 + bb * 9), Y(9), tint(P.violet, .22 * q), 1.8); line(g, X(0), Y(i / g2), X(9), Y(i / g2 + bb * 9), tint(P.violet, .22 * q), 1.8); }
    g.restore();
    const e = 5.1; arrow(g, X(0), Y(0), X(bb * e), Y(e), P.violet, 5, { u: E.p(1) }); arrow(g, X(0), Y(0), X(e), Y(bb * e), P.violet, 5, { u: E.p(1) });
    W(g, "ct′", X(bb * e) + 34, Y(e) - 10, { size: 36, weight: 600, color: P.violet, u: q }); W(g, "x′", X(e) + 30, Y(bb * e) - 14, { size: 36, weight: 600, color: P.violet, u: q });
    const s = E.p(3), s2 = E.p(4.2);
    line(g, X(x), Y(t), X(x), Y(0), P.blue, 2.6, { u: s, dash: [8, 7] }); line(g, X(x), Y(t), X(0), Y(t), P.blue, 2.6, { u: s, dash: [8, 7] });
    /* drop to each primed axis along the other one */
    line(g, X(x), Y(t), X(b * gm * tp), Y(gm * tp), P.violet, 2.6, { u: s2, dash: [8, 7] }); line(g, X(x), Y(t), X(gm * xp), Y(b * gm * xp), P.violet, 2.6, { u: s2, dash: [8, 7] });
    ball(g, X(x), Y(t), 12 * E.p(2.6, .4), P.coral);
    const tx = ox + side + 90; [[`one observer moves at ${nice(b)} c`, INK], [`γ = ${nice(gm)}`, MUTE], [`at rest:  x = ${nice(x)},  ct = ${nice(t)}`, P.blue], [`moving:  x′ = ${nice(xp)},  ct′ = ${nice(tp)}`, P.violet], [`both:  (ct)² − x² = ${nice(t * t - x * x)}`, P.coral]].forEach(([w, c], i) => W(g, w, tx, R.y + R.h * .18 + i * 66, { size: 34, weight: 600, color: c, align: 'left', u: E.p([.4, 1.2, 3, 4.4, 5.4][i]) }));
    under(g, R, 'light stays at 45° for both: the moving axes close in on it equally', E.p(3.4), MUTE, 30);
  },
});

scene('lightclock', {
  span: 9, wide: true, as: ['timedilation', 'movingclocks', 'twinparadox', 'timedilatation'],
  sig: 'lightclock 0.8      (speed as part of light speed: the moving clock ticks slower by γ)', words: ['time dilation', 'light clock', 'moving clock'],
  read(raw) { const n = nums(raw)[0]; return { b: clamp(n > 0 && n < 1 ? n : .8, .1, .95) }; },
  draw(g, E) {
    const { b } = E.st, R = E.R, gm = 1 / Math.sqrt(1 - b * b), h = R.h * .46, y0 = R.y + 110, y1 = y0 + h, t = Math.max(0, E.t - 1), T = 1.05, u = E.p(0, .7), tri = z => { z %= 2; return z < 1 ? z : 2 - z; };
    const mirrors = (x, c) => [y0 - 14, y1 + 14].forEach(y => line(g, x - 60 * u, y, x + 60 * u, y, c, 10));
    const rx = R.x + R.w * .13, mx0 = R.x + R.w * .34, mx1 = R.x + R.w - 80, run = mx1 - mx0, px = b * gm * h / 1, per = Math.max(1, Math.floor(run / px)), go = per * gm * T, cyc = go + 3.2, tc = Math.min(t % cyc, go), z = Math.min(per, tc / (gm * T)), mx = mx0 + px * z;
    mirrors(rx, INK); ball(g, rx, y1 - h * tri(t / T), 14 * u, P.gold);
    line(g, rx, y1, rx, y0, tint(P.gold, .45), 3, { u });
    const p = []; for (let i = 0; i <= 200; i++) { const s = z * i / 200; p.push([mx0 + px * s, y1 - h * tri(s)]); } polyline(g, p, tint(P.coral, .8), 4); for (let i = 1; i <= z + 1e-6; i++) ring(g, mx0 + px * i, i % 2 ? y0 : y1, 11, P.coral, 4);   // each bounce is one tick
    for (let i = 1; i <= tc / T + 1e-6; i++) dot(g, rx + 92, y1 - (i - .5) * h / Math.ceil(go / T), 8, INK); for (let i = 1; i <= z + 1e-6; i++) dot(g, rx + 124, y1 - (i - .5) * h / Math.ceil(go / T), 8, P.coral);
    mirrors(mx, P.coral); ball(g, mx, y1 - h * tri(z), 14 * u, P.gold); arrow(g, mx + 74, y0 - 14, mx + 74 + 60, y0 - 14, P.coral, 5, { u: mx < mx1 - 140 ? u : 0 });
    W(g, 'at rest', rx, R.y + 40, { size: 36, weight: 700, u }); W(g, `moving at ${nice(b)} c`, mx0 + run / 2, R.y + 40, { size: 36, weight: 700, color: P.coral, u });
    const tick = v => String(Math.floor(v)); W(g, `ticks: ${tick(tc / T + 1e-6)}`, rx, y1 + 66, { size: 34, weight: 600, u: E.p(1) }); W(g, `ticks: ${tick(z + 1e-6)}`, mx0 + run / 2, y1 + 66, { size: 34, weight: 600, color: P.coral, u: E.p(1) });
    tex(g, `\\gamma = \\frac{1}{\\sqrt{1-v^2/c^2}} = ${nice(gm)}`, R.x + R.w / 2, y1 + 150, 1, { color: INK, u: E.p(2.5) });
    under(g, R, `same speed of light, longer path: one tick of the moving clock takes ${nice(gm)} of ours`, E.p(3), MUTE, 30);
  },
});

scene('lightbending', {
  span: 8, wide: true, as: ['gravitationallensing', 'gravitationallens', 'deflectionoflight', 'eddington', 'lightbends'],
  sig: 'lightbending 7      (closest aim, in GM/c²: light paths past a heavy body, from the true orbit equation)', words: ['light bending', 'gravitational lensing', 'deflection of light', 'eddington'],
  read(raw) { const n = nums(raw)[0]; return { b: clamp(n > 0 ? n : 7, 5.4, 20) }; },
  draw(g, E) {
    const { b } = E.st, R = E.R, H = R.h - 116, cx = R.x + R.w * .46, cy = R.y + H * .55, bs = [b, b * 1.5, b * 2.3], k = Math.min(H * .43 / bs[2], R.w * .025), S = E.memo('s', () => bs.map(x => photon(x, .002))), a = E.p(0, .7);
    g.save(); g.beginPath(); g.rect(R.x, R.y, R.w, H); g.clip();
    ball(g, cx, cy, 2 * k * eo(a), INK);
    S.forEach((s, i) => { const col = [P.coral, P.violet, P.blue][i], pts = s.pts.map(([f, r]) => [cx - r * k * Math.cos(f), cy - r * k * Math.sin(f)]).filter(([x, y]) => x > R.x - 40 && x < R.x + R.w + 40 && y > R.y - 200 && y < R.y + R.h + 200), y = cy - bs[i] * k, u = E.p(.8 + i * .5, 2.6, z => z);
      line(g, cx, y, R.x + R.w, y, tint(col, .35), 2, { u: E.p(2.4), dash: [10, 10] });
      polyline(g, [[R.x, y], ...pts], col, 4.5, { u }); });
    g.restore();
    const w = E.p(4);
    S.forEach((s, i) => W(g, `bends ${nice(s.turn / RAD, 1)}°`, R.x + R.w * (.13 + i * .3), R.y + H + 8, { size: 34, weight: 700, color: [P.coral, P.violet, P.blue][i], align: 'left', u: w }));
    W(g, 'heavy body', cx, cy + 2 * k + 34, { size: 30, color: MUTE, u: a });
    under(g, R, "grazing the Sun it is only 1.75″, seen by Eddington in 1919: twice Newton's value", E.p(4.6), MUTE, 30);
  },
});
