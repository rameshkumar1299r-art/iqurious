/* Maths read aloud the way a good teacher says it. TeX or plain typing in, words out; it never throws and never says "caret". No DOM. */
const GREEK = 'alpha beta gamma delta epsilon varepsilon zeta eta theta vartheta iota kappa lambda mu nu xi pi rho sigma tau upsilon phi varphi chi psi omega Gamma Delta Theta Lambda Xi Pi Sigma Phi Psi Omega'.split(' ');
const UNI = { 'π': 'pi', 'θ': 'theta', 'α': 'alpha', 'β': 'beta', 'γ': 'gamma', 'δ': 'delta', 'ε': 'epsilon', 'ζ': 'zeta', 'η': 'eta', 'κ': 'kappa', 'λ': 'lambda', 'μ': 'mu', 'µ': 'mu', 'ν': 'nu', 'ξ': 'xi', 'ρ': 'rho', 'σ': 'sigma', 'τ': 'tau', 'φ': 'phi', 'ϕ': 'phi', 'χ': 'chi', 'ψ': 'psi', 'ω': 'omega', 'Γ': 'Gamma', 'Δ': 'Delta', 'Θ': 'Theta', 'Λ': 'Lambda', 'Σ': 'Sigma', 'Φ': 'Phi', 'Ψ': 'Psi', 'Ω': 'Omega' };
const SIGN = { '×': '\\times ', '·': '\\cdot ', '⋅': '\\cdot ', '∙': '\\cdot ', '÷': '\\div ', '≤': '\\le ', '≥': '\\ge ', '≠': '\\ne ', '≈': '\\approx ', '∞': '\\infty ', '→': '\\to ', '⇒': '\\implies ', '⇌': '\\rightleftharpoons ', '±': '\\pm ', '∓': '\\mp ', '∫': '\\int ', '∑': '\\sum ', '∏': '\\prod ', '∂': '\\partial ', '∇': '\\nabla ', '∈': '\\in ', '∉': '\\notin ', '⊂': '\\subset ', '⊆': '\\subseteq ', '∪': '\\cup ', '∩': '\\cap ', '∅': '\\emptyset ', '∀': '\\forall ', '∃': '\\exists ', '°': '\\degree ', '…': '\\ldots ', '∝': '\\propto ', '≡': '\\equiv ', '¬': '\\neg ', '∧': '\\land ', '∨': '\\lor ', '−': '-', '–': '-', '—': '-', '′': "'", '’': "'", '½': '\\frac{1}{2}', '¼': '\\frac{1}{4}', '¾': '\\frac{3}{4}', '⅓': '\\frac{1}{3}', '⅔': '\\frac{2}{3}', 'ℝ': '\\mathbb{R}', 'ℤ': '\\mathbb{Z}', 'ℕ': '\\mathbb{N}', 'ℚ': '\\mathbb{Q}', '∥': '\\parallel ', '⊥': '\\perp ' };
const SUPS = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', 'ⁿ': 'n', '⁻': '-', '⁺': '+' }, SUBS = '₀₁₂₃₄₅₆₇₈₉';
// relations and operators, as words
const REL = { '=': 'equals', '<': 'is less than', '>': 'is greater than', le: 'is at most', leq: 'is at most', ge: 'is at least', geq: 'is at least', ne: 'is not', neq: 'is not', approx: 'is about', sim: 'is like', simeq: 'is about', cong: 'is congruent to', equiv: 'is the same as', propto: 'is proportional to', to: 'goes to', rightarrow: 'goes to', longrightarrow: 'goes to', mapsto: 'goes to', implies: 'so', Rightarrow: 'so', iff: 'exactly when', Leftrightarrow: 'exactly when', rightleftharpoons: 'gives, and back,', in: 'is in', notin: 'is not in', subset: 'is inside', subseteq: 'is inside', parallel: 'is parallel to', perp: 'is square to', mid: 'given', ll: 'is much less than', gg: 'is much more than', therefore: 'so' };
const OP = { '+': 'plus', '-': 'minus', '*': 'times', '/': 'over', times: 'times', cdot: 'times', div: 'divided by', pm: 'plus or minus', mp: 'minus or plus', cup: 'or', cap: 'and', setminus: 'without', land: 'and', lor: 'or', wedge: 'and', vee: 'or', circ: 'after' };
const FN = { sin: 'sine', cos: 'cosine', tan: 'tangent', sec: 'secant', csc: 'cosecant', cot: 'cotangent', arcsin: 'inverse sine', arccos: 'inverse cosine', arctan: 'inverse tangent', sinh: 'hyperbolic sine', cosh: 'hyperbolic cosine', tanh: 'hyperbolic tangent', ln: 'natural log', log: 'log', exp: 'e to the', det: 'the determinant', max: 'the largest', min: 'the smallest', gcd: 'the greatest common divisor', dim: 'the dimension', ker: 'the kernel', arg: 'the argument', var: 'the variance', Var: 'the variance' };
const NAME = { infty: 'infinity', infinity: 'infinity', partial: 'partial', nabla: 'del', emptyset: 'the empty set', varnothing: 'the empty set', forall: 'for every', exists: 'there is', degree: 'degrees', ldots: 'and so on', dots: 'and so on', cdots: 'and so on', neg: 'not', lnot: 'not', ell: 'l', hbar: 'h bar', Re: 'the real part', Im: 'the imaginary part', angle: 'angle', triangle: 'triangle', prime: 'prime', percent: 'percent' };
const FRACN = { '1/2': 'one half', '1/3': 'one third', '2/3': 'two thirds', '1/4': 'one quarter', '3/4': 'three quarters' };
const CMD = new Set([...GREEK, ...Object.keys(REL), ...Object.keys(OP), ...Object.keys(FN), 'sqrt', 'lim', 'int', 'sum', 'pi', 'theta', 'infinity'].filter(w => w.length > 1 && !['in', 'to', 'var', 'min', 'max', 'arg', 'mid', 'll', 'gg', 'div', 'times', 'circ', 'iff', 'ne', 'le', 'ge', 'mu', 'nu', 'xi', 'pm', 'mp', 'cap', 'cup', 'sim', 'land', 'dim'].includes(w)));
const WORDS = new Set('or and if then is are the of for so to in when where with not gives heat energy light else that by from as at an'.split(' '));

