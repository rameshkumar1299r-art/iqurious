/* Computer science and engineering: algorithms that really run. Every number on screen is worked out from the line. */
import { scene, P, INK, MUTE, GREY, PAPER, TAU, clamp, lerp, eo, eio, tint, line, polyline, arrow, rrect, nums, nice } from './kit.js';
import { W } from './scenes-more.js';

const PI = Math.PI;
const box = (g, x, y, w, h, fill, edge, r = 10, lw = 2.5) => { rrect(g, x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (edge) { g.strokeStyle = edge; g.lineWidth = lw; g.stroke(); } };
const disc = (g, x, y, r, fill, edge, lw = 3) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = fill; g.fill(); if (edge) { g.strokeStyle = edge; g.lineWidth = lw; g.stroke(); } };
const fade = (g, a, f) => { if (a <= 0) return; g.save(); g.globalAlpha *= clamp(a); f(); g.restore(); };
/* which step we are on, and how far into it */
const clock = (E, n, from, dt) => { const q = clamp((E.t - from) / dt, 0, n), i = Math.min(n - 1, Math.floor(q)); return { q, i, f: q >= n ? 1 : eio(clamp((q - i) * 1.35)), done: q >= n }; };

/* names go below the drawing, one at a time, while a ring glides to the part being named; parts are [name, x, y, w, h] */
function named(g, E, parts, y, from = .4, each = 1.1) {
  const t = (E.t - from) / each, n = parts.length; if (t <= 0 || t >= n) return;
  const i = Math.floor(t), m = i ? eio(clamp((t - i) * 3)) : 1, a = parts[Math.max(0, i - 1)], b = parts[i], at = k => lerp(a[k], b[k], m), seen = clamp(t * 4) * clamp((n - t) * 4);
  fade(g, seen, () => { box(g, at(1), at(2), at(3), at(4), null, P.coral, 18, 4); });
  fade(g, seen * clamp((t - i) * 4), () => W(g, b[0], E.R.x + E.R.w / 2, y, { size: 30, weight: 600, color: P.coral }));
}

/* ---------- three sorts on one list, counting every comparison ---------- */
export function sortRun(A, how) {
  const a = A.map((v, id) => ({ v, id })), S = [{ o: a.map(z => z.id), i: -1, j: -1, n: 0 }]; let n = 0;
  const rec = (i, j) => S.push({ o: a.map(z => z.id), i: a[i] ? a[i].id : -1, j: a[j] ? a[j].id : -1, n });
  const less = (x, y) => { n++; return x.v < y.v; }, sw = (i, j) => { [a[i], a[j]] = [a[j], a[i]]; };
  if (how === 'quick') { const q = (l, h) => { if (l >= h) return; sw((l + h) >> 1, h); const p = a[h]; let s = l; for (let k = l; k < h; k++) { const small = less(a[k], p); if (small) sw(s++, k); rec(small ? s - 1 : k, h); } sw(s, h); rec(s, s); q(l, s - 1); q(s + 1, h); }; q(0, a.length - 1); }
  else if (how === 'merge') { const m = (l, h) => { if (h - l < 2) return; const c = (l + h) >> 1; m(l, c); m(c, h); let i = l, j = c; while (i < j && j < h) { if (less(a[j], a[i])) { const [z] = a.splice(j, 1); a.splice(i, 0, z); rec(i, i + 1); i++; j++; } else { rec(i, j); i++; } } }; m(0, a.length); }
  else { const down = (i, len) => { for (;;) { let b = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < len && less(a[b], a[c])) b = c; if (b === i) { rec(i, i); return; } sw(i, b); rec(i, b); i = b; } }; for (let i = (a.length >> 1) - 1; i >= 0; i--) down(i, a.length); for (let e = a.length - 1; e > 0; e--) { sw(0, e); rec(0, e); down(0, e); } }
  rec(-1, -1); return S;
}
scene('sortrace', {
  span: 9, wide: true, as: ['heapsort', 'comparesorts', 'sortingrace', 'comparisoncount'], sig: 'sortrace 29 8 51 3 44 17 62 12 38 5 55 23      (quicksort, merge sort and heap sort on one list, comparisons counted)', words: ['heapsort', 'heap sort', 'count the comparisons', 'compare sorting', 'sorting algorithms'],
  read(raw) { let A = nums(raw).slice(0, 24); if (A.length < 4) A = [29, 8, 51, 3, 44, 17, 62, 12, 38, 5, 55, 23, 47, 33, 14, 58]; return { A, L: [['quicksort', P.blue, sortRun(A, 'quick')], ['merge sort', P.green, sortRun(A, 'merge')], ['heap sort', P.violet, sortRun(A, 'heap')]] }; },
  draw(g, E) {
    const { A, L } = E.st, R = E.R, N = Math.max(...L.map(z => z[2].length - 1)), dt = clamp(7.2 / N, .03, .3), mx = Math.max(...A.map(Math.abs)) || 1, rh = R.h / 3, bw = Math.min(96, (R.w - 40) / A.length), x0 = R.x + (R.w - bw * A.length) / 2;
    L.forEach(([name, col, S], k) => {
      const c = clock(E, S.length - 1, .8, dt), s = S[c.done ? S.length - 1 : c.i + 1], p = S[c.i], base = R.y + rh * (k + 1) - 72, H = rh - 90, done = c.done, at = (st, id) => st.o.indexOf(id);
      fade(g, E.p(.1 + k * .15), () => {
        line(g, x0 - 8, base, x0 + bw * A.length + 8, base, tint(GREY, .8), 2);
        A.forEach((v, id) => { const x = x0 + bw * (lerp(at(p, id), at(s, id), c.f) + .5), h = Math.max(6, H * Math.abs(v) / mx), hot = !done && (s.i === id || s.j === id); box(g, x - bw * .36, base - h, bw * .72, h, done ? col : hot ? P.coral : tint(col, .28), null, 4); if (bw >= 40) W(g, String(v), x, base + 20, { size: Math.min(24, bw * .42), color: hot ? P.coral : MUTE }); });
        W(g, `${name}  ·  ${s.n} comparisons`, R.x + R.w / 2, base + 52, { size: 30, weight: 600, color: col });
      });
    });
  },
});

/* ---------- A*: cost so far plus a guess of what is left ---------- */
export function astarRun(W0, H0, wall, s, t, guess = 1) {
  const key = (x, y) => y * W0 + x, G = new Map([[s, 0]]), from = new Map(), open = [s], shut = new Set(), order = [];
  const h = k => guess * (Math.abs(k % W0 - t % W0) + Math.abs(Math.floor(k / W0) - Math.floor(t / W0)));
  while (open.length) {
    let b = 0; for (let i = 1; i < open.length; i++) { const a = open[i], c = open[b], fa = G.get(a) + h(a), fc = G.get(c) + h(c); if (fa < fc || (fa === fc && h(a) < h(c))) b = i; }
    const u = open.splice(b, 1)[0]; if (shut.has(u)) continue; shut.add(u); const seen = [];
    if (u !== t) for (const [dx, dy] of [[1, 0], [0, -1], [0, 1], [-1, 0]]) { const x = u % W0 + dx, y = Math.floor(u / W0) + dy, v = key(x, y); if (x < 0 || y < 0 || x >= W0 || y >= H0 || wall.has(v) || shut.has(v)) continue; const d = G.get(u) + 1; if (!G.has(v) || d < G.get(v)) { G.set(v, d); from.set(v, u); if (!open.includes(v)) open.push(v); seen.push([v, d, h(v)]); } }
    order.push({ u, seen }); if (u === t) break;
  }
  const path = []; if (shut.has(t)) for (let k = t; k !== undefined; k = from.get(k)) path.unshift(k);
  return { order, path };
}
scene('astar', {
  span: 10, wide: true, as: ['astarsearch', 'heuristicsearch', 'astaralgorithm'], sig: 'astar 11 x 7      (walls, a start and a goal: each cell shows steps so far + guess to go)', words: ['a* search', 'a star search', 'heuristic', 'manhattan distance'],
  read(raw) {
    const n = nums(raw), w = clamp(Math.round(n[0] || 11), 7, 16), h = clamp(Math.round(n[1] || 7), 5, 10), wall = new Set(), cx = Math.floor(w * .62), top = 1, bot = h - 2;
    for (let y = top; y <= bot; y++) wall.add(y * w + cx); for (let x = cx - Math.floor(w * .3); x < cx; x++) { wall.add(top * w + x); wall.add(bot * w + x); }
    const mid = Math.floor(h / 2), s = mid * w + 1, t = mid * w + w - 2; return { w, h, wall, s, t, A: astarRun(w, h, wall, s, t), blind: astarRun(w, h, wall, s, t, 0).order.length };
  },
  draw(g, E) {
    const { w, h, wall, s, t, A, blind } = E.st, R = E.R, c = Math.min((R.w - 20) / w, (R.h - 120) / h), x0 = R.x + (R.w - c * w) / 2, y0 = R.y + (R.h - 100 - c * h) / 2, at = k => [x0 + (k % w + .5) * c, y0 + (Math.floor(k / w) + .5) * c];
    const N = A.order.length, dt = clamp(6 / N, .06, .35), K = clock(E, N, .9, dt), seen = new Map(), shut = new Map();
    for (let i = 0; i <= K.i && K.q > 0; i++) { const o = A.order[i]; shut.set(o.u, i === K.i ? K.f : 1); for (const [v, d, e] of o.seen) seen.set(v, [d, e, i === K.i ? K.f : 1]); }
    fade(g, E.p(0, .6), () => {
      for (let k = 0; k < w * h; k++) { const [x, y] = at(k); box(g, x - c / 2 + 2, y - c / 2 + 2, c - 4, c - 4, wall.has(k) ? '#374151' : '#F6F6F8', null, 6); }
      for (const [k, [d, e, a]] of seen) { const [x, y] = at(k); fade(g, a, () => { if (!shut.has(k)) box(g, x - c / 2 + 3, y - c / 2 + 3, c - 6, c - 6, tint(P.blue, .05), tint(P.blue, .55), 6, 2); }); }
      for (const [k, a] of shut) { const [x, y] = at(k); fade(g, a, () => box(g, x - c / 2 + 2, y - c / 2 + 2, c - 4, c - 4, tint(P.violet, .2), null, 6)); }
      if (c >= 62) for (const [k, [d, e, a]] of seen) { if (k === s || k === t) continue; const [x, y] = at(k), on = A.path.includes(k) ? clamp((E.t - (.9 + N * dt + .2)) * 3) : 0; fade(g, a * (1 - on), () => { W(g, String(d + e), x, y - c * .12, { size: c * .34, weight: 600, halo: false }); W(g, `${d}+${e}`, x, y + c * .25, { size: c * .25, color: MUTE, halo: false }); }); }
    });
    const up = clock(E, 1, .9 + N * dt + .2, 1.6);
    if (up.q > 0) polyline(g, A.path.map(at), P.coral, Math.max(5, c * .1), { u: up.f });
    [[s, P.green, 'S'], [t, P.coral, 'G']].forEach(([k, col, l]) => { const [x, y] = at(k); disc(g, x, y, c * .26 * eo(E.p(.2)), col); W(g, l, x, y, { size: c * .28, color: PAPER, weight: 700, halo: false }); });
    const by = y0 + c * h + 40, nsh = shut.size;
    W(g, up.done ? `shortest way: ${A.path.length - 1} steps` : `cells opened: ${nsh}`, R.x + R.w / 2, by, { size: 36, weight: 600, u: E.p(.6) });
    W(g, up.done ? `the guess saved work: ${N} cells opened, ${blind} without it` : 'always open the cell with the smallest  steps so far + guess to go', R.x + R.w / 2, by + 44, { size: 28, color: MUTE, u: E.p(.8) });
  },
});

