/* The ear of the engine: when is each word spoken, and which symbol on the board is that word about? No DOM. */

const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const TENS = '_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
const STOP = new Set('the a an of to in on at by for from with and or but is are was were be been being it its this that these those as if so then than when while which who whose what how why not no do does did has have had can could will would may might must we you they he she i one our your their his her there here also just very more most much many some any each every all into over under about between through'.split(' '));
const STEMS = new Map(); export const stem = w => { let r = STEMS.get(w); if (r === undefined) { if (STEMS.size > 60000) STEMS.clear(); STEMS.set(w, r = root(w)); } return r; };
const root = w => w.toLowerCase().replace(/[’']s$/, '').replace(/[^a-z0-9α-ω]/g, '').replace(/(ies)$/, 'y').replace(/(sses)$/, 'ss').replace(/([^s])s$/, '$1').replace(/(ing|ed|er|ly|tion|ion|al|e)$/, m => (m.length ? '' : m)) || w.toLowerCase();
export const content = s => String(s).toLowerCase().replace(/[^a-z0-9.%α-ω'’-]+/g, ' ').split(/[\s-]+/).filter(w => w && !STOP.has(w));
export const sentences = t => { const out = []; let cur = ''; for (const p of String(t).replace(/\s+/g, ' ').split(/(?<=[.!?…]["”’)]?)\s+(?=["“‘(]?[A-Z0-9])/)) { cur = cur ? cur + ' ' + p : p; if (/\b(?:e\.g|i\.e|Mr|Mrs|Dr|Prof|Fig|Eq|Sec|Ch|vs|etc|No|St|approx|[A-Z])\.$/.test(cur)) continue; out.push(cur.trim()); cur = ''; } if (cur.trim()) out.push(cur.trim()); return out; };

/* time each word; a real voice only has to give the start and end of a line (or its own word times) */
const weight = w => { const v = w.replace(/[^A-Za-z0-9]/g, ''); return .1 + .055 * Math.min(12, v.length) + (/\d/.test(v) ? .12 * v.length : 0); };
export function clockLine(text, t0, dur, words) {
  if (words) return { t0, t1: t0 + dur, text, words: words.map(w => ({ w: w.w, t0: t0 + w.t0, t1: t0 + w.t1 })) };
  const ws = text.split(/\s+/).filter(Boolean); const raw = ws.map(w => weight(w) + (/[,;:]$/.test(w) ? .17 : /[.?!]$/.test(w) ? .22 : 0)), sum = raw.reduce((a, b) => a + b, 0) || 1, k = dur ? dur / sum : 1;
  let t = t0; const out = ws.map((w, i) => { const a = t; t += raw[i] * k; return { w, t0: a, t1: a + (weight(w)) * k }; }); return { t0, t1: t, text, words: out };
}
// → { dur, lines }; opts.voice[i] = { dur, words? } when real audio exists
export function clock(says, o = {}) {
  const lead = o.lead ?? .55, gap = o.gap ?? .42, out = []; let t = lead;
  says.forEach((s, i) => { const v = o.voice && o.voice[i]; const l = clockLine(s, t, v ? v.dur : 0, v && v.words); if (!v && o.pace) { const d = (l.t1 - t) / o.pace; out.push(clockLine(s, t, d)); t += d + gap; } else { out.push(l); t = l.t1 + gap; } });
  return { lines: out, dur: Math.max(o.min ?? 3.2, (says.length ? t - gap : lead + (o.quiet ?? 4)) + (o.tail ?? 1.1)) };
}

/* ---------- which symbol is being said ---------- */
const GREEKN = { 'π': 'pi', 'θ': 'theta', 'α': 'alpha', 'β': 'beta', 'γ': 'gamma', 'δ': 'delta', 'ε': 'epsilon', 'λ': 'lambda', 'μ': 'mu', 'ν': 'nu', 'ρ': 'rho', 'σ': 'sigma', 'τ': 'tau', 'φ': 'phi', 'ψ': 'psi', 'ω': 'omega', 'Δ': 'delta', 'Ω': 'omega', 'Σ': 'sum', 'Φ': 'phi', 'Π': 'product', '∞': 'infinity', '∂': 'partial', '∇': 'del' };
const OPW = { '+': ['plus', 'add', 'added', 'and'], '−': ['minus', 'less', 'subtract', 'negative'], '=': ['equals', 'equal', 'is', 'gives', 'becomes', 'are'], '·': ['times', 'by'], '×': ['times', 'cross', 'by'], '±': ['plus', 'minus'], '<': ['less'], '>': ['greater', 'more'], '…': [] };
const ORDER = { squared: '2', square: '2', cubed: '3', cube: '3', fourth: '4', fifth: '5', half: '2', third: '3', thirds: '3', halves: '2', quarter: '4' };
const wordNum = w => { const i = ONES.indexOf(w); if (i >= 0) return String(i); const t = TENS.indexOf(w); if (t > 1) return String(t * 10); return /^\d+(\.\d+)?$/.test(w) ? w : null; };
// how well a spoken word fits a drawn atom, 0 … 1
function fits(w, a, base) {
  w = w.toLowerCase().replace(/[’']s$/, '').replace(/[^a-z0-9.α-ω-]/g, '').replace(/\.$/, ''); if (!w) return 0;
  if (a.kind === 'r') return /^(over|divided|per)$/.test(w) ? .6 : 0; if (a.kind === 'rad') return /^(root|square)$/.test(w) ? .8 : 0;
  if (a.kind === 'int') return /^integral/.test(w) ? .9 : 0;
  if (a.kind === 'v') return ({ infty: /^infinity/, to: /^(to|approaches|goes|becomes|gives|makes)/, approx: /^(about|approximately|roughly)/, le: /^(most|less)/, ge: /^(least|greater)/, ne: /^not/, nabla: /^del/ }[a.name] || /^$/).test(w) ? .6 : 0;
  const t = a.text || ''; if (!t) return 0;
  if (OPW[t]) return OPW[t].includes(w) ? .35 : 0;
  if (GREEKN[t]) return GREEKN[t] === w ? 1 : 0;
  if (/^\d/.test(t)) { const n = wordNum(w); return n !== null && n === t ? .8 : ORDER[w] === t && a.size < base * .95 ? 1 : ORDER[w] === t ? .5 : 0; }
  if (/^[A-Za-z]$/.test(t)) return w === t.toLowerCase() ? (w === 'a' || w === 'i' ? .3 : 1) : 0;
  if (t.length > 2 && stem(t) === stem(w)) return 1;
  return { sin: 'sine', cos: 'cosine', tan: 'tangent', ln: 'log', lim: 'limit' }[t] === w ? 1 : 0;
}
// longest weighted common subsequence of the sentence and one equation: [[wordIndex, atom], …]
export function follow(words, L) {
  const A = [...L.atoms].sort((p, q) => p.ord - q.ord), n = words.length, m = A.length; if (!n || !m || m > 90) return { score: 0, hits: [] };
  const base = Math.max(...A.map(a => a.size || 0)), S = words.map(w => A.map(a => fits(w.w, a, base))), dp = Array.from({ length: n + 1 }, () => new Float32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1], S[i][j] ? S[i][j] + dp[i + 1][j + 1] : 0);
  const hits = []; let i = 0, j = 0; while (i < n && j < m) { if (S[i][j] && Math.abs(dp[i][j] - S[i][j] - dp[i + 1][j + 1]) < 1e-4) { hits.push([i, A[j]]); i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++; }
  return { score: dp[0][0], hits };
}
// times at which a label's own words are spoken
export function mentions(label, lines, from = -1) {
  const ks = content(String(label).replace(/\$[^$]*\$|[=^_{}\\]/g, ' ')).filter(w => w.length > 2 || /\d/.test(w)).map(stem), out = [];
  const one = /^[A-Za-z]$/.test(String(label).replace(/\$/g, '')) ? String(label).replace(/\$/g, '') : null;
  if (!ks.length && !one) return out;
  for (const l of lines) for (const w of l.words) { if (w.t0 < from - .4) continue; const c = w.w.replace(/[^\w’'-]/g, ''); if (one ? c === one && one !== 'a' && one !== 'A' && one !== 'I' : c.split('-').some(q => { const s = stem(q); return s.length > 1 && ks.includes(s) && !STOP.has(q.toLowerCase()); })) out.push(w.t0); }
  return out;
}

/* ---------- maths read aloud, so the voice never says "caret" ---------- */
export { speak, aloud } from './aloud.js';
