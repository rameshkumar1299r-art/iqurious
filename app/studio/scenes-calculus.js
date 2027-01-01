/* Calculus and analysis, moving and exact. Every number on screen is worked out from the function given. */
import { scene, P, INK, MUTE, GREY, FAINT, PAPER, TAU, PI, clamp, lerp, eo, eio, tint, mix, dot, ring, line, arrow, polyline, fillPoly, parts, nums, nice, axes, paintAxes, track } from './kit.js';
import { W } from './scenes-more.js';
import { parse, ev, tex } from './expr.js';

/* ---------- shared ---------- */
const tree = s => { try { return parse(s); } catch { return null; } };
const fun = s => { const t = tree(s); if (!t) return null; const env = {}; return (x, y, z, n) => { env.x = x; env.y = y; env.z = z; env.n = n; env.t = x; return ev(t, env); }; };
const body = s => String(s || '').replace(/^\s*(?:of|for|to|under|the curve)\s+/i, '').replace(/^\s*(?:y|f\s*\(\s*x\s*(?:,\s*y\s*)?\)|f_n\s*\(\s*x\s*\))\s*=\s*/i, '').trim();
const semis = raw => parts(String(raw || '').replace(/^\s*(?:of|for|to)\s+/i, ''), /\s*;\s*/);
const ran = (s, d) => { const m = /(-?\d*\.?\d+)\s*(?:to|\.\.|…)\s*(-?\d*\.?\d+)/i.exec(s || ''); return m && +m[2] > +m[1] ? [+m[1], +m[2]] : d; };
const at = (E, fx, fw, fy = 0, fh = 1) => ({ ...E, R: { x: E.R.x + E.R.w * fx, y: E.R.y + E.R.h * fy, w: E.R.w * fw, h: E.R.h * fh } });
const simpson = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return s * h / 3; };
const run = (E, a, d) => eio(clamp((E.t - a) / d));
const fix = (v, d = 4) => (Math.abs(v) < .5 * 10 ** -d ? 0 : v).toFixed(d).replace('-', '−');
const clip = (g, G, fn) => { g.save(); g.beginPath(); g.rect(G.X(G.x0), G.Y(G.y1), G.X(G.x1) - G.X(G.x0), G.Y(G.y0) - G.Y(G.y1)); g.clip(); fn(); g.restore(); };
/* a curve through the given x values, broken where it leaves the number line, shown up to share u */
function curveAt(g, G, f, xs, c, w, u = 1) {
  if (u <= 0) return; let L = []; const top = G.y1 + (G.y1 - G.y0) * 2, bot = G.y0 - (G.y1 - G.y0) * 2, end = Math.ceil(xs.length * u);
  for (let i = 0; i < end; i++) { const v = f(xs[i]); if (Number.isFinite(v)) L.push([G.X(xs[i]), G.Y(clamp(v, bot, top))]); else { if (L.length > 1) polyline(g, L, c, w); L = []; } }
  if (L.length > 1) polyline(g, L, c, w);
}
const even = (a, b, n = 320) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
/* the right-hand column of words: each row is [text, options] */
function column(g, E, rows, fx = .73, fy = .14) { const R = E.R, x = R.x + R.w * fx; let y = R.y + R.h * fy; for (const [s, o = {}] of rows) { const size = o.size ?? 34; y += o.gap ?? 0; W(g, s, x, y, { align: 'left', ...o, size }); y += size * 1.65; } }
const plain = (g, s, x, y, o = {}) => W(g, s, x, y, { words: false, ...o });

/* ---------- squeeze: two walls close on one height, so what is between must go there ---------- */
const nearZero = r => { const L = even(-r, r, 900); for (let k = 0; k <= 700; k++) { const x = 1 / (1 / r + k * .42); L.push(x, -x); } return [...new Set(L)].filter(x => x !== 0).sort((a, b) => a - b); };
scene('squeeze', {
  span: 8, wide: true, as: ['squeezetheorem', 'sandwichtheorem', 'pinchingtheorem'], sig: 'squeeze x^2 sin(1/x); -x^2; x^2      (function, lower wall, upper wall: zoom in until all three meet)', words: ['squeeze theorem', 'sandwich theorem', 'squeezed between', 'trapped between'],
  read(raw) {
    const p = semis(raw), f = fun(body(p[0]) || 'x^2 sin(1/x)'), lo = fun(body(p[1]) || '-x^2'), hi = fun(body(p[2]) || 'x^2'), a = 0; if (!f || !lo || !hi) return null;
    const L = (lo(1e-7) + lo(-1e-7)) / 2, U = (hi(1e-7) + hi(-1e-7)) / 2; if (!(Math.abs(L - U) < 1e-3)) return null;
    for (const x of nearZero(.5)) if (f(x) < lo(x) - 1e-9 || f(x) > hi(x) + 1e-9) return null;
    return { f, lo, hi, l: (L + U) / 2, a, t: [body(p[0]) || 'x^2 sin(1/x)', body(p[1]) || '-x^2', body(p[2]) || 'x^2'] };
  },
  draw(g, E) {
    const { f, lo, hi, l, t } = E.st, z = E.knob('zoom', Math.pow(8, run(E, 3.2, 4.4)), 1, 16, 'zoom in'), r = .5 / z, xs = E.memo('x' + Math.round(z * 50), () => nearZero(r));
    let m = 0; for (const x of even(-r, r, 200)) m = Math.max(m, Math.abs(hi(x) - l), Math.abs(lo(x) - l)); m = (m || 1) * 1.18;
    const G = axes(at(E, 0, .7), -r, r, l - m, l + m, { yl: '', xl: 'x', ticks: false, b: 84 }); paintAxes(g, G, E.p(0, .7));
    for (const sg of [-1, 1]) W(g, fix(sg * r, 3), G.X(sg * r), G.Y(l - m) + 34, { size: 28, color: MUTE, u: E.p(.6) });
    clip(g, G, () => {
      const X = even(-r, r, 200), u = E.p(1.4, 1); if (u > 0) fillPoly(g, [...X.map(x => [G.X(x), G.Y(hi(x))]), ...[...X].reverse().map(x => [G.X(x), G.Y(lo(x))])], tint(P.violet, .1 * u));
      curveAt(g, G, hi, X, P.coral, 6, E.p(.5, 1)); curveAt(g, G, lo, X, P.green, 6, E.p(.8, 1)); curveAt(g, G, f, xs, P.blue, 3.2, E.p(1.8, 1.4));
    });
    const u = E.p(3); ring(g, G.X(0), G.Y(l), 11, P.violet, 4, { u }); dot(g, G.X(0), G.Y(l), 5, P.violet, { u });
    const x = r * .72; column(g, E, [
      [`upper wall  ${t[2]}`, { color: P.coral, weight: 600, u: E.p(.8) }], [`between  ${t[0]}`, { color: P.blue, weight: 600, u: E.p(1.8) }], [`lower wall  ${t[1]}`, { color: P.green, weight: 600, u: E.p(1) }],
      [`at the edge, gap = ${fix(hi(x) - lo(x), hi(x) - lo(x) < .01 ? 5 : 3)}`, { color: MUTE, size: 32, u: E.p(3.4), gap: 30 }], [`both walls go to ${nice(l)}`, { u: E.p(5.6) }], [`so the curve goes to ${nice(l)}`, { color: P.violet, weight: 650, size: 40, u: E.p(7) }]]);
  },
});