/* ---------- cheapest way to join every point (Kruskal) ---------- */
export function kruskal(n, edges) {
  const up = Array.from({ length: n }, (_, i) => i), root = i => (up[i] === i ? i : (up[i] = root(up[i]))); let total = 0, got = 0;
  const steps = edges.map((e, k) => ({ e, k })).sort((a, b) => a.e[2] - b.e[2] || a.k - b.k).map(({ e }) => { const a = root(e[0]), b = root(e[1]), take = a !== b; if (take) { up[a] = b; total += e[2]; got++; } return { e, take, total }; });
  return { steps, total, whole: got === n - 1 };
}
const edgeList = raw => [...String(raw).matchAll(/\b([A-Za-z]\w{0,7})\s*[- ]\s*([A-Za-z]\w{0,7})\s*[ :=]\s*(\d+(?:\.\d+)?)/g)].map(m => [m[1], m[2], +m[3]]).filter(m => m[0] !== m[1]);
scene('spanning', {
  span: 9, wide: true, as: ['minimumspanningtree', 'spanningtree', 'kruskal', 'mst', 'prim'], sig: 'spanning A B 4; A C 2; B C 5; B D 7; C D 8      (road costs: take the cheapest that makes no loop)', words: ['spanning tree', 'minimum spanning', "kruskal's", 'cheapest network'],
  read(raw) {
    let L = edgeList(raw), pos = null; if (L.length < 2) { L = edgeList('A B 4; A C 3; B C 6; B D 5; C E 2; D E 7; D F 8; E G 6; F G 4; C D 9'); pos = { A: [0, .5], B: [.27, 0], C: [.27, 1], D: [.6, .1], E: [.6, .9], F: [1, .22], G: [1, .82] }; }
    const names = [...new Set(L.flatMap(e => [e[0], e[1]]))].slice(0, 10), E0 = L.map(e => [names.indexOf(e[0]), names.indexOf(e[1]), e[2]]).filter(e => e[0] >= 0 && e[1] >= 0).slice(0, 18);
    return { names, pos: names.map((s, i) => (pos ? pos[s] : [.5 - .5 * Math.cos(TAU * i / names.length), .5 - .5 * Math.sin(TAU * i / names.length)])), K: kruskal(names.length, E0) };
  },
  draw(g, E) {
    const { names, pos, K } = E.st, R = E.R, gw = R.w * .68, pad = 60, X = i => [R.x + pad + pos[i][0] * (gw - 2 * pad), R.y + pad + 20 + pos[i][1] * (R.h - 2 * pad - 90)], n = K.steps.length, C = clock(E, n, 1.2, clamp(6.6 / n, .35, .9));
    K.steps.forEach((s, i) => {
      const a = X(s.e[0]), b = X(s.e[1]), seen = C.q > 0 && i <= C.i, f = i < C.i || C.done ? 1 : C.f, now = i === C.i && !C.done && C.q > 0;
      line(g, ...a, ...b, tint(GREY, seen && !s.take ? .35 : .7), 3, { u: E.p(.2), dash: seen && !s.take && f > .6 ? [8, 10] : undefined });
      if (seen && s.take) line(g, ...a, lerp(a[0], b[0], f), lerp(a[1], b[1], f), P.green, 9);
      if (seen && !s.take && now) line(g, ...a, lerp(a[0], b[0], f), lerp(a[1], b[1], f), P.coral, 6);
    });
    K.steps.forEach(s => { const a = X(s.e[0]), b = X(s.e[1]), m = [lerp(a[0], b[0], .42), lerp(a[1], b[1], .42)]; fade(g, E.p(.4), () => { disc(g, m[0], m[1], 24, PAPER, tint(GREY, .5), 2); W(g, nice(s.e[2]), m[0], m[1], { size: 28, weight: 600, halo: false }); }); });
    names.forEach((s, i) => { const p = X(i); disc(g, p[0], p[1], 36 * eo(E.p(0)), PAPER, INK, 3.5); W(g, s, p[0], p[1], { size: 30, weight: 600, halo: false }); });
    const lx = R.x + gw + 40, rh = Math.min(50, (R.h - 130) / n);
    K.steps.forEach((s, i) => { const y = R.y + 82 + i * rh, seen = C.q > 0 && i <= C.i, col = !seen ? MUTE : s.take ? P.green : P.coral; W(g, `${names[s.e[0]]}–${names[s.e[1]]}   ${nice(s.e[2])}`, lx, y, { size: Math.min(30, rh * .65), color: col, weight: seen ? 600 : 400, align: 'left', u: E.p(.5 + i * .04) }); if (seen) W(g, s.take ? 'join' : 'loop', lx + 190, y, { size: Math.min(26, rh * .6), color: col, align: 'left', u: i < C.i ? 1 : C.f }); });
    const now = C.q > 0 ? K.steps[C.i].total : 0;
    W(g, C.done && K.whole ? `every point joined: total ${nice(K.total)}` : `total so far: ${nice(now)}`, R.x + gw / 2, R.y + R.h - 16, { size: 36, weight: 600, color: C.done ? P.green : INK, u: E.p(1) });
  },
});

