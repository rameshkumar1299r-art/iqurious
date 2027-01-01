/* From the book's own pages to boards, with no AI.
   The page reader (home/core/extract.mjs) gives sentences with their places, equations as exact TeX, tables as cells and
   figures as boxes. `chapterise` puts the headings together, `pageScore` turns one stretch into a score:
   { src, book, at }  src: the score · book: what is read aloud, sentence by sentence · at[i]: which item of the page that is. */
import { auto } from './auto.js';

const MATHY = /^(?:eq|tab|cap|fn|x|h)$/;
const figNo = s => { const m = /\b(?:Figures?|Figs?\.?)\s*(\d+(?:[.\-–]\d+)*[a-z]?)/i.exec(s || ''); return m ? m[1].replace('–', '-') : null; };
/* every heading with the items under it: the smallest thing worth teaching in one go */
export function sections(X) { const out = []; let c = { t: 'Opening pages', from: 0, p: 0 }; X.S.forEach((s, i) => { if (s.k !== 'h') return; if (i > c.from) out.push({ ...c, to: i }); c = { t: s.t, from: i, p: s.p }; }); out.push({ ...c, to: X.S.length }); return out.filter(q => X.S.slice(q.from, q.to).some(s => s.k === 'p' || s.k === 'q')); }
/* an exercise, a list of contents or an index is not something to lecture on */
export const drill = L => { const q = L.filter(s => s.k === 'q'); return q.length > 5 && q.filter(s => /^\*?\s?(?:\d{1,3}[.)]|\([a-z]\))/.test(s.t)).length > q.length * .6; };

export function pageScore(X, from, to, o = {}) {
  const S = X.S, paras = [], at = []; let cur = null, head = o.title || '';
  const byN = new Map(); X.figs.forEach((f, i) => { const k = figNo(f.n); if (k) (byN.get(k) || byN.set(k, []).get(k)).push(i); });
  const extra = new Map(), add = (i, k, v) => { const e = extra.get(i) || extra.set(i, { eq: [], tab: [], fig: [] }).get(i); if (!e[k].includes(v)) e[k].push(v); };
  let last = -1; for (let i = from; i < to; i++) { const s = S[i];
    if (s.k === 'eq') { const j = s.i !== undefined && s.i >= from ? s.i : last; if (j >= 0 && s.x && !/\\lim(?:\\limits)?_\{(?:(?!\\to)[^}])*\}/.test(s.x)) add(j, 'eq', s.x); }
    else if (s.k === 'tab') { if (last >= 0) add(last, 'tab', s.g); }
    else if (s.k === 'p' || s.k === 'q') { last = i; const re = /\b(?:Figures?|Figs?\.?)\s*(\d+(?:[.\-–]\d+)*[a-z]?)/gi; let m; while ((m = re.exec(s.t))) { const c = byN.get(m[1].replace('–', '-')) || []; const f = c.map(k => [Math.abs(X.figs[k].p - s.p), k]).sort((a, b) => a[0] - b[0])[0]; if (f && f[0] <= 3) add(i, 'fig', f[1]); } } }
  for (let i = from; i < to; i++) { const s = S[i]; if (s.k === 'h') { head = s.t.replace(/^(?:\d+(?:[.\-–]\d+)*|[A-Z]\.|[IVX]+\.)\s+/, ''); cur = null; continue; } if (MATHY.test(s.k)) continue; const lead = /^\W?(EXAMPLE|Example|Theorem|THEOREM|Lemma|Corollary|Definition|DEFINITION|Proposition)\s*(\d+(?:[.\-]\d+)*)?/.exec(s.t), own = lead || /^\W?(?:SOLUTION|Solution|Proof)\b/.test(s.t);
    if (s.k === 'q' && cur && !head && !own && cur.s.length < 3 && !/^\*?\s?(?:\d{1,3}[.)]|\([a-z]\))/.test(s.t)) { /* a short paragraph joins the next */ } else if (s.k === 'q' || !cur) { if (lead) head = lead[1][0].toUpperCase() + lead[1].slice(1).toLowerCase() + (lead[2] ? ' ' + lead[2] : ''); cur = { head, s: [], x: [] }; head = ''; paras.push(cur); } cur.s.push(s.t); { const x = extra.get(i); cur.x.push(x || s.e ? { eq: [], tab: [], fig: [], ...x, em: s.e || [] } : undefined); } at.push(i); }
  const r = auto('', { ...o, paras: paras.filter(p => p.s.length), figure: k => 'p' + k }); return { ...r, at, figs: [...new Set([...extra.values()].flatMap(e => e.fig))] };
}

