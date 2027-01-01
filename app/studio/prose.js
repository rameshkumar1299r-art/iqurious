/* prose.js: what plain text needs before anything can be drawn from it.
   tidy(text)    text copied out of a PDF, back into headings and whole paragraphs. Clean text passes through untouched.
   phrases(S,B)  the things a few sentences are about, best first. B = counts(all sentences of the piece)
   quotable(s)   can this sentence stand alone on a board? */
import { content as words, stem } from './say.js';
const n = s => s.trim().split(/\s+/).length;
const END = /[.!?:][)"”’']*$/, NUMHEAD = /^(?:(?:Chapter|CHAPTER|Section|Part|PART) \w+|\d{1,2}(?:[.\-–]\d{1,2}){0,3}\.?|[IVX]{1,4}\.|§ ?\d+)\s+(?=[A-Z])/;
const MINOR = /^(?:a|an|the|of|and|or|to|in|on|for|from|with|by|as|at|is|vs\.?|its|it|into|between|over|do|does|are|via|but|not|be)$/;
// "The Factors of Production", "3.2 How Is Income Shared", never the first half of a sentence
const headish = l => { if (l.length > 84 || /[.,;:]$|[=<>{}\\|∴→∧∨¬•]/.test(l)) return false; const m = NUMHEAD.exec(l), t = m ? l.slice(m[0].length) : l, w = t.split(/\s+/); if (w.length > 11 || !/^[A-Z]/.test(t) || !/[a-z]{3}|[A-Z]{4}/.test(t)) return false; const big = w.filter(z => !MINOR.test(z)); return big.length > 0 && big.filter(z => /^["“(]?[A-Z]/.test(z)).length >= big.length * (m ? .5 : .8) && w.filter(z => /^[A-Za-z][a-z'’-]{2,}/.test(z) || /^[A-Z]{3,}/.test(z)).length >= w.length * .5 && (m || w.length > 1 || /^(?:Introduction|Summary|Conclusion|Overview|Background|Definitions?|Methods?|Results|Discussion)$/.test(t)); };
// a PDF often leaves a gap after fi, fl, ff: "fl atter", "insuffi cient", "profi t"
export const unsplit = t => String(t).replace(/\uFB00/g, 'ff').replace(/\uFB01/g, 'fi').replace(/\uFB02/g, 'fl').replace(/\uFB03/g, 'ffi').replace(/\uFB04/g, 'ffl')
  .replace(/(^|[^A-Za-z-])(fi|fl|ffi|ffl|Fi|Fl) (?=[a-z]{2})/g, '$1$2').replace(/([a-z](?:ffi|ffl|fl)|\b(?:bene|pro|de|speci|signi|scienti|arti|identi|classi|justi|satis|con|suf|ef|dif|of|modi|noti|quanti|veri|simpli)fi) (?=[a-z]+)/gi, '$1')
  .replace(/\b(di|e|su|a|coe)ff (?=(?:er|ic|ect|ort|us|or|i|ord)[a-z]*\b)/gi, '$1ff');
export function tidy(text) {
  text = unsplit(text);
  const raw = String(text).replace(/\r/g, '').split('\n').map(l => l.replace(/[ \t\u00a0]+/g, ' ').trim()), full = raw.filter(l => l);
  if (full.length < 8) return text; const len = full.map(l => l.length).sort((a, b) => a - b), wide = len[Math.floor(len.length * .7)];
  // wrapped by a page: most lines are about one width and stop in the middle of a sentence
  if (wide > 130 || wide < 36 || full.filter(l => l.length > 30 && !END.test(l)).length < full.length * .35) return text;
  const seen = {}, bare = l => l.replace(/\d+/g, '#').toLowerCase(); for (const l of full) if (l.length < 90) seen[bare(l)] = (seen[bare(l)] || 0) + 1;
  const junk = l => /^=+ ?PDF PAGE|^#{4,}|^[\d\sivxl|•·.–-]+$|^\d+ \| |\| ?\d+$|^C ?H ?A ?P ?T ?E ?R\b.*\d$/i.test(l) || (seen[bare(l)] > (/\d$|^\d+ [A-Z]/.test(l) ? 1 : 2) && l.length > 5 && !END.test(l)) || (!/[=]/.test(l) && !/[A-Za-z]{3}/.test(l));
  const L = []; for (const l of raw) { if (!l) { if (L.length && L[L.length - 1] !== '') L.push(''); } else if (!junk(l)) L.push(l); }
  const out = []; let p = ''; const close = () => { if (p) out.push(p); p = ''; };
  for (let i = 0; i < L.length; i++) { const l = L[i], nx = L[i + 1] || '';
    if (!l) { if (!p || END.test(p)) close(); continue; }
    if ((!p || END.test(p)) && headish(l)) { let h = l; if (nx && n(nx) <= 6 && nx.length < 48 && !/[.,;:]$/.test(nx) && (/^(?:of|and|the|to|in|for|or|with|from|by|on|a|an) /.test(nx) || (NUMHEAD.test(l) && headish(nx)))) { h += ' ' + nx; i++; } const after = L[i + 1] || L[i + 2] || ''; if (/^["“(A-Z\d]/.test(after)) { close(); out.push('# ' + h.replace(NUMHEAD, '').replace(/^\d[\d.-]* (?=[A-Z])/, '')); continue; } }
    if (/^(?:\d{1,2}[.)]|[•▪■–-]) ?[A-Z]/.test(l) && (!p || END.test(p))) close();
    // a word cut at the end of a line is one word again; a real hyphen (self-employed) stays when the two halves are long words
    if (/[a-z]-$/.test(p) && /^[a-z]/.test(l)) p = p.slice(0, -1) + l; else p += (p ? ' ' : '') + l;
    if (END.test(l) && l.length < wide * .8) close();
  }
  close(); return out.join('\n\n').replace(/([a-z])- ([a-z]{2,})/g, (z, a, b) => /^(?:and|or|to)$/.test(b) ? z : a + b);
}

/* ---------- what a passage is about ---------- */
const START = new Set('any either neither consider let go suppose assume imagine recall notice note see use using given following such same different other another certain several many most much more less few own own each every both all some no not only just even also still yet very quite too rather really simply usually often always never once twice first second third fourth fifth last next previous final new good better best right left bad big small large little long short high low whole entire main major possible likely able free true false real above below here there now then thus hence therefore however although because since while when where which who whom whose what why how whether will would can could may might must shall should does did done doing have having been being are is was were make makes made making take takes taken taking give gives gave get gets got put puts say says said tell tells told know knows known think thinks thought want wants need needs seem seems look looks find finds found show shows shown call called calls become becomes write writes written wrote read reads begin begins start starts keep keeps try tries turn turns come comes came happen happens mean means answer example exercise exercises solution figure table chapter section page equation theorem definition part side case cases way ways thing things kind kinds sort lot number time times day year years people person someone something anything nothing everything one two three four five six seven eight nine ten hundred thousand million billion percent please'.split(' '));
const LAST = new Set('called known given made used shown found done like than that this these those with from into onto upon about over under between among through during before after against within without along across behind beyond except near off out per via said says say does have has had been being was were are will would could should must might may can way ways thing things kind kinds case cases example figure table chapter section page part number lot fact word words sense order respect terms term instance first second third last next one two three four five itself themselves himself herself ourselves yourself very more most less least much many few several other another such same different own both each every either neither only just even also still yet now then here there again once always never often usually sometimes perhaps maybe quite rather however therefore thus hence so too well up down simply exactly directly means shows gives says makes takes gets goes comes becomes depends determines determine increases decreases rises falls equals describes describe explains produces produce uses use requires contains represents provides allows causes leads tells happens looks seems works follows holds shifts moves changes'.split(' '));
const VERBISH = /(?:ly|n't|n’t)$/;
const clauses = s => s.toLowerCase().replace(/’/g, "'").split(/[^a-z' -]+|\b(?:which|that|because|although|whereas|while|when|where|if|and|or|but|as|than)\b/).map(c => c.trim().split(/\s+/).filter(Boolean)).filter(c => c.length);
function grams(S) { const f = new Map(); for (const s of S) for (const c of clauses(s)) for (let i = 0; i < c.length; i++) for (let k = 1; k <= 4 && i + k <= c.length; k++) { const w = c.slice(i, i + k), a = w[0], z = w[k - 1]; if (START.has(a) || LAST.has(z) || a.length < 3 || z.length < 3 || w.some(q => /^'|'$|'s$|--/.test(q) || VERBISH.test(q)) || !words(a).length || !words(z).length || (k > 1 && a === z)) continue; if (k > 2 && !(k === 3 && /^(?:of|in|for)$/.test(w[1])) && !(k === 4 && w[1] === 'of' && w[2] === 'the') && !(k === 3 && words(w[1]).length && !START.has(w[1]))) continue; const id = w.map(stem).join(' '), e = f.get(id) || f.set(id, { t: 0, w: w.join(' '), k }).get(id); e.t++; } return f; }
export const counts = S => grams(S);
export function phrases(S, B, o = {}) {
  const G = grams(S), out = [], first = S.map(s => clauses(s)[0] || []);
  for (const [id, e] of G) { const all = (B && B.get(id) || e).t; if (/(?:ed|ing)$/.test(e.w.split(' ').pop()) && e.k === 1) continue;
    const subj = first.some(c => { const q = c.filter((z, i) => i || !/^(?:the|an?|this|each|every|its?)$/.test(z)).slice(0, e.k).map(stem).join(' '); return q === id; }), ok = o.known && e.k > 1 && o.known(e.w);
    if (e.k === 1 ? e.t < 2 || all < 4 : e.t < 2 && all < 3 && !ok) continue;
    out.push({ w: e.w, s: e.t * [0, 1, 2.3, 2.6, 2.6][e.k] + Math.min(2.5, Math.log2(all)) * (e.k > 1 ? 1 : .4) + (subj ? 1.6 : 0) + (ok ? 3 : 0), k: e.k, known: !!ok }); }
  return out.sort((a, b) => b.s - a.s || b.k - a.k);
}

const HASV = /\b(?:is|are|was|were|has|have|had|can|cannot|will|would|may|must|does|do|did|equals?|[a-z]{3,}(?:s|ed))\b/i;
export const quotable = (s, max = 24) => { const k = n(s); return k >= 4 && k <= max && /^["“(]?[A-Z]/.test(s) && /[.!?]["”)]*$/.test(s) && HASV.test(s) && !/^\(|\b(?:Figure|Table|Exercise|Example|Section|Chapter|Equation|Theorem|Problem|Appendix|page) \(?\d|\bet al\b|https?:|\bpanels? \(|\.com\b|. \. \.|\b(?:I|we have in|we['’]ll see|my|roundabout)\b|^(?:Also|In each case|As before|Notice (?:how|that)|Do you|Either)\b|^What (?:\d|English|does)|^Determine\b|\b(?:above|below|earlier|previous (?:section|chapter)|next (?:section|chapter))\b/i.test(s) && (s.match(/[^\w\s.,;:'"“”’!?()-]/g) || []).length < 3 && s.split(/\s+/).filter(w => /^[a-z]{2,}|^[A-Z][a-z]+/i.test(w)).length >= k * .7; };
