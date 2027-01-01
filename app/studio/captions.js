/* Subtitles as they are in the IQurious lectures: ink on the paper, in a clear band of their own under the board, with real mathematics.
   The words are the book's; what the book prints as a formula is set as one. Two lines at most stand at a time. */
import { STAGE } from './screens.js'; import { math, rich, draw, toTeX, clamp } from './kit.js';

const FN = new Set('sin cos tan sec csc cot log ln exp sqrt cbrt lim max min arcsin arccos arctan sinh cosh tanh det dim ker mod gcd arg Re Im alpha beta gamma delta theta lambda omega sigma phi psi rho tau mu pi epsilon'.split(' '));
const SMALL = /^(?:is|as|of|to|in|on|at|if|so|we|it|an|or|by|be|do|no|up|us|my|he|me|go|am|vs|ie|eg|st|nd|rd|th|cm|mm|km|kg|ft|Mr|Ms|Dr|OK|TV)$/;
const OP = /[=<>≤≥≈≠≡∈∉⊂⊆∪∩→⇒⇔↦+*\/^√∞∫∑∏±·×÷∂∇]|(?<=[\w)\]])[−-](?=[\w(])|^[−-]$/, CH = /^[-+*\/=<>≤≥≈≠≡∈∉⊂⊆∪∩→⇒⇔↦^()[\]{}⟦⟧⟨⟩‖|.,;:!\d√πθλωμσρτφψεδαβγΔΣΩΦΓΛ∂∇∞∫∑∏×·÷±−′'’ℝℤℕℚℂA-Za-z_°%²³⁻¹∘…]+$/;
const word = r => r.length === 1 || FN.has(r) || /^root[a-z\d]$/.test(r) || r.length === 2 && !SMALL.test(r) && (/^d[a-z]$/.test(r) || /^[A-Z]{2}$/.test(r)) || r.length === 3 && /^[A-Z]{3}$/.test(r);
const bare = t => t.replace(/[.,;:?!”"]+$/, ''), isM = t => { t = bare(t); return !!t && !/^\d+(?:\.\d+)*\([a-z]\)[.\])]*$/.test(t) && CH.test(t) && !/^['’]|[A-Za-z]['’](?:s|t|re|ll|ve|d)$/.test(t) && (t.match(/[A-Za-z]+/g) || []).every(word); };
const depth = s => { let d = 0; for (const c of s) if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) d--; return d; };
const LABEL = /^\(?(?:[a-h]|[ivx]{1,4}|\d{1,3})\)[:.,;]?$/, FIRST = /^(?:[a-h]|\d{1,3})\.$/;
// a fraction in a line of words is written on the line: (x + 1)/x, never a stack
function flat(tex) {
  for (let n = 0; n < 40; n++) {
    const i = tex.search(/\\[dt]?frac\s*\{/); if (i < 0) break; const g = j => { while (tex[j] !== '{' && j < tex.length) j++; let d = 0, k = j; for (; k < tex.length; k++) { if (tex[k] === '{') d++; else if (tex[k] === '}' && --d === 0) break; } return [tex.slice(j + 1, k), k + 1]; };
    const [a, p] = g(i), [c, q] = g(p), w = (z, low) => { z = z.trim(); return /[-+=]|\\pm/.test(z.replace(/\{[^{}]*\}|^-/g, '')) && !/^\([^()]*\)$/.test(z) || low && /^(?:\\?[a-z0-9]+\s*){2,}$/i.test(z) && !/^\d+$/.test(z) && z.length > 1 && !/^\\[a-z]+$/i.test(z) ? `(${z})` : z; };
    tex = tex.slice(0, i) + (/^\s*[a-z(\\]/i.test(tex.slice(q)) && !/^\s*\\(?:[lg]eq?|ne|approx|to|right|quad|cdot|times|in|pm)\b/.test(tex.slice(q)) ? `({${w(a)}}/{${w(c, true)}})` : `{${w(a)}}/{${w(c, true)}}`) + tex.slice(q);
  }
  return tex.replace(/\\limits/g, '').replace(/\\surd\s*(\w)/g, '\\sqrt{$1}').replace(/\\d(frac|isplaystyle)/g, '');
}
const plain = t => t.replace(/\bsqrt\(/g, '√(').replace(/\bcbrt\(/g, '∛(').replace(/\^2(?![\d(])/g, '²').replace(/\^3(?![\d(])/g, '³').replace(/\$/g, '');
const pre = t => t.replace(/([a-zA-Z]) \((?=[^()]{1,12}\))/g, '$1(').replace(/\broot([a-z\d])\(/g, (m, n) => `\u0001${n}(`).replace(/−/g, '-');
function tex(raw) {
  const s = pre(raw).replace(/\b(min|max)\{/g, '\\$1\\{').replace(/(\\(?:min|max)\\\{[^{}]*)\}/g, '$1\\}'); if (/\u0001/.test(s)) { // an n-th root: the only one the reader writes as a word
    const i = s.indexOf('\u0001'), j = s.indexOf('(', i); let d = 0, k = j; for (; k < s.length; k++) { if (s[k] === '(') d++; else if (s[k] === ')' && --d === 0) break; } const L = s.slice(0, i).trim(), R = s.slice(k + 1).trim(); return `${L ? half(L) : ''}\\sqrt[${s[i + 1]}]{${tex(s.slice(j + 1, k))}}${R ? half(R) : ''}`; }
  return flat(toTeX(s));
}
// one side of an equation, cut in the middle: its lone sign is kept
const half = s => { const a = /^([=<>≤≥+*·-]*)\s*(.*?)\s*([=<>≤≥+*·-]*)$/.exec(s), m = z => z.replace(/≤/g, '\\le ').replace(/≥/g, '\\ge ').replace(/[·*]/g, '\\cdot '); return m(a[1]) + ' ' + (a[2] ? tex(a[2]) : '') + ' ' + m(a[3]) + ' '; };
export const good = q => { if (/\\\$|\\#|[$©@#?�]|\\surd\b/.test(q)) return false; try { const M = math(q, 34); return M.w > 0 && isFinite(M.w) && !M.err && depth(q.replace(/\\[{}]/g, '')) === 0; } catch { return false; } };

const made = new Map();
/* the sentence with $…$ round its mathematics; X = [[as typed, TeX], …] are formulas whose exact form is known */
export function marked(text, X = []) {
  const key = text + '|' + X.map(x => x[1]).join('|'); if (made.has(key)) return made.get(key); if (made.size > 400) made.clear();
  let s = String(text).replace(/\s+/g, ' ').trim().replace(/^v (?=[A-Z]{4,})/, ''); const keep = [];
  for (const [t, x] of X) if (t && x && t.length > 2 && s.includes(t)) { if (/\\begin\{/.test(x)) continue; let q = flat(x).trim(), no = ''; const n = /^(?:\\text\s*\{\s*)?(\(\s*(?:\\(?:text|mathrm)\s*\{)?\s*([a-h]|[ivx]{1,4})\s*\}?\s*\)|\d{1,3}\.(?!\d))\}?\s*(?=[^\s=+])/.exec(q); if (n && /^(?:\([a-z]+\)|\d+\.)/.test(t.trim())) { no = /^(?:\([a-z]+\)|\d+\.)/.exec(t.trim())[0] + ' '; q = q.slice(n[0].length); }
    const Q = q.split(/\\q?quad\b/).map(z => z.trim()).filter(Boolean); if (Q.length && Q.every(good)) s = s.replace(t, () => ' ' + no + Q.map(z => `\u0002${keep.push('$' + z + '$') - 1}\u0002`).join(' \u2003 ') + ' '); }
  s = s.replace(/ \u0002(\d+)\u0002 ([.,;:?!)]*)/g, (m, n, p) => ` \u0002${n}\u0002${p} `).replace(/\s+/g, ' ').trim();
  const T = s.split(' '), out = []; let i = 0;
  while (i < T.length) {
    const pair = !isM(T[i]) && /^[a-z]{2}$/.test(T[i]) && !SMALL.test(T[i]) && /^[=<>≤≥≠]$/.test(T[i + 1] || '');
    if (T[i].includes('\u0002') || !isM(T[i]) && !pair) { out.push(plain(T[i++])); continue; }
    let j = i, d = 0; const run = []; if (pair) { run.push(T[j++]); } while (j < T.length && !T[j].includes('\u0002') && isM(T[j]) && !(d <= 0 && T[j + 1] === '=' && run.includes('=') && !OP.test(run[run.length - 1].slice(-1)))) { run.push(T[j]); d += depth(T[j]); j++; if (d <= 0 && /[.,;:?!]$/.test(run[run.length - 1])) break; }
    let a = 0, b = run.length; const lone = z => /^(?:a|A|I)$/.test(z), named = run.length === 1 && /^[aA]$/.test(run[0]) && /^(?:is|are|and|or)$/.test(T[j] || '') && (i === 0 && /^(?:is|are)$/.test(T[j] || '') && run[0] === 'a' || /^(?:where|if|when|that|of|for|number|constant|set|matrix|point|is|and|let|then)$/i.test(T[i - 1] || ''));
    while (d > 0 && run.length > 1 && /^[([]/.test(run[run.length - 1])) { d -= depth(run.pop()); j--; b = run.length; }
    while (!named && a < b && (LABEL.test(run[a]) || i + a === 0 && FIRST.test(run[a]) || lone(run[a]) && !(a + 1 < b && OP.test(run[a + 1][0])))) a++;
    while (!named && b > a && lone(run[b - 1]) && !(b - 1 > a && OP.test(run[b - 2].slice(-1)))) b--;
    let mid = run.slice(a, b).join(' '), lead = '', tail = (/[.,;:?!”"]+$/.exec(mid) || [''])[0]; if (tail) mid = mid.slice(0, -tail.length);
    for (let n = 0; n < 6 && depth(mid) !== 0; n++) { if (depth(mid) > 0 && /^[([{]/.test(mid)) { lead += mid[0]; mid = mid.slice(1); } else if (depth(mid) < 0 && /[)\]}]$/.test(mid)) { tail = mid.slice(-1) + tail; mid = mid.slice(0, -1); } else break; }
    // brackets round a whole remark belong to the words
    const strong = !/^[A-Z]{2,3}s?$/.test(mid) && OP.test(mid) || !/^[A-Z]{2,3}s?$/.test(mid) && /[_^]|\w\(|[A-Za-z]/.test(mid) && (named || !lone(mid)) && !/^\d+(?:st|nd|rd|th)$/.test(mid) || /[ℝℤℕℚℂπ∞θλωμσεδαβγρτφψΔΩ]/.test(mid) || /^[-−]\d/.test(mid);
    let q = null; if (mid && strong && depth(mid) === 0 && !/^[^\w]*$/.test(mid.replace(/[ℝℤℕℚℂπ∞θλωμσεδαβγρτφψΔΩ]/g, 'x'))) { try { q = tex(mid); if (!good(q)) q = null; } catch { q = null; } }
    if (q) { out.push(...run.slice(0, a).map(plain)); out.push(lead + '$' + q.trim() + '$' + tail); out.push(...run.slice(b).map(plain)); } else out.push(...run.map(plain));
    i = j;
  }
  const r = out.join(' ').replace(/\u0002(\d+)\u0002/g, (m, n) => keep[n]); made.set(key, r); return r;
}

/* ---------- lines and times ---------- */
// how big for this screen: 34 on the 1920 board, and never under about 15 real pixels
export const size = css => Math.round(clamp(15.5 * 1920 / Math.max(300, css || 1920), 34, 64));
// how much of the full board the picture may use, so that the subtitles have a clear band
export const stage = S => (STAGE.H > 1200 ? Math.min(1, (STAGE.H - 60 - S * 2.36) / (STAGE.H - 150)) : Math.min(.92, (1040 - S * 2.36 - 30) / 980));
const cuesOf = new Map(), OPT = { weight: 500, mathScale: 1.1 };
function rows(q, S, W) {   // lines of one length, never a last word on its own
  const words = []; let cur = '', m = false; for (const c of q) { if (c === '$') m = !m; if (c === ' ' && !m) { if (cur) words.push(cur); cur = ''; } else cur += c; } if (cur) words.push(cur);
  const put = w => { const L = []; let l = ''; for (const z of words) { const t = l ? l + ' ' + z : z; if (l && rich(t, S, OPT).w > w) { L.push(l); l = z; } else l = t; } if (l) L.push(l); return L; };
  let best = put(W); const n = best.length; if (n > 1) for (let w = W * .95; w > W * .45; w *= .95) { const L = put(w); if (L.length > n) break; best = L; } return best;
}
export function cues(q, S) {
  const k = S + q; if (cuesOf.has(k)) return cuesOf.get(k); if (cuesOf.size > 60) cuesOf.clear(); const W = Math.min(1700, 1380 * S / 34), L = rows(q, S, W), G = []; for (let i = 0; i < L.length; i += 2) G.push(L.slice(i, i + 2)); 
  const len = g => g.join(' ').replace(/\\[a-z]+|[{}$^_]/gi, 'x').length, all = G.reduce((a, g) => a + len(g), 0) || 1; let a = 0; const out = G.map(g => { const c = { L: g.map(z => rich(z, S, OPT)), a: a / all }; a += len(g); return c; }); cuesOf.set(k, out); return out;
}
/* u = how far the voice is through the sentence, 0…1. white: over a photograph that fills the board */
export function subtitle(g, q, u, o = {}) {
  if (!q) return; const S = o.size || 34, C = cues(q, S); let c = C[0]; for (const z of C) if (u >= z.a - .004) c = z; if (!c) return; const lh = S * 1.36, W = 1800;
  const at = o.at && (o.at[0] || o.at[1]) ? o.at : null, bw = Math.min(W, Math.max(...c.L.map(L => L.w))), bh = lh * c.L.length; if (o.put) o.put.capBox = [960 - bw / 2 + (at ? at[0] : 0), STAGE.H - 30 - bh + (at ? at[1] : 0), bw, bh];
  if (at) { g.save(); g.translate(at[0], at[1]); g.fillStyle = o.white ? 'rgba(12,12,14,.62)' : o.paper || 'rgba(255,255,255,.88)'; g.beginPath(); g.roundRect(960 - bw / 2 - 26, STAGE.H - 30 - bh - 12, bw + 52, bh + 26, 22); g.fill(); }
  if (o.white && !at) { const h = lh * c.L.length + 90, G = g.createLinearGradient(0, STAGE.H - h - 60, 0, STAGE.H); G.addColorStop(0, 'rgba(0,0,0,0)'); G.addColorStop(1, 'rgba(0,0,0,.66)'); g.save(); g.fillStyle = G; g.fillRect(0, STAGE.H - h - 60, 1920, h + 60); g.restore(); }
  const drop = c.L.length > 1 ? Math.max(lh, c.L[0].desc + c.L[1].asc + 3) : 0;
  c.L.forEach((L, i) => { const y = STAGE.H - 40 - (c.L.length - 1 - i) * drop, s = Math.min(1, W / L.w, 2.1 * S / (L.asc + L.desc)); draw(g, L, 960, y, { align: 'center', scale: s, ...(o.white ? { color: '#FFFFFF', force: true } : {}) }); }); if (at) g.restore();
}
