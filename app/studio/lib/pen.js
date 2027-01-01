/* Writing by pen. Any glyph of any font is turned into the strokes a hand would make: its centre line, with the thickness
   it has at every point. While a symbol is being written the pen runs along those strokes; when it is done the printed
   glyph stands there, so nothing jumps. Found once for each glyph (a few ms), then remembered. */
const EM = 60, PAD = 8, MEM = new Map();
const NB = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/* a bitmap thinned to lines one dot wide (Zhang and Suen) */
export function thin(B, w, h) {
  const M = Uint8Array.from(B); let more = true;
  while (more) { more = false; for (let pass = 0; pass < 2; pass++) { const off = []; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!M[i]) continue; const p = NB.map(([a, b]) => M[i + b * w + a]), n = p.reduce((s, v) => s + v, 0); if (n < 2 || n > 6) continue; let c = 0; for (let k = 0; k < 8; k++) if (!p[k] && p[(k + 1) % 8]) c++; if (c !== 1) continue; if (pass ? p[0] * p[2] * p[6] || p[0] * p[4] * p[6] : p[0] * p[2] * p[4] || p[2] * p[4] * p[6]) continue; off.push(i); } if (off.length) more = true; for (const i of off) M[i] = 0; } }
  return M;
}
/* how far each dot is from the edge */
function depth(B, w, h) {
  const D = new Float32Array(w * h), r2 = Math.SQRT2; for (let i = 0; i < D.length; i++) D[i] = B[i] ? 1e6 : 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (B[i]) D[i] = Math.min(D[i], D[i - 1] + 1, D[i - w] + 1, D[i - w - 1] + r2, D[i - w + 1] + r2); }
  for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) { const i = y * w + x; if (B[i]) D[i] = Math.min(D[i], D[i + 1] + 1, D[i + w] + 1, D[i + w + 1] + r2, D[i + w - 1] + r2); }
  return D;
}
/* the strokes of a bitmap: [[x, y, half thickness], …] each, in writing order */
export function strokes(B, w, h) {
  const M = thin(B, w, h), D = depth(B, w, h), at = i => [i % w, i / w | 0], near = i => NB.map(([a, b]) => i + b * w + a).filter(j => M[j]), on = []; for (let i = 0; i < M.length; i++) if (M[i]) on.push(i);
  // crossings: dots with three ways or more, those that touch counted as one
  const node = new Map(), N = []; for (const i of on) if (near(i).length > 2 && !node.has(i)) { const L = [i], n = N.length; node.set(i, n); for (let k = 0; k < L.length; k++) for (const j of near(L[k])) if (!node.has(j) && near(j).length > 2) { node.set(j, n); L.push(j); } const c = L.map(at); N.push({ c: [c.reduce((s, p) => s + p[0], 0) / c.length, c.reduce((s, p) => s + p[1], 0) / c.length], r: Math.max(...L.map(j => D[j])) }); }
  const used = new Set(), E = [], walk = (i, from) => { const P = [i]; let last = i, end = -1; used.add(i); for (;;) { const n = near(last), other = n.find(j => node.has(j) && node.get(j) !== from); if (other !== undefined) { end = node.get(other); break; } const j = n.find(j => !node.has(j) && !used.has(j)); if (j !== undefined) { used.add(j); P.push(j); last = j; continue; } if (P.length > 3 && n.some(j => node.has(j))) end = from; break; } return { P: P.map(j => [...at(j), D[j]]), a: from, b: end }; };
  for (const [i, n] of node) for (const j of near(i)) if (!node.has(j) && !used.has(j)) E.push(walk(j, n));
  for (const i of on) if (!used.has(i) && !node.has(i) && near(i).length < 2) E.push(walk(i, -1));
  for (const i of on) if (!used.has(i) && !node.has(i)) { const e = walk(i, -1); if (e.P.length > 4) e.P.push(e.P[0]); E.push(e); }
  const touched = new Set(E.flatMap(e => [e.a, e.b])); N.forEach((n, k) => { if (!touched.has(k)) E.push({ P: [[...n.c, n.r]], a: -1, b: -1 }); });
  // little spurs that thinning leaves at corners and serifs are no strokes
  let S = E.filter(e => !((e.a < 0) !== (e.b < 0) && e.P.length < N[Math.max(e.a, e.b)].r * 1.5 + 1));
  for (const e of S) { if (e.a >= 0) e.P.unshift([...N[e.a].c, N[e.a].r]); if (e.b >= 0) e.P.push([...N[e.b].c, N[e.b].r]); }
  // through a crossing the pen goes straight on
  const dir = (e, end) => { const P = end ? e.P : [...e.P].reverse(), a = P[P.length - 1], b = P[Math.max(0, P.length - 7)], l = dist(a, b) || 1; return [(a[0] - b[0]) / l, (a[1] - b[1]) / l]; };
  N.forEach((_, n) => { for (;;) { let best = null; const ends = S.flatMap(e => [e.a === n && [e, 0], e.b === n && [e, 1]].filter(Boolean)); for (let i = 0; i < ends.length; i++) for (let j = i + 1; j < ends.length; j++) { if (ends[i][0] === ends[j][0]) continue; const u = dir(...ends[i]), v = dir(...ends[j]), c = -(u[0] * v[0] + u[1] * v[1]); if (c > .55 && (!best || c > best[0])) best = [c, ends[i], ends[j]]; } if (!best) break; const [, [p, pe], [q, qe]] = best, A = pe ? p.P : [...p.P].reverse(), Z = qe ? [...q.P].reverse() : q.P; S = S.filter(e => e !== p && e !== q); S.push({ P: [...A, ...Z.slice(1)], a: pe ? p.a : p.b, b: qe ? q.a : q.b }); } });
  const out = S.map(({ P }) => {
    const ring = P.length > 8 && dist(P[0], P[P.length - 1]) < 2.5;
    if (ring) { let k = 0; P.forEach((p, i) => { if (p[1] - p[0] * .35 < P[k][1] - P[k][0] * .35) k = i; }); P = [...P.slice(k), ...P.slice(1, k + 1)]; if (P[Math.min(4, P.length - 1)][0] > P[0][0]) P.reverse(); }
    else { const a = P[0], b = P[P.length - 1], flat = Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1]) * 1.4; if (flat ? a[0] > b[0] : a[1] > b[1]) P = [...P].reverse(); }
    const Q = P.map((p, i) => { const k = Math.min(3, i, P.length - 1 - i); let s = [0, 0, 0]; for (let j = i - k; j <= i + k; j++) s = s.map((v, d) => v + P[j][d]); return s.map(v => v / (2 * k + 1)); }), T = Q.filter((_, i) => i % 2 === 0 || i === Q.length - 1);
    let l = 0; T.forEach((p, i) => { if (i) l += dist(p, T[i - 1]); p[3] = l; }); return { P: T, l, x: Math.min(...T.map(p => p[0])) };
  });
  return out.sort((a, b) => (Math.abs(a.l - b.l) > .3 * Math.max(a.l, b.l) ? b.l - a.l : a.x - b.x));
}
const CSS = /(\d*\.?\d+)px/;
export function pen(a) {
  const key = a.text + '|' + a.font.replace(CSS, 'E'); let K = MEM.get(key); if (K !== undefined) return K;
  try {
    const f = a.font.replace(CSS, EM + 'px'); if (document.fonts && document.fonts.check && !document.fonts.check(f, a.text)) return null;
    const b = a.b || [0, -a.size, a.w, a.size * .3], k = EM / a.size, ox = PAD - Math.min(0, b[0]) * k + 6, oy = PAD + EM * 1.1, w = Math.ceil(ox + b[2] * k + PAD + 8), h = Math.ceil(oy + EM * .5 + PAD);
    if (w > 260) { MEM.set(key, null); return null; }
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.font = f; g.fillText(a.text, ox, oy); const d = g.getImageData(0, 0, w, h).data, B = new Uint8Array(w * h); for (let i = 0; i < B.length; i++) B[i] = d[i * 4 + 3] > 110 ? 1 : 0;
    const S = strokes(B, w, h), l = S.reduce((s, q) => s + q.l + 3, 0); K = S.length && S.length < 14 ? { S, l, ox, oy } : null;
  } catch { K = null; }
  MEM.set(key, K); return K;
}
/* the glyph at X, Y written as far as v (0 to 1); false when it has no pen path */
export function write(g, a, X, Y, c, v) {
  const K = pen(a); if (!K) return false; const k = a.size / EM; let left = v * K.l;
  g.save(); g.translate(X, Y); g.scale(k, k); g.translate(-K.ox, -K.oy); g.strokeStyle = g.fillStyle = c; g.lineCap = g.lineJoin = 'round';
  for (const { P, l } of K.S) { if (left <= 0) break; if (P.length < 2 || l < 1) { g.beginPath(); g.arc(P[0][0], P[0][1], Math.max(.7, P[0][2] - .3), 0, 7); g.fill(); left -= l + 3; continue; }
    for (let i = 1; i < P.length; i++) { const p = P[i - 1], q = P[i]; if (p[3] >= left) break; const u = Math.min(1, (left - p[3]) / Math.max(.01, q[3] - p[3])); g.lineWidth = Math.max(1.1, p[2] + q[2] - .8); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u); g.stroke(); } left -= l + 3; }
  g.restore(); return true;
}
