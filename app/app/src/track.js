/* Which word is being said. The page's words are matched with the spoken ones, so the marker stays right even where "x²" is read as "x squared". */
import { speak, aloud } from './studio/say.js';
// signs that every voice leaves out in silence are said by name
const SAY = [[/\(\s*→\s*\)/g, 'Left to right:'], [/\(\s*←\s*\)/g, 'Right to left:'], [/(?<!\p{L})d(\p{L})\/d(\p{L})(?!\p{L})/gu, 'd $1 over d $2'], [/(?<![\p{L}\d/])(\p{Ll}|\d+)\/(\p{Ll}|\d+)(?![\p{L}\d/])/gu, (m, a, b) => /^\d+$/.test(a + b) ? m : a + ' over ' + b], [/\|(\p{L}|\d+)\|/gu, 'the absolute value of $1'], [/∄/g, ' there is no '], [/∃!/g, ' there is exactly one '], [/∃/g, ' there exists '], [/∀/g, ' for every '], [/∉/g, ' not in '], [/∈/g, ' in '], [/∪/g, ' union '], [/∩/g, ' intersection '], [/⋃/g, ' the union of '], [/⋂/g, ' the intersection of '], [/⊈/g, ' is not a subset of '], [/[⊆⊂]/g, ' is a subset of '], [/∅/g, ' the empty set '], [/∧/g, ' and '], [/∨/g, ' or '], [/¬/g, ' not '], [/↔|⇔/g, ' if and only if '], [/⇒/g, ' implies '], [/(?<=\s)[→](?=\s)/g, ' to '], [/(?<=[\p{L})])\s*\\\s*(?=[\p{L}(])/gu, ' minus '], [/=/g, ' equals '], [/≠/g, ' is not equal to '], [/≤/g, ' is at most '], [/≥/g, ' is at least '], [/≈/g, ' is about '], [/≡/g, ' is equivalent to '], [/±/g, ' plus or minus '], [/×/g, ' times '], [/∞/g, ' infinity '], [/∂/g, ' partial '], [/√/g, ' the square root of '], [/°\s*(?=[CF]\b)/g, ' degrees '], [/°/g, ' degrees ']];
const signs = t => { if (/[^\p{L}\p{N}\s.,;:!?'"‘’“”()\-–—]/u.test(t)) { const a = t; for (const [r, w] of SAY) t = t.replace(r, w); if (t !== a) t = t.replace(/\s+/g, ' ').replace(/ (?=[,.;:!?)])/g, '').replace(/\( /g, '(').trim(); } return t; };
export const spoken = s => signs(s.k === 'eq' ? (s.x ? speak(s.x) : aloud(s.t)) : aloud(s.t));
const norm = w => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const size = w => /^[\p{L}'’\-]{4,}[.,;:]?$/u.test(w) ? w.length : Math.max(1, 4 * w.replace(/[()[\]{},.;:^_]/g, '').length);   // signs take longer to say than to write
export const pieces = t => [...t.matchAll(/\S+/g)].map(m => ({ w: m[0], a: m.index, b: m.index + m[0].length }));
/* gives every page word its stretch of the spoken text: from, to (letters) */
export function align(W, text) {
  const P = pieces(text), n = W.length, m = P.length, A = W.map(q => norm(q.w)), B = P.map(q => norm(q.w)), w = m + 1, T = new Uint16Array((n + 1) * w);
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i * w + j] = A[i] && A[i] === B[j] ? T[(i + 1) * w + j + 1] + 1 : Math.max(T[(i + 1) * w + j], T[i * w + j + 1]);
  const pair = []; for (let i = 0, j = 0; i < n && j < m;) { if (A[i] && A[i] === B[j]) pair.push([i++, j++]); else if (T[(i + 1) * w + j] >= T[i * w + j + 1]) i++; else j++; } pair.push([n, m]);
  let i0 = 0, j0 = 0; for (const [i, j] of pair) { // between two sure words the rest is shared out by length
    const x = j0 < m ? P[j0].a : text.length, y = j < m ? P[j].a : text.length, L = W.slice(i0, i), all = L.reduce((s, q) => s + size(q.w), 0), at = v => { let b = y; for (let z = j0; z < j; z++) if (Math.abs(P[z].a - v) < Math.abs(b - v)) b = P[z].a; return b; }; let c = x, sum = 0; for (const q of L) { q.from = c; sum += size(q.w); c = q === L[L.length - 1] ? y : Math.max(c, at(x + (y - x) * sum / all)); q.to = c; } if (!L.length && i0 > 0) W[i0 - 1].to = y;
    if (i < n) { W[i].from = P[j].a; W[i].to = P[j].b; } i0 = i + 1; j0 = j + 1;
  } return W;
}
export const wordNow = (W, c) => { let k = -1; for (let i = 0; i < W.length; i++) if (W[i].from <= c + .01 && W[i].to > W[i].from) k = i; return k; };
/* the words of a sentence as they stand on the pages: r = which rectangle, a–b = letters in it. A word broken at a line end is one word in two places */
export function onPage(s, text) {
  const W = []; s.r.forEach((r, k) => { for (const q of pieces(r[5] || '')) { const L = W[W.length - 1], at = { r: k, a: q.a, b: q.b }; if (L && q.a === 0 && k && L.at[L.at.length - 1].r === k - 1 && /\p{L}[-\u00ad]$/u.test(L.w) && /^\p{Ll}/u.test(q.w)) { L.w = L.w.slice(0, -1) + q.w; L.at.push(at); } else W.push({ w: q.w, at: [at] }); } });
  return align(W, text);
}
/* How long each word takes, in seconds at 1×. The numbers were fitted to the true word times of 300 sentences from maths and economics books, read by three voices.
   Signs, Greek letters, single letters and figures count as they are said: "=" is "equals". */
const SIGN = { '=': 2, '+': 1, '−': 2, '×': 1, '·': 1, '÷': 3, '/': 1, '\\': 2, '<': 2, '>': 2, '≤': 6, '≥': 6, '≠': 3, '≈': 5, '±': 4, '∞': 4, '∫': 3, '∑': 1, 'Σ': 2, '√': 2, '∂': 2, '∈': 3, '∉': 5, '∪': 2, '∩': 4, '⊆': 3, '⊂': 3, '∅': 3, '∧': 1, '∨': 1, '¬': 1, '→': 2, '↔': 3, '⇒': 3, '∀': 2, '∃': 4, '%': 2, '&': 1, '$': 2, '°': 2, '^': 2, '*': 3, '|': 2, '@': 1, '#': 1, '′': 1, '~': 2, '_': 3 };
const GREEK = { α: 2, β: 2, γ: 2, δ: 2, ε: 3, ζ: 2, η: 2, θ: 2, ι: 3, κ: 2, λ: 2, μ: 1, ν: 1, ξ: 1, π: 1, ρ: 1, σ: 2, τ: 1, φ: 1, χ: 1, ψ: 1, ω: 3, ϕ: 1 };
const ONES = [2, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 3, 1, 2, 2, 2, 2, 3, 2, 2], num = n => n < 20 ? ONES[n] : n < 100 ? (n < 80 && n >= 70 ? 3 : 2) + (n % 10 ? ONES[n % 10] : 0) : n < 1000 ? ONES[n / 100 | 0] + 2 + (n % 100 ? num(n % 100) : 0) : n < 1e6 ? num(n / 1000 | 0) + 2 + (n % 1000 ? num(n % 1000) : 0) : 14;
const year = s => { const a = +s.slice(0, 2), b = +s.slice(2); return num(a) + (b ? (b < 10 ? 1 : 0) + num(b) : 2); };
const word = s => { s = s.toLowerCase(); if (s.length === 1) return s === 'w' ? 3 : 1; if (!/[aeiouy]/.test(s)) return Math.min(6, s.length); let n = (s.replace(/(?<=[^aeiouyl])e$|(?<=[aeiouy]l)e$|(?<=[^tdaeiou])ed$|(?<=[^sxzcgaeiou])es$|(?<=[^aeiou])e(?=(ly|ment|ments|ful|less)$)/, '').replace(/^coo(?=r)/, 'co-o').replace(/i(?=a(?!l$)|o(?!n|us)|um|ent)|(?<=[^tsc])i(?=al|on)|(?<=[dtnv])u(?=a)|e(?=o(?!u))|(?<=[nr])e(?=a[lr]?$)|(?<=r)e(?=al)/g, '$&-').match(/[aeiouy]+/g) || []).length; if (/sm$/.test(s)) n++; return Math.max(1, n); };
function beats(t) {
  let n = 0; for (const m of t.replace(/(?<=\d),(?=\d)/g, '').replace(/[‘’]/g, "'").matchAll(/\d+(\.\d+)?|[\p{L}']+|[^\s\p{L}\d]/gu)) { const s = m[0];
    if (/^\d/.test(s)) { const [a, b] = s.split('.'); n += (/^(1[1-9]|20)\d\d$/.test(a) ? year(a) : num(Math.min(+a, 1e6))) + (b ? 1 + [...b].reduce((x, c) => x + ONES[+c], 0) : 0); }
    else if (/^[\p{L}']/u.test(s)) { const p = s.replace(/'(s|t|re|ve|ll|d|m)$/, '').replace(/'/g, ''); if (!p) continue; if ([...p].some(c => GREEK[c.toLowerCase()])) n += [...p].reduce((x, c) => x + (GREEK[c.toLowerCase()] || (c === 'w' ? 3 : 1)), 0); else if (p.length > 1 && p.length < 6 && p === p.toUpperCase()) n += p.length + (p.match(/W/g) || []).length * 2; else n += word(p.normalize('NFD').replace(/[\u0300-\u036f]/g, '')); }
    else n += SIGN[s] || (s === '-' && /^-[\d]/.test(t.slice(m.index)) ? 2 : 0); }
  return n;
}
const LIGHT = new Set('a an the of to in is are be it as at and or by we if on for that this with from can has have was then than so its'.split(' ')), STOP = /[.!?]["”’)\]]*$/, HALF = /[;:—–]$/, COMMA = /,["”’)]*$/;
export function pace(text) {
  let t = 0; const P = pieces(text), L = P.map((q, i) => { const w = q.w, s = norm(w), b = beats(w), fig = /\d/.test(s), last = i === P.length - 1, rest = last || STOP.test(w) || HALF.test(w) || COMMA.test(w), o = { a: q.a, b: q.b, t }; let d = b ? .114 : 0; d += fig ? b * .188 - .045 + (/\d\.\d/.test(w) ? .37 : 0) : b * .08 + (s.length > 1 ? s.length * .0237 : 0); if (LIGHT.has(s)) d -= .12; else if (s.length === 1 && !fig) d += .06; if (/[sxz]$/.test(s)) d += .048; if (/\p{L}[—–]\p{L}/u.test(w)) d += .3; if (rest) d += .343 + (last ? 0 : HALF.test(w) ? .156 : .023); d = Math.max(b ? .06 : .02, d); t += d; o.e = o.t + d - (rest ? Math.min(.2, d * .4) : 0); return o; });
  L.all = Math.max(.2, t); return L;
}
// the same table where the true beginnings are known
export function exact(text, when, secs) { const P = pieces(text); if (!when || when.length !== P.length) return null; const L = P.map((q, i) => ({ a: q.a, b: q.b, t: when[i], e: Math.max(when[i] + .03, i + 1 < P.length ? when[i + 1] : secs) })); L.all = secs; return L; }
/* A long sentence in its natural phrases, cut only where there is a pause anyway. A voice that tells no words does tell when each piece begins, so the marker is set right there. */
export function phrases(text) { const P = pieces(text), o = [], end = P.length ? P[P.length - 1].b : 0; let a = 0; for (let i = 1; i < P.length; i++) { const w = P[i - 1].w, p = P[i]; if (p.a - a >= 26 && end - p.a >= 18 && (/[,;:]["”)’\]]*$/.test(w) || /[.?!]["”)’\]]*$/.test(w) && w.length > 4 && /^["“(]?\p{Lu}/u.test(p.w))) { o.push([a, p.a]); a = p.a; } } o.push([a, text.length]); return o.map(([x, y]) => { const t = text.slice(x, y).trimEnd(); return { a: x, text: t, L: pace(t) }; }); }
/* letters said after t seconds */
export function letterAt(L, t) { if (!L.length) return 0; let a = 0, b = L.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (L[m].t <= t) a = m; else b = m - 1; } const q = L[a]; return q.a + (q.b - q.a) * Math.max(0, Math.min(.98, (t - q.t) / (q.e - q.t))); }
