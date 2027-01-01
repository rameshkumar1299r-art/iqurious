import '../scenes.js'; import * as A from '../scenes-algo.js';
let bad = 0; const ok = (c, s) => { if (!c) { bad++; console.log('FAIL', s); } };
for (let t = 0; t < 200; t++) { const L = Array.from({ length: 2 + t % 20 }, () => Math.floor(Math.random() * 30)), want = [...L].sort((a, b) => a - b).join(); for (const h of ['quick', 'merge', 'heap']) { const S = A.sortRun(L, h); ok(S.at(-1).o.map(i => L[i]).join() === want, h + ' ' + L); } }
for (let t = 0; t < 200; t++) { const wall = new Set(); for (let i = 0; i < 25; i++) wall.add(Math.floor(Math.random() * 70)); wall.delete(0); wall.delete(69); const a = A.astarRun(10, 7, wall, 0, 69), b = A.astarRun(10, 7, wall, 0, 69, 0); ok(a.path.length === b.path.length, 'astar shortest'); }
ok(A.kruskal(4, [[0, 1, 1], [1, 2, 2], [0, 2, 3], [2, 3, 4]]).total === 7, 'mst');
{ const B = A.backpropRun([.05, .1], .01, .5); ok(Math.abs(B.a.y - .751365) < 1e-5, 'forward'); ok(B.after.loss < B.a.loss, 'loss falls'); const h = 1e-6, L = w => A.backpropRun([.05, .1], .01, .5, w).a.loss; ok(Math.abs((L([[.15 + h, .2], [.25, .3]]) - L([[.15 - h, .2], [.25, .3]])) / 2 / h - B.gw[0][0]) < 1e-8, 'gradient matches finite difference'); }
ok(A.translate(8300, 4096, [5, 2, 7]).phys === 7 * 4096 + 108, 'paging');
ok(A.joinRows([['1', 'a'], ['2', 'b']], [['1', 'x'], ['1', 'y']], true).length === 3, 'join');
for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) ok(parseInt(A.addBits(a.toString(2), b.toString(2)).result, 2) === a + b, 'adder');
for (const p of [2, 3, 4, 6]) { const T = A.warren(p, 10); ok(T.S && Math.abs(T.S.R[1] + T.S.R[2] - 10 * (p - 1)) < 1e-9 && Math.abs(T.S.R[0]) < 1e-9, 'truss reactions ' + p); }
{ const T = A.warren(4, 10), mid = T.bars.findIndex(([a, b]) => a === 1 && b === 6); ok(mid >= 0, 'bar'); /* moment about top joint over mid-span = bottom chord force x height */ const i = T.bars.findIndex(([a, b]) => a === 1 && b === 2), x = T.nodes[6][0]; ok(Math.abs(T.S.F[i] - (15 * x - 10 * (x - 4)) / 3) < 1e-9, 'section method ' + T.S.F[i]); }
/* gears: outlines must never bite into each other, and must come close */
for (const [z1, z2] of [[18, 30], [12, 24], [20, 20]]) {
  const m = 10, al = Math.PI / 9, P1 = A.gearPts(z1, m, al), P2 = A.gearPts(z2, m, al), C = m * (z1 + z2) / 2;
  const inside = (p, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > p[1] !== P[j][1] > p[1] && p[0] < (P[j][0] - P[i][0]) * (p[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  const depth = (p, P) => { let d = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, ay] = P[j], dx = P[i][0] - ax, dy = P[i][1] - ay, t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / (dx * dx + dy * dy || 1))); d = Math.min(d, Math.hypot(p[0] - ax - t * dx, p[1] - ay - t * dy)); } return d; };
  const dense = P => P.flatMap((p, i) => [0, .25, .5, .75].map(t => { const q = P[(i + 1) % P.length]; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; }));
  let worst = 0, gap = 1e9;
  for (let k = 0; k < 24; k++) { const th1 = k / 24 * 2 * Math.PI / z1, th2 = Math.PI - Math.PI / z2 - th1 * z1 / z2, rot = (P, a, cx) => P.map(([x, y]) => [cx + x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]), G1 = rot(dense(P1), th1, 0), G2 = rot(P2, th2, C); let g = 1e9; for (const p of G1) if (p[0] > m * z1 / 2 - 2 * m && Math.abs(p[1]) < 4 * m) { const d = depth(p, G2); if (inside(p, G2)) worst = Math.max(worst, d); else g = Math.min(g, d); } gap = Math.min(gap, g); }
  console.log(`gears ${z1}/${z2}: bite ${(worst / m).toFixed(3)} module, closest ${(gap / m).toFixed(3)}`); ok(worst < .12 * m && gap < .1 * m, 'mesh');
}
console.log(bad ? bad + ' failed' : 'algo checks pass');
for (const re of ['(a|b)*abb', 'a*b+c?', 'ab|cd*', '(ab)+a', 'a(b|c)*d']) { const J = new RegExp('^(?:' + re + ')$'), M = A.thompson(re); let n = 0; for (let t = 0; t < 600; t++) { const w = Array.from({ length: Math.floor(Math.random() * 7) }, () => 'abcd'[Math.floor(Math.random() * 4)]).join(''); if (A.runNFA(M, w).ok !== J.test(w)) n++; } ok(!n, 'regex ' + re + ' ' + n); }
console.log(bad ? bad + ' failed' : 'regex checked');
