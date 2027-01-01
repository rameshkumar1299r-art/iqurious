/* Chemistry: orbital shapes, electron configuration, crystal cells, titration, equilibrium, proton NMR.
   Every shape and number is worked out here: orbital surfaces are cut from the real hydrogen wave functions. */
import { scene, P, INK, MUTE, GREY, PI, TAU, clamp, lerp, eo, eio, tint, mix, dot, ball, line, arrow, polyline, nice, axes, paintAxes } from './kit.js';
import { tex, faded, box, under, split, W as W0 } from './bits.js';
const W = (g, s, ...a) => W0(g, String(s), ...a), T = (size, color = INK, o = {}) => ({ size, weight: 600, color, ...o });

/* ---------- surfaces of constant |psi| (marching tetrahedra) ---------- */
const S3 = Math.sqrt(3), ex = Math.exp, rr = (x, y, z) => Math.sqrt(x * x + y * y + z * z);
export const PSI = {
  s: (x, y, z) => ex(-rr(x, y, z)),
  px: (x, y, z) => x * ex(-rr(x, y, z) / 2), py: (x, y, z) => y * ex(-rr(x, y, z) / 2), pz: (x, y, z) => z * ex(-rr(x, y, z) / 2),
  dxy: (x, y, z) => x * y * ex(-rr(x, y, z) / 3), dxz: (x, y, z) => x * z * ex(-rr(x, y, z) / 3), dyz: (x, y, z) => y * z * ex(-rr(x, y, z) / 3),
  dx2y2: (x, y, z) => (x * x - y * y) / 2 * ex(-rr(x, y, z) / 3), dz2: (x, y, z) => (3 * z * z - (x * x + y * y + z * z)) / (2 * S3) * ex(-rr(x, y, z) / 3),
};
/* one s and one p blended: n = 1 sp, 2 sp2, 3 sp3 (2s and 2p of hydrogen, same front number) */
export const sphyb = n => (x, y, z) => { const r = rr(x, y, z); return (2 - r + Math.sqrt(n) * z) * ex(-r / 2) / Math.sqrt(1 + n); };
const TET = [[0, 5, 1, 6], [0, 1, 2, 6], [0, 2, 3, 6], [0, 3, 7, 6], [0, 7, 4, 6], [0, 4, 5, 6]], CUBE = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
const CACHE = new Map();
/* L = half width of the box, frac = the surface value as a share of the biggest |psi| */
export function surface(key, f, L, frac, N = 30) {
  const id = key + L + frac + N; if (CACHE.has(id)) return CACHE.get(id);
  const h = 2 * L / N, at = i => -L + i * h, n1 = N + 1, V = new Float64Array(n1 ** 3); let mx = 0;
  for (let k = 0; k < n1; k++) for (let j = 0; j < n1; j++) for (let i = 0; i < n1; i++) { const v = f(at(i) + 1e-4, at(j) + 2e-4, at(k) + 3e-4); V[i + n1 * (j + n1 * k)] = v; if (Math.abs(v) > mx) mx = Math.abs(v); }
  const iso = frac * mx, tris = [], grad = p => { const e = h * .25; return [0, 1, 2].map(a => { const q = p.slice(), s = p.slice(); q[a] += e; s[a] -= e; return (f(...q) - f(...s)) / (2 * e); }); };
  // each corner slides along the slope until it lies on the surface itself; its slope is the shading direction
  const onto = (p, sg) => { let G = grad(p); for (let i = 0; i < 2; i++) { const g2 = G[0] ** 2 + G[1] ** 2 + G[2] ** 2, m = (sg * iso - f(...p)) / (g2 || 1), st = Math.min(1, .6 * h / (Math.abs(m) * Math.sqrt(g2) || 1)); if (g2 < 1e-18) break; p = p.map((v, d) => v + G[d] * m * st); G = grad(p); } const l = Math.hypot(...G) || 1; p.vn = G.map(v => -v * sg / l); return p; };
  for (const sign of [1, -1]) for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const c = CUBE.map(([a, b, d]) => V[i + a + n1 * (j + b + n1 * (k + d))] * sign - iso); if (c.every(v => v < 0) || c.every(v => v >= 0)) continue;
    const pos = CUBE.map(([a, b, d]) => [at(i + a), at(j + b), at(k + d)]);
    for (const t of TET) {
      const inn = t.filter(q => c[q] >= 0), out = t.filter(q => c[q] < 0); if (!inn.length || !out.length) continue;
      const cut = (a, b) => { const u = c[a] / (c[a] - c[b]); return onto([0, 1, 2].map(d => pos[a][d] + (pos[b][d] - pos[a][d]) * u), sign); };
      const Q = inn.length === 1 ? out.map(o => cut(inn[0], o)) : out.length === 1 ? inn.map(o => cut(o, out[0])) : [cut(inn[0], out[0]), cut(inn[0], out[1]), cut(inn[1], out[1]), cut(inn[1], out[0])];
      for (let m = 1; m + 1 < Q.length; m++) { const p = [Q[0], Q[m], Q[m + 1]], mid = [0, 1, 2].map(d => (p[0][d] + p[1][d] + p[2][d]) / 3), g = grad(mid).map(v => -v * sign), l = Math.hypot(...g) || 1; tris.push({ p, n: g.map(v => v / l), vn: p.map(q => q.vn), c: sign }); }
    }
  }
  const o = { tris, iso, L, reach: Math.max(1e-9, ...tris.map(t => Math.max(...t.p.map(p => Math.hypot(...p))))) }; CACHE.set(id, o); return o;
}
/* turn a surface so that its own z axis points along d */
export function aim(S, d) {
  const l = Math.hypot(...d), w = d.map(v => v / l), h = Math.abs(w[2]) < .9 ? [0, 0, 1] : [1, 0, 0], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  let u = cr(h, w); const lu = Math.hypot(...u); u = u.map(v => v / lu); const v = cr(w, u), M = p => [0, 1, 2].map(i => u[i] * p[0] + v[i] * p[1] + w[i] * p[2]);
  return { ...S, tris: S.tris.map(t => ({ p: t.p.map(M), n: M(t.n), vn: t.vn && t.vn.map(M), c: t.c })) };
}
const BOTH = [P.blue, P.coral];
/* a surface as plain number lists: shared corners, each with the average direction of the faces round it, so the shading is smooth */
function pack(S) {
  if (S.pk) return S.pk; const id = new Map(), P = [], N = [], I = [], q = 1e4 / (S.reach || 1), L = S.L || S.reach || 1;
  for (const t of S.tris) { const a = t.p[0], b = t.p[1], c = t.p[2], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], ar = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx); if (ar < 1e-12 * L * L) continue;
    for (let w = 0; w < 3; w++) { const v = t.p[w], m = t.vn ? t.vn[w] : t.n, key = Math.round(v[0] * q) + ',' + Math.round(v[1] * q) + ',' + Math.round(v[2] * q) + (t.c > 0 ? '+' : '-'); let n = id.get(key); if (n === undefined) { n = P.length / 3; id.set(key, n); P.push(v[0], v[1], v[2]); N.push(0, 0, 0); } for (let d = 0; d < 3; d++) N[3 * n + d] += m[d] * ar; I.push(n); } I.push(t.c); }
  for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
  return (S.pk = { P: Float32Array.from(P), N: Float32Array.from(N), I: Int32Array.from(I) });
}
const rgbOf = c => { const v = parseInt(c.slice(1), 16); return [v >> 16, v >> 8 & 255, v & 255]; }, RAMP = new Map();
/* 256 steps from the shaded side through the full colour to the shine */
const ramp = c => { let R = RAMP.get(c); if (R) return R; R = new Uint8Array(768); const f = rgbOf(c); for (let i = 0; i < 256; i++) { const l = i / 255; for (let d = 0; d < 3; d++) { const lo = f[d] * .66, hi = f[d] + (255 - f[d]) * .32, w = clamp((l - .84) / .16); R[3 * i + d] = lerp(lerp(lo, hi, clamp(l / .84)), 255, .5 * w * w); } } RAMP.set(c, R); return R; };
/* paint surfaces seen from angle a (turn) and b (tip) into a square picture of px dots; parts: [{S, c:[plus, minus]}]; k = dots per unit */
export function paintSurf(h, parts, px, k, a, b) {
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), Z = new Float32Array(px * px).fill(1e9), im = h.createImageData(px, px), D = im.data, o = px / 2;
  for (const part of parts) { const { P, N, I } = pack(part.S), n = P.length / 3, X = new Float32Array(n), Y = new Float32Array(n), W3 = new Float32Array(n), T = new Float32Array(n), C = (part.c || BOTH).map(ramp);
    for (let i = 0; i < n; i++) { const x = P[3 * i], y = P[3 * i + 1], z = P[3 * i + 2], u = x * sa + y * ca; X[i] = o + (x * ca - y * sa) * k; Y[i] = o - (z * cb - u * sb) * k; W3[i] = u * cb + z * sb;
      const nx = N[3 * i], ny = N[3 * i + 1], nz = N[3 * i + 2], nu = nx * sa + ny * ca; T[i] = 255 * clamp(.12 + .88 * Math.max(0, -.42 * (nx * ca - ny * sa) + .55 * (nz * cb - nu * sb) - .72 * (nu * cb + nz * sb))); }
    for (let t = 0; t < I.length; t += 4) { const p = I[t], q = I[t + 1], r = I[t + 2], R = C[I[t + 3] > 0 ? 0 : 1], x0 = X[p], y0 = Y[p], x1 = X[q], y1 = Y[q], x2 = X[r], y2 = Y[r], A = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (Math.abs(A) < 1e-9) continue;
      const i0 = Math.max(0, Math.ceil(Math.min(x0, x1, x2) - .5)), i1 = Math.min(px - 1, Math.floor(Math.max(x0, x1, x2) - .5)), j0 = Math.max(0, Math.ceil(Math.min(y0, y1, y2) - .5)), j1 = Math.min(px - 1, Math.floor(Math.max(y0, y1, y2) - .5));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = i + .5, y = j + .5, u = ((x - x0) * (y2 - y0) - (x2 - x0) * (y - y0)) / A, v = ((x1 - x0) * (y - y0) - (x - x0) * (y1 - y0)) / A; if (u < -1e-4 || v < -1e-4 || u + v > 1.0001) continue; const w = 1 - u - v, z = w * W3[p] + u * W3[q] + v * W3[r], m = j * px + i; if (z >= Z[m]) continue; Z[m] = z; const l = 3 * (w * T[p] + u * T[q] + v * T[r] | 0); D[4 * m] = R[l]; D[4 * m + 1] = R[l + 1]; D[4 * m + 2] = R[l + 2]; D[4 * m + 3] = 255; } } }
  h.putImageData(im, 0, 0);
}
/* the same, kept as a picture so a resting view costs nothing; drawn at twice the size, so edges stay clean */
export function surfPic(g, E, key, parts, cx, cy, half, k, a, b, grow = 1) {
  if (grow <= 0) return; const s = Math.min(3, Math.abs(g.getTransform().a) || 1), f = Math.min(2, 1500 / (half * 2 * s)), px = Math.ceil(half * 2 * s * f), C = E.memo('pic' + key, () => ({ cv: document.createElement('canvas'), id: '' })), id = [px, a.toFixed(3), b.toFixed(3), k.toFixed(2)].join();
  if (C.id !== id) { C.cv.width = C.cv.height = px; paintSurf(C.cv.getContext('2d'), parts, px, k * px / (half * 2), a, b); C.id = id; }
  const d = half * grow; g.save(); g.imageSmoothingQuality = 'high'; g.drawImage(C.cv, cx - d, cy - d, 2 * d, 2 * d); g.restore();
}
/* a view that turns into place, then rests; a drag turns it */
export const settle = (E, a = .62, b = .34) => { const u = eio(clamp(E.t / 2.6)); E.drag3 = true; return [a - 1.1 * (1 - u) + (E.live.yaw || 0) * PI / 180, clamp(b + (E.live.pitch || 0) * PI / 180, -1.4, 1.4)]; };

