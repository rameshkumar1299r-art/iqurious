/* Any molecule from one short line. SMILES is the plain-text way chemists write a molecule: CC(=O)O is vinegar's acid.
   smiles(s) reads it (rings, aromatic rings, charges, / and \ for cis and trans), layout(M) places it flat the way a chemist
   draws it, groups(M) finds the functional groups, formula(M) and mass(M) count it. Nothing here draws or throws. */
const VAL = { H: [1], B: [3], C: [4], N: [3, 5], O: [2], P: [3, 5], S: [2, 4, 6], F: [1], Cl: [1], Br: [1], I: [1, 3, 5], Si: [4], Se: [2, 4, 6] };
export const MASS = { H: 1.008, He: 4.003, Li: 6.94, Be: 9.012, B: 10.81, C: 12.011, N: 14.007, O: 15.999, F: 18.998, Ne: 20.18, Na: 22.99, Mg: 24.305, Al: 26.982, Si: 28.085, P: 30.974, S: 32.06, Cl: 35.45, Ar: 39.95, K: 39.098, Ca: 40.078, Ti: 47.867, V: 50.942, Cr: 51.996, Mn: 54.938, Fe: 55.845, Co: 58.933, Ni: 58.693, Cu: 63.546, Zn: 65.38, As: 74.922, Se: 78.971, Br: 79.904, Kr: 83.798, Rb: 85.468, Sr: 87.62, Mo: 95.95, Ru: 101.07, Rh: 102.906, Pd: 106.42, Ag: 107.868, Cd: 112.414, Sn: 118.71, Sb: 121.76, I: 126.904, Cs: 132.905, Ba: 137.327, Pt: 195.084, Au: 196.967, Hg: 200.592, Tl: 204.38, Pb: 207.2, Bi: 208.98 };
const TOK = /\[(\d*)([A-Z][a-z]?|[a-z][a-z]?)(@{0,2})(?:H(\d*))?(\+\d+|-\d+|\++|-+)?(?::\d+)?\]|(Br|Cl|[BCNOPSFI]|[bcnops])|([-=#:/\\])|(%\d\d|\d)|([().])/y;

export function smiles(src) {
  const s = String(src).trim(); if (!s || /\s/.test(s) || s.length > 400) return null;
  const A = [], B = [], stack = [], open = {}; let prev = -1, bond = null, i = 0;
  const join = (a, b, t, x) => { const both = A[a].ar && A[b].ar; B.push({ a, b, o: t === '=' ? 2 : t === '#' ? 3 : t === ':' || (!t && both) ? 1.5 : 1, mark: /[/\\]/.test(t || '') ? t : '', ...x }); };
  while (i < s.length) {
    TOK.lastIndex = i; const m = TOK.exec(s); if (!m) return null; i = TOK.lastIndex;
    if (m[2] || m[6]) {
      let e = m[2] || m[6]; const ar = e[0] === e[0].toLowerCase(); e = e[0].toUpperCase() + e.slice(1); if (!MASS[e] && m[2] && !ar && e.length === 2 && MASS[e[0]]) return null; if (!MASS[e]) return null;
      const c = m[5] || '', q = c ? (/\d/.test(c) ? +c : (c[0] === '-' ? -1 : 1) * c.length) : 0;
      A.push({ e, ar, q, iso: m[1] ? +m[1] : 0, h: m[2] ? (/H/.test(m[0].replace(/^\[\d*[A-Z]?[a-z]?/, '')) ? +(m[4] || 1) : 0) : null });
      if (prev >= 0) join(prev, A.length - 1, bond); prev = A.length - 1; bond = null;
    } else if (m[7]) bond = m[7];
    else if (m[8]) { if (prev < 0) return null; const k = m[8].replace('%', ''), o = open[k]; if (o) { if (o.at === prev) return null; join(o.at, prev, bond || o.bond, { mark: '' }); delete open[k]; } else open[k] = { at: prev, bond }; bond = null; }
    else if (m[9] === '(') { if (prev < 0) return null; stack.push(prev); } else if (m[9] === ')') { if (!stack.length) return null; prev = stack.pop(); } else { prev = -1; bond = null; }
  }
  if (stack.length || Object.keys(open).length || !A.length || A.length > 160) return null;
  const M = { A, B, src: s }; A.forEach(a => { a.n = []; }); B.forEach((b, k) => { A[b.a].n.push([b.b, k]); A[b.b].n.push([b.a, k]); });
  if (!kekule(M)) return null;
  for (const a of A) if (a.h === null) { const v = a.n.reduce((t, [, k]) => t + B[k].o, 0), L = VAL[a.e] || [0], w = L.find(z => z >= v); if (w === undefined && a.e === 'C') return null; a.h = w === undefined ? 0 : w - v; }
  M.R = rings(M);
  for (const r of M.R) if (r.length === 6 && r.every(z => A[z].e === 'C')) { const K = B.map((b, k) => k).filter(k => r.includes(B[k].a) && r.includes(B[k].b)); if (K.length === 6 && K.filter(k => B[k].o === 2).length === 3) { K.forEach(k => { B[k].ar = true; }); r.forEach(z => { A[z].ar = true; }); } } // a benzene ring written with = signs
  return M;
}
/* aromatic rings become alternate double bonds, so that every atom has its right number of bonds */
function kekule(M) {
  const { A, B } = M, need = new Set(); A.forEach((a, i) => { if (!a.ar) return; const deg = a.n.length + (a.h || 0), dbl = a.n.some(([, k]) => B[k].o === 2 || B[k].o === 3);
    if (dbl) return; if (a.e === 'C' || a.e === 'B' ? a.q === 0 : (a.e === 'N' || a.e === 'P') ? (a.q === 1 ? true : a.q === 0 && deg === 2) : (a.e === 'O' || a.e === 'S') && a.q === 1) need.add(i); });
  const mate = {}, opt = i => A[i].n.filter(([j, k]) => B[k].o === 1.5 && need.has(j) && mate[j] === undefined), ok = [...need]; let left = 20000;
  const go = () => { if (--left < 0) return false; let best = -1, bo = null; for (const i of ok) if (mate[i] === undefined) { const o = opt(i); if (!o.length) return false; if (!bo || o.length < bo.length) { best = i; bo = o; } } if (best < 0) return true; for (const [j, k] of bo) { mate[best] = k; mate[j] = k; if (go()) return true; delete mate[best]; delete mate[j]; } return false; };
  if (!go()) return false; const dbl = new Set(Object.values(mate)); B.forEach((b, k) => { if (b.o === 1.5) { b.ar = true; b.o = dbl.has(k) ? 2 : 1; } }); return true;
}
/* the smallest rings: the shortest way round from every bond, kept while each one adds something new */
function rings(M) {
  const { A, B } = M, seen = new Set(), L = [];
  B.forEach((b, k0) => { const from = { [b.a]: [-1, -1] }, Q = [b.a]; for (let h = 0; h < Q.length && from[b.b] === undefined; h++) for (const [j, k] of A[Q[h]].n) if (k !== k0 && from[j] === undefined) { from[j] = [Q[h], k]; Q.push(j); } if (from[b.b] === undefined) return; const at = [], ks = [k0]; for (let z = b.b; z !== -1; z = from[z][0]) { at.push(z); if (from[z][1] >= 0) ks.push(from[z][1]); } const id = [...at].sort((x, y) => x - y).join(); if (!seen.has(id)) { seen.add(id); L.push({ at, ks }); } });
  L.sort((x, y) => x.at.length - y.at.length); const base = [], out = []; for (const r of L) { let v = r.ks.reduce((t, k) => t ^ (1n << BigInt(k)), 0n); for (const q of base) if ((v ^ q) < v) v ^= q; if (v) { base.push(v); base.sort((x, y) => (x < y ? 1 : -1)); out.push(r.at); } } return out;
}

/* ---------- flat drawing ---------- */
const T3 = Math.PI / 3, PI = Math.PI, ang = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]), dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), step = (p, a, r = 1) => [p[0] + r * Math.cos(a), p[1] + r * Math.sin(a)];
function arc(p, q, m, s) { // m unit steps from p to q, bulging to side s: the rest of a ring once some of it is placed
  const d = dist(p, q); let lo = 1e-4, hi = 2 * PI - 1e-4; if (d >= m) return Array.from({ length: m - 1 }, (_, i) => [p[0] + (q[0] - p[0]) * (i + 1) / m, p[1] + (q[1] - p[1]) * (i + 1) / m]);
  for (let k = 0; k < 60; k++) { const t = (lo + hi) / 2; if (Math.sin(t / 2) / Math.sin(t / (2 * m)) > d) lo = t; else hi = t; }
  const t = (lo + hi) / 2, r = .5 / Math.sin(t / (2 * m)), a = ang(p, q), h = r * Math.cos(t / 2), c = [(p[0] + q[0]) / 2 + s * h * Math.sin(a), (p[1] + q[1]) / 2 - s * h * Math.cos(a)], a0 = ang(c, p); return Array.from({ length: m - 1 }, (_, i) => step(c, a0 - s * t * (i + 1) / m, r));
}
/* two five-rings that share three atoms (camphor, norbornane): the usual picture seen from the front */
function bridged(M, R, P) {
  const all = [...new Set(R.flat())]; if (all.length === 8 && R.length >= 5 && R.every(r => r.length === 4)) { const f = R[0], b = f.map(z => M.A[z].n.map(([j]) => j).find(j => all.includes(j) && !f.includes(j))); if (new Set(b).size === 4) { f.forEach((z, i) => { const x = i === 0 || i === 3 ? -.7 : .5, y = i < 2 ? -.4 : .8; P[z] = [x, y]; P[b[i]] = [x + .5, y - .42]; }); return R; } }
  for (const a of R) for (const b of R) { if (a === b || a.length !== 5 || b.length !== 5) continue; const sh = a.filter(z => b.includes(z)); if (sh.length !== 3) continue; const near = (x, y) => M.A[x].n.some(([j]) => j === y), top = sh.find(z => sh.every(w => w === z || near(z, w))); if (top === undefined) continue;
    let [l, r] = sh.filter(z => z !== top); const two = q => { const w = q.filter(z => !sh.includes(z)); return near(w[0], l) ? w : [w[1], w[0]]; }, busy = w => w.reduce((t, z) => t + M.A[z].n.length, 0); let f = two(a), k = two(b); if (busy(k) > busy(f)) [f, k] = [k, f];
    P[top] = [0, -.95]; P[l] = [-1.05, 0]; P[r] = [1.05, 0]; P[f[0]] = [-.62, .98]; P[f[1]] = [.62, .98]; P[k[0]] = [-.35, .34]; P[k[1]] = [.55, .34]; return [a, b]; } return null;
}
function system(M, R) { // one set of joined rings, placed on its own
  const P = {}, done = bridged(M, R, P); if (done) R = R.filter(r => !done.includes(r)); const todo = [...R].sort((a, b) => R.filter(r => r !== b && r.some(z => b.includes(z))).length - R.filter(r => r !== a && r.some(z => a.includes(z))).length), crowd = L => L.reduce((t, p) => t + Object.values(P).reduce((q, z) => q + 1 / (.05 + dist(p, z) ** 4), 0), 0);
  while (todo.length) {
    let bi = 0, bv = -1; todo.forEach((r, i) => { const k = r.filter(z => P[z]).length; if (k > bv) { bv = k; bi = i; } }); const r = todo.splice(bi, 1)[0], n = r.length;
    if (!bv) { const rad = .5 / Math.sin(PI / n); r.forEach((z, i) => { P[z] = step([0, 0], -PI / 2 + 2 * PI * i / n, rad); }); continue; }
    if (bv === 1) { const c = r.findIndex(z => P[z]), o = r[c], near = M.A[o].n.filter(([j]) => P[j]).map(([j]) => P[j]), g = near.reduce((t, p) => [t[0] + p[0] / near.length, t[1] + p[1] / near.length], [0, 0]), a = ang(g, P[o]), rad = .5 / Math.sin(PI / n), ctr = step(P[o], a, rad); for (let i = 1; i < n; i++) P[r[(c + i) % n]] = step(ctr, a + PI + 2 * PI * i / n, rad); continue; }
    // fill each unplaced run between two placed atoms, on the side with more room
    for (let i = 0; i < n; i++) { if (!P[r[i]] || P[r[(i + 1) % n]]) continue; const run = []; let j = (i + 1) % n; while (!P[r[j]]) { run.push(r[j]); j = (j + 1) % n; } const two = [1, -1].map(s => arc(P[r[i]], P[r[j]], run.length + 1, s)), k = crowd(two[0]) <= crowd(two[1]) ? 0 : 1; run.forEach((z, q) => { P[z] = two[k][q]; }); }
  }
  return P;
}
export function layout(M, box = 1.6) {
  if (M.P) return M; const { A, B, R } = M, n = A.length, P = Array(n).fill(null), sys = Array(n).fill(-1), S = []; for (const r of R) { const hit = [...new Set(r.map(z => sys[z]).filter(z => z >= 0))], k = hit.length ? hit[0] : S.length; if (!hit.length) S.push([]); for (const q of hit.slice(1)) { S[k].push(...S[q]); S[q] = []; } S[k].push(r); S[k].forEach(q => q.forEach(z => { sys[z] = k; })); }
  const flat = S.map(L => (L.length ? system(M, L) : {})), size = (i, from, seen = new Set([from])) => { if (seen.has(i)) return 0; seen.add(i); return 1 + A[i].n.reduce((t, [j]) => t + size(j, i, seen), 0); };
  const out = (i, pos) => { const N = A[i].n.filter(([j]) => sys[j] === sys[i] && pos[j]).map(([j]) => ang(pos[i], pos[j]));
    if (N.length > 2) { N.sort((a, b) => a - b); const all = Object.values(pos).filter(Boolean); let best = 0, bv = -1; N.forEach((a, k) => { const g = (k + 1 < N.length ? N[k + 1] : N[0] + 2 * PI) - a, m = a + g / 2, p = step(pos[i], m), room = Math.min(1.2, ...all.filter(q => q !== pos[i]).map(q => dist(p, q))) + g * .02 - Math.sin(m) * .01; if (room > bv) { bv = room; best = m; } }); return best; } return Math.atan2(-N.reduce((t, a) => t + Math.sin(a), 0), -N.reduce((t, a) => t + Math.cos(a), 0)); };
  const bring = (c, p, a) => { const F = flat[sys[c]], t = a + PI - out(c, F), C = Math.cos(t), Q = Math.sin(t), o = F[c]; for (const z of Object.keys(F)) { const x = F[z][0] - o[0], y = F[z][1] - o[1]; P[z] = [p[0] + x * C - y * Q, p[1] + x * Q + y * C]; } };
  const grow = (i, s) => { const U = A[i].n.filter(([j]) => !P[j]).sort((p, q) => size(q[0], i) - size(p[0], i)), N = A[i].n.filter(([j]) => P[j]); if (!U.length) return; const line = A[i].n.some(([, k]) => B[k].o === 3) || A[i].n.filter(([, k]) => B[k].o === 2).length > 1 && A[i].n.length === 2; let D;
    if (sys[i] >= 0) { const o = out(i, P); D = U.length === 1 ? [o] : U.map((_, k) => o + (k - (U.length - 1) / 2) * 1.15); } else if (!N.length) D = U.length === 1 ? [-PI / 6] : U.length === 2 ? (line ? [0, PI] : [PI / 6, PI - PI / 6]) : U.map((_, k) => -PI / 2 + 2 * PI * k / U.length); else { const h = ang(P[N[0][0]], P[i]); D = U.length === 1 ? [line ? h : h + s * T3] : U.length === 2 ? [h + s * T3, h - s * T3] : U.length === 3 ? [h, h + PI / 2, h - PI / 2] : U.map((_, k) => h + PI + 2 * PI * (k + 1) / (U.length + 1)); }
    const mine = []; U.forEach(([j], k) => { if (P[j]) return; const p = step(P[i], D[k]); if (sys[j] >= 0) { bring(j, p, D[k]); mine.push(...Object.keys(flat[sys[j]]).map(z => [+z, 1])); } else { P[j] = p; mine.push([j, D.length > 1 && k === 1 ? s : -s]); } }); mine.forEach(([j, q]) => grow(j, q)); };
  let dx = 0; for (let c = 0; c < n; c++) { if (P[c]) continue; // each separate piece
    const piece = [c], got = new Set(piece); for (let h = 0; h < piece.length; h++) for (const [j] of A[piece[h]].n) if (!got.has(j)) { got.add(j); piece.push(j); } const far = i => { const d = { [i]: 0 }, Q = [i]; for (let h = 0; h < Q.length; h++) for (const [j] of A[Q[h]].n) if (d[j] === undefined) { d[j] = d[Q[h]] + 1; Q.push(j); } return [Q[Q.length - 1], d[Q[Q.length - 1]]]; };
    const big = piece.filter(z => sys[z] >= 0).sort((a, b) => Object.keys(flat[sys[b]]).length - Object.keys(flat[sys[a]]).length)[0]; if (big !== undefined) { const F = flat[sys[big]]; for (const z of Object.keys(F)) P[z] = [...F[z]]; Object.keys(F).forEach(z => grow(+z, 1)); } else { const e = far(c)[0]; P[e] = [0, 0]; grow(e, 1); }
    untangle(M, P, piece); turn(M, P, piece, box); const X = piece.map(z => P[z][0]), Y = piece.map(z => P[z][1]), x0 = Math.min(...X), y0 = (Math.min(...Y) + Math.max(...Y)) / 2; piece.forEach(z => { P[z] = [P[z][0] - x0 + dx, P[z][1] - y0]; }); dx += Math.max(...X) - x0 + 1.6; }
  M.P = P; return M;
}
const sideOf = (M, from, to) => { const L = [to], got = new Set([from, to]); for (let h = 0; h < L.length; h++) for (const [j] of M.A[L[h]].n) if (!got.has(j)) { got.add(j); L.push(j); } else if (j === from && h) return null; return L; };
const mirror = (P, L, p, q) => { const a = 2 * ang(p, q), c = Math.cos(a), s = Math.sin(a); L.forEach(z => { const x = P[z][0] - p[0], y = P[z][1] - p[1]; P[z] = [p[0] + x * c + y * s, p[1] + x * s - y * c]; }); };
function untangle(M, P, piece) {
  const { A, B } = M, mine = new Set(piece), K = B.map((b, k) => ({ ...b, k })).filter(b => mine.has(b.a));
  // cis and trans as written
  for (const d of K) if (d.o === 2 && !d.ar) { const mark = c => { for (const [j, k] of A[c].n) { const b = B[k]; if (!b.mark) continue; const up = b.mark === '/' ? 1 : -1; return { j, s: b.a === c ? up : -up }; } return null; }, p = mark(d.a), q = mark(d.b); if (!p || !q) continue; const L = sideOf(M, d.a, d.b); if (!L) continue; const s = z => Math.sign((P[d.b][0] - P[d.a][0]) * (P[z][1] - P[d.a][1]) - (P[d.b][1] - P[d.a][1]) * (P[z][0] - P[d.a][0])); if ((s(p.j) === s(q.j)) !== (p.s === q.s)) mirror(P, L, P[d.a], P[d.b]); }
  const cut = (a, b, c, d) => { const s = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return s(a, b, c) * s(a, b, d) < -1e-6 && s(c, d, a) * s(c, d, b) < -1e-6; };
  const bad = () => { let t = 0; for (let i = 0; i < piece.length; i++) for (let j = i + 1; j < piece.length; j++) { const p = piece[i], q = piece[j], d = dist(P[p], P[q]); if (d < .95 && !A[p].n.some(([z]) => z === q)) t += (1 - d) ** 2 + .1; } for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) { const b = K[i], c = K[j]; if (b.a !== c.a && b.a !== c.b && b.b !== c.a && b.b !== c.b && cut(P[b.a], P[b.b], P[c.a], P[c.b])) t += .8; } return t; };
  let now = bad(); if (now && piece.length < 120) { const F = K.filter(b => b.o === 1).map(b => { const x = sideOf(M, b.a, b.b); if (!x || x.length < 2 || x.length > piece.length - 2 && A[b.a].n.length < 2) return null; return { b, L: x }; }).filter(Boolean); for (let r = 0; r < 5 && now > 1e-6; r++) { let won = false; for (const { b, L } of F) { const keep = L.map(z => P[z]); let best = null, bv = now - 1e-6; const tryIt = f => { f(); const v = bad(); if (v < bv) { bv = v; best = L.map(z => P[z]); } L.forEach((z, i) => { P[z] = keep[i]; }); }; tryIt(() => mirror(P, L, P[b.a], P[b.b])); for (const w of [T3, -T3, T3 / 2, -T3 / 2]) tryIt(() => { const o = P[b.a], c = Math.cos(w), s = Math.sin(w); L.forEach(z => { const x = P[z][0] - o[0], y = P[z][1] - o[1]; P[z] = [o[0] + x * c - y * s, o[1] + x * s + y * c]; }); }); if (best) { L.forEach((z, i) => { P[z] = best[i]; }); now = bv; won = true; } } if (!won) break; } }
  M.tangle = Math.max(M.tangle || 0, now);
}
function turn(M, P, piece, box) { // the turn that fills the space, with most bonds upright or at 30 degrees, as chemists draw them
  const K = M.B.filter(b => piece.includes(b.a)); if (!K.length) return; const L = piece.map(z => P[z]), A0 = [...new Set(K.map(b => Math.round((((ang(P[b.a], P[b.b]) * 180 / PI) % 30) + 30) % 30 * 2) / 2 % 30))].slice(0, 12); let best = null; const ct = piece.length < 9 && K.find(b => b.o === 2 && !b.ar && [b.a, b.b].every(z => M.A[z].n.some(([, k]) => M.B[k].mark))); if (ct) A0.splice(0, 99, ang(P[ct.a], P[ct.b]) * 180 / PI); const five = M.R.length === 1 && M.R[0].length === 5 && piece.includes(M.R[0][0]);
  for (const a0 of A0) for (let k = 0; k < 12; k += ct ? 6 : 1) { const t = PI / 6 * k - a0 * PI / 180, c = Math.cos(t), s = Math.sin(t), Q = L.map(([x, y]) => [x * c - y * s, x * s + y * c]), X = Q.map(q => q[0]), Y = Q.map(q => q[1]), w = Math.max(...X) - Math.min(...X) + 1.4, h = Math.max(...Y) - Math.min(...Y) + 1.2, good = K.filter(b => { const v = ((ang(P[b.a], P[b.b]) + t) * 180 / PI % 60 + 60) % 60; return Math.abs(v - 30) < 4; }).length / K.length; let v = Math.min(box / w, 1 / h) * (1 + .7 * good + (five && K.some(b => { const v = ((ang(P[b.a], P[b.b]) + t) * 180 / PI % 180 + 180) % 180; return M.R[0].includes(b.a) && M.R[0].includes(b.b) && (v < 3 || v > 177); }) ? .4 : 0)); const het = piece.reduce((q, z, i) => q + (M.A[z].e !== 'C' ? Q[i][0] - (Math.max(...X) + Math.min(...X)) / 2 : 0), 0); v *= 1 + .01 * Math.sign(Math.round(het * 100)); if (!best || v > best.v + 1e-9) best = { v, Q }; }
  piece.forEach((z, i) => { P[z] = best.Q[i]; });
}