/* ---------- one network, forward then backward, with real numbers ---------- */
export function backpropRun(x, target, rate, w = [[.15, .2], [.25, .3]], v = [.4, .45], b = [.35, .6]) {
  const sig = z => 1 / (1 + Math.exp(-z)), fwd = (w, v) => { const h = w.map(r => sig(r[0] * x[0] + r[1] * x[1] + b[0])), y = sig(v[0] * h[0] + v[1] * h[1] + b[1]); return { h, y, loss: (y - target) ** 2 / 2 }; };
  const a = fwd(w, v), dy = (a.y - target) * a.y * (1 - a.y), gv = a.h.map(h => dy * h), dh = a.h.map((h, i) => dy * v[i] * h * (1 - h)), gw = dh.map(d => x.map(z => d * z));
  const v2 = v.map((z, i) => z - rate * gv[i]), w2 = w.map((r, i) => r.map((z, j) => z - rate * gw[i][j]));
  return { x, target, rate, w, v, b, a, dy, gv, dh, gw, v2, w2, after: fwd(w2, v2) };
}
const f3 = v => String(+v.toFixed(3)), f4 = v => v.toFixed(4);
scene('backprop', {
  span: 12, wide: true, as: ['backpropagation', 'forwardpass', 'backwardpass'], sig: 'backprop 0.05 0.1; target 0.9; rate 0.5      (two inputs, two hidden, one output: forward, error, then every weight corrected)', words: ['backpropagation', 'back propagation', 'backward pass', 'forward pass', 'chain rule in a network'],
  read(raw) { const x = nums(String(raw).replace(/(target|rate).*$/i, '')), t = /target\D*(-?[\d.]+)/i.exec(raw), r = /rate\D*(-?[\d.]+)/i.exec(raw); return { B: backpropRun([x[0] ?? 1, x[1] ?? .5], t ? +t[1] : .2, r ? +r[1] : 2) }; },
  draw(g, E) {
    const B = E.st.B, R = E.R, gw = R.w * .72, X = l => R.x + 90 + l * (gw - 190) / 2, cy = R.y + R.h * .46, gap = Math.min(190, R.h * .27), N = [[X(0), cy - gap], [X(0), cy + gap], [X(1), cy - gap], [X(1), cy + gap], [X(2), cy]], r = 58;
    const fw1 = clock(E, 1, 1.2, 1.4), fw2 = clock(E, 1, 2.8, 1.4), err = E.p(4.3), bw2 = clock(E, 1, 5.2, 1.6), bw1 = clock(E, 1, 7, 1.6), up = clock(E, 1, 8.9, 1.4), re = E.p(10.4);
    const edges = [0, 1].flatMap(i => [0, 1].map(j => ({ a: N[j], b: N[2 + i], w: B.w[i][j], w2: B.w2[i][j], g: B.gw[i][j], fw: fw1, bw: bw1, at: j === i ? .34 : .22 }))).concat([0, 1].map(i => ({ a: N[2 + i], b: N[4], w: B.v[i], w2: B.v2[i], g: B.gv[i], fw: fw2, bw: bw2, at: .5 })));
    for (const e of edges) { const dx = e.b[0] - e.a[0], dy = e.b[1] - e.a[1], L = Math.hypot(dx, dy), p = [e.a[0] + dx / L * r, e.a[1] + dy / L * r], q = [e.b[0] - dx / L * r, e.b[1] - dy / L * r]; line(g, ...p, ...q, tint(GREY, .7), 3, { u: E.p(.3) });
      for (const [c, col, back] of [[e.fw, P.blue, false], [e.bw, P.coral, true]]) if (c.q > 0 && !c.done) { const u = back ? 1 - c.f : c.f; disc(g, lerp(p[0], q[0], u), lerp(p[1], q[1], u), 11, col); } }
    for (const e of edges) { const x = lerp(e.a[0], e.b[0], e.at), y = lerp(e.a[1], e.b[1], e.at), gr = e.bw.done, nw = up.f > .5 && up.q > 0; fade(g, E.p(.6), () => { box(g, x - 56, y - 22, 112, 44, PAPER, nw ? P.green : tint(GREY, .6), 10, 2); W(g, f3(nw ? e.w2 : e.w), x, y, { size: 28, color: nw ? P.green : INK, weight: 600, halo: false }); });
      if (gr && up.q < 1) fade(g, 1 - up.f, () => { W(g, `∂ ${f4(e.g)}`, x, y + 42, { size: 24, color: P.coral }); }); }
    const vals = [[B.x[0], E.p(.4), 'x₁'], [B.x[1], E.p(.5), 'x₂'], [re > 0 ? B.after.h[0] : B.a.h[0], fw1.done ? 1 : 0, 'h₁'], [re > 0 ? B.after.h[1] : B.a.h[1], fw1.done ? 1 : 0, 'h₂'], [re > 0 ? B.after.y : B.a.y, fw2.done ? 1 : 0, 'out']];
    N.forEach((p, i) => { const [v, u, l] = vals[i], col = i === 4 ? P.violet : i > 1 ? P.blue : INK; disc(g, p[0], p[1], r * eo(E.p(0)), PAPER, col, 3.5); if (u > 0) W(g, f3(v), p[0], p[1], { size: 32, weight: 600, color: col, halo: false, u }); W(g, l, p[0], p[1] - r - 24, { size: 28, color: MUTE, u: E.p(.3) }); });
    const sx = R.x + gw + 20, sw = R.w - gw - 20, mx = sx + sw / 2, row = (s, y, o) => W(g, s, mx, y, { size: Math.min(30, sw / 13), ...o });
    const top = cy - gap - 50;
    row(`target ${f3(B.target)}`, top, { color: MUTE, u: E.p(.6) });
    if (err > 0) { row('error  ½ (out − target)²', top + 70, { color: MUTE, u: err }); row(f4(B.a.loss), top + 120, { weight: 700, size: 46, color: P.coral, u: err }); }
    if (bw2.q > 0) row(`blame at out: ${f4(B.dy)}`, top + 200, { color: P.coral, u: bw2.f });
    if (up.q > 0) row(`new = old − ${f3(B.rate)} × ∂`, top + 270, { color: P.green, weight: 600, u: up.f });
    if (re > 0) { row('error now', top + 340, { color: MUTE, u: re }); row(f4(B.after.loss), top + 390, { weight: 700, size: 46, color: P.green, u: re }); }
    W(g, fw2.q < 1 ? 'forward: each neuron adds its weighted inputs, then squashes' : bw1.q < 1 ? 'backward: the error’s slope flows back, one link at a time' : 'every weight steps a little downhill', R.x + gw / 2, R.y + R.h - 14, { size: 30, color: MUTE, u: E.p(1) });
  },
});

/* ---------- paging: a virtual address becomes a physical one ---------- */
export function translate(addr, size, table) { const page = Math.floor(addr / size), off = addr % size, frame = table[page]; return { page, off, frame, phys: frame === undefined || frame === null ? null : frame * size + off }; }
scene('paging', {
  span: 9, wide: true, as: ['pagetable', 'virtualmemory', 'addresstranslation'], sig: 'paging 8300      (or: paging 8300; size 4096; 0:5 1:2 2:7 3:- ; page number and offset, the table, the frame)', words: ['paging', 'page table', 'virtual memory', 'virtual address', 'page fault'],
  read(raw) {
    const s = /size\D*(\d+)/i.exec(raw), size = s ? +s[1] : 4096, pairs = [...String(raw).matchAll(/(\d+)\s*:\s*(\d+|-)/g)];
    const table = pairs.length ? [] : [5, 2, 7, null, 0, 3]; pairs.forEach(m => { if (+m[1] < 8) table[+m[1]] = m[2] === '-' ? null : +m[2]; });
    for (let i = 0; i < table.length; i++) if (table[i] === undefined) table[i] = null;
    const a = nums(String(raw).replace(/size\D*\d+/i, '').replace(/\d+\s*:\s*(\d+|-)/g, ''))[0], addr = clamp(Math.round(a ?? 8300), 0, size * table.length - 1);
    const t = translate(addr, size, table), used = new Set(table.filter(f => f !== null)); let free = 0; while (used.has(free)) free++;
    return { size, table, addr, t, fault: t.frame === null, free, frames: Math.max(8, free + 1, ...table.map(f => (f ?? 0) + 1)) };
  },
  draw(g, E) {
    const { size, table, addr, t, fault, free, frames } = E.st, R = E.R, frame = fault ? free : t.frame, n = table.length, top = R.y + 150, rh = Math.min(64, (R.h - 290) / Math.max(n, frames)), tx = R.x + R.w * .37, tw = R.w * .2, fx = R.x + R.w * .76, fw = R.w * .2;
    const s1 = clock(E, 1, 1, 1.2), s2 = clock(E, 1, 2.6, 1.2), s3 = clock(E, 1, fault ? 5.2 : 4, 1.4), s4 = E.p(fault ? 6.8 : 5.6), flt = fault ? E.p(3.8) : 0, loaded = fault && E.p(4.4) > .5;
    const ax = R.x + R.w * .14, pw = 130, ow = 170;
    W(g, String(addr), ax, R.y + 74, { size: 46, weight: 700, u: E.p(.2) });
    const py = top + rh * t.page + rh / 2, sx = ax;
    if (s1.q > 0) { const x = lerp(ax - 40, sx - ow / 2 - 8, s1.f), y = lerp(R.y + 74, top + 40, s1.f); fade(g, s1.f, () => { box(g, x - pw / 2 + 20, y - 30, pw - 20, 60, tint(P.blue, .1), P.blue); W(g, String(t.page), x + 10, y, { size: 34, weight: 700, color: P.blue, halo: false }); const ox = lerp(ax + 40, sx + 70, s1.f); box(g, ox - ow / 2 + 10, y - 30, ow - 20, 60, tint(P.coral, .1), P.coral); W(g, String(t.off), ox, y, { size: 34, weight: 700, color: P.coral, halo: false }); }); W(g, `${addr} = ${t.page} × ${size} + ${t.off}`, ax, R.y + 122, { size: 28, color: MUTE, u: E.p(2.2) }); }
    table.forEach((f, i) => { const y = top + rh * i, hit = i === t.page && s2.done, v = i === t.page && loaded ? free : f; fade(g, E.p(.3 + i * .04), () => { box(g, tx, y + 3, tw, rh - 6, hit ? tint(flt && !loaded ? P.coral : P.green, .16) : '#F6F6F8', hit ? (flt && !loaded ? P.coral : P.green) : null, 8); W(g, String(i), tx + tw * .25, y + rh / 2, { size: 28, color: MUTE, halo: false }); W(g, v === null ? '—' : String(v), tx + tw * .7, y + rh / 2, { size: v === null ? 24 : 30, weight: 600, color: v === null ? MUTE : INK, halo: false }); }); });
    if (s2.q > 0) { const px = sx - ow / 2 + 2, yb = Math.max(top + 100, py), mx = (sx + 145 + tx) / 2, way = yb === py ? [[px, top + 74], [px, py]] : [[px, top + 74], [px, yb], [mx, yb], [mx, py]], last = way[way.length - 1]; polyline(g, way, P.blue, 4, { u: clamp(s2.f / .7) }); if (s2.f > .7) arrow(g, last[0], py, tx - 12, py, P.blue, 4, { u: clamp((s2.f - .7) / .3) }); }
    for (let f = 0; f < frames; f++) { const y = top + rh * f, hit = f === frame && s3.done, owner = table.indexOf(f), has = owner >= 0 ? owner : loaded && f === free ? t.page : -1; fade(g, E.p(.4 + f * .03), () => { box(g, fx, y + 2, fw, rh - 4, hit ? tint(P.green, .2) : has >= 0 ? tint(P.blue, .08) : PAPER, hit ? P.green : tint(GREY, .6), 6, hit ? 3 : 1.5); W(g, String(f), fx - 16, y + rh / 2, { size: 24, color: MUTE, align: 'right' }); if (has >= 0) W(g, String(has), fx + fw / 2, y + rh / 2, { size: 26, halo: false }); }); }
    if (s3.q > 0) arrow(g, tx + tw + 8, py, fx - 36, top + rh * frame + rh / 2, P.green, 4, { u: s3.f });
    named(g, E, [['virtual address', ax - 110, R.y + 40, 220, 70], ['page table: page number → frame number', tx - 8, top - 8, tw + 16, rh * n + 16], ['physical memory, in frames', fx - 46, top - 8, fw + 54, rh * frames + 16]], R.y + R.h - 26, .3);
    if (flt > 0) W(g, `page fault: not in memory, so fetch it from disk into free frame ${free}`, R.x + R.w / 2, R.y + R.h - 76, { size: 30, color: P.coral, weight: 600, u: flt });
    if (s4 > 0) W(g, `physical = frame ${frame} × ${size} + ${t.off} = ${frame * size + t.off}`, R.x + R.w / 2, R.y + R.h - 26, { size: 38, weight: 700, color: P.green, u: s4 });
  },
});

