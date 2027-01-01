/* The maths brain. No DOM, no eval.
   parse('x^2 sin x') → tree · fn(tree) → JS function · diff · simp · tex(tree) · toTeX('any typed maths') → mini-TeX
   derive() and solve() write their own worked steps; Guard checks the steps somebody else wrote. */

const FUNS = { sin: Math.sin, cos: Math.cos, tan: Math.tan, sec: x => 1 / Math.cos(x), csc: x => 1 / Math.sin(x), cot: x => 1 / Math.tan(x), asin: Math.asin, acos: Math.acos, atan: Math.atan, arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, ln: Math.log, log: Math.log10, exp: Math.exp, sqrt: Math.sqrt, abs: Math.abs, cbrt: Math.cbrt, floor: Math.floor, sign: Math.sign };
const GREEK = ['alpha', 'beta', 'gamma', 'delta', 'epsilon', 'zeta', 'eta', 'theta', 'kappa', 'lambda', 'mu', 'nu', 'xi', 'rho', 'sigma', 'tau', 'phi', 'chi', 'psi', 'omega', 'Gamma', 'Delta', 'Theta', 'Lambda', 'Sigma', 'Phi', 'Psi', 'Omega', 'pi'];
const UG = { 'π': 'pi', 'θ': 'theta', 'α': 'alpha', 'β': 'beta', 'γ': 'gamma', 'δ': 'delta', 'ε': 'epsilon', 'λ': 'lambda', 'μ': 'mu', 'ν': 'nu', 'ρ': 'rho', 'σ': 'sigma', 'τ': 'tau', 'φ': 'phi', 'ψ': 'psi', 'ω': 'omega', 'Δ': 'Delta', 'Ω': 'Omega', 'Σ': 'Sigma', 'Φ': 'Phi', 'η': 'eta' };
const SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9, 'ⁿ': 'n', '⁻': '-' };
const SUB = { '₀': 0, '₁': 1, '₂': 2, '₃': 3, '₄': 4, '₅': 5, '₆': 6, '₇': 7, '₈': 8, '₉': 9 };

export function norm(s) {
  s = String(s).replace(/[−–—](?=\s*[\dA-Za-z(\\])/g, '-').replace(/[×⋅·∙]/g, '*').replace(/÷/g, '/').replace(/\*\*/g, '^').replace(/√\s*\(/g, 'sqrt(').replace(/√\s*([\w.]+)/g, 'sqrt($1)').replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/≠/g, '!=').replace(/≈/g, '~=').replace(/∞/g, 'infinity').replace(/→/g, '->').replace(/[′’]/g, "'");
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁻]+/g, m => '^(' + [...m].map(c => SUP[c]).join('') + ')').replace(/[₀-₉]+/g, m => '_' + [...m].map(c => SUB[c]).join(''));
  return s.replace(/[πθαβγδελμνρστφψωΔΩΣΦη]/g, c => ' ' + UG[c] + ' ');
}
// TeX typed by a model → plain maths, as far as the brain needs it
export function detex(s) {
  s = s.replace(/\$|\\displaystyle|\\left|\\right|\\!|\\,|\\;|\\quad/g, '').replace(/\\(?:text|mathrm|operatorname)\{([^}]*)\}/g, '$1');
  for (let i = 0; i < 6; i++) s = s.replace(/\\d?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\sqrt\s*\[([^\]]*)\]\s*\{([^{}]*)\}/g, '(($2)^(1/($1)))').replace(/\\sqrt\s*\{([^{}]*)\}/g, 'sqrt($1)').replace(/([\^_])\{([^{}]*)\}/g, (m, a, b) => a + (a === '^' ? `(${b})` : b));
  return s.replace(/\\cdot|\\times/g, '*').replace(/\\div/g, '/').replace(/\\(to|rightarrow)/g, '->').replace(/\\leq?/g, '<=').replace(/\\geq?/g, '>=').replace(/\\([a-zA-Z]+)/g, ' $1 ').replace(/[{}]/g, '');
}

/* ---------- tree ---------- */
const N = v => ({ k: 'n', v }), Va = v => ({ k: 'v', v }), B = (o, a, b) => ({ k: o, a, b }), Fn = (f, a) => ({ k: 'f', f, a }), Neg = a => ({ k: 'neg', a });
const lex = s => {
  const out = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    let m;
    if ((m = /^\d+(\.\d+)?|^\.\d+/.exec(s.slice(i)))) { out.push({ t: 'n', v: +m[0], s: m[0], i }); i += m[0].length; continue; }
    if ((m = /^log(?:_\{?(\d+)\}?|(\d+)(?=\s*\())/.exec(s.slice(i)))) { out.push({ t: 'f', v: 'log', base: +(m[1] || m[2]), i }); i += m[0].length; continue; }
    if ((m = /^[A-Za-z]+/.exec(s.slice(i)))) {
      let w = m[0];
      const hit = Object.keys(FUNS).filter(f => w.startsWith(f)).sort((a, b) => b.length - a.length)[0];
      const gk = GREEK.filter(f => w.startsWith(f)).sort((a, b) => b.length - a.length)[0];
      if (w === 'infinity' || w === 'inf') { out.push({ t: 'n', v: Infinity, i }); i += w.length; continue; }
      if (hit && (hit.length > 2 || w === hit || hit === 'ln')) { out.push({ t: 'f', v: hit, i }); i += hit.length; continue; }
      if (gk && (gk.length > 2 || w === gk)) { out.push({ t: 'v', v: gk, i }); i += gk.length; continue; }
      let nm = w[0]; i++;
      const sb = /^_([A-Za-z0-9]+)/.exec(s.slice(i)); if (sb) { nm += '_' + sb[1]; i += sb[0].length; }
      out.push({ t: 'v', v: nm, i }); continue;
    }
    if ('+-*/^(),|=[]'.includes(c)) { out.push({ t: c === '[' ? '(' : c === ']' ? ')' : c, i }); i++; continue; }
    throw new Error('char ' + c);
  }
  return out;
};
export function parse(src) {
  const q = lex(norm(/\\/.test(src) ? detex(src) : src)); let i = 0;
  const pk = () => q[i] && q[i].t, eat = t => { if (pk() !== t) throw new Error('want ' + t); return q[i++]; };
  let bars = 0;
  const starts = () => { const t = pk(); return t === 'n' || t === 'v' || t === 'f' || t === '(' || (t === '|' && !bars); };
  const sum = () => { let a = term(); while (pk() === '+' || pk() === '-') { const o = q[i++].t; a = B(o, a, term()); } return a; };
  // a letter product under a slash belongs together: a/bc = a/(bc); 1/2x = (1/2)x
  const term = () => { let a = un(); for (;;) { const t = pk(); if (t === '*') { i++; a = B('*', a, un()); } else if (t === '/') { i++; const num = pk() === 'n' || pk() === '('; let b = un(); if (!num) while (pk() === 'v') b = B('*', b, pow()); a = B('/', a, b); } else if (starts()) a = B('*', a, pow()); else return a; } };
  const un = () => { if (pk() === '-') { i++; return Neg(un()); } if (pk() === '+') { i++; return un(); } return pow(); };
  const pow = () => { const a = atom(); if (pk() === '^') { i++; return B('^', a, un()); } return a; };
  const atom = () => {
    const t = q[i++]; if (!t) throw new Error('end');
    if (t.t === 'n') return N(t.v);
    if (t.t === 'v') return t.v === 'pi' ? { k: 'c', v: 'pi' } : t.v === 'e' ? { k: 'c', v: 'e' } : Va(t.v);
    if (t.t === '(') { const a = sum(); eat(')'); return a; }
    if (t.t === '|') { bars++; const a = sum(); eat('|'); bars--; return Fn('abs', a); }
    if (t.t === 'f') {
      let p = null; if (pk() === '^') { i++; p = atom(); }
      let a; if (pk() === '(') { i++; a = sum(); eat(')'); } else { a = un(); while ((pk() === 'v' || pk() === 'n') ) a = B('*', a, pow()); }
      if (t.base > 1) { const q2 = B('/', Fn('ln', a), Fn('ln', N(t.base))); q2.logb = t.base; return p ? B('^', q2, p) : q2; }
      const r = Fn(t.v, a); return p ? (p.k === 'neg' && FUNS['a' + t.v] ? Fn('a' + t.v, a) : B('^', r, p)) : r;
    }
    throw new Error('tok ' + t.t);
  };
  const r = sum(); if (i < q.length) throw new Error('extra'); return r;
}
export const tryParse = s => { try { return parse(s); } catch (e) { return null; } };
export function ev(t, env) {
  switch (t.k) {
    case 'n': return t.v; case 'c': return t.v === 'pi' ? Math.PI : Math.E;
    case 'v': return t.v in env ? env[t.v] : NaN;
    case 'neg': return -ev(t.a, env); case 'f': return FUNS[t.f](ev(t.a, env));
    case '+': return ev(t.a, env) + ev(t.b, env); case '-': return ev(t.a, env) - ev(t.b, env);
    case '*': return ev(t.a, env) * ev(t.b, env); case '/': return ev(t.a, env) / ev(t.b, env);
    case '^': { const a = ev(t.a, env), b = ev(t.b, env); if (a < 0 && t.b.k === '/' && t.b.b.k === 'n' && t.b.b.v % 2 === 1) { const r = Math.pow(-a, b); return ev(t.b.a, env) % 2 ? -r : r; } return Math.pow(a, b); }
  }
}
export const vars = (t, s = new Set()) => { if (!t) return s; if (t.k === 'v') s.add(t.v); vars(t.a, s); vars(t.b, s); return s; };
export const has = (t, x) => vars(t).has(x);
// a fast closure: f(x, params)
export function fn(t, x = 'x', params = {}) { const env = { ...params }; return v => { env[x] = v; return ev(t, env); }; }