/* ---------- counting and naming ---------- */
export function count(M) { const m = {}; M.A.forEach(a => { m[a.e] = (m[a.e] || 0) + 1; if (a.h) m.H = (m.H || 0) + a.h; }); return m; }
export function formula(M) { const m = count(M), K = Object.keys(m).sort(), o = m.C ? ['C', 'H', ...K.filter(z => z !== 'C' && z !== 'H')] : K; return o.filter(z => m[z]).map(z => z + (m[z] > 1 ? m[z] : '')).join(''); }
export const charge = M => M.A.reduce((t, a) => t + a.q, 0);
export const mass = M => Object.entries(count(M)).reduce((t, [e, n]) => t + MASS[e] * n, 0);
export function groups(M) {
  const { A, B } = M, G = [], used = new Set(), nb = i => A[i].n.map(([j, k]) => ({ j, o: B[k].o, e: A[j].e, ar: B[k].ar })), put = (n, at) => { at.forEach(z => used.add(z)); G.push({ n, at }); }, isC = z => z.e === 'C';
  A.forEach((a, i) => { if (a.e === 'P') { const o = nb(i).filter(z => z.e === 'O'); if (o.length >= 3) put('phosphate', [i, ...o.map(z => z.j)]); } if (a.e === 'S') { const o = nb(i).filter(z => z.e === 'O'), d = o.filter(z => z.o === 2).length, am = nb(i).find(z => z.e === 'N'); if (d === 2) put(am ? 'sulfonamide' : o.length > 2 ? (o.length === 4 ? 'sulfate' : 'sulfonic acid') : 'sulfone', [i, ...o.map(z => z.j), ...(am ? [am.j] : [])]); } });
  A.forEach((a, i) => { if (a.e !== 'C' || used.has(i)) return; const N = nb(i), dO = N.find(z => z.e === 'O' && z.o === 2 && !used.has(z.j)); if (!dO) return; const O = N.filter(z => z.e === 'O' && z.o === 1), n = N.find(z => z.e === 'N'), x = N.find(z => /^(F|Cl|Br|I)$/.test(z.e)), s = N.find(z => z.e === 'S'); const acid = O.find(z => A[z.j].h || A[z.j].q < 0), an = O.find(z => A[z.j].n.length > 1 && nb(z.j).some(q => q.j !== i && isC(q) && nb(q.j).some(r => r.e === 'O' && r.o === 2)));
    if (N.filter(z => z.o === 2).length > 1) return; if (a.ar) { put(n ? 'amide' : 'ketone', [i, dO.j]); return; } if (O.length > 1) put('carbonate', [i, dO.j, ...O.map(z => z.j)]); else if (acid) put(A[acid.j].q < 0 ? 'carboxylate' : 'carboxylic acid', [i, dO.j, acid.j]); else if (an && !used.has(an.j)) { const c2 = nb(an.j).find(q => q.j !== i), o2 = nb(c2.j).find(r => r.e === 'O' && r.o === 2); put('anhydride', [i, dO.j, an.j, c2.j, o2.j]); } else if (O.length) put('ester', [i, dO.j, O[0].j]); else if (n) put('amide', [i, dO.j, ...N.filter(z => z.e === 'N').map(z => z.j)]); else if (x) put('acyl halide', [i, dO.j, x.j]); else if (s) put('thioester', [i, dO.j, s.j]); else put(a.h ? 'aldehyde' : 'ketone', [i, dO.j]); });
  A.forEach((a, i) => { if (used.has(i)) return; const N = nb(i); if (a.e === 'N') { const o = N.filter(z => z.e === 'O' && A[z.j].n.length === 1); if (o.length === 2) { put(N.length === 3 && !N.some(isC) ? 'nitrate' : 'nitro', [i, ...o.map(z => z.j)]); return; } const t = N.find(z => z.o === 3 && isC(z)); if (t) { put('nitrile', [i, t.j]); return; } if (a.ar || N.some(z => used.has(z.j) && isC(z) && z.o === 2)) return; const im = N.find(z => z.o === 2 && isC(z)); if (im) { put('imine', [i, im.j]); return; } if (N.every(isC) && N.length) put(a.q > 0 ? 'ammonium' : 'amine', [i]); }
    if (a.e === 'O' && !a.ar) { if (a.h === 1 && N.length === 1 && isC(N[0])) put(A[N[0].j].ar ? 'phenol' : 'alcohol', [i]); else if (N.length === 2 && N.every(isC)) put('ether', [i]); else if (N.length === 2 && N.some(z => z.e === 'O')) put('peroxide', [i, N.find(z => z.e === 'O').j]); }
    if (a.e === 'S' && !a.ar) { if (a.h && N.length === 1) put('thiol', [i]); else { const s = N.find(z => z.e === 'S'); if (s) put('disulfide', [i, s.j]); else if (N.length === 2 && N.every(isC)) put('thioether', [i]); } } if (/^(F|Cl|Br|I)$/.test(a.e) && N.length === 1 && isC(N[0])) put({ F: 'fluoride', Cl: 'chloride', Br: 'bromide', I: 'iodide' }[a.e], [i]); });
  B.forEach(b => { if (b.ar || A[b.a].e !== 'C' || A[b.b].e !== 'C' || (used.has(b.a) && used.has(b.b) && b.o < 2)) return; if (b.o === 2) G.push({ n: 'alkene', at: [b.a, b.b] }); if (b.o === 3) G.push({ n: 'alkyne', at: [b.a, b.b] }); });
  M.R.forEach(r => { if (r.every(z => A[z].ar)) G.push({ n: r.length === 6 && r.every(z => A[z].e === 'C') ? 'benzene ring' : 'aromatic ring', at: r, ring: true }); }); return G;
}
