/* harder worked maths: seeded problems, every line checked by numbers */
const S = process.cwd().replace(/\\/g, '/');
await import('file:///' + S + '/scenes.js');
const { worked } = await import('file:///' + S + '/worked.js');
const { whole } = await import('file:///' + S + '/worked2.js');
const { solve, tryParse, ev, detex } = await import('file:///' + S + '/expr.js');
let seed = 7; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), nz = (a, b) => int(a, b) || 1, pick = L => L[int(0, L.length - 1)];
const sg = v => (v < 0 ? `- ${-v}` : `+ ${v}`);
const bad = []; let probs = 0, lines = 0, declined = 0; const fail = (q, why, t) => bad.push(`${q} :: ${why} :: ${t || ''}`);
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e * (1 + Math.abs(a) + Math.abs(b));
const read = t => tryParse(detex(t.replace(/\\tfrac/g, '\\frac').replace(/\\[,;]/g, ' ').replace(/\\quad/g, ' ')));
const num = (t, env) => { const p = read(t); if (!p) throw new Error('unread ' + t); return ev(p, env); };
const slope = (f, x, h = 1e-5) => (f(x - 2 * h) - 8 * f(x - h) + 8 * f(x + h) - f(x + 2 * h)) / (12 * h);
const PTS = [0.23, 0.41, 0.77, 1.13, 1.37, 2.29, 2.71, -0.63, -1.87];
const agree = (f, g, q, t, e = 1e-5) => { let n = 0; for (const x of PTS) { const a = f(x), b = g(x); if (!Number.isFinite(a + b) || Math.abs(a) > 1e6) continue; n++; if (!near(a, b, e)) { fail(q, `differs at ${x}: ${a} vs ${b}`, t); return; } } if (n < 2) fail(q, 'no points', t); };
const run = (q, f) => { let st; try { st = f(); } catch (e) { fail(q, 'threw ' + e.message); return null; } probs++; if (!st) { declined++; return null; } for (const s of st) { lines++; if (/NaN|undefined|Infinity|null|\[object/.test(s.tex + (s.why || ''))) fail(q, 'junk', s.tex); if (s !== st[0] && !s.why && !s.box) fail(q, 'no reason', s.tex); } return st; };

/* ---- integrals ---- */
// the slope of a side that may hold one "k \int h dx"
const dSide = (side, env) => { const m = /^(.*?)\\int (.*?)\\,dx\s*(.*)$/.exec(side); if (!m) return x => slope(v => num(side, { x: v, ...env }), x); let head = m[1].trim(), k = 1, rest = ''; const cut = /^(.*\S)\s+([+-])\s*([^+]*)$/.exec(head); if (cut) { rest = cut[1]; head = (cut[2] === '-' ? '-' : '') + cut[3]; } if (head === '-') k = -1; else if (head) k = num(head, {}); return x => (rest ? slope(v => num(rest, { x: v }), x) : 0) + k * num(m[2], { x }); };
function integral(src, must = true) {
  const q = 'integrate ' + src, st = run(q, () => worked('integrate', src)); if (!st) { if (must) fail(q, 'declined'); return; }
  const want = tryParse(src), f = x => ev(want, { x }); const last = st[st.length - 1].tex; if (!/\+ C$/.test(last)) { fail(q, 'no +C', last); return; }
  agree(x => slope(v => num(last.replace(/\s*\+ C$/, ''), { x: v }), x), f, q, last);
  let U = null, abc = {};
  for (const { tex: t } of st.slice(1, -1)) {
    if (/^uv /.test(t)) continue;
    let m;
    if ((m = /^u = (.*?)(?:, \\quad du = (.*?)\\,dx|,\\; dv = .*)$/.exec(t))) { U = m[1]; if (m[2]) agree(x => slope(v => num(U, { x: v }), x), x => num(m[2], { x }), q, t); continue; }
    if (/^[A-E] = /.test(t)) { for (const p of t.split(/,\\(?:;|quad) /)) { const [k, v] = p.split(' = '); abc[k] = num(v, {}); } continue; }
    if (/\\,du/.test(t)) { const z = /^\\int (.*?)\\,du = (.*)$/.exec(t); if (!z || !U) { fail(q, 'odd u line', t); continue; } const ux = x => num(U, { x }), g = z[1], G = z[2]; agree(x => slope(v => num(G.replace(/u/g, '(w)').replace(/\\sqrt\{\(w\)\}/g, '\\sqrt{w}'), { w: v }), ux(x)), x => num(g.replace(/u/g, '(w)'), { w: ux(x) }), q, t); continue; }
    if (/^\\int /.test(t) && !/ = /.test(t)) { agree(x => num(t.replace(/^\\int /, '').replace(/\\,dx$/, ''), { x }), f, q, t); continue; }
    if (/^I = \\int/.test(t)) { agree(dSide(t.slice(4)), f, q, t); continue; }
    if (/(^|\W)I(\W|$)/.test(t)) { const [l, r] = t.split(' = '); const side = s => { let c = 0, o = s; const m2 = /^(.*?)\s*([+-])?\s*((?:\\frac\{\d+\}\{\d+\}|[\d.]+)?)(?:\\,)?I$/.exec(s); if (m2) { o = m2[1]; c = (m2[2] === '-' || (!m2[2] && o === '-') ? -1 : 1) * (m2[3] ? num(m2[3], {}) : 1); if (o === '-') o = ''; } const d = o ? dSide(o) : () => 0; return x => c * f(x) + d(x); }; agree(side(l), side(r), q, t, 1e-4); continue; }
    if (/A|B/.test(t.split(' = ')[1] || '')) { if (/\\frac\{A/.test(t) || /= .*\\frac/.test(t)) { pf.push([q, t, abc]); } else pf.push([q, t, abc]); continue; }
    if (/ = /.test(t)) agree(x => num(t.split(' = ')[0].replace(/^\\int /, '').replace(/\\,dx$/, ''), { x }), x => num(t.split(' = ').pop().replace(/^\d*\s*\\int /, '').replace(/\\,dx$/, ''), { x }), q, t);
  }
  // identities that hold the unknown letters: now the letters are known
  while (pf.length) { const [q2, t, a] = pf.pop(); const sub = s => s.replace(/\\frac|\\left|\\right|\\[a-z]+|[A-E]/g, m => (m.length === 1 ? `(${a[m] < 0 ? '-' : ''}${Math.abs(a[m])})` : m)); const [l, r] = t.split(' = '); if (Object.keys(a).length) agree(x => num(sub(l), { x }), x => num(sub(r), { x }), q2, t); }
}
const pf = [];
for (let i = 0; i < 12; i++) {
  const a = nz(1, 4), b = nz(-4, 4), k = nz(2, 3);
  integral(`${a} x^2 e^(${k}x)`); integral(`${a} x sin(${k}x)`); integral(`x^${int(1, 3)} ln x`);
  integral(`e^(${a}x) sin(${k}x)`); integral(`e^(-x) cos(${a}x)`);
  integral(`${a}/(x^2 ${sg(-(b * b + a) === 0 ? -1 : 0)} - ${k * k})`.replace(' + 0', ''));
  integral(`(${a}x ${sg(b)})/((x-${k})(x+${a}))`); integral(`${a}/(x (x-${k}) (x+${k}))`); integral(`(x+${a})/(x^2 (x-${k}))`); integral(`(${a}x^2+${k})/((x-${a})(x^2+${k * k}))`); integral(`${a}/((x-${k})^2 (x+1))`);
  integral(`sin^${int(2, 5)}(${a}x)`); integral(`${k} cos^${int(2, 5)} x`); integral(`sin^${int(1, 3)} x cos^${int(1, 3)} x`); integral(`sin(${a + 3}x) cos(${k}x)`); integral(`sin(${a + 3}x) sin(${k}x)`); integral(`cos(${a + 3}x) cos(${k}x)`);
  integral(`tan^3(${a}x)`); integral(`sec^4(${a}x)`); integral(`sec(${a}x)`); integral(`${a} x cos(x^2 ${sg(b)})`); integral(`x^2 (x^3 + ${a})^4`); integral(`cos x/(1+sin^2 x)`); integral(`${a} x/(x^2+${k})`);
}
/* ---- differential equations ---- */
const odeCheck = (src, F, ic) => {
  const st = run(src, () => whole(src)); if (!st) { fail(src, 'declined'); return; }
  const y = st.fn; if (!y) return; agree(x => slope(y, x, 1e-4), x => F(x, y(x)), src, 'solution', 1e-4); if (ic && !near(y(0), ic, 1e-6)) fail(src, 'start value', st[st.length - 1].tex);
  const fin = st[st.length - 1].tex; if (ic && /^y = /.test(fin)) agree(x => num(fin.slice(4), { x }), y, src, fin);
  const c0 = st.c0;
  for (const { tex: t } of st.slice(1)) {
    if (/^\\left\(.*\\right\)' = /.test(t)) { const m = /^\\left\((.*)\\,y\\right\)' = (.*)$/.exec(t) || /^\\left\((.*?) *y\\right\)' = (.*)$/.exec(t); if (m) agree(x => slope(v => num(m[1], { x: v }) * y(v), x, 1e-4), x => num(m[2], { x }), src, t, 1e-4); else fail(src, 'unread', t); continue; }
    if (/(\+ C|\+ c)$/.test(t) && / = /.test(t)) { const [l, r] = t.split(' = '); const g = x => num(l.replace(/\\,y$/, ' \\cdot w').replace(/(?<![a-z\\])y/g, '(w)'), { x, w: y(x) }) - num(r.replace(/\s*\+ [Cc]$/, ''), { x }); const C = PTS.map(g).filter(Number.isFinite); if (C.length > 1 && C.some(v => !near(v, C[0], 1e-4))) fail(src, 'not a constant ' + C.slice(0, 3), t); continue; }
    if (ic === undefined && /^y = /.test(t) && /[CA]/.test(t)) { const s = t.slice(4).replace(/\bC\b|C(?=e\^)/g, `(${c0})`).replace(/^A(?=e)/, `(${c0})`); agree(x => num(s, { x }), y, src, t); }
  }
};
for (let i = 0; i < 14; i++) {
  const a = nz(1, 4), b = nz(-4, 4), y0 = int(1, 5);
  odeCheck(`dy/dx = ${a} x y`, (x, y) => a * x * y); odeCheck(`dy/dx = ${a} y, y(0) = ${y0}`, (x, y) => a * y, y0);
  odeCheck(`y' + ${a}y = ${a * y0 + a}, y(0) = ${y0}`, (x, y) => a * y0 + a - a * y, y0);
  odeCheck(`dy/dx + ${a}y = ${y0} x`, (x, y) => y0 * x - a * y); odeCheck(`dy/dx - ${a}y = e^(${a + 1}x)`, (x, y) => Math.exp((a + 1) * x) + a * y);
  const nn = int(1, 3); odeCheck(`dy/dx + ${a}y/x = x^${nn}`.replace(' 1y', ' y'), (x, y) => x ** nn - a * y / x);
  odeCheck(`dy/dx = ${a} x y^2, y(0) = ${y0}`, (x, y) => a * x * y * y, y0); odeCheck(`dy/dx = x/y, y(0) = ${y0}`, (x, y) => x / y, y0);
  odeCheck(`dy/dx = ${a}x e^(-y)`, (x, y) => a * x * Math.exp(-y)); odeCheck(`dy/dx = ${a} y ${sg(b * a)}, y(0) = ${y0}`, (x, y) => a * y + a * b, y0);
  // second order, all three kinds of root
  const r1 = int(-4, 2); let r2 = int(-4, 2); if (r2 === r1) r2 = r1 + 1; const p = int(-3, 1), w = int(1, 4), v0 = int(-3, 3);
  for (const [bb, cc, kind] of [[-(r1 + r2), r1 * r2, 2], [-2 * r1, r1 * r1, 1], [-2 * p, p * p + w * w, 0]]) {
    const yv = i % 2 ? (cc ? cc * a : 0) : 0, term = (k, n) => (k ? ` ${k < 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}${n}` : ''), eq = `y''${term(bb, "y'")}${term(cc, 'y')} = ${yv}`;
    for (const ic of [false, true]) { const q = ic ? `${eq}, y(0) = ${y0}, y'(0) = ${v0}` : eq, st = run(q, () => whole(q)); if (!st) { fail(q, 'declined'); continue; } const fin = st[st.length - 1].tex.slice(4);
      for (const [A, B] of ic ? [[0, 0]] : [[1.3, -.4], [.2, 2]]) { const f = x => num(fin.replace(/A/g, `(${A})`).replace(/B/g, `(${B})`), { x }); agree(x => { const h = 1e-3, d2 = (-f(x + 2 * h) + 16 * f(x + h) - 30 * f(x) + 16 * f(x - h) - f(x - 2 * h)) / (12 * h * h); return d2 + bb * slope(f, x); }, x => yv - cc * f(x), q, fin, 1e-3); if (ic) { if (!near(f(0), y0, 1e-6) || !near(slope(f, 0), v0, 1e-5)) fail(q, 'start values', fin); } }
      const m = st.find(z => /^m = /.test(z.tex)).tex; if ((kind === 2 && !/or/.test(m)) || (kind === 1 && !/twice/.test(m)) || (kind === 0 && !/i/.test(m.replace('twice', '')))) fail(q, 'wrong root case', m); }
  }
}
/* ---- trig equations in a range ---- */
for (let i = 0; i < 90; i++) {
  const f = pick(['sin', 'cos', 'tan']), k = pick([1, 1, 2, 3]), v = pick(f === 'tan' ? [1, -1, 0, 3] : [0.5, -0.5, 1, -1, 0, 0.3, 2]), deg = i % 2, quad = i % 5 === 4 && f !== 'tan', arg = k === 1 ? 'x' : `${k}x`;
  const v2 = pick([1, -1, 0, 0.5].filter(z => z !== v)), eq = quad ? `${f}^2 x - ${v + v2} ${f} x + ${v * v2} = 0` : `2 ${f}(${arg}) = ${2 * v}`, hi = deg ? 360 : 2 * Math.PI, q = `${eq} for 0 <= x <= ${deg ? 360 : '2pi'}`;
  const st = run(q, () => solve(q)); if (!st) { if (!quad) fail(q, 'declined'); continue; }
  const g = x => { const r = deg ? x * Math.PI / 180 : x, z = Math[f]((quad ? 1 : k) * r); return quad ? (z - v) * (z - v2) : z - v; };
  const truth = []; const N = 7200; for (let j = 0; j <= N; j++) { const x = hi * j / N, y = g(x); if (Math.abs(y) < 1e-9) truth.push(x); else if (j < N) { const z = g(hi * (j + 1) / N); if (y * z < 0 && Math.abs(y - z) < 1 && Math.abs(z) >= 1e-9) { let p = x, r = hi * (j + 1) / N; for (let n = 0; n < 60; n++) { const c = (p + r) / 2; if (g(p) * g(c) <= 0) r = c; else p = c; } truth.push(p); } } }
  if (truth.length !== st.roots.length || truth.some(x => !st.roots.some(r => near(r, x, 1e-7)))) fail(q, `roots ${st.roots.map(r => r.toFixed(2))} want ${truth.map(r => r.toFixed(2))}`);
}
/* ---- logs, exponentials, absolute values ---- */
const eqn = (q, g, xs) => { const st = run(q, () => solve(q)); if (!st) { fail(q, 'declined'); return; } const R = st.roots || []; if (!st.roots) fail(q, "not my working"); if (R.length !== xs.length || xs.some(x => !R.some(r => near(r, x, 1e-6)))) fail(q, `roots ${R} want ${xs}`); for (const { tex: t } of st.slice(1)) { if (/\\text|\\ge|\\le|\\;or|\\Rightarrow/.test(t) || !/=/.test(t)) continue; if (!/x/.test(t)) continue; const parts = t.split(' = '); if (/^x/.test(parts[0]) || parts[0] === 'x') continue; for (const r of R) { const v = parts.map(p => num(p.replace(/\\log_\{(\d+)\} x/g, '(\\ln x/\\ln $1)'), { x: r })); if (v.some(z => !near(z, v[0], 1e-6))) fail(q, 'line false at root ' + r, t); } } };
for (let i = 0; i < 20; i++) {
  const b = pick([2, 3, 5]), n = int(1, 4), d = int(-5, 5), r = int(1, 8), s = int(1, 6);
  eqn(`log${b}(x ${sg(d)}) = ${n}`.replace(' + 0', ''), null, [b ** n - d]);
  eqn(`ln x + ln(x - ${s}) = ln ${(r + s) * r}`, null, [r + s]);
  eqn(`log(x) + log(x - ${s}) = log(${(r + s) * r})`, null, [r + s]);
  const p = pick([1, 2, 3, 4, -2]), t = pick([3, 5, 7].filter(z => z !== p)); eqn(`e^(2x) - ${p + t} e^x + ${p * t} = 0`.replace('- -', '+ ').replace('+ -', '- '), null, [p, t].filter(z => z > 0).map(Math.log).sort((a, c) => a - c));
  const m = nz(-4, 4), c = int(-6, 6), e = pick([2, 3, -2].filter(z => Math.abs(z) !== Math.abs(m))), g2 = int(-6, 6);
  { const xs = [...new Set([1, -1].map(sn => (sn * g2 - c) / (m - sn * e)).filter(x => near(Math.abs(m * x + c), e * x + g2, 1e-9)))]; const q = `|${m}x ${sg(c)}| = ${e}x ${sg(g2)}`; eqn(q, null, xs); }
  { const xs = [...new Set([1, -1].map(sn => (sn * g2 - c) / (m - sn * e)))]; eqn(`|${m}x ${sg(c)}| = |${e}x ${sg(g2)}|`, null, xs); }
  // inequalities with a size
  const o = pick(['<', '<=', '>', '>=']), bb = int(1, 9), q = `|${m}x ${sg(c)}| ${o} ${bb}`, st = run(q, () => worked('unequal', q)); if (!st) { fail(q, 'declined'); continue; }
  const holds = x => { const L = Math.abs(m * x + c); return o === '<' ? L < bb : o === '<=' ? L <= bb : o === '>' ? L > bb : L >= bb; };
  const test = (t, x) => t.split('\\;\\text{or}\\;').some(part => { const bits = part.replace(/\\left\||\\right\|/g, '|').split(/\s(<|>|\\le|\\ge)\s/); let ok = true; for (let j = 1; j < bits.length; j += 2) { const a = num(bits[j - 1], { x }), z = num(bits[j + 1], { x }), op = bits[j]; ok = ok && (op === '<' ? a < z : op === '>' ? a > z : op === '\\le' ? a <= z + 1e-9 : a >= z - 1e-9); } return ok; });
  for (const { tex: t } of st) for (let x = -20.0137; x < 20; x += 0.37) if (test(t, x) !== holds(x)) { fail(q, 'wrong set at ' + x, t); break; }
}
/* ---- division and the factor theorem ---- */
const poly = c => c.map((v, i) => [v, i]).reverse().filter(z => z[0]).map(([v, i], n) => `${n ? (v < 0 ? ' - ' : ' + ') : v < 0 ? '-' : ''}${Math.abs(v) === 1 && i ? '' : Math.abs(v)}${i ? (i > 1 ? `x^${i}` : 'x') : ''}`).join('');
for (let i = 0; i < 30; i++) {
  const P = [int(-9, 9), int(-9, 9), int(-5, 5), nz(1, 3), i % 2 ? nz(-2, 2) : 0], D = i % 3 ? [nz(-5, 5), pick([1, 1, 2])] : [nz(-4, 4), int(-3, 3), 1], q = `divide ${poly(P)} by ${poly(D)}`, st = run(q, () => whole(q)); if (!st) { fail(q, 'declined'); continue; }
  const p = x => P.reduce((s, c, j) => s + c * x ** j, 0), d = x => D.reduce((s, c, j) => s + c * x ** j, 0);
  for (const { tex: t } of st.slice(1)) { const [l, r] = t.split(' = '); agree(x => num(l, { x }), x => num(r, { x }), q, t); }
  agree(x => num(st[st.length - 1].tex.split(' = ')[1], { x }), x => p(x) / d(x), q, 'final');
  const a = int(-3, 3) || 2; for (const q2 of [`is (x ${sg(-a)}) a factor of ${poly(P)}`, `remainder when ${poly(P)} is divided by x ${sg(-a)}`]) { const s2 = run(q2, () => whole(q2)); if (!s2) { fail(q2, 'declined'); continue; } if (!near(s2.value, p(a))) fail(q2, 'value'); const m = /^f\((.*?)\) = (.*) = (.*)$/.exec(s2[2].tex); if (!m || !near(num(m[2], {}), p(a)) || !near(num(m[3], {}), p(a))) fail(q2, 'substitution', s2[2].tex); if (/factor/.test(q2) && /not/.test(s2[s2.length - 1].tex) !== (Math.abs(p(a)) > 1e-9)) fail(q2, 'verdict'); }
}
/* ---- induction ---- */
const SUMS = [['1+2+3+...+n', 'n(n+1)/2', k => k], ['1^2+2^2+...+n^2', 'n(n+1)(2n+1)/6', k => k * k], ['1^3+2^3+...+n^3', 'n^2(n+1)^2/4', k => k ** 3], ['1+3+5+...+(2n-1)', 'n^2', k => 2 * k - 1], ['2+4+6+...+2n', 'n(n+1)', k => 2 * k], ['1+2+4+...+2^(n-1)', '2^n - 1', k => 2 ** (k - 1)], ['1+3+9+...+3^(n-1)', '(3^n - 1)/2', k => 3 ** (k - 1)], ['1*2+2*3+...+n(n+1)', 'n(n+1)(n+2)/3', k => k * (k + 1)], ['2+5+8+...+(3n-1)', 'n(3n+1)/2', k => 3 * k - 1], ['1+5+9+...+(4n-3)', 'n(2n-1)', k => 4 * k - 3]];
for (const [l, r, f] of SUMS) {
  const q = `prove by induction that ${l} = ${r}`, st = run(q, () => whole(q)); if (!st) { fail(q, 'declined'); continue; }
  const sum = n => { let s = 0; for (let j = 1; j <= n; j++) s += f(j); return s; };
  for (const { tex: t } of st.slice(2, -1)) { let prev = null; const parts = t.split(' = '); if (parts[0] === '' || /^= /.test(t)) continue;
    for (let k = 1; k <= 6; k++) { const v = parts.map(p => { const z = /\\cdots \+ /.exec(p); if (!z) return num(p, { k }); const after = p.slice(z.index + z[0].length); const two = after.split(/ \+ (?=\\left\(|[^+]*\^\{k \+)/); return sum(k) + (two.length > 1 ? num(two.slice(1).join(' + '), { k }) : p.includes(tailOf(st)) && after !== tailOf(st) ? num(after.slice(tailOf(st).length).replace(/^ \+ /, ''), { k }) : 0); }); if (v.some(z => !near(z, v[0]))) { fail(q, `k=${k} ${v}`, t); break; } prev = v; } }
  const tidied = st.find(z => /^= /.test(z.tex)); if (tidied) for (let k = 1; k <= 5; k++) if (!near(num(tidied.tex.slice(2), { k }), sum(k + 1))) fail(q, 'last step', tidied.tex);
  const no = `prove that ${l} = ${r} + 1`; if (whole(no)) fail(no, 'proved something false');
}
function tailOf(st) { return st[2].tex.split(' = ')[0].split('\\cdots + ')[1]; }
/* ---- physics ---- */
const bare = t => t.replace(/\\,\\mathrm\{(?:[^{}]|\{[^{}]*\})*\}(?:\^\{?-?\d\}?)?/g, '').replace(/\\,\\Omega|\\,\\mathrm\{k\}\\Omega/g, '').replace(/\\times 10\^\{(-?\d+)\}/g, '\\cdot 10^{$1}');
function phys(q, ans) {
  const st = run(q, () => whole(q)); if (!st) { fail(q, 'declined'); return; }
  if (!near(st.value, ans, 1e-6)) fail(q, `answer ${st.value} want ${ans}`);
  for (const { tex: t } of st) { const m = /^(\S+) = (.*)$/.exec(t); if (!m || !/mathrm|Omega/.test(m[2]) || /quad/.test(t)) continue; const eq = bare(m[2]).split(' = '); if (eq.length === 1 && /\\frac|\\left|\\sqrt|\\tfrac/.test(eq[0])) { const next = st[st.findIndex(z => z.tex === t) + 1], v = num(eq[0], {}), shown = num(bare(next.tex.split(/ = | \\approx /)[1]), {}); if (!near(v, shown, 6e-3)) fail(q, `substitution gives ${v}, line says ${shown}`, t); } }
  const fin = num(bare(st[st.length - 1].tex.split(/ = | \\approx /)[1]), {}); if (!near(fin, ans, 6e-3)) fail(q, `shown ${fin} want ${ans}`);
}
for (let i = 0; i < 12; i++) {
  const a = int(2, 6), t = int(3, 12), u = int(10, 30), s = int(20, 90), m = int(2, 40), F = int(10, 500), V = pick([6, 9, 12, 230]), R = int(2, 50), I = int(2, 9), n = int(1, 5), C = int(10, 90), kPa = int(80, 300);
  phys(`A car accelerates from rest at ${a} m/s^2 for ${t} s. How far does it travel?`, a * t * t / 2);
  phys(`A car moving at ${u} m/s accelerates uniformly at ${a} m/s^2 for ${t} seconds. What is its final speed?`, u + a * t);
  phys(`A car brakes from ${u} m/s and comes to rest in ${s} m. Find the deceleration.`, -u * u / (2 * s));
  phys(`A stone is dropped from a height of ${s} m. How long does it take to fall?`, Math.sqrt(2 * s / 9.81));
  phys(`A ${m * 100} kg car accelerates from rest to ${u} m/s in ${t} s. Find the force.`, m * 100 * u / t);
  phys(`What force is needed to give a ${m} kg mass an acceleration of ${a} m/s^2?`, m * a);
  phys(`How much work is done when a force of ${F} N pushes a box ${s} m?`, F * s);
  phys(`A motor does ${F * 100} J of work in ${t} s. What is its power?`, F * 100 / t);
  phys(`Find the kinetic energy of a ${m} kg ball moving at ${u} m/s.`, m * u * u / 2);
  phys(`Find the potential energy of a ${m} kg box at a height of ${t} m.`, m * 9.81 * t);
  phys(`What is the momentum of a ${m} kg trolley moving at ${a} m/s?`, m * a);
  phys(`What is the weight of a ${m} kg bag?`, m * 9.81);
  phys(`Find the current when a ${V} V battery is connected to a ${R} ohm resistor.`, V / R);
  phys(`A current of ${I} A flows through a ${R} Ω resistor. What is the power?`, I * I * R);
  phys(`A heater draws ${I} A from a 230 V supply. How much energy does it use in ${t} minutes?`, 230 * I * t * 60);
  phys(`A current of ${I} A flows for ${t} minutes. What charge passes?`, I * t * 60);
  phys(`Calculate the volume of ${n} mol of gas at ${C} °C and ${kPa} kPa.`, n * 8.314 * (C + 273.15) / (kPa * 1000));
  phys(`Find the pressure of ${n} mol of gas in ${t} L at ${C + 280} K.`, n * 8.314 * (C + 280) / (t / 1000));
  phys(`A train travels ${s} km in ${t} hours. What is its speed?`, s * 1000 / (t * 3600));
}
for (const q of ['I ran 5 km in 30 minutes yesterday, how nice', 'A block slides down a slope at 30 degrees for 2 s. Find the distance.', 'A ball is thrown upwards at 10 m/s. How high does it go?', 'Two resistors of 4 ohm and 6 ohm are in parallel on 12 V. Find the current.', 'A 5 kg box is pushed with 20 N against 4 N of friction. Find the acceleration.', 'A car travels at 20 m/s for 5 s then brakes. How far does it go?', 'Find the meaning of 42 in the story.', 'prove that everyone needs sleep', 'divide the cake by 8', 'we solved it in 2 minutes']) if (whole(q)) fail(q, 'should not answer');
for (const q of ["y'' + x y = 0", 'dy/dx = sin(x y)', "y'' + 5y' + 6y = sin x", 'sin x = x for 0 <= x <= 2pi', 'sin x + cos x = 1 for 0 <= x <= 2pi']) { let r = whole(q); if (!r && !/dy/.test(q)) try { r = solve(q); } catch { r = null; } if (r && !/found by computer|computer/.test(JSON.stringify(r))) fail(q, 'should decline', r[r.length - 1].tex); }

console.log(`${probs} problems, ${lines} lines checked by numbers, ${declined} declined, ${bad.length} bad`);
const seen = {}; for (const b of bad) { const k = b.split(' :: ')[1].slice(0, 12); seen[k] = (seen[k] || 0) + 1; if (seen[k] <= 3) console.log(' ', b.slice(0, 220)); }
process.exit(bad.length ? 1 : 0);