/* A real page (pagepdf.js) as a lesson that stays on the page itself, with no AI: it is read aloud sentence by sentence, the camera follows,
   a definition or law is marked, and a table or figure comes off the page while the words about it are spoken. P must be known to PAGES as page n. */
/* a small raised sign is a power: marked while the text is cut into sentences, then said ("x squared"), never "x 2" */
const raised = l => { if (!l.A || !l.A.some(a => a.m)) return l.txt; let out = '', big = null, up = false; for (const a of l.A) { if (!a.t) continue; const h = a.y1 - a.y0, high = !!(a.m && big && h < (big.y1 - big.y0) * .85 && a.y1 < big.y1 - (big.y1 - big.y0) * .2); if (high && !up) out += '\u0001'; if (!high && up) out += '\u0002'; const low = a.m && big && !high && h < (big.y1 - big.y0) * .85 && a.y0 > big.y0 + 4; if (low && up) out = out.replace(/\u0001[^\u0001]*$/, m => ` ${a.t}${m}`); else out += (out ? ' ' : '') + a.t; up = high; if (!high && !low) big = a.m ? a : null; } return out + (up ? '\u0002' : ''); };
const power = s => s.replace(/\u0001([^\u0002]*)\u0002/g, (m, q) => { q = q.trim().replace(/[−-]\s*/g, 'minus ').replace(/\s+/g, ' '); return q === '2' ? ' squared' : q === '3' ? ' cubed' : /^['′]+$/.test(q) ? q : ` to the power ${q}`; }).replace(/[\u0001\u0002]/g, '').replace(/ {2,}/g, ' ');
export function pageLesson(P, n, o = {}) {
  const per = o.per || 5, out = [], clean = s => s.replace(/\s+/g, ' ').replace(/["“”]/g, '').trim(), ps = P.paras.filter(p => p.no), text = p => clean(p.lines.map(raised).join(' ').replace(/(\p{L})- (?=\p{Ll})/gu, '$1')), title = P.paras.find(p => p.kind === 'title'), said1 = s => s.replace(/_{2,}/g, 'what?').replace(/what\?\s*([,.])/g, (m, c) => (c === '.' ? 'what?' : 'some value,')).replace(/what\?(?=\s+\p{L})/gu, 'some value').replace(/\s+([,.;:)])/g, '$1').replace(/\(\s+/g, '(').replace(/\b([a-zA-Z]) \((?=[^)]{1,6}\))/g, '$1(').replace(/\blim (\S+) → (\S+)/g, 'the limit as $1 goes to $2 of').replace(/ → /g, ' goes to '); let b = [], head = title ? text(title) : `Page ${n}`, said = 0;
  const flush = () => { if (said) out.push(`# ${head.replace(/[#|]/g, '')}\n${b[0]}\npage ${n}\n${b.slice(1).join('\n')}`); b = []; said = 0; };
  ps.forEach((p, i) => { if (p.kind === 'eq') { b.push('> Look at this line.', `+ read ${p.no}`); said++; return; } if (p.kind === 'title') { flush(); head = power(text(p)); return; } if (p.kind === 'fig' || p.kind === 'table') { const cap = [ps[i + 1], ps[i - 1]].find(q => q && q.kind === 'caption'); b.push(`> ${cap ? power(text(cap)) : p.kind === 'table' ? 'Here are the numbers.' : 'Look at the figure.'}`, `+ ${p.kind === 'table' && p.T ? 'lift' : 'cut'} ${p.no}`); said++; return; } if (p.kind === 'caption' && [ps[i + 1], ps[i - 1]].some(q => q && /^(fig|table)$/.test(q.kind))) return;
    const S = text(p).match(/[^.!?]+[.!?]+(?=\s|$)|[^.!?]+$/g) || []; if (S.length > 1 && /^\s*\S+( [\d.]+)?\.\s*$/.test(S[0])) S.splice(0, 2, S[0] + ' ' + S[1].trim()); if (said && said + S.length > per + 1) flush(); S.forEach((s, j) => { const loud = power(s.trim()); s = s.replace(/[\u0001\u0002]/g, '').trim(); if (s.length < 3) return; if (said > per) flush(); const w = s.split(' '); b.push(`> ${said1(loud)}`, `+ read "${w.slice(0, 9).join(' ')}"`); if (j === 0 && /^(definition|theorem|law|lemma)$/.test(p.kind)) b.push(`+ highlight "${w.slice(2, 12).join(' ').replace(/[.,;:]$/, '')}"`); said++; }); });
  flush(); return out.join('\n\n');
}
