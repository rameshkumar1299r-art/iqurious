/* Level: a curve or a region given only by an equation, and clouds of points.
     plot curve: x^3 + y^3 = 60 x y, x -40 to 40, y -28 to 28          every place where both sides agree
     plot green: y > x^2 / 20, y < 20, x -40 to 40, y -28 to 28        every place where all of it is true
     dots coral w.5: x = henon.x(u), y = henon.y(u), u 0 to 4000       one point for each whole u
   They answer like a field: { rim(t), paint(g, t, to, lite, u), work(t) } */
import { enter, still } from './net.js';
const clamp = v => Math.max(0, Math.min(1, v));

/* the zero lines of f over a box, as chains of points. ring: everything beyond the box counts as outside, so each chain closes */
export function zeros(f, [x0, x1], [y0, y1], n, ring) {
  const d = Math.max(x1 - x0, y1 - y0) / n, nx = Math.ceil((x1 - x0) / d) + 1, ny = Math.ceil((y1 - y0) / d) + 1, X = i => x0 + (i - .3819) * d, Y = j => y0 + (j - .4142) * d, W = nx + 1, V = new Float64Array(W * (ny + 1));
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) V[j * W + i] = ring && (!i || !j || i === nx || j === ny) ? -1 : f(X(i), Y(j));
  const cuts = new Map(), near = new Map(), edge = (a, b, id) => { let q = cuts.get(id); if (q !== undefined) return q; let p = [X(a % W), Y(Math.floor(a / W))], r = [X(b % W), Y(Math.floor(b / W))], u = V[a], v = V[b]; const first = Math.min(Math.abs(u), Math.abs(v)), up = u >= 0; let k = .5, w = 0;
    for (let s = 0; s < 14; s++) { k = s % 3 === 2 ? .5 : Math.max(.02, Math.min(.98, u / (u - v))); const c = [p[0] + (r[0] - p[0]) * k, p[1] + (r[1] - p[1]) * k]; w = f(c[0], c[1]); if (!Number.isFinite(w)) break; if ((w >= 0) === up) { p = c; u = w; } else { r = c; v = w; } if (Math.abs(r[0] - p[0]) + Math.abs(r[1] - p[1]) < d * 1e-4) break; }
    // a jump through infinity (tan x) changes sign too, but nothing is zero there
    const best = Math.min(Math.abs(u), Math.abs(v)); q = !Number.isFinite(w) && !ring || best > 1e-9 && best > first * .9 && first > 1e-9 && !ring ? null : Math.abs(u) < Math.abs(v) ? p : r; cuts.set(id, q); return q; };
  const link = (a, b) => { if (!cuts.get(a) || !cuts.get(b)) return; for (const [p, q] of [[a, b], [b, a]]) { const L = near.get(p); L ? L.push(q) : near.set(p, [q]); } }; let extra = -1;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * W + i, b = a + 1, c = a + W + 1, e = a + W, A = V[a], B = V[b], C = V[c], E = V[e]; if (A !== A || B !== B || C !== C || E !== E) continue; const s = [A >= 0, B >= 0, C >= 0, E >= 0]; if (s[0] === s[1] && s[1] === s[2] && s[2] === s[3]) continue;
    const id = [a * 2, b * 2 + 1, e * 2, a * 2 + 1], on = [s[0] !== s[1], s[1] !== s[2], s[2] !== s[3], s[3] !== s[0]], P = [[a, b], [b, c], [e, c], [a, e]]; on.forEach((o, k) => { if (o) edge(...P[k], id[k]); }); const L = id.filter((_, k) => on[k]);
    if (L.length === 2) link(L[0], L[1]); else { const z = (A * C - B * E) / (A + C - B - E), top = Math.max(Math.abs(A), Math.abs(B), Math.abs(C), Math.abs(E));
      if (!ring && Math.abs(z) < top * .04) { link(L[0], L[2]); link(L[1], L[3]); } else if ((z >= 0) === s[0]) { link(L[0], L[1]); link(L[2], L[3]); } else { link(L[3], L[0]); link(L[1], L[2]); } } }
  const O = [], seen = new Set(), walk = s => { const P = [s]; seen.add(s); for (let p = s; ;) { const q = near.get(p).find(k => !seen.has(k)); if (q === undefined) break; seen.add(q); P.push(q); p = q; } const shut = P.length > 2 && near.get(s).includes(P[P.length - 1]), R = P.map(k => cuts.get(k)); if (shut) R.push(R[0]); if (R.length > 1) O.push(R); };
  for (const [k, L] of near) if (L.length === 1 && !seen.has(k)) walk(k); for (const k of near.keys()) if (!seen.has(k)) walk(k); return O.sort((a, b) => b.length - a.length);
}