/* ---------- a limit that does not exist: every window still holds both extremes ---------- */
const invSamples = r => { const L = []; for (let k = 0; k <= 900; k++) L.push(1 / (1 / r + k * .21)); return L.reverse(); };
scene('nolimit', {
  span: 8, wide: true, as: ['limitfails', 'limitdoesnotexist', 'oscillatinglimit', 'oscillatingdiscontinuity'], sig: 'nolimit sin(1/x)      (zoom towards 0: every window still holds the highest and the lowest value)', words: ['limit does not exist', 'no limit', 'oscillates', 'keeps oscillating'],
  read(raw) { const s = body(semis(raw)[0]) || 'sin(1/x)', f = fun(s); if (!f) return null; const span = r => { let lo = 1e9, hi = -1e9; for (const x of invSamples(r)) { const v = f(x); if (Number.isFinite(v)) { lo = Math.min(lo, v); hi = Math.max(hi, v); } } return [lo, hi]; }, a = span(.01); if (!(a[1] - a[0] > .2 && a[1] - a[0] < 1e3)) return null; return { f, s, lo: a[0], hi: a[1], span }; },
  draw(g, E) {
    const { f, s, lo, hi } = E.st, z = E.knob('zoom', Math.pow(6, run(E, 2.6, 5)), 1, 20, 'zoom in'), r = .4 / z, key = Math.round(z * 40), xs = E.memo('x' + key, () => { const L = invSamples(r), N = even(-r, r, 500).filter(x => Math.abs(x) > r / 60); return [...new Set([...N, ...L, ...L.map(x => -x)])].filter(x => x !== 0).sort((a, b) => a - b); });
    const pad = (hi - lo) * .2, G = axes(at(E, 0, .7), -r, r, lo - pad, hi + pad, { yl: '', xl: 'x', ticks: false, l: 80, b: 84 }); paintAxes(g, G, E.p(0, .7));
    for (const sg of [-1, 1]) W(g, fix(sg * r, 3), G.X(sg * r), G.Y(lo - pad) + 34, { size: 28, color: MUTE, u: E.p(.6) }); for (const v of [lo, hi]) W(g, nice(Math.round(v * 100) / 100), G.X(-r) - 36, G.Y(v), { size: 28, color: MUTE, u: E.p(.6) });
    const h = (hi - lo) * .22, c = lerp(hi, lo, .5 - .5 * Math.cos(E.t * .7)), ub = E.p(4);
    if (ub > 0) { g.save(); g.globalAlpha *= ub; g.fillStyle = tint(P.gold, .16); g.fillRect(G.X(-r), G.Y(c + h), G.X(r) - G.X(-r), G.Y(c - h) - G.Y(c + h)); line(g, G.X(-r), G.Y(c), G.X(r), G.Y(c), tint(P.gold, .8), 2.5, { dash: [12, 10] }); g.restore(); }
    clip(g, G, () => curveAt(g, G, f, xs, P.blue, 2.4, E.p(.4, 1.8)));
    const find = v => { let best = null, d = 1e9; for (const x of invSamples(r * .75)) { const q = Math.abs(f(x) - v); if (q < d - 1e-6 || (q < d + 2e-3 && x > best)) { d = q; best = x; } } return best; };
    const a = find(hi), b = find(lo), u = E.p(2.8); dot(g, G.X(a), G.Y(f(a)), 11, P.coral, { u }); dot(g, G.X(b), G.Y(f(b)), 11, P.green, { u });
    column(g, E, [[`f(x) = ${s}`, { color: P.blue, weight: 600, u: E.p(.4) }], [`window: |x| < ${fix(r, 3)}`, { color: MUTE, u: E.p(2.6) }], [`still reaches ${nice(Math.round(hi * 100) / 100)}`, { color: P.coral, weight: 600, u: E.p(3) }], [`still reaches ${nice(Math.round(lo * 100) / 100)}`, { color: P.green, weight: 600, u: E.p(3.2) }],
      ['a narrow band cannot', { gap: 30, u: E.p(5) }], ['hold both', { u: E.p(5) }], ['no limit at 0', { color: P.violet, weight: 650, size: 42, u: E.p(6.6), gap: 24 }]]);
  },
});

/* ---------- four rules for the same area, side by side ---------- */
const RULES = [['left ends', P.coral, (f, x, h) => [f(x), f(x)]], ['right ends', P.gold, (f, x, h) => [f(x + h), f(x + h)]], ['midpoints', P.green, (f, x, h) => [f(x + h / 2), f(x + h / 2)]], ['trapezia', P.violet, (f, x, h) => [f(x), f(x + h)]]];
const ruleSum = (f, a, b, n, k) => { const h = (b - a) / n; let s = 0; for (let i = 0; i < n; i++) { const [p, q] = RULES[k][2](f, a + i * h, h); s += (p + q) / 2 * h; } return s; };
scene('sumrules', {
  span: 9, wide: true, as: ['leftsum', 'rightsum', 'midpointsum', 'leftandright', 'endpointrules', 'riemannrules'], sig: 'sumrules x^2; 0 to 2      (left, right, midpoint and trapezium side by side, each with its true error)', words: ['left endpoint', 'right endpoint', 'left sum', 'right sum', 'midpoint sum', 'upper and lower sum'],
  read(raw) { const p = semis(raw), e = body((p[0] || '').replace(/\s+from\s+.*$/i, '')) || 'x^2', f = fun(e); if (!f) return null; const [a, b] = ran(raw, [0, 2]); const S = simpson(f, a, b); if (!Number.isFinite(S)) return null; let lo = 0, hi = 0; for (const x of even(a, b, 200)) { lo = Math.min(lo, f(x)); hi = Math.max(hi, f(x)); } return { f, a, b, S, lo, hi: hi || 1, e }; },
  draw(g, E) {
    const { f, a, b, S, lo, hi, e } = E.st, R = E.R, n = Math.round(E.knob('n', 4 * Math.pow(12, run(E, 3.2, 5)), 1, 100, 'strips')), h = (b - a) / n;
    RULES.forEach(([name, col, top], k) => {
      const fx = (k % 2) * .5, fy = Math.floor(k / 2) * .46, V = at(E, fx + .01, .46, fy + .07, .29), G = axes(V, a, b, lo, hi * 1.06, { ticks: false, l: 20, r: 20, t: 0, b: 4, xl: '', yl: '' }), u = E.p(.3 + k * .5, .8);
      for (let i = 0; i < n; i++) { const x = a + i * h, [p, q] = top(f, x, h), pts = [[G.X(x), G.Y(0)], [G.X(x), G.Y(p * u)], [G.X(x + h), G.Y(q * u)], [G.X(x + h), G.Y(0)]]; fillPoly(g, pts, tint(col, .22)); if (n <= 48) polyline(g, pts, col, 1.6); }
      line(g, G.X(a), G.Y(0), G.X(b), G.Y(0), GREY, 2); curveAt(g, G, f, even(a, b, 160), INK, 3.5, u);
      const s = ruleSum(f, a, b, n, k), x = R.x + R.w * (fx + .05), y = R.y + R.h * (fy + .06);
      W(g, name, x, y, { align: 'left', size: 34, weight: 650, color: col, u }); W(g, `sum ${fix(s)}`, x, y + 48, { align: 'left', size: 30, u }); W(g, `error ${s - S >= 0 ? '+' : ''}${fix(s - S)}`, x, y + 90, { align: 'left', size: 30, color: MUTE, u });
      W(g, `${fx < .5 ? '' : ''}${nice(a)}`, G.X(a), G.Y(lo) + 26, { size: 24, color: MUTE, u }); W(g, nice(b), G.X(b), G.Y(lo) + 26, { size: 24, color: MUTE, u });
    });
    W(g, `${e} from ${nice(a)} to ${nice(b)}:  true area ${fix(S)},  ${n} strips each`, R.x + R.w / 2, R.y + R.h * .97, { size: 34, weight: 600, u: E.p(2.6) });
  },
});

