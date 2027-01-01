/* More worked answers. Units that follow the numbers through a formula, and the sums of a first course in computing and geometry.
   whole(line) → steps like worked.js, or { line } = "draw this line instead", or null = not one of mine. Every pattern is anchored: ordinary sentences never match. */
import { tryParse, ev, tex, gcd, vars, D, tidy, fracTeX, norm, detex, MORE } from './expr.js';
import { worked, say4, near, anti, poly, polyT } from './worked.js';

/* ---------- units ---------- */
// a dimension is [length, mass, time, current, temperature, amount]
const D0 = [0, 0, 0, 0, 0, 0], BU = ['m', 'kg', 's', 'A', 'K', 'mol'];
const J = [2, 1, -2, 0, 0, 0], WT = [2, 1, -3, 0, 0, 0], PA = [-1, 1, -2, 0, 0, 0], VO = [2, 1, -3, -1, 0, 0], L = [1, 0, 0, 0, 0, 0], M = [0, 1, 0, 0, 0, 0], T = [0, 0, 1, 0, 0, 0], NW = [1, 1, -2, 0, 0, 0], HZ = [0, 0, -1, 0, 0, 0], AM = [0, 0, 0, 1, 0, 0], CO = [0, 0, 1, 1, 0, 0], OH = [2, 1, -3, -2, 0, 0], FA = [-2, -1, 4, 2, 0, 0], HE = [2, 1, -2, -2, 0, 0], TE = [0, 1, -2, -1, 0, 0], WB = [2, 1, -2, -1, 0, 0], V3 = [3, 0, 0, 0, 0, 0], MO = [0, 0, 0, 0, 0, 1];
const Q = { m: [1, L], km: [1e3, L], cm: [.01, L], mm: [.001, L], um: [1e-6, L], 'µm': [1e-6, L], nm: [1e-9, L], pm: [1e-12, L], ft: [.3048, L], in: [.0254, L], mi: [1609.344, L], mile: [1609.344, L], kg: [1, M], g: [.001, M], mg: [1e-6, M], t: [1e3, M], lb: [.45359237, M], s: [1, T], ms: [.001, T], us: [1e-6, T], 'µs': [1e-6, T], min: [60, T], h: [3600, T], day: [86400, T], year: [31557600, T], N: [1, NW], kN: [1e3, NW], J: [1, J], kJ: [1e3, J], MJ: [1e6, J], eV: [1.602176634e-19, J], kWh: [3.6e6, J], cal: [4.184, J], kcal: [4184, J], W: [1, WT], kW: [1e3, WT], MW: [1e6, WT], mW: [.001, WT], Pa: [1, PA], kPa: [1e3, PA], MPa: [1e6, PA], bar: [1e5, PA], atm: [101325, PA], V: [1, VO], kV: [1e3, VO], mV: [.001, VO], A: [1, AM], mA: [.001, AM], 'µA': [1e-6, AM], uA: [1e-6, AM], C: [1, CO], mC: [.001, CO], 'µC': [1e-6, CO], uC: [1e-6, CO], nC: [1e-9, CO], 'Ω': [1, OH], 'kΩ': [1e3, OH], F: [1, FA], mF: [.001, FA], 'µF': [1e-6, FA], uF: [1e-6, FA], nF: [1e-9, FA], pF: [1e-12, FA], H: [1, HE], mH: [.001, HE], T: [1, TE], mT: [.001, TE], Wb: [1, WB], Hz: [1, HZ], kHz: [1e3, HZ], MHz: [1e6, HZ], GHz: [1e9, HZ], L: [.001, V3], mL: [1e-6, V3], K: [1, [0, 0, 0, 0, 1, 0]], mol: [1, MO], mmol: [.001, MO], rad: [1, D0] };
const WORDS = { ohm: 'Ω', kohm: 'kΩ', kiloohm: 'kΩ', metre: 'm', meter: 'm', kilometre: 'km', kilometer: 'km', centimetre: 'cm', centimeter: 'cm', millimetre: 'mm', millimeter: 'mm', second: 's', sec: 's', minute: 'min', hour: 'h', hr: 'h', gram: 'g', kilogram: 'kg', newton: 'N', joule: 'J', kilojoule: 'kJ', watt: 'W', kilowatt: 'kW', pascal: 'Pa', volt: 'V', amp: 'A', ampere: 'A', coulomb: 'C', farad: 'F', henry: 'H', tesla: 'T', weber: 'Wb', hertz: 'Hz', kelvin: 'K', mole: 'mol', litre: 'L', liter: 'L', l: 'L', ml: 'mL', radian: 'rad', tonne: 't', foot: 'ft', feet: 'ft', inch: 'in', inches: 'in' };
const UP = { 2: '²', 3: '³', 4: '⁴', '-1': '⁻¹', '-2': '⁻²', '-3': '⁻³', '-4': '⁻⁴' }, DOWN = { '²': '^2', '³': '^3', '⁴': '^4', '⁻': '^-', '¹': '1' };
// "m/s^2", "J/(kg K)", "newton metres" → { k, d, bits, s }
export function quantity(src) {
  let u = String(src).trim().replace(/⁻([¹²³⁴])/g, (m, c) => '^-' + { '¹': 1, '²': 2, '³': 3, '⁴': 4 }[c]).replace(/[²³⁴]/g, c => DOWN[c]).replace(/\s+per\s+/g, '/').replace(/^square\s+(\w+)$/i, '$1^2').replace(/^cubic\s+(\w+)$/i, '$1^3').replace(/\bsquared\b/g, '^2').replace(/\bcubed\b/g, '^3').replace(/\s+\^/g, '^'); if (!u) return null;
  let k = 1, sg = 1, deep = 0; const d = [...D0], bits = [];
  for (const p of u.split(/([/·*() ]|\s)/)) {
    if (!p || /^[·*\s]$/.test(p)) continue; if (p === '(') { deep++; continue; } if (p === ')') { deep--; if (deep < 0) return null; continue; } if (p === '/') { sg = -1; continue; }
    const m = /^([A-Za-zµΩ]+)(?:\^?(-?\d))?$/.exec(p); if (!m) return null; let n = /^u[ACFms]$/.test(m[1]) ? 'µ' + m[1][1] : m[1]; if (!Object.hasOwn(Q, n)) { const w = n.toLowerCase(); n = Object.hasOwn(WORDS, w) ? WORDS[w] : Object.hasOwn(WORDS, w.replace(/s$/, '')) ? WORDS[w.replace(/s$/, '')] : Object.hasOwn(Q, w.replace(/s$/, '')) && w.length > 3 ? w.replace(/s$/, '') : null; if (!n) return null; }
    const [f, q] = Q[n], e = sg * (m[2] ? +m[2] : 1); k *= f ** e; q.forEach((v, i) => { d[i] += v * e; }); bits.push([n, e]);
  }
  return bits.length && !deep ? { k, d, bits, s: write(bits) } : null;
}
const write = bits => { const a = bits.filter(b => b[1] > 0), b = bits.filter(z => z[1] < 0), one = ([n, e]) => n + (Math.abs(e) === 1 ? '' : UP[Math.abs(e)] || '^' + Math.abs(e)); if (!a.length) return b.map(([n, e]) => n + UP[e]).join(' '); const low = b.map(one).join(' '); return a.map(one).join(' ') + (b.length ? '/' + (b.length > 1 ? `(${low})` : low) : ''); };
const same = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1e-9), key = d => d.map(v => +v.toFixed(3)).join();
const NAMED = [['N', NW], ['J', J], ['W', WT], ['Pa', PA], ['V', VO], ['Ω', OH], ['C', CO], ['F', FA], ['H', HE], ['T', TE], ['Wb', WB], ['N/m', [0, 1, -2, 0, 0, 0]], ['V/m', [1, 1, -3, -1, 0, 0]], ['J/(kg K)', [2, 0, -2, 0, -1, 0]], ['J/K', [2, 1, -2, 0, -1, 0]], ['J/mol', [2, 1, -2, 0, 0, -1]], ['J/kg', [2, 0, -2, 0, 0, 0]], ['J s', [2, 1, -1, 0, 0, 0]], ['W/m²', [0, 1, -3, 0, 0, 0]]];
// what a result with this dimension is called
const called = (d, want) => { if (same(d, HZ)) return /^(f|nu)(_|$)/.test(want) ? 'Hz' : /^omega/.test(want) ? 'rad/s' : 's⁻¹'; if (same(d, J) && /^(tau|M|Gamma)(_|$)/.test(want)) return 'N m'; if (same(d, [2, 0, -2, 0, 0, 0]) && !/^[LlqhQ]/.test(want)) return 'm²/s²'; if (same(d, [2, 1, -1, 0, 0, 0]) && /^L/.test(want)) return 'kg m²/s'; const n = NAMED.find(z => same(z[1], d)); if (n) return n[0]; if (d.some(v => Math.abs(v - Math.round(v)) > 1e-9 || Math.abs(v) > 4)) return null; return write([1, 0, 2, 3, 4, 5].filter(i => d[i]).map(i => [BU[i], Math.round(d[i])])); };
// the dimension of a formula, or null when it does not add up. 'any' = a plain zero
function dimOf(t, E) {
  if (!t) return null; if (t.k === 'n') return t.v === 0 ? 'any' : D0; if (t.k === 'c') return D0; if (t.k === 'v') return Object.hasOwn(E, t.v) ? E[t.v] : null; const a = dimOf(t.a, E); if (!a) return null; if (t.k === 'neg') return a;
  if (t.k === 'f') { if (t.f === 'sqrt') return a === 'any' ? a : a.map(v => v / 2); if (t.f === 'abs') return a; return a === 'any' || same(a, D0) ? D0 : null; }
  const b = dimOf(t.b, E); if (!b) return null; if (t.k === '+' || t.k === '-') return a === 'any' ? b : b === 'any' || same(a, b) ? a : null; if (t.k === '^') { if (b !== 'any' && !same(b, D0)) return null; const n = ev(t.b, {}); return a === 'any' ? a : same(a, D0) ? D0 : Number.isFinite(n) ? a.map(v => v * n) : null; }
  if (t.k === '*' || t.k === '/') { if (a === 'any') return a; if (b === 'any') return t.k === '*' ? b : null; return a.map((v, i) => v + (t.k === '*' ? 1 : -1) * b[i]); } return null;
}
// numbers everyone writes without units
const KNOWN = [[/^g$/, 9.5, 10.1, 'm/s^2'], [/^G$/, 6.6e-11, 6.7e-11, 'N m^2/kg^2'], [/^h$/, 6.6e-34, 6.64e-34, 'J s'], [/^hbar$/, 1.05e-34, 1.06e-34, 'J s'], [/^c$/, 2.99e8, 3e8, 'm/s'], [/^R$/, 8.3, 8.32, 'J/(mol K)'], [/^k(_e|_E)?$/, 8.9e9, 9e9, 'N m^2/C^2'], [/^k(_B)?$/, 1.38e-23, 1.381e-23, 'J/K'], [/^(epsilon|epsilon_0)$/, 8.8e-12, 8.9e-12, 'F/m'], [/^m(_e)?$/, 9.1e-31, 9.12e-31, 'kg'], [/^m(_p|_n)?$/, 1.67e-27, 1.68e-27, 'kg'], [/^[eq]$/, 1.6e-19, 1.61e-19, 'C'], [/^sigma$/, 5.67e-8, 5.68e-8, 'W/(m^2 K^4)']], PURE = /^(?:n|N|mu|eta|gamma|Z|epsilon_r|e)(?:_\w+)?$/;
/* values: { name: number }, words: { name: unit text } → null (no units to give) or
   { V: values to use, turn: [[name, before, after]], unit: (dims) → text, E: dims } */
export function units(G, un) {
  const E = {}, U = {}, given = Object.keys(G).filter(k => un[k]); if (!given.length) return null;
  for (const k of given) { U[k] = quantity(un[k]); if (!U[k]) return null; }
  for (const k of Object.keys(G)) if (!un[k]) { const c = KNOWN.find(z => z[0].test(k) && G[k] >= z[1] && G[k] <= z[2]); if (c) U[k] = { ...quantity(c[3]), quiet: true }; }
  const gas = G.R >= 8.3 && G.R <= 8.32; if (gas && G.T && !U.T) U.T = { ...quantity('K'), quiet: true }; if (gas && G.n && !U.n) U.n = { ...quantity('mol'), quiet: true };
  for (const k of Object.keys(G)) { if (U[k]) E[k] = U[k].d; else if (G[k] === 0) E[k] = 'any'; else if (PURE.test(k)) E[k] = D0; else return null; }
  // all in the same everyday units (cm with cm, km with h) → stay in them
  const seen = {}; let plain = !Object.values(U).some(u => u.quiet); for (const u of Object.values(U)) for (const [n] of u.bits) { const i = Q[n][1].findIndex((v, j) => v === 1 && Q[n][1].every((w, q) => q === j || !w)); if (i < 0 || (seen[i] && seen[i] !== n)) plain = false; else seen[i] = n; }
  const si = Object.values(U).every(u => near(u.k, 1)); if (plain && !si) return { V: G, turn: [], E, k: d => Object.entries(seen).reduce((s, [i, n]) => s * Q[n][0] ** d[i], 1), unit: d => (d.some((v, i) => v && (!seen[i] || Math.abs(v - Math.round(v)) > 1e-9)) ? null : write([1, 0, 2, 3, 4, 5].filter(i => d[i]).map(i => [seen[i], Math.round(d[i])]))) };
  const V = { ...G }, turn = []; for (const k of Object.keys(U)) if (!near(U[k].k, 1)) { V[k] = +(G[k] * U[k].k).toPrecision(12); turn.push([k, U[k].s, called(U[k].d, k)]); } return { V, turn, E, k: () => 1, unit: called };
}
// the unit of the unknown. R = its formula if we have one, else try what makes both sides agree
export function unitOf(X, want, R, l, r, wish) {
  let d = R ? dimOf(R, X.E) : null; if (!R) for (const c of [D0, ...Object.values(X.E).filter(z => z !== 'any')]) { const E = { ...X.E, [want]: c }, a = dimOf(l, E), b = dimOf(r, E); if (a && b && a !== 'any' && b !== 'any' && same(a, b)) { d = c; break; } }
  if (!d || d === 'any') return null; if (wish) { const w = quantity(wish); if (w && same(w.d, d)) return { s: w.s, k: X.k(d) / w.k }; } if (same(d, D0)) return { s: '', k: 1, pure: true }; const s = X.unit(d, want); return s ? { s, k: 1 } : null;
}

