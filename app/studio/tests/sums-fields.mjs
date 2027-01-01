/* known answers for scenes-fields.js */
import * as F from '../scenes-fields.js';
let bad = 0; const ok = (n, a, b, tol) => { const good = Math.abs(a - b) <= tol; if (!good) bad++; console.log(good ? 'ok ' : 'FAIL', n, +a.toPrecision(5), 'want', +b.toPrecision(5)); };
const [K, Ee] = F.ellipKE(.5); ok('K(.5)', K, 1.8540746773, 1e-8); ok('E(.5)', Ee, 1.3506438810, 1e-8);
ok('loop B at centre (μ0I/2a)', 2 * F.loopPsi(.01, 0, 1) / 1e-4, .5, 1e-3); ok('loop B on axis z=1', 2 * F.loopPsi(.01, 1, 1) / 1e-4, .5 / 2 ** 1.5, 1e-3);
const Q = [{ q: 1, x: -1, y: 0 }, { q: -1, x: 1, y: 0 }]; let worst = 0; const eq = F.contours((x, y) => F.pointV(Q, x, y), -3, 3, -2, 2, 240, 160, [.5])[0];
for (const p of eq) for (let i = 2; i < p.length - 2; i += 7) { const [x, y] = p[i], t = [p[i + 2][0] - p[i - 2][0], p[i + 2][1] - p[i - 2][1]], E = F.pointE(Q, x, y); worst = Math.max(worst, Math.abs(t[0] * E[0] + t[1] * E[1]) / Math.hypot(...t) / Math.hypot(...E)); } ok('equipotential square to field (cos)', worst, 0, .06);
const C = F.plates(4, .4); ok('gap field ≈ V/d, finite plates', -C.E(0, 0)[1], 1 / .4, .06); ok('plate potential', C.V(0, .2), .5, .02); console.log('   C / (ε0 w/d) =', (C.C / 10).toFixed(3), '(fringe makes it > 1)'); if (C.C <= 10) bad++;
ok('coil emf zero at centre', F.emf(0, 1), 0, 1e-12); ok('emf = -dΦ/dt', F.emf(.7, 1), -(F.flux(.7001) - F.flux(.6999)) / 2e-4, 1e-6);
ok('proton radius', F.gyro('proton', 2e6, .5).r, .041764, 1e-5); ok('electron period at 1 T', F.gyro('electron', 1e6, 1).T, 3.5724e-11, 1e-14);
ok('single slit first dark', F.slitI(550e-9 / 40e-6, 550e-9, 40e-6, 160e-6, 1), 0, 1e-12); ok('double slit 1st bright', F.slitI(550e-9 / 160e-6, 550e-9, 40e-6, 160e-6, 2), (Math.sin(Math.PI / 4) / (Math.PI / 4)) ** 2, 1e-9); ok('dark between', F.slitI(550e-9 / 320e-6, 550e-9, 40e-6, 160e-6, 2), 0, 1e-12);
ok('film bright at 2nt = 1.5λ', F.filmR(532, 1.33, 300), 4 * .1416309 ** 2 / (1 + .1416309 ** 2) ** 2, 1e-4); ok('film dark at 2nt = λ', F.filmR(798, 1.33, 300), 0, 1e-9); ok('quarter-wave coat', F.filmR(550, Math.sqrt(1.52), 550 / 4 / Math.sqrt(1.52), 1.52), 0, 1e-9);
const P = F.packet(1.2, 1.5), L = P.frames[P.frames.length - 1]; const norm = d => d.reduce((s, v) => s + v * P.dx, 0); ok('norm kept', norm(L.d), 1, 1e-4);
let T = 0, W = 0; for (let k = .7; k < 1.3; k += .001) { const w = Math.exp(-2 * P.s * P.s * (k - P.k0) ** 2); T += w * F.squareT(k, P.V0, P.width); W += w; } ok('packet T = averaged plane-wave T', L.T / (L.T + L.R), T / W, .012); ok('nothing left in wall', L.T + L.R, 1, .02);
for (const [a, b] of [[0, 0], [3, 3], [2, 4]]) { let s = 0; for (let x = -10; x < 10; x += .01) s += F.ho(a, x) * F.ho(b, x) * .01; ok(`oscillator <${a}|${b}>`, s, a === b ? 1 : 0, 1e-6); }
for (const [n, l] of [[1, 0], [2, 1], [3, 2], [3, 0]]) { let s = 0, m = 0; for (let r = .005; r < 80; r += .01) { const v = (r * F.radial(n, l, r)) ** 2 * .01; s += v; m += r * v; } ok(`hydrogen ${n}${l} norm`, s, 1, 1e-4); ok(`hydrogen ${n}${l} <r>`, m, (3 * n * n - l * (l + 1)) / 2, 1e-3); }
for (const [l, m] of [[0, 0], [1, 0], [2, 1], [3, 0]]) { let s = 0; for (let c = -.9995; c < 1; c += .001) s += F.angular(l, m, c) ** 2 * .001 * 2 * Math.PI; ok(`Y ${l}${m} norm`, s, 1, 1e-4); }
const [x1, t1] = F.boost(.6, 3, 4); ok("x'", x1, .75, 1e-12); ok('interval', t1 * t1 - x1 * x1, 7, 1e-12);
ok('weak light bending 4M/b', F.photon(400).turn, 4 / 400 + 15 * Math.PI / 4 / 400 ** 2, 3e-6); ok('b = 7 finer step agrees', F.photon(7, .002).turn, F.photon(7, .0005).turn, 1e-4);
console.log(bad ? `${bad} FAILED` : 'all fine'); if (bad) process.exitCode = 1;