/* ---------- units ---------- */
const UNIT = { m: 'metre', km: 'kilometre', cm: 'centimetre', mm: 'millimetre', nm: 'nanometre', 'µm': 'micrometre', g: 'gram', kg: 'kilogram', mg: 'milligram', t: 'tonne', s: 'second', ms: 'millisecond', min: 'minute', h: 'hour', N: 'newton', kN: 'kilonewton', J: 'joule', kJ: 'kilojoule', MJ: 'megajoule', W: 'watt', kW: 'kilowatt', MW: 'megawatt', Pa: 'pascal', kPa: 'kilopascal', MPa: 'megapascal', V: 'volt', kV: 'kilovolt', mV: 'millivolt', A: 'amp', mA: 'milliamp', C: 'coulomb', K: 'kelvin', Hz: 'hertz', kHz: 'kilohertz', MHz: 'megahertz', mol: 'mole', L: 'litre', mL: 'millilitre', ml: 'millilitre', eV: 'electron volt', 'Ω': 'ohm', T: 'tesla', Wb: 'weber', F: 'farad', H: 'henry', lb: 'pound', ft: 'foot', in: 'inch', kWh: 'kilowatt hour', rad: 'radian', cal: 'calorie', kcal: 'kilocalorie', atm: 'atmosphere', mph: 'mile per hour' };
const FLAT = /^(?:hertz|kilohertz|megahertz|kelvin)$/, MANY = { foot: 'feet', inch: 'inches', henry: 'henries', 'mile per hour': 'miles per hour' };
export function unitWords(u, one = false) {
  const P = String(u).trim().replace(/\^\{?(-?\d)\}?/g, (m, d) => ({ 2: '²', 3: '³', '-1': '⁻¹', '-2': '⁻²', '-3': '⁻³' }[d] || m)).split('/'); if (P.length > 2 || !P[0]) return null;
  const top = [], low = []; for (const [k, side] of P.entries()) for (const q of side.replace(/[()]/g, '').split(/[\s·⋅]+/).filter(Boolean)) { const m = /^([a-zA-ZµΩ]+)(²|³|⁻¹|⁻²|⁻³)?$/.exec(q); if (!m || !Object.hasOwn(UNIT, m[1])) return null; const inv = /⁻/.test(m[2] || ''), e = (m[2] || '').replace('⁻', '').replace('¹', ''); (k || inv ? low : top).push([UNIT[m[1]], e]); }
  const word = ([n, e], many) => { const w = many && !FLAT.test(n) ? MANY[n] || n + 's' : n; return !e ? w : /metre|foot|inch/.test(n) ? `${e === '²' ? 'square' : 'cubic'} ${w}` : `${w} ${e === '²' ? 'squared' : 'cubed'}`; };
  if (!top.length) return low.length ? `per ${low.map(q => word(q, false)).join(' per ')}` : null; return top.map((q, i) => word(q, !one && i === top.length - 1)).join(' ') + (low.length ? ` per ${low.map(q => word(q, false)).join(' per ')}` : '');
}