/* ---------- computing: bits, remainders, counting, logs ---------- */
const bin = (n, w = 0) => n.toString(2).padStart(w, '0'), S = (t, why, o = {}) => ({ tex: t, why, ...o }), B = s => `\\mathrm{${s}}_{2}`;
function bits(a, op, b) {
  const x = parseInt(a, 2), y = parseInt(b, 2); if (a.length > 12 || b.length > 12) return null; const v = op === '+' ? x + y : op === '-' ? x - y : x * y; if (v < 0) return null; const w = Math.max(a.length, b.length), o = op === '*' ? '\\times' : op, st = [S(`${B(a)} ${o} ${B(b)}`, '', { say: `${op === '+' ? 'Add these like ordinary numbers, from the right. But one plus one is two, and two in binary is one zero. So write 0 and carry 1.' : op === '-' ? 'Subtract from the right. When you borrow, you borrow two, not ten.' : 'Each 1 in the second number gives a shifted copy of the first. Then add the copies.'}` })];
  if (op === '+') { let c = 0; const cs = []; for (let i = 0; i < w; i++) { c = (x >> i & 1) + (y >> i & 1) + c >> 1; if (c) cs.push(2 ** (i + 1)); } if (cs.length) st.push(S(`\\text{carry into: } ${cs.join(',\\; ')}`, 'the places that got a carried 1', { fresh: true, say: cs.length === 1 ? 'One place gets a carried 1.' : `${cs.length} places get a carried 1.` })); else st[0].say = 'Add from the right. No column holds two ones, so nothing is carried.'; }
  if (op === '*') { const L = [...bin(y)].reverse().map((q, i) => (q === '1' ? a.replace(/^0+(?=.)/, '') + '0'.repeat(i) : '')).filter(Boolean); if (L.length > 1 && L.length < 5) st.push(S(`= ${L.join(' + ')}`, 'one shifted copy for each 1', { say: 'Here are the shifted copies.' })); }
  st.push(S(`= ${B(bin(v))}`, '', { box: true, say: `The answer is $${B(bin(v))}$.` }), S(`${x} ${o} ${y} = ${v}`, 'the same sum in decimal', { fresh: true, say: `Check it in decimal. $${x} ${o} ${y} = ${v}$.` })); if (op === '+') st.pic = `binaryadd ${a.padStart(w, '0')} ${b.padStart(w, '0')}`; return st;
}
const powmod = (a, e, m) => { let r = 1n, b = BigInt(a) % BigInt(m), q = BigInt(e), n = BigInt(m); while (q) { if (q & 1n) r = r * b % n; b = b * b % n; q >>= 1n; } return Number(r); };
function mod(a, m) {
  if (!m || Math.abs(a) > 1e9 || m > 1e6) return null; const r = ((a % m) + m) % m, q = (a - r) / m, st = [S(`${a} = ${m} \\cdot ${q < 0 ? `(${q})` : q} + ${r}`, a < 0 ? 'the remainder is never negative' : `${m} goes in ${q} time${q === 1 ? '' : 's'}`, { say: a < 0 ? `Go down to the multiple of ${m} just below, so the remainder is not negative.` : q ? `${m} goes into ${a} ${q === 1 ? 'once' : q === 2 ? 'twice' : `a total of ${q} times`}. ${r ? `That leaves ${r}.` : 'Nothing is left.'}` : `${a} is smaller than ${m}, so it is its own remainder.` }), S(`${a} \\bmod ${m} = ${r}`, 'keep only what is left', { box: true, fresh: true, say: `So ${a < 0 ? 'minus ' + -a : a} mod ${m} is ${r}.` })];
  if (m <= 16) st.pic = `mod ${m}: 0 + ${r}`; return st;
}
function modpow(a, e, m) {
  if (e > 1e6 || m > 1e6 || m < 2 || a > 1e6 || e < 2) return null; const st = [S(`${a}^{${e}} \\bmod ${m}`, '', { say: 'Do not work out the huge power. Square again and again, and keep only the remainder each time.' })], L = [], b = [...bin(e)].reverse(); let p = a % m; for (let i = 0; i < b.length; i++) { L.push([2 ** i, p]); p = p * p % m; }
  for (let i = 0; i < L.length; i += 3) st.push(S(L.slice(i, i + 3).map(([n, v]) => `${a}^{${n}} \\equiv ${v}`).join(',\\; '), i ? '' : 'square, then take the remainder', { fresh: true, say: i ? '' : 'Each one is the square of the one before.' })); const use = L.filter((z, i) => b[i] === '1'); if (use.length > 1) st.push(S(`${a}^{${e}} = ${use.map(z => `${a}^{${z[0]}}`).reverse().join(' \\cdot ')} \\equiv ${use.map(z => z[1]).reverse().join(' \\cdot ')}`, `${use.map(z => z[0]).reverse().join(' + ')} = ${e}`, { fresh: true, say: `Pick the powers that add up to ${e}.` }));
  if (st.length > 7) return null; const v = powmod(a, e, m); st.push(S(`${a}^{${e}} \\bmod ${m} = ${v}`, '', { box: true, fresh: true, say: `The remainder is ${v}.` })); return st;
}
function modinv(a, m) { if (m < 2 || m > 1e5) return null; a = ((a % m) + m) % m; const g = gcd(a, m); if (g !== 1) return [S(`\\gcd(${a}, ${m}) = ${g}`, 'they share a factor', { say: `${a} and ${m} share the factor ${g}.` }), S('\\text{no inverse}', '', { box: true, say: `So ${a} has no inverse mod ${m}.` })]; let v = 1; while (a * v % m !== 1) v++; return [S(`${a} \\cdot x \\equiv 1 \\pmod{${m}}`, '', { say: `We want a number that turns ${a} into 1, once we drop every ${m}.` }), S(`${a} \\cdot ${v} = ${a * v} = ${m} \\cdot ${(a * v - 1) / m} + 1`, 'one more than a multiple', { fresh: true }), S(`${a}^{-1} \\equiv ${v} \\pmod{${m}}`, '', { box: true, fresh: true, say: `So the inverse of ${a} is ${v}.` })]; }
const big = n => (n < 1e15 ? String(n) : say4(n)), fact = n => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
function factorial(n) { if (n > 170) return null; const v = fact(n), down = n < 2 ? '1' : n <= 8 ? Array.from({ length: n }, (_, i) => n - i).join(' \\cdot ') : `${n} \\cdot ${n - 1} \\cdot ${n - 2} \\cdots 2 \\cdot 1`; if (!n) return [S('0! = 1', 'one way to arrange nothing', { box: true, say: 'Zero factorial is 1. There is exactly one way to arrange nothing.' })]; return [S(`${n}! = ${down}`, 'multiply all the way down to 1', { say: `${n} factorial means multiply every whole number from ${n} down to 1.` }), S(`${n > 17 ? '\\approx' : '='} ${big(v)}`, `the ways to put ${n} things in a row`, { box: true, say: `That is ${n > 17 ? 'about ' : ''}$${big(v)}$. It counts the ways to put ${n} things in a row.` })]; }
function choose(n, k, perm) {
  if (k > n || n > 60) return null; const j = perm ? k : Math.min(k, n - k), A = Array.from({ length: j }, (_, i) => n - i); let v = 1; for (let i = 0; i < k; i++) v *= (n - i); if (!perm) { v = 1; for (let i = 1; i <= j; i++) v = v * (n - j + i) / i; v = Math.round(v); } if (v > 9e15 || j > 8) return null; const head = perm ? `P(${n}, ${k})` : `\\binom{${n}}{${k}}`; if (!j) return [S(`${head} = 1`, 'only one way', { box: true, say: 'There is only one way.' })];
  if (perm) return [S(`${head} = ${A.join(' \\cdot ')}`, `${k} places to fill, order matters`, { say: `There are ${n} choices for the first place, then one fewer each time.` }), S(`= ${v}`, '', { box: true, say: `That gives ${v} ways.` })];
  const low = A.map((_, i) => j - i); return [S(`${head} = ${j === 1 ? n : `\\frac{${A.join(' \\cdot ')}}{${low.join(' \\cdot ')}}`}`, 'order does not matter', { say: `We choose ${k} from ${n}. ${j !== k ? `That is the same as choosing the ${j} to leave out. ` : ''}Count the ordered ways, then divide by the ways to shuffle them.` }), ...(j > 1 ? [S(`= \\frac{${A.reduce((p, q) => p * q, 1)}}{${fact(j)}}`, '', { say: '' })] : []), S(`= ${v}`, `ways to choose ${k} from ${n}`, { box: true, say: `That gives ${v} ways.` })];
}
function log(b, n) {
  if (!(b > 0) || b === 1 || !(n > 0)) return null; const v = Math.log(n) / Math.log(b), h = `\\log_{${b}} ${n}`, r = Math.round(v); if (near(b ** r, n, 1e-12)) return [S(`${h} = x \\text{ means } ${b}^{x} = ${n}`, '', { say: `The log asks a question. What power of ${b} gives ${n}?` }), S(r > 1 && r < 7 && b < 100 ? `${Array(r).fill(b).join(' \\cdot ')} = ${n}` : `${b}^{${r}} = ${n}`, r > 1 ? `${r} of them` : '', { fresh: true, say: r > 1 ? `It takes ${r} of them multiplied together.` : `The power is ${r < 0 ? 'minus ' + -r : r}.` }), S(`${h} = ${r}`, '', { box: true, fresh: true, say: `So the log is ${r < 0 ? 'minus ' + -r : r}.` })];
  const lo = Math.floor(v), hi = lo + 1; return [S(`${h} = x \\text{ means } ${b}^{x} = ${n}`, '', { say: `The log asks a question. What power of ${b} gives ${n}?` }), ...(lo >= 0 && b ** hi < 1e7 ? [S(`${b}^{${lo}} = ${b ** lo},\\; ${b}^{${hi}} = ${b ** hi}`, `so it is between ${lo} and ${hi}`, { fresh: true, say: `It lies between ${lo} and ${hi}.` })] : []), S(`${h} = \\frac{\\ln ${n}}{\\ln ${b}} \\approx ${say4(v)}`, 'change the base', { box: true, fresh: true, say: `Divide the natural logs. That gives about $${say4(v)}$.` })];
}
function root(n) {
  if (!Number.isInteger(n) || n < 2 || n > 1e8) return null; let o = 1, i = n; for (let q = 2; q * q <= i; q++) while (i % (q * q) === 0) { i /= q * q; o *= q; } const a = Math.floor(Math.sqrt(n));
  if (i === 1) return [S(`${o} \\cdot ${o} = ${n}`, '', { say: `What number times itself gives ${n}?` }), S(`\\sqrt{${n}} = ${o}`, 'a perfect square', { box: true, fresh: true, say: `It is ${o}.` })];
  if (o === 1) return [S(`${a}^2 = ${a * a},\\; ${a + 1}^2 = ${(a + 1) ** 2}`, `so it is between ${a} and ${a + 1}`, { say: `${n} has no square factor, so the root cannot be made simpler. But we can trap it between ${a} and ${a + 1}.` }), S(`\\sqrt{${n}} \\approx ${say4(Math.sqrt(n))}`, '', { box: true, fresh: true, say: `It is about $${say4(Math.sqrt(n))}$.` })];
  return [S(`\\sqrt{${n}} = \\sqrt{${o * o} \\cdot ${i}}`, `${o * o} is the largest square inside`, { say: `Look for the largest square that divides ${n}. It is ${o * o}.` }), S(`= \\sqrt{${o * o}} \\cdot \\sqrt{${i}}`, 'split the root', { say: 'The root of a product is the product of the roots.' }), S(`= ${o}\\sqrt{${i}} \\approx ${say4(Math.sqrt(n))}`, '', { box: true, say: `That is $${o}\\sqrt{${i}}$, about $${say4(Math.sqrt(n))}$.` })];
}
function prime(n) {
  if (n > 1e7) return null; if (n < 2) return [S(`${n} \\text{ is not prime}`, 'primes start at 2', { box: true, say: `${n} is not prime. The primes start at 2.` })]; const top = Math.floor(Math.sqrt(n)), P = []; let f = 0; for (let q = 2; q <= top; q++) { let ok = true; for (let z = 2; z * z <= q; z++) if (q % z === 0) { ok = false; break; } if (ok) { P.push(q); if (n % q === 0) { f = q; break; } } }
  let st; if (f) st = [S(`${n} = ${f} \\cdot ${n / f}`, `${f} divides it`, { say: `${n} can be split. It is ${f} times ${n / f}.` }), S(`${n} \\text{ is not prime}`, '', { box: true, fresh: true, say: `So ${n} is not prime.` })];
  else st = [S(`\\sqrt{${n}} \\approx ${say4(+Math.sqrt(n).toFixed(1))}`, `test primes up to ${top}`, { say: `If ${n} splits into two factors, one of them is at most ${top}. So test only the primes up to there.` }), ...(P.length ? [S(P.length < 6 ? P.map(p => `${n} = ${p} \\cdot ${Math.floor(n / p)} + ${n % p}`).slice(0, 2).join(',\\; ') + (P.length > 2 ? ',\\; \\ldots' : '') : `${P.slice(0, 5).join(', ')}, \\ldots, ${P[P.length - 1]}`, P.length < 6 ? 'always a remainder' : 'none of these divides it', { fresh: true, say: P.length === 1 ? `${P[0]} does not divide it.` : `We try ${P.length < 7 ? P.slice(0, -1).join(', ') + ' and ' + P[P.length - 1] : `all ${P.length} of them`}. Each one leaves a remainder.` })] : []), S(`${n} \\text{ is prime}`, '', { box: true, fresh: true, say: `So ${n} is prime.` })];
  if (n <= 100) st.pic = `sieve ${n <= 50 ? 50 : 100}`; else if (f && n < 1e4) st.pic = `factortree ${n}`; return st;
}
function upto(a, n) { if (n > 1e7 || n <= a) return null; const c = n - a + 1, v = (a + n) * c / 2; return [S(`${a} + ${a + 1} + \\cdots + ${n}`, `${c} numbers`, { say: `Pair the first with the last, the second with the second last, and so on.` }), S(`${a} + ${n} = ${a + n},\\; ${a + 1} + ${n - 1} = ${a + n}`, 'every pair has the same total', { fresh: true, say: `Every pair adds to ${a + n}.` }), S(`\\frac{${c} \\cdot ${a + n}}{2} = ${v}`, 'half as many pairs as numbers', { box: true, fresh: true, say: `There are half as many pairs as numbers. So the sum is ${v}.` })]; }