/* ---------- radius of convergence: the disc stops at the first bad point, even an imaginary one ---------- */
const SERIES = [
  { re: /^1\/\(1-x\)$/, f: x => 1 / (1 - x), c: n => 1, R: 1, bad: [[1, 0]], name: '1/(1−x)' },
  { re: /^1\/\(1\+x\)$/, f: x => 1 / (1 + x), c: n => (-1) ** n, R: 1, bad: [[-1, 0]], name: '1/(1+x)' },
  { re: /^1\/\(1\+x\^2\)$/, f: x => 1 / (1 + x * x), c: n => n % 2 ? 0 : (-1) ** (n / 2), R: 1, bad: [[0, 1], [0, -1]], name: '1/(1+x²)' },
  { re: /^1\/\(2-x\)$/, f: x => 1 / (2 - x), c: n => 2 ** -(n + 1), R: 2, bad: [[2, 0]], name: '1/(2−x)' },
  { re: /^(ln|log)\(1\+x\)$/, f: x => Math.log(1 + x), c: n => n ? (-1) ** (n + 1) / n : 0, R: 1, bad: [[-1, 0]], name: 'ln(1+x)' },
  { re: /^(atan|arctan)\(?x\)?$/, f: Math.atan, c: n => n % 2 ? (-1) ** ((n - 1) / 2) / n : 0, R: 1, bad: [[0, 1], [0, -1]], name: 'arctan x' }];
const partial = (c, n, x) => { let s = 0, p = 1; for (let k = 0; k <= n; k++) { s += c(k) * p; p *= x; } return s; };
scene('radiusofconvergence', {
  span: 10, wide: true, as: ['convergenceradius', 'intervalofconvergence', 'discofconvergence'], sig: 'radiusofconvergence 1/(1+x^2)      (or 1/(1-x), 1/(1+x), 1/(2-x), ln(1+x), arctan x: polynomials hug only inside the disc)', words: ['radius of convergence', 'interval of convergence', 'disc of convergence'],
  read(raw) { const s = (body(semis(raw)[0]) || '1/(1+x^2)').replace(/\s/g, ''), q = SERIES.find(z => z.re.test(s)); return q ? { ...q } : null; },
  draw(g, E) {
    const { f, c, R: rad, bad, name } = E.st, W1 = 1.9 * rad, G = axes(at(E, 0, .62), -W1, W1, -1.6, 2.6, { xl: 'x', yl: '' }), N = [1, 2, 3, 5, 9, 15, 25, 41], k = Math.min(N.length - 1, Math.floor(E.knob('k', Math.max(0, (E.t - 2.2) / .8), 0, N.length - 1, 'more terms'))), n = N[k];
    const ub = E.p(1.2); if (ub > 0) { g.save(); g.globalAlpha *= ub; g.fillStyle = tint(P.violet, .08); g.fillRect(G.X(-rad), G.Y(2.6), G.X(rad) - G.X(-rad), G.Y(-1.6) - G.Y(2.6)); for (const s of [-1, 1]) line(g, G.X(s * rad), G.Y(-1.6), G.X(s * rad), G.Y(2.6), tint(P.violet, .8), 2.5, { dash: [12, 10] }); g.restore(); }
    paintAxes(g, G, E.p(0, .7));
    clip(g, G, () => { const xs = even(-W1, W1, 600); curveAt(g, G, x => (f === Math.atan || Math.abs(f(x)) < 50 ? f(x) : NaN), xs, INK, 7, E.p(.3, 1.2)); if (E.t > 2.2) { for (let j = Math.max(0, k - 2); j < k; j++) curveAt(g, G, x => partial(c, N[j], x), xs, tint(P.coral, .3), 2.5); curveAt(g, G, x => partial(c, n, x), xs, P.coral, 4.5); } });
    W(g, `radius ${rad}`, G.X(0), G.Y(-1.6) - 26, { size: 32, weight: 600, color: P.violet, u: E.p(2) });
    /* the complex plane, where the reason can be seen */
    const R = E.R, cx = R.x + R.w * .82, cy = R.y + R.h * .43, k2 = Math.min(R.w * .15, R.h * .3) / (rad * 1.35), u = E.p(4.2, .9);
    if (u > 0) { g.save(); g.globalAlpha *= u; dot(g, cx, cy, rad * k2, tint(P.violet, .1)); ring(g, cx, cy, rad * k2, P.violet, 3.5); arrow(g, cx - rad * k2 * 1.45, cy, cx + rad * k2 * 1.45, cy, GREY, 2); arrow(g, cx, cy + rad * k2 * 1.45, cx, cy - rad * k2 * 1.45, GREY, 2);
      for (const [a, b] of bad) { const x = cx + a * rad * 0 + a * k2, y = cy - b * k2; line(g, x - 12, y - 12, x + 12, y + 12, P.coral, 6); line(g, x - 12, y + 12, x + 12, y - 12, P.coral, 6); } dot(g, cx, cy, 6, INK); line(g, cx, cy, cx + rad * k2 * .707, cy - rad * k2 * .707, P.violet, 3); g.restore();
      W(g, 'complex plane', cx, cy - rad * k2 * 1.45 - 34, { size: 30, color: MUTE, u }); W(g, 'the function breaks at ×', cx, cy + rad * k2 * 1.45 + 34, { size: 30, color: P.coral, weight: 600, u }); }
    W(g, `f = ${name}`, cx, R.y + R.h * .86, { size: 36, weight: 600, u: E.p(.5) }); let top = n; while (top > 1 && !(typeof c === 'function' ? c(top) : c[top])) top--; W(g, `up to x^${top}`, cx, R.y + R.h * .95, { size: 34, color: P.coral, weight: 600, u: E.p(2.2) });
  },
});

/* ---------- uniform and pointwise: does the whole curve get into the tube? ---------- */
const HUGE = 1e12, grid01 = () => [...even(0, 1, 500), ...[2, 3, 4, 5, 6].map(k => 1 - 10 ** -k), ...[2, 3, 4, 5, 6].map(k => 10 ** -k)].sort((a, b) => a - b);
function gapOf(f, n, xs) { let m = 0, x0 = 0; for (const x of xs) { const d = Math.abs(f(x, 0, 0, n) - f(x, 0, 0, HUGE)); if (d > m) { m = d; x0 = x; } } return [m, x0]; }
scene('uniformconvergence', {
  span: 10, wide: true, as: ['pointwiseconvergence', 'uniformandpointwise', 'pointwise', 'uniformlimit'], sig: 'uniformconvergence x^n; sin(n x)/n      (on 0 to 1: does the whole curve get inside the band, or only each point?)', words: ['uniform convergence', 'pointwise convergence', 'converges uniformly', 'sequence of functions'],
  read(raw) {
    const p = semis(raw), names = (p.length ? p : ['x^n', 'sin(n x)/n']).slice(0, 2).map(body), xs = grid01();
    const F = names.map(s => { const f = fun(s); if (!f || !Number.isFinite(f(.5, 0, 0, 5)) || !Number.isFinite(f(.5, 0, 0, HUGE))) return null; let big = 0; for (const n of [200, 1000, 5000]) big = gapOf(f, n, xs)[0]; return { s, f, tx: tex(tree(s)), uni: big < .02 }; });
    return F.every(Boolean) ? { F, xs } : null;
  },
  draw(g, E) {
    const { F, xs } = E.st, R = E.R, n = Math.round(E.knob('n', Math.pow(40, run(E, 3, 6)), 1, 80, 'n')), eps = .2, w = 1 / F.length;
    F.forEach(({ f, tx, uni }, k) => {
      const lim = x => f(x, 0, 0, HUGE); let lo = 0, hi = 0; for (const x of xs) { lo = Math.min(lo, lim(x), f(x, 0, 0, 1)); hi = Math.max(hi, lim(x), f(x, 0, 0, 1)); }
      const G = axes(at(E, k * w, w * .97, .12, .66), 0, 1, lo - eps * 1.2, Math.max(hi, eps) + eps * 1.2, { xl: '', yl: '' }), ux = E.p(.3 + k * .4, .8);
      const jump = Math.abs(lim(1) - lim(1 - 1e-6)) > .05, inner = jump ? xs.filter(x => x < 1 - 1e-7) : xs, ut = E.p(1.4, .8);
      if (ut > 0) { fillPoly(g, [...inner.map(x => [G.X(x), G.Y(lim(x) + eps)]), ...[...inner].reverse().map(x => [G.X(x), G.Y(lim(x) - eps)])], tint(P.violet, .13 * ut)); }
      paintAxes(g, G, ux); curveAt(g, G, lim, inner, P.violet, 6, E.p(.8, .8)); if (jump && ut > 0) { ring(g, G.X(1), G.Y(lim(1 - 1e-6)), 10, P.violet, 4); dot(g, G.X(1), G.Y(lim(1)), 10, P.violet); }
      curveAt(g, G, x => f(x, 0, 0, n), xs, P.blue, 4.5, E.p(2.2, .8));
      const [m, x0] = gapOf(f, n, xs), ug = E.p(3); if (ug > 0 && m > .01) { const x = jump && x0 > 1 - 1e-4 ? 1 - 1e-4 : x0; line(g, G.X(x), G.Y(lim(x)), G.X(x), G.Y(f(x, 0, 0, n)), P.coral, 5, { u: ug }); dot(g, G.X(x), G.Y(f(x, 0, 0, n)), 8, P.coral, { u: ug }); }
      const cx = R.x + R.w * (k + .5) * w;
      plain(g, `f_n = ${tx}`, cx, R.y + R.h * .05, { size: 46, color: P.blue, u: ux });
      W(g, `biggest gap ${fix(m, 3)}`, cx, R.y + R.h * .83, { size: 34, weight: 600, color: P.coral, u: E.p(3) });
      W(g, uni ? 'the whole curve gets inside: uniform' : 'some point always escapes: only pointwise', cx, R.y + R.h * .91, { size: Math.min(32, R.w * w / 24), color: uni ? P.green : P.violet, weight: 600, u: E.p(8) });
    });
    W(g, `n = ${n},   band = limit ± ${eps}`, R.x + R.w / 2, R.y + R.h * .99, { size: 30, color: MUTE, u: E.p(1.6) });
  },
});