/* ---------- TCP: three-way handshake, then data and its receipt ---------- */
scene('tcp', {
  span: 10, wide: true, as: ['tcphandshake', 'threewayhandshake', 'synack', 'sequencenumbers'], sig: 'tcp 1000 5000; send 200      (first numbers of client and server, then bytes sent; add "lost" for a resend)', words: ['tcp', 'three-way handshake', 'three way handshake', 'syn ack', 'sequence number'],
  read(raw) { const s = /send\D*(\d+)/i.exec(raw), n = nums(String(raw).replace(/send\D*\d+/i, '')); return { x: Math.round(n[0] ?? 1000), y: Math.round(n[1] ?? 5000), len: s ? +s[1] : 200, lost: /lost|drop|resend|loss/i.test(raw) }; },
  draw(g, E) {
    const { x, y, len, lost } = E.st, R = E.R, ax = R.x + R.w * .26, bx = R.x + R.w * .74, top = R.y + 92, M = [[0, 'SYN', `seq ${x}`, P.blue], [1, 'SYN + ACK', `seq ${y}, ack ${x + 1}`, P.violet], [0, 'ACK', `seq ${x + 1}, ack ${y + 1}`, P.blue], [0, `data, ${len} bytes`, `seq ${x + 1}`, P.green]];
    if (lost) M.push([0, 'no reply: send again', `seq ${x + 1}`, P.green]); M.push([1, 'ACK', `ack ${x + 1 + len}`, P.violet]);
    const step = (R.h - 170) / (M.length + .6), slope = step * .62;
    [[ax, 'client'], [bx, 'server']].forEach(([px, s]) => { box(g, px - 80, R.y + 6, 160, 52, '#F6F6F8', INK, 10, 2.5); W(g, s === 'client' ? 'A' : 'B', px, R.y + 32, { size: 32, weight: 600, halo: false, u: E.p(0) }); line(g, px, R.y + 58, px, R.y + R.h - 46, tint(GREY, .9), 3, { u: E.p(.1, 1) }); });
    named(g, E, [['A is the client: it opens the connection', ax - 90, R.y, 180, 64], ['B is the server: it was waiting', bx - 90, R.y, 180, 64]], R.y + R.h - 16, .2, 1.6);
    M.forEach(([dir, name, nums_, col], i) => {
      const gone = lost && i === 3, c = clock(E, 1, 1.1 + i * 1.25, 1); if (c.q <= 0) return; const a = [dir ? bx : ax, top + i * step], b = [dir ? ax : bx, a[1] + slope], f = c.f * (gone ? .82 : 1), tip = [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
      arrow(g, a[0], a[1], tip[0], tip[1], gone ? P.coral : col, 4.5);
      if (gone && c.done) { line(g, tip[0] - 16, tip[1] - 16, tip[0] + 16, tip[1] + 16, P.coral, 6); line(g, tip[0] - 16, tip[1] + 16, tip[0] + 16, tip[1] - 16, P.coral, 6); }
      const ang = Math.atan2(slope, b[0] - a[0]), tilt = dir ? ang - PI : ang; g.save(); g.translate((a[0] + b[0]) / 2, a[1] + slope / 2); g.rotate(tilt); W(g, `${name}   ${nums_}`, 0, -22, { size: 28, color: gone ? P.coral : col, weight: 600, u: c.f }); g.restore();
    });
    const state = (s, i, px, side, col = MUTE) => W(g, s, px + side * 24, top + i * step, { size: 26, color: col, align: side < 0 ? 'right' : 'left', u: E.p(1.1 + i * 1.25) });
    state('SYN-SENT', 0, ax, -1); state('SYN-RECEIVED', .62, bx, 1); state('ESTABLISHED', 2, ax, -1, P.green); if (E.t > 4.6) W(g, 'ESTABLISHED', bx + 24, top + 2 * step + slope, { size: 26, color: P.green, align: 'left', u: E.p(4.6) });
  },
});

/* ---------- a database join, row by row ---------- */
const sheet = s => { const m = /^\s*([^:]+):\s*(.+)$/.exec(s); if (!m) return null; const rows = m[2].split(/\s*,\s*/).map(r => r.trim().split(/\s+/)).filter(r => r.length > 1).map(r => [r[0], r.slice(1).join(' ')]); return rows.length ? { name: m[1].replace(/^(left\s+)?join\s+/i, '').trim(), rows: rows.slice(0, 7) } : null; };
export const joinRows = (A, B, left) => A.flatMap((a, i) => { const m = B.map((b, j) => [b, j]).filter(([b]) => b[0] === a[0]); return m.length ? m.map(([b, j]) => ({ i, j, row: [a[0], a[1], b[1]] })) : left ? [{ i, j: -1, row: [a[0], a[1], 'NULL'] }] : []; });
scene('dbjoin', {
  span: 10, wide: true, as: ['sqljoin', 'innerjoin', 'leftjoin', 'tablejoin'], sig: 'dbjoin Students: 1 Ana, 2 Ben, 3 Cy | Marks: 1 90, 3 72, 1 85      (add "left" to keep rows with no match)', words: ['inner join', 'left join', 'sql join', 'foreign key', 'join two tables'],
  read(raw) { const p = String(raw).split(/\s*[|;]\s*/).map(sheet).filter(Boolean), left = /\bleft\b/i.test(raw); const [A, B] = p.length > 1 ? p : [sheet('Students: 1 Ana, 2 Ben, 3 Cy, 4 Dev'), sheet('Marks: 1 90, 3 72, 1 85, 4 64')]; return { A, B, left, J: joinRows(A.rows, B.rows, left).slice(0, 9) }; },
  draw(g, E) {
    const { A, B, left, J } = E.st, R = E.R, cw = Math.min(170, R.w * .11), rh = Math.min(58, (R.h - 170) / Math.max(A.rows.length, B.rows.length, J.length)), top = R.y + 110, ax = R.x + 20, bx = ax + cw * 2 + R.w * .09, ox = R.x + R.w - cw * 3 - 10, C = clock(E, J.length, 1.2, clamp(7 / (J.length || 1), .7, 1.3)), cur = C.q > 0 && !C.done ? J[C.i] : null;
    const table = (x, name, head, rows, hi, col) => { W(g, name, x + cw * head.length / 2, top - 76, { size: 32, weight: 600, color: col, u: E.p(0) }); head.forEach((h, k) => W(g, h, x + cw * (k + .5), top - 24, { size: 26, color: MUTE, u: E.p(.1) })); line(g, x, top - 4, x + cw * head.length, top - 4, INK, 2.5, { u: E.p(.1) }); rows.forEach((r, i) => fade(g, E.p(.2 + i * .05), () => { if (hi === i) box(g, x, top + rh * i + 3, cw * head.length, rh - 6, tint(col, .18), col, 8); r.forEach((v, k) => W(g, v, x + cw * (k + .5), top + rh * i + rh / 2, { size: Math.min(30, rh * .55), weight: k ? 400 : 700, color: v === 'NULL' ? MUTE : INK, halo: false })); })); };
    table(ax, A.name, ['id', 'name'], A.rows, cur ? cur.i : -1, P.blue); table(bx, B.name, ['id', 'value'], B.rows, cur ? cur.j : -1, P.violet);
    table(ox, left ? 'left join' : 'joined', ['id', 'name', 'value'], [], -1, P.green);
    J.forEach((r, k) => { if (C.q <= 0 || k > C.i) return; const u = k < C.i || C.done ? 1 : C.f, y = top + rh * k + rh / 2; r.row.forEach((v, c) => { const from = c < 2 ? [ax + cw * (c + .5), top + rh * r.i + rh / 2] : r.j >= 0 ? [bx + cw * 1.5, top + rh * r.j + rh / 2] : [ox + cw * 2.5, y], to = [ox + cw * (c + .5), y]; W(g, v, lerp(from[0], to[0], u), lerp(from[1], to[1], u), { size: Math.min(30, rh * .55), weight: c ? 400 : 700, color: v === 'NULL' ? P.coral : u < 1 ? P.green : INK }); }); });
    if (cur && cur.j >= 0) link2(g, [ax + cw * 2 + 4, top + rh * cur.i + rh / 2], [bx - 4, top + rh * cur.j + rh / 2], P.green, C.f);
    W(g, C.done ? (left ? 'every row on the left is kept; a missing partner becomes NULL' : 'only rows whose id appears in both tables') : 'match rows with the same id', R.x + R.w / 2, R.y + R.h - 16, { size: 30, color: MUTE, u: E.p(.8) });
  },
});
const link2 = (g, a, b, col, u) => { const n = 24, pts = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t * t * (3 - 2 * t))]; }); polyline(g, pts, col, 4, { u }); };

