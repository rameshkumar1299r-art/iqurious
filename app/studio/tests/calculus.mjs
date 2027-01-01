// every derivative the engine writes, checked against the slope measured from the function itself; and simplify never changes a value
import { tryParse, fn, D, simp, tidy, tex } from '../expr.js';
const parts = ['x', 'x^2', 'x^3-3x', '1-x', '2-x^2', '-x', '3x+1', 'sin(x)', 'cos(2x)', 'e^x', 'e^(-x)', 'ln(x)', 'sqrt(x)', '1/x', 'tan(x)', 'x/(1+x)', '-x^2', '5', '-3', '2x', 'atan(x)', '1/(1-x)', 'x^(1/2)', 'cosh(x)', 'sqrt(4-x^2)', '2^x'];
const E = [...parts]; for (const a of parts) for (const b of parts) E.push(`(${a})*(${b})`, `(${a})/(${b})`, `(${a})-(${b})`, `(${a})+(${b})`); for (const a of parts) E.push(`(${a})^3`, `sin(${a})`, `e^(${a})`, `ln(${a})`, `sqrt(${a})`, `-(${a})`, `1/(${a})^2`, `x*(${a})^2`, `(${a})^2*(1-x)^3`);
let n = 0, bad = 0; const say = (...a) => { if (++bad <= 25) console.log('BAD', ...a); };
for (const e of E) { const t = tryParse(e); if (!t) { say('unread', e); continue; } const f = fn(t), d = fn(D(t)), s = fn(simp(t)), w = fn(tidy(t)); let seconds; try { seconds = fn(D(D(t))); } catch (q) { say('second', e, q.message); }
  for (const x of [.37, .83, 1.42]) { const h = 1e-5, v = f(x), m = (f(x + h) - f(x - h)) / 2 / h, y = d(x); if (!isFinite(v) || !isFinite(m) || Math.abs(m) > 1e5) continue; n++; if (Math.abs(m - y) > 1e-4 * (1 + Math.abs(m))) { say('slope', e, 'x=' + x, m.toFixed(5), y.toFixed(5), tex(D(t))); break; } if (Math.abs(s(x) - v) > 1e-8 * (1 + Math.abs(v))) { say('simplify', e, v, s(x), tex(simp(t))); break; }
    if (Math.abs(w(x) - v) > 1e-8 * (1 + Math.abs(v))) { say('tidy', e, v, w(x), tex(tidy(t))); break; }
    const m2 = (d(x + h) - d(x - h)) / 2 / h, y2 = seconds?.(x); if (isFinite(m2) && Math.abs(m2) < 1e5 && !(Math.abs(m2 - y2) <= 1e-3 * (1 + Math.abs(m2)))) { say('bend', e, 'x=' + x, m2, y2); break; }
    const back = tryParse(tex(D(t))); if (back) { const z = fn(back)(x); if (isFinite(z) && Math.abs(z - y) > 1e-3 * (1 + Math.abs(y))) { say('written', e, tex(D(t)), z, y); break; } } } }
console.log(`${E.length} functions, ${n} points, ${bad} bad`); process.exitCode = bad ? 1 : 0;