/* ---------- Newton's method going wrong ---------- */
const BAD = [['x^3 - 2x + 2', 0, 'goes round in a circle'], ['x^3 - 3x + 3', 1, 'flat tangent: no next guess'], ['atan(x)', 1.5, 'each guess lands further away']];
const newton = (f, x, steps = 5) => { const O = []; for (let i = 0; i < steps; i++) { const h = 1e-6, y = f(x), d = (f(x + h) - f(x - h)) / 2 / h, flat = Math.abs(d) < 1e-6, nx = x - y / d; O.push({ x, y, d, nx, flat }); if (flat || !Number.isFinite(nx) || Math.abs(nx) > 1e4 || Math.abs(y) < 1e-12) break; x = nx; } return O; };
scene('newtonfails', {
  span: 11, wide: true, as: ['newtonfailure', 'newtonsmethodfails', 'newtondiverges'], sig: 'newtonfails      (three ways it goes wrong; or give one: newtonfails x^3-2x+2; from 0)', words: ['newton fails', 'newtons method fails', 'fails to converge'],
  read(raw) { const p = semis(raw), one = body((p[0] || '').replace(/\s*from\s+.*$/i, '')); let L = BAD; if (one) { if (!fun(one)) return null; L = [[one, nums((/(?:from|start(?:ing)?(?: at)?)\s*(.*)$/i.exec(raw) || [0, '0'])[1])[0] ?? 0, '']]; } return { L: L.map(([s, x0, say]) => { const f = x => fun(s)(x), S = newton(f, x0); return { s, f, x0, say, S }; }) }; },
  draw(g, E) {
    const { L } = E.st, R = E.R, w = 1 / L.length;
    L.forEach(({ s, f, x0, say, S }, k) => {
      const xsSeen = [x0, ...S.filter(q => !q.flat).map(q => q.nx)].filter(x => Math.abs(x) < 12); let a = Math.min(...xsSeen), b = Math.max(...xsSeen); const pad = Math.max(.8, (b - a) * .25); a -= pad; b += pad;
      let lo = 0, hi = 0; for (const x of even(a, b, 120)) { const v = f(x); if (Number.isFinite(v)) { lo = Math.min(lo, v); hi = Math.max(hi, v); } } const q = (hi - lo) * .12 || 1;
      const G = axes(at(E, k * w, w * .96, .1, .68), a, b, lo - q, hi + q, { xl: '', yl: '', l: 46, r: 16, ticks: false }); paintAxes(g, G, E.p(0, .7)); curveAt(g, G, f, even(a, b, 260), P.blue, 5, E.p(.3, 1));
      const steps = Math.min(S.length, L.length > 1 ? 3 : 5); const T = (E.t - 1.8) / 2;
      clip(g, G, () => { for (let i = 0; i < steps; i++) { const u = clamp(T - i), st = S[i]; if (u <= 0) break; const col = [P.coral, P.green, P.violet, P.gold, P.cyan][i], u1 = eio(clamp(u * 2)), u2 = eio(clamp(u * 2 - 1));
        line(g, G.X(st.x), G.Y(0), G.X(st.x), G.Y(lerp(0, st.y, u1)), col, 2.5, { dash: [9, 8] }); if (u1 >= 1) dot(g, G.X(st.x), G.Y(st.y), 9, col);
        if (st.flat) line(g, G.X(lerp(st.x, a, u2)), G.Y(st.y), G.X(lerp(st.x, b, u2)), G.Y(st.y), col, 4);
        else { const x = lerp(st.x, st.nx, u2); line(g, G.X(st.x), G.Y(st.y), G.X(x), G.Y(st.y + st.d * (x - st.x)), col, 4); if (u2 >= 1) dot(g, G.X(st.nx), G.Y(0), 7, col); } } });
      for (let i = 0; i <= steps && i < S.length + 1; i++) { const v = i === 0 ? x0 : S[i - 1].flat ? null : S[i - 1].nx; if (v === null) continue; if (T < i - .3) break; }
      const seq = [x0, ...S.slice(0, steps).filter(z => !z.flat).map(z => z.nx)].slice(0, Math.max(1, Math.floor(T) + 1)), cx = R.x + R.w * (k + .5) * w;
      W(g, s, cx, R.y + R.h * .03, { size: Math.min(36, R.w * w / 14), weight: 600, color: P.blue, u: E.p(.3) });
      W(g, `guesses ${seq.map(v => nice(Math.round(v * 100) / 100)).join(', ')}`, cx, R.y + R.h * .85, { size: Math.min(30, R.w * w / 18), u: E.p(1.8) });
      if (say) W(g, say, cx, R.y + R.h * .94, { size: Math.min(32, R.w * w / 17), weight: 650, color: P.coral, u: E.p(1.8 + 2 * steps) });
    });
  },
});