/* ---------- a ripple-carry adder, gate by gate ---------- */
export function addBits(a, b) {
  const n = Math.max(a.length, b.length), A = a.padStart(n, '0'), B = b.padStart(n, '0'), S = []; let c = 0;
  for (let i = n - 1; i >= 0; i--) { const x = +A[i], y = +B[i], p = x ^ y, g1 = x & y, t = p & c, sum = p ^ c, out = g1 | t; S.push({ x, y, c, p, g: g1, t, sum, out }); c = out; }
  return { n, A, B, S, result: (c ? '1' : '') + S.map(z => z.sum).reverse().join('') };
}
/* gate outlines, drawn to the standard shapes; x,y is the left middle, output at x + 92 */
function gate(g, kind, x, y, on) {
  const h = 70; g.save(); g.lineWidth = 3.5; g.strokeStyle = INK; g.fillStyle = on ? tint(P.violet, .18) : PAPER; g.lineJoin = 'round'; g.beginPath();
  if (kind === 'AND') { g.moveTo(x, y - h / 2); g.lineTo(x + 57, y - h / 2); g.arc(x + 57, y, h / 2, -PI / 2, PI / 2); g.lineTo(x, y + h / 2); g.closePath(); }
  else { g.moveTo(x, y - h / 2); g.quadraticCurveTo(x + 62, y - h / 2, x + 92, y); g.quadraticCurveTo(x + 62, y + h / 2, x, y + h / 2); g.quadraticCurveTo(x + 26, y, x, y - h / 2); }
  g.fill(); g.stroke(); if (kind === 'XOR') { g.beginPath(); g.moveTo(x - 13, y + h / 2); g.quadraticCurveTo(x + 13, y, x - 13, y - h / 2); g.stroke(); }
  g.restore(); W(g, kind, x + (kind === 'AND' ? 40 : 46), y, { size: 22, weight: 600, halo: false });
}
scene('fulladder', {
  span: 12, wide: true, as: ['halfadder', 'rippleadder', 'addercircuit', 'adder'], sig: 'fulladder 1011 0110      (the gates of one adder, then the carry rippling through four of them)', words: ['full adder', 'half adder', 'adder circuit', 'ripple carry', 'ripple-carry'],
  read(raw) { const m = String(raw).match(/\b[01]{1,6}\b/g) || [], [a, b] = m.length > 1 ? m : ['1011', '0110']; return { R: addBits(a, b) }; },
  draw(g, E) {
    const { n, A, B, S, result } = E.st.R, R = E.R, dt = clamp(8.4 / n, 1.2, 2.6), C = clock(E, n, 1.4, dt), k = C.q > 0 ? C.i : 0, z = S[k], f = C.q <= 0 ? 0 : C.done ? 1 : clamp((C.q - C.i) * 1.5);
    const W0 = 960, H0 = 400, s = Math.min(R.w / W0, (R.h * .64) / H0); g.save(); g.translate(R.x + (R.w - W0 * s) / 2, R.y + 6); g.scale(s, s);
    const wire = (pts, v, from, to) => { polyline(g, pts, tint(GREY, .8), 3.5, { u: E.p(.2) }); if (v && f > from) polyline(g, pts, P.violet, 6, { u: clamp((f - from) / (to - from)) }); };
    const node = (x, y, v, from) => disc(g, x, y, 6, v && f > from ? P.violet : GREY);
    /* inputs a, b, carry in */
    wire([[60, 70], [240, 70]], z.x, 0, .2); wire([[60, 130], [240, 130]], z.y, 0, .2); wire([[150, 70], [150, 270], [478, 270]], z.x, .1, .45); wire([[190, 130], [190, 320], [478, 320]], z.y, .1, .45); node(150, 70, z.x, .1); node(190, 130, z.y, .1);
    wire([[342, 100], [420, 100], [420, 82], [494, 82]], z.p, .3, .55); wire([[420, 100], [420, 180], [478, 180]], z.p, .35, .6); node(420, 100, z.p, .35);
    wire([[60, 372], [392, 372], [392, 130], [494, 130]], z.c, .2, .55); wire([[392, 215], [478, 215]], z.c, .3, .55); node(392, 215, z.c, .3);
    wire([[592, 106], [760, 106], [900, 106]], z.sum, .65, .85); wire([[570, 198], [640, 198], [640, 254], [709, 254]], z.t, .6, .75); wire([[570, 295], [640, 295], [640, 290], [709, 290]], z.g, .5, .75); wire([[792, 272], [900, 272]], z.out, .8, 1);
    gate(g, 'XOR', 250, 100, z.p && f > .25); gate(g, 'XOR', 500, 106, z.sum && f > .6); gate(g, 'AND', 478, 198, z.t && f > .6); gate(g, 'AND', 478, 295, z.g && f > .5); gate(g, 'OR', 700, 272, z.out && f > .8);
    for (const [y, l, v] of [[70, 'a', z.x], [130, 'b', z.y], [372, 'c', z.c]]) { W(g, l, 40, y, { size: 28, color: MUTE, align: 'right' }); W(g, String(v), 80, y - 22, { size: 30, weight: 700, color: v ? P.violet : GREY }); }
    W(g, 's', 915, 106, { size: 30, color: MUTE, align: 'left' }); W(g, 'c′', 915, 272, { size: 30, color: MUTE, align: 'left' }); if (f > .85) W(g, String(z.sum), 860, 80, { size: 34, weight: 700, color: P.violet }); if (f >= 1) W(g, String(z.out), 860, 246, { size: 34, weight: 700, color: P.coral });
    g.restore();
    const part = (label, x, y, w, h) => [label, R.x + (R.w - W0 * s) / 2 + x * s, R.y + 6 + y * s, w * s, h * s];
    named(g, E, [part('a and b: the two bits to add', 6, 24, 100, 134), part('c: the carry coming in', 6, 326, 100, 70), part('s: the sum bit', 830, 60, 110, 70), part('c′: the carry going out', 830, 222, 110, 76)], R.y + R.h - 14, .2);
    /* the whole sum underneath, one column per adder */
    const cw = Math.min(90, R.w / (n + 4)), x0 = R.x + R.w / 2 - cw * (n + 1) / 2, y0 = R.y + R.h - 170;
    W(g, 'a', x0 - 30, y0, { size: 28, color: MUTE, u: E.p(.4) }); W(g, 'b', x0 - 30, y0 + 46, { size: 28, color: MUTE, u: E.p(.4) }); line(g, x0, y0 + 76, x0 + cw * (n + 1), y0 + 76, INK, 3, { u: E.p(.5) });
    for (let i = 0; i < n; i++) { const col = n - i, x = x0 + cw * (col + .5), here = C.q > 0 && !C.done && i === k; if (here) box(g, x - cw * .44, y0 - 28, cw * .88, 150, tint(P.violet, .1), P.violet, 10, 2); W(g, A[n - 1 - i], x, y0, { size: 38, u: E.p(.4) }); W(g, B[n - 1 - i], x, y0 + 46, { size: 38, u: E.p(.4) }); if (i < k || (i === k && f > .85) || C.done) W(g, String(S[i].sum), x, y0 + 108, { size: 40, weight: 700, color: P.violet }); if (i > 0 && (i <= k || C.done)) W(g, String(S[i].c), x, y0 - 46, { size: 26, color: P.coral, weight: 700 }); }
    if (C.done && result.length > n) W(g, '1', x0 + cw * .5, y0 + 108, { size: 40, weight: 700, color: P.coral });
    if (C.done) W(g, `${A} + ${B} = ${result}      (${parseInt(A, 2)} + ${parseInt(B, 2)} = ${parseInt(result, 2)})`, R.x + R.w / 2, R.y + R.h - 14, { size: 32, weight: 600 });
  },
});

/* ---------- meshing gears with involute teeth ---------- */
export const inv = a => Math.tan(a) - a;
/* outline of an involute gear of z teeth, module m, pressure angle al; tooth 0 centred on angle 0 */
export function gearPts(z, m, al = 20 * PI / 180) {
  const r = m * z / 2, rb = r * Math.cos(al), ra = r + m, rf = r - 1.25 * m, half = PI / (2 * z), th = R => half + inv(al) - inv(Math.acos(Math.min(1, rb / R))), from = Math.max(rb, rf), pts = [];
  for (let k = 0; k < z; k++) {
    const c = TAU * k / z, at = (R, a) => pts.push([R * Math.cos(c + a), R * Math.sin(c + a)]);
    if (rf < rb) at(rf, -th(from));
    for (let i = 0; i <= 8; i++) { const R = from + (ra - from) * i / 8; at(R, -th(R)); }
    for (let i = 8; i >= 0; i--) { const R = from + (ra - from) * i / 8; at(R, th(R)); }
    if (rf < rb) at(rf, th(from));
    for (let i = 1; i < 6; i++) at(rf, lerp(th(from), TAU / z - th(from), i / 6));
  }
  return pts;
}
scene('involute', {
  span: 12, wide: true, as: ['involutegear', 'gearmesh', 'gearteeth', 'lineofaction', 'gearpair'], sig: 'involute 18 30      (two meshing gears with true involute teeth; contact runs along the line of action)', words: ['involute', 'pressure angle', 'line of action', 'gear teeth', 'pitch circle'],
  read(raw) { const n = nums(raw); return { z1: clamp(Math.round(n[0] || 18), 12, 60), z2: clamp(Math.round(n[1] || 30), 12, 72) }; },
  draw(g, E) {
    const { z1, z2 } = E.st, R = E.R, al = 20 * PI / 180, m = Math.min((R.w - 40) / (z1 + z2 + 4), (R.h - 130) / (Math.max(z1, z2) + 2)), r1 = m * z1 / 2, r2 = m * z2 / 2, C = r1 + r2;
    const P1 = [R.x + (R.w - m * (z1 + z2 + 2) * 1) / 2 + r1 + m, R.y + (R.h - 100) / 2 + 4], P2 = [P1[0] + C, P1[1]], th1 = Math.max(0, E.t - 1.2) * .22 * 18 / z1, th2 = PI - PI / z2 - th1 * z1 / z2, u = E.p(0, .8);
    const O = E.memo('pts' + Math.round(m * 100), () => [gearPts(z1, m, al), gearPts(z2, m, al)]);
    [[P1, O[0], th1, P.blue, r1], [P2, O[1], th2, P.violet, r2]].forEach(([c, pts, a, col, r]) => { fade(g, u, () => { g.save(); g.translate(c[0], c[1]); g.rotate(a); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = tint(col, .14); g.fill(); g.strokeStyle = col; g.lineWidth = 2.5; g.stroke(); disc(g, 0, 0, Math.max(8, r * .12), PAPER, col); line(g, r * .22, 0, r * .55, 0, col, 5); g.restore(); });
      g.save(); g.setLineDash([9, 9]); g.strokeStyle = tint(col, .75); g.lineWidth = 2; g.beginPath(); g.arc(c[0], c[1], r, 0, TAU * E.p(1.4, 1)); g.stroke(); g.restore(); });
    /* the line of action touches both base circles and passes through the pitch point */
    const rb1 = r1 * Math.cos(al), rb2 = r2 * Math.cos(al), T1 = [P1[0] + rb1 * Math.cos(al), P1[1] - rb1 * Math.sin(al)], d = [Math.sin(al), Math.cos(al)], L = C * Math.sin(al), s0 = L - Math.sqrt((r2 + m) ** 2 - rb2 ** 2), s1 = Math.sqrt((r1 + m) ** 2 - rb1 ** 2), at = s => [T1[0] + d[0] * s, T1[1] + d[1] * s], la = E.p(2.6, .8);
    if (la > 0) { line(g, ...at(0), ...at(L * la), P.coral, 2.5); line(g, ...at(s0), ...at(lerp(s0, s1, la)), P.coral, 6); }
    const step = TAU * rb1 / z1, sp = rb1 * (th1 + PI / (2 * z1) + Math.tan(al));
    if (E.t > 3.4) for (let k = Math.ceil((s0 - sp) / step); sp + k * step <= s1; k++) disc(g, ...at(sp + k * step), Math.max(7, m * .22), P.coral, PAPER, 2.5);
    fade(g, E.p(1.6), () => disc(g, P1[0] + r1, P1[1], 6, INK));
    const by = R.y + R.h - 58, eps = (s1 - s0) / step;
    W(g, `${z1} teeth`, P1[0], by, { size: 32, weight: 600, color: P.blue, u }); W(g, `${z2} teeth`, P2[0], by, { size: 32, weight: 600, color: P.violet, u });
    W(g, E.t < 5.5 ? `the dashed pitch circles roll without slipping: speed ratio ${z1} : ${z2} = ${nice(z1 / z2)}` : `teeth touch only on the red line, pressure angle 20°; on average ${nice(eps)} pairs share the load`, R.x + R.w / 2, R.y + R.h - 12, { size: 30, color: MUTE, u: E.p(1.8) });
  },
});

