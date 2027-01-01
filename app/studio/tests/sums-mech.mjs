import { ALIAS } from '../kit.js'; import * as M from '../scenes-mech.js'; import '../scenes.js';
let bad = 0; const near = (n, a, b, tol = 1e-3) => { if (!(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)))) { bad++; console.log('FAIL', n, a, b); } };
const F = M.flight(40, 45, 0); near('range', F.at(-1)[1], 1600 / 9.8); 
const D = M.flight(40, 45, .006); let work = 0; for (let i = 1; i < D.length; i++) { const v = (Math.hypot(D[i][3], D[i][4]) + Math.hypot(D[i-1][3], D[i-1][4])) / 2; work += .006 * v * v * Math.hypot(D[i][1] - D[i-1][1], D[i][2] - D[i-1][2]); }
const e = D.at(-1); near('drag energy', (e[3] ** 2 + e[4] ** 2) / 2 + 9.8 * e[2] + work, 800);
const T = M.swingPeriod(1, 120), om = Math.sqrt(9.8), s = M.swing(120 * Math.PI / 180, om, T); near('period', s[Math.round(T / .004)], 120 * Math.PI / 180); near('T ratio 90', M.swingPeriod(1, 90) / (2 * Math.PI / om), 1.18034);
near('resonance', M.response(1, .1).A, 5); near('phase', M.response(1, .1).phi, Math.PI / 2);
const c = M.collide(3, 1, 2, -2); near('mom', 3 * c.v1 + c.v2, 4); near('KE', 3 * c.v1 ** 2 + c.v2 ** 2, 16);
const h = M.hohmann(398600, 6771, 42164); near('dv1', h.d1, 2.40, 4e-3); near('dv2', h.d2, 1.46, 4e-3); near('hours', h.T / 3600, 5.29, 5e-3); const m = M.hohmann(1.32712e11, 149.6e6, 227.9e6); near('mars days', m.T / 86400, 258.9, 3e-3);
for (const k in M.MEDIA) { const Q = M.packet(M.MEDIA[k]); near('vg ' + k, Q.vg / Q.vp, M.MEDIA[k].ratio); }
{ const Q = M.packet(M.MEDIA.water), t = 8; let best = 0, at = 0; for (let x = 0; x < 80; x += .05) { const v = Q.at(x, t)[1]; if (v > best) { best = v; at = x; } } near('envelope moves at vg', at / t, Q.vg, .04); }
const S = M.discs(), L = S.F.at(-1); let ms = 0; const all = []; for (const f of S.F.slice(-200)) for (let i = 0; i < S.N; i++) all.push(f[3 * i + 2]); for (let i = 0; i < S.N; i++) ms += L[3 * i + 2] ** 2; near('energy kept', ms / S.N, 1, 1e-4); near('mean speed -> Maxwell', all.reduce((a, b) => a + b) / all.length, Math.sqrt(Math.PI) / 2, .015);
const C = M.carnotLegs(); let W = 0, pv = 0; for (const leg of C.legs) { W += leg(1).W; for (let i = 0; i < 400; i++) { const a = leg(i / 400), b = leg((i + 1) / 400); pv += (a.p + b.p) / 2 * (b.V - a.V); } } near('W', W, C.Qh - C.Qc); near('area', pv, W); near('closes', C.legs[3](1).T, 600); near('eta', W / C.Qh, .5);
near('mix', M.mixS(1, 1), 2 * 8.314 * Math.LN2);
for (const w of ['dragshot','airresistance','bigswing','resonancecurve','comframe','centreofmass','transfer','hohmann','wavegroup','groupvelocity','speeds','pistoncycle','carnotcycle','mixentropy','entropyofmixing']) if (!ALIAS[w]) { bad++; console.log('no word', w); }
console.log(bad ? bad + ' failed' : 'mech: all pass'); process.exit(bad ? 1 : 0);