/* ---------- volume by shells: tubes nested, and one of them opened out flat ---------- */
scene('shells', {
  span: 10, wide: true, as: ['shellmethod', 'cylindricalshells', 'volumebyshells'], sig: 'shells x(2-x); 0 to 2      (the region under the curve turned about the y axis: nested tubes, one unrolled)', words: ['shell method', 'cylindrical shells', 'about the y axis', 'volume by shells'],
  read(raw) { const p = semis(raw), e = body((p[0] || '').replace(/\s+from\s+.*$/i, '')) || 'x(2-x)', f = fun(e); if (!f) return null; const [a, b] = ran(raw, [0, 2]); if (a < 0) return null; let hi = 0; for (const x of even(a, b, 100)) { const v = f(x); if (!(v >= -1e-9)) return null; hi = Math.max(hi, v); } return hi ? { f, a, b, e, hi, V: TAU * simpson(x => x * f(x), a, b) } : null; },
  draw(g, E) {
    const { f, a, b, e, hi, V } = E.st, R = E.R, n = Math.round(E.knob('n', 4 * Math.pow(4, run(E, 6.4, 3)), 3, 40, 'tubes')), h = (b - a) / n, p = .46, k = Math.min(R.w * .25 / b, R.h * .66 / (hi + b * .9)), cx = R.x + R.w * .26, cy = R.y + R.h * .5 + (hi * k) / 2 * .9;
    const Q = (r, t, y) => [cx + r * k * Math.cos(t), cy + r * k * p * Math.sin(t) - y * k], arc = (r, y, t0, t1) => Array.from({ length: 37 }, (_, i) => Q(r, lerp(t0, t1, i / 36), y));
    const S = Array.from({ length: n }, (_, i) => ({ r: a + i * h, R: a + (i + 1) * h, y: f(a + (i + .5) * h), i })), pick = Math.round((n - 1) * .62), col = s => (s.i === pick ? P.coral : P.blue), grow = E.p(1, 1.6);
    /* light from the upper left: a round wall is bright at a third of its width and falls off to both sides; the inside of a tube is lit the other way round */
    const wall = (r, c, inside) => { const q = g.createLinearGradient(cx - r * k, 0, cx + r * k, 0), z = inside ? [[0, .62], [.35, .5], [.75, .3], [1, .42]] : [[0, .62], [.1, .46], [.32, .2], [.5, .38], [.8, .78], [.94, .92], [1, .84]]; for (const [u, d] of z) q.addColorStop(u, d > .75 ? mix(c, '#101A38', (d - .75) * 1.2) : mix('#FFFFFF', c, .2 + d)); return q; };
    const face = (pts, fill, c) => { fillPoly(g, pts, fill); const w = n > 24 ? .7 : 1.1, d = mix(c, '#101A38', .25), m = pts.length / 2; polyline(g, pts.slice(0, m), d, w); polyline(g, pts.slice(m), d, w); }, lid = c => { const q = g.createLinearGradient(cx - b * k, cy, cx + b * k, cy); q.addColorStop(0, mix('#FFFFFF', c, .2)); q.addColorStop(1, mix('#FFFFFF', c, .5)); return q; };
    { const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, 'rgba(16,26,56,.26)'); q.addColorStop(.72, 'rgba(16,26,56,.16)'); q.addColorStop(1, 'rgba(16,26,56,0)'); g.save(); g.globalAlpha *= clamp(grow * 2); g.translate(cx + b * k * .06, cy + b * k * p * .12); g.scale(b * k * 1.22, b * k * p * 1.2); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); }
    for (let i = n - 1; i >= 0; i--) { const s = S[i], y = s.y * grow, c = col(s); if (s.r > 1e-9) face([...arc(s.r, y, PI, TAU), ...arc(s.r, 0, TAU, PI)], wall(s.r, c, true), c); face([...arc(s.R, y, PI, TAU), ...arc(s.r, y, TAU, PI)], lid(c), c); }
    for (let i = 0; i < n; i++) { const s = S[i], y = s.y * grow, c = col(s); face([...arc(s.r, y, 0, PI), ...arc(s.R, y, PI, 0)], lid(c), c); face([...arc(s.R, y, 0, PI), ...arc(s.R, 0, PI, 0)], wall(s.R, c), c); }
    line(g, cx, cy + b * k * p + 26, cx, cy - hi * k - b * k * p - 20, GREY, 2, { dash: [12, 9] }); W(g, 'y axis', cx, cy - hi * k - b * k * p - 46, { size: 28, color: MUTE, u: E.p(.6) });
    curveAt(g, { X: x => cx + x * k, Y: y => cy - y * k, y0: 0, y1: hi }, f, even(a, b, 100), P.violet, 5, E.p(.3, 1));
    /* the chosen tube, cut and laid flat: its length is the way round */
    const s = S[pick], r = (s.r + s.R) / 2, u = run(E, 3.4, 2.4), show = E.p(2.4, 1), out = eio(show); if (show > 0) {      // it leaves its place among the others, then opens
      const len = TAU * r, k4 = Math.min(k * .82, R.w * .4 / len), k3 = lerp(k, k4, out), ex = R.x + R.w * .75, ey = R.y + R.h * .34, ox = lerp(cx, ex, out), oy = lerp(cy, ey, out) - Math.sin(PI * out) * R.h * .1, q = Math.max(1e-4, 1 - u), rho = r / q;
      const P3 = (t, y) => { const ph = t / rho, z = rho * Math.cos(ph) - rho + r * q; return [ox + rho * Math.sin(ph) * k3, oy + z * k3 * p - y * k3]; }, top = Array.from({ length: 61 }, (_, i) => P3((i / 60 - .5) * len, s.y)), bot = Array.from({ length: 61 }, (_, i) => P3((i / 60 - .5) * len, 0));
      g.save(); g.globalAlpha *= clamp(show * 6);
      /* the sheet has a real thickness: strips from the back to the front, each lit by the way it faces */
      const th = Math.max(h, .04 * r), P4 = (t, y, d) => { const ph = t / rho, z = (rho + d) * Math.cos(ph) - rho + r * q; return [ox + (rho + d) * Math.sin(ph) * k3, oy + z * k3 * p - y * k3]; }, M = 72, at = i => (i / M - .5) * len, dk = '#101A38', strips = Array.from({ length: M }, (_, i) => ({ i, ph: (at(i) + at(i + 1)) / 2 / rho })).sort((x, y) => Math.cos(x.ph) - Math.cos(y.ph)), side = (i, d, l) => { const c = l > .5 ? mix(P.coral, '#FFFFFF', (l - .5) * 1.1) : mix(P.coral, dk, (.5 - l) * .7), e = at(Math.min(M, i + 1.5)), v = [P4(at(i), s.y, d), P4(e, s.y, d), P4(e, 0, d), P4(at(i), 0, d)]; fillPoly(g, v, c); };
      for (const { i, ph } of strips) if (Math.cos(ph) < 0) side(i, -th / 2, .5 + .3 * Math.sin(ph)); else if (u < .6) side(i, -th / 2, .3);
      for (const { i } of strips) { const e = at(Math.min(M, i + 1.5)), v = [P4(at(i), s.y, -th / 2), P4(e, s.y, -th / 2), P4(e, s.y, th / 2), P4(at(i), s.y, th / 2)]; fillPoly(g, v, mix('#FFFFFF', P.coral, .32)); }
      const caps = () => { for (const e of [-1, 1]) if (u > .02) { const t = e * len / 2, v = [P4(t, s.y, -th / 2), P4(t, s.y, th / 2), P4(t, 0, th / 2), P4(t, 0, -th / 2)]; if (e > 0 || u < .5) fillPoly(g, v, mix(P.coral, dk, e > 0 ? .3 : .1)); } }; const far = Math.cos(len / 2 / rho) < 0; if (far) caps();      // cut ends at the back stand behind the front wall
      for (const { i, ph } of strips) if (Math.cos(ph) >= 0) side(i, th / 2, .56 - .34 * Math.sin(ph) + .1 * Math.cos(ph));
      if (!far) caps();
      for (const d of [-th / 2, th / 2]) polyline(g, top.map((_, i) => P4((i / 60 - .5) * len, s.y, d)), mix(P.coral, dk, .28), 1.4); g.restore();
      const ul = E.p(5.8); if (ul > 0) { W(g, `round: 2π × ${nice(r)} = ${nice(len)}`, ex, ey + 46, { size: 32, color: P.coral, weight: 600, u: ul }); W(g, `height ${nice(s.y)},  thickness ${nice(h)}`, ex, ey + 96, { size: 30, color: MUTE, u: ul }); W(g, `this tube ≈ ${nice(len * s.y * h)}`, ex, ey + 146, { size: 32, weight: 600, u: ul }); }
    }
    let sum = 0; for (const t of S) sum += PI * (t.R * t.R - t.r * t.r) * t.y;
    const ox = R.x + R.w * .75; plain(g, 'V = \\int 2\\pi x\\, f(x)\\, dx', ox, R.y + R.h * .7, { size: 46, u: E.p(6.2) }); W(g, `${n} tubes give ${nice(sum, 3)}`, ox, R.y + R.h * .82, { size: 34, u: E.p(6.6) }); W(g, `true volume ${nice(V, 3)}`, ox, R.y + R.h * .9, { size: 36, weight: 650, color: P.violet, u: E.p(7) });
    W(g, `under y = ${e}, from ${nice(a)} to ${nice(b)}`, cx, R.y + R.h * .97, { size: 30, color: P.violet, weight: 600, u: E.p(.6) });
  },
});