const ORB = { '1s': ['s', 7, .09, '1s', 's', 0], px: ['px', 11, .2, '2p_x', 'p', 1], py: ['py', 11, .2, '2p_y', 'p', 1], pz: ['pz', 11, .2, '2p_z', 'p', 1], dxy: ['dxy', 22, .16, '3d_{xy}', 'd', 2], dxz: ['dxz', 22, .16, '3d_{xz}', 'd', 2], dyz: ['dyz', 22, .16, '3d_{yz}', 'd', 2], dx2y2: ['dx2y2', 22, .16, '3d_{x^2-y^2}', 'd', 2], dz2: ['dz2', 22, .16, '3d_{z^2}', 'd', 2] };
function orbList(raw) {
  const w = raw.toLowerCase().replace(/[_{}^]|²/g, c => (c === '²' ? '2' : '')), hit = [];
  for (const m of w.matchAll(/\b(?:[1-4])?(d(?:x2-?y2|z2|xy|xz|yz)|p[xyz]|[spd])(?![a-z])/g)) { const t = m[1].replace('-', ''); hit.push(...(t === 's' ? ['1s'] : t === 'p' ? ['px', 'py', 'pz'] : t === 'd' ? ['dxy', 'dxz', 'dyz', 'dx2y2', 'dz2'] : [t])); }
  const L = [...new Set(hit)].slice(0, 9); return L.length ? L : ['1s', 'px', 'py', 'pz', 'dxy', 'dxz', 'dyz', 'dx2y2', 'dz2'];
}
scene('orbitalshapes', {
  span: 7, wide: true, as: ['atomicorbitals', 'porbital', 'dorbital', 'sorbital', 'orbitallobes', 'orbitalphases', 'shapesoforbitals'], sig: 'orbitalshapes s p d      (or p, d, dz2, dxy: true surfaces with their two phases)', words: ['orbital shapes', 'p orbital', 'd orbital', 's orbital', 'lobes', 'nodal plane', 'phase of the wave'],
  read: raw => ({ L: orbList(raw) }),
  draw(g, E) {
    const { L } = E.st, R = E.R, n = L.length, cols = n > 5 ? 5 : n, rows = Math.ceil(n / cols), w = R.w / cols, h = (R.h - 70) / rows, half = Math.min(w, h - 56) / 2;
    E.drag3 = true; const a = .62 + (E.live.yaw || 0) * PI / 180, b = clamp(.34 + (E.live.pitch || 0) * PI / 180, -1.4, 1.4);
    L.forEach((o, i) => {
      const [f, box_, fr, name] = ORB[o], row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols), cx = R.x + R.w / 2 + (i % cols - (inRow - 1) / 2) * w, cy = R.y + row * h + (h - 56) / 2, t0 = .15 + i * .18, S = E.memo('S' + o, () => surface(f, PSI[f], box_, fr, n > 4 ? 26 : 36));
      const k = half * .97 / S.reach, ax = half / k * .98, pr = p => { const x = p[0] * Math.cos(a) - p[1] * Math.sin(a), y = p[0] * Math.sin(a) + p[1] * Math.cos(a); return [cx + x * k, cy - (p[2] * Math.cos(b) - y * Math.sin(b)) * k]; };
      faded(g, E.p(t0), () => [['x', [1, 0, 0]], ['y', [0, 1, 0]], ['z', [0, 0, 1]]].forEach(([s, d]) => { line(g, ...pr(d.map(v => -v * ax)), ...pr(d.map(v => v * ax)), tint(GREY, .9), 2); const e = pr(d.map(v => v * ax * 1.09)); W(g, s, e[0], e[1], T(n > 5 ? 22 : 30, MUTE, { weight: 500, halo: false })); }));
      surfPic(g, E, o, [{ S }], cx, cy, half * 1.05, k, a, b, eo(E.p(t0 + .2, .9)));
      tex(g, name, cx, cy + half + 30, n > 5 ? 38 : 48, { u: E.p(t0 + .5) });
    });
    under(g, R, L.every(o => o === '1s') ? 'an s orbital is a ball: the same in every direction' : 'blue and red are the two signs of the wave; between them the electron is never found', E.p(2.4), P.violet, 34);
  } });