/* ---------- operational amplifier with two resistors ---------- */
const ohm = s => { const m = /([\d.]+)\s*(k|M)?/.exec(s); return m ? +m[1] * (m[2] === 'k' ? 1e3 : m[2] === 'M' ? 1e6 : 1) : 0; };
const ohms = v => (v >= 1e6 ? nice(v / 1e6) + ' MΩ' : v >= 1e3 ? nice(v / 1e3) + ' kΩ' : nice(v) + ' Ω');
scene('opamp', {
  span: 10, wide: true, as: ['operationalamplifier', 'invertingamplifier', 'noninvertingamplifier'], sig: 'opamp 1k 10k 1 V      (Rin, Rf, input amplitude; add "non-inverting"; output clips at the ±12 V supply)', words: ['op-amp', 'op amp', 'operational amplifier', 'inverting amplifier', 'negative feedback'],
  read(raw) { const q = String(raw), v = /([\d.]+)\s*V\b/.exec(q), n = q.replace(/[\d.]+\s*V\b/g, '').match(/[\d.]+\s*[kM]?/g) || [], Ri = ohm(n[0] || '1k') || 1e3, Rf = ohm(n[1] || '10k') || 1e4, non = /non/i.test(q); return { Ri, Rf, non, vin: v ? +v[1] : .5, gain: non ? 1 + Rf / Ri : -Rf / Ri }; },
  draw(g, E) {
    const { Ri, Rf, non, vin, gain } = E.st, R = E.R, sw = R.w * .54, s = Math.min(sw / 700, R.h / 560); g.save(); g.translate(R.x, R.y + (R.h - 520 * s) / 2); g.scale(s, s);
    const w = (pts, from) => polyline(g, pts, INK, 3.5, { u: E.p(from, .5) }), res = (x, y, l, label, from) => { fade(g, E.p(from), () => { box(g, x, y - 20, l, 40, PAPER, INK, 3, 3.5); W(g, label, x + l / 2, y - 46, { size: 30, weight: 600 }); }); }, ground = (x, y) => { w([[x, y], [x, y + 30]], .4); [[26, 30], [17, 40], [8, 50]].forEach(([h, d]) => line(g, x - h, y + d, x + h, y + d, INK, 3.5, { u: E.p(.6) })); };
    const vx = 430, top = non ? 210 : 290, bot = non ? 290 : 210; /* y of the + and − inputs */
    fade(g, E.p(0), () => { g.beginPath(); g.moveTo(vx, 150); g.lineTo(vx + 190, 250); g.lineTo(vx, 350); g.closePath(); g.fillStyle = tint(P.blue, .08); g.fill(); g.lineWidth = 3.5; g.strokeStyle = INK; g.stroke(); W(g, '−', vx + 26, non ? 290 : 210, { size: 40, halo: false }); W(g, '+', vx + 26, non ? 210 : 290, { size: 40, halo: false }); });
    const minus = non ? 290 : 210, plus = non ? 210 : 290;
    w([[620, 250], [700, 250]], .3); w([[660, 250], [660, non ? 430 : 70], [560, non ? 430 : 70]], .5); res(430, non ? 430 : 70, 130, `Rf ${ohms(Rf)}`, .6); w([[430, non ? 430 : 70], [330, non ? 430 : 70], [330, minus]], .7); w([[330, minus], [vx, minus]], .7); disc(g, 660, 250, 7, INK); disc(g, 330, minus, 7, INK);
    if (!non) { w([[330, 210], [270, 210]], .7); res(140, 210, 130, `Rin ${ohms(Ri)}`, .5); w([[140, 210], [70, 210]], .3); w([[vx, 290], [380, 290], [380, 360]], .4); ground(380, 360); }
    else { w([[70, 210], [vx, 210]], .3); res(170, 290, 130, `Rin ${ohms(Ri)}`, .6); w([[300, 290], [330, 290]], .7); w([[170, 290], [120, 290], [120, 340]], .5); ground(120, 340); }
    disc(g, 70, 210, 9, P.green); disc(g, 700, 250, 9, P.coral); W(g, 'in', 62, 176, { size: 30, color: P.green, weight: 600 }); W(g, 'out', 710, 216, { size: 30, color: P.coral, weight: 600 });
    if (!non && E.t > 3) W(g, '0 V', 312, 252, { size: 24, color: MUTE, align: 'right', u: E.p(3) });
    g.restore();
    const part = (label, x, y, w, h) => [label, R.x + x * s, R.y + (R.h - 520 * s) / 2 + y * s, w * s, h * s];
    named(g, E, [part('the input signal', 30, 150, 66, 84), part('Rin and the feedback resistor Rf', 128, non ? 250 : 30, 448, non ? 210 : 208), part('the output', 672, 188, 70, 84)], R.y + R.h - 12, .4, 1.3);
    /* input and output against time */
    const px = R.x + sw + 40, pw = R.w - sw - 60, cy = R.y + R.h * .46, H = R.h * .34, sat = 12, amp = Math.abs(gain) * vin, top2 = Math.max(Math.min(amp, sat), vin) * 1.12, Y = v => cy - v / top2 * H, q = clamp((E.t - 2) / 6), wave = fn => Array.from({ length: 241 }, (_, i) => [px + pw * i / 240, Y(fn(2 * TAU * i / 240))]);
    fade(g, E.p(1.4), () => { line(g, px, cy, px + pw, cy, GREY, 2); line(g, px, cy - H - 10, px, cy + H + 10, GREY, 2); W(g, 't', px + pw, cy + 28, { size: 24, color: MUTE, align: 'right' });
      if (amp > sat) for (const v of [sat, -sat]) { line(g, px, Y(v), px + pw, Y(v), tint(P.coral, .6), 2, { dash: [8, 8] }); W(g, `${v > 0 ? '+' : '−'}12 V`, px + pw, Y(v) - (v > 0 ? 18 : -18), { size: 24, color: P.coral, align: 'right' }); } });
    if (q > 0) { polyline(g, wave(a => vin * Math.sin(a)), P.green, 4, { u: q }); polyline(g, wave(a => clamp(gain * vin * Math.sin(a), -sat, sat)), P.coral, 5, { u: q }); }
    W(g, `in ${nice(vin)} V`, px + pw * .27, R.y + 20, { size: 30, color: P.green, weight: 600, u: E.p(2) }); W(g, `out ${nice(Math.min(amp, sat))} V`, px + pw * .75, R.y + 20, { size: 30, color: P.coral, weight: 600, u: E.p(2.4) });
    W(g, non ? `gain = 1 + Rf / Rin = 1 + ${ohms(Rf)} / ${ohms(Ri)} = ${nice(gain)}` : `gain = −Rf / Rin = −${ohms(Rf)} / ${ohms(Ri)} = ${nice(gain).replace('-', '−')}`, R.x + R.w / 2, R.y + R.h - 56, { size: 36, weight: 700, u: E.p(5) });
    W(g, amp > sat ? 'asked for more than the supply can give: the tops are cut off' : non ? 'same sign as the input, and larger' : 'upside down and larger: the two resistors alone set the gain', R.x + R.w / 2, R.y + R.h - 12, { size: 28, color: MUTE, u: E.p(6) });
  },
});