/* ---------- Lagrange: walk the fence; the best place is where the level line only touches it ---------- */
const grad = (f, x, y, h = 1e-5) => [(f(x + h, y) - f(x - h, y)) / 2 / h, (f(x, y + h) - f(x, y - h)) / 2 / h];
function fence(c) {
  let p = null; for (let k = 0; k < 400 && !p; k++) { const t = k * 2.399963, r = .2 + k * .02; let x = r * Math.cos(t), y = r * Math.sin(t); for (let i = 0; i < 40; i++) { const v = c(x, y), [a, b] = grad(c, x, y), d = a * a + b * b; if (d < 1e-12) break; x -= v * a / d; y -= v * b / d; } if (Math.abs(c(x, y)) < 1e-9 && Math.hypot(x, y) < 12) p = [x, y]; }
  if (!p) return null; const step = .02, march = dir => {
    const L = [p]; let [x, y] = p;
    for (let k = 0; k < 6000; k++) { let [a, b] = grad(c, x, y), m = Math.hypot(a, b) || 1; x -= dir * b / m * step; y += dir * a / m * step; for (let i = 0; i < 4; i++) { const v = c(x, y), [e, f] = grad(c, x, y), d = e * e + f * f || 1; x -= v * e / d; y -= v * f / d; }
      if (!Number.isFinite(x + y) || Math.hypot(x - p[0], y - p[1]) > 3.5 && !(Math.abs(x) < 8 && Math.abs(y) < 8)) return { L, shut: false }; L.push([x, y]); if (k > 20 && Math.hypot(x - p[0], y - p[1]) < step * 1.2) { L.push(p); return { L, shut: true }; } if (k > 250 && Math.hypot(x, y) > 4) return { L, shut: false }; }
    return { L, shut: false };
  };
  const a = march(1); if (a.shut) return a; const b = march(-1); return { L: [...b.L.slice(1).reverse(), ...a.L], shut: false };
}
function level(f, c, x0, x1, y0, y1, n = 90) {
  const O = [], X = i => lerp(x0, x1, i / n), Y = j => lerp(y0, y1, j / n), V = []; for (let i = 0; i <= n; i++) { V.push([]); for (let j = 0; j <= n; j++) V[i].push(f(X(i), Y(j)) - c); }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], h = []; for (let e = 0; e < 4; e++) { const [a, b] = q[e], [d, k] = q[(e + 1) % 4], A = V[a][b], B = V[d][k]; if ((A < 0) !== (B < 0)) { const t = A / (A - B); h.push([lerp(X(a), X(d), t), lerp(Y(b), Y(k), t)]); } } if (h.length > 1) O.push([h[0], h[1]]); if (h.length > 3) O.push([h[2], h[3]]); }
  return O;
}
scene('lagrange', {
  span: 10, wide: true, as: ['lagrangemultiplier', 'lagrangemultipliers', 'constrainedoptimisation', 'constrainedoptimization', 'constrainedextremum'], sig: 'lagrange x + y; x^2 + y^2 = 1      (make f biggest while staying on the curve: the arrows line up there)', words: ['lagrange', 'lagrange multiplier', 'constraint', 'subject to', 'constrained'],
  read(raw) {
    const p = semis(String(raw || '').replace(/\s*(?:subject to|on|with)\s+(?=[^;]*=)/i, '; ')), fs = body(p[0]) || 'x + y', cs = (p[1] || 'x^2 + y^2 = 1').replace(/^\s*(?:on|subject to)\s+/i, ''), m = cs.split('='), f = fun(fs), c = fun(m.length > 1 ? `(${m[0]}) - (${m[1]})` : cs); if (!f || !c) return null;
    const Fc = fence(c); if (!Fc) return null; const L = Fc.L; let best = 0; L.forEach(([x, y], i) => { if (f(x, y) > f(...L[best])) best = i; }); if (!Fc.shut && (best < 3 || best > L.length - 4)) return null; const [bx, by] = L[best], a = grad(f, bx, by), b = grad(c, bx, by), lam = (a[0] * b[0] + a[1] * b[1]) / (b[0] * b[0] + b[1] * b[1]);
    return { f, c, L, shut: Fc.shut, best, lam, top: f(bx, by), fs, cs };
  },
  draw(g, E) {
    const { f, c, L, shut, best, lam, top, fs, cs } = E.st, R = E.R, xs = L.map(q => q[0]), ys = L.map(q => q[1]), mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2, half = Math.max(Math.max(...xs) - mx, Math.max(...ys) - my) * (shut ? 1.42 : 1.1);
    const side = Math.min(R.w * .62, R.h), k = side / (2 * half), ox = R.x + R.w * .33, oy = R.y + R.h / 2, X = x => ox + (x - mx) * k, Y = y => oy - (y - my) * k, x0 = mx - R.w * .33 / k * .95, x1 = mx + half * 1.05, y0 = my - half, y1 = my + half;
    const seg = (S, col, w) => { g.beginPath(); for (const [a, b] of S) { g.moveTo(X(a[0]), Y(a[1])); g.lineTo(X(b[0]), Y(b[1])); } g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); };
    const vals = E.memo('v', () => { let lo = 1e9, hi = -1e9; for (const q of L) { const v = f(...q); lo = Math.min(lo, v); hi = Math.max(hi, v); } return Array.from({ length: 9 }, (_, i) => top - (i - 2) * (hi - lo) / 6); }), C = E.memo('C', () => vals.map(v => level(f, v, x0, x1, y0, y1)));
    const u0 = E.p(.2, 1.2); C.forEach((S, i) => { if (i !== 2 && u0 > i / 12) seg(S, tint(P.violet, .28), 2); });
    arrow(g, X(x0), Y(0), X(x1), Y(0), tint(GREY, .8), 1.8); arrow(g, X(0), Y(y0), X(0), Y(y1), tint(GREY, .8), 1.8);
    const u1 = E.p(1.2, 1); if (u1 > 0) polyline(g, L.slice(0, Math.ceil(L.length * u1)).map(q => [X(q[0]), Y(q[1])]), P.blue, 6);
    /* the walker goes all the way round, then settles at the best place */
    const N = L.length - 1, t = run(E, 2.6, 5.4), i = shut ? ((Math.round(lerp(best - N, best, t))) % N + N) % N : Math.round(t < .5 ? lerp(0, N, t * 2) : lerp(N, best, t * 2 - 1)), [px, py] = L[i], here = f(px, py), now = E.memo('L' + Math.round(here * 40), () => level(f, here, x0, x1, y0, y1)), uw = E.p(2.4, .5);
    if (uw > 0) { seg(now, tint(P.violet, .95 * uw), 3.5); const A = grad(f, px, py), B = grad(c, px, py), na = Math.hypot(...A) || 1, nb = Math.hypot(...B) || 1, len = side * .17;
      arrow(g, X(px), Y(py), X(px) + B[0] / nb * len * .68, Y(py) - B[1] / nb * len * .68, P.blue, 8, { u: uw, head: 26 }); arrow(g, X(px), Y(py), X(px) + A[0] / na * len, Y(py) - A[1] / na * len, P.coral, 5, { u: uw, head: 22 }); dot(g, X(px), Y(py), 11, INK, { u: uw }); }
    const done = E.p(8.2);
    column(g, E, [[`make ${fs} biggest`, { weight: 600, color: P.violet, u: E.p(.4) }], [`staying on ${cs}`, { weight: 600, color: P.blue, u: E.p(1.2) }], [`f here = ${fix(here, 3)}`, { size: 40, u: uw, gap: 20 }], ['arrow of f', { color: P.coral, u: uw }], ['arrow of the curve', { color: P.blue, u: uw }],
      ['they line up at the top', { weight: 600, u: done, gap: 20 }], [`biggest ${fix(top, 3)},  λ = ${fix(lam, 3)}`, { weight: 650, u: done }]], .69, .12);
    plain(g, '\\nabla f = \\lambda\\, \\nabla g', R.x + R.w * .8, R.y + R.h * .92, { size: 48, u: done });
  },
});