/* ---------- electron configuration ---------- */
const EL = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe'.split(' ');
const ENAMES = 'hydrogen helium lithium beryllium boron carbon nitrogen oxygen fluorine neon sodium magnesium aluminium silicon phosphorus sulfur chlorine argon potassium calcium scandium titanium vanadium chromium manganese iron cobalt nickel copper zinc gallium germanium arsenic selenium bromine krypton rubidium strontium yttrium zirconium niobium molybdenum technetium ruthenium rhodium palladium silver cadmium indium tin antimony tellurium iodine xenon'.split(' ');
const SUB = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p'], CAP = { s: 2, p: 6, d: 10 };
/* the atoms whose outer s gives one (Pd two) electrons to d */
const ODD = { 24: 1, 29: 1, 41: 1, 42: 1, 44: 1, 45: 1, 46: 2, 47: 1 };
export function config(z, q = 0) {
  const c = {}; let left = z; for (const s of SUB) { const k = Math.min(left, CAP[s[1]]); if (k) c[s] = k; left -= k; if (!left) break; }
  if (ODD[z]) { const [s, d] = z < 37 ? ['4s', '3d'] : ['5s', '4d']; c[s] -= ODD[z]; c[d] = (c[d] || 0) + ODD[z]; if (!c[s]) delete c[s]; }
  let e = q; const byN = () => Object.keys(c).sort((a, b) => +b[0] - +a[0] || 'spd'.indexOf(b[1]) - 'spd'.indexOf(a[1]));
  while (e > 0) { const s = byN()[0]; if (!s) break; if (!--c[s]) delete c[s]; e--; }
  while (e < 0) { const s = SUB.find(s => (c[s] || 0) < CAP[s[1]]); c[s] = (c[s] || 0) + 1; e++; }
  return c;
}
export const unpaired = c => Object.entries(c).reduce((a, [s, k]) => { const o = CAP[s[1]] / 2; return a + (k <= o ? k : 2 * o - k); }, 0);
export const written = c => SUB.filter(s => c[s]).sort((a, b) => +a[0] - +b[0] || 'spd'.indexOf(a[1]) - 'spd'.indexOf(b[1]));
scene('econfig', {
  span: 6, as: ['electronconfiguration', 'electronicconfiguration', 'aufbau', 'aufbauprinciple', 'hundsrule', 'pauliexclusion', 'orbitaldiagram', 'boxdiagram'], sig: 'econfig Fe      (or Cr, Cu, O, Fe3+, Cl-: boxes fill from the lowest energy, singly first)', words: ['electron configuration', 'aufbau', 'hund', 'pauli', 'subshell', 'electrons fill'],
  read(raw) {
    const m = /\b([A-Z][a-z]?)\s*\^?\{?(\d?)([+-])(?![a-z0-9])/.exec(raw) || /\b([A-Z][a-z]?)\b/.exec(raw); let z = m ? EL.indexOf(m[1]) + 1 : 0, q = m && m[3] ? (m[3] === '+' ? 1 : -1) * (+m[2] || 1) : 0;
    if (!z) { const i = ENAMES.findIndex(n => new RegExp(`\\b${n}\\b`, 'i').test(raw)); z = i >= 0 ? i + 1 : 26; q = 0; }
    if (z - q < 1 || z - q > 54) q = 0; return { z, q, span: 4 + Math.min(.22 * (z - q), 4.5) };
  },
  draw(g, E) {
    const { z, q } = E.st, R = E.R, C = config(z, q), full = config(z - q), subs = SUB.filter(s => full[s] || C[s]), n = subs.length;
    const top = R.y + 70, bot = R.y + R.h - 150, rh = Math.min(96, (bot - top) / n), bs = Math.min(rh - 8, R.w / 14.5, 70), colX = { s: R.x + 90, p: R.x + 90 + bs * 2.1, d: R.x + 90 + bs * 6 };
    const wide = colX.d + bs * 5.2 - R.x, dx = Math.max(0, (R.w - wide) / 2), Y = i => bot - (i + .5) * (bot - top) / n;
    arrow(g, R.x + dx + 26, bot, R.x + dx + 26, top, GREY, 4, { head: 18, u: E.p(0, .6) }); W(g, 'energy', R.x + dx + 26, top - 24, T(26, MUTE, { weight: 500, u: E.p(.2) }));
    let t = .5; const step = Math.min(.22, 4.5 / Math.max(1, z - q));
    subs.forEach((s, i) => {
      const no = CAP[s[1]] / 2, x = colX[s[1]] + dx, y = Y(i), k = C[s] || 0, c = { s: P.blue, p: P.coral, d: P.violet }[s[1]];
      W(g, s, x - 14, y, T(Math.min(32, bs * .5), c, { align: 'right', u: E.p(.1 + i * .05) }));
      for (let j = 0; j < no; j++) faded(g, E.p(.15 + i * .05), () => box(g, x + j * bs * 1.04, y - bs / 2, bs, bs, tint(c, .07), c, 8, 3));
      for (let e = 0; e < k; e++) {
        const j = e % no, down = e >= no, bx = x + j * bs * 1.04 + bs * (down ? .67 : .33), u = eo(clamp((E.t - t) / .4)); t += step;
        if (u > 0) faded(g, u * 2, () => { const oy = y - (1 - u) * rh * .55, l = bs * .32; line(g, bx, oy - l, bx, oy + l, INK, 4); const tip = down ? oy + l : oy - l, sg = down ? -1 : 1; line(g, bx, tip, bx + (down ? 1 : -1) * bs * .13, tip + sg * bs * .15, INK, 4); });
      }
    });
    const sym = EL[z - 1] + (q ? `^{${Math.abs(q) > 1 ? Math.abs(q) : ''}${q > 0 ? '+' : '-'}}` : ''), core = [54, 36, 18, 10, 2].find(c => c < z - q), cc = core ? config(core) : {}, rest = written(C).filter(s => !(cc[s] && cc[s] === C[s])), up = unpaired(C);
    tex(g, `\\mathrm{${sym}}:\\ ` + (core ? `[\\mathrm{${EL[core - 1]}}]\\,` : '') + rest.map(s => `${s}^{${C[s]}}`).join('\\,'), R.x + R.w / 2, R.y + R.h - 96, 46, { u: E.p(t + .1) });
    const why = q > 0 && z > 20 && z <= 48 ? 'an ion loses its outer s electrons before the d electrons' : ODD[z] && !q ? 'one s electron moves over: a half-full or full d set is lower in energy' : `${z - q} electrons, lowest energy first, one in each box before pairing: ${up} unpaired`;
    under(g, R, why, E.p(t + .5), P.violet, 32);
  } });

/* ---------- crystal cells ---------- */
const corners = [0, 1].flatMap(x => [0, 1].flatMap(y => [0, 1].map(z => [x, y, z]))), faces = [[.5, .5, 0], [.5, .5, 1], [.5, 0, .5], [.5, 1, .5], [0, .5, .5], [1, .5, .5]], mids = [];
for (const a of [0, 1, 2]) for (const u of [0, 1]) for (const v of [0, 1]) { const p = [u, v]; p.splice(a, 0, .5); mids.push(p); }
const at = (L, k) => L.map(p => ({ p, k }));
const R_ION = { Na: 102, Cl: 181, Cs: 174 };
export function cell(kind) {
  let A, a = [1, 1, 1], name, rad;
  if (kind === 'bcc') { A = [...at(corners, 0), ...at([[.5, .5, .5]], 0)]; name = 'body-centred cubic'; }
  else if (kind === 'fcc') { A = [...at(corners, 0), ...at(faces, 0)]; name = 'face-centred cubic'; }
  else if (kind === 'diamond') { A = [...at(corners, 0), ...at(faces, 0), ...at([[.25, .25, .25], [.75, .75, .25], [.75, .25, .75], [.25, .75, .75]], 0)]; name = 'diamond'; }
  else if (kind === 'nacl') { A = [...at([...corners, ...faces], 1), ...at([...mids, [.5, .5, .5]], 0)]; name = 'sodium chloride'; rad = [R_ION.Na, R_ION.Cl]; }
  else if (kind === 'cscl') { A = [...at(corners, 1), ...at([[.5, .5, .5]], 0)]; name = 'caesium chloride'; rad = [R_ION.Cs, R_ION.Cl]; }
  else if (kind === 'sc') { A = at(corners, 0); name = 'simple cubic'; }
  else { /* hcp in real lengths: a = 1, c = sqrt(8/3) */
    const c = Math.sqrt(8 / 3), hex = z => Array.from({ length: 6 }, (_, i) => [Math.cos(i * PI / 3), Math.sin(i * PI / 3), z]);
    A = [...hex(0), ...hex(c)].map(p => ({ p, k: 0, w: 1 / 6, where: 'corner' })); A.push(...[0, c].map(z => ({ p: [0, 0, z], k: 0, w: 1 / 2, where: 'face' })), ...[30, 150, 270].map(d => ({ p: [Math.cos(d * PI / 180) / S3, Math.sin(d * PI / 180) / S3, c / 2], k: 0, w: 1, where: 'inside' })));
    const V = 3 * S3 / 2 * c, per = A.reduce((s, q) => s + q.w, 0); return { A, kind: 'hcp', name: 'hexagonal close packed', per: [per], V, r: [.5], pf: per * 4 / 3 * PI * .125 / V, cn: 12, c };
  }
  for (const q of A) { const e = q.p.filter(v => v === 0 || v === 1).length; q.w = [1, 1 / 2, 1 / 4, 1 / 8][e]; q.where = ['inside', 'face', 'edge', 'corner'][e]; }
  const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), img = []; for (const q of A) if (q.p.every(v => v < 1)) for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) for (const k of [-1, 0, 1]) img.push({ p: [q.p[0] + i, q.p[1] + j, q.p[2] + k], k: q.k });
  const me = A.find(q => q.k === 0), other = img.filter(q => d(q.p, me.p) > 1e-6 && (!rad || q.k !== me.k)), nn = Math.min(...other.map(q => d(q.p, me.p))), cn = other.filter(q => d(q.p, me.p) < nn + 1e-6).length;
  const per = [0, 1].map(k => A.filter(q => q.k === k).reduce((s, q) => s + q.w, 0)).filter(v => v), edge = rad ? (rad[0] + rad[1]) / nn : 0, r = rad ? rad.map(v => v / edge) : [nn / 2];
  const pf = A.reduce((s, q) => s + q.w * 4 / 3 * PI * r[q.k] ** 3, 0);
  return { A, kind, name, per, V: 1, r, pf, cn, nn };
}
const CKIND = raw => (/nacl|rock ?salt|sodium chloride/i.test(raw) ? 'nacl' : /cscl|ca?esium/i.test(raw) ? 'cscl' : /diamond/i.test(raw) ? 'diamond' : /hcp|hexagonal/i.test(raw) ? 'hcp' : /fcc|face|cubic close|ccp/i.test(raw) ? 'fcc' : /bcc|body/i.test(raw) ? 'bcc' : /\bsc\b|simple|primitive/i.test(raw) ? 'sc' : 'fcc');
const frac = w => (w === 1 ? '1' : `\\frac{1}{${Math.round(1 / w)}}`);
scene('crystalcell', {
  span: 7, as: ['unitcells', 'cubiccell', 'bodycentredcubic', 'facecentredcubic', 'simplecubic', 'hexagonalclosepacked', 'packingfraction', 'packingefficiency', 'caesiumchloride', 'coordinationnumber'], sig: 'crystalcell fcc      (or sc, bcc, hcp, NaCl, CsCl, diamond: atoms per cell, neighbours and filled space, all counted)', words: ['unit cell', 'packing fraction', 'close packed', 'coordination number', 'face centred', 'body centred'],
  read: raw => ({ k: CKIND(raw) }),
  draw(g, E) {
    const C = E.memo('c', () => cell(E.st.k)), R = E.R, V = split(R, { at: 900, tw: Math.min(600, R.w * .42), th: R.h * .4 }), B = V.P, hcp = C.kind === 'hcp';
    const mid = hcp ? [0, 0, C.c / 2] : [.5, .5, .5], [a, b] = settle(E, .42, .3), k = Math.min(B.w, B.h - 60) / (hcp ? 2.75 : 1.95), cx = B.x + B.w / 2, cy = B.y + (B.h - 40) / 2;
    const q = p => { const x0 = p[0] - mid[0], y0 = p[1] - mid[1], z0 = p[2] - mid[2], x = x0 * Math.cos(a) - y0 * Math.sin(a), y = x0 * Math.sin(a) + y0 * Math.cos(a), z = z0 * Math.cos(b) - y * Math.sin(b), d = y * Math.cos(b) + z0 * Math.sin(b), s = 6 / (6 + d); return [cx + x * k * s, cy - z * k * s, d, s]; };
    const items = [], edge = (p, s) => { const A = q(p), B2 = q(s); items.push({ d: (A[2] + B2[2]) / 2 + .02, f: () => line(g, A[0], A[1], B2[0], B2[1], tint(INK, .35), 3, { u: E.p(.1, .9) }) }); };
    if (hcp) for (let i = 0; i < 6; i++) { const u = C.A[i].p, v = C.A[(i + 1) % 6].p; edge(u, v); edge([u[0], u[1], C.c], [v[0], v[1], C.c]); edge(u, [u[0], u[1], C.c]); }
    else for (const p of corners) for (let d = 0; d < 3; d++) if (!p[d]) { const s = p.slice(); s[d] = 1; edge(p, s); }
    /* balls start small so the places are seen, swell until neighbours touch, then draw back to show the joins */
    const sw = eio(E.p(2.6, 1.6)) * (1 - eio(E.p(5.6, 1.4))), col = C.r.length > 1 ? [P.violet, P.green] : C.kind === 'diamond' ? ['#59616F'] : [P.blue];
    if (C.kind === 'diamond') for (const s of C.A.slice(-4)) for (const t of C.A.slice(0, 14)) if (Math.abs(Math.hypot(...[0, 1, 2].map(i => s.p[i] - t.p[i])) - C.nn) < 1e-6) { const A = q(s.p), B2 = q(t.p); items.push({ d: (A[2] + B2[2]) / 2, f: () => line(g, A[0], A[1], B2[0], B2[1], '#8B94A3', 9 * (1 - sw) + 1, { u: E.p(1.2) }) }); }
    if (C.kind !== 'diamond') { const near = C.r.length > 1 ? C.r[0] + C.r[1] : C.r[0] * 2; C.A.forEach((s, i) => C.A.forEach((t, j) => { if (j <= i || (C.r.length > 1 && s.k === t.k) || Math.abs(Math.hypot(s.p[0] - t.p[0], s.p[1] - t.p[1], s.p[2] - t.p[2]) - near) > 1e-6) return; const A = q(s.p), B2 = q(t.p); items.push({ d: (A[2] + B2[2]) / 2, f: () => line(g, A[0], A[1], B2[0], B2[1], '#9AA3B2', 4, { u: E.p(1.4, .9) }) }); })); }
    C.A.forEach((s, i) => { const p = q(s.p), small = C.r.length > 1 ? C.r[s.k] * .36 : C.kind === 'fcc' || C.kind === 'hcp' ? .11 : .12, rad = lerp(small, C.r[s.k], sw) * k * p[3]; items.push({ d: p[2], f: () => ball(g, p[0], p[1], rad * eo(E.p(.3 + i * .05, .5)), col[s.k], { alpha: s.where === 'inside' ? 1 : 1 - .12 * sw }) }); });
    items.sort((x, y) => y.d - x.d).forEach(z => z.f());
        const Q = V.T, mx = Q.x + Q.w / 2, rows = [], names = C.r.length > 1 ? (C.kind === 'nacl' ? ['\\mathrm{Na}^{+}', '\\mathrm{Cl}^{-}'] : ['\\mathrm{Cs}^{+}', '\\mathrm{Cl}^{-}']) : [''];
    for (let kk = 0; kk < names.length; kk++) { const G = {}; for (const s of C.A.filter(s => s.k === kk)) G[s.where] = [(G[s.where]?.[0] || 0) + 1, s.w]; rows.push([(names[kk] ? `${names[kk]}:\\ ` : '') + Object.values(G).map(([n, w]) => `${n}\\times${frac(w)}`).join('+') + ` = ${nice(C.per[kk])}`, Object.keys(G).map(w => `${G[w][0]} ${w}`).join(', ')]); }
    const gap = Math.min(120, Q.h / (rows.length + 2.6)), y0 = Q.y + Q.h / 2 - gap * (rows.length + 1) / 2;
    W(g, C.name, mx, y0 - 76, T(36, INK, { u: E.p(.2) })); W(g, 'atoms in one cell', mx, y0 - 26, T(28, MUTE, { weight: 500, u: E.p(.9) }));
    rows.forEach(([t, w], i) => { const y = y0 + 34 + i * gap; tex(g, t, mx, y, 40, { u: E.p(1.1 + i * .5) }); W(g, w, mx, y + 46, T(24, MUTE, { weight: 500, u: E.p(1.3 + i * .5) })); });
    const y1 = y0 + 40 + rows.length * gap; W(g, `${C.cn} nearest neighbours`, mx, y1 + 6, T(34, P.blue, { u: E.p(2.2) })); W(g, `${(C.pf * 100).toFixed(1)}% of the space is filled`, mx, y1 + 58, T(34, P.coral, { u: E.p(3.6) }));
    under(g, R, C.r.length > 1 ? 'ionic radii: the small positive ion sits in the gaps of the large negative ions' : 'a ball on a corner, edge or face is shared with the next cells', E.p(4.2), P.violet, 32);
  } });