/* ---------- simplify, differentiate ---------- */
const isN = (t, v) => t.k === 'n' && (v === undefined || t.v === v);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// a whole number or a plain fraction of whole numbers, as [top, bottom]
const rat = t => (t.k === 'n' && Number.isInteger(t.v) ? [t.v, 1] : t.k === 'neg' ? (r => r && [-r[0], r[1]])(rat(t.a)) : t.k === '/' && t.a.k === 'n' && t.b.k === 'n' && Number.isInteger(t.a.v) && Number.isInteger(t.b.v) && t.b.v ? [t.a.v, t.b.v] : null);
const unrat = (p, q) => { if (q < 0) { p = -p; q = -q; } const g = gcd(Math.abs(p), q) || 1; p /= g; q /= g; const z = q === 1 ? N(Math.abs(p)) : B('/', N(Math.abs(p)), N(q)); return p < 0 ? (q === 1 ? N(p) : Neg(z)) : z; };
export function simp(t) {
  if (!t || t.k === 'n' || t.k === 'v' || t.k === 'c') return t;
  if (t.k === 'f') { const a = simp(t.a); if (t.f === 'ln' && a.k === 'c' && a.v === 'e') return N(1); return Fn(t.f, a); }
  if (t.k === 'neg') { const a = simp(t.a); return a.k === 'n' ? N(-a.v) : a.k === 'neg' ? a.a : Neg(a); }
  const a = simp(t.a), b = simp(t.b), o = t.k;
  if (a.k === 'n' && b.k === 'n') { const v = ev(B(o, a, b), {}); if (Number.isInteger(v) || (o !== '/' && Math.abs(v * 1e4 - Math.round(v * 1e4)) < 1e-9)) return N(v); }
  if ('+-*'.includes(o)) { const p = rat(a), q = rat(b); if (p && q && (p[1] !== 1 || q[1] !== 1)) return o === '*' ? unrat(p[0] * q[0], p[1] * q[1]) : unrat(p[0] * q[1] + (o === '+' ? 1 : -1) * q[0] * p[1], p[1] * q[1]); }
  if (o === '^' && a.k === '^' && b.k === 'n' && Number.isInteger(b.v)) return simp(B('^', a.a, B('*', b, a.b)));
  if (o === '+') { if (isN(a, 0)) return b; if (isN(b, 0)) return a; if (b.k === 'neg') return simp(B('-', a, b.a)); if (b.k === 'n' && b.v < 0) return B('-', a, N(-b.v)); if (same(a, b)) return simp(B('*', N(2), a)); if (b.k === '*' && b.a.k === 'n' && b.a.v < 0) return B('-', a, simp(B('*', N(-b.a.v), b.b))); }
  if (o === '-') { if (isN(b, 0)) return a; if (isN(a, 0)) return simp(Neg(b)); if (same(a, b)) return N(0); if (b.k === 'neg') return simp(B('+', a, b.a)); if (b.k === 'n' && b.v < 0) return B('+', a, N(-b.v)); }
  if (o === '*') {
    if (isN(a, 0) || isN(b, 0)) return N(0); if (isN(a, 1)) return b; if (isN(b, 1)) return a;
    if (isN(a, -1)) return Neg(b); if (b.k === 'n') return simp(B('*', b, a));
    if (a.k === 'neg') return simp(Neg(B('*', a.a, b))); if (b.k === 'neg') return simp(Neg(B('*', a, b.a)));
    if (a.k === 'n' && b.k === '*' && b.a.k === 'n') return simp(B('*', N(a.v * b.a.v), b.b));
    if (b.k === '*' && b.a.k === 'n') return simp(B('*', b.a, B('*', a, b.b)));
    if (a.k === '*' && a.a.k === 'n') return simp(B('*', a.a, B('*', a.b, b)));
    if (a.k === 'n' && b.k === '/' && b.a.k === 'n') return simp(B('/', N(a.v * b.a.v), b.b));
    if (b.k === '/' && isN(b.a, 1)) return simp(B('/', a, b.b));
    if (same(a, b)) return B('^', a, N(2));
    if ((a.k === 'f' || (a.k === '^' && a.a.k === 'f')) && (b.k === 'v' || (b.k === '^' && b.a.k === 'v'))) return simp(B('*', b, a));
    const base = z => (z.k === '^' ? [z.a, z.b] : [z, N(1)]), [ab, ae] = base(a), [bb, be] = base(b);
    if (same(ab, bb) && ab.k !== 'n') return simp(B('^', ab, B('+', ae, be)));
  }
  if (o === '/') { if (isN(a, 0)) return N(0); if (isN(b, 1)) return a; if (same(a, b)) return N(1); if (a.k === 'n' && b.k === 'n') { const g = gcd(a.v, b.v); return g > 1 ? simp(B('/', N(a.v / g), N(b.v / g))) : B('/', a, b); } if (a.k === 'neg') return Neg(B('/', a.a, b)); if (a.k === '*' && a.a.k === 'n' && b.k === 'n' && a.a.v % b.v === 0) return simp(B('*', N(a.a.v / b.v), a.b)); }
  if (o === '^') { if (isN(b, 0)) return N(1); if (isN(b, 1)) return a; if (a.k === '^' && a.b.k === 'n' && b.k === 'n') return B('^', a.a, N(a.b.v * b.v)); }
  return B(o, a, b);
}
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); if (!Number.isInteger(a) || !Number.isInteger(b)) return 1; while (b) [a, b] = [b, a % b]; return a || 1; };
export function diff(t, x = 'x') {
  const d = z => diff(z, x);
  if (!has(t, x)) return N(0);
  switch (t.k) {
    case 'v': return N(1); case 'neg': return Neg(d(t.a));
    case '+': case '-': return B(t.k, d(t.a), d(t.b));
    case '*': return !has(t.a, x) ? B('*', t.a, d(t.b)) : !has(t.b, x) ? B('*', t.b, d(t.a)) : B('+', B('*', d(t.a), t.b), B('*', t.a, d(t.b)));
    case '/': return !has(t.b, x) ? B('/', d(t.a), t.b) : B('/', B('-', B('*', d(t.a), t.b), B('*', t.a, d(t.b))), B('^', t.b, N(2)));
    case '^': if (!has(t.b, x)) return B('*', B('*', t.b, B('^', t.a, simp(B('-', t.b, N(1))))), d(t.a)); if (!has(t.a, x)) return t.a.k === 'c' ? B('*', t, d(t.b)) : B('*', B('*', t, Fn('ln', t.a)), d(t.b)); return B('*', t, d(B('*', t.b, Fn('ln', t.a))));
    case 'f': {
      const u = t.a, D = { sin: Fn('cos', u), cos: Neg(Fn('sin', u)), tan: B('^', Fn('sec', u), N(2)), sec: B('*', Fn('sec', u), Fn('tan', u)), ln: B('/', N(1), u), log: B('/', N(1), B('*', u, Fn('ln', N(10)))), exp: t, sqrt: B('/', N(1), B('*', N(2), t)), sinh: Fn('cosh', u), cosh: Fn('sinh', u), atan: B('/', N(1), B('+', N(1), B('^', u, N(2)))), arctan: B('/', N(1), B('+', N(1), B('^', u, N(2)))), asin: B('/', N(1), Fn('sqrt', B('-', N(1), B('^', u, N(2))))), abs: Fn('sign', u) }[t.f];
      if (t.f === 'cbrt') return B('/', d(u), B('*', N(3), B('^', Fn('cbrt', u), N(2)))); if (t.f === 'floor' || t.f === 'sign') return N(0); if (t.f === 'abs') return B('*', B('/', u, t), d(u)); if (t.f === 'ln' && u.k === 'f' && u.f === 'abs') return B('/', d(u.a), u.a);
      if (!D) throw new Error('no rule for ' + t.f); return B('*', D, d(u));
    }
  }
}
export const D = (t, x = 'x') => { let r = diff(t, x); for (let i = 0; i < 6; i++) r = simp(r); return tidy(r); };
/* one neat answer: like factors gathered, common ones cancelled, like terms added */
const rnd = v => (Number.isInteger(v) ? v : Math.round(v * 1e10) / 1e10), low = (p, q) => { if (q < 0) { p = -p; q = -q; } const g = gcd(p, q); return [rnd(p / g), rnd(q / g)]; };
const rank = t => (t.k === 'c' ? 0 : t.k === '^' && t.a.k === 'c' && t.a.v !== 'e' ? 0 : t.k === 'v' ? 1 : t.k === '^' && t.a.k === 'v' && !vars(t.b).size ? 1 : t.k === '+' || t.k === '-' ? 2 : t.k === '^' && !vars(t.b).size ? rank(t.a) : t.k === '^' ? 3 : 4);
function factors(t, e, S) {
  if (t.k === 'n') { if (Number.isInteger(e) && Math.abs(e) < 9 && (t.v || e > 0)) { const v = t.v ** Math.abs(e); S.c = e > 0 ? low(S.c[0] * v, S.c[1]) : low(S.c[0], S.c[1] * v); return; } }
  else if (t.k === 'neg' && Number.isInteger(e)) { if (e % 2) S.c = [-S.c[0], S.c[1]]; return factors(t.a, e, S); }
  else if (t.k === '*' && Number.isInteger(e)) { factors(t.a, e, S); return factors(t.b, e, S); }
  else if (t.k === '/' && Number.isInteger(e)) { factors(t.a, e, S); return factors(t.b, -e, S); }
  else if (t.k === '^') { const r = rat(t.b); if (r && (r[1] === 1 || e === 1 || e === -1)) return factors(t.a, e * r[0] / r[1], S); }
  const k = JSON.stringify(t), o = S.F.get(k); if (o) o.e += e; else S.F.set(k, { t, e });
}
const power = (t, e) => { if (t.k === 'f' && t.f === 'sqrt' && e % 2 === 0) { t = t.a; e /= 2; } if (Math.abs(e - 1) < 1e-12) return t; for (const q of [1, 2, 3, 4, 5, 6, 7, 8, 9]) if (Math.abs(e * q - Math.round(e * q)) < 1e-9) return B('^', t, unrat(Math.round(e * q), q)); return B('^', t, N(e)); };
function product(t) {
  const S = { c: [1, 1], F: new Map() }; factors(t, 1, S); if (!S.c[0]) return { c: [0, 1], t: null };
  const L = [...S.F.values()].filter(o => Math.abs(o.e) > 1e-12).map((o, i) => ({ ...o, i, r: rank(o.t) })).sort((a, b) => a.r - b.r || a.i - b.i), mul = (Q, c) => { let r = null; for (const o of Q) { const z = power(o.t, Math.abs(o.e)); r = r ? B('*', r, z) : z; } return c === 1 && r ? r : r ? B('*', N(c), r) : N(c); };
  return { c: S.c, t: L.length ? L : null, make: c => { const u = L.filter(o => o.e > 0), d = L.filter(o => o.e < 0), a = mul(u, Math.abs(c[0])), z = d.length || c[1] !== 1 ? B('/', a, mul(d, c[1])) : a; return c[0] < 0 ? (z.k === 'n' ? N(-z.v) : Neg(z)) : z; }, key: L.map(o => JSON.stringify(o.t) + '^' + o.e.toFixed(6)).sort().join('*') };
}
export function tidy(t) {
  if (!t || t.k === 'n' || t.k === 'v' || t.k === 'c') return t; if (t.k === 'f') return Fn(t.f, tidy(t.a));
  if (t.k === '+' || t.k === '-') {
    const L = [], go = (z, s) => { if (z.k === '+' || z.k === '-') { go(z.a, s); go(z.b, z.k === '-' ? -s : s); } else if (z.k === 'neg') go(z.a, -s); else { const w = tidy(z); if (w.k === '+' || w.k === '-') return go(w, s); L.push([w, s]); } }; go(t, 1);
    const M = new Map(); for (const [z, s] of L) { const p = product(z); if (!p.c[0]) continue; const k = p.key || '', o = M.get(k); if (o) o.c = low(o.c[0] * p.c[1] + s * p.c[0] * o.c[1], o.c[1] * p.c[1]); else M.set(k, { p, c: [s * p.c[0], p.c[1]] }); }
    let Q = [...M.values()].filter(o => o.c[0]); if (!Q.length) return N(0); if (Q[0].c[0] < 0) { const i = Q.findIndex(o => o.c[0] > 0); if (i > 0) Q = [Q[i], ...Q.slice(0, i), ...Q.slice(i + 1)]; }
    return Q.reduce((r, o) => { const z = o.p.make([Math.abs(o.c[0]), o.c[1]]); return !r ? (o.c[0] < 0 ? (z.k === 'n' ? N(-z.v) : Neg(z)) : z) : B(o.c[0] < 0 ? '-' : '+', r, z); }, null);
  }
  const u = t.k === 'neg' ? Neg(tidy(t.a)) : B(t.k, tidy(t.a), tidy(t.b)); if (t.k === '^' && !rat(u.b)) return u;
  const p = product(u); return p.c[0] ? p.make(p.c) : N(0);
}