/* ---------- Green and the divergence theorem: what crosses the edge equals what happens inside ---------- */
const field = (raw, d) => { const s = String(raw || '').replace(/^\s*(?:of|for)\s+/i, '').replace(/^\s*F\s*=\s*/i, '').replace(/^\s*[(\[<⟨]|[)\]>⟩]\s*$/g, ''), q = parts(s, /\s*,\s*/); const use = q.length > 1 ? q : d; const F = use.map(fun); return F.every(Boolean) ? { F, t: use } : null; };
const RAD2 = 1.5, both = (P0, Q0, flux) => {
  const P1 = (x, y) => P0(x, y), Q1 = (x, y) => Q0(x, y), h = 1e-5, inner = (x, y) => flux ? (P1(x + h, y) - P1(x - h, y)) / 2 / h + (Q1(x, y + h) - Q1(x, y - h)) / 2 / h : (Q1(x + h, y) - Q1(x - h, y)) / 2 / h - (P1(x, y + h) - P1(x, y - h)) / 2 / h;
  const edgeAt = t => { const x = RAD2 * Math.cos(t), y = RAD2 * Math.sin(t); return flux ? (P1(x, y) * Math.cos(t) + Q1(x, y) * Math.sin(t)) * RAD2 : (-P1(x, y) * Math.sin(t) + Q1(x, y) * Math.cos(t)) * RAD2; };
  let area = 0; const nr = 120, na = 240; for (let i = 0; i < nr; i++) { const r = (i + .5) / nr * RAD2; for (let j = 0; j < na; j++) { const t = (j + .5) / na * TAU; area += inner(r * Math.cos(t), r * Math.sin(t)) * r * (RAD2 / nr) * (TAU / na); } }
  return { inner, edgeAt, edge: simpson(edgeAt, 0, TAU, 720), area };
};
function theorem(g, E, flux) {
  const { F, t, T } = E.st, [p, q] = F, R = E.R, side = Math.min(R.w * .56, R.h), k = side / (RAD2 * 2.9), ox = R.x + R.w * .31, oy = R.y + R.h / 2, X = x => ox + x * k, Y = y => oy - y * k;
  const A = E.memo('a', () => { const o = []; let m = 1e-9, mi = 1e-9; for (let x = -2; x <= 2.01; x += .5) for (let y = -2; y <= 2.01; y += .5) { const a = p(x, y), b = q(x, y), l = Math.hypot(a, b); if (Number.isFinite(l)) { o.push([x, y, a, b, l]); m = Math.max(m, l); } } const cells = [], c = .375; for (let x = -RAD2; x < RAD2; x += c) for (let y = -RAD2; y < RAD2; y += c) { const v = T.inner(x + c / 2, y + c / 2); mi = Math.max(mi, Math.abs(v) || 0); cells.push([x, y, c, v]); } return { o, m, cells, mi }; });
  const circle = Array.from({ length: 97 }, (_, i) => [X(RAD2 * Math.cos(i / 96 * TAU)), Y(RAD2 * Math.sin(i / 96 * TAU))]);
  const fill = run(E, 6, 3), walk = run(E, 2, 3.6);
  g.save(); g.beginPath(); circle.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.clip(); const nf = Math.ceil(A.cells.length * fill); for (let i = 0; i < nf; i++) { const [x, y, c, v] = A.cells[i], a = Math.abs(v) / A.mi; g.fillStyle = tint(v >= 0 ? P.green : P.coral, .07 + .22 * a); g.fillRect(X(x) + 1, Y(y + c) + 1, c * k - 2, c * k - 2); } g.restore();
  const ua = E.p(.3, 1); for (const [x, y, a, b, l] of A.o) { if (l < 1e-9) continue; const s = (.14 + .24 * l / A.m) / l; arrow(g, X(x - a * s / 2), Y(y - b * s / 2), X(x + a * s / 2), Y(y + b * s / 2), tint(P.blue, .75), 2.6, { u: ua, head: 11 }); }
  /* little readings inside: a turning wheel for curl, spreading spokes for divergence */
  if (fill > 0) for (const [x, y] of [[-.75, .375], [.75, .375], [0, -.75]]) { const v = T.inner(x, y); if (Math.abs(v) < 1e-6) continue; const cx = X(x), cy = Y(y), r = 22; g.save(); g.globalAlpha *= clamp(fill * 3);
    if (flux) { const out = v > 0; for (let j = 0; j < 4; j++) { const a = j * PI / 2 + PI / 4, c0 = out ? 7 : r + 6, c1 = out ? r + 6 : 7; arrow(g, cx + c0 * Math.cos(a), cy + c0 * Math.sin(a), cx + c1 * Math.cos(a), cy + c1 * Math.sin(a), INK, 3, { head: 10 }); } }
    else { const d = v > 0 ? -1 : 1, a0 = E.t * 1.6 * d, pts = Array.from({ length: 30 }, (_, j) => [cx + r * Math.cos(a0 + d * j / 29 * 4.6), cy + r * Math.sin(a0 + d * j / 29 * 4.6)]); polyline(g, pts.slice(0, 29), INK, 3); arrow(g, ...pts[26], ...pts[29], INK, 3, { head: 13 }); } g.restore(); }
  polyline(g, circle, tint(INK, .35), 2.5);
  if (walk > 0) { polyline(g, circle.slice(0, Math.max(2, Math.ceil(96 * walk) + 1)), P.violet, 7); const a = walk * TAU, x = RAD2 * Math.cos(a), y = RAD2 * Math.sin(a), px = X(x), py = Y(y), dir = flux ? [Math.cos(a), -Math.sin(a)] : [-Math.sin(a), -Math.cos(a)], f = [p(x, y), q(x, y)], l = Math.hypot(...f) || 1, len = side * .11;
    arrow(g, px, py, px + dir[0] * len, py + dir[1] * len, P.violet, 4, { head: 16 }); arrow(g, px, py, px + f[0] / l * len, py - f[1] / l * len, P.blue, 6, { head: 20 }); dot(g, px, py, 10, INK); }
  let sofar = walk >= 1 ? T.edge : walk > 0 ? simpson(T.edgeAt, 0, walk * TAU, 200) : 0; let infill = 0; if (fill >= 1) infill = T.area; else for (let i = 0; i < nf; i++) { const [x, y, c, v] = A.cells[i]; let part = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const px = x + c * (a + .5) / 3, py = y + c * (b + .5) / 3; if (px * px + py * py < RAD2 * RAD2) part += T.inner(px, py) * c * c / 9; } infill += part; }
  column(g, E, [[`F = (${t[0]}, ${t[1]})`, { weight: 600, color: P.blue, u: E.p(.4) }], [flux ? 'out through the edge' : 'push along the edge', { color: P.violet, weight: 600, gap: 30, u: E.p(2) }], [fix(sofar, 3), { size: 52, weight: 650, color: P.violet, u: E.p(2) }],
    [flux ? 'spreading inside (div)' : 'turning inside (curl)', { weight: 600, gap: 30, u: E.p(6) }], [fix(infill, 3), { size: 52, weight: 650, u: E.p(6) }], ['the same number', { color: P.green, weight: 650, size: 38, gap: 26, u: E.p(9.2) }]], .65, .09);
  plain(g, flux ? '\\oint F\\cdot n\\, ds = \\iint \\nabla\\cdot F\\, dA' : '\\oint F\\cdot dr = \\iint (Q_x - P_y)\\, dA', R.x + R.w * .8, R.y + R.h * .93, { size: Math.min(44, R.w * .026), u: E.p(9.2) });
}
for (const [name, flux, d, as, words, sig] of [
  ['greenstheorem', false, ['x - y', 'x + x y'], ['greens', 'greentheorem', 'circulationandcurl'], ['greens theorem', 'circulation', 'around the boundary'], 'greenstheorem -y, x      (walk the edge of a disc: the total push equals the total curl inside)'],
  ['divergencetheorem', true, ['x + x y^2 / 4', 'y / 2'], ['gausstheorem', 'gaussdivergencetheorem', 'fluxtheorem', 'outwardflux'], ['divergence theorem', 'outward flux', 'flux through the boundary'], 'divergencetheorem x, y      (what flows out through the edge equals what is made inside; in the plane)']]) {
  scene(name, { span: 11, wide: true, as, words, sig, read(raw) { const q = field(raw, d); return q ? { ...q, T: both(q.F[0], q.F[1], flux) } : null; }, draw(g, E) { theorem(g, E, flux); } });
}