/* ---------- titration ---------- */
const KW = 1e-14;
/* pH after v mL of 0.1 M strong titrant into 25 mL of 0.1 M sample: solve the charge balance */
export function titrPH(pKa, v, base = false, ca = .1, cb = .1, va = 25) {
  const C = ca * va / (va + v), Na = cb * v / (va + v), K = pKa.map(p => 10 ** -p);
  const f = pH => { const h = 10 ** -pH, oh = KW / h; let term = 1, sum = 1, chg = 0; K.forEach((k, i) => { term *= k / h; sum += term; chg += (i + 1) * term; }); const n = K.length, mean = K.length ? chg / sum : 0;
    /* acid sample with NaOH: H + Na = OH + C*mean.  base sample (pKa of its acid form) with HCl: H + C*(n - mean) = OH + Cl */
    return base ? h + C * (n - mean) - oh - Na : h + Na - oh - C * (K.length ? mean : 1); };
  let lo = -2, hi = 16; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; (f(m) > 0 ? (lo = m) : (hi = m)); } return (lo + hi) / 2;
}
const ACIDS = [[/ethanoic|acetic|vinegar|weak acid/i, 'ethanoic acid', [4.76], false], [/methanoic|formic/i, 'methanoic acid', [3.75], false], [/carbonic/i, 'carbonic acid', [6.35, 10.33], false], [/oxalic|ethanedioic/i, 'oxalic acid', [1.25, 4.27], false], [/phosphoric/i, 'phosphoric acid', [2.15, 7.2, 12.35], false], [/ammonia|weak base/i, 'ammonia', [9.25], true], [/strong|hydrochloric|hcl/i, 'hydrochloric acid', [], false]];
scene('titration', {
  span: 6, as: ['titrationcurve', 'equivalencepoint', 'halfequivalence', 'acidbasetitration', 'bufferregion', 'endpoint'], sig: 'titration ethanoic      (or strong, ammonia, carbonic, phosphoric, or pKa 3.2: the curve is solved from pKa)', words: ['titration', 'equivalence point', 'burette', 'indicator', 'buffer region', 'end point'],
  read(raw) { const m = /pka\D{0,3}(\d+(?:\.\d+)?)/i.exec(raw), h = ACIDS.find(z => z[0].test(raw)); return m ? { name: `weak acid, pKa ${m[1]}`, pKa: [+m[1]], base: false } : { name: (h || ACIDS[0])[1], pKa: (h || ACIDS[0])[2], base: (h || ACIDS[0])[3] }; },
  draw(g, E) {
    const { name, pKa, base } = E.st, R = E.R, n = Math.max(1, pKa.length), eq = 25 * n, vm = eq + 25, G = axes(E, 0, vm, 0, 14, { ticks: false, xl: '', yl: '', l: 84, b: 156, r: 60, t: 50 }); paintAxes(g, G, E.p(0, .6));
    const pts = E.memo('p', () => Array.from({ length: 701 }, (_, i) => { const v = i / 700 * vm; return [v, titrPH(pKa, v, base)]; }));
    for (let y = 0; y <= 14; y += 2) W(g, y, G.X(0) - 24, G.Y(y), T(26, MUTE, { weight: 500, u: E.p(.3) }));
    W(g, 'pH', G.X(0), G.Y(14) - 30, T(30, INK, { u: E.p(.3) }));
    for (let v = 0; v <= vm; v += 25) W(g, v, G.X(v), G.Y(0) + 30, T(26, MUTE, { weight: 500, u: E.p(.3) }));
    W(g, `mL of 0.1 M ${base ? 'HCl' : 'NaOH'} added to 25 mL of 0.1 M ${name}`, G.X(vm / 2), G.Y(0) + 64, T(26, MUTE, { weight: 500, u: E.p(.5) }));
    /* indicators: the pH span where each changes colour */
    const at1 = titrPH(pKa, eq, base), ph = at1 > 6, ind = base || at1 < 6 ? ['methyl red', 4.4, 6.2, P.coral] : ['phenolphthalein', 8.2, 10, P.violet];
    faded(g, E.p(.8) * .9, () => { g.fillStyle = tint(ind[3], .12); g.fillRect(G.X(0), G.Y(ind[2]), G.X(vm) - G.X(0), G.Y(ind[1]) - G.Y(ind[2])); });
    W(g, `${ind[0]} changes here`, G.X(vm) - 8, G.Y(ph && !base ? ind[2] : ind[1]) + (ph && !base ? -22 : 24), T(26, ind[3], { align: 'right', u: E.p(1) }));
    const u = eio(E.p(1, 3.2)), m = Math.max(1, Math.round(u * 700)); if (u > 0) { polyline(g, pts.slice(0, m + 1).map(([v, p]) => [G.X(v), G.Y(p)]), P.blue, 7); const [v, p] = pts[m]; if (u < 1) { dot(g, G.X(v), G.Y(p), 12, P.blue); W(g, `pH ${p.toFixed(1)}`, G.X(v) - 20, G.Y(p) - 30, T(30, P.blue, { align: 'right' })); } }
    for (let i = 1; i <= n; i++) {
      const v = 25 * i, p = titrPH(pKa, v, base); if (p < 1.5 || p > 12) continue; const u2 = E.p(3.4 + i * .3); line(g, G.X(v), G.Y(0), G.X(v), G.Y(p), tint(P.coral, .7), 3, { dash: [10, 8], u: u2 }); dot(g, G.X(v), G.Y(p), 11 * u2, P.coral);
      W(g, `equivalence, pH ${p.toFixed(1)}`, G.X(v) + 16, G.Y(p) + (base ? -22 : 24), T(27, P.coral, { align: 'left', u: u2 }));
    }
    for (let i = 0; i < pKa.length; i++) { const v = 25 * i + 12.5, p = titrPH(pKa, v, base); if (p < 2.6 || p > 11.6) continue; const u2 = E.p(4 + i * .3); dot(g, G.X(v), G.Y(p), 11 * u2, P.green); W(g, `half way: pH ≈ pKa = ${pKa[base ? 0 : i]}`, G.X(v) + 14, G.Y(p) + (base ? -38 : 40), T(27, P.green, { align: 'left', u: u2 })); }
    under(g, R, !pKa.length ? 'strong with strong: the jump is tall and passes through 7' : base ? 'weak base with strong acid: the equivalence point is acidic' : 'weak acid with strong base: it starts higher and ends basic at equivalence', E.p(4.6), P.violet, 32);
  } });