/* ---------- tree → TeX ---------- */
const num = v => { if (v === Infinity) return '\\infty'; const s = Number.isInteger(v) ? String(v) : String(+v.toFixed(4)); return s; };
const PR = { '+': 1, '-': 1, neg: 1.5, '*': 2, '/': 3, '^': 4 };
// a fraction up in a power is set on one line, a/b, so it never shrinks to dust
const BR = '((?:[^{}]|\\{(?:[^{}]|\\{[^{}]*\\})*\\})*)', UPF = new RegExp('\\\\frac\\{' + BR + '\\}\\{' + BR + '\\}', 'g');
const up = s => { for (let i = 0; i < 3 && s.includes('\\frac'); i++) s = s.replace(UPF, (m, a, b) => (`${/[+]|.-| /.test(a.replace(/\\left\(.*\\right\)/g, 'x').replace(/\\[a-zA-Z]+ /g, 'x')) ? `(${a})` : a}/${/^(\d+|\\?[A-Za-z]+ ?|[A-Za-z]_(\w|\{[^{}]*\}))(\^(\w|\{[^{}]*\}))?$/.test(b) && !/^[A-Za-z]{2}/.test(b) ? b : `(${b})`}`)); return s; };
// ends in a function with nothing round its input: ln 2, sec^2 x. What follows needs a dot, or it reads as part of the input
const bare = t => (t.k === 'f' ? !['sqrt', 'cbrt', 'abs', 'exp'].includes(t.f) : t.k === '^' ? t.a.k === 'f' && bare(t.a) : t.k === '*' ? bare(t.b) : t.k === 'neg' ? bare(t.a) : false);
// −2x sin x: the number at the very front is negative, so the minus goes in front of everything
const lead = t => (t.k === 'neg' ? t.a : t.k === 'n' ? (t.v < 0 ? N(-t.v) : null) : t.k === '*' ? (a => a && (a.k === 'n' && a.v === 1 && t.b.k !== 'n' ? t.b : B('*', a, t.b)))(lead(t.a)) : null);
export function tex(t, p = 0) {
  const w = (s, q) => (q < p ? `\\left(${s}\\right)` : s);
  switch (t.k) {
    case 'n': return t.v < 0 && p > 1 ? `(${num(t.v)})` : num(t.v);
    case 'c': return t.v === 'pi' ? '\\pi ' : 'e';
    case 'v': { const [a, b] = t.v.split('_'); return (a.length > 1 ? '\\' + a + ' ' : a) + (b ? `_{${b}}` : ''); }
    case 'neg': return w('-' + tex(t.a, 2), 1.5);
    case '+': case '-': return w(`${tex(t.a, 1)} ${t.k} ${tex(t.b, t.k === '-' ? 1.6 : 1.55)}`, 1);
    case '*': { const z = lead(t); if (z) return w('-' + tex(z, 2), 1.3); const a = tex(t.a, 2), b = tex(t.b, t.b.k === '*' ? 2 : 2.1), dot = /^[\d-]/.test(b) || (bare(t.a) && t.b.k !== 'f'); return w(a + (dot ? ' \\cdot ' : t.a.k === 'n' && t.b.k === 'f' && t.b.f === 'sqrt' ? '' : t.a.k === 'f' || t.b.k === 'f' || t.a.k === '^' ? '\\,' : '') + b, 2); }
    case '/': return t.logb ? `\\log_{${t.logb}}${arg(t.a.a)}` : `\\frac{${tex(t.a)}}{${tex(t.b)}}`;
    case '^': if (t.a.k === 'f' && t.a.f !== 'sqrt' && t.a.f !== 'abs' && t.a.f !== 'exp') return `${fname(t.a.f)}^{${up(tex(t.b))}}${arg(t.a.a)}`; return `${t.a.k === '/' || t.a.k === '^' || (t.a.k === 'f' && t.a.f === 'exp') ? `\\left(${tex(t.a)}\\right)` : tex(t.a, 4.1)}^{${up(tex(t.b))}}`;
    case 'f': return t.f === 'sqrt' ? `\\sqrt{${tex(t.a)}}` : t.f === 'cbrt' ? `\\sqrt[3]{${tex(t.a)}}` : t.f === 'abs' ? `\\left|${tex(t.a)}\\right|` : t.f === 'exp' ? `e^{${tex(t.a)}}` : t.f === 'ln' && t.a.k === 'f' && t.a.f === 'abs' ? `\\ln${tex(t.a)}` : fname(t.f) + arg(t.a);
  }
}
const fname = f => ({ asin: '\\arcsin', acos: '\\arccos', atan: '\\arctan' }[f] || (['sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'ln', 'log', 'arcsin', 'arccos', 'arctan', 'sinh', 'cosh', 'tanh'].includes(f) ? '\\' + f : `\\mathrm{${f}}`));
const arg = a => (a.k === 'v' || a.k === 'c' || (a.k === 'n' && a.v >= 0) || (a.k === '*' && a.a.k === 'n' && a.b.k === 'v') ? ' ' + tex(a) : `\\left(${tex(a)}\\right)`);

/* ---------- any typed maths → TeX. Tolerant: words stay words, units stay upright, never throws. ---------- */
const ELEM = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Cr Mn Fe Co Ni Cu Zn Br Ag I Ba Pt Au Hg Pb U'.split(' ');
const CHEM = new RegExp(`^\\d*((${[...ELEM].sort((a, b) => b.length - a.length).join('|')})\\d*|\\((${[...ELEM].sort((a, b) => b.length - a.length).join('|')}|\\d)+\\)\\d*)+(\\^?\\{?\\d*[+-]\\}?)?(\\([a-z]+\\))?$|^\\d*e\\^?\\{?-\\}?$`);
export const isChem = s => { const p = s.split(/\s*(?:->|→|⇌|<->|=)\s*|\s+\+\s+|\+(?=\d*[A-Z(])/).filter(Boolean); return /->|→|⇌|<->/.test(s) && p.length > 1 && p.every(x => CHEM.test(x.replace(/\s+/g, '')) || /^(heat|energy|light)$/i.test(x)); };
// Fe2+ or MnO4- typed plainly gets its charge raised
const raiseIons = s => s.replace(/(^|\s)(\d*)([A-Z(][A-Za-z\d()]*[+-])(\([a-z]+\))?(?=\s|$)/g, (m, sp, n, c, st) => { const I = ionOf(c); return I.q ? `${sp}${n}${I.f}^${Math.abs(I.q) > 1 ? Math.abs(I.q) : ''}${I.q > 0 ? '+' : '-'}${st || ''}` : m; });
export const chemTeX = s => raiseIons(s).replace(/⇌|<->/g, ' \\leftrightarrow ').replace(/->|→/g, ' \\to ').replace(/[A-Za-z()]+[\dA-Za-z()]*/g, (w, i, all) => (all[i - 1] === '\\' ? w : /^(heat|energy|light)$/i.test(w) ? `\\text{${w}}` : w.replace(/([A-Z][a-z]?|\))(\d+)?/g, (m, e, n) => (e === ')' ? ')' : `\\mathrm{${e}}`) + (n ? `_{${n}}` : '')))).replace(/(\d+)(\\mathrm)/g, (m, a, b, i, all) => (all[i - 1] === '{' ? m : `${a}\\,${b}`)).replace(/\^(\d*[+-])/g, '^{$1}');

const RELS = [['<->', '\\leftrightarrow'], ['=>', '\\Rightarrow'], ['->', '\\to'], ['<=', '\\le'], ['>=', '\\ge'], ['!=', '\\ne'], ['~=', '\\approx'], ['=', '='], ['<', '<'], ['>', '>'], ['~', '\\sim']];
const WORD = /^(and|or|if|for|when|where|then|of|the|is|as|to|in|per|so|with|not|all|any|m|s|kg|cm|km|mol|mm|ms|Hz|kJ|J|Pa|atm|eV|otherwise|mod)$/;
// two signs never stand side by side: 4 + -3 is set as 4 + (-3)
const TWOSIGNS = /([\w})\]'!]\s*(?:[+-]|\\cdot|\\times|\\div))\s+-\s*(\d+(?:\.\d+)?(?:[a-zA-Z](?![a-zA-Z]))?(?:\^(?:\{[^{}]*\}|\w))?|[a-zA-Z](?![a-zA-Z])(?:\^(?:\{[^{}]*\}|\w))?)(?=[\s,;=)}\]]|$)/g;
// (d)/(dx) works on what follows it: it is never multiplied into the fraction, and the brackets round what it works on stay
const DOP = /\(d(\^\d)?\)\/\(d([a-z])(\^\d)?\)\s*/;
export const toTeX = src => {
  let s = String(src); if (/\\/.test(s) || !DOP.test(s)) return toTeX0(s).replace(TWOSIGNS, '$1 (-$2)');
  const K = [];
  for (let m; (m = DOP.exec(s));) {
    let i = m.index + m[0].length, j = i, d = 0; const c = s[i];
    const shut = k => { for (d = 0; k < s.length; k++) { if (/[(\[]/.test(s[k])) d++; else if (/[)\]]/.test(s[k]) && !--d) return k + 1; } return -1; };
    let body = '';
    if (c === '(' || c === '[') { j = shut(i); if (j < 0) j = i; else body = (c === '(' ? '\\left(' : '\\left[') + toTeX(s.slice(i + 1, j - 1)) + (c === '(' ? '\\right)' : '\\right]'); }
    else { const w = /^[a-zA-Z]'*(?=\()/.exec(s.slice(i)); if (w) { j = shut(i + w[0].length); if (j < 0) j = i; else body = toTeX(s.slice(i, j)); } else { const v = /^[a-zA-Z](?![a-zA-Z])(?:\^\w)?/.exec(s.slice(i)); if (v) { j = i + v[0].length; body = toTeX(v[0]); } } }
    K.push(`\\frac{d${m[1] ? '^{' + m[1][1] + '}' : ''}}{d${m[2]}${m[3] ? '^{' + m[3][1] + '}' : ''}}${body}`);
    s = s.slice(0, m.index) + ` Q_${90 + K.length} ` + s.slice(j);
  }
  return toTeX0(s).replace(TWOSIGNS, '$1 (-$2)').replace(/Q_\{?(9\d)\}?/g, (m, k) => K[k - 91] ?? m);
};
function toTeX0(src) { src = String(src).replace(/(^|[^A-Za-z\\])([a-eg-z])([fgh])\((?=[^()]*[xt])/g, '$1$2 $3(');
  let s = String(src).trim().replace(/^\$+|\$+$/g, '');
  if (/\\(?:[a-z]|[A-Z][a-z]|[{},;!|\\ ](?! ?[A-Z(]))/.test(s)) return s.replace(/·/g, '\\cdot ').replace(/[∈∉∩∪⊆⊂⊇⊃∧∨¬∀∃∅∂∇≡∝⊥±∓×⇒⇔∠ℓ∘]/g, c => `\\${U2T[c]} `);
  if (isChem(s)) return chemTeX(s);
  s = s.replace(/\blim_?\s+([a-z])\s*(?:→|->)\s*(-?[\w.]+)\s*\^\(?([+\-−])\)?(?=\s|$)/g, 'lim_($1->$2^$3)');
  s = s.replace(/\^([+\-−])(?=\s|$|[\])},;])/g, (m, c, i, all) => (/->\s*-?[\w.]+$|→\s*-?[\w.]+$/.test(all.slice(0, i)) ? m : `^(${c === '+' ? '+' : '-'})`));
  s = pre(s); s = norm(s).replace(LIM, limT).replace(/ +(?=[_^])/g, '');
  const rel = []; let buf = '', depth = 0;
  for (let i = 0; i < s.length;) {
    const r = !depth && RELS.find(r => s.startsWith(r[0], i));
    if (r) { rel.push(side(buf), r[1]); buf = ''; i += r[0].length; continue; }
    if ('([{'.includes(s[i])) depth++; if (')]}'.includes(s[i])) depth = Math.max(0, depth - 1);
    buf += s[i++];
  }
  rel.push(side(buf)); return rel.join(' ').trim();
}
// symbols and words that stand for symbols; kept away from the calculator's parser, set by the loose road
const U2T = { '∈': 'in', '∉': 'notin', '∩': 'cap', '∪': 'cup', '⊆': 'subseteq', '⊂': 'subset', '⊇': 'supseteq', '⊃': 'supset', '∧': 'land', '∨': 'lor', '¬': 'neg', '∀': 'forall', '∃': 'exists', '∅': 'emptyset', '∂': 'partial', '∇': 'nabla', '≡': 'equiv', '∝': 'propto', '⊥': 'perp', '±': 'pm', '∓': 'mp', '×': 'times', '⇒': 'Rightarrow', '⇔': 'iff', '∠': 'angle', 'ℓ': 'ell', '∘': 'circ' };
const W2T = { cap: 'cap', cup: 'cup', notin: 'notin', subseteq: 'subseteq', subset: 'subset', forall: 'forall', exists: 'exists', emptyset: 'emptyset', partial: 'partial', nabla: 'nabla', times: 'times', cdot: 'cdot', union: 'cup', intersect: 'cap' };
const ACCENT = { '\u0304': 'bar', '\u0305': 'bar', '\u0302': 'hat', '\u20d7': 'vec', '\u0303': 'tilde', '\u0307': 'dot', '\u0308': 'ddot' };
function pre(s) {
  s = s.normalize('NFD').replace(/([A-Za-zα-ωΑ-Ω])([\u0302-\u0308\u20d7])/g, (m, a, b) => (ACCENT[b] ? `\\${ACCENT[b]}{${a}}` : m)).normalize('NFC');
  s = s.replace(/\b(bar|hat|vec|tilde|ddot)\(([^()]+)\)/g, (m, a, b) => `\\${a}{${b}}`).replace(/″|’’|′′/g, "''").replace(/∑/g, ' sum').replace(/∏/g, ' prod').replace(/∫/g, ' int').replace(/\|\|([^|]+)\|\|/g, '\\left\\|$1\\right\\|');
  s = s.replace(/\blim_?\s*\(\s*([a-z])\s*(?:→|->)\s*([^()]+?)\s*\)/g, (m, a, b) => `\\lim_{${a}\\to ${b.replace(/([\w∞])\s*\^?([−+-])$/, '$1^{$2}').replace(/∞/g, '\\infty ').replace(/−/g, '-')}} `).replace(/\b(max|min|sup|inf)_\s*\(([^()]+)\)/g, '\\$1_{$2} ');
  s = s.replace(/([A-Z][a-z]?)_(\d)(?=[A-Z])/g, '$1_($2)').replace(/([\w)}]) ?(?<!\d )· ?(?=[\w(\\])/g, '$1\\cdot ').replace(/([\^_])\*/g, '$1{\\ast}').replace(/\\(?=\s*[A-Z(])(?![A-Z][a-z])/g, m => '\\setminus ');
  if (/[∈⊆∪∩]|\b(?:in|cap|cup)\b/.test(s)) s = s.replace(/(^|[A-Za-z\d)}] )in(?= (?:[A-Z](?![A-Za-z])|[[{(ℝℤℕℚ]))/g, '$1\\in ');
  return s.replace(/[∈∉∩∪⊆⊂⊇⊃∧∨¬∀∃∅∂∇≡∝⊥±∓×⇒⇔∠ℓ∘]/g, c => `\\${U2T[c]} `).replace(/(^|[^\\A-Za-z])(cap|cup|notin|subseteq|subset|forall|exists|emptyset|partial|nabla|times|cdot|union|intersect)(?![A-Za-z])/g, (m, a, b) => `${a}\\${W2T[b]} `);
}
const CASES = /^cases\((.+)\)$/;
function side(s) {
  s = s.trim(); if (!s) return '';
  const cs = CASES.exec(s); if (cs) return `\\begin{cases} ${cs[1].split(/;/).map(q => { const k = q.lastIndexOf(','); return k < 0 ? toTeX(q) : `${toTeX(q.slice(0, k))} & ${/^\s*(?:if|otherwise|when)/.test(q.slice(k + 1)) ? '' : '\\text{if }'}${toTeX(q.slice(k + 1))}`; }).join(' \\\\ ')} \\end{cases}`;
  const un = []; s = s.replace(UNITS, (m, d, u) => { un.push(u.trim().replace(/\s+/g, ' ')); return d; });
  if (un.length === 1) return side(s) + `\\,\\text{${un[0].replace(/\^?(-?\d)/g, (m, d) => ({ 2: '²', 3: '³', '-1': '⁻¹', '-2': '⁻²' }[d] || m))}}`;
  if (/,/.test(s)) { let d = 0, cut = []; let cur = ''; for (const c of s) { if ('([{'.includes(c)) d++; if (')]}'.includes(c)) d--; if (c === ',' && !d) { cut.push(cur); cur = ''; } else cur += c; } if (cut.length) return [...cut, cur].map(side).join(',\\;'); }
  const plain = s.replace(/[A-Za-z]+/g, w => (w in FUNS || GREEK.includes(w) || w === 'infinity' ? '' : w));
  // a clean expression goes through the real parser; `f(x)`, `dy/dx`, `lim`, primes and words take the loose road
  if (!/\\|[{}[\]]|\b(?:if|for|and|or|when|where|then|otherwise|mod)\b/.test(s) && !/[a-zA-Z]'|\b[a-zA-Z]\(|\bd[a-z]?\/d|\blim\b|\bint|\bsum\b|[A-Za-z]{4,}|_\{|\+-|!|%/.test(plain + (/\b[a-zA-Z]\(|\d[A-Zfgh]\(/.test(s) ? ' f(' : '')) && !/\b[A-Z]{2,3}\b/.test(s)) { const t = tryParse(s); if (t && (!s.includes('*') || !/\d\s*\*\s*\d/.test(s))) { const z = tex(t); if (z) return z; } }
  return loose(s);
}
const LIM = /\blim(?:it)?\s*(?:_|as)?\s*\(?\s*([a-z])\s*(?:->|\\to|to)\s*(-?\w+)\s*\)?/g, limT = (_, a, b) => `\\lim_{${a}\\to ${b === 'infinity' ? '\\infty' : b}} `;
const UNIT = '(?:kg|km|cm|mm|nm|mol|ms|MHz|kHz|Hz|kJ|kW|kPa|Pa|atm|eV|mL|min|m|s|g|N|J|W|V|A|K|L|h|C|T)';
const UNITS = new RegExp(`(\\d)\\s+(${UNIT}(?:[\\^/ ·-]*(?:${UNIT}|\\d))*)(?=\\s*$|\\s*[),;+])`, 'g');
function loose(s) {
  s = s.replace(LIM, limT).replace(/\) +\/(?=\s*\S)/g, ")/")
    .replace(/(?<!\\)\bint(?:egral)?(?:\s*_?\(?(-?\w+)\)?\s*(?:\^|to)\s*\(?(-?\w+)\)?)?(?=\s|\()/g, (_, a, b) => (a !== undefined && b !== undefined ? `\\int_{${a}}^{${b === 'infinity' ? '\\infty' : b}}` : '\\int') + ' ')
    .replace(/(^|[^\\A-Za-z])(sum|prod)(?![A-Za-z])/g, '$1\\$2');
  const tk = s.match(/\\(?:left|right)\\?.|\\(?:bar|hat|vec|tilde|dot|ddot)\{[^}]*\}|\\lim_\{(?:[^{}]|\{[^}]*\})*\}|\\partial [A-Za-z]?|\\(?:int|sum|prod|lim|max|min|sup|inf)(?:_\{[^}]*\})?(?:\^\{[^}]*\})?|\\[a-zA-Z]+|\{\\ast\}|<->|=>|->|<=|>=|!=|~=|\d+(?:\.\d+)?%?|[A-Za-z]+'*|\s+|./g) || []; let i = 0;
  const seq = stop => { const out = []; while (i < tk.length && (stop === null || (stop === '}' ? tk[i] !== '}' : !/^[)\]]$/.test(tk[i])))) { const x = one(); if (x !== null) out.push(x); } return out; };
  const one = () => {
    let a = prim(); if (a === null) return null;
    for (;;) {
      if (tk[i] === '^' || tk[i] === '_') { const o = tk[i++]; let b; if (tk[i] === '{\\ast}') { i++; b = '\\ast '; } else if (tk[i] === '(' || tk[i] === '{') { const c = tk[i] === '(' ? ')' : '}'; i++; b = fold(seq(c)); i++; } else if (tk[i] === '-') { i++; const q = /^(?:[\w(\\{]|$)/.test(tk[i] ?? ' ') && tk[i] !== undefined ? prim() : null; b = '-' + (q === null ? '' : str(q)); } else b = prim(); a = { s: `${str(a)}${o}{${o === '^' ? up(str(b)) : str(b)}}`, tight: true }; }
      else if (tk[i] === '/') { i++; if (/^\s+$/.test(tk[i] || '')) i++; let b = prim(true); if (tk[i] === '_' && tk[i + 1] !== undefined) { i++; let q; if (tk[i] === '(' || tk[i] === '{') { const c = tk[i] === '(' ? ')' : '}'; i++; q = fold(seq(c)); i++; } else q = str(prim()); b = { s: `${str(b)}_{${q}}` }; } if (tk[i] === '^') { const save = { s: str(b) }; i++; const e = prim(); b = { s: `${save.s}^{${str(e)}}` }; } a = { s: '', frac: [a, b] }; return a; }
      else return a;
    }
  };
  const prim = bare => {
    const t = tk[i++]; if (t === undefined) return { s: '' };
    if (/^\s+$/.test(t)) return { s: ' ', sp: true };
    if (/^\\/.test(t)) { const m = /^\\(\w+)\s?$/.exec(t), bin = m && /^(?:in|notin|cap|cup|subseteq|subset|supseteq|supset|land|lor|equiv|propto|perp|pm|mp|times|cdot|setminus|Rightarrow|iff|circ)$/.test(m[1]); return { s: t.trimEnd() + ' ', op: bin || /^\\(?:left|right|neg|forall|exists)/.test(t), tight: !bin }; }
    if (/^(?:<->|=>|->|<=|>=|!=|~=)$/.test(t)) return { s: RELS.find(r => r[0] === t)[1] + ' ', op: true };
    if (t === '{') { const x = fold(seq('}')); i++; return { s: `\\left\\{${x.replace(/ ?\| ?/, ' \\mid ')}\\right\\}`, tight: true }; }
    if (t === '(' || t === '[') { const x = fold(seq(')')), c = tk[i] || (t === '(' ? ')' : ']'); i++; return { s: `\\left${t}${x}\\right${c}`, in: t === '(' && c === ')' ? x : undefined, tight: true }; }
    if (t === '*') return { s: '\\cdot ', op: true };
    if (/^\d.*%$/.test(t)) return { s: t.replace('%', '\\%') };
    if (/^[A-Za-z]/.test(t)) {
      const w = t.replace(/'+$/, ''), pr = t.slice(w.length);
      if (GREEK.includes(w) && w.length > 1) return { s: '\\' + w + ' ' + pr, tight: true };
      if (w === 'infinity') return { s: '\\infty ' }; if (w === 'sqrt' && tk[i] === '(') { i++; const x = fold(seq(')')); i++; return { s: `\\sqrt{${x}}`, tight: true }; }
      if (w in FUNS) return { s: fname(w) + pr + ' ' };
      if (w.length === 1 || (/^d[a-z]$/.test(w))) return { s: w + pr, tight: true };
      if (/^(KE|PE|GDP|GNP|CPI|MC|MR|AC|AR|TC|TR|MU|MP|TU|AD|AS|DNA|RNA|ATP|pH|[A-Z]{3,5})$/.test(w)) return { s: `\\mathrm{${w}}` + pr, tight: true };
      if (w.length <= 3 && !WORD.test(w) && /^[a-zA-Z]+$/.test(w)) return { s: w + pr, tight: true };
      return { s: `\\text{${w}}`, word: true };
    }
    if (t === '+' && tk[i] === '-') { i++; return { s: '\\pm ', op: true }; }
    return { s: t === '%' ? '\\%' : t === '&' ? '\\&' : t === '#' ? '\\#' : t, op: /[+\-=<>,]/.test(t) };
  };
  const str = x => (x === null || x === undefined ? '' : typeof x === 'string' ? x : x.frac ? `\\frac{${x.frac[0].in ?? str(x.frac[0])}}{${x.frac[1].in ?? str(x.frac[1])}}` : x.s);
  // the numerator of a slash takes everything glued to its left: 2x/3, mv/r
  const fold = arr => { const o = []; for (const x of arr) { if (x && x.frac) { let nm = str(x.frac[0].in ? { s: x.frac[0].in } : x.frac[0]), first = true; while (o.length && !o[o.length - 1].sp && !o[o.length - 1].op && !o[o.length - 1].frac && !/^\\(lim|int|sum)/.test(o[o.length - 1].s)) { if (first && x.frac[0].in) nm = str(x.frac[0]); first = false; nm = str(o.pop()) + nm; } o.push({ s: `\\frac{${nm}}{${x.frac[1].in ?? str(x.frac[1])}}`, tight: true }); } else o.push(x); } return o.map((x, k) => (x.word ? (o[k - 1]?.sp ? '\\;' : '') + x.s + (o[k + 1]?.sp ? '\\;' : '') : str(x))).join(''); };
  return fold(seq(null)).replace(/\s+/g, ' ').replace(/([^{]) d([xyztur])(?=$| )/g, '$1\\,d$2').trim();
}

/* ---------- the engine does the working itself ---------- */
export const roots = (f, a = -60, b = 60, n = 6000) => {
  const out = []; let p = f(a), px = a; const add = r => { if (Math.abs(r - Math.round(r * 1e6) / 1e6) < 1e-7) r = Math.round(r * 1e6) / 1e6; if (!out.some(o => Math.abs(o - r) < 1e-5)) out.push(r); };
  let run = []; // a long flat stretch at zero is one place, not a thousand
  const flat = () => { (run.length < 9 ? run : [run[0], run[run.length >> 1], run[run.length - 1]]).forEach(add); run = []; };
  for (let i = 1; i <= n; i++) {
    const x = a + (b - a) * i / n, y = f(x);
    if (run.length && !(Math.abs(p) < 1e-12)) flat();
    if (Math.abs(p) < 1e-12) run.push(px);
    else if (p * y < 0 && Math.abs(p) < 1e6 && Math.abs(y) < 1e6) { let l = px, r = x, fl = p; for (let k = 0; k < 60; k++) { const m = (l + r) / 2, v = f(m); if (fl * v <= 0) r = m; else { l = m; fl = v; } } if (Math.abs(f((l + r) / 2)) < 1e-3) add((l + r) / 2); }
    else if (i > 1 && isFinite(p)) { const q = f(x + (b - a) / n); if (Math.abs(y) < 1e-2 && Math.abs(y) < Math.abs(p) && Math.abs(y) <= Math.abs(q)) { let l = px, r = x + (b - a) / n; for (let k = 0; k < 80; k++) { const m1 = l + (r - l) / 3, m2 = r - (r - l) / 3; if (Math.abs(f(m1)) < Math.abs(f(m2))) r = m2; else l = m1; } if (Math.abs(f((l + r) / 2)) < 1e-9) add((l + r) / 2); } }
    p = y; px = x;
  }
  flat(); return out.sort((x, y) => x - y);
};
// polynomial coefficients (degree ≤ 2 wanted) by sampling
const poly2 = f => { if (![0, 1, -1, 2, -3, 5.5].every(v => Number.isFinite(f(v)))) return null; const c = f(0), a = (f(1) + f(-1)) / 2 - c, b = f(1) - c - a; for (const x of [2, -3, 5.5]) if (Math.abs(a * x * x + b * x + c - f(x)) > 1e-6 * (1 + Math.abs(f(x)))) return null; const r = v => Math.round(v * 1e9) / 1e9; return [r(a), r(b), r(c)]; };
let DEC = false; /* a problem given in decimals is worked in decimals */
export const fracTeX = v => { if (Number.isInteger(v)) return String(v); if (DEC) return String(+v.toFixed(3)); if (Math.abs(v - Math.round(v)) < 1e-9 && Math.abs(v) >= .5) return String(Math.round(v)); for (let d = 2; d <= 60; d++) { const n = v * d; if (Math.abs(n - Math.round(n)) < 1e-7) return `${v < 0 ? '-' : ''}\\frac{${Math.abs(Math.round(n))}}{${d}}`; } return String(+v.toFixed(3)); };
const lin = (a, b, x, eqz) => { const t = []; if (a) t.push((a === 1 ? '' : a === -1 ? '-' : fracTeX(a)) + x); if (b || !a) t.push((t.length && b >= 0 ? '+ ' : b < 0 && t.length ? '- ' : b < 0 ? '-' : '') + fracTeX(Math.abs(b))); return t.join(' '); };
// put v where the letter x stands
const put = (t, x, v) => (!t || !t.k ? t : t.k === 'v' ? (t.v === x ? v : t) : t.a ? { ...t, a: put(t.a, x, v), ...(t.b ? { b: put(t.b, x, v) } : {}) } : t);
const count = (t, x) => (!t || !t.k ? 0 : t.k === 'v' ? +(t.v === x) : count(t.a, x) + count(t.b, x));
const flat = t => (t.k === '*' ? [...flat(t.a), ...flat(t.b)] : [t]), mulAll = L => L.reduce((p, q) => (p ? B('*', p, q) : q), null);
const allVars = (...T) => [...new Set(T.flatMap(t => [...vars(t)]))];
// one letter alone on one side: undo what was done to it, one move at a time. null = this letter can't be freed this way
function isolate(l, r, x, st, strict, even) {
  const nz = d => (strict && vars(d).size ? ', which is not 0' : ''), show = (L, R, why) => st.push({ tex: `${tex(L)} = ${tex(R)}`, why });
  if (count(l, x) + count(r, x) !== 1) {
    // several copies: gather them, for a straight or a squared equation
    const e = B('-', l, r), Z = N(0), at0 = t => tidy(put(simp(t), x, Z)), d1 = D(e, x), d2 = tidy(D(d1, x));
    if (!has(d2, x) && d2.k === 'n' && !d2.v || !has(d1, x)) {
      const c = tidy(d1), k = tidy(B('-', put(simp(r), x, Z), put(simp(l), x, Z))); if (has(c, x)) return null;
      show(B('*', c, Va(x)), k, `gather the $${x}$ terms on one side`); if (c.k === 'n' && c.v === 1) return k; const R = tidy(B('/', k, c)); show(Va(x), R, `divide both sides by $${tex(c)}$${nz(c)}`); return R;
    }
    if (has(d2, x)) return null;
    const half = tidy(B('/', d2, N(2))), m = [1, -1, 2, -2, 3, -3, 4, -4].find(m => !/-|\\frac/.test(tex(tidy(B('*', N(m), half))))) || 1, by = t => tidy(B('*', N(m), t)), spread = t => (t.k === '+' || t.k === '-' ? B(t.k, spread(t.a), spread(t.b)) : t.k === 'neg' ? spread(B('*', N(-1), t.a)) : B('*', N(m), t)), a = by(half), b = tidy(spread(at0(d1))), c = tidy(spread(at0(e))), disc = tidy(B('-', B('^', b, N(2)), mulAll([N(4), a, c])));
    if ([a, b, c].some(t => has(t, x))) return null;
    if (tex(r) !== '0') st.push({ tex: `${tex(tidy(spread(tidy(e))))} = 0`, why: 'collect everything on one side' });
    st.push({ tex: `${x} = \\frac{${tex(tidy(B('-', N(0), b)))} \\pm \\sqrt{${tex(disc)}}}{${tex(tidy(B('*', N(2), a)))}}`, why: `the quadratic formula${strict && vars(a).size ? `, when $${tex(a)}$ is not 0` : ''}` }); return true;
  }
  let L = has(l, x) ? l : r, R = has(l, x) ? r : l, pm = false;
  for (let i = 0; i < 12 && L.k !== 'v'; i++) {
    const inA = has(L.a, x), o = inA ? L.b : L.a; let why, sq = false;
    if (L.k === 'neg') { R = B('-', N(0), R); L = L.a; why = 'change the sign of both sides'; }
    else if (L.k === '+') { R = B('-', R, o); L = inA ? L.a : L.b; why = `subtract $${tex(o)}$ from both sides`; }
    else if (L.k === '-') { if (inA) { R = B('+', R, o); L = L.a; why = `add $${tex(o)}$ to both sides`; } else { why = `add $${tex(L.b)}$, subtract $${tex(tidy(R))}$`; R = B('-', o, R); L = L.b; } }
    else if (L.k === '*') { const F = flat(L), k = F.findIndex(q => has(q, x)), d = mulAll(F.filter((q, j) => j !== k)); R = B('/', R, d); L = F[k]; why = `divide both sides by $${tex(d)}$${nz(d)}`; }
    else if (L.k === '/') { if (inA) { R = B('*', o, R); L = L.a; why = `multiply both sides by $${tex(o)}$`; } else { why = `multiply by $${tex(L.b)}$, then divide by $${tex(tidy(R))}$`; R = B('/', o, R); L = L.b; } }
    else if (L.k === '^' && inA && o.k === 'n' && o.v) { if (o.v === 2) { if (even) return null; sq = pm = true; R = Fn('sqrt', R); why = 'take the square root of both sides'; } else { if (o.v % 2 === 0) { if (even) return null; sq = pm = true; } const nil = o.v > 0 && !vars(R).size && ev(R, {}) === 0; R = nil ? N(0) : o.v === 3 ? Fn('cbrt', R) : B('^', R, tidy(B('/', N(1), o))); if (nil) pm = false; why = nil ? 'a power is zero only when its base is zero' : o.v === 3 ? 'take the cube root of both sides' : `raise both sides to the power $1/${tex(o)}$`; } L = L.a; }
    else if (L.k === '^' && inA && vars(o).size) { R = B('^', R, B('/', N(1), o)); why = `raise both sides to the power $1/${tex(o)}$`; L = L.a; }
    else if (L.k === '^' && !inA) { const e = o.k === 'c' && o.v === 'e'; R = e ? Fn('ln', R) : B('/', Fn('ln', R), Fn('ln', o)); L = L.b; why = 'take logs of both sides'; }
    else if (L.k === 'f' && L.f === 'sqrt') { R = B('^', R, N(2)); L = L.a; why = 'square both sides'; }
    else if (L.k === 'f' && L.f === 'ln') { R = B('^', { k: 'c', v: 'e' }, R); L = L.a; why = 'make both sides powers of $e$'; }
    else if (L.k === 'f' && L.f === 'log') { R = B('^', N(10), R); L = L.a; why = 'make both sides powers of $10$'; }
    else if (L.k === 'f' && L.f === 'exp') { R = Fn('ln', R); L = L.a; why = 'take logs of both sides'; }
    else return null;
    R = tidy(R); st.push({ tex: `${tex(L)} = ${sq ? '\\pm ' : ''}${tex(R)}`, why }); if (sq && L.k !== 'v') return null;
  }
  return L.k === 'v' ? R : null;
}
// more than one letter. Never "no solution": one equation in several unknowns has a whole line, curve or plane of answers
function letters(l, r, V, want) {
  const first = { tex: `${tex(l)} = ${tex(r)}` }, xy = V.filter(v => /^[xyz]$/.test(v)), others = V.filter(v => !/^[xyz]$/.test(v)), eqn = tex(l) + ' = ' + tex(r);
  const go = (x, strict) => { const st = [{ ...first }]; let ok = null; try { ok = isolate(l, r, x, st, strict); } catch { /* shown as it is */ } return ok && st.length > 1 ? st : null; };
  const alone = (a, b) => a.k === 'v' && !has(b, a.v) && a.v;
  const free = alone(l, r) || !V.includes('x') && alone(r, l);
  if (want && V.includes(want)) { if (free === want) return [{ ...first, box: true, say: `$${want}$ is already by itself.` }]; const st = go(want); if (st) { st[0].say = `We want $${want}$ by itself.`; st[st.length - 1].box = true; return st; } return [{ ...first, box: true, say: `Here is how $${want}$ is tied to the rest.` }]; }
  if (free) return [{ ...first, box: true, say: `$${free}$ is already by itself.` }];
  if (!others.length) {
    const e = B('-', l, r), flatEq = V.every(v => { const d = tidy(D(e, v)); return d.k === 'n' || d.k === 'neg' && d.a.k === 'n'; });
    if (V.length === 2) {
      const pic = V.includes('x') && V.includes('y'), st = flatEq || !has(D(e, V[1]), V[1]) ? go(V.includes('y') ? 'y' : V[1]) : null, many = `a whole ${flatEq ? 'line' : 'curve'} of answers`;
      const out = st || [{ ...first }]; out[0].say = 'One equation, two unknowns.'; if (st) { st[st.length - 1].box = true; st[st.length - 1].tail = `Every $${st[st.length - 1].tex[0] === 'y' ? 'x' : V[0]}$ gives an answer, so there is a whole ${flatEq ? 'line' : 'curve'} of them.`; } else Object.assign(out[0], { box: true, why: many, tail: 'Every point on this curve is an answer.' });
      out.pic = pic; return out;
    }
    const pl = flatEq && ['x', 'y', 'z'].every(v => V.includes(v)); return Object.assign([{ ...first, box: true, why: `a whole ${flatEq ? 'plane' : 'surface'} of answers`, say: 'One equation, three unknowns.', tail: `It has a whole ${flatEq ? 'plane' : 'surface'} of answers.` }], pl ? { pic: 'space' } : {});
  }
  if (xy.includes('x')) { const st = go('x', true); if (st) { st[0].say = 'We want $x$ by itself.'; st[st.length - 1].box = true; return st; } }
  return [{ ...first, box: true, say: `This ties $${V.slice(0, -1).join('$, $')}$ and $${V[V.length - 1]}$ together.` }];
}
// a line and a curve: get one letter from the line, put it into the curve
const plainT = t => (t.k === 'n' ? (t.v < 0 ? `(${t.v})` : String(t.v)) : t.k === 'v' || t.k === 'c' ? t.v : t.k === 'neg' ? `(-${plainT(t.a)})` : t.k === 'f' ? `${t.f}(${plainT(t.a)})` : `(${plainT(t.a)}${t.k}${plainT(t.b)})`);
function swapIn(E, V, st) {
  const num = (t, v) => { const d = tidy(D(t, v)), k = ev(d, {}); return vars(d).size || !Number.isFinite(k) || !k ? 0 : k; };
  let got = null; for (const j of [1, 0]) for (const i of [0, 1]) { if (got) break; const e = B('-', E[i][0], E[i][1]), k = num(e, V[j]); if (k) got = { i, v: V[j], x: V[1 - j], g: tidy(B('/', B('-', N(0), put(simp(e), V[j], N(0))), N(k))) }; }
  if (!got) return null; const { i, v, x, g } = got, [a, b] = E[1 - i], own = (l, r) => l.k === 'v' && l.v === v && !has(r, v), A = put(a, v, g), C = put(b, v, g); if (/NaN|\\infty/.test(tex(g))) return null;
  if (!own(...E[i])) st.push({ tex: `${v} = ${tex(g)}`, why: `get $${v}$ by itself in the ${i ? 'second' : 'first'}` });
  st.push({ tex: `${tex(A)} = ${tex(C)}`, why: `put that into the ${i ? 'first' : 'second'}` });
  if (!has(A, x) && !has(C, x)) { const same = Math.abs(ev(A, {}) - ev(C, {})) < 1e-9; if (same) return null; st.push({ tex: '\\text{no solution}', why: 'they never meet', box: true }); return st; }
  const q = poly2(z => ev(A, { [x]: z }) - ev(C, { [x]: z })); if (!q || !q[0] && !q[1]) return null; const [a2, a1, a0] = q, W = solve(`${a2 ? `${a2}*${x}^2 + ` : ''}(${a1})*${x} + (${a0}) = 0`);
  const d = a1 * a1 - 4 * a2 * a0, rs = !a2 ? [-a0 / a1] : d < -1e-9 ? [] : [...new Set([(-a1 + Math.sqrt(Math.max(d, 0))) / (2 * a2), (-a1 - Math.sqrt(Math.max(d, 0))) / (2 * a2)])];
  const fine = tex(tidy(B('-', A, C))), stand = q3(a2, a1, a0, x); if (fine && `${stand} = 0` !== st[st.length - 1].tex) st.push({ tex: `${stand} = 0`, why: 'collect everything on one side' });
  st.push(...W.slice(1).filter(s => s.tex !== `${stand} = 0`).map(s => ({ ...s, box: false }))); if (!rs.length) { const z = st[st.length - 1]; z.box = true; z.why = 'they never meet'; return st; }
  const near = z => { const s = fracTeX(+z.toFixed(9)), ex = !/\./.test(s) || Math.abs(+s - z) < 1e-9; return [ex ? '=' : '\\approx', s]; };
  const pts = rs.map(r => { const y = ev(g, { [x]: r }), P = { [x]: near(r), [v]: near(y) }; return Number.isFinite(y) ? V.map(w => `${w} ${P[w].join(' ')}`).join(',\\; ') : null; }); if (pts.some(p => !p)) return null;
  st.push({ tex: pts.join(' \\;\\text{or}\\; '), why: `each $${x}$ gives its $${v}$`, box: true }); return st;
}
const q3 = (a, b, c, x) => { const p = [[a, x + '^{2}'], [b, x], [c, '']].filter(z => z[0]); return p.map(([k, s], i) => (i ? (k < 0 ? ' - ' : ' + ') : k < 0 ? '-' : '') + (Math.abs(k) === 1 && s ? '' : fracTeX(Math.abs(k))) + s).join('') || '0'; };
// 1y is written y
const plain1 = t => { if (!t || typeof t !== 'object') return t; const o = { ...t }; for (const q of ['a', 'b']) if (o[q]) o[q] = plain1(o[q]); return o.k === '*' && o.a.k === 'n' && o.a.v === 1 && o.b.k !== 'n' ? o.b : o; };
// several equations at once: straight ones by elimination, the rest by their picture
function system(parts) {
  const E = parts.map(p => { const [a, b, c] = p.split('='); if (b === undefined || c !== undefined) throw new Error('not an equation'); return [plain1(parse(a)), plain1(parse(b))]; }), V = allVars(...E.flat()).sort(), n = V.length;
  const st = E.map(([a, b]) => ({ tex: `${tex(a)} = ${tex(b)}` })); st[0].say = `We want ${n === 1 ? 'a value' : 'values'} that make${n === 1 ? 's' : ''} every equation true at once.`; st.forEach((s, i) => { if (i) s.mute = true; });
  st.given = st.length; st.pic = n === 2 && V[0] === 'x' && V[1] === 'y';
  const num = t => { const d = tidy(t), v = ev(d, {}); return vars(d).size || !Number.isFinite(v) ? NaN : +v.toFixed(10); };
  const zero = t => V.reduce((q, v) => put(q, v, N(0)), t);
  const M = E.map(([a, b]) => { const e = B('-', a, b); return [...V.map(v => num(D(e, v))), -num(zero(e))]; });
  if (M.some(r => r.some(Number.isNaN))) { if (n === 2 && E.length === 2) { let w = null; try { w = swapIn(E, V, st.slice()); } catch { w = null; } if (w) return Object.assign(w, { given: st.given, pic: st.pic }); } st[st.length - 1].tail = st.pic ? 'The answers are where the curves meet.' : ''; return st; }
  const row = (r, skip = -1) => { let s = ''; V.forEach((v, i) => { const c = r[i]; if (!c || i === skip) return; s += (s ? (c < 0 ? ' - ' : ' + ') : c < 0 ? '-' : '') + (Math.abs(c) === 1 ? '' : fracTeX(Math.abs(c))) + v; }); return `${s || 0} = ${fracTeX(r[n])}`; };
  if (n === 2 && M.length === 2) {
    const [P, Q] = M, cost = j => { const a = Math.abs(P[j]), b = Math.abs(Q[j]); return !a || !b ? 0 : a === b ? 1 : a % b === 0 || b % a === 0 ? 2 : 3; };
    const j = cost(1) <= cost(0) ? 1 : 0, k = 1 - j; let R, val;
    const gcd = (a, b) => (b ? gcd(b, a % b) : a);
    if (!P[j] || !Q[j]) { R = P[j] ? Q : P; if (!R[k]) R = null; else { const s = { tex: row(R), why: `only $${V[k]}$ is left in this one` }; st.push(s); } }
    else {
      const a = Math.abs(P[j]), b = Math.abs(Q[j]), g = [a, b].every(Number.isInteger) ? gcd(a, b) : 1; let u = b / g, w = a / g; const same = P[j] * Q[j] > 0; R = P.map((v, i) => +(u * v + (same ? -1 : 1) * w * Q[i]).toFixed(10)); const turn = same && u === 1 && w === 1 && R[k] < 0; if (turn) R = R.map(v => (v ? -v : 0));
      const nm = (c, t) => (c === 1 ? t : `$${fracTeX(c)}$ × ${t}`); st.push({ tex: row(R), why: u === 1 && w === 1 ? (turn ? 'second − first' : same ? 'first − second' : 'add the two') : `${nm(u, 'first')} ${same ? '−' : '+'} ${nm(w, 'second')}` });
      if (!R[k]) { const none = Math.abs(R[2]) > 1e-9; st.push({ tex: none ? '\\text{no solution}' : '\\text{every point on the line}', why: none ? 'the lines are parallel' : 'both equations are the same line', box: true }); return st; }
    }
    if (!R) return st;
    val = R[2] / R[k]; if (Math.abs(val - Math.round(val)) < 1e-8) val = Math.round(val); if (R[k] !== 1) st.push({ tex: `${V[k]} = ${fracTeX(val)}`, why: `divide both sides by $${fracTeX(R[k])}$` });
    const T = P[j] ? P : Q, i = P[j] ? 0 : 1, rest = T[2] - T[k] * val, other = rest / T[j];
    if (T[k]) st.push({ tex: `${tex(put(E[i][0], V[k], N(val)))} = ${tex(put(E[i][1], V[k], N(val)))}`, why: `put $${V[k]} = ${fracTeX(val)}$ into the ${i ? 'second' : 'first'}` });
    if (!Number.isInteger(val) && T[k]) st[st.length - 1].tex = k ? `${row(T, k).split(' = ')[0]} ${T[k] * val < 0 ? '-' : '+'} ${fracTeX(Math.abs(T[k] * val))} = ${fracTeX(T[2])}` : `${fracTeX(T[k] * val)} ${T[j] < 0 ? '-' : '+'} ${Math.abs(T[j]) === 1 ? '' : fracTeX(Math.abs(T[j]))}${V[j]} = ${fracTeX(T[2])}`;
    const A = j ? [val, other] : [other, val]; st.push({ tex: `${V[0]} = ${fracTeX(A[0])},\\; ${V[1]} = ${fracTeX(A[1])}`, why: '', box: true }); return st;
  }
  if (n > 1 && n < 5 && M.length === n) {
    const S = eliminate(M, 1), Z = S[S.length - 1].M; st.mats = S; st.head = st.length; const bad = Z.find(r => r.slice(0, n).every(v => Math.abs(v) < 1e-9));
    if (bad) st.push({ tex: Math.abs(bad[n]) > 1e-9 ? '\\text{no solution}' : '\\text{endlessly many answers}', why: Math.abs(bad[n]) > 1e-9 ? 'the last row says $0$ equals something else' : 'one equation repeats the others', box: true });
    else { const X = []; for (let i = n - 1; i >= 0; i--) { X[i] = (Z[i][n] - V.reduce((s, v, q) => s + (q > i ? Z[i][q] * X[q] : 0), 0)) / Z[i][i]; st.push({ tex: `${V[i]} = ${fracTeX(+X[i].toFixed(9))}`, why: i === n - 1 ? 'read the last row' : `then row ${i + 1}` }); } st.push({ tex: V.map((v, i) => `${v} = ${fracTeX(+X[i].toFixed(9))}`).join(',\\; '), why: '', box: true }); }
    return st;
  }
  st[st.length - 1].tail = M.length < n ? 'There are more unknowns than equations, so there is more than one answer.' : ''; return st;
}
// what no simple move can free: the computer finds the values, then says honestly whether they are exact, and whether they repeat
const isTrig = t => !!t && !!t.k && (t.k === 'f' && /^(sin|cos|tan|sec|csc|cot)$/.test(t.f) || isTrig(t.a) || isTrig(t.b));
const piTeX = v => { for (const d of [1, 2, 3, 4, 6, 8, 12]) { const n = v * d / PI_; if (Math.abs(n - Math.round(n)) < 1e-6) { const m = Math.round(n); return !m ? '0' : d === 1 ? `${m === 1 ? '' : m}\\pi` : `\\frac{${m === 1 ? '' : m}\\pi}{${d}}`; } } return null; }, PI_ = Math.PI;
const nice = v => (Math.abs(v) < .1 ? +v.toPrecision(3) : +v.toFixed(3));
function byRoots(l, r, x, st) {
  // |inside| = 5: the inside is 5 or −5
  { const [A, c] = l.k === 'f' && l.f === 'abs' && !has(r, x) ? [l.a, ev(r, {})] : r.k === 'f' && r.f === 'abs' && !has(l, x) ? [r.a, ev(l, {})] : []; if (A && c < 0) { st.push({ tex: '\\text{no solution}', why: 'a size is never negative', box: true }); return; } if (A && c > 0 && A.k !== 'v') st.push({ tex: `${tex(A)} = ${fracTeX(c)} \\;\\text{or}\\; ${tex(A)} = ${fracTeX(-c)}`, why: `its size is ${/\./.test(String(c)) ? `$${fracTeX(c)}$` : c}, so the inside has either sign` }); }
  const f = v => ev(l, { [x]: v }) - ev(r, { [x]: v }), or = L => L.join(' \\;\\text{or}\\; '), snap = v => { for (const d of [1, 2, 3, 4, 5, 6, 8]) { const q = Math.round(v * d) / d; if (Math.abs(q - v) < 1e-6 * (1 + Math.abs(v)) && Math.abs(f(q)) < 1e-9 * (1 + Math.abs(ev(l, { [x]: q })))) return q; } return null; };
  { const P = Array.from({ length: 240 }, (_, i) => -11.93 + i * .1), F = P.map(v => [v, f(v), Math.abs(ev(l, { [x]: v })) + 1]).filter(q => Number.isFinite(q[1])), Z = F.filter(q => Math.abs(q[1]) < 1e-9 * q[2]);
    if (F.length > 3 && Z.length === F.length) { const gap = F.length < P.length - 2, hole = []; for (let q = -24; q <= 24; q++) if (!Number.isFinite(f(q / 2))) hole.push(q / 2); if (gap || hole.length > 3) throw new Error('true on part of the line'); st.push({ tex: `\\text{true for every }${x}${hole.length ? ` \\ne ${hole.map(fracTeX).join(', ')}` : ''}`, why: 'both sides are always the same', box: true }); return; }
    if (Z.length > 8 && !isTrig(l) && !isTrig(r)) { const lo = Z[0][0], hi = Z[Z.length - 1][0], big = f(500) === 0 || Math.abs(f(500)) < 1e-6 * 500, tiny = Math.abs(ev(l, { [x]: lo })) + Math.abs(ev(r, { [x]: lo })) < 1e-8; if (!tiny || big && lo > -11.9) throw new Error('a whole stretch of answers'); } }
  const real = v => { const h = 1e-4 * (1 + Math.abs(v)), a = f(v - h), b = f(v + h), c = Math.abs(f(v)); return Number.isFinite(a) && Number.isFinite(b) && a * b < 0 || c <= 1e-9 * (1 + Math.abs(ev(l, { [x]: v }))) && Math.min(...[a, b].map(q => (Number.isFinite(q) ? Math.abs(q) : Infinity))) > 100 * c; };
  let rs = roots(f).filter(real); if (!isTrig(l) && !isTrig(r)) for (const s of [1, -1]) for (const q of roots(z => f(s * Math.exp(z)), 4.05, 14, 5000)) { let v = s * Math.exp(q); if (Math.abs(v - Math.round(v)) < 1e-5 * Math.abs(v) && Math.abs(f(Math.round(v))) <= Math.abs(f(v))) v = Math.round(v); if (real(v) && !rs.some(o => Math.abs(o - v) < 1e-4 * Math.abs(v))) rs.push(v); } rs.sort((a, b) => a - b);
  if (!rs.length) { st.push({ tex: '\\text{no real solution}', why: 'the two sides never meet', box: true }); return; }
  if (isTrig(l) || isTrig(r)) {
    const two = 2 * PI_, turn = rs.length > 4 && [0.3, 1.1, 2.7].every(v => Math.abs(f(v) - f(v + two)) < 1e-9);
    const once = turn ? [...new Set(roots(f, -.7, two - .69, 4000).map(v => +(((v + two) % two)).toFixed(7)).map(v => (two - v < 1e-5 ? 0 : v)))].sort((a, b) => a - b) : [];
    if (once.length && once.length < 5) { const ex = once.map(v => piTeX(v)), all = ex.every(e => e !== null), eq = once.map((v, i) => (all ? `${x} = ${ex[i]}` : `${x} \\approx ${+v.toFixed(3)}`)); st.push({ tex: or(eq), why: 'within one full turn' }, { tex: or(eq.map(e => (/= 0$/.test(e) ? e.replace(/0$/, '2\\pi n') : e + ' + 2\\pi n'))), why: 'add full turns, for any whole number $n$', box: true }); return; }
    // it repeats, but not once a turn: sin 3x, cos(x/2), sin πx
    if (rs.length > 4) { const T = [...[12, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1].flatMap(q => [two / q, 2 / q]), ...[2, 3, 4, 5, 6, 8].flatMap(q => [two * q, 2 * q])].sort((a, b) => a - b).find(T => [0.31, 1.13, 2.71, 3.3].every(v => Math.abs(f(v) - f(v + T)) < 1e-8 * (1 + Math.abs(f(v))))); if (!T) throw new Error('no pattern');
      const say = v => (T % 2 && piTeX(v)) || (/\./.test(fracTeX(v)) ? piTeX(v) : fracTeX(v)), L = [...new Set(roots(f, -.1 * T, 1.001 * T, 6000).filter(real).map(v => +(((v + T) % T)).toFixed(7)).map(v => (T - v < 1e-5 ? 0 : v)))].sort((a, b) => a - b), Tt = say(T); if (!L.length || L.length > 4 || !Tt) throw new Error('no pattern');
      const per = Tt.replace(/^(-?)(\d*)$/, (m, a, b) => (b === '1' ? '' : b)).replace(/\\pi(?=\}|$)/, '\\pi n').replace(/^\\frac\{(\d+)\}/, (m, a) => `\\frac{${a === '1' ? '' : a}n}`), P = /n/.test(per) ? per : per + 'n', nm = v => { const e = say(v); return e ? `${x} = ${e}` : `${x} \\approx ${+v.toFixed(3)}`; };
      st.push({ tex: or(L.map(nm)), why: `it repeats every $${Tt}$` }, { tex: or(L.map(v => (v ? `${nm(v)} + ${P}` : `${x} = ${P}`))), why: 'for any whole number $n$', box: true }); return; }
  }
  const ex = rs.map(snap), whole = ex.every(e => e !== null);
  // a polynomial whose answers are all whole: show it as a product
  if (whole && rs.length > 1 && rs.length < 5 && ex.every(Number.isInteger)) {
    const P = v => ex.reduce((p, e) => p * (v - e), 1), k = f(7.3) / P(7.3), f1 = v => (v ? `(${x} ${v > 0 ? '-' : '+'} ${Math.abs(v)})` : x);
    if ([1.7, -2.3, 11.1].every(v => Math.abs(f(v) - k * P(v)) < 1e-6 * (1 + Math.abs(f(v))))) { const order = [...ex].sort((a, b) => !!a - !!b || Math.abs(a) - Math.abs(b)); st.push({ tex: `${Math.abs(k - 1) < 1e-9 ? '' : Math.abs(k + 1) < 1e-9 ? '-' : fracTeX(+k.toFixed(9))}${order.map(f1).join('')} = 0`, why: 'write it as a product' }, { tex: or(ex.map(e => `${x} = ${e}`)), why: 'a product is zero when a factor is zero', box: true }); return; }
  }
  st.push({ tex: or(rs.slice(0, 6).map((v, i) => (ex[i] !== null ? `${x} = ${fracTeX(ex[i])}` : `${x} \\approx ${nice(v)}`))), why: whole ? 'these values make both sides equal' : 'found by computer', box: true });
}
// forms with their own method (worked2.js adds them): each gives back steps, or null
export const MORE = [];
export function solve(src) { for (const f of MORE) { let r = null; try { r = f(src); } catch { r = null; } if (r) return r; } const was = DEC; DEC = /\d\.\d/.test(src) && !/\\frac|\d\s*\/\s*\d/.test(src); try { return solve0(src); } finally { DEC = was; } }
function solve0(src) {
  src = src.trim().replace(/[.;,]\s*$/, ''); const wm = /\s+for\s+\$?([A-Za-z](?:_\w+)?)\$?$/.exec(src); if (wm) src = src.slice(0, wm.index);
  const parts = src.split(/\s*(?:;|\band\b|,(?=[^=]*=))\s*/).filter(Boolean); if (parts.length > 1) return system(parts.map(p => norm(/\\/.test(p) ? detex(p) : p)));
  const [L, R] = norm(/\\/.test(src) ? detex(src) : src).split('='); const l = parse(L), r = parse(R ?? '0'), V = allVars(l, r); if (V.length > 1) return letters(l, r, V, wm && wm[1]); const x = V[0] || 'x';
  const st = [{ tex: `${tex(l)} = ${tex(r)}` }], fl = poly2(fn(l, x)), fr = poly2(fn(r, x)); st.goal = x;
  if ((!fl || !fr || /\\pi|\\sqrt|\be\b/.test(tex(l) + tex(r))) && count(l, x) + count(r, x) === 1) try { const t = st.slice(), R = isolate(l, r, x, t, false, true), v = R && ev(R, {}); if (R && t.length > 1 && Number.isFinite(v) && Math.abs(ev(l, { [x]: v }) - ev(r, { [x]: v })) < 1e-6 * (1 + Math.abs(v))) { const n = nice(v), exact = Math.abs(n - v) < 1e-9, res = `${x} ${exact ? '=' : '\\approx'} ${exact && !/\d\.\d/.test(src) && /frac/.test(fracTeX(v)) ? fracTeX(v) : n}`; if (t[t.length - 1].tex !== res && !rat(R)) t.push({ tex: res, why: 'work out the number' }); t[t.length - 1].box = true; t.goal = x; return t; } } catch { /* the computer finds it below */ }
  if (!fl || !fr) { byRoots(l, r, x, st); return st; }
  let [a, b, c] = fl.map((v, i) => v - fr[i]);
  if (!a) {
    const snap = v => { for (let d = 1; d <= 60; d++) { const n = v * d; if (Math.abs(n - Math.round(n)) < 1e-6 * d) return Math.round(n) / d; } return v; };
    let [, p, q] = fl.map(snap), [, s, t] = fr.map(snap);
    const exactly = v => (DEC ? Math.abs(v - +v.toFixed(3)) < 1e-7 : /\\frac|^-?\d+$/.test(fracTeX(snap(v))));
    const bare = e => tex(e).replace(/\\left\(\s*-[\d.]+\s*\\right\)/g, '1'), open = e => /\\left/.test(bare(e)) || /\\frac\{[^{}]*[a-z\d]\s*[+-][^{}]*\}/.test(bare(e)), like = e => count(e, x) > 1, sign = e => bare(e) !== tex(e);
    const same = () => lin(p, q, x) === tex(l) && lin(s, t, x) === tex(r), show = why => st.push({ tex: `${lin(p, q, x)} = ${lin(s, t, x)}`, why });
    let D = 1; if (/\\frac/.test(tex(l) + tex(r)) && !/\d\.\d/.test(src)) { while (D <= 360 && [p, q, s, t].some(v => Math.abs(v * D - Math.round(v * D)) > 1e-6)) D++; if (D > 360) D = 1; }
    if (D > 1) { [p, q, s, t] = [p, q, s, t].map(v => Math.round(v * D)); show(`multiply both sides by $${D}$`); }
    else if (!same() && (open(l) || open(r))) show('expand');
    else if (!same() && (like(l) || like(r))) show('add the like terms');
    else if (!same() && (sign(l) || sign(r))) show('adding a negative is subtracting');
    if (!p && s) { [p, q, s, t] = [s, t, p, q]; show('swap the two sides'); }
    if (s) { p = snap(p - s); st.push({ tex: `${lin(p, q, x)} = ${lin(0, t, x)}`, why: `${s > 0 ? 'subtract' : 'add'} $${lin(Math.abs(s), 0, x).replace(/ \+ 0$/, '')}$ ${s > 0 ? 'from' : 'to'} both sides` }); }
    if (!p) { st.push({ tex: Math.abs(q - t) < 1e-9 ? '\\text{true for every }' + x : '\\text{no solution}', box: true }); return st; }
    if (q) { st.push({ tex: `${lin(p, 0, x).replace(/ \+ 0$/, '')} = ${fracTeX(snap(t - q))}`, why: `${q > 0 ? 'subtract' : 'add'} $${fracTeX(Math.abs(q))}$ ${q > 0 ? 'from' : 'to'} both sides` }); }
    if (p !== 1) { const u = t - q, g = (a, b) => (b ? g(b, a % b) : a), w = !DEC && Number.isInteger(u) && Number.isInteger(p) && u % p ? g(Math.abs(u), Math.abs(p)) : 0, ans = w ? `${u * p < 0 ? '-' : ''}\\frac{${Math.abs(u) / w}}{${Math.abs(p) / w}}` : fracTeX(snap(u / p)); st.push({ tex: `${x} ${w || exactly(u / p) ? '=' : '\\approx'} ${ans}`, why: `divide both sides by $${fracTeX(p)}$` }); }
    st[st.length - 1].box = true; return st;
  }
  const q2 = (a, b, c) => `${a === 1 ? '' : a === -1 ? '-' : fracTeX(a)}${x}^{2}${b ? ` ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : fracTeX(Math.abs(b))}${x}` : ''}${c ? ` ${c < 0 ? '-' : '+'} ${fracTeX(Math.abs(c))}` : ''}`;
  const pure = !b && c && !fr[0] && !fr[1] && !fl[2]; /* a square on its own: x^2 = 7 */
  if (!pure && (fr.some(v => v) || `${q2(a, b, c)}` !== tex(l))) st.push({ tex: `${q2(a, b, c)} = 0`, why: 'collect everything on one side' });
  const d = b * b - 4 * a * c;
  if (d < 0 && !b) { const w = `${x}^{2} = ${fracTeX(-c / a)}`; if (st[st.length - 1].tex !== w) st.push({ tex: w, why: `get $${x}^2$ by itself` }); st.push({ tex: '\\text{no real solution}', why: 'a square is never negative', box: true }); return st; }
  if (d < 0) { st.push({ tex: `b^2 - 4ac = ${fracTeX(d)}`, why: 'the discriminant is negative' }, { tex: '\\text{no real solution}', box: true }); return st; }
  if (pure || (!b && c && !Number.isInteger(Math.sqrt(-c / a)))) { // no x term: just take the root
    const k = -c / a, s = Math.sqrt(k), e = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12].find(q => Math.abs(s * q - Math.round(s * q)) < 1e-9), last = st[st.length - 1], w = `${x}^{2} = ${fracTeX(k)}`; if (last.tex !== w) st.push({ tex: w, why: `get $${x}^2$ by itself` });
    st.push({ tex: `${x} = \\pm ${e ? fracTeX(s) : `\\sqrt{${fracTeX(k)}}`}`, why: 'a root can be positive or negative' }); if (!e && Number.isInteger(k)) { let o = 1, m = k; for (let i = 2; i * i <= m; i++) while (m % (i * i) === 0) { m /= i * i; o *= i; } if (o > 1) st.push({ tex: `${x} = \\pm ${o}\\sqrt{${m}}`, why: `$${k} = ${o * o} \\cdot ${m}$` }); } if (e) st.push({ tex: `${x} = ${fracTeX(s)} \\;\\text{or}\\; ${x} = ${fracTeX(-s)}`, box: true }); else st.push({ tex: `${x} \\approx ${nice(s)} \\;\\text{or}\\; ${x} \\approx ${nice(-s)}`, box: true }); return st;
  }
  const s = Math.sqrt(d), r1 = (-b + s) / (2 * a), r2 = (-b - s) / (2 * a), lo = Math.min(r1, r2), hi = Math.max(r1, r2);
  if (Number.isInteger(lo) && Number.isInteger(hi)) {
    const f = v => (v === 0 ? x : `(${x} ${v > 0 ? '-' : '+'} ${Math.abs(v)})`);
    st.push({ tex: `${a === 1 ? '' : a === -1 ? '-' : fracTeX(a)}${lo === hi ? f(lo) + '^2' : hi && !lo ? f(lo) + f(hi) : f(hi) + f(lo)} = 0`, why: !c && b ? `take out the common factor $${x}$` : `$${-lo} \\cdot ${hi > 0 ? `(${-hi})` : -hi} = ${fracTeX(c / a)}$ and $${-lo} ${hi < 0 ? '+' : '-'} ${Math.abs(hi)} = ${fracTeX(b / a)}$` });
    st.push({ tex: lo === hi ? `${x} = ${lo}` : `${x} = ${hi} \\;\\text{or}\\; ${x} = ${lo}`, why: 'a product is zero when a factor is zero', box: true });
  } else {
    st.push({ tex: `${x} = \\frac{${b ? fracTeX(-b) + ' ' : ''}\\pm \\sqrt{${b ? `${b < 0 ? `(${fracTeX(b)})` : fracTeX(b)}^2 - 4 \\cdot ${a < 0 ? `(${fracTeX(a)})` : fracTeX(a)} \\cdot ${c < 0 ? `(${fracTeX(c)})` : fracTeX(c)}` : fracTeX(d)}}}{${fracTeX(2 * a)}}`, why: 'the quadratic formula' });
    if (lo === hi) st.push({ tex: `${x} = ${fracTeX(lo)}`, why: 'the root is zero, so there is only one answer', box: true });
    else if (Number.isInteger(s) || (DEC && [s, lo, hi].every(v => Math.abs(v - +v.toFixed(3)) < 1e-9))) st.push({ tex: `${x} = ${fracTeX(hi)} \\;\\text{or}\\; ${x} = ${fracTeX(lo)}`, box: true });
    else { if ([a, b, d].every(Number.isInteger)) { let k = 1, m = d; for (let i = 2; i * i <= m; i++) while (m % (i * i) === 0) { m /= i * i; k *= i; } const g = (u, v) => (v ? g(v, u % v) : Math.abs(u)), w = g(g(k, b), 2 * a), D = Math.abs(2 * a) / w, B = (a < 0 ? b : -b) / w, K = k / w, top = `${B ? B + ' ' : ''}\\pm ${K === 1 ? '' : K}\\sqrt{${m}}`, was = `${b ? -b + ' ' : ''}\\pm \\sqrt{${d}}`; if (top !== was || D !== 2 * a || b) st.push({ tex: `${x} = ${D === 1 ? top : `\\frac{${top}}{${D}}`}`, why: k > 1 ? 'simplify the root' : 'work out the root' }); }
      st.push({ tex: `${x} \\approx ${+hi.toFixed(3)} \\;\\text{or}\\; ${x} \\approx ${+lo.toFixed(3)}`, box: true }); }
  }
  return st;
}
const SLOPE = { sin: 'the slope of sine is cosine', cos: 'the slope of cosine is minus sine', tan: 'the slope of tangent is secant squared', ln: 'the slope of $\\ln x$ is $\\frac{1}{x}$', exp: '$e^x$ is its own slope' };
export function derive(src, x) {
  src = src.replace(/\s+with respect to\s+\$?([a-z])\$?\s*$/, (m, v) => { x = v; return ''; }); const body = norm(/\\/.test(src) ? detex(src) : src).replace(/^\s*(?:[a-z]\([a-z]\)|y)\s*=\s*/, ''), t = parse(body); x = x || (has(t, 'x') ? 'x' : [...vars(t)][0] || 'x');
  if (/\b(?:at|when|where|from|with|for)\b/.test(body)) throw new Error('words, not maths');
  const st = [{ tex: `f(${x}) = ${tex(t)}` }], d = D(t, x), res = `f'(${x}) = ${tex(d)}`, dd = `\\frac{d}{d${x}}`, pw = z => { if (z.k === 'f') return z.f === 'sqrt' && z.a.k === 'v' ? B('^', z.a, B('/', N(1), N(2))) : null; if (z.k !== '/' || has(z.a, x)) return null; const q = z.b.k === 'v' ? [z.b, 1] : z.b.k === '^' && z.b.a.k === 'v' && z.b.b.k === 'n' ? [z.b.a, z.b.b.v] : null; if (!q) return null; const e = B('^', q[0], N(-q[1])); return z.a.k === 'n' && z.a.v === 1 ? e : B('*', z.a, e); };
  const terms = []; (function split(z, s) { if (z.k === '+' || z.k === '-') { split(z.a, s); split(z.b, z.k === '-' ? -s : s); } else if (z.k === 'neg') split(z.a, -s); else terms.push([z, s]); })(t, 1);
  if (terms.length > 1) { const L = terms.filter(q => { const z = tidy(q[0]); return !(z.k === 'n' && !z.v); }); if (L.length) terms.splice(0, terms.length, ...L); }
  const kind = z => (!has(z, x) ? 'constant rule' : z.k === 'v' ? 'power rule' : z.k === '^' && !has(z.b, x) ? (z.a.k === 'v' ? 'power rule' : 'chain rule') : z.k === '^' ? (has(z.a, x) ? 'log rule' : z.b.k === 'v' ? 'exponential rule' : 'chain rule') : z.k === '*' ? (has(z.a, x) && has(z.b, x) ? 'product rule' : kind(has(z.a, x) ? z.a : z.b)) : z.k === '/' ? (has(z.b, x) ? (pw(z) ? 'power rule' : 'quotient rule') : kind(z.a)) : z.k === 'f' ? (z.a.k === 'v' ? (z.f === 'sqrt' ? 'power rule' : SLOPE[z.f] || `derivative of ${z.f}`) : 'chain rule') : 'power rule');
  if (terms.length > 1) { st.push({ tex: `f'(${x}) = ${terms.map(([z, s], i) => (i ? (s < 0 ? ' - ' : ' + ') : s < 0 ? '-' : '') + dd + (z.k === 'v' ? z.v : `\\left(${tex(z)}\\right)`)).join('')}`, why: 'one term at a time' }); st.push({ tex: res, why: [...new Set(terms.map(q => kind(q[0])))].slice(0, 2).join(', '), box: true }); return st; }
  // a number in front, or a minus, waits outside
  let z = terms[0][0], C = N(terms[0][1]); for (;;) { if (z.k === 'neg') { C = B('*', N(-1), C); z = z.a; } else if (z.k === '*' && !has(z.a, x) && has(z.b, x)) { C = B('*', C, z.a); z = z.b; } else if (z.k === '*' && !has(z.b, x) && has(z.a, x)) { C = B('*', C, z.b); z = z.a; } else if (z.k === '/' && !has(z.b, x) && has(z.a, x)) { C = B('/', C, z.b); z = z.a; } else break; }
  C = tidy(C); const k = kind(z), one = C.k === 'n' && C.v === 1, ct = one ? '' : C.k === 'n' && C.v === -1 ? '-' : /[^}] [+-] /.test(tex(C)) ? `\\left(${tex(C)}\\right)` : tex(C), wrap = s => (one ? s : `${ct}\\left(${s}\\right)`), wrapQ = s => (one ? s : ct === '-' ? '-' + s : `${ct} \\cdot ${s}`), hold = q => (one ? q : tidy(B('*', C, q)));
  if (k === 'product rule') st.push({ tex: `f'(${x}) = ${wrap(`${dd}\\left(${tex(z.a)}\\right) \\cdot ${tex(z.b, 3)} + ${tex(z.a, 3)} \\cdot ${dd}\\left(${tex(z.b)}\\right)`)}`, why: 'product rule', say: 'Product rule. The slope of the first times the second, plus the first times the slope of the second.' }, { tex: `f'(${x}) = ${wrap(`${tex(D(z.a, x), 2)} \\cdot ${tex(z.b, 3)} + ${tex(z.a, 3)} \\cdot ${tex(D(z.b, x), 2)}`)}`, why: 'work out each slope', say: 'Work out each slope.' });
  else if (k === 'quotient rule') st.push({ tex: `f'(${x}) = ${wrapQ(`\\frac{${dd}\\left(${tex(z.a)}\\right) \\cdot ${tex(z.b, 3)} - ${tex(z.a, 3)} \\cdot ${dd}\\left(${tex(z.b)}\\right)}{${tex(B('^', z.b, N(2)))}}`)}`, why: 'quotient rule', say: 'Quotient rule. The slope of the top times the bottom, minus the top times the slope of the bottom. All of that goes over the bottom squared.' }, { tex: `f'(${x}) = ${wrapQ(`\\frac{${tex(D(z.a, x), 2)} \\cdot ${tex(z.b, 3)} - ${tex(z.a, 3)} \\cdot ${tex(D(z.b, x), 2)}}{${tex(B('^', z.b, N(2)))}}`)}`, why: 'work out each slope', say: 'Work out each slope.' });
  else if (k === 'log rule') { const g = one ? 'f' : 'g'; if (!one) st.push({ tex: `g = ${tex(z)}, \\quad f = ${ct}g`, why: 'the power is the hard part', fresh: true }); st.push({ tex: `\\ln ${g} = ${tex(tidy(B('*', z.b, Fn('ln', z.a))))}`, why: 'take the log of both sides', fresh: true }, { tex: `\\frac{${g}'}{${g}} = ${tex(D(B('*', z.b, Fn('ln', z.a)), x))}`, why: 'differentiate both sides', fresh: true }); }
  else if (pw(z)) st.push({ tex: `f(${x}) = ${one ? tex(pw(z)) : ct === '-' ? tex(Neg(pw(z))) : tex(B('*', C, pw(z)))}`, why: 'write it as a power' });
  else if (k === 'chain rule') { const inner = z.k === 'f' ? z.a : has(z.b, x) ? z.b : z.a, outer = hold(z.k === 'f' ? Fn(z.f, Va('u')) : has(z.b, x) ? B('^', z.a, Va('u')) : B('^', Va('u'), z.b)); st.push({ tex: `u = ${tex(inner)}, \\quad f = ${tex(outer)}`, why: 'name the inside', fresh: true }); st.push({ tex: `f'(${x}) = \\frac{df}{du} \\cdot \\frac{du}{d${x}} = ${tex(D(outer, 'u'), 2)} \\cdot ${tex(D(inner, x), 2)}`, why: 'chain rule', fresh: true }); }
  if (st.length > 2 && st[st.length - 1].tex === res) { st[st.length - 1].box = true; return st; }
  st.push({ tex: res, why: k === 'log rule' ? `multiply by $${one ? 'f' : tex(hold(z))}$${one ? `, which is $${tex(z)}$` : ''}` : /product|quotient|chain/.test(k) ? 'simplify' : k, box: true }); return st;
}
// 2x2 / 3x3 elimination, with the row operation as the reason
export function eliminate(M, aside = 0) {
  M = M.map(r => r.slice()); const st = [{ M: M.map(r => r.slice()) }], R = M.length; let r = 0;
  for (let c = 0; c < M[0].length - aside && r < R; c++) {
    let p = r; while (p < R && Math.abs(M[p][c]) < 1e-9) p++; if (p === R) continue;
    if (p !== r) { [M[p], M[r]] = [M[r], M[p]]; st.push({ M: M.map(q => q.slice()), why: `swap rows ${r + 1} and ${p + 1}`, row: r }); }
    for (let i = r + 1; i < R; i++) { const f = M[i][c] / M[r][c]; if (Math.abs(f) < 1e-9) continue; M[i] = M[i].map((v, j) => +(v - f * M[r][j]).toFixed(10)); st.push({ M: M.map(q => q.slice()), why: `row ${i + 1} ${f < 0 ? '+' : '−'} ${Math.abs(f) === 1 ? '' : '$' + fracTeX(Math.abs(f)) + '$ × '}row ${r + 1}`, row: i }); }
    r++;
  }
  return st;
}
// a charge at the end: Fe^2+ and Fe2+ are 2+, MnO4- is 1- (its 4 belongs to oxygen), SO42- is 2-
export const ionOf = s => { const z = s.replace(/\((aq|s|l|g)\)$/, '').replace(/[{}\s]/g, ''); if (/^e\^?-?$/.test(z)) return { f: '', q: -1 }; let m = /^(.*?)\^(\d*)([+-])$/.exec(z); if (!m && (m = /^(.*?)(\d*)([+-])$/.exec(z))) { const d = m[2], lone = /^[A-Z][a-z]?$/.test(m[1]); if (d && !lone) m = [0, m[1] + (d.length > 1 ? d.slice(0, -1) : d), d.length > 1 ? d.slice(-1) : '', m[3]]; } return m ? { f: m[1], q: (+m[2] || 1) * (m[3] === '+' ? 1 : -1) } : { f: z, q: 0 }; };
const atomsOf = s0 => { const I = ionOf(s0), s = I.f; const o = {}; const rec = (z, k) => z.replace(/\(([^()]*)\)(\d*)/g, (m, a, n) => { rec(a, k * (+n || 1)); return ''; }).replace(/([A-Z][a-z]?)(\d*)/g, (m, e, n) => { o[e] = (o[e] || 0) + k * (+n || 1); return ''; }); rec(s, 1); if (I.q) o.charge = I.q; return o; };
// one free number: solve the atom counts exactly, with whole numbers only
function weigh(C) {
  const n = C.length, M = C[0].map((_, e) => C.map(c => c[e])), piv = []; let r = 0;
  for (let c = 0; c < n && r < M.length; c++) { const p = M.findIndex((q, i) => i >= r && q[c]); if (p < 0) continue; [M[p], M[r]] = [M[r], M[p]]; for (let i = 0; i < M.length; i++) if (i !== r && M[i][c]) { const a = M[r][c], b = M[i][c], g = M[i].map((v, j) => v * a - M[r][j] * b), k = g.reduce((s, v) => gcd(s, v), 0) || 1; M[i] = g.map(v => v / k); } piv.push(c); r++; }
  if (piv.length !== n - 1) return null; const f = [...Array(n).keys()].find(c => !piv.includes(c)), m = piv.reduce((s, c, i) => { const d = Math.abs(M[i][c]); return s * d / gcd(s, d); }, 1), o = Array(n).fill(m); piv.forEach((c, i) => { o[c] = -M[i][f] * m / M[i][c]; });
  const k = o.reduce((s, v) => gcd(s, v), 0) || 1, w = o.map(v => v / k); return w.every(v => v > 0 && Number.isInteger(v) && v < 1000) ? w : null;
}
export function balance(s) {
  const [L, R] = s.split(/->|→|⇌|<->|=/).map(z => z.split(/\s+\+\s+|\+(?=\s*\d*[A-Z(])/).map(q => { const m = /^\s*(\d*)\s*(.+?)\s*$/.exec(q); return { n: +m[1] || 1, f: m[2] }; }));
  if (!R || [...L, ...R].some(q => !q.f)) return null; const all = [...L, ...R], A = all.map(q => atomsOf(q.f)), E = [...new Set(A.flatMap(a => Object.keys(a)))];
  const ok = n => E.every(e => A.reduce((t, a, i) => t + (i < L.length ? 1 : -1) * n[i] * (a[e] || 0), 0) === 0);
  const was = all.map(q => q.n), wasOk = ok(was); let best = wasOk ? was : null;
  if (!best && all.length <= 5) { const max = all.length <= 4 ? 13 : 9, n = Array(all.length).fill(1); const go = (i, sum) => { if (i === n.length) { if (ok(n) && (!best || sum < best.reduce((a, b) => a + b))) best = n.slice(); return; } for (n[i] = 1; n[i] <= max; n[i]++) go(i + 1, sum + n[i]); n[i] = 1; }; go(0, 0); }
  if (!best) best = weigh(A.map((a, i) => E.map(e => (i < L.length ? 1 : -1) * (a[e] || 0))));
  const side = (a, off) => a.map((q, i) => ((best || was)[i + off] > 1 ? (best || was)[i + off] : '') + q.f).join(' + ');
  return { ok: wasOk, fixed: best ? `${side(L, 0)} -> ${side(R, L.length)}` : null, L: L.map((q, i) => ({ f: q.f, n: (best || was)[i] })), R: R.map((q, i) => ({ f: q.f, n: (best || was)[i + L.length] })) };
}

/* ---------- the guard: every line of maths is checked before it is shown ---------- */
const close = (a, b) => (isNaN(a) && isNaN(b)) || Math.abs(a - b) <= 1e-6 * (1 + Math.abs(a) + Math.abs(b));
const PTS = [.37, 1.13, 2.41, -.83, 3.7, -2.2];
const identical = (a, b) => { const vs = [...new Set([...vars(a), ...vars(b)])]; let n = 0; for (let k = 0; k < PTS.length; k++) { const env = {}; vs.forEach((v, i) => { env[v] = PTS[(k + i * 2) % PTS.length] * (1 + i * .13); }); const x = ev(a, env), y = ev(b, env); if (!isFinite(x) || !isFinite(y)) continue; n++; if (!close(x, y)) return false; } return n ? true : null; };
export class Guard {
  constructor() { this.def = {}; this.last = null; }
  // → { ok: true | false | null, fix?: tex, say?: string }
  see(src) {
    try {
      const s = norm(/\\/.test(src) ? detex(src) : src).trim();
      if (isChem(String(src))) { const b = balance(String(src)); return b.ok ? { ok: true } : { ok: false, fix: b.fixed ? chemTeX(b.fixed) : null, say: 'not balanced' }; }
      if (/<|>|!=|~|->|\bor\b|±|\+-|,/.test(s) || !s.includes('=') || /^[a-zA-Z]'*\s*\(\s*-?[\d.]+\s*\)/.test(s)) { this.last = null; return { ok: null }; }
      const parts = s.split('=').map(q => q.trim()), head = parts[0];
      let base = null, m;
      if (!head && this.cur) base = this.cur;
      else if ((m = /^([a-zA-Z])('*)\(([a-z])\)$/.exec(head)) || (m = /^(y)('*)$/.exec(head)) || (m = /^d([a-z])()\/d([a-z])$/.exec(head))) {
        const f = m[1], o = head.startsWith('d') ? 1 : m[2].length, x = m[3] || 'x', key = f + o; const rhs = tryParse(parts[1]);
        if (!rhs) { this.cur = null; return { ok: null }; }
        let want = this.def[key]; if (!want && o && this.def[f + (o - 1)]) { try { want = D(this.def[f + (o - 1)], x); } catch (e) { /* no rule */ } }
        // a function written again with another rule is the next example, not a mistake; only a derivative has one right answer
        if (want && !o && identical(want, rhs) === false) { want = null; delete this.def[f + 1]; delete this.def[f + 2]; }
        if (want) { const r = identical(want, rhs); if (r === false) { this.cur = want; this.def[key] = want; return { ok: false, fix: `${/^d/.test(head) ? `\\frac{d${f}}{d${x}}` : head} = ${tex(simp(want))}`, say: `${head} should be ${tex(simp(want))}` }; } }
        else this.def[key] = rhs; base = rhs; this.cur = rhs; this.last = null;
      }
      const T = parts.map(q => (q ? tryParse(q) : null)); const seq = (base ? [base, ...T.slice(1)] : T);
      if (seq.slice(1).some(q => !q) || (!base && !seq[0])) { this.last = null; return { ok: null }; }
      if (base) { for (let i = 1; i < seq.length; i++) if (identical(seq[i - 1], seq[i]) === false) { if (vars(seq[i]).size < vars(seq[i - 1]).size) { this.cur = null; return { ok: null }; } return { ok: false, say: 'the two sides differ' }; } this.cur = seq[seq.length - 1]; return { ok: true }; }
      const [a, b] = seq, vs = [...new Set([...vars(a), ...vars(b)])];
      if (!vs.length) { const r = close(ev(a, {}), ev(b, {})); return r ? { ok: true } : { ok: false, say: `left ${+ev(a, {}).toFixed(4)}, right ${+ev(b, {}).toFixed(4)}` }; }
      if (identical(a, b)) return { ok: true };
      if (vs.length === 1) {
        const f = v => ev(a, { [vs[0]]: v }) - ev(b, { [vs[0]]: v }), now = roots(f);
        if (this.last && this.last.x === vs[0] && now.length && !this.last.bare) { const bad = now.filter(r => !close(1 + this.last.f(r), 1) && Math.abs(this.last.f(r)) > 1e-4); if (bad.length) { const w = this.last.roots; return { ok: false, say: `${vs[0]} = ${bad.map(v => +v.toFixed(3)).join(', ')} does not solve the line above`, fix: a.k === 'v' && w.length === 1 ? `${vs[0]} = ${fracTeX(w[0])}` : null }; } this.last = { x: vs[0], f, roots: now }; return { ok: true }; }
        this.last = { x: vs[0], f, roots: now, bare: a.k === 'v' && !vars(b).size }; return { ok: null };
      }
      this.last = null; return { ok: null };
    } catch (e) { return { ok: null }; }
  }
}