/* ---------- a truss solved joint by joint ---------- */
export function solveTruss(nodes, bars, loads, pin, roller) {
  const n = nodes.length, N = bars.length + 3, M = Array.from({ length: 2 * n }, () => Array(N + 1).fill(0));
  bars.forEach(([a, b], k) => { const dx = nodes[b][0] - nodes[a][0], dy = nodes[b][1] - nodes[a][1], L = Math.hypot(dx, dy); M[2 * a][k] += dx / L; M[2 * a + 1][k] += dy / L; M[2 * b][k] -= dx / L; M[2 * b + 1][k] -= dy / L; });
  M[2 * pin][bars.length] = 1; M[2 * pin + 1][bars.length + 1] = 1; M[2 * roller + 1][bars.length + 2] = 1;
  loads.forEach(([j, P0]) => { M[2 * j + 1][N] += P0; }); /* load P0 acts downwards, y is up */
  for (let c = 0, r = 0; c < N; c++, r++) { let p = r; for (let i = r + 1; i < M.length; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i; if (Math.abs(M[p][c]) < 1e-9) return null; [M[r], M[p]] = [M[p], M[r]]; for (let i = 0; i < M.length; i++) if (i !== r && M[i][c]) { const f = M[i][c] / M[r][c]; for (let j = c; j <= N; j++) M[i][j] -= f * M[r][j]; } }
  const x = Array.from({ length: N }, (_, i) => M[i][N] / M[i][i]); return { F: x.slice(0, bars.length), R: x.slice(bars.length) };
}
/* a Warren truss of p bays; loads on the bottom joints between the supports */
export function warren(p, P0, span = 4, high = 3) {
  const nodes = [], bars = []; for (let i = 0; i <= p; i++) nodes.push([i * span, 0]); for (let i = 0; i < p; i++) nodes.push([(i + .5) * span, high]);
  for (let i = 0; i < p; i++) { const t = p + 1 + i; bars.push([i, i + 1], [i, t], [t, i + 1]); if (i) bars.push([t - 1, t]); }
  const loads = Array.from({ length: p - 1 }, (_, i) => [i + 1, P0]); return { nodes, bars, loads, span, high, p, S: solveTruss(nodes, bars, loads, 0, p) };
}
scene('truss', {
  span: 10, wide: true, as: ['trussforces', 'methodofjoints', 'bridgetruss', 'warrentruss'], sig: 'truss 4; 10 kN      (number of bays, load on each lower joint: every bar force solved, tension or compression)', words: ['truss', 'method of joints', 'tension and compression', 'member forces'],
  read(raw) { const n = nums(raw); return { T: warren(clamp(Math.round(n[0] || 4), 2, 6), n[1] || 10) }; },
  draw(g, E) {
    const { nodes, bars, loads, span, high, p, S } = E.st.T, R = E.R, k = Math.min((R.w - 240) / (p * span), (R.h - 330) / high), x0 = R.x + (R.w - p * span * k) / 2, y0 = R.y + (R.h + high * k) / 2 - 40, Q = i => [x0 + nodes[i][0] * k, y0 - nodes[i][1] * k], Fm = Math.max(...S.F.map(Math.abs)) || 1, u0 = E.p(0, .9);
    const order = bars.map((b, i) => i).sort((a, b) => Math.min(...bars[a].map(j => Math.min(nodes[j][0], p * span - nodes[j][0]))) - Math.min(...bars[b].map(j => Math.min(nodes[j][0], p * span - nodes[j][0])))), C = clock(E, bars.length, 3.4, clamp(5 / bars.length, .2, .5));
    bars.forEach(([a, b]) => line(g, ...Q(a), ...Q(b), tint(GREY, .9), 6, { u: u0 }));
    order.forEach((i, at) => { if (C.q <= 0 || at > C.i) return; const F = S.F[i], zero = Math.abs(F) < 1e-6, col = zero ? GREY : F > 0 ? P.blue : P.coral, f = at < C.i || C.done ? 1 : C.f, [a, b] = bars[i], A = Q(a), B = Q(b), mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
      line(g, ...A, ...B, fadeCol(col, f), 4 + 12 * Math.abs(F) / Fm); if (f > .5) { const s = zero ? '0' : nice(Math.abs(F), 1); box(g, mid[0] - 34, mid[1] - 19, 68, 38, PAPER, col, 9, 2); W(g, s, mid[0], mid[1], { size: 26, weight: 600, color: col, halo: false }); } });
    nodes.forEach((_, i) => disc(g, ...Q(i), 11 * eo(u0), PAPER, INK, 3.5));
    /* supports */
    for (const [j, roll] of [[0, false], [p, true]]) { const [x, y] = Q(j); fade(g, E.p(.8), () => { g.beginPath(); g.moveTo(x, y + 11); g.lineTo(x - 26, y + 52); g.lineTo(x + 26, y + 52); g.closePath(); g.fillStyle = tint(GREY, .3); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); if (roll) for (const d of [-14, 14]) disc(g, x + d, y + 62, 9, PAPER, INK, 3); line(g, x - 40, y + (roll ? 73 : 53), x + 40, y + (roll ? 73 : 53), INK, 3); }); }
    for (const [j, P0] of loads) { const [x, y] = Q(j), u = E.p(1.4, .6); if (u > 0) { arrow(g, x, y + 16, x, y + 16 + 84 * eo(u), P.violet, 6); W(g, `${nice(P0)} kN`, x, y + 128, { size: 28, color: P.violet, weight: 600, u }); } }
    for (const [j, v] of [[0, S.R[1]], [p, S.R[2]]]) { const [x, y] = Q(j), u = E.p(2.4, .6), dx = j ? 66 : -66; if (u > 0) { arrow(g, x + dx, y + 100, x + dx, y + 100 - 84 * eo(u), P.green, 6); W(g, `${nice(v, 1)} kN`, x + dx, y + 128, { size: 28, color: P.green, weight: 600, u }); } }
    W(g, C.q <= 0 ? 'the supports first: together they carry the whole load' : 'blue bars are pulled (tension); red bars are squeezed (compression); kN', R.x + R.w / 2, R.y + R.h - 16, { size: 30, color: MUTE, u: E.p(1) });
  },
});
const fadeCol = (col, f) => (f >= 1 ? col : tint(col, .25 + .75 * f));

/* ---------- gradient descent on a surface, seen from above ---------- */
const hill = (x, y) => (x * x + y - 11) ** 2 + (x + y * y - 7) ** 2, slope = (x, y) => { const a = x * x + y - 11, b = x + y * y - 7; return [4 * x * a + 2 * b, 2 * a + 4 * y * b]; };
export function descend(x, y, rate, n = 60) { const P0 = [[x, y]]; for (let i = 0; i < n; i++) { const [gx, gy] = slope(x, y); x -= rate * gx; y -= rate * gy; if (!(Math.abs(x) < 6 && Math.abs(y) < 6)) break; P0.push([x, y]); } return P0; }
function contours(levels, n = 90, e = 5) {
  const h = 2 * e / n, V = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) V.push(hill(-e + i * h, -e + j * h));
  return levels.map(L => { const segs = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], v = c.map(([a, b]) => V[b * (n + 1) + a] - L), cut = []; for (let k = 0; k < 4; k++) { const a = v[k], b = v[(k + 1) % 4]; if (a < 0 !== b < 0) { const t = a / (a - b), p = c[k], q = c[(k + 1) % 4]; cut.push([-e + (p[0] + (q[0] - p[0]) * t) * h, -e + (p[1] + (q[1] - p[1]) * t) * h]); } } for (let k = 0; k + 1 < cut.length; k += 2) segs.push([cut[k], cut[k + 1]]); } return segs; });
}
scene('valley', {
  span: 11, wide: true, as: ['gradientsteps', 'steepestdescent', 'losslandscape', 'contourdescent'], sig: 'valley 0.01      (step size: walkers go downhill on a surface with four hollows; try 0.002 or 0.022)', words: ['steepest descent', 'loss landscape', 'loss surface', 'local minimum', 'local minima'],
  read(raw) { const r = clamp(nums(raw)[0] || .01, .0005, .03); return { r, W: [[0, 0, P.blue], [-.5, 4.2, P.coral], [-4.4, -.4, P.violet], [1.2, -4.3, P.green]].map(([x, y, c]) => ({ c, P: descend(x, y, r, 40) })) }; },
  draw(g, E) {
    const { r, W: walkers } = E.st, R = E.R, S = Math.min(R.h - 20, R.w * .66), cx = R.x + S / 2 + 10, cy = R.y + R.h / 2, X = ([x, y]) => [cx + x / 10 * S, cy - y / 10 * S], levels = [2, 10, 25, 50, 90, 140, 200, 300, 450], L = E.memo('c', () => contours(levels));
    fade(g, E.p(0, 1.2), () => { box(g, cx - S / 2, cy - S / 2, S, S, '#FBFBFD', tint(GREY, .7), 8, 2); L.forEach((segs, i) => { g.beginPath(); for (const [a, b] of segs) { g.moveTo(...X(a)); g.lineTo(...X(b)); } g.strokeStyle = tint(P.blue, .62 - i * .05); g.lineWidth = i < 2 ? 3 : 2; g.stroke(); }); });
    const n = Math.max(...walkers.map(w => w.P.length - 1)), C = clock(E, n, 1.8, clamp(8 / n, .1, .5));
    walkers.forEach(w => { const m = w.P.length - 1, i = Math.min(m, C.q > 0 ? C.i : 0), j = Math.min(m, i + 1), f = C.q > 0 ? C.f : 0, at = [lerp(w.P[i][0], w.P[j][0], f), lerp(w.P[i][1], w.P[j][1], f)]; if (C.q > 0) polyline(g, [...w.P.slice(0, i + 1), at].map(X), w.c, 3.5); w.P.slice(1, i + 1).forEach(p => disc(g, ...X(p), 4, w.c)); disc(g, ...X(w.P[0]), 9, PAPER, w.c, 3.5); disc(g, ...X(at), 12 * eo(E.p(1.2)), w.c, PAPER, 3); });
    const sx = R.x + S + 60, mx = (sx + R.x + R.w) / 2;
    W(g, 'f = (x² + y − 11)² + (x + y² − 7)²', mx, R.y + 84, { size: Math.min(28, (R.x + R.w - sx) / 16), u: E.p(.8) });
    W(g, `Δ = −${r} × ∇f`, mx, R.y + 200, { size: 34, weight: 700, u: E.p(1.4) });
    walkers.forEach((w, k) => { const i = Math.min(w.P.length - 1, C.q > 0 ? (C.done ? w.P.length - 1 : C.i) : 0), [x, y] = w.P[i], h = hill(x, y); disc(g, sx + 20, R.y + 284 + k * 62, 11, w.c); W(g, `f = ${h < .01 ? '0.00' : h.toFixed(h < 10 ? 2 : 1)}`, sx + 46, R.y + 284 + k * 62, { size: 32, color: w.c, align: 'left', weight: 600, u: E.p(1.5) }); });
    W(g, C.done ? 'where you start decides which hollow' : `step ${C.q > 0 ? C.i + 1 : 0}`, mx, R.y + 284 + 4 * 62 + 20, { size: Math.min(30, (R.x + R.w - sx) / 15), color: MUTE, u: E.p(1.6) });
  },
});