/* ---------- a balance that is pushed and recovers: N2O4 = 2 NO2 ---------- */
export const Kc = (T1) => 4.63e-3 * Math.exp(-57200 / 8.314 * (1 / T1 - 1 / 298.15));
export function equilRun(push) {
  let K = Kc(298.15), b = (-K / 2 + Math.sqrt(K * K / 4 + .16 * K)) / 2, a = .04 - b / 2; const kr = 9, out = [], N = 900, dt = 6 / N;
  for (let i = 0; i <= N; i++) {
    const t = i * dt; if (i === N / 2) { if (push === 'add') b += .02; else if (push === 'feed') a += .02; else if (push === 'squeeze') { a *= 2; b *= 2; } else K = Kc(328.15); }
    out.push([t, a, b, b * b / a, K]);
    for (let s = 0; s < 8; s++) { const r = kr * (K * a - b * b) * (dt / 8) * 12; a -= r / 2; b += r; }
  }
  return out;
}
const PUSH = { add: ['NO2 is added', 'some of the extra NO2 is used up: the balance moves left'], feed: ['N2O4 is added', 'some of the extra N2O4 breaks up: the balance moves right'], squeeze: ['volume halved', 'squeezed: it moves to the side with fewer molecules, to the left'], heat: ['heated to 55 °C', 'the forward reaction takes in heat, so heating moves it right and K grows'] };
scene('equilibrium', {
  span: 6, as: ['chemicalequilibrium', 'lechatelier', 'lechatelierprinciple', 'equilibriumshift', 'dynamicequilibrium', 'reactionquotient'], sig: 'equilibrium squeeze      (or add, feed, heat: N2O4 and 2NO2 are pushed and settle again)', words: ['le chatelier', 'equilibrium constant', 'reaction quotient', 'shifts to the', 'reversible reaction', 'dynamic equilibrium'],
  read: raw => ({ push: /squeez|press|volume|compress/i.test(raw) ? 'squeeze' : /heat|temperature|warm/i.test(raw) ? 'heat' : /feed|n2o4 (is )?add|add\w* n2o4|reactant/i.test(raw) ? 'feed' : 'add' }),
  draw(g, E) {
    const { push } = E.st, R = E.R, D = E.memo('d', () => equilRun(push)), mx = Math.max(...D.map(d => Math.max(d[1], d[2]))) * 1.15, G = axes(E, 0, 6, 0, mx, { ticks: false, xl: '', yl: '', l: 40, b: 200, r: 40, t: 110 }); paintAxes(g, G, E.p(0, .6));
    W(g, 'N₂O₄ ⇌ 2 NO₂', R.x + R.w / 2, R.y + 24, T(44, INK, { u: E.p(.1) }));
    W(g, 'concentration', G.X(0), G.Y(mx) - 24, T(26, MUTE, { align: 'left', weight: 500, u: E.p(.3) })); W(g, 'time', G.X(6), G.Y(0) + 30, T(26, MUTE, { align: 'right', weight: 500, u: E.p(.3) }));
    const u = clamp((E.t - .6) / 5), m = Math.round(u * 900);
    if (u > .5) { line(g, G.X(3), G.Y(0), G.X(3), G.Y(mx) + 6, tint(INK, .45), 3, { dash: [10, 8] }); W(g, PUSH[push][0], G.X(3), G.Y(mx) - 22, T(30, INK)); }
    if (m > 1) [[1, P.blue, 'N₂O₄'], [2, P.coral, 'NO₂']].forEach(([j, c, s]) => { polyline(g, D.slice(0, Math.min(m + 1, 450)).map(d => [G.X(d[0]), G.Y(d[j])]), c, 6); if (m > 450) polyline(g, D.slice(450, m + 1).map(d => [G.X(d[0]), G.Y(d[j])]), c, 6); const d = D[m]; dot(g, G.X(d[0]), G.Y(d[j]), 9, c); });
    if (u > .3) { const d = D[449]; W(g, 'N₂O₄', G.X(2.2), G.Y(d[1]) - 28, T(30, P.blue)); W(g, 'NO₂', G.X(1.5), G.Y(D[225][2]) - 28, T(30, P.coral)); }
    const d = D[Math.min(900, m)], Q = d[3], K = d[4], y = R.y + R.h - 110;
    faded(g, E.p(.8), () => { tex(g, `Q = \\frac{[\\mathrm{NO}_2]^2}{[\\mathrm{N}_2\\mathrm{O}_4]} = ${(Q * 1000).toFixed(1)}\\times10^{-3}`, R.x + R.w * .34, y, 36, {}); tex(g, `K_c = ${(K * 1000).toFixed(1)}\\times10^{-3}`, R.x + R.w * .74, y, 36, {}); });
    under(g, R, PUSH[push][1], E.p(5.8), P.violet, 32);
  } });

