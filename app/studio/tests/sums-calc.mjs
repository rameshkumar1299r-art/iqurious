// calculus scenes: the numbers they will show, against known answers
import { SCENES } from '../kit.js'; import '../scenes-calculus.js';
let bad = 0, n = 0; const ok = (name, v, w, tol = 1e-3) => { n++; if (!(Math.abs(v - w) <= tol)) { bad++; console.log('BAD', name, v, w); } };
const R = (s, raw = '') => { const r = SCENES[s].read(raw); if (!r) { bad++; console.log('BAD null', s, raw); } return r; };
ok('squeeze', R('squeeze').l, 0); R('nolimit'); ok('nolim hi', R('nolimit').hi, 1); ok('nolim lo', R('nolimit').lo, -1);
ok('sum', R('sumrules').S, 8 / 3, 1e-9); ok('sum', R('sumrules', 'sin(x); 0 to 3.14159265').S, 2, 1e-6);
for (const s of ['', '1/(1-x)', 'ln(1+x)', 'arctan x', '1/(2-x)', '1/(1+x)']) { const q = R('radiusofconvergence', s); let t = 0, x = .4; for (let k = 0; k < 60; k++) t += q.c(k) * x ** k; ok('series ' + s, t, q.f(x), 1e-9); }
const U = R('uniformconvergence'); ok('x^n not uniform', +U.F[0].uni, 0, 0); ok('sin uniform', +U.F[1].uni, 1, 0);
const N = R('newtonfails').L; ok('cycle', N[0].S[1].x, 1, 1e-6); ok('cycle', N[0].S[2].x, 0, 1e-6); ok('flat', +N[1].S[0].flat, 1, 0); ok('runs', +(Math.abs(N[2].S[2].x) > Math.abs(N[2].S[1].x)), 1, 0);
ok('shell', R('shells').V, 2 * Math.PI * 4 / 3, 1e-6); ok('shell sqrt', R('shells', 'sqrt(x); 0 to 4').V, 2 * Math.PI * 64 / 5, 1e-2);
const L = R('lagrange'); ok('lag', L.top, Math.SQRT2); ok('lambda', L.lam, Math.SQRT1_2, 1e-2); ok('lag2', R('lagrange', 'x y; x + y = 1').top, .25);
ok('lag3', R('lagrange', 'x + 2y on x^2 + y^2 = 5').top, 5);
for (const s of ['greenstheorem', 'divergencetheorem']) { const q = R(s).T; ok(s, q.edge, q.area, 1e-3); }
ok('green rot', R('greenstheorem', '-y, x').T.edge, 2 * Math.PI * 2.25, 1e-6); ok('gauss', R('divergencetheorem', 'x, y').T.area, 2 * Math.PI * 2.25, 1e-3);
ok('stokes rim', R('stokes', '-y, x, 0').rim, 2 * Math.PI, 1e-6); ok('stokes rim2', R('stokes').rim, 2 * Math.PI, 1e-6);
console.log(n, 'checks,', bad, 'bad'); process.exitCode = bad ? 1 : 0;