/* ---------- pieces ---------- */
function lex(s) {
  s = String(s).replace(/\\text\{[^{}]*\}/g, q => q.replace(/⁻?[¹²³]/g, c => '^' + [...c].map(z => SUPS[z]).join(''))).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ⁻⁺]+/g, m => `^{${[...m].map(c => SUPS[c]).join('')}}`).replace(/[₀-₉]+/g, m => `_{${[...m].map(c => SUBS.indexOf(c)).join('')}}`).replace(/√\s*(?=\()/g, 'sqrt').replace(/√\s*([\w.]+)/g, 'sqrt($1)')
    .replace(/./gu, c => (UNI[c] ? `\\${UNI[c]} ` : SIGN[c] || c)).replace(/<->|<=>/g, '\\rightleftharpoons ').replace(/=>/g, '\\implies ').replace(/->/g, '\\to ').replace(/<=/g, '\\le ').replace(/>=/g, '\\ge ').replace(/!=/g, '\\ne ').replace(/~=/g, '\\approx ').replace(/\+-/g, '\\pm ').replace(/\*\*/g, '^')
    .replace(/\\(?:left|right|big|Big|bigg|Bigg|displaystyle|textstyle|limits|nolimits)(?![a-zA-Z])\.?/g, '').replace(/\\[,!:]/g, ' ').replace(/\\[;>]|\\q?quad(?![a-zA-Z])/g, ' ').replace(/\\([%$#&_])/g, (m, c) => (c === '%' ? '\\percent ' : ' ')).replace(/\\\|/g, '|').replace(/\\([{}])/g, (m, c) => (c === '{' ? '\\setopen ' : '\\setclose ')).replace(/\\\\/g, ', ').replace(/%/g, '\\percent ').replace(/&/g, ' ');
  const out = []; let i = 0, m; const re = /\s+|\\(?:text|mathrm|operatorname|textbf|textit|mathsf)\*?\s*\{([^{}]*)\}|\\([a-zA-Z]+)|(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?|\.\d+)|([A-Za-z]+)|([^\s])/y;
  while (i < s.length) {
    re.lastIndex = i; m = re.exec(s); if (!m) { i++; continue; } i = re.lastIndex;
    if (m[1] !== undefined) { const t = m[1].trim(); const L = out[out.length - 1], uw = L && (L.n || L.p === '}') && unitWords(t, L.n === '1' && !(out[out.length - 2] || {}).p); if (FN[t]) out.push({ c: t }); else if (uw) out.push({ w: uw, unit: true }); else if (t) out.push({ w: t, code: /^(?=.*\d|..)[\dA-F]+$/.test(t) }); } else if (m[2]) out.push({ c: m[2] }); else if (m[3]) out.push({ n: m[3].replace(/,/g, '') }); else if (m[4]) letters(m[4], out); else if (m[5]) out.push({ p: m[5] });
  }
  return out;
}
// a run of letters: a function name, a real word, chemistry, or variables side by side
function letters(w, out) {
  if (w.length === 1) { out.push({ v: w }); return; }
  if (CMD.has(w) || FN[w]) { out.push({ c: w }); return; }
  if (WORDS.has(w.toLowerCase())) { out.push({ w }); return; }
  const f = /^(arcsin|arccos|arctan|sin|cos|tan|sec|cot|log|ln|sqrt|pi)([a-z])$/.exec(w); if (f) { out.push({ c: f[1] }, { v: f[2] }); return; }
  if (w.length > 3 && /[aeiouy]/i.test(w) && !/^[a-z]?[xyz]+$/.test(w)) { out.push({ w }); return; }
  const g = new RegExp(`(${GREEK.filter(q => q.length > 2).join('|')})`).exec(w); if (g && w.length > 3) { if (g.index) letters(w.slice(0, g.index), out); out.push({ c: g[1] }); if (g.index + g[1].length < w.length) letters(w.slice(g.index + g[1].length), out); return; }
  for (const c of w) out.push({ v: c });
}

/* ---------- reading: every piece comes back as { s: words, k: kind, long: needs a breath around it } ---------- */
function reader(T) {
  let i = 0; const pk = (n = 0) => T[i + n] || {}, is = (p, n = 0) => pk(n).p === p;
  const group = () => { // one TeX argument: {…} or a single piece
    if (is('{')) { i++; const r = seq(q => q.p === '}'); i++; return r; }
    if (pk().c === 'circ') { i++; return { s: 'degrees', k: 'x' }; }
    if (is('-') || is('+')) { const s = is('-') ? 'minus' : 'plus'; i++; const a = group(); return { ...a, s: `${s} ${a.s}`.trim(), neg: true }; }
    const t = pk(); if (t.n) { i++; return { s: t.n, k: 'num', one: true }; } if (t.v) { i++; return { s: t.v, k: 'var', one: true }; }
    return piece() || { s: '', k: 'none' };
  };
  const paren = (close = ')') => { i++; let d = 0; const r = seq(q => { if (q.p === '(' || q.p === '[') d++; return q.p === close || q.p === ')' || q.p === ']'; }, true); i++; return { ...r, k: 'par', long: !r.one }; };
  const power = e => (e.s === '2' ? 'squared' : e.s === '3' ? 'cubed' : e.s === "'" || e.s === 'prime' ? 'prime' : e.s === 'degrees' || e.s === 'after' ? 'degrees' : /^T$/.test(e.s) ? 'transpose' : e.s === '*' || e.s === 'times' ? 'star' : e.s === 'c' ? 'to the c' : `to the ${e.s}`);
  const tail = a => { // ^ _ ' ! after any piece
    let sup = null; for (;;) {
      if (is('_') ) { i++; const b = group(); if (b.s) a = { ...a, s: `${a.s} ${/^(\d|minus)/.test(b.s) || b.s.length > 2 || a.k !== 'var' ? b.s : /^[a-z]$/i.test(b.s) ? `sub ${b.s}` : b.s}` }; }
      else if (is('^')) { i++; const plain = is('('); const e = plain ? paren() : group(); sup = e; if (!e.s) continue; if (/^[+-]$|^(plus|minus)$/.test(e.s)) a = { ...a, s: `${a.s} ${/\+|plus/.test(e.s) ? 'plus' : 'minus'}` }; else a = { ...a, s: a.long ? `${a.s}, all ${power(e)}` : `${a.s} ${power(e)}`, long: a.long, pow: true, tail: !e.one || !/^(2|3)$/.test(e.s) }; }
      else if (is("'")) { let n = 0; while (is("'")) { i++; n++; } a = { ...a, s: `${a.s} ${['', 'prime', 'double prime', 'triple prime'][n] || 'prime'}`, fnlike: a.k === 'var' }; }
      else if (is('!') && !/^(=)$/.test(pk(1).p || '')) { i++; a = { ...a, s: a.long ? `${a.s}, all factorial` : `${a.s} factorial` }; }
      else break;
    }
    void sup; return a;
  };
  const under = () => { let lo = null, hi = null; for (let k = 0; k < 2; k++) { if (is('_')) { i++; lo = is('{') ? group() : tailless(); } else if (is('^')) { i++; hi = is('{') || is('(') ? (is('(') ? paren() : group()) : tailless(); } } return [lo, hi]; };
  const tailless = () => { let a = group(); if (is('=') || pk().c === 'to') { const g = is('=') ? 'equals' : 'goes to'; i++; const b = group(); a = { s: `${a.s} ${g} ${b.s}`, k: 'x' }; } return a; };
  const func = t => {
    i++; const nm = FN[t.c]; let inv = '', pow = '', base = '';
    for (let k = 0; k < 2; k++) { if (is('^')) { i++; const e = is('(') ? paren() : group(); if (e.s === 'minus 1') inv = 'inverse '; else pow = ' ' + power(e); } else if (is('_')) { i++; base = ` ${/log/.test(t.c) ? 'base ' : 'over '}${group().s}`; } }
    let a; if (is('(') || is('[')) a = tail(paren()); else if (is('{')) a = group(); else { a = null; const parts = []; while (parts.length < 4) { const q = pk(); if (q.n || q.v || (q.c && (GREEK.includes(q.c) || q.c === 'infty')) || (!parts.length && ((q.c && /^(d?frac|tfrac|sqrt|c|mathbf|vec)$/.test(q.c)) || q.p === '|'))) parts.push(piece()); else break; if (/^d$/.test(pk().v || '') && pk(1).v) break; } if (parts.length) a = { s: parts.map(p => p.s).join(' '), long: parts.length > 1, one: parts.length === 1 }; else if (pk().c && FN[pk().c]) a = func(pk()); }
    if (t.c === 'exp') return { s: `e to the ${a ? a.s : ''}`, k: 'fn', tail: true };
    if (!a) return { s: `${inv}${nm}${pow}${base}`, k: 'fn' };
    const of = /^the |log/.test(nm) || !a.one || a.neg || a.pow || inv || base || / (squared|cubed|to the|over) ?/.test(a.s); return { s: `${inv}${nm}${pow}${base} ${of ? 'of ' : ''}${a.s}`, k: 'fn', long: !a.one, tail: true };
  };
  const frac = (a, b) => { const q = FRACN[`${a.s}/${b.s}`]; if (q) return { s: q, k: 'frac', num: true, one: true }; const big = z => !z.one && !(z.k === 'num'), la = big(a), lb = big(b); return { s: la ? `${a.s}, all over ${b.s}` : `${a.s} over ${b.s}`, k: 'frac', num: /^\d/.test(a.s) && a.one && b.one && /^\d/.test(b.s), long: la || lb, tail: lb }; };
  const deriv = (a, b) => { const m = /^(d|partial)( squared| cubed)?(?: (.+))?$/.exec(a.s), n = /^(d|partial) (\w+)( squared| cubed)?$/.exec(b.s); if (!m || !n || m[1] !== n[1] || (m[2] || '') !== (n[3] || '')) return null; return { s: `${m[1]}${m[2] || ''}${m[3] ? ' ' + m[3] : ''} by ${m[1]} ${n[2]}${n[3] || ''}`, k: m[3] ? 'frac' : 'oper', one: true }; };
  function piece() {
    const t = pk();
    if (t.n) { i++; return tail({ s: t.n, k: 'num', one: true }); }
    if (t.w) { i++; if (t.code && is('_')) { const k = i; i++; const b = group(); if (/^(2|8|10|16)$/.test(b.s)) return { s: `${[...t.w].join(' ')} in base ${b.s}`, k: 'word', one: true }; i = k; } return tail({ s: t.w, k: t.unit ? 'unit' : 'word', one: true }); }
    if (t.v) { i++; return tail({ s: t.v, k: 'var', one: true, v: t.v }); }
    if (t.p === '(') return tail(paren(')')); if (t.p === '[') return tail(paren(']'));
    if (t.p === '{') { const r = group(); return tail({ ...r }); }
    if (t.p === '|') { const from = i; i++; let d = 1; void d; const r = seq(q => q.p === '|', true); if (is('|') && r.s) { i++; return tail({ s: `the size of ${r.s}`, k: 'abs', one: r.one, long: !r.one }); } i = from + 1; return { s: 'given', k: 'rel' }; }
    if (t.c) {
      const c = t.c; if (FN[c]) return func(t);
      if (GREEK.includes(c)) { i++; return tail({ s: c.replace(/^var/, '').toLowerCase(), k: 'var', one: true, v: c }); }
      if (/^[dt]?frac$/.test(c)) { i++; const a = group(), b = group(); return tail(deriv(a, b) || frac(a, b)); }
      if (c === 'binom') { i++; const a = group(), b = group(); return { s: `${a.s} choose ${b.s}`, k: 'frac', one: true }; }
      if (c === 'sqrt') { i++; let r = '2'; if (is('[')) r = paren(']').s; const a = is('(') ? paren() : group(); return tail({ s: `the ${r === '2' ? 'square' : r === '3' ? 'cube' : r === '4' ? 'fourth' : r + 'th'} root of ${a.s}`, k: 'root', one: a.one, long: !a.one, tail: true }); }
      if (/^(int|iint|iiint|oint|sum|prod|lim)$/.test(c)) { i++; const [lo, hi] = under(); if (c === 'lim' && !lo && pk().v && pk(1).c === 'to') { const a = piece(); i++; const b = group(); return { s: `the limit, as ${a.s} goes to ${b.s}, of`, k: 'oper' }; } const nm = { int: 'the integral', iint: 'the double integral', iiint: 'the triple integral', oint: 'the loop integral', sum: 'the sum', prod: 'the product', lim: 'the limit' }[c]; return { s: c === 'lim' ? (lo ? `${nm}, as ${lo.s}, of` : `${nm} of`) : lo && hi ? `${nm} from ${lo.s} to ${hi.s} of` : lo ? `${nm} over ${lo.s} of` : `${nm} of`, k: 'oper' }; }
      if (c === 'c' || c === 'color' || c === 'textcolor') { i++; group(); return tail(group()); }
      if (/^(mathbf|boldsymbol|bm|vec|mathcal|mathbb|mathit|overrightarrow|underline|boxed)$/.test(c)) { i++; const a = group(), B = c === 'mathbb' && { R: 'the real numbers', Z: 'the integers', N: 'the natural numbers', Q: 'the fractions', C: 'the complex numbers' }[a.s]; return tail({ ...a, s: B || a.s, vec: /^(mathbf|boldsymbol|bm|vec|overrightarrow)$/.test(c) }); }
      if (/^(hat|bar|overline|tilde|dot|ddot|widehat)$/.test(c)) { i++; const a = group(); return tail({ s: `${a.s} ${{ overline: 'bar', widehat: 'hat', ddot: 'double dot' }[c] || c}`, k: 'var', one: true }); }
      if (/^(underbrace|overbrace|cancel|not)$/.test(c)) { i++; return tail(group()); }
      if (c === 'setopen') { i++; const r = seq(q => q.c === 'setclose'); i++; return { s: `the set ${r.s}`, k: 'set', long: true }; }
      if (c === 'begin' || c === 'end') { i++; if (is('{')) group(); return { s: '', k: 'none' }; }
      if (NAME[c]) { i++; return tail({ s: NAME[c], k: /^(infty|infinity|ell|hbar)$/.test(c) ? 'var' : /^(partial|nabla)$/.test(c) ? 'd' : /^(degree|percent)$/.test(c) ? 'unit' : 'word', one: true }); }
    }
    return null;
  }
  function seq(stop, inPar) {
    let out = '', last = null, count = 0, one = true, neg = false, comp = false; const add = (s, comma) => { if (!s) return; out += (out ? (comma ? ', ' : ' ') : '') + s; };
    while (i < T.length && !(stop && stop(pk()))) {
      const t = pk(), key = t.c || t.p, was = i;
      if (inPar && t.p === '|') { let q = i + 1, d = 0, twin = false; while (q < T.length && d >= 0) { if (T[q].p === '(') d++; if (T[q].p === ')') d--; if (T[q].p === '|' && d === 0) { twin = true; break; } q++; } if (!twin && last) { i++; add('given'); last = null; one = false; comp = true; continue; } }
      if (REL[key] && !(t.p === '<' && !out && !stop)) { i++; const chem = key === 'to' || key === 'rightarrow' ? /^[A-Z]/.test(out.replace(/^\d+ /, '')) && T.chem : false; add(chem ? 'gives' : REL[key], last && last.long && last.k === 'par'); last = null; one = false; comp = true; continue; }
      if (OP[key]) {
        i++; let w = OP[key]; if (!last && (key === '-' || key === '+')) { add(key === '-' ? 'minus' : ''); neg = true; continue; }
        if (key === '/' || key === 'div') { const b = piece(); if (b) { if (key === '/' && last && last.at !== undefined) { const f = deriv(last, b) || frac(last, b); out = out.slice(0, last.at); add(f.s, last.cm); last = { ...f, at: last.at, cm: last.cm }; if (!f.one) comp = true; } else { add(`${w} ${b.s}`); last = b; one = false; } continue; } }
        if ((key === 'cdot' || key === 'times' || key === '*') && last && last.vec) w = key === 'times' ? 'cross' : 'dot';
        const breath = last && (last.long || last.tail) && !(last.k === 'fn' && !last.long); add(w, breath); last = { k: 'op' }; one = false; comp = true; continue;
      }
      if (t.p === ',' || t.p === ';' || t.p === ':') { i++; if (out) out += t.p === ':' ? ',' : ','; last = null; one = false; continue; }
      if (t.p === '.') { i++; continue; }
      const start = out.length, a = piece(); if (!a) { if (i === was) i++; continue; } if (!a.s) continue; count++;
      let pre = '', cm = false;
      if (last && last.k !== 'op') {
        const L = last;
        if (a.k === 'par') { if (L.fnlike || (L.k === 'var' && L.v && /^[a-zA-Z]$|^phi$|^psi$|^gamma$|^Gamma$|^zeta$|^sigma$/i.test(L.v) && (/^[fghFGHPEVLTpuvwφ]$|phi|psi|gamma|zeta/i.test(L.v) && !(/^[uvwpTVLEh]$/.test(L.v) && a.long && /plus|minus/.test(a.s))))) pre = 'of'; else if (L.k === 'word' || L.k === 'oper' || L.k === 'd') pre = ''; else { pre = 'times'; cm = a.long || L.long; } }
        else if (L.k === 'par' && a.k !== 'unit' && a.k !== 'word') { if (!L.arg) { pre = 'times'; cm = L.long; } else cm = true; }
        else if (L.k === 'frac' && a.k !== 'unit' && a.k !== 'word') { if (L.long || L.tail) { pre = 'times'; cm = true; } else if (L.num && !/half|third|quarter/.test(L.s)) pre = a.k === 'oper' ? '' : 'times'; }
        else if (a.k === 'root' && /^(num|var|frac)$/.test(L.k)) pre = 'times';
        else if (L.k === 'num' && a.k === 'num') pre = 'times'; else if (L.k === 'num' && a.k === 'frac' && a.num) pre = 'and';
        else if (L.k === 'oper' && /by d|by partial/.test(L.s)) pre = 'of';
        else if ((L.k === 'root' || L.k === 'fn' || L.k === 'abs') && a.k !== 'unit' && a.k !== 'word') { if (a.k !== 'var' || !/^d$/.test(a.v || '')) pre = 'times'; cm = true; }
        else if (L.tail && a.k === 'var') cm = true;
      }
      if (pre || cm) add(pre || a.s, cm); const at = out.length; if (pre || !cm) add(a.s);
      last = { ...a, at: start && !pre && !cm ? start : pre ? at : start, cm: false, arg: pre === 'of' }; if (count > 1) one = false;
    }
    return { s: out.replace(/\s+/g, ' ').replace(/\s+,/g, ',').replace(/,+/g, ',').trim(), k: count === 1 && last && !comp ? last.k : 'x', one: one && count === 1 && !comp && (!last || last.one !== false || !last.long), neg, long: comp || count > 2 };
  }
  return seq;
}
export function speak(src) {
  try {
    const raw = String(src).replace(/\$/g, ' ').replace(/(?<!text\{)(?<=^|[-=+*/\d({}]\s?)(a[stn])(?=\s*[\^_+=)}/]|\s*-|\s*$)/g, (m, w, i, all) => (all.trim() === w ? w : `a ${w[1]}`)), T = lex(raw), chem = /^[\s\dA-Z][\w\s+()]*(?:->|→|\\to|\\rightarrow|⇌|<->)[\w\s+()]*$/.test(raw) && /[A-Z]/.test(raw) && !/\blim\b|[b-mp-z]\s*(?:->|→)/.test(raw); T.chem = chem;
    if (chem) return raw.replace(/\\(?:to|rightarrow)|->|→/g, ' gives ').replace(/⇌|<->/g, ' gives, and back, ').replace(/\+/g, ' plus ').replace(/(^|\s)(\d+)\s*(?=[A-Z(])/g, '$1$2 ').replace(/([A-Z][a-z]?)/g, '$1 ').replace(/_|\{|\}|[()]/g, ' ').replace(/(\d)([A-Z(])/g, '$1 $2').replace(/\s+/g, ' ').trim();
    let out = ''; const read = reader(T); out = read(null).s; return out.replace(/,$/, '').replace(/^(?!.* (?:and|or) )(.+?) is (less than|at most) (.+?) is (less than|at most) (.+)$/, (m, a, p, x, q, b) => (p === q && p === 'less than' ? `${x} is between ${a} and ${b}` : p === q ? `${x} is from ${a} to ${b}` : `${x} is ${p === 'at most' ? 'at least' : 'more than'} ${a} and ${q} ${b}`)).replace(/degrees C\b/g, 'degrees Celsius').replace(/degrees F\b/g, 'degrees Fahrenheit').trim() || plain(src);
  } catch { return plain(src); }
}
const plain = s => String(s).replace(/\\[a-zA-Z]+|[{}$^_\\()[\]|]/g, ' ').replace(/=/g, ' equals ').replace(/\+/g, ' plus ').replace(/\s+/g, ' ').trim();

/* A sentence with maths typed inside it: the words stay, the maths is read. "$…$" always; bare maths only when it is surely maths. */
const BARE = /(?:\\[a-zA-Z]+|[\^√²³⁴⁵⁶⁷⁸⁹ⁿ⁻×÷≤≥≠≈±∞∫∑∂])|[\w)]\s*(?:=|<=|>=|->|<|>)\s*[\w(\\−-]|(?<![a-zA-Z])[a-zA-Z]_\w|(?<![a-zA-Z])[a-z]!(?=\s*[a-z)=+*]|$)|(?<![a-zA-Z])(?:sin|cos|tan|ln|log|sqrt|[fgh])\(/, BIT = /^(?:[-+−*/=<>^×÷·⋅≤≥≠≈±→∞∫∑∂√|(){}[\]'′°%\d.,:πθαβγδελμνρσφψωΔΩ²³⁴⁵⁶⁷⁸⁹ⁿ⁻⁰¹₀-₉_!\\]|\\[a-zA-Z]+|[A-Za-z](?![A-Za-z])|(?:sin|cos|tan|ln|log|sqrt|exp|lim|dx|dy|dt|d[xyt]|[a-z]{2}(?=[\^²³=+]))(?![A-Za-z]))+$/;
export function aloud(text) {
  text = String(text ?? '').replace(/^[vV] (?=EXAMPLE\b)/, '').replace(/^(?:EXAMPLES?|SOLUTION|THEOREM|PROOF|DEFINITION|EXERCISES?|FIGURE|SECTION|CHAPTER|NOTE)(?=\s)/, w => w[0] + w.slice(1).toLowerCase());   // a printer's tick before a heading is no word, and EXAMPLE is not spelled out
  let t = String(text); if (!/[$\\^=√×÷≤≥≠≈±∞∫∑∂²³⁴⁵⁶⁷⁸⁹ⁿ⁻<>]|[a-zA-Z]_\w|\b[a-z]!|\b(?:sin|cos|tan|ln|log|sqrt|[fgh])\(/.test(t)) return t;
  t = t.replace(/\$\$?([^$]+)\$?\$/g, (m, q) => (/^\s*[\d,.]+\s+(?:[a-z]+\s+){1,}/i.test(q) && !/[\\^=]/.test(q) ? m : ` ${speak(q)} `));
  if (!BARE.test(t)) return t.replace(/(\w)\s+=\s+(?=[\w-])/g, '$1 equals ').replace(/\s+/g, ' ').replace(/\s+([.,;:!?])/g, '$1').trim();
  const W = t.split(/\s+/).filter(Boolean), out = []; let run = [];
  const flush = () => { if (!run.length) return; if (run.length === 1 && /^[a-z]!$/.test(run[0])) { out.push(speak(run[0])); run = []; return; } const end = /[.,;:!?]+$/.exec(run[run.length - 1]), e = end && !(end[0] === '!' && run.length > 1) ? end[0] : ''; let q = run.join(' '); if (e) q = q.slice(0, -e.length); while (run.length > 1 && /^(a|A|I)$/.test(run[0]) && !/^[=+\-−*/^<>×≤≥≈]/.test(run[1])) { out.push(run.shift()); q = q.replace(/^\S+\s+/, ''); } out.push(BARE.test(q) || /^[-−]\d/.test(q) ? speak(q) + e : q + e); run = []; };
  for (const w of W) { const c = w.replace(/[.,;:!?]+$/, ''); if (c && BIT.test(c)) { run.push(w); if (/[.;:?]$/.test(w)) flush(); } else { flush(); out.push(w); } }
  flush(); return out.join(' ').replace(/(\w)\s+=\s+(?=[\w-])/g, '$1 equals ').replace(/\s+/g, ' ').replace(/\s+([.,;:!?])/g, '$1').trim();
}