/* ---------- Stokes: swell the surface; the rim is the same, so the total through it is the same ---------- */
function stokesNums(F, h) {
  const [P0, Q0, R0] = F, e = 1e-5, d = (f, i, x, y, z) => (f(x + (i === 0 ? e : 0), y + (i === 1 ? e : 0), z + (i === 2 ? e : 0)) - f(x - (i === 0 ? e : 0), y - (i === 1 ? e : 0), z - (i === 2 ? e : 0))) / 2 / e;
  const curl = (x, y, z) => [d(R0, 1, x, y, z) - d(Q0, 2, x, y, z), d(P0, 2, x, y, z) - d(R0, 0, x, y, z), d(Q0, 0, x, y, z) - d(P0, 1, x, y, z)];
  let flux = 0; const nr = 60, na = 120; for (let i = 0; i < nr; i++) { const r = (i + .5) / nr; for (let j = 0; j < na; j++) { const t = (j + .5) / na * TAU, x = r * Math.cos(t), y = r * Math.sin(t), z = h * (1 - r * r), c = curl(x, y, z); flux += (c[0] * 2 * h * x + c[1] * 2 * h * y + c[2]) * r / nr * TAU / na; } }
  return { flux, curl };
}
const rimAt = F => t => { const x = Math.cos(t), y = Math.sin(t); return -F[0](x, y, 0) * Math.sin(t) + F[1](x, y, 0) * Math.cos(t); };
scene('stokes', {
  span: 11, wide: true, as: ['stokestheorem', 'stokessurface', 'surfaceandboundary'], sig: 'stokes -y, x, 0      (a dome on a circle: walk the rim; the curl through any surface on that rim adds to the same)', words: ['stokes theorem', 'stokes', 'surface integral of curl'],
  read(raw) { const q = field(raw, ['z - y', 'x', '-x']); if (!q || q.F.length < 3) return null; const rim = simpson(rimAt(q.F), 0, TAU, 720); return Number.isFinite(rim) ? { ...q, rim } : null; },
  draw(g, E) {
    const { F, t, rim } = E.st, R = E.R, H = E.knob('h', 1.1 * run(E, 5, 2) - .75 * run(E, 7.6, 1.6) + .55 * run(E, 9.6, 1), 0, 1.3, 'height of the dome'), k = Math.min(R.w * .25, R.h * .36), ox = R.x + R.w * .3, oy = R.y + R.h * .66, yaw = .16 * Math.sin(E.t * .35), p = .42;
    const Q = (x, y, z) => { const a = x * Math.cos(yaw) - y * Math.sin(yaw), b = x * Math.sin(yaw) + y * Math.cos(yaw); return [ox + a * k, oy - b * k * p - z * k * .9]; }, depth = (x, y, z) => -(x * Math.sin(yaw) + y * Math.cos(yaw)) * .9 + z * p;
    const nr = 7, na = 36, S = (i, j) => { const r = i / nr, a = j / na * TAU; return [r * Math.cos(a), r * Math.sin(a), H * (1 - r * r)]; }, T = [];
    for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const q = [S(i, j), S(i + 1, j), S(i + 1, j + 1), S(i, j + 1)], m = q.reduce((s, v) => [s[0] + v[0] / 4, s[1] + v[1] / 4, s[2] + v[2] / 4], [0, 0, 0]); T.push({ q, m, d: depth(...m), j }); }
    T.sort((a, b) => a.d - b.d); const ua = E.p(.3, 1);
    for (const { q, m } of T) { const nx = 2 * H * m[0], ny = 2 * H * m[1], l = Math.hypot(nx, ny, 1), lit = clamp((nx * -.35 + ny * -.45 + .82) / l), pts = q.map(v => Q(...v)), col = mix('#FFFFFF', P.violet, (.1 + .22 * (1 - lit)) * ua); fillPoly(g, pts, col); polyline(g, [...pts, pts[0]], mix('#FFFFFF', P.violet, .34 * ua), 1.1); }
    const rimPts = (a0, a1, n = 80) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return Q(Math.cos(a), Math.sin(a), 0); });
    polyline(g, rimPts(0, TAU), tint(INK, .4), 3);
    const N = E.memo('s' + Math.round(H * 100), () => stokesNums(F, Math.round(H * 100) / 100)), walk = run(E, 1.6, 3), uc = E.p(4.2, .8);
    if (uc > 0) { const spots = [[0, 0], ...[0, 1, 2, 3, 4, 5].map(i => [.66, i / 6 * TAU + .3])]; for (const [r, a] of spots) { const x = r * Math.cos(a), y = r * Math.sin(a), z = H * (1 - r * r), c = N.curl(x, y, z), l = Math.hypot(...c); if (l < 1e-6) continue; const s = .36 / Math.max(2, l) * uc * Math.min(2, l) / Math.min(2, l); const A = Q(x, y, z), B = Q(x + c[0] * s, y + c[1] * s, z + c[2] * s); arrow(g, ...A, ...B, P.coral, 5.5, { head: 18 }); dot(g, ...A, 5, P.coral); } }
    if (walk > 0) { polyline(g, rimPts(0, walk * TAU), P.blue, 8); const a = walk * TAU, A = Q(Math.cos(a), Math.sin(a), 0), B = Q(Math.cos(a) - .3 * Math.sin(a), Math.sin(a) + .3 * Math.cos(a), 0); arrow(g, ...A, ...B, P.blue, 7, { head: 22 }); dot(g, ...A, 10, INK); }
    const sofar = walk >= 1 ? rim : walk > 0 ? simpson(rimAt(F), 0, walk * TAU, 200) : 0;
    column(g, E, [[`F = (${t.join(', ')})`, { weight: 600, u: E.p(.4) }], ['walk the rim', { color: P.blue, weight: 600, gap: 30, u: E.p(1.6) }], [fix(sofar, 3), { size: 52, weight: 650, color: P.blue, u: E.p(1.6) }],
      ['curl through the surface', { color: P.coral, weight: 600, gap: 30, u: E.p(4.4) }], [fix(N.flux, 3), { size: 52, weight: 650, color: P.coral, u: E.p(4.4) }], [`dome height ${nice(Math.round(H * 100) / 100)}`, { color: MUTE, u: E.p(5) }], ['same rim, same total', { color: P.green, weight: 650, size: 38, gap: 24, u: E.p(9) }]], .65, .09);
    plain(g, '\\oint F\\cdot dr = \\iint (\\nabla\\times F)\\cdot n\\, dS', R.x + R.w * .78, R.y + R.h * .93, { size: Math.min(44, R.w * .026), u: E.p(9) });
  },
});