/* ---------- proton NMR ---------- */
/* each group: shift in ppm, hydrogens, neighbouring hydrogens, name */
export const NMR = { ethanol: [[1.22, 3, 2, 'CH₃'], [2.6, 1, 0, 'OH'], [3.69, 2, 3, 'CH₂']], 'ethyl ethanoate': [[1.26, 3, 2, 'CH₃ of ethyl'], [2.04, 3, 0, 'CH₃CO'], [4.12, 2, 3, 'OCH₂']], ethanal: [[2.21, 3, 1, 'CH₃'], [9.79, 1, 3, 'CHO']], propanone: [[2.17, 6, 0, 'two CH₃']], 'methyl ethanoate': [[2.06, 3, 0, 'CH₃CO'], [3.67, 3, 0, 'OCH₃']], bromoethane: [[1.68, 3, 2, 'CH₃'], [3.44, 2, 3, 'CH₂Br']] };
export const pascal = n => { let r = [1]; for (let i = 0; i < n; i++) r = [1, ...r.slice(1).map((v, j) => v + r[j]), 1]; return r; };
const SPLIT = ['singlet', 'doublet', 'triplet', 'quartet', 'quintet', 'sextet', 'septet'];
scene('nmr', {
  span: 6, wide: true, as: ['nmrspectrum', 'protonnmr', 'hnmr', 'nmrspectroscopy', 'nplusonerule', 'splittingpattern'], sig: 'nmr ethanol      (or ethyl ethanoate, ethanal, propanone, bromoethane: peaks, splitting, areas)', words: ['nmr', 'chemical shift', 'n+1 rule', 'splitting', 'quartet', 'triplet'],
  read(raw) { const s = raw.toLowerCase().replace('ethyl acetate', 'ethyl ethanoate').replace('methyl acetate', 'methyl ethanoate').replace('acetaldehyde', 'ethanal').replace('acetone', 'propanone'); return { k: Object.keys(NMR).sort((a, b) => b.length - a.length).find(z => s.includes(z)) || 'ethanol' }; },
  draw(g, E) {
    const { k } = E.st, R = E.R, D = NMR[k], hi = Math.ceil(Math.max(...D.map(d => d[0])) + .7), x0 = R.x + 40, x1 = R.x + R.w - 60, X = p => x1 - (p + .2) / (hi + .2) * (x1 - x0), base = R.y + R.h - 150, H = base - R.y - 190;
    const gap = .065 * Math.max(1, hi / 5), sig = .011 * Math.max(1, hi / 5);
    const lines = D.flatMap(([s, h, n]) => { const c = pascal(n), sum = c.reduce((a, v) => a + v, 0); return c.map((v, i) => [s + (i - n / 2) * gap, h * v / sum]); });
    const top = Math.max(...lines.map(l => l[1])), f = p => lines.reduce((a, [s, h]) => a + h / (1 + ((p - s) / sig) ** 2), 0);
    line(g, x0, base, x1, base, GREY, 3, { u: E.p(0) }); for (let p = 0; p <= hi; p++) { line(g, X(p), base, X(p), base + 10, GREY, 3); W(g, p, X(p), base + 34, T(26, MUTE, { weight: 500, u: E.p(.2) })); }
    W(g, 'chemical shift, ppm', x1, base + 70, T(26, MUTE, { align: 'right', weight: 500, u: E.p(.4) })); 
    const u = E.p(.4, 2.4), N = 1600, pts = E.memo('p' + R.w, () => { const o = []; for (let i = 0; i <= N; i++) { const p = hi - i / N * (hi + .2); o.push(p); } const xs = [...o, 0, ...lines.map(l => l[0])].sort((a, b) => b - a); return xs.map(p => [X(p), base - Math.min(1.02, (f(p) + .5 * top / (1 + (p / sig) ** 2)) / top) * H]); });
    polyline(g, pts, P.blue, 4, { u });
    D.forEach(([s, h, n, name], i) => { const c = [P.coral, P.green, P.violet][i % 3], x = X(s), u2 = E.p(2.6 + i * .5), peak = Math.max(...lines.filter(l => Math.abs(l[0] - s) <= gap * n / 2 + 1e-6).map(l => l[1])) / top * H, y = base - Math.min(H, peak) - 26;
      W(g, `${h}H`, x, y - 64, T(32, c, { u: u2 })); W(g, SPLIT[n], x, y - 28, T(26, c, { weight: 500, u: u2 })); W(g, name, x, y - 98, T(28, INK, { u: u2 })); });
    under(g, R, 'n hydrogens next door split a peak into n + 1 lines; the area counts the hydrogens', E.p(4.2), P.violet, 32);
  } });