/* F: { rel: [{ f, op }], x, y, at, w, colour, solid } — f is the left side minus the right side */
export function level(F) {
  const [x0, x1] = F.x, [y0, y1] = F.y, m = { t: 0, i: 1, x: 0, y: 0, z: 0, u: 0, v: 0 }, area = F.rel.filter(r => r.op !== '='), line = F.rel.find(r => r.op === '='), loose = area.some(r => /=/.test(r.op)), box = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const inside = (x, y) => { m.x = x; m.y = y; let v = Infinity; for (const r of area) { const q = r.f(m), s = r.op[0] === '<' ? -q : q; if (!(s === s)) return -1; if (s < v) v = s; } return v; }, val = line ? (x, y) => { m.x = x; m.y = y; return line.f(m); } : inside;
  let key = null, L = [], ver = 0, B = null; const mark = t => { m.t = t; let s = ''; for (let k = 0; k < 9; k++) { const x = x0 + (x1 - x0) * ((k * .618 + .21) % 1), y = y0 + (y1 - y0) * ((k * .381 + .13) % 1); m.x = x; m.y = y; for (const r of F.rel) s += r.f(m) + ','; } return s; };
  const work = t => { const k = mark(t); if (k === key) return; key = k; ver++; L = zeros(val, F.x, F.y, F.moving ? 130 : 220, !line);
    if (line && area.length) L = L.flatMap(P => { const O = []; let c = null; for (const p of P) if (inside(...p) >= 0) { if (!c) O.push(c = []); c.push(p); } else c = null; return O.filter(q => q.length > 1); });
    B = null; for (const P of L) for (const [x, y] of P) { const a = Math.max(x0, Math.min(x1, x)), b = Math.max(y0, Math.min(y1, y)); if (!B) B = [a, b, a, b]; else { if (a < B[0]) B[0] = a; if (b < B[1]) B[1] = b; if (a > B[2]) B[2] = a; if (b > B[3]) B[3] = b; } } };
  const rim = t => { work(t); const [a, b, c, d] = B || [x0, y0, x1, y1]; return [[a, b], [c, b], [c, d], [a, d]].map(p => [p[0] + F.at[0], p[1] + F.at[1]]); };
  const paint = (g, t, to, lite, u = 1) => { work(t); const px = enter(g, to), e = clamp(u), grown = e * e * (3 - 2 * e); g.translate(...F.at);
    const draw = g => { g.save(); g.lineCap = g.lineJoin = 'round'; const c = B || [x0, y0, x1, y1], q = F.w, X = Math.max(x0, c[0] - q), Y = Math.max(y0, c[1] - q); g.beginPath(); g.rect(X, Y, Math.min(x1, c[2] + q) - X, Math.min(y1, c[3] + q) - Y); g.clip(); const A = g.globalAlpha; if (!line) { g.beginPath(); for (const P of L) { P.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); } g.globalAlpha = A * (F.solid ? 1 : .3) * grown; g.fillStyle = F.colour; g.fill('evenodd'); g.globalAlpha = A; if (F.solid) { g.restore(); return; } }
      // each piece is drawn from one end, long ones and short ones finishing together; the edge of a strict region is dashed, as in a book
      g.lineWidth = Math.max(F.w, 1.2 / px); g.strokeStyle = F.colour; if (!line && !loose) g.setLineDash([F.w * 2.6, F.w * 2.4]); for (const P of L) { const n = (P.length - 1) * grown, k = Math.floor(n); if (n <= 0) continue; g.beginPath(); g.moveTo(...P[0]); for (let i = 1; i <= k; i++) g.lineTo(...P[i]); if (k < P.length - 1) { const f = n - k, a = P[k], b = P[k + 1]; g.lineTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); } g.stroke(); } g.restore(); };
    if (e >= 1 && !F.moving) still(me, g, ver, B ? [[B[0], B[1]], [B[2], B[1]], [B[2], B[3]], [B[0], B[3]]] : box, draw); else draw(g); g.restore(); };
  const me = { rim, paint, work, thin: !!line, moving: F.moving, get lines() { work(0); return L; }, count: () => L.length }; return me;
}

/* F: { sets: [{ x, y, lo, hi, heat }], n, w, at, colours: ramp of 41 colours or one, moving } */
export function dots(F) {
  let key = null, G = null, B = null, ver = 0; const m = { t: 0, i: 1, x: 0, y: 0, z: 0, u: 0, v: 0 }, K = F.colours.length;
  const work = t => { if (key === t || (key !== null && !F.moving)) return; key = t; ver++; m.t = t; G = Array.from({ length: K }, () => []); B = null; let j = 0;
    for (const s of F.sets) { const a = s.lo(m), b = s.hi(m), n = Math.min(20000, F.n || Math.floor(b - a + 1e-6)); if (!(n >= 0)) continue; for (let i = 0; i <= n; i++) { m.u = F.n ? a + (b - a) * i / n : a + i; const x = s.x(m), y = s.y(m); if (!Number.isFinite(x) || !Number.isFinite(y)) continue; const c = s.heat ? Math.round(clamp(s.heat(m)) * (K - 1)) : 0; (G[c] || G[0]).push(x, y, j++); if (!B) B = [x, y, x, y]; else { if (x < B[0]) B[0] = x; if (y < B[1]) B[1] = y; if (x > B[2]) B[2] = x; if (y > B[3]) B[3] = y; } } } m.u = 0; G.count = j; };
  const rim = t => { work(t); const [a, b, c, d] = B || [0, 0, 0, 0], e = F.w / 2; return [[a - e, b - e], [c + e, b - e], [c + e, d + e], [a - e, d + e]].map(p => [p[0] + F.at[0], p[1] + F.at[1]]); };
  const paint = (g, t, to, lite, u = 1) => { work(t); const px = enter(g, to), r = Math.max(F.w / 2, .55 / px), most = clamp(u) * G.count, tiny = r * px < 1.3; g.translate(...F.at);
    const draw = g => G.forEach((L, c) => { if (!L.length) return; g.fillStyle = F.colours[c]; g.beginPath(); for (let i = 0; i < L.length; i += 3) { if (L[i + 2] >= most) break; if (tiny) g.rect(L[i] - r, L[i + 1] - r, 2 * r, 2 * r); else { g.moveTo(L[i] + r, L[i + 1]); g.arc(L[i], L[i + 1], r, 0, 7); } } g.fill(); });
    if (u >= 1 && !F.moving && B) still(me, g, ver, [[B[0] - r, B[1] - r], [B[2] + r, B[1] - r], [B[2] + r, B[3] + r], [B[0] - r, B[3] + r]], draw); else draw(g); g.restore(); };
  const me = { rim, paint, work, thin: true, moving: F.moving, count: () => { work(0); return G.count; } }; return me;
}