/* ---------- a regular expression becomes a machine, then reads a word ---------- */
export function thompson(re) {
  let i = 0; const src = String(re).replace(/\s/g, ''), alt = () => { const a = [seq()]; while (src[i] === '|') { i++; a.push(seq()); } return a.length > 1 ? { t: '|', a } : a[0]; }, seq = () => { const a = []; while (i < src.length && src[i] !== '|' && src[i] !== ')') a.push(rep()); return a.length === 1 ? a[0] : { t: '.', a }; }, rep = () => { let x = src[i] === '(' ? (i++, (() => { const y = alt(); i++; return y; })()) : { t: 'c', c: src[i++] }; while (/[*+?]/.test(src[i] || '')) x = { t: src[i++], a: [x] }; return x; };
  const tree = alt(), N = [], E = [], node = () => N.push({ x: 0, y: 0 }) - 1, edge = (a, b, c = '', bend = 0) => E.push({ a, b, c, bend });
  /* every piece knows its width in columns and height in rows, so nothing can land on anything else */
  const size = z => { if (z.t === 'c') [z.w, z.h] = [1, 1]; else { z.a.forEach(size); if (z.t === '|') [z.w, z.h] = [Math.max(...z.a.map(q => q.w)) + 2, z.a.reduce((s, q) => s + q.h, 0)]; else if (z.t === '.') [z.w, z.h] = [z.a.reduce((s, q) => s + q.w, 0) || 1, Math.max(1, ...z.a.map(q => q.h))]; else [z.w, z.h] = [z.a[0].w + 2, z.a[0].h + (z.t === '+' ? .5 : 1)]; } return z; };
  const build = (z, from, x, y) => { const put = (dx, dy = 0) => { const n = node(); N[n] = { x: x + dx, y: y + dy }; return n; };
    if (z.t === 'c') { const to = put(1); edge(from, to, z.c); return to; }
    if (z.t === '.') { let at = from, dx = 0; if (!z.a.length) { const to = put(1); edge(from, to); return to; } for (const q of z.a) { at = build(q, at, x + dx, y); dx += q.w; } return at; }
    if (z.t === '|') { const out = put(z.w); let dy = -z.h / 2; for (const q of z.a) { const cy = dy + q.h / 2, s = put(1, cy); edge(from, s); const e = build(q, s, x + 1, y + cy); if (N[e].x < x + z.w - 1) { const e2 = put(z.w - 1, cy); edge(e, e2); edge(e2, out); } else edge(e, out); dy += q.h; } return out; }
    const s = put(1), q = z.a[0]; edge(from, s); const e = build(q, s, x + 1, y), out = put(z.w), high = q.h / 2 + .25; edge(e, out);
    if (z.t !== '?') edge(e, s, '', -high); if (z.t !== '+') edge(from, out, '', high); if (z.t === '?') edge(s, e, '', -high); return out; };
  size(tree); const start = node(), end = build(tree, start, 0, 0);
  return { N, E, start, end, w: tree.w, h: tree.h };
}
export function runNFA(M, word) {
  const close = S => { const seen = new Set(S), q = [...S]; while (q.length) { const u = q.pop(); for (const e of M.E) if (e.a === u && !e.c && !seen.has(e.b)) { seen.add(e.b); q.push(e.b); } } return seen; };
  const sets = [close([M.start])]; for (const c of word) sets.push(close(M.E.filter(e => sets.at(-1).has(e.a) && (e.c === c || e.c === '.')).map(e => e.b)));
  return { sets, ok: sets.at(-1).has(M.end) };
}
scene('regexmatch', {
  span: 10, wide: true, as: ['regularexpression', 'thompsonconstruction', 'nfa', 'patternmatching'], sig: 'regexmatch (a|b)*abb; aababb      (the pattern becomes a machine; all the places it can be are lit together)', words: ['regular expression', 'thompson construction', 'pattern matching', 'nondeterministic'],
  read(raw) { const p = String(raw).split(/\s*;\s*/), re = (p[0] || '').replace(/\s/g, ''), word = (p[1] || '').replace(/[^a-z0-9]/gi, '').slice(0, 14); const good = /^[a-z0-9.()|*+?]{1,24}$/i.test(re) && !/(^|[(|])[*+?]/.test(re) && [...re].reduce((d, c) => (d < 0 ? d : d + (c === '(') - (c === ')')), 0) === 0; const r = good ? re : '(a|b)*abb', s = good && p.length > 1 ? word : 'aababb', M = thompson(r); return { re: r, word: s, M, run: runNFA(M, s) }; },
  draw(g, E) {
    const { re, word, M, run } = E.st, R = E.R, pad = 70, kx = (R.w - 2 * pad) / Math.max(1, M.w), ky = Math.min(150, (R.h - 320) / Math.max(1.5, M.h + .5), kx * 1.3), r = Math.min(28, kx * .22, ky * .24), cy = R.y + R.h * .56, x0 = R.x + (R.w - kx * M.w) / 2, P0 = i => [x0 + M.N[i].x * kx, cy + M.N[i].y * ky];
    const C = clock(E, word.length + 1, 1.4, clamp(7 / (word.length + 1), .45, 1.1)), k = C.q <= 0 ? 0 : C.done ? word.length : C.i, on = C.q > 0 ? run.sets[k] : new Set();
    M.E.forEach(e => { const a = P0(e.a), b = P0(e.b), used = C.q > 0 && e.c && k > 0 && run.sets[k - 1].has(e.a) && (e.c === word[k - 1] || e.c === '.') && run.sets[k].has(e.b), col = used ? P.violet : e.c ? INK : tint(GREY, .95), wid = used ? 5 : e.c ? 3 : 2.2;
      if (e.bend) { const yb = cy + M.N[e.a].y * ky + e.bend * ky * 1.02, pts = Array.from({ length: 33 }, (_, j) => { const t = j / 32, u = 1 - t; return [u * u * u * a[0] + 3 * u * u * t * a[0] + 3 * u * t * t * b[0] + t * t * t * b[0], u * u * u * a[1] + (3 * u * u * t + 3 * u * t * t) * (a[1] + (yb - a[1]) * 1.333) + t * t * t * b[1]]; }); let j = pts.length - 1; while (j > 4 && Math.hypot(pts[j][0] - b[0], pts[j][1] - b[1]) < r + 4) j--; polyline(g, pts.slice(1, j), col, wid, { u: E.p(.4) }); if (E.p(.8) >= 1) arrow(g, ...pts[j - 1], ...pts[j], col, wid); }
      else { const s = trim(b, a, r), t = trim(a, b, r + 3); arrow(g, ...s, lerp(s[0], t[0], E.p(.3, .6)), lerp(s[1], t[1], E.p(.3, .6)), col, wid); }
      if (e.c) { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; W(g, e.c, mx, my - 26, { size: 34, weight: 700, color: used ? P.violet : INK, u: E.p(.6) }); } });
    M.N.forEach((_, i) => { const p = P0(i), lit = on.has(i), isEnd = i === M.end, col = isEnd ? P.green : lit ? P.violet : INK; disc(g, ...p, r * eo(E.p(0)), lit ? (isEnd ? tint(P.green, .3) : tint(P.violet, .3)) : PAPER, col, lit ? 4.5 : 2.5); if (isEnd) disc(g, ...p, r * .68 * eo(E.p(0)), 'rgba(0,0,0,0)', P.green, 2.5); });
    const s = P0(M.start); arrow(g, s[0] - r - 42, s[1], s[0] - r - 4, s[1], P.coral, 4, { u: E.p(.6) });
    W(g, `/${re}/`, R.x + R.w / 2, R.y + 30, { size: 40, weight: 600, u: E.p(0) });
    const cw = 58, wx = R.x + R.w / 2 - cw * word.length / 2;
    [...word].forEach((c, i) => { const x = wx + cw * i, seen = C.q > 0 && i < k, now = seen && i === k - 1; fade(g, E.p(.5 + i * .04), () => { box(g, x + 4, R.y + 72, cw - 8, 62, now ? tint(P.violet, .2) : '#F6F6F8', now ? P.violet : null, 10); W(g, c, x + cw / 2, R.y + 103, { size: 36, weight: 600, color: seen || C.q <= 0 ? INK : MUTE, halo: false }); }); });
    W(g, C.done ? (run.ok ? `the double ring is lit: ${word || 'the empty word'} matches` : `the double ring is dark: ${word || 'the empty word'} does not match`) : 'every lit circle is a place the machine can be right now', R.x + R.w / 2, R.y + R.h - 18, { size: 32, weight: C.done ? 700 : 400, color: C.done ? (run.ok ? P.green : P.coral) : MUTE, u: E.p(1) });
  },
});
const trim = (from, to, by) => { const dx = to[0] - from[0], dy = to[1] - from[1], L = Math.hypot(dx, dy) || 1; return [to[0] - dx / L * by, to[1] - dy / L * by]; };