/* ---------- logic: make a boolean expression shorter ---------- */
const boolText = s => s.replace(/\\(?:bar|overline)\{?([A-Z])\}?/g, "$1'").replace(/\bnot\s+([A-Z])\b|[¬~!]\s*([A-Z])\b/gi, (m, a, b) => `${(a || b).toUpperCase()}'`).replace(/\s+and\s+|\s*[·∧&*]+\s*/gi, ' ').replace(/\s+or\s+|\s*[∨|]+\s*/gi, ' + ').replace(/’/g, "'").trim();
function sop(s) { // → list of products, each { A: 1, B: 0 }
  let i = 0; const c = () => { while (s[i] === ' ') i++; return s[i]; }, meet = (x, y) => { const z = { ...x }; for (const k in y) { if (k in z && z[k] !== y[k]) return null; z[k] = y[k]; } return z; };
  const flip = P => P.reduce((acc, t) => acc.flatMap(a => Object.entries(t).map(([k, v]) => meet(a, { [k]: 1 - v })).filter(Boolean)), [{}]);
  const atom = () => { let r; if (c() === '(') { i++; r = or(); if (c() !== ')') throw 0; i++; } else if (/[A-Z]/.test(c() || '')) r = [{ [s[i++]]: 1 }]; else throw 0; while (s[i] === "'") { i++; r = flip(r); } return r; };
  const and = () => { let r = atom(); while (/[A-Z(]/.test(c() || '')) { const q = atom(); r = r.flatMap(a => q.map(b => meet(a, b)).filter(Boolean)); } return r; }, or = () => { let r = and(); while (c() === '+') { i++; r = [...r, ...and()]; } return r; };
  const r = or(); if (c() !== undefined) throw 0; return r;
}
const lit = t => Object.entries(t).sort().map(([k, v]) => (v ? k : `\\overline{${k}}`)).join('\\,') || '1', showS = P => (P.length ? P.map(lit).join(' + ') : '0'), within = (a, b) => Object.keys(a).every(k => b[k] === a[k]);
export function bool(src) {
  const s = boolText(src); if (!/^[A-Z' +()]+$/.test(s) || !/[+ (']/.test(s) || !(/'/.test(s) || /\b(?:and|or|not)\b/i.test(src))) return null; let P; try { P = sop(s); } catch { return null; } const V = [...new Set(s.match(/[A-Z]/g))].sort(); if (V.length > 4 || P.length > 12) return null;
  const val = L => { let o = ''; for (let i = 0; i < 1 << V.length; i++) o += L.some(t => Object.entries(t).every(([k, v]) => (i >> V.length - 1 - V.indexOf(k) & 1) === v)) ? 1 : 0; return o; }, goal = val(P), T0 = s.replace(/([A-Z])'/g, '\\overline{$1}').replace(/\)'/g, ')^{\\prime}').replace(/ (?=[A-Z\\(])(?<![+] )/g, '\\,'), st = [S(T0, '', { say: 'We make it shorter, without changing when it is true.' })];
  const first = showS(P); if (first !== T0) st.push(S(`= ${first}`, 'multiply out', { say: 'Write it as a list of products.' })); let go = true, n = 0;
  while (go && n++ < 10) { go = false;
    pair: for (let i = 0; i < P.length; i++) for (let j = 0; j < P.length; j++) { if (i === j) continue; const a = P[i], b = P[j], R = P.filter((_, q) => q !== i && q !== j);
      if (within(a, b)) { const eq = Object.keys(a).length === Object.keys(b).length; P = [...R.slice(0, Math.min(i, j)), a, ...R.slice(Math.min(i, j))]; st.push(S(`= ${showS(P)}`, eq ? 'the same thing twice' : `$${lit(a)}$ already covers $${lit(b)}$`, { say: eq ? 'The same product appears twice, so keep one.' : 'The longer product is only true when the shorter one is. So drop it.' })); go = true; break pair; }
      const ka = Object.keys(a), kb = Object.keys(b), d = ka.filter(k => k in b && a[k] !== b[k]); if (d.length !== 1) continue; const A = { ...a }, Z = { ...b }; delete A[d[0]]; delete Z[d[0]];
      if (ka.length === kb.length && within(A, Z)) { P = [...R.slice(0, Math.min(i, j)), A, ...R.slice(Math.min(i, j))]; st.push(S(`= ${showS(P)}`, `$${d[0]} + \\overline{${d[0]}} = 1$`, { say: `These two differ only in ${d[0]}. Whatever ${d[0]} is, one of them holds, so ${d[0]} does not matter.` })); go = true; break pair; }
      if (within(A, Z)) { P = P.map((t, q) => (q === j ? Z : t)); st.push(S(`= ${showS(P)}`, `$${lit(a)}$ handles the other case`, { say: `The extra ${d[0]} is not needed. The other product covers that case.` })); go = true; break pair; }
    } }
  for (let i = P.length - 1; i >= 0 && P.length > 1; i--) { const q = P.filter((_, j) => j !== i); if (val(q) === goal) { P = q; st.push(S(`= ${showS(P)}`, 'the others already cover it', { say: 'One product is already covered by the others.' })); } }
  if (val(P) !== goal || st.length > 7) return null; const e = st[st.length - 1]; if (st.length === 1) { st.push(S(`= ${showS(P)}`, 'already as short as it gets', { say: 'It is already as short as it gets.' })); st[1].box = true; } else e.box = true; if (P.length === 1 && !Object.keys(P[0]).length) st[st.length - 1].tail = 'It is always true.';
  const m = [...goal].map((v, i) => (v === '1' ? i : -1)).filter(i => i >= 0); st.pic = V.length > 2 && m.length ? `kmap ${m.join(' ')}` : `truth ${s.replace(/ \+ /g, ' or ').replace(/([A-Z)'])\s*(?=[A-Z(])/g, '$1 and ').replace(/([A-Z])'/g, 'not $1')}`; if (/\)'/.test(s)) st.pic = null; return st;
}

/* ---------- vectors and points ---------- */
const VEC = '[(<\\[]\\s*(-?[\\d.]+(?:\\s*,\\s*-?[\\d.]+){1,3})\\s*[)>\\]]', nums = s => s.split(',').map(Number), par = v => (v < 0 ? `(${v})` : String(v)), vt = a => `(${a.map(v => say4(v)).join(', ')})`, r6 = v => +v.toFixed(9), surd = n => { let o = 1, i = n; if (!Number.isInteger(n)) return null; for (let q = 2; q * q <= i; q++) while (i % (q * q) === 0) { i /= q * q; o *= q; } return i === 1 ? String(o) : `${o > 1 ? o : ''}\\sqrt{${i}}`; };
const rootOf = n => { const s = surd(n); return s && !/sqrt/.test(s) ? `= ${s}` : s && s !== `\\sqrt{${n}}` ? `= ${s} \\approx ${say4(Math.sqrt(n))}` : `\\approx ${say4(Math.sqrt(n))}`; };
const drawV = (a, b) => (a.length === 2 ? `vectors a (${a}); b (${b})` : a.length === 3 ? `space a (${a}); b (${b})` : null), sm = L => L.map((v, i) => (i ? (v < 0 ? ` - ${say4(-v)}` : ` + ${say4(v)}`) : say4(v))).join('');
function dot(a, b) { if (a.length !== b.length) return null; const p = a.map((v, i) => r6(v * b[i])), v = r6(p.reduce((x, y) => x + y, 0)); return Object.assign([S(`${vt(a)} \\cdot ${vt(b)}`, '', { say: 'Multiply the matching parts, then add.' }), S(`= ${a.map((q, i) => `${par(q)} \\cdot ${par(b[i])}`).join(' + ')}`, 'match them up', { say: '' }), S(`= ${sm(p)}`, '', { say: `The products are ${p.map(q => (q < 0 ? `minus ${-q}` : q)).join(', ').replace(/, (?=[^,]*$)/, ' and ')}.` }), S(`= ${say4(v)}`, v ? (v > 0 ? 'positive: they lean the same way' : 'negative: they lean apart') : 'zero: they are at right angles', { box: true, say: `The dot product is $${say4(v)}$. ${v ? (v > 0 ? 'It is positive, so the arrows lean the same way.' : 'It is negative, so the arrows lean apart.') : 'It is zero, so the arrows are at right angles.'}` })], { pic: drawV(a, b) }); }
function cross(a, b) { if (a.length !== 3 || b.length !== 3) return null; const c = [[1, 2], [2, 0], [0, 1]].map(([i, j]) => r6(a[i] * b[j] - a[j] * b[i])), row = [[1, 2], [2, 0], [0, 1]].map(([i, j]) => `${par(a[i])} \\cdot ${par(b[j])} - ${par(a[j])} \\cdot ${par(b[i])}`), z = c.every(v => !v); return Object.assign([S(`${vt(a)} \\times ${vt(b)}`, '', { say: 'For each part, cover it up and cross multiply the other two.' }), ...row.map((q, i) => S(`${q} = ${say4(c[i])}`, `the ${['first', 'second', 'third'][i]} part`, { fresh: true, say: `The ${['first', 'second', 'third'][i]} part is $${say4(c[i])}$.` })), S(`= ${vt(c)}`, z ? 'zero: they are parallel' : 'at right angles to both', { box: true, fresh: true, say: z ? 'Everything is zero, so the two arrows are parallel.' : 'This new arrow is at right angles to both.' })], { pic: z ? null : drawV(a, b) }); }
function length(a) { const q = a.map(v => r6(v * v)), s = r6(q.reduce((x, y) => x + y, 0)); return Object.assign([S(`|${vt(a)}| = \\sqrt{${a.map(v => `${par(v)}^2`).join(' + ')}}`, 'Pythagoras', { say: 'The parts are the sides of a right triangle. So the length comes from Pythagoras.' }), S(`= \\sqrt{${say4(s)}}`, '', { say: `The squares add up to $${say4(s)}$.` }), S(rootOf(s), '', { box: true, say: `So the length is ${/approx/.test(rootOf(s)) ? 'about ' : ''}$${say4(Math.sqrt(s))}$.` })], { pic: a.length === 2 ? `vectors a (${a})` : a.length === 3 ? `space a (${a})` : null }); }
function angle(a, b) { if (a.length !== b.length) return null; const d = r6(a.reduce((s, v, i) => s + v * b[i], 0)), A = r6(a.reduce((s, v) => s + v * v, 0)), C = r6(b.reduce((s, v) => s + v * v, 0)); if (!A || !C) return null; const c = Math.max(-1, Math.min(1, d / Math.sqrt(A * C))), t = Math.acos(c) * 180 / Math.PI, x = near(t, Math.round(t), 1e-9); return Object.assign([S('\\cos\\theta = \\frac{a \\cdot b}{|a|\\,|b|}', '', { say: 'The dot product holds the angle. Divide it by the two lengths.' }), S(`a \\cdot b = ${say4(d)},\\; |a| = ${surd(A) || say4(Math.sqrt(A))},\\; |b| = ${surd(C) || say4(Math.sqrt(C))}`, 'the three pieces', { fresh: true, say: `The dot product is $${say4(d)}$. The lengths are $${surd(A) || say4(Math.sqrt(A))}$ and $${surd(C) || say4(Math.sqrt(C))}$.` }), S(`\\cos\\theta ${near(+c.toFixed(4), c, 1e-9) ? '=' : '\\approx'} ${say4(c)}`, 'divide', { fresh: true }), S(`\\theta ${x ? '=' : '\\approx'} ${x ? Math.round(t) : +t.toFixed(1)}^\\circ `, '', { box: true, fresh: true, say: `So the angle is ${x ? '' : 'about '}${x ? Math.round(t) : +t.toFixed(1)} degrees.` })], { pic: drawV(a, b) }); }
const fr = (p, q) => { if (![p, q].every(Number.isInteger)) return say4(p / q); const g = gcd(Math.abs(p), Math.abs(q)) || 1; p /= g; q /= g; if (q < 0) { p = -p; q = -q; } return q === 1 ? String(p) : `${p < 0 ? '-' : ''}\\frac{${Math.abs(p)}}{${q}}`; };
function points(what, a, b) {
  if (a.length !== 2 || b.length !== 2) return what === 'distance' && a.length === b.length ? length(b.map((v, i) => r6(v - a[i]))) : null; const dx = r6(b[0] - a[0]), dy = r6(b[1] - a[1]), pic = Math.max(...a.map(Math.abs), ...b.map(Math.abs)) <= 12 ? `segment (${a}) (${b})` : null;
  if (what === 'midpoint') return Object.assign([S(`\\left(\\frac{${a[0]} + ${par(b[0])}}{2},\\; \\frac{${a[1]} + ${par(b[1])}}{2}\\right)`, 'average each part', { say: 'The middle is the average of the two ends.' }), S(`= \\left(${fr(a[0] + b[0], 2)},\\; ${fr(a[1] + b[1], 2)}\\right)`, '', { box: true, say: `The middle is at $${say4((a[0] + b[0]) / 2)}$, $${say4((a[1] + b[1]) / 2)}$.` })], { pic });
  if (what === 'distance') { const s = r6(dx * dx + dy * dy); return Object.assign([S(`\\sqrt{(${b[0]} - ${par(a[0])})^2 + (${b[1]} - ${par(a[1])})^2}`, 'Pythagoras', { say: `Go across ${Math.abs(dx)} and ${dy < 0 ? 'down' : 'up'} ${Math.abs(dy)}. The distance is the long side of that triangle.` }), S(`= \\sqrt{${say4(r6(dx * dx))} + ${say4(r6(dy * dy))}} = \\sqrt{${say4(s)}}`, 'square and add', { say: `The squares add up to $${say4(s)}$.` }), S(rootOf(s), '', { box: true, say: `So the distance is ${/approx/.test(rootOf(s)) ? 'about ' : ''}$${say4(Math.sqrt(s))}$.` })], { pic }); }
  if (!dx) return Object.assign([S(`x = ${a[0]}`, 'straight up: no slope', { box: true, say: `Both points have the same x. So the line goes straight up, and has no slope.` })], { pic }); const m = fr(dy, dx), st = [S(`m = \\frac{${b[1]} - ${par(a[1])}}{${b[0]} - ${par(a[0])}}`, 'rise over run', { say: `The slope is the rise divided by the run.` }), S(`m = ${m}`, `${dy < 0 ? 'down' : 'up'} ${Math.abs(dy)} for ${Math.abs(dx)} across`, { fresh: true, say: `So the slope is $${m}$.` })]; if (what === 'slope') { st[1].box = true; return Object.assign(st, { pic }); }
  const cn = a[1] * dx - dy * a[0], c = fr(cn, dx), M1 = m === '1' ? '' : m === '-1' ? '-' : m, y = dy ? `${M1}x${cn ? (cn / dx < 0 ? ` - ${fr(-cn, dx)}` : ` + ${c}`) : ''}` : c; st.push(S(`y - ${par(a[1])} = ${m}(x - ${par(a[0])})`, `go through $(${a[0]}, ${a[1]})$`, { fresh: true, say: 'Now make it pass through the first point.' }), S(`y = ${y}`, 'tidy up', { box: true, fresh: true })); return Object.assign(st, { pic });
}

/* ---------- shapes and percentages ---------- */
const FORMS = [[/^area of (?:a |the )?circle/, 'A = pi r^2', { radius: 'r' }, 'circle'], [/^circumference(?: of (?:a |the )?circle)?/, 'C = 2 pi r', { radius: 'r' }, 'circle'], [/^area of (?:a |the )?triangle/, 'A = 1/2 b h', { base: 'b', height: 'h' }], [/^area of (?:a |the )?rectangle/, 'A = l w', { length: 'l', width: 'w', breadth: 'w' }, 'rect'], [/^perimeter of (?:a |the )?rectangle/, 'P = 2(l + w)', { length: 'l', width: 'w', breadth: 'w' }, 'rect'], [/^area of (?:a |the )?(?:trapezium|trapezoid)/, 'A = (a + b)/2 h', { a: 'a', b: 'b', height: 'h' }], [/^volume of (?:a |the )?sphere/, 'V = 4/3 pi r^3', { radius: 'r' }], [/^surface area of (?:a |the )?sphere/, 'A = 4 pi r^2', { radius: 'r' }], [/^volume of (?:a |the )?cylinder/, 'V = pi r^2 h', { radius: 'r', height: 'h' }], [/^volume of (?:a |the )?cone/, 'V = 1/3 pi r^2 h', { radius: 'r', height: 'h' }], [/^volume of (?:a |the )?(?:box|cuboid)/, 'V = l w h', { length: 'l', width: 'w', height: 'h' }], [/^volume of (?:a |the )?cube/, 'V = s^3', { side: 's', length: 's' }], [/^area of (?:a |the )?square/, 'A = s^2', { side: 's', length: 's' }]];
function shape(l) {
  const F = FORMS.find(f => f[0].test(l.toLowerCase())); if (!F) return null; let rest = l.slice(F[0].exec(l.toLowerCase())[0].length); const got = {}; rest = rest.replace(/\b(radius|diameter|base|height|length|width|breadth|side|a|b)\s*(?:of|=|is|:)?\s*(\d+(?:\.\d+)?)\s*((?:mm|cm|km|m|ft|in)\b)?/gi, (m, n, v, u) => { got[n.toLowerCase()] = [+v, u || '']; return ''; }); if (/[^\s,;.&]/.test(rest.replace(/\b(?:with|and|of|whose|has)\b/g, ''))) return null;
  if (got.diameter && F[2].radius) got.radius = [got.diameter[0] / 2, got.diameter[1]]; const need = [...new Set(Object.values(F[2]))], put = {}; for (const [n, v] of Object.entries(got)) if (F[2][n]) put[F[2][n]] = v; if (need.some(n => !put[n])) return null;
  const st = worked('use', `${F[1]}; ${need.map(n => `${n} = ${put[n].join(' ')}`).join('; ')}`); if (!st) return null; if (F[3] === 'rect') st.pic = `rectangle ${put.l[0]} by ${put.w[0]}`; if (F[3] === 'circle') st.pic = `circle radius ${put.r[0]}`; if (got.diameter) st[0].say = `The radius is half the diameter, so it is ${put.r[0]}. ` + (st[0].say || ''); return st;
}
const pythag = (a, b) => { const s = r6(a * a + b * b); return Object.assign([S('c^2 = a^2 + b^2', 'Pythagoras', { say: 'In a right triangle, the squares on the short sides add up to the square on the long side.' }), S(`c^2 = ${a}^2 + ${b}^2 = ${say4(s)}`, '', { say: `The squares add up to $${say4(s)}$.` }), S(`c ${rootOf(s)}`, 'take the square root', { box: true, say: `So the long side is ${/approx/.test(rootOf(s)) ? 'about ' : ''}$${say4(Math.sqrt(s))}$.` })], { pic: /approx/.test(rootOf(s)) ? null : `triangle ${a} ${b} ${say4(Math.sqrt(s))}` }); };
const change = (v, p, up) => { const f = r6(1 + (up ? 1 : -1) * p / 100), r = r6(v * f); return [S(`${100 + (up ? p : -p)}\\% = ${say4(f)}`, `${up ? 'add' : 'take off'} ${p}\\%`, { say: `${up ? 'After the rise' : 'After the cut'} we have ${100 + (up ? p : -p)} percent of it.` }), S(`${v} \\cdot ${say4(f)} = ${say4(r)}`, 'one multiplication does it', { box: true, fresh: true })]; };
const pct = (a, b) => (a ? [S(`${b} - ${a} = ${say4(r6(b - a))}`, 'the change', { say: `First find the change.` }), S(`\\frac{${say4(r6(b - a))}}{${a}} \\cdot 100\\% ${near(+((b - a) / a * 100).toFixed(4), (b - a) / a * 100, 1e-9) ? '=' : '\\approx'} ${say4(+((b - a) / a * 100).toFixed(2))}\\%`, 'compare with where it started', { box: true, fresh: true, say: `Divide by the starting value. It ${b < a ? 'fell' : 'rose'} by $${say4(Math.abs(+((b - a) / a * 100).toFixed(2)))}$ percent.` })] : null);


/* ========== harder maths, set out as a good teacher sets it out. Every answer is put back and checked; unsure = null. ========== */
const nn = v => ({ k: 'n', v }), vv = v => ({ k: 'v', v }), op = (k, a, b) => ({ k, a, b }), fx = (f, a) => ({ k: 'f', f, a }), EE = { k: 'c', v: 'e' };
const neat = v => (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v) + 0) : /frac/.test(fracTeX(v)) && [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 16].some(q => Math.abs(v * q - Math.round(v * q)) < 1e-9) ? fracTeX(v) : String(+v.toFixed(4)));
const isInt = v => Math.abs(v - Math.round(v)) < 1e-9, close = (a, b, e = 1e-7) => Math.abs(a - b) <= e * (1 + Math.abs(a) + Math.abs(b));
const rd = s => tryParse(norm(/\\/.test(s) ? detex(s) : s));
const val = (t, env) => { try { return ev(t, env); } catch { return NaN; } };
// signed terms → "x^{2} - 3x + 2"
const joinT = L => L.filter(([c]) => Math.abs(c) > 1e-12).map(([c, b], i) => { const m = Math.abs(c), sg = i ? (c < 0 ? ' - ' : ' + ') : c < 0 ? '-' : ''; return sg + (!b ? neat(m) : (Math.abs(m - 1) < 1e-12 ? '' : neat(m)) + (Math.abs(m - 1) > 1e-12 && /^[\d]/.test(b) ? ' \\cdot ' : '') + b); }).join('') || '0';
const xp = (x, n) => (n === 0 ? '' : n === 1 ? x : `${x}^{${n}}`);
const pTex = (c, x) => joinT(c.map((v, i) => [v, xp(x, i)]).reverse());
// roots of c0 + c1 w + c2 w^2
const rootsOf = c => { const [c0, c1 = 0, c2 = 0] = c; if (Math.abs(c2) < 1e-12) return Math.abs(c1) < 1e-12 ? null : [-c0 / c1]; const d = c1 * c1 - 4 * c2 * c0; if (d < -1e-12) return []; const q = Math.sqrt(Math.max(d, 0)); const r = [(-c1 - q) / (2 * c2), (-c1 + q) / (2 * c2)].sort((a, b) => a - b); return Math.abs(r[0] - r[1]) < 1e-9 ? [r[0]] : r; };
// the line that gets the roots of a quadratic in the thing called w
const quadSteps = (c, w, brk) => {
  const [c0, c1, c2] = c, r = rootsOf(c); if (!r || !r.length) return null; const nice = r.every(z => [1, 2, 3, 4, 5, 6, 8, 10].some(q => isInt(z * q)));
  const f = z => (Math.abs(z) < 1e-12 ? w : `\\left(${brk} ${z > 0 ? '-' : '+'} ${neat(Math.abs(z))}\\right)`), st = [];
  if (nice) st.push({ tex: `${Math.abs(c2 - 1) < 1e-12 ? '' : c2 === -1 ? '-' : neat(c2)}${r.length === 1 ? f(r[0]) + '^{2}' : f(r[0]) + f(r[1])} = 0`, why: 'factorise' });
  return { st, r, why: nice ? 'a product is zero when a factor is zero' : 'the quadratic formula' };
};

/* ---------- trig equations in a range ---------- */
const PI = Math.PI;
function trigRange(src) {
  let q = String(src).trim().replace(/^(?:solve\s*:?\s*)/i, '').replace(/[.?]$/, '');
  const end = '(-?[\\d.]*\\s*(?:pi|π|\\\\pi)?(?:\\s*\\/\\s*\\d+)?\\s*°?)';
  const R1 = new RegExp(`(?:,|\\s+for|\\s+in|\\s+on|\\s+when|\\s+where)\\s+${end}\\s*(<=|<|≤)\\s*([xt]|θ|theta)\\s*(<=|<|≤)\\s*${end}\\s*(degrees?|deg|radians?)?$`, 'i');
  const R2 = new RegExp(`(?:,|\\s+for|\\s+in|\\s+on)\\s+(?:(?:[xt]|θ|theta)\\s+(?:in|∈)\\s+)?(?:the\\s+(?:range|interval)\\s+)?([\\[\\(])\\s*${end}\\s*,\\s*${end}\\s*([\\]\\)])\\s*(degrees?|deg|radians?)?$`, 'i');
  const R3 = new RegExp(`(?:,|\\s+for|\\s+from|\\s+between|\\s+in)\\s+${end}\\s*(?:to|and)\\s+${end}\\s*(degrees?|deg|radians?)?$`, 'i');
  let m, a, b, oa = true, ob = true, unit;
  if ((m = R1.exec(q))) { a = m[1]; b = m[5]; oa = m[2] !== '<'; ob = m[4] !== '<'; unit = m[6]; }
  else if ((m = R2.exec(q))) { a = m[2]; b = m[3]; oa = m[1] === '['; ob = m[4] === ']'; unit = m[5]; }
  else if ((m = R3.exec(q))) { a = m[1]; b = m[2]; unit = m[3]; }
  else return null;
  q = q.slice(0, m.index).trim();
  const num = s => { const t = rd(s.replace(/°/g, '').replace(/π/g, 'pi').trim()); return t ? val(t, {}) : NaN; };
  const deg = /°/.test(a + b + q) || /^deg/i.test(unit || '') || (!/pi|π/.test(a + b) && !/^rad/i.test(unit || '') && Math.abs(num(b)) >= 90);
  const lo = num(a), hi = num(b); if (!(hi > lo)) return null;
  const parts = q.replace(/°/g, '').replace(/θ|theta/g, 'x').split('='); if (parts.length !== 2) return null; const l = rd(parts[0]), r = rd(parts[1]); if (!l || !r) return null;
  let f = null, u = null, key = null, bad = false; const sw = t => { if (!t) return t; if (t.k === 'f' && /^(sin|cos|tan)$/.test(t.f)) { const z = JSON.stringify(t.a); if (f && (f !== t.f || key !== z)) bad = true; f = t.f; u = t.a; key = z; return vv('w'); } if (t.k === 'f') return fx(t.f, sw(t.a)); if (t.k === 'neg') return { k: 'neg', a: sw(t.a) }; if (t.a && t.b) return op(t.k, sw(t.a), sw(t.b)); return t; };
  const e = op('-', sw(l), sw(r)); if (bad || !f || [...vars(e)].join() !== 'w') return null;
  const uv = [...vars(u)]; if (uv.length !== 1 || uv[0] === 'w') return null; const x = uv[0];
  const c = poly(e, 'w'); if (!c || c.length < 2 || c.length > 3) return null;
  const b0 = val(u, { [x]: 0 }), k = val(u, { [x]: 1 }) - b0; if (!k || !Number.isFinite(k + b0) || !close(val(u, { [x]: 7 }), 7 * k + b0)) return null;
  const rad = d => (deg ? d * PI / 180 : d), back = r0 => (deg ? r0 * 180 / PI : r0), P = deg ? (f === 'tan' ? 180 : 360) : (f === 'tan' ? PI : 2 * PI), half = deg ? 180 : PI;
  const ang = v => { if (deg) return `${+v.toFixed(1)}^{\\circ}`; const t = v / PI; if (Math.abs(v) < 1e-12) return '0'; for (const d of [1, 2, 3, 4, 6, 8, 9, 12, 18, 24, 36]) if (isInt(t * d)) { const n = Math.round(t * d), top = `${Math.abs(n) === 1 ? '' : Math.abs(n)}\\pi`; return `${n < 0 ? '-' : ''}${d === 1 ? top : `\\frac{${top}}{${d}}`}`; } return String(+v.toFixed(3)); };
  const exactAng = v => (deg ? isInt(v * 10) : [1, 2, 3, 4, 6, 8, 9, 12, 18, 24, 36].some(d => isInt(v / PI * d)));
  const F = `\\${f}`, U = tex(u), Fu = `${F} ${u.k === 'v' ? U : `\\left(${U}\\right)`}`;
  const vT = v => { for (const [z, s] of [[Math.SQRT1_2, '\\frac{\\sqrt{2}}{2}'], [Math.sqrt(3) / 2, '\\frac{\\sqrt{3}}{2}'], [Math.sqrt(3), '\\sqrt{3}'], [1 / Math.sqrt(3), '\\frac{1}{\\sqrt{3}}']]) if (close(Math.abs(v), z)) return (v < 0 ? '-' : '') + s; return neat(v); };
  const st = [{ tex: `${tex(l)} = ${tex(r)}, \\quad ${ang(lo)} ${oa ? '\\le' : '<'} ${x} ${ob ? '\\le' : '<'} ${ang(hi)}` }]; st.goal = x;
  let vals;
  if (c.length === 2) { vals = [-c[0] / c[1]]; const w = `${Fu} = ${vT(vals[0])}`; if (`${tex(l)} = ${tex(r)}` !== w) st.push({ tex: w, why: `get the ${{ sin: 'sine', cos: 'cosine', tan: 'tangent' }[f]} on its own` }); }
  else { const Q2 = quadSteps(c, Fu, Fu); if (!Q2) return null; const std = joinT([[c[2], `${F}^{2}${u.k === 'v' ? ' ' + U : `\\left(${U}\\right)`}`], [c[1], Fu], [c[0], '']]); if (`${tex(l)}` !== std) st.push({ tex: `${std} = 0`, why: `a quadratic in $${Fu}$` }); st.push(...Q2.st); vals = Q2.r; st.push({ tex: vals.map(v => `${Fu} = ${vT(v)}`).join(' \\;\\text{or}\\; '), why: Q2.why }); }
  const ulo = k * lo + b0, uhi = k * hi + b0, [p, s] = k > 0 ? [ulo, uhi] : [uhi, ulo];
  const plain = u.k === 'v', Un = plain ? x : U;
  if (!plain) st.push({ tex: `${ang(p)} \\le ${U} \\le ${ang(s)}`, why: 'the angle inside runs over this range', fresh: true });
  const all = [];
  for (const v of vals) {
    if (f !== 'tan' && Math.abs(v) > 1 + 1e-12) { st.push({ tex: `${Fu} = ${vT(v)} \\;\\text{has no solution}`, why: `$${F}$ stays between $-1$ and $1$` }); continue; }
    const w = Math.max(-1, Math.min(1, v)), al = back(f === 'sin' ? Math.asin(w) : f === 'cos' ? Math.acos(w) : Math.atan(v));
    const bases = f === 'sin' ? [al, half - al] : f === 'cos' ? [al, -al] : [al], got = [];
    for (const bs of bases) for (let n = Math.ceil((p - bs) / P - 1e-9); n <= Math.floor((s - bs) / P + 1e-9) && got.length < 24; n++) { const uu = bs + n * P; if (!got.some(z => close(z, uu))) got.push(uu); }
    got.sort((i, j) => i - j);
    const alT = `${ang(al)}`, why = f === 'sin' ? `calculator: $${alT}$. Sine is the same at $${deg ? '180^{\\circ}' : '\\pi'}$ minus it, and repeats every $${ang(P)}$` : f === 'cos' ? `calculator: $${alT}$. Cosine is the same at minus it, and repeats every $${ang(P)}$` : `calculator: $${alT}$. Tangent repeats every $${ang(P)}$`;
    if (got.length) st.push({ tex: `${Un} ${got.every(exactAng) ? '=' : '\\approx'} ${got.map(ang).join(',\\; ')}`, why, fresh: true });
    else st.push({ tex: `\\text{no angle in this range}`, why });
    all.push(...got);
  }
  const X = []; for (const uu of all) { const xv = (uu - b0) / k; if ((oa ? xv >= lo - 1e-9 : xv > lo + 1e-9) && (ob ? xv <= hi + 1e-9 : xv < hi - 1e-9) && !X.some(z => close(z, xv))) X.push(xv); } X.sort((i, j) => i - j);
  for (const xv of X) if (!close(val(l, { [x]: rad(xv) }) , val(r, { [x]: rad(xv) }), 1e-6) && !deg) return null;
  if (deg) for (const xv of X) { const w = Math[f](rad(k * xv + b0)); if (Math.abs(val(e, { w })) > 1e-6) return null; }
  if (X.length > 16) return null;
  if (!X.length) st.push({ tex: `\\text{no solutions in this range}`, box: true });
  else if (!plain) st.push({ tex: `${x} ${X.every(exactAng) ? '=' : '\\approx'} ${X.map(ang).join(',\\; ')}`, why: b0 ? `undo $${U}$ for each angle` : `divide each angle by $${neat(k)}$`, box: true, fresh: true });
  else if (vals.length > 1) st.push({ tex: `${x} ${X.every(exactAng) ? '=' : '\\approx'} ${X.map(ang).join(',\\; ')}`, why: 'all of them, in order', box: true, fresh: true });
  else { const last = st[st.length - 1]; last.box = true; if (all.length !== X.length) return null; }
  if (deg && b0) { const lead = tex(tidy(op('*', nn(k), vv(x)))), Ud = `${lead} ${b0 < 0 ? '-' : '+'} ${neat(Math.abs(b0))}^{\\circ}`, was = tex(u); for (const z of st) { z.tex = z.tex.split(was).join(Ud); if (z.why) z.why = z.why.split(was).join(Ud); } }
  st.roots = X; return st;
}

/* ---------- logs, exponentials, absolute values ---------- */
function logEq(src) {
  const parts = String(src).split('='); if (parts.length !== 2 || !/\b(?:ln|log)/.test(src)) return null; const l = rd(parts[0]), r = rd(parts[1]); if (!l || !r) return null;
  const L2 = []; let base = null, c = 0, x = null, bad = false;
  const isLog = t => (t.logb ? [t.logb, t.a.a] : t.k === 'f' && t.f === 'ln' ? ['e', t.a] : t.k === 'f' && t.f === 'log' ? [10, t.a] : null);
  const walk = (t, sg) => { if (bad) return; if (t.k === '+' || t.k === '-') { walk(t.a, sg); walk(t.b, t.k === '-' ? -sg : sg); return; } if (t.k === 'neg') { walk(t.a, -sg); return; } const g = isLog(t); if (g && vars(g[1]).size) { const P = poly(g[1], [...vars(g[1])][0]); if (vars(g[1]).size !== 1 || !P || P.length !== 2 || (x && x !== [...vars(g[1])][0]) || (base && base !== g[0])) { bad = true; return; } x = [...vars(g[1])][0]; base = g[0]; L2.push({ sg, a: g[1], P }); return; } if (vars(t).size) { bad = true; return; } if (g) { if (base && base !== g[0]) { bad = true; return; } base = g[0]; } c += sg * val(t, {}); };
  walk(l, 1); walk(r, -1); if (bad || !L2.length || L2.length > 3 || !Number.isFinite(c) || (L2.length === 1 && (base === 'e' || base === 10))) return null;
  if (L2.every(z => z.sg < 0)) { L2.forEach(z => { z.sg = 1; }); c = -c; }
  const bv = base === 'e' ? Math.E : base, rhsV = bv ** -c, K = isInt(rhsV) || isInt(rhsV * 100) ? Math.round(rhsV * 100) / 100 : rhsV; if (!(K > 0) || K > 1e9) return null;
  const mulP = (p, q) => { const o = Array(p.length + q.length - 1).fill(0); p.forEach((v, i) => q.forEach((w, j) => { o[i + j] += v * w; })); return o; };
  const pos = L2.filter(z => z.sg > 0), neg = L2.filter(z => z.sg < 0); if (!pos.length || pos.length > 2 || neg.length > 1) return null;
  const T = pos.reduce((p, z) => mulP(p, z.P), [1]), Bn = neg.reduce((p, z) => mulP(p, z.P), [1]);
  const eq = Array.from({ length: Math.max(T.length, Bn.length) }, (_, i) => (T[i] || 0) - K * (Bn[i] || 0)); while (eq.length > 1 && Math.abs(eq[eq.length - 1]) < 1e-12) eq.pop(); if (eq.length < 2 || eq.length > 3) return null;
  const rts = rootsOf(eq); if (!rts) return null; const ok = rts.filter(v => L2.every(z => z.P[0] + z.P[1] * v > 1e-12));
  const nm = base === 'e' ? '\\ln' : base === 10 ? '\\log' : `\\log_{${base}}`, inside = z => (z.a.k === 'v' || L2.length === 1 ? tex(z.a) : `\\left(${tex(z.a)}\\right)`), br = a => (a.k === 'v' ? tex(a) : `\\left(${tex(a)}\\right)`);
  const lg = a => `${nm}${a.k === 'v' ? ' ' + tex(a) : `\\left(${tex(a)}\\right)`}`;
  const prod = pos.map(z => (pos.length > 1 ? br(z.a) : tex(z.a))).join(''), quot = neg.length ? `\\frac{${prod}}{${tex(neg[0].a)}}` : prod;
  const Kt = isInt(K) || isInt(K * 100) ? String(+K.toFixed(2)) : isInt(c) ? `${base === 'e' ? 'e' : base}^{${-Math.round(c)}}` : null; if (!Kt) return null;
  const st = [{ tex: `${tex(l)} = ${tex(r)}` }]; st.goal = x;
  if (L2.length > 1) { st.push({ tex: `${nm}\\left(${quot}\\right) = ${isInt(c) && base !== 'e' ? String(-Math.round(c)) : Math.abs(c) < 1e-12 ? '0' : `${nm} ${Kt}`}`, why: neg.length ? 'a difference of logs is the log of a quotient' : 'a sum of logs is the log of the product' }); }
  st.push({ tex: `${quot} = ${isInt(c) && c && base !== 'e' && c < 0 ? `${base}^{${-Math.round(c)}} = ${Kt}` : Kt}`, why: isInt(c) && c ? `undo the log: a power of $${base === 'e' ? 'e' : base}$ on each side` : 'equal logs mean equal numbers' });
  if (neg.length) st.push({ tex: `${prod} = ${Kt === '1' ? '' : Kt}\\left(${tex(neg[0].a)}\\right)`, why: 'multiply both sides by the bottom', fresh: true });
  if (eq.length === 3) { st.push({ tex: `${pTex(eq, x)} = 0`, why: 'multiply out and collect on one side' }); if (!rts.length) return null; const Q2 = quadSteps(eq, x, x); st.push(...Q2.st, { tex: rts.map(v => `${x} ${isInt(v * 1000) ? '=' : '\\approx'} ${neat(v)}`).join(' \\;\\text{or}\\; '), why: Q2.why }); }
  if (!ok.length) st.push({ tex: '\\text{no solution}', why: 'every candidate puts a number that is not positive inside a log', box: true });
  else { const t = ok.map(v => `${x} ${isInt(v * 1000) ? '=' : '\\approx'} ${neat(v)}`).join(' \\;\\text{or}\\; '), last = st[st.length - 1]; if (ok.length < rts.length) st.push({ tex: t, why: 'the other value would put a negative number or zero inside a log', box: true }); else if (last.tex === t || (ok.length === 1 && last.tex.startsWith(`${x} =`) && last.tex.endsWith(`= ${neat(ok[0])}`))) last.box = true; else st.push({ tex: t, why: 'solve; the number inside each log is positive', box: true }); }
  for (const v of ok) if (!close(val(l, { [x]: v }), val(r, { [x]: v }), 1e-6)) return null;
  st.roots = ok; return st;
}
function expQuad(src) {
  const parts = String(src).split('='); if (parts.length !== 2 || !/\^/.test(src)) return null; const l = rd(parts[0]), r = rd(parts[1]); if (!l || !r) return null;
  let base = null, x = null, bad = false, top = 0;
  const sw = t => { if (bad || !t) return t; if ((t.k === '^' && !vars(t.a).size && vars(t.b).size === 1) || (t.k === 'f' && t.f === 'exp')) { const bv = t.k === 'f' ? Math.E : val(t.a, {}), ex = t.k === 'f' ? t.a : t.b, v = [...vars(ex)][0], P = v && poly(ex, v); if (!P || P.length !== 2 || P[0] || (P[1] !== 1 && P[1] !== 2) || (base && !close(base, bv)) || (x && x !== v) || !(bv > 0) || close(bv, 1)) { bad = true; return t; } base = bv; x = v; top = Math.max(top, P[1]); return P[1] === 2 ? op('^', vv('w'), nn(2)) : vv('w'); } if (t.k === 'neg') return { k: 'neg', a: sw(t.a) }; if (t.a && t.b) return op(t.k, sw(t.a), sw(t.b)); if (t.k === 'f') { bad = true; } return t; };
  const e = op('-', sw(l), sw(r)); if (bad || top !== 2 || [...vars(e)].join() !== 'w') return null; const c = poly(e, 'w'); if (!c || c.length !== 3 || !c[1]) return null;
  const rts = rootsOf(c); if (!rts) return null; const bt = close(base, Math.E) ? 'e' : neat(base), W = `${bt}^{${x}}`, st = [{ tex: `${tex(l)} = ${tex(r)}` }]; st.goal = x;
  st.push({ tex: `${joinT([[c[2], `\\left(${W}\\right)^{2}`], [c[1], W], [c[0], '']])} = 0`, why: `$${bt}^{2${x}}$ is the square of $${W}$` });
  if (c[2] < 0) c.forEach((v, i) => { c[i] = -v; }), st[1].tex = `${joinT([[c[2], `\\left(${W}\\right)^{2}`], [c[1], W], [c[0], '']])} = 0`;
  if (!rts.length) { st.push({ tex: '\\text{no solution}', why: `the discriminant is negative, so no number $${W}$ works`, box: true }); st.roots = []; return st; }
  const Q2 = quadSteps(c, `\\left(${W}\\right)`, W); st.push(...Q2.st, { tex: rts.map(v => `${W} = ${neat(v)}`).join(' \\;\\text{or}\\; '), why: Q2.why });
  const ok = rts.filter(v => v > 1e-12), X = ok.map(v => Math.log(v) / Math.log(base));
  const xT = (v, z) => (isInt(z) ? String(Math.round(z)) : close(base, Math.E) ? `\\ln ${neat(v)}` : `\\log_{${bt}} ${neat(v)}`);
  if (!ok.length) st.push({ tex: '\\text{no solution}', why: `a power of $${bt}$ is always positive`, box: true });
  else st.push({ tex: ok.map((v, i) => `${x} = ${xT(v, X[i])}`).join(' \\;\\text{or}\\; '), why: ok.length < rts.length ? `a power of $${bt}$ is always positive, so the other value is impossible` : 'take logs of both sides', box: true });
  for (const v of X) if (!close(val(l, { [x]: v }), val(r, { [x]: v }), 1e-6)) return null;
  st.roots = X; return st;
}
function absEq(src) {
  const m = /^\s*\|([^|]+)\|\s*=\s*(.+?)\s*$/.exec(String(src)); if (!m) return null; const two = /^\|([^|]+)\|$/.exec(m[2]);
  const a = rd(m[1]), b = rd(two ? two[1] : m[2]); if (!a || !b || m[2].includes('|') !== !!two) return null; const V = new Set([...vars(a), ...vars(b)]); if (V.size !== 1) return null; const x = [...V][0], A = poly(a, x), Bp = poly(b, x); if (!A || !Bp || A.length !== 2 || Bp.length !== 2) return null;
  const solveFor = s => { const k = A[1] - s * Bp[1], q = A[0] - s * Bp[0]; return Math.abs(k) < 1e-12 ? null : -q / k; }, r1 = solveFor(1), r2 = solveFor(-1);
  if ([1, -1].some(k => Math.abs(A[1] - k * Bp[1]) < 1e-12 && Math.abs(A[0] - k * Bp[0]) < 1e-12) || (r1 === null && r2 === null)) return null;
  const holds = v => v !== null && close(Math.abs(A[0] + A[1] * v), two ? Math.abs(Bp[0] + Bp[1] * v) : Bp[0] + Bp[1] * v, 1e-9);
  const L = `\\left|${tex(a)}\\right|`, R = two ? `\\left|${tex(b)}\\right|` : tex(b), st = [{ tex: `${L} = ${R}` }]; st.goal = x;
  if (!two) { const edge = -Bp[0] / Bp[1]; st.push({ tex: `${tex(b)} \\ge 0, \\;\\text{so}\\; ${x} ${Bp[1] > 0 ? '\\ge' : '\\le'} ${neat(edge)}`, why: 'an absolute value is never negative' }); }
  st.push({ tex: `${tex(a)} = ${tex(b)} \\;\\text{or}\\; ${tex(a)} = -\\left(${tex(b)}\\right)`, why: two ? 'same size: equal, or opposite in sign' : 'the inside is the right side, or its opposite', fresh: true });
  const c = [r1, r2].filter(v => v !== null), ok = c.filter(holds).filter((v, i, z) => z.findIndex(w => close(v, w)) === i).sort((i, j) => i - j);
  st.push({ tex: c.map(v => `${x} = ${neat(v)}`).join(' \\;\\text{or}\\; '), why: 'solve each straight-line equation' });
  if (!ok.length) st.push({ tex: '\\text{no solution}', why: 'neither value passes the condition', box: true });
  else if (ok.length === c.length) st[st.length - 1].box = true;
  else st.push({ tex: ok.map(v => `${x} = ${neat(v)}`).join(' \\;\\text{or}\\; '), why: 'the other value makes the right side negative', box: true });
  st.roots = ok; return st;
}

/* ---------- dividing polynomials, factor and remainder theorems ---------- */
const readPoly = s => { const t = rd(s); if (!t) return null; const V = [...vars(t)]; if (V.length !== 1) return null; const c = poly(t, V[0]); return c && c.length > 1 && c.length <= 7 && c.every(v => Math.abs(v) <= 1e4 && isInt(v * 12)) ? { c, x: V[0], t } : null; };
const strip = s => s.trim().replace(/^\((.*)\)$/, (m, i) => (/^[^()]*(\([^()]*\)[^()]*)*$/.test(i) ? i : m));
function longDiv(P, Dv) {
  const x = P.x, d = Dv.c.length - 1, lead = Dv.c[d]; if (Dv.x !== x || d < 1 || P.c.length <= d) return null;
  const R = P.c.slice(), Qc = Array(P.c.length - d).fill(0), DT = `\\left(${pTex(Dv.c, x)}\\right)`, PT = pTex(P.c, x), st = [{ tex: `\\left(${PT}\\right) \\div ${DT}` }];
  for (let i = P.c.length - 1; i >= d; i--) { const q = R[i] / lead; if (Math.abs(q) < 1e-12) continue; Qc[i - d] = q; for (let j = 0; j <= d; j++) R[i - d + j] -= q * Dv.c[j];
    const rest = R.slice(0, i).map(v => (Math.abs(v) < 1e-9 ? 0 : v)), left = rest.some(v => v);
    st.push({ tex: `${PT} = ${DT}\\left(${pTex(Qc, x)}\\right)${left ? ` ${'+'} \\left(${pTex(rest, x)}\\right)` : ''}`, why: `$${joinT([[R[i] + q * lead, xp(x, i)]])} \\div ${joinT([[lead, xp(x, d)]])} = ${joinT([[q, xp(x, i - d)]])}$: take that many of the divisor away`, fresh: true }); }
  const rem = R.slice(0, d).map(v => (Math.abs(v) < 1e-9 ? 0 : v)), has = rem.some(v => v);
  st.push({ tex: `\\frac{${PT}}{${pTex(Dv.c, x)}} = ${pTex(Qc, x)}${has ? ` + \\frac{${pTex(rem, x)}}{${pTex(Dv.c, x)}}` : ''}`, why: has ? 'what is left has a lower power than the divisor: it is the remainder' : 'nothing is left over, so it divides exactly', box: true, fresh: true });
  st.goal = x; st.quot = Qc; st.rem = rem; return st;
}
function divide(line) {
  let m;
  if ((m = /^(?:use\s+)?(?:polynomial\s+)?(?:long\s+)?divi(?:de|sion)\s*:?\s+(.+?)\s+by\s+(.+)$/i.exec(line))) { const P = readPoly(strip(m[1])), Dv = readPoly(strip(m[2])); return P && Dv && longDiv(P, Dv); }
  if ((m = /^(?:is|show\s+that|check\s+(?:whether|if))\s+(.+?)\s+(?:is\s+)?a\s+factor\s+of\s+(.+)$/i.exec(line)) || (m = /^(?:the\s+)?remainder\s+(?:when|of)\s+(.+?)\s+(?:is\s+)?divided\s+by\s+(.+)$/i.exec(line))) {
    const rem = /remainder/i.test(line), Dv = readPoly(strip(rem ? m[2] : m[1])), P = readPoly(strip(rem ? m[1] : m[2])); if (!Dv || !P || Dv.c.length !== 2 || Dv.x !== P.x) return null;
    const x = P.x, a = -Dv.c[0] / Dv.c[1], v = P.c.reduce((s, c, i) => s + c * a ** i, 0), zero = Math.abs(v) < 1e-9, DT = pTex(Dv.c, x), A = a < 0 ? `(${neat(a)})` : neat(a);
    const sub = joinT(P.c.map((c, i) => [c, i === 0 ? '' : i === 1 ? A === neat(a) ? `\\cdot ${A}` : A : `${A}^{${i}}`]).reverse()).replace(/(^| [+-] )\\cdot /g, '$1').replace(/(\d)(?=\()/g, '$1');
    const sub2 = joinPut(P.c, A);
    const st = [{ tex: `f(${x}) = ${pTex(P.c, x)}` }, { tex: `${DT} = 0 \\;\\text{when}\\; ${x} = ${neat(a)}`, why: 'the number that makes the divisor zero' }, { tex: `f(${neat(a)}) = ${sub2} = ${neat(v)}`, why: 'put it into the polynomial', fresh: true }];
    void sub;
    st.push({ tex: rem ? `\\text{remainder} = ${neat(v)}` : zero ? `${DT} \\;\\text{is a factor}` : `${DT} \\;\\text{is not a factor}`, why: rem ? `the remainder theorem: dividing by $${DT}$ leaves $f(${neat(a)})$` : zero ? 'the factor theorem: the value is zero' : `the factor theorem: the value is not zero (it is the remainder)`, box: true });
    st.goal = x; st.value = v; return st;
  }
  return null;
}
const joinPut = (c, A) => c.map((v, i) => [v, i]).reverse().filter(([v]) => v).map(([v, i], n) => { const m = Math.abs(v), sg = n ? (v < 0 ? ' - ' : ' + ') : v < 0 ? '-' : ''; return sg + (!i ? neat(m) : (m === 1 ? '' : neat(m) + ' \\cdot ') + (i === 1 ? A : `${A.startsWith('(') || /^[\d.]+$/.test(A) ? A : `(${A})`}^{${i}}`)); }).join('') || '0';

/* ---------- induction for sums ---------- */
const subst = (t, x, by) => (t.k === 'v' && t.v === x ? by : t.k === 'f' ? fx(t.f, subst(t.a, x, by)) : t.k === 'neg' ? { k: 'neg', a: subst(t.a, x, by) } : t.a && t.b ? op(t.k, subst(t.a, x, by), subst(t.b, x, by)) : t);
function induction(line) {
  const m = /^(?:prove|show|verify)(?:\s+by\s+(?:mathematical\s+)?induction)?(?:\s+that)?\s*:?\s+(.+?)\s*(?:\.{2,}|…|⋯|\\[lc]?dots)\s*\+\s*(.+?)\s*=\s*(.+?)(?:\s+(?:by\s+(?:mathematical\s+)?induction|for\s+(?:all|every|each)\b.*))*$/i.exec(line); if (!m) return null;
  const head = m[1].split('+').map(s => s.trim()).filter(Boolean); if (head.length < 1 || head.length > 5) return null;
  const last = rd(m[2]), g = rd(m[3]); if (!last || !g) return null; const V = new Set([...vars(last), ...vars(g)]); if (V.size !== 1) return null; const x = [...V][0]; if (x === 'k') return null;
  const f = n => val(last, { [x]: n }), G = n => val(g, { [x]: n });
  for (let i = 0; i < head.length; i++) { const t = rd(head[i]); if (!t || vars(t).size || !close(val(t, {}), f(i + 1))) return null; }
  let S = 0; for (let n = 1; n <= 12; n++) { S += f(n); if (!close(S, G(n), 1e-9)) return null; }
  const k = vv('k'), k1 = op('+', vv('k'), nn(1)), fk = tidy(subst(last, x, k)), gk = subst(g, x, k), fk1 = subst(last, x, k1), gk1 = subst(g, x, k1);
  const lhs = n => `${head.map(h => tex(rd(h))).join(' + ')} + \\cdots + ${n}`, par = (t, s) => (t.k === '+' || t.k === '-' ? `\\left(${s}\\right)` : s);
  const show = t => tex(t).replace(/\\left\(k \+ 1 \+ (\d+)\\right\)/g, (m, d) => `\\left(k + ${1 + +d}\\right)`).replace(/k \+ 1 - 1/g, 'k');
  const st = [{ tex: `${lhs(tex(last))} = ${tex(g)}` }]; st.goal = x;
  st.push({ tex: `${x} = 1: \\quad \\text{left} = ${neat(f(1))}, \\quad \\text{right} = ${neat(G(1))}`, why: 'check the first case: both sides agree', fresh: true });
  st.push({ tex: `${lhs(tex(fk))} = ${tex(gk)}`, why: `suppose it is true for $${x} = k$`, fresh: true });
  const nx = show(fk1);
  st.push({ tex: `${lhs(tex(fk))} + ${par(fk1, nx)} = ${tex(gk)} + ${par(fk1, nx)}`, why: 'add the next term to both sides', fresh: true });
  if (g.k === '/' && !vars(g.b).size) st.push({ tex: `${tex(gk)} + ${par(fk1, nx)} = \\frac{${tex(gk.a)} + ${tex(g.b)}${fk1.k === '^' && fk1.a.k !== 'n' || fk1.k === 'v' ? nx : `\\left(${nx}\\right)`}}{${tex(g.b)}}`, why: 'one denominator', fresh: true }, { tex: `= ${show(gk1)}`, why: `tidy the top: this is the formula with $${x} = k + 1$` });
  else st.push({ tex: `${tex(gk)} + ${par(fk1, nx)} = ${show(gk1)}`, why: `simplify: this is the formula with $${x} = k + 1$`, fresh: true });
  st.push({ tex: `\\text{true for every}\\; ${x} \\ge 1`, why: 'true for the first case, and each case gives the next', box: true, fresh: true });
  st.check = { f: last, g, x }; return st;
}

/* ---------- differential equations ---------- */
const piT = v => { const n = Math.round(v * 4 / Math.PI), d = n % 4 === 0 ? 1 : n % 2 === 0 ? 2 : 4, t = n * d / 4; return `${t < 0 ? '-' : ''}${d === 1 ? '' : '\\frac{'}${Math.abs(t) === 1 ? '' : Math.abs(t)}\\pi${d === 1 ? '' : `}{${d}}`}`; };
const sumTerms = t => { const out = []; (function w(z, s) { if (z.k === '+' || z.k === '-') { w(z.a, s); w(z.b, z.k === '-' ? -s : s); } else if (z.k === 'neg') w(z.a, -s); else out.push([s, z]); })(t, 1); return out; };
const prodParts = t => { const out = []; (function w(z, e) { if (z.k === '*') { w(z.a, e); w(z.b, e); } else if (z.k === '/') { w(z.a, e); w(z.b, -e); } else if (z.k === 'neg') { out.push([nn(-1), 1]); w(z.a, e); } else out.push([z, e]); })(t, 1); return out; };
const build = L => { const t = L.filter(z => z[1] > 0).map(z => z[0]).reduce((a, b) => (a ? op('*', a, b) : b), null) || nn(1), b = L.filter(z => z[1] < 0).map(z => z[0]).reduce((a, c) => (a ? op('*', a, c) : c), null); return tidy(b ? op('/', t, b) : t); };
const sumOf = L => L.reduce((a, [s, z]) => (a ? op(s > 0 ? '+' : '-', a, z) : s > 0 ? z : { k: 'neg', a: z }), null);
const integ = (X, x) => { if (!vars(X).size) { const c = val(X, {}); return { F: c ? tidy(op('*', nn(c), vv(x))) : nn(0) }; } const r = anti(X, x); if (!r) return null; const F = tidy(r.F); for (const p of [.37, .81, 1.29]) { const h = 1e-5, d = (val(F, { [x]: p + h }) - val(F, { [x]: p - h })) / (2 * h), v = val(X, { [x]: p }); if (Number.isFinite(v) && !close(d, v, 1e-4)) return null; } return { F }; };
function ode(line) {
  let q = String(line).trim().replace(/[.?]$/, '').replace(/^(?:solve|find\s+the\s+(?:general\s+)?solution\s+(?:of|to))\s*:?\s*(?:the\s+(?:differential\s+)?equation\s*:?\s*)?/i, '');
  q = q.replace(/[′’]/g, "'").replace(/″/g, "''");
  if (!/y\s*'|d\s*y\s*\/\s*d[xt]|d\^?2\s*y|d²y/.test(q)) return null;
  const ics = []; q = q.replace(/(?:,|;|\s+with|\s+given(?:\s+that)?|\s+where|\s+when|\s+and)?\s*\by\s*('?)\s*\(\s*(-?[\d.]+)\s*\)\s*=\s*(-?[\d.]+(?:\s*\/\s*\d+)?)/g, (m, d, a, b) => { ics.push({ d: d ? 1 : 0, x: +a, y: val(rd(b), {}) }); return ''; }).replace(/(?:,|;|\s+with|\s+given|\s+and)\s*$/i, '').trim();
  const x = /d\s*[y]?\s*\/\s*dt|\bt\b/.test(q) && !/x/.test(q) ? 't' : 'x';
  q = q.replace(/d\^?2\s*y\s*\/\s*d[xt]\^?2|d²y\s*\/\s*d[xt]²|y''/g, ' Q ').replace(/d\s*y\s*\/\s*d[xt]|y'/g, ' S ').replace(new RegExp(`y\\s*\\(\\s*${x}\\s*\\)`, 'g'), 'y');
  const parts = q.split('='); if (parts.length !== 2) return null; const l = rd(parts[0]), r = rd(parts[1]); if (!l || !r) return null;
  const E = op('-', l, r), V = vars(E); if ([...V].some(v => v !== 'Q' && v !== 'S' && v !== 'y' && v !== x)) return null;
  const shown = s => s.replace(/(?<![\\A-Za-z])Q/g, "y''").replace(/(?<![\\A-Za-z])S/g, "y'"), given = `${shown(tex(l))} = ${shown(tex(r))}`;
  if (V.has('Q')) return second(E, x, given, ics);
  if (!V.has('S') || ics.some(c => c.d) || ics.length > 1) return null; return first(l, r, E, x, given, ics[0]);
}
function second(E, x, given, ics) {
  if (vars(E).has(x)) return null; const at = (Q2, S2, y) => val(E, { Q: Q2, S: S2, y }), D0 = at(0, 0, 0), A = at(1, 0, 0) - D0, B2 = at(0, 1, 0) - D0, C = at(0, 0, 1) - D0;
  if (!Number.isFinite(D0 + A + B2 + C) || !A) return null; for (const [p, q, r] of [[2, 3, 5], [-1.5, .5, 7], [4, -3, -2]]) if (!close(at(p, q, r), D0 + A * p + B2 * q + C * r)) return null;
  const b = B2 / A, c = C / A, d = -D0 / A; if (![b, c, d].every(v => isInt(v * 12)) || (d && !c)) return null;
  const yp = d ? d / c : 0, st = [{ tex: given }]; st.goal = 'y';
  if (d) st.push({ tex: `y_p = ${neat(yp)}`, why: `a constant works: put $y = ${neat(yp)}$ and the slopes vanish`, fresh: true });
  st.push({ tex: `${joinT([[1, 'm^{2}'], [b, 'm'], [c, '']])} = 0`, why: d ? `for the rest, set the right side to zero and try $y = e^{m${x}}$` : `try $y = e^{m${x}}$`, fresh: true });
  const disc = b * b - 4 * c, ex = m => (Math.abs(m) < 1e-12 ? '' : `e^{${m === 1 ? '' : m === -1 ? '-' : neat(m)}${x}}`);
  let basis, kind, m1, m2, al, be, beT = null;
  if (disc > 1e-12) { kind = 2; const s = Math.sqrt(disc); m1 = (-b + s) / 2; m2 = (-b - s) / 2; if (!isInt(m1 * 12) || !isInt(m2 * 12)) return null;
    st.push({ tex: `m = ${neat(m1)} \\;\\text{or}\\; m = ${neat(m2)}`, why: 'two different real roots' });
    basis = [[t => Math.exp(m1 * t), t => m1 * Math.exp(m1 * t)], [t => Math.exp(m2 * t), t => m2 * Math.exp(m2 * t)]]; }
  else if (disc > -1e-12) { kind = 1; m1 = -b / 2; st.push({ tex: `m = ${neat(m1)} \\;\\text{twice}`, why: 'one repeated root' }); basis = [[t => Math.exp(m1 * t), t => m1 * Math.exp(m1 * t)], [t => t * Math.exp(m1 * t), t => (1 + m1 * t) * Math.exp(m1 * t)]]; }
  else { kind = 0; al = -b / 2; be = Math.sqrt(-disc) / 2; beT = isInt(be * 12) ? neat(be) : isInt(be * be * 4) ? (isInt(be * be) ? `\\sqrt{${neat(be * be)}}` : `\\frac{\\sqrt{${neat(4 * be * be)}}}{2}`) : null; if (beT === null || !isInt(al * 12)) return null;
    st.push({ tex: `m = ${al ? neat(al) + ' ' : ''}\\pm ${beT === '1' ? 'i' : `${beT}\\,i`}`, why: 'the discriminant is negative: a pair of complex roots' });
    basis = [[t => Math.exp(al * t) * Math.cos(be * t), t => Math.exp(al * t) * (al * Math.cos(be * t) - be * Math.sin(be * t))], [t => Math.exp(al * t) * Math.sin(be * t), t => Math.exp(al * t) * (al * Math.sin(be * t) + be * Math.cos(be * t))]]; }
  const bx = beT === null ? '' : `${beT === '1' ? '' : beT}${x}`;
  const write = (P, Qv) => {
    const num = typeof P === 'number'; let h;
    if (kind === 2) h = num ? joinT([[P, ex(m1)], [Qv, ex(m2)]]) : `${P}${ex(m1)} + ${Qv}${ex(m2)}`;
    else if (kind === 1) { const inner = num ? joinT([[P, ''], [Qv, x]]) : `${P} + ${Qv}${x}`; h = !ex(m1) ? inner : num && !(Math.abs(P) > 1e-12 && Math.abs(Qv) > 1e-12) ? joinT([[P, ex(m1)], [Qv, x + ex(m1)]]) : `\\left(${inner}\\right)${ex(m1)}`; }
    else { const cs = `\\cos ${bx}`, sn = `\\sin ${bx}`, inner = num ? joinT([[P, cs], [Qv, sn]]) : `${P}${cs} + ${Qv}${sn}`; h = al && inner !== '0' ? `${ex(al)}\\left(${inner}\\right)` : inner; }
    return d ? (h === '0' ? neat(yp) : `${h} ${yp < 0 ? '-' : '+'} ${neat(Math.abs(yp))}`) : h;
  };
  st.push({ tex: `y = ${write('A', 'B')}`, why: kind === 2 ? 'one exponential for each root' : kind === 1 ? `a repeated root needs a second solution with an extra $${x}$` : 'the real part gives the exponential, the imaginary part the cosine and sine', box: !ics.length, fresh: true });
  st.kind = kind; st.ode = { b, c, d };
  if (!ics.length) return st;
  if (ics.length !== 2 || ics[0].d === ics[1].d || ics[0].x !== 0 || ics[1].x !== 0) return null;
  const rows = ics.slice().sort((i, j) => i.d - j.d).map(z => [basis[0][z.d](0), basis[1][z.d](0), z.y - (z.d ? 0 : yp), z]);
  const det = rows[0][0] * rows[1][1] - rows[0][1] * rows[1][0]; if (Math.abs(det) < 1e-12) return null;
  const P = (rows[0][2] * rows[1][1] - rows[0][1] * rows[1][2]) / det, Qv = (rows[0][0] * rows[1][2] - rows[0][2] * rows[1][0]) / det; if (!isInt(P * 120) || !isInt(Qv * 120)) return null;
  for (const [u, v, , z] of rows) st.push({ tex: `y${z.d ? "'" : ''}(0) = ${joinT([[u, 'A'], [v, 'B'], [z.d ? 0 : yp, '']])} = ${neat(z.y)}`, why: z.d ? `differentiate, then put $${x} = 0$` : `put $${x} = 0$`, fresh: !z.d });
  st.push({ tex: `A = ${neat(P)},\\quad B = ${neat(Qv)}`, why: 'solve the two equations together' });
  st.push({ tex: `y = ${write(Math.abs(P) < 1e-12 ? 0 : P, Math.abs(Qv) < 1e-12 ? 0 : Qv)}`, why: 'put the constants back', box: true, fresh: true });
  st.fn = t => P * basis[0][0](t) + Qv * basis[1][0](t) + yp; return st;
}
// "3x^2" style text for  e^{∫p}
function first(l, r, E, x, given, ic) {
  let F;
  if (l.k === 'v' && l.v === 'S' && !vars(r).has('S')) F = r;
  else { const T2 = [...sumTerms(l), ...sumTerms(r).map(([s0, t]) => [-s0, t])], withS = T2.filter(z => vars(z[1]).has('S')); if (withS.length !== 1) return null; const [sg, t] = withS[0], P = prodParts(t), si = P.findIndex(z => z[0].k === 'v' && z[0].v === 'S' && z[1] === 1); if (si < 0) return null; const co = build(P.filter((z, i) => i !== si)); if (vars(co).has('S') || vars(co).has('y')) return null; const unit = co.k === 'n' && co.v === 1, rest = T2.filter(z => !vars(z[1]).has('S')); F = rest.length ? sumOf(rest.map(([s0, z]) => [-s0 * sg, unit ? z : tidy(op('/', z, co))])) : nn(0); }
  if (vars(F).has('S')) return null;
  for (const [xv, y] of [[.7, 1.3], [1.9, .6]]) { const f = val(F, { y, [x]: xv }); if (Number.isFinite(f) && Math.abs(val(E, { S: f, y, [x]: xv })) > 1e-7 * (1 + Math.abs(f))) return null; }
  const st = [{ tex: given }]; st.goal = 'y';
  const dy = `\\frac{dy}{d${x}}`;
  // linear: F = q − p y
  let p = null, qq = null; { const ps = [], qs = []; let ok = true; for (const [sg, t] of sumTerms(F)) { if (!vars(t).has('y')) { qs.push([sg, t]); continue; } const P = prodParts(t), yi = P.findIndex(z => z[0].k === 'v' && z[0].v === 'y' && z[1] === 1); if (yi < 0 || P.some((z, i) => i !== yi && vars(z[0]).has('y'))) { ok = false; break; } ps.push([-sg, build(P.filter((z, i) => i !== yi))]); } if (ok && ps.length) { p = tidy(sumOf(ps)); qq = qs.length ? tidy(sumOf(qs)) : nn(0); } }
  const P = prodParts(F), Xs = P.filter(z => !vars(z[0]).has('y')), Ys = P.filter(z => vars(z[0]).has('y')), sep = Ys.every(z => !vars(z[0]).has(x));
  const y0 = ic && ic.y, x0 = ic && ic.x;
  let sol, C = null, CN = 'C';
  const given0 = xv => `y(${neat(x0)}) = ${neat(y0)} \\;\\Rightarrow\\; ${xv}`;
  if (p && qq && !(qq.k === 'n' && !qq.v)) {
    let nOver = null; if (vars(p).size) { const n = val(p, { [x]: 1 }); if (!(isInt(n) && n >= 1 && n <= 6 && [2, 3, .5].every(v => close(val(p, { [x]: v }), n / v)))) return null; nOver = Math.round(n); }
    let k = 0, mu, muT, pT;
    if (nOver === null) { k = val(p, {}); if (!isInt(k * 12) || !k) return null; mu = fx('exp', tidy(op('*', nn(k), vv(x)))); muT = `e^{${k === 1 ? '' : k === -1 ? '-' : neat(k)}${x}}`; pT = neat(k); }
    else { mu = nOver === 1 ? vv(x) : op('^', vv(x), nn(nOver)); muT = xp(x, nOver); pT = `\\frac{${nOver}}{${x}}`; }
    const neg = pT.startsWith('-'), pA = pT.replace(/^-/, '');
    st.push({ tex: `${dy} ${neg ? '-' : '+'} ${pA === '1' ? '' : pA}${nOver ? '\\,' : ''}y = ${tex(qq)}`, why: 'put it in the standard linear form', fresh: true });
    st.push({ tex: `\\mu = e^{\\int ${neg ? `\\left(${pT}\\right)` : pT}\\,d${x}} = ${muT}`, why: nOver > 1 ? `the integrating factor; $e^{${nOver}\\ln ${x}} = ${muT}$` : 'the integrating factor', fresh: true });
    // μ q, with powers of e added
    let prod = null; if (nOver === null) { const terms = sumTerms(qq).map(([sg, t]) => { const Pt = prodParts(t), ei = Pt.findIndex(z => z[1] === 1 && ((z[0].k === 'f' && z[0].f === 'exp') || (z[0].k === '^' && z[0].a.k === 'c' && z[0].a.v === 'e'))); let m = 0; if (ei >= 0) { const a = Pt[ei][0].k === 'f' ? Pt[ei][0].a : Pt[ei][0].b, c = poly(a, x); if (!c || c.length !== 2 || c[0]) return null; m = c[1]; } const rest = build(Pt.filter((z, i) => i !== ei)), tot = m + k, e = Math.abs(tot) < 1e-12 ? null : fx('exp', tidy(op('*', nn(tot), vv(x)))); return [sg, e ? (rest.k === 'n' && rest.v === 1 ? e : tidy(op('*', rest, e))) : rest]; }); if (terms.every(Boolean)) prod = sumOf(terms); }
    else prod = sumOf(sumTerms(qq).map(([sg, t]) => [sg, tidy(op('*', t, mu))]));
    if (!prod) return null;
    const H = integ(prod, x); if (!H) return null;
    st.push({ tex: `\\left(${muT}\\,y\\right)' = ${tex(prod)}`, why: 'multiplying by it makes the left side one derivative', fresh: true });
    st.push({ tex: `${muT}\\,y = ${tex(H.F)} + C`, why: 'integrate both sides', fresh: true });
    const part = tidy(op('/', H.F, mu)); let partT = tex(part);
    if (nOver === null) { if (!vars(qq).size) partT = neat(val(qq, {}) / k); else { const cand = sumOf(sumTerms(H.F).map(([sg, t]) => { const Pt = prodParts(t), ei = Pt.findIndex(z => (z[0].k === 'f' && z[0].f === 'exp') || (z[0].k === '^' && z[0].a.k === 'c')); let m = 0; if (ei >= 0) { const a = Pt[ei][0].k === 'f' ? Pt[ei][0].a : Pt[ei][0].b, c = poly(a, x); m = c ? c[1] : NaN; } const rest = build(Pt.filter((z, i) => i !== ei)), tot = m - k, e = Math.abs(tot) < 1e-12 ? null : fx('exp', tidy(op('*', nn(tot), vv(x)))); return [sg, e ? (rest.k === 'n' && rest.v === 1 ? e : tidy(op('*', rest, e))) : rest]; })); if (cand && [.3, 1.1, 2].every(v => close(val(cand, { [x]: v }), val(part, { [x]: v })))) partT = tex(tidy(cand)); } }
    const eNeg = `e^{${-k === 1 ? '' : -k === -1 ? '-' : neat(-k)}${x}}`, hom = a => (nOver === null ? `${a}${eNeg}` : `\\frac{${a || 1}}{${muT}}`);
    const lead = partT === '0' ? '' : partT;
    st.push({ tex: `y = ${lead}${lead ? ' + ' : ''}${hom('C')}`, why: `divide by $${muT}$`, box: !ic });
    sol = (xv, c0) => val(part, { [x]: xv }) + c0 / val(mu, { [x]: xv });
    if (ic) { C = (y0 - val(part, { [x]: x0 })) * val(mu, { [x]: x0 }); if (!Number.isFinite(C) || !isInt(C * 120)) return null; const a = Math.abs(C);
      st.push({ tex: given0(`C = ${neat(C)}`), why: 'use the given point', fresh: true });
      st.push({ tex: `y = ${a < 1e-12 ? lead || '0' : `${lead}${lead ? (C < 0 ? ' - ' : ' + ') : C < 0 ? '-' : ''}${hom(a === 1 && nOver === null ? '' : neat(a))}`}`, why: 'put $C$ back', box: true }); }
  } else {
    if (!sep) return null;
    const cx = build(Xs), H = build(Ys), only = Ys.length === 1 ? Ys[0] : null;
    let kind = null, k = 0, b0 = 0, mult = 1;
    const Hv = y => val(H, { y });
    if (!Ys.length) kind = 'none';
    else { const h = poly(H, 'y'); if (h && h.length === 2) { if (!h[0]) { kind = 'y'; mult = h[1]; } else { kind = 'lin'; k = h[1]; b0 = h[0]; } } else if (h && h.length === 3 && !h[1] && h[0] === h[2]) { kind = 'atan'; mult = h[2]; } else if (h && h.length > 2 && h.filter(v => v).length === 1) { kind = 'pow'; k = h.length - 1; mult = h[k]; } else if (only && only[1] === -1 && only[0].k === 'v') { kind = 'pow'; k = -1; } else { const e1 = Hv(1) / Hv(0), kk = Math.log(e1); if (e1 > 0 && kk && isInt(kk * 4) && [2, -1.5].every(y => close(Hv(y), Hv(0) * Math.exp(kk * y)))) { kind = 'exp'; k = Math.round(kk * 4) / 4; mult = Hv(0); } } }
    if (!kind) return null;
    const X = mult === 1 ? cx : tidy(op('*', nn(mult), cx)), G = integ(X, x); if (!G) return null;
    const dX = t => (t.k === 'n' && t.v === 1 ? `\\int d${x}` : `\\int ${t.k === '+' || t.k === '-' ? `\\left(${tex(t)}\\right)` : tex(t)}\\,d${x}`);
    const Gt = tex(G.F), gv = xv => val(G.F, { [x]: xv }), rhs = dX(X), sep0 = 'separate: everything with $y$ on the left';
    const plus = c0 => (Math.abs(c0) < 1e-12 ? '' : ` ${c0 < 0 ? '-' : '+'} ${neat(Math.abs(c0))}`);
    let solT = null;
    if (kind === 'none') { st.push({ tex: `y = ${rhs}`, why: `the slope depends on $${x}$ alone, so integrate`, fresh: true }, { tex: `y = ${Gt} + C`, why: 'every antiderivative differs by a constant', box: !ic }); sol = (xv, c0) => gv(xv) + c0; if (ic) C = y0 - gv(x0); solT = c0 => `y = ${Gt}${plus(c0)}`; }
    else if (kind === 'y' || kind === 'lin') {
      const sh = kind === 'lin' ? b0 / k : 0, base = sh ? `y ${sh < 0 ? '-' : '+'} ${neat(Math.abs(sh))}` : 'y';
      const X2 = kind === 'lin' ? tidy(op('*', nn(k), X)) : X, G2 = integ(X2, x); if (!G2) return null; const G2t = tex(G2.F), g2 = xv => val(G2.F, { [x]: xv });
      st.push({ tex: `\\int \\frac{dy}{${base}} = ${dX(X2)}`, why: sep0, fresh: true });
      st.push({ tex: `\\ln\\left|${base}\\right| = ${G2t} + c`, why: 'integrate both sides', fresh: true });
      const tail = sh ? ` ${sh < 0 ? '+' : '-'} ${neat(Math.abs(sh))}` : '';
      st.push({ tex: `y = Ae^{${G2t}}${tail}`, why: 'take exponentials; the constant becomes a factor $A$', box: !ic }); CN = 'A';
      sol = (xv, c0) => c0 * Math.exp(g2(xv)) - sh; if (ic) C = (y0 + sh) * Math.exp(-g2(x0));
      solT = c0 => (Math.abs(c0) < 1e-12 ? `y = ${sh ? neat(-sh) : 0}` : `y = ${Math.abs(c0) === 1 ? (c0 < 0 ? '-' : '') : neat(c0)}e^{${G2t}}${tail}`);
    } else if (kind === 'pow') {
      const n = 1 - k; if (!Number.isInteger(n) || !n) return null;
      const lhsF = n === 2 ? '\\frac{y^{2}}{2}' : n === -1 ? '-\\frac{1}{y}' : n < 0 ? `-\\frac{1}{${-n}y^{${-n}}}` : `\\frac{y^{${n}}}{${n}}`;
      st.push({ tex: `\\int ${k === -1 ? 'y\\,dy' : `\\frac{dy}{y${k === 1 ? '' : `^{${k}}`}}`} = ${rhs}`, why: sep0, fresh: true });
      st.push({ tex: `${lhsF} = ${Gt} + C`, why: 'integrate both sides', fresh: true, box: !ic });
      const sgn = ic ? Math.sign(y0) : 1;
      sol = (xv, c0) => { const v = n * (gv(xv) + c0); return n % 2 === 0 ? (v < 0 ? NaN : sgn * Math.abs(v) ** (1 / n)) : Math.sign(v) * Math.abs(v) ** (1 / n); };
      if (ic) { if (!y0) return null; C = y0 ** n / n - gv(x0); }
      solT = c0 => (n === -1 ? `y = -\\frac{1}{${Gt}${plus(c0)}}` : n === 2 ? `y = ${sgn < 0 ? '-' : ''}\\sqrt{${tex(tidy(op('*', nn(2), G.F)))}${plus(2 * c0)}}` : null);
    } else if (kind === 'exp') {
      const ey = `e^{${-k === 1 ? '' : -k === -1 ? '-' : neat(-k)}y}`, lhs = k === -1 ? 'e^{y}' : `${k > 0 ? '-' : ''}${Math.abs(k) === 1 ? ey : `\\frac{${ey}}{${neat(Math.abs(k))}}`}`;
      st.push({ tex: `\\int ${ey}\\,dy = ${rhs}`, why: sep0, fresh: true });
      st.push({ tex: `${lhs} = ${Gt} + C`, why: 'integrate both sides', fresh: true, box: !ic });
      sol = (xv, c0) => Math.log(-k * (gv(xv) + c0)) / -k; if (ic) C = -Math.exp(-k * y0) / k - gv(x0);
      solT = c0 => { const inner = `${tex(tidy(op('*', nn(-k), G.F)))}${plus(-k * c0)}`; return k === -1 ? `y = \\ln\\left(${inner}\\right)` : `y = ${k > 0 ? '-' : ''}\\frac{\\ln\\left(${inner}\\right)}{${neat(Math.abs(k))}}`; };
    } else {
      st.push({ tex: `\\int \\frac{dy}{1 + y^{2}} = ${rhs}`, why: sep0, fresh: true });
      st.push({ tex: `\\arctan y = ${Gt} + C`, why: 'integrate both sides', fresh: true });
      st.push({ tex: `y = \\tan\\left(${Gt} + C\\right)`, why: 'take the tangent of both sides', box: !ic });
      sol = (xv, c0) => Math.tan(gv(xv) + c0); if (ic) C = Math.atan(y0) - gv(x0); solT = c0 => `y = \\tan\\left(${Gt}${Math.abs(c0) < 1e-12 ? '' : ` ${c0 < 0 ? '-' : '+'} ${isInt(c0 * 4 / Math.PI) ? piT(Math.abs(c0)) : neat(Math.abs(c0))}`}\\right)`;
    }
    if (ic) { const piC = kind === 'atan' && isInt(C * 4 / Math.PI); if (C === null || !Number.isFinite(C) || !(isInt(C * 120) || piC)) return null; const t = solT(C); if (!t) return null; st.push({ tex: given0(`${CN} = ${piC && C ? piT(C) : neat(C)}`), why: 'use the given point', fresh: true }, { tex: t, why: `put $${CN}$ back`, box: true }); }
  }
  // check: the slope of the answer is F(x, answer)
  const c0 = C ?? (CN === 'A' ? .6 : 2.7); let seen = 0; for (const xv of ic ? [x0 + .013, x0 + .05, x0 - .04] : [.31, .57, .93, 1.4]) { const h = 1e-6, y = sol(xv, c0), d = (sol(xv + h, c0) - sol(xv - h, c0)) / (2 * h), f = val(F, { y, [x]: xv }); if (!Number.isFinite(y + d + f)) continue; if (!close(d, f, 1e-4)) return null; seen++; }
  if (!seen) return null; if (ic && !close(sol(x0, C), y0, 1e-6)) return null;
  st.fn = xv => sol(xv, c0); st.F = F; st.c0 = c0; return st;
}

/* ---------- word problems with units: pick the formula, put the numbers in, keep the units ---------- */
const G0 = 9.81, RG = 8.314;
const KIND = { '1,0,0,0,0,0': 'len', '1,0,-1,0,0,0': 'speed', '1,0,-2,0,0,0': 'acc', '0,0,1,0,0,0': 'time', '0,1,0,0,0,0': 'mass', '1,1,-2,0,0,0': 'force', '2,1,-2,0,0,0': 'energy', '2,1,-3,0,0,0': 'power', '2,1,-3,-1,0,0': 'volt', '0,0,0,1,0,0': 'amp', '2,1,-3,-2,0,0': 'ohm', '0,0,1,1,0,0': 'charge', '-1,1,-2,0,0,0': 'press', '3,0,0,0,0,0': 'vol', '0,0,0,0,0,1': 'mol', '0,0,0,0,1,0': 'temp' };
const SI = { u: 'm/s', v: 'm/s', a: 'm/s^2', t: 's', s: 'm', h: 'm', m: 'kg', F: 'N', W: 'J', E: 'J', Ek: 'J', Ep: 'J', P: 'W', p: 'kg m/s', Wt: 'N', V: 'V', I: 'A', R: 'Ω', Q: 'C', pr: 'Pa', Vg: 'm^3', n: 'mol', T: 'K' };
const SYM = { Ek: 'E_k', Ep: 'E_p', Wt: 'W', pr: 'p', Vg: 'V' };
const uR = u => u.split(' ').map(w => `\\mathrm{${w}}`.replace(/\^(-?\d+)/g, '}^{$1}\\mathrm{').replace(/\\mathrm\{\}/g, '')).join('\\,'); // powers raised, not typed
const uT = u => (u === 'Ω' ? '\\,\\Omega' : u === 'kΩ' ? '\\,\\mathrm{k}\\Omega' : u ? `\\,${uR(u)}` : '');
const sf = (v, n = 3) => { if (!v) return '0'; const a = Math.abs(v); if (a >= 1e6 || a < 1e-3) { let e = Math.floor(Math.log10(a)), m = +(v / 10 ** e).toPrecision(n); if (Math.abs(m) >= 10) { m /= 10; e++; } return `${m} \\times 10^{${e}}`; } if (isInt(v) && a < 1e6) return String(Math.round(v)); return a >= 1000 && n <= 3 ? String(Math.round(+v.toPrecision(3))) : String(+v.toPrecision(n)); };
const exactly = v => { const t = sf(v); if (/times/.test(t)) return Math.abs(+t.split(' ')[0] * 10 ** +/\{(-?\d+)/.exec(t)[1] - v) <= 1e-9 * Math.abs(v); return Math.abs(+t - v) <= 1e-9 * Math.abs(v); };
// v(sym) with its unit; neg numbers in brackets
const put = (k, x) => { const t = sf(x, 5), u = SI[k], b = `${t}${uT(u)}`; return `\\left(${b}\\right)`; };
// relations: sym list; for each unknown, value and the right side written out
const REL = [
  { g: 'acc', f: 'v = u + at', why: 'it links the two speeds, the acceleration and the time', k: ['v', 'u', 'a', 't'], to: { v: [q => q.u + q.a * q.t, p => `${p('u')} + ${p('a')}${p('t')}`], u: [q => q.v - q.a * q.t, p => `${p('v')} - ${p('a')}${p('t')}`, 'u = v - at'], a: [q => (q.v - q.u) / q.t, p => `\\frac{${p('v')} - ${p('u')}}{${p('t')}}`, 'a = \\frac{v - u}{t}'], t: [q => (q.v - q.u) / q.a, p => `\\frac{${p('v')} - ${p('u')}}{${p('a')}}`, 't = \\frac{v - u}{a}'] } },
  { g: 'acc', f: 's = ut + \\tfrac{1}{2}at^{2}', why: 'it has distance, time and acceleration, and no final speed', k: ['s', 'u', 'a', 't'], to: { s: [q => q.u * q.t + q.a * q.t * q.t / 2, p => `${p('u')}${p('t')} + \\tfrac{1}{2}${p('a')}${p('t')}^{2}`], u: [q => (q.s - q.a * q.t * q.t / 2) / q.t, p => `\\frac{${p('s')} - \\tfrac{1}{2}${p('a')}${p('t')}^{2}}{${p('t')}}`, 'u = \\frac{s - \\frac{1}{2}at^{2}}{t}'], a: [q => 2 * (q.s - q.u * q.t) / (q.t * q.t), p => `\\frac{2\\left(${p('s')} - ${p('u')}${p('t')}\\right)}{${p('t')}^{2}}`, 'a = \\frac{2(s - ut)}{t^{2}}'], t: [q => { if (q.u === 0) return q.s / q.a > 0 ? Math.sqrt(2 * q.s / q.a) : NaN; return NaN; }, p => `\\sqrt{\\frac{2${p('s')}}{${p('a')}}}`, 't = \\sqrt{\\frac{2s}{a}} \\;\\text{as}\\; u = 0'] } },
  { g: 'acc', f: 'v^{2} = u^{2} + 2as', why: 'no time is given or asked', k: ['v', 'u', 'a', 's'], to: { v: [q => { const d = q.u * q.u + 2 * q.a * q.s; return d >= -1e-9 && q.u >= 0 && (q.a >= 0 || d >= -1e-9) ? Math.sqrt(Math.max(d, 0)) : NaN; }, p => `\\sqrt{${p('u')}^{2} + 2${p('a')}${p('s')}}`, 'v = \\sqrt{u^{2} + 2as}'], u: [q => { const d = q.v * q.v - 2 * q.a * q.s; return d >= -1e-9 ? Math.sqrt(Math.max(d, 0)) : NaN; }, p => `\\sqrt{${p('v')}^{2} - 2${p('a')}${p('s')}}`, 'u = \\sqrt{v^{2} - 2as}'], a: [q => (q.v * q.v - q.u * q.u) / (2 * q.s), p => `\\frac{${p('v')}^{2} - ${p('u')}^{2}}{2${p('s')}}`, 'a = \\frac{v^{2} - u^{2}}{2s}'], s: [q => (q.v * q.v - q.u * q.u) / (2 * q.a), p => `\\frac{${p('v')}^{2} - ${p('u')}^{2}}{2${p('a')}}`, 's = \\frac{v^{2} - u^{2}}{2a}'] } },
  { g: 'acc', f: 's = \\tfrac{1}{2}(u + v)t', why: 'with steady acceleration the average speed is halfway', k: ['s', 'u', 'v', 't'], to: { s: [q => (q.u + q.v) * q.t / 2, p => `\\tfrac{1}{2}\\left(${p('u')} + ${p('v')}\\right)${p('t')}`], t: [q => 2 * q.s / (q.u + q.v), p => `\\frac{2${p('s')}}{${p('u')} + ${p('v')}}`, 't = \\frac{2s}{u + v}'] } },
  { g: 'even', f: 'v = \\frac{s}{t}', why: 'steady speed is distance over time', k: ['v', 's', 't'], to: { v: [q => q.s / q.t, p => `\\frac{${p('s')}}{${p('t')}}`], s: [q => q.v * q.t, p => `${p('v')}${p('t')}`, 's = vt'], t: [q => q.s / q.v, p => `\\frac{${p('s')}}{${p('v')}}`, 't = \\frac{s}{v}'] } },
  { g: 'any', f: 'F = ma', why: "Newton's second law", k: ['F', 'm', 'a'], to: { F: [q => q.m * q.a, p => `${p('m')}${p('a')}`], a: [q => q.F / q.m, p => `\\frac{${p('F')}}{${p('m')}}`, 'a = \\frac{F}{m}'], m: [q => q.F / q.a, p => `\\frac{${p('F')}}{${p('a')}}`, 'm = \\frac{F}{a}'] } },
  { g: 'work', f: 'W = Fs', why: 'work is force times distance moved along it', k: ['W', 'F', 's'], to: { W: [q => q.F * q.s, p => `${p('F')}${p('s')}`], F: [q => q.W / q.s, p => `\\frac{${p('W')}}{${p('s')}}`, 'F = \\frac{W}{s}'], s: [q => q.W / q.F, p => `\\frac{${p('W')}}{${p('F')}}`, 's = \\frac{W}{F}'] } },
  { g: 'work', f: 'P = \\frac{W}{t}', why: 'power is work done each second', k: ['P', 'W', 't'], to: { P: [q => q.W / q.t, p => `\\frac{${p('W')}}{${p('t')}}`], W: [q => q.P * q.t, p => `${p('P')}${p('t')}`, 'W = Pt'], t: [q => q.W / q.P, p => `\\frac{${p('W')}}{${p('P')}}`, 't = \\frac{W}{P}'] } },
  { g: 'kin', f: 'E_k = \\tfrac{1}{2}mv^{2}', why: 'kinetic energy', k: ['Ek', 'm', 'v'], to: { Ek: [q => q.m * q.v * q.v / 2, p => `\\tfrac{1}{2}${p('m')}${p('v')}^{2}`], v: [q => Math.sqrt(2 * q.Ek / q.m), p => `\\sqrt{\\frac{2${p('Ek')}}{${p('m')}}}`, 'v = \\sqrt{\\frac{2E_k}{m}}'], m: [q => 2 * q.Ek / (q.v * q.v), p => `\\frac{2${p('Ek')}}{${p('v')}^{2}}`, 'm = \\frac{2E_k}{v^{2}}'] } },
  { g: 'pot', f: 'E_p = mgh', why: 'gravitational potential energy, $g = 9.81\\,\\mathrm{m/s}^{2}$', k: ['Ep', 'm', 'h'], to: { Ep: [q => q.m * G0 * q.h, p => `${p('m')}\\left(9.81${uT('m/s^2')}\\right)${p('h')}`], h: [q => q.Ep / (q.m * G0), p => `\\frac{${p('Ep')}}{${p('m')}\\left(9.81${uT('m/s^2')}\\right)}`, 'h = \\frac{E_p}{mg}'], m: [q => q.Ep / (G0 * q.h), p => `\\frac{${p('Ep')}}{\\left(9.81${uT('m/s^2')}\\right)${p('h')}}`, 'm = \\frac{E_p}{gh}'] } },
  { g: 'mom', f: 'p = mv', why: 'momentum is mass times velocity', k: ['p', 'm', 'v'], to: { p: [q => q.m * q.v, p => `${p('m')}${p('v')}`], v: [q => q.p / q.m, p => `\\frac{${p('p')}}{${p('m')}}`, 'v = \\frac{p}{m}'], m: [q => q.p / q.v, p => `\\frac{${p('p')}}{${p('v')}}`, 'm = \\frac{p}{v}'] } },
  { g: 'weight', f: 'W = mg', why: 'weight is the pull of gravity, $g = 9.81\\,\\mathrm{m/s}^{2}$', k: ['Wt', 'm'], to: { Wt: [q => q.m * G0, p => `${p('m')}\\left(9.81${uT('m/s^2')}\\right)`], m: [q => q.Wt / G0, p => `\\frac{${p('Wt')}}{9.81${uT('m/s^2')}}`, 'm = \\frac{W}{g}'] } },
  { g: 'elec', f: 'V = IR', why: "Ohm's law", k: ['V', 'I', 'R'], to: { V: [q => q.I * q.R, p => `${p('I')}${p('R')}`], I: [q => q.V / q.R, p => `\\frac{${p('V')}}{${p('R')}}`, 'I = \\frac{V}{R}'], R: [q => q.V / q.I, p => `\\frac{${p('V')}}{${p('I')}}`, 'R = \\frac{V}{I}'] } },
  { g: 'elec', f: 'P = VI', why: 'electrical power', k: ['P', 'V', 'I'], to: { P: [q => q.V * q.I, p => `${p('V')}${p('I')}`], V: [q => q.P / q.I, p => `\\frac{${p('P')}}{${p('I')}}`, 'V = \\frac{P}{I}'], I: [q => q.P / q.V, p => `\\frac{${p('P')}}{${p('V')}}`, 'I = \\frac{P}{V}'] } },
  { g: 'elec', f: 'P = I^{2}R', why: 'power in a resistor', k: ['P', 'I', 'R'], to: { P: [q => q.I * q.I * q.R, p => `${p('I')}^{2}${p('R')}`] } },
  { g: 'elec', f: 'P = \\frac{V^{2}}{R}', why: 'power in a resistor', k: ['P', 'V', 'R'], to: { P: [q => q.V * q.V / q.R, p => `\\frac{${p('V')}^{2}}{${p('R')}}`], R: [q => q.V * q.V / q.P, p => `\\frac{${p('V')}^{2}}{${p('P')}}`, 'R = \\frac{V^{2}}{P}'] } },
  { g: 'elec', f: 'Q = It', why: 'current is charge each second', k: ['Q', 'I', 't'], to: { Q: [q => q.I * q.t, p => `${p('I')}${p('t')}`], I: [q => q.Q / q.t, p => `\\frac{${p('Q')}}{${p('t')}}`, 'I = \\frac{Q}{t}'], t: [q => q.Q / q.I, p => `\\frac{${p('Q')}}{${p('I')}}`, 't = \\frac{Q}{I}'] } },
  { g: 'elec', f: 'E = Pt', why: 'energy is power times time', k: ['E', 'P', 't'], to: { E: [q => q.P * q.t, p => `${p('P')}${p('t')}`], P: [q => q.E / q.t, p => `\\frac{${p('E')}}{${p('t')}}`, 'P = \\frac{E}{t}'], t: [q => q.E / q.P, p => `\\frac{${p('E')}}{${p('P')}}`, 't = \\frac{E}{P}'] } },
  { g: 'gas', f: 'pV = nRT', why: 'the ideal gas law, $R = 8.314\\,\\mathrm{J/(mol}\\,\\mathrm{K)}$', k: ['pr', 'Vg', 'n', 'T'], to: { pr: [q => q.n * RG * q.T / q.Vg, p => `\\frac{${p('n')}\\left(8.314${uT('J/(mol K)')}\\right)${p('T')}}{${p('Vg')}}`, 'p = \\frac{nRT}{V}'], Vg: [q => q.n * RG * q.T / q.pr, p => `\\frac{${p('n')}\\left(8.314${uT('J/(mol K)')}\\right)${p('T')}}{${p('pr')}}`, 'V = \\frac{nRT}{p}'], n: [q => q.pr * q.Vg / (RG * q.T), p => `\\frac{${p('pr')}${p('Vg')}}{\\left(8.314${uT('J/(mol K)')}\\right)${p('T')}}`, 'n = \\frac{pV}{RT}'], T: [q => q.pr * q.Vg / (q.n * RG), p => `\\frac{${p('pr')}${p('Vg')}}{${p('n')}\\left(8.314${uT('J/(mol K)')}\\right)}`, 'T = \\frac{pV}{nR}'] } },
];
const UNIT = 'm\\/s\\^2|m\\/s²|m\\/s\\/s|m s\\^-2|m\\/s|km\\/h|kph|km\\/hr|mph|km\\/s|metres? per second squared|meters? per second squared|metres? per second|meters? per second|kilomet(?:re|er)s? per hour|cubic met(?:re|er)s?|degrees? celsius|°C|kilograms?|kg|grams?|g|km|cm|mm|met(?:re|er)s?|m\\^3|m³|m|milliseconds?|ms|seconds?|secs?|s|minutes?|mins?|hours?|hrs?|h|kilonewtons?|kN|newtons?|N|kilojoules?|kJ|MJ|joules?|J|kilowatts?|kW|MW|watts?|W|kilovolts?|kV|mV|volts?|V|milliamps?|mA|amperes?|amps?|A|kilo-?ohms?|kΩ|ohms?|Ω|coulombs?|C|kPa|MPa|pascals?|Pa|atmospheres?|atm|bar|millilit(?:re|er)s?|mL|lit(?:re|er)s?|L|moles?|mol|kelvin|K';
const WANT = [
  ['Ek', /kinetic energy/], ['Ep', /potential energy/], ['p', /momentum/], ['Wt', /\bweight\b|\bweigh\b/], ['a', /acceleration|deceleration/], ['t', /how long|\btime\b/], ['s', /how far|\bdistance\b/], ['h', /how high|\bheight\b/],
  ['v', /how fast|final (?:speed|velocity)|\bspeed\b|\bvelocity\b/], ['u', /initial (?:speed|velocity)/], ['F', /\bforce\b/], ['P', /\bpower\b/], ['W', /work (?:is |was )?done|how much work|\bthe work\b/], ['E', /\benergy\b/], ['I', /\bcurrent\b/], ['R', /\bresistance\b/], ['V', /voltage|potential difference|\bp\.?d\.?\b/], ['Q', /\bcharge\b/], ['n', /(?:number of |how many )moles|amount of (?:gas|substance)/], ['pr', /\bpressure\b/], ['Vg', /\bvolume\b/], ['T', /\btemperature\b/], ['m', /\bmass\b/],
];
function physics(raw) {
  let q = String(raw).replace(/\s+/g, ' ').trim(); if (q.length > 300 || !/\d/.test(q) || !/\b(?:find|what|how|calculate|determine|work out)\b/i.test(q)) return null;
  if (/\b(?:friction|angle|inclined?|slope|ramp|air resistance|thrown|upwards?|bounces?|then|after that|another|second (?:car|ball|body|object|train|part|resistor)|two |spring|circle|circular|orbit|parallel|series|efficien|per ?cent|pulley|collid|collision|at rest after|reaction time|half|twice)\b|%|°(?!C)/i.test(q)) return null;
  const re = new RegExp(`(-?\\d+(?:\\.\\d+)?(?:\\s*(?:x|×|\\*)\\s*10\\^\\{?-?\\d+\\}?|e-?\\d+)?)\\s*-?\\s*(${UNIT})(?![A-Za-z0-9^/²³])`, 'g');
  const found = []; let m, masked = q; while ((m = re.exec(q))) { const num = +m[1].replace(/\s*(?:x|×|\*)\s*10\^\{?(-?\d+)\}?/, 'e$1'); let u = m[2].replace('²', '^2').replace('³', '^3').replace(/^m\/s\/s$/, 'm/s^2').replace('m s^-2', 'm/s^2').replace(/^(?:kph|km\/hr)$/, 'km/h').replace(/^(?:metre|meter)s? per second squared$/, 'm/s^2').replace(/^(?:metre|meter)s? per second$/, 'm/s').replace(/^kilomet(?:re|er)s? per hour$/, 'km/h').replace(/^cubic (?:metre|meter)s?$/, 'm^3').replace(/^mph$/, 'mi/h').replace(/^millilit(?:re|er)s?$/, 'mL').replace(/^milliamps?$/, 'mA').replace(/^kilo-?ohms?$/, 'kΩ').replace(/^atmospheres?$/, 'atm').replace(/^secs?$/, 's').replace(/^mins?$/, 'min').replace(/^hrs?$/, 'h').replace(/^amps?$/, 'A');
    let kind, si; if (/celsius|°C/.test(u)) { kind = 'temp'; si = num + 273.15; u = '°C'; } else { const z = quantity(u); if (!z) return null; kind = KIND[z.d.join()]; si = num * z.k; } if (!kind || !Number.isFinite(si)) return null; found.push({ num, u, kind, si, i: m.index, text: m[0], conv: Math.abs(si - num) > 1e-12 * Math.abs(si) }); masked = masked.slice(0, m.index) + ' '.repeat(m[0].length) + masked.slice(m.index + m[0].length); }
  if (!found.length || found.length > 4 || /\d/.test(masked.replace(/\bg\s*=\s*9\.8\d*/g, ''))) return null;
  const low = masked.toLowerCase(), ask = /(?:\bfind|\bwhat|\bhow|\bcalculate|\bdetermine|\bwork out)\b.*$/.exec(low); if (!ask) return null;
  let want = null, at = 1e9; for (const [k, r] of WANT) { const z = r.exec(ask[0]); if (z && z.index < at) { want = k; at = z.index; } } if (!want) return null;
  const accel = /acceler|from rest|dropped|\bfalls?\b|falling|brakes|decelerat|comes? to (?:rest|a stop)|uniform|\bstops?\b|speeds up|slows/.test(low), elec = found.some(z => ['volt', 'amp', 'ohm', 'charge'].includes(z.kind)) || /resist|circuit|current|voltage|bulb|heater/.test(low), gas = /\bgas\b/.test(low) || found.some(z => z.kind === 'mol'), falls = /dropped|\bfalls?\b|falling/.test(low);
  const vals = {}, given = [], note = [];
  const set = (k, v, z) => { if (vals[k] !== undefined) return false; vals[k] = v; given.push({ k, v, z }); return true; };
  const speeds = found.filter(z => z.kind === 'speed');
  for (const z of found) {
    const before = q.slice(Math.max(0, z.i - 34), z.i).toLowerCase(); let k;
    if (z.kind === 'speed') { if (speeds.length === 2) k = z === speeds[0] ? 'u' : 'v'; else if (/final|reach|up to|\bto (?:a (?:speed|velocity) of )?$/.test(before)) k = 'v'; else if (/initial|start|brakes|comes? to (?:rest|a stop)|\bstops?\b|decelerat|slows/.test(low)) k = 'u'; else if (/from rest/.test(low)) k = 'v'; else if (!accel) k = 'v'; else if (/(?:moving|travelling|traveling) (?:at|with)/.test(before)) k = 'u'; else return null; }
    else if (z.kind === 'len') k = !elec && /\bheight\b|\bhigh\b|lift|raised|potential/.test(low) && (want === 'Ep' || vals.Ep !== undefined || /potential/.test(low)) ? 'h' : 's';
    else if (z.kind === 'energy') k = /kinetic/.test(low) && want !== 'Ek' ? 'Ek' : /potential/.test(low) && want !== 'Ep' ? 'Ep' : elec ? 'E' : 'W';
    else if (z.kind === 'force') k = /weigh/.test(before) ? 'Wt' : 'F';
    else k = { acc: 'a', time: 't', mass: 'm', power: 'P', volt: 'V', amp: 'I', ohm: 'R', charge: 'Q', press: 'pr', vol: 'Vg', mol: 'n', temp: 'T' }[z.kind];
    let v = z.si; if (k === 'a' && /decelerat|retard|slows/.test(low) && v > 0) v = -v;
    if (!k || !set(k, v, z)) return null;
  }
  if (/from rest|dropped|initially at rest/.test(low) && !set('u', 0, null)) return null;
  if (/comes? to (?:rest|a stop)|\bstops?\b|brought to rest/.test(low) && !/from rest/.test(low) && vals.v === undefined) set('v', 0, null);
  if (falls) { if (vals.a === undefined) { set('a', G0, null); note.push('gravity'); } }
  if (falls && want === 'h') want = 's';
  if (vals[want] !== undefined) return null;
  const groups = new Set(['any']); if (accel) groups.add('acc'); else if (!elec && !gas) groups.add('even');
  if (/work|power|engine|motor|crane|lift|push|pull/.test(low) && !elec) groups.add('work'); if (/kinetic/.test(low)) groups.add('kin'); if (/potential energy/.test(low)) groups.add('pot'); if (/momentum/.test(low)) groups.add('mom'); if (/\bweigh/.test(low)) groups.add('weight'); if (elec) groups.add('elec'); if (gas) groups.add('gas'); if (want === 'W') groups.add('work');
  if (groups.has('work') && vals.m !== undefined && /lift|raise/.test(low) && vals.F === undefined) return null;
  const known = Object.keys(vals), rels = REL.filter(r => groups.has(r.g));
  // one formula, or two with one value found on the way
  const apply = (r, unk, env) => (r.to[unk] && r.k.filter(k => k !== unk).every(k => env[k] !== undefined) ? r.to[unk][0](env) : undefined);
  let path = null; for (const r of rels) { const v = apply(r, want, vals); if (v !== undefined && Number.isFinite(v) && known.every(k => r.k.includes(k))) { path = [[r, want, v]]; break; } }
  if (!path) for (const r1 of rels) { for (const mid of r1.k) { if (vals[mid] !== undefined || mid === want) continue; const a = apply(r1, mid, vals); if (a === undefined || !Number.isFinite(a)) continue; const env = { ...vals, [mid]: a }; for (const r2 of rels) { if (r2 === r1 || !r2.k.includes(mid)) continue; const b = apply(r2, want, env); if (b === undefined || !Number.isFinite(b)) continue; const used = new Set([...r1.k, ...r2.k]); if (known.every(k => used.has(k))) { path = [[r1, mid, a], [r2, want, b]]; break; } } if (path) break; } if (path) break; }
  if (!path) return null;
  const S = k => SYM[k] || k, final = path[path.length - 1][2]; if (['t', 's', 'h', 'm', 'R', 'Ek', 'Ep', 'n', 'Vg', 'T', 'pr'].includes(want) && final < 0) return null;
  const st = [{ tex: given.map(g => `${S(g.k)} = ${sf(g.v, 5)}${uT(SI[g.k])}`).join(',\\; ') + `,\\quad ${S(want)} = \\,?` }]; st.goal = S(want);
  const convs = given.filter(g => g.z && g.z.conv);
  for (const g of convs) st.push({ tex: g.z.u === '°C' ? `T = ${sf(g.z.num)} + 273.15 = ${+g.v.toFixed(2)}\\,\\mathrm{K}` : `${sf(g.z.num)}${uT(g.z.u.replace('µ', '\\mu '))} = ${sf(g.v, 5)}${uT(SI[g.k])}`, why: g.z.u === '°C' ? 'gas laws need kelvin' : 'change to SI units first', fresh: true });
  if (note.includes('gravity')) st[0].why = 'falling freely: the acceleration is $g$';
  const env = { ...vals }; for (const [r, unk, v] of path) {
    const [, rhs, re2] = r.to[unk], form = re2 || r.f;
    st.push({ tex: form, why: r.why, fresh: true });
    st.push({ tex: `${S(unk)} = ${rhs(k => put(k, env[k])).replace(/\{\\left\(((?:(?!\\left\(|\\right\)).)*)\\right\)\}/g, '{$1}')}`, why: 'put the numbers in, with their units', fresh: true });
    env[unk] = v; st.push({ tex: `${S(unk)} ${exactly(v) ? '=' : '\\approx'} ${sf(v)}${uT(SI[unk])}`, why: v < 0 && (unk === 'F' || unk === 'a') ? 'the minus sign means it acts against the motion' : exactly(v) ? 'work it out' : 'to 3 significant figures' });
  }
  st[st.length - 1].box = true; st.value = final; st.want = want; return st;
}

/* ---------- the front door ---------- */
const RX = [
  [/^([01]+)(?:_2)?\s*([+\-−*×x])\s*([01]+)(?:_2)?\s+(?:in|as)\s+binary$/i, m => bits(m[1], m[2] === '−' ? '-' : /[*×x]/i.test(m[2]) ? '*' : m[2], m[3])], [/^binary\s+([01]+)\s*([+\-−*×])\s*([01]+)$/i, m => bits(m[1], m[2] === '−' ? '-' : m[2] === '×' ? '*' : m[2], m[3])], [/^add\s+([01]{2,})\s+(?:and|to)\s+([01]{2,})\s+in\s+binary$/i, m => bits(m[1], '+', m[2])],
  [/^(\d+)\s*\^\s*(\d+)\s+(?:mod|modulo|%)\s+(\d+)$/i, m => modpow(+m[1], +m[2], +m[3])], [/^(-?\d+)\s*(?:mod|modulo|%)\s*(\d+)$/i, m => mod(+m[1], +m[2])], [/^(?:modular\s+)?inverse\s+of\s+(\d+)\s*,?\s*\(?(?:mod|modulo)\s+(\d+)\)?$/i, m => modinv(+m[1], +m[2])],
  [/^(\d{1,3})\s*!$|^(\d{1,3})\s+factorial$|^factorial\s+(?:of\s+)?(\d{1,3})$/i, m => factorial(+(m[1] ?? m[2] ?? m[3]))], [/^(\d+)\s+choose\s+(\d+)$|^n?C\s*\(\s*(\d+)\s*,\s*(\d+)\s*\)$|^(\d+)\s*C\s*(\d+)$/, m => choose(+(m[1] ?? m[3] ?? m[5]), +(m[2] ?? m[4] ?? m[6]))], [/^n?P\s*\(\s*(\d+)\s*,\s*(\d+)\s*\)$|^(\d+)\s*P\s*(\d+)$/, m => choose(+(m[1] ?? m[3]), +(m[2] ?? m[4]), true)],
  [/^log_?\{?(\d+)\}?\s*(?:\(\s*([\d.]+)\s*\)|\s([\d.]+))$/i, m => log(+m[1], +(m[2] ?? m[3]))], [/^log\s+base\s+(\d+)\s+(?:of\s+)?([\d.]+)$/i, m => log(+m[1], +m[2])], [/^log\s*\(\s*([\d.]+)\s*\)$/i, m => log(10, +m[1])],
  [/^(?:sqrt\s*\(?\s*|√\s*\(?|square\s+root\s+(?:of\s+)?)(\d+)\s*\)?$/i, m => root(+m[1])], [/^is\s+(\d+)\s+(?:a\s+)?prime(?:\s+number)?$|^(\d+)\s+is\s+prime$/i, m => prime(+(m[1] ?? m[2]))],
  [/^sum\s+(?:of\s+)?(?:from\s+)?(\d+)\s*(?:to|\.\.\.?|…)\s*(\d+)$/i, m => upto(+m[1], +m[2])], [/^1\s*\+\s*2\s*\+(?:\s*3\s*\+)?\s*(?:\.{2,}|…|⋯)\s*\+\s*(\d+)$/, m => upto(1, +m[1])], [/^sum\s+of\s+(?:the\s+)?first\s+(\d+)\s+(?:whole\s+|natural\s+|counting\s+)?numbers$/i, m => upto(1, +m[1])],
  [new RegExp(`^dot(?:\\s+product)?(?:\\s+of)?\\s*:?\\s*${VEC}\\s*(?:and|,|·|\\.)?\\s*${VEC}$`, 'i'), m => dot(nums(m[1]), nums(m[2]))], [new RegExp(`^${VEC}\\s*(?:·|\\.|dot)\\s*${VEC}$`, 'i'), m => dot(nums(m[1]), nums(m[2]))], [new RegExp(`^cross(?:\\s+product)?(?:\\s+of)?\\s*:?\\s*${VEC}\\s*(?:and|,|×|x)?\\s*${VEC}$`, 'i'), m => cross(nums(m[1]), nums(m[2]))], [new RegExp(`^${VEC}\\s*(?:×|x|cross)\\s*${VEC}$`, 'i'), m => cross(nums(m[1]), nums(m[2]))],
  [new RegExp(`^(?:magnitude|length|norm|size)\\s+(?:of\\s+)?(?:the\\s+)?(?:vector\\s+)?${VEC}$|^\\|\\s*${VEC}\\s*\\|$`, 'i'), m => length(nums(m[1] ?? m[2]))], [new RegExp(`^angle\\s+between\\s+${VEC}\\s*(?:and|,)\\s*${VEC}$`, 'i'), m => angle(nums(m[1]), nums(m[2]))], [new RegExp(`^(slope|gradient|distance|midpoint|line|equation of the line)\\s+(?:of\\s+|from\\s+|between\\s+|through\\s+|joining\\s+)?(?:the\\s+line\\s+)?(?:from\\s+|between\\s+|through\\s+|joining\\s+)?${VEC}\\s*(?:and|to|,)?\\s*${VEC}$`, 'i'), m => points({ gradient: 'slope', 'equation of the line': 'line' }[m[1].toLowerCase()] || m[1].toLowerCase(), nums(m[2]), nums(m[3]))],
  [/^hypotenuse(?:\s+of)?\s+(\d+(?:\.\d+)?)\s*(?:and|,|\s)\s*(\d+(?:\.\d+)?)$/i, m => pythag(+m[1], +m[2])], [/^(increase|decrease|reduce)\s+(\d+(?:\.\d+)?)\s+by\s+(\d+(?:\.\d+)?)\s*(?:%|percent)$/i, m => change(+m[2], +m[3], /^i/i.test(m[1]))], [/^percent(?:age)?\s+(?:change|increase|decrease)\s+(?:from\s+)?(\d+(?:\.\d+)?)\s+to\s+(\d+(?:\.\d+)?)$/i, m => pct(+m[1], +m[2])],
  [/^(?:trace|run|step through)\s*:?\s+([a-z_]\w*\s*=[^=].*)$/i, m => ({ line: `code ${m[1].split(/\s*[;|]\s*/).filter(Boolean).join(' | ')}` })],
  [/^(?=.*\b(?:and|or|not|xor|nand|nor)\b)(?:\(|\)|\s|not\b|and\b|or\b|xor\b|nand\b|nor\b|[A-Z]\b)+$/, m => (/\b[A-Z]\b.*\b[A-Z]\b/.test(m[0]) ? { line: `truth ${m[0]}` } : null)],
];
MORE.push(ode, trigRange, logEq, expQuad, absEq);
const sound = st => !!st && !st.some(s => /NaN|undefined|Infinity|null/.test(s.tex));
export function whole(line) {
  { let st = null; try { st = physics(String(line)); } catch { st = null; } if (sound(st)) return st; }
  { const raw = String(line).trim().replace(/\s*[.?]$/, ''); if (raw.length <= 240) for (const f of [divide, induction, ode, trigRange]) { let st = null; try { st = f(raw); } catch { st = null; } if (sound(st)) return st; } }
  const l = String(line).trim().replace(/^(?:what\s+is|what's|work\s+out|find|compute|calculate|evaluate)\s+(?:the\s+)?/i, '').replace(/\s*(?:=\s*\??|\?|\.)$/, ''); if (!l || l.length > 120) return null;
  for (const [r, f] of RX) { const m = r.exec(l); if (!m) continue; let st = null; try { st = f(m); } catch { st = null; } if (!st) continue; if (st.line) return st; if (st.some(s => /NaN|undefined|Infinity|null/.test(s.tex))) continue; return st; }
  try { return shape(l); } catch { return null; }
}
