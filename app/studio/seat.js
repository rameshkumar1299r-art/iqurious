/* The board keeps step with the book: every line and picture stands on the sentence that says it. No DOM.
   A lecture script (numbered lines) goes in with the sentences it belongs to; the same script comes out, its items moved to where they are really said,
   names in a row drawn as a list instead of a chain of steps, and notes written as proper lines. */
import { stem, content } from './say.js';

const DULL = new Set('book thing part chapter say see way make take idea point word good new use used using like know get give come go'.split(' ').map(stem));
const keys = s => [...new Set(content(String(s).replace(/\$[^$]*\$/g, ' ').replace(/[_^\\{}|;:]/g, ' ')).map(w => w.replace(/[.'’]+$/, '')).filter(w => w.length > 2 || /\d/.test(w)).map(stem).filter(w => w.length > 1))];
const near = (a, b) => a === b || a.length > 4 && b.length > 4 && (a.startsWith(b.slice(0, Math.max(5, b.length - 2))) || b.startsWith(a.slice(0, Math.max(5, a.length - 2))));
const ORDERED = /\b(?:then|leads?|leading|caus\w+|first|second|next|finally|becomes?|followed|turns? into|in turn|eventually|stages?|steps?|process|results? in|gives? rise)\b/i;
const CAUSE = /\s*(?:->|→|=>)\s*/;

// the longest run of names in a row: "knowledge, reason, truth and mind"
export function row(s) {
  const L = String(s).split(/[:;()]|\s[–—]\s|[.?!](?:\s|$)/), out = [];
  for (const q of L) { const P = q.split(/\s*,\s*(?:and\s+|or\s+)?|\s+(?:and|or)\s+/).map(z => z.trim()).filter(Boolean); let run = []; const end = () => { if (run.length > out.length) out.splice(0, 9e9, ...run); run = []; }; for (const p of P) { if (p.split(/\s+/).length <= 3) run.push(p.replace(/^(?:the|a|an|of|about)\s+/i, '')); else end(); } end(); }
  return out;
}
const cap = t => (/^[a-z]{2,}(?![\w(^_=]|\s*[=<>^])/.test(t) && !/^(?:sin|cos|tan|log|ln|lim|exp|max|min|sinh|cosh|det|dim|mod|gcd|pH|mRNA|tRNA|iPhone|eBay)\b/.test(t) ? t[0].toUpperCase() + t.slice(1) : t);

export function seat(src, sents) {
  const N = sents.length, K = sents.map(keys), df = new Map(); for (const k of K) for (const w of k) df.set(w, (df.get(w) || 0) + 1);
  const worth = w => { if (DULL.has(w)) return .25; const n = df.get(w) || [...df].reduce((a, [q, c]) => a + (near(q, w) ? c : 0), 0); return n ? 1 / Math.sqrt(n) : 0; };
  // how much of an item sentence j says: the weight of its words found there
  const says = (k, j) => k.reduce((a, w) => a + (K[j].some(q => near(q, w)) ? worth(w) : 0), 0);
  // the sentence an item belongs to: its own, unless another one near says clearly more of it
  const home = (text, n, back, on) => { const k = keys(text); if (!k.length) return n; const own = says(k, n - 1); let best = n, top = own; for (let j = Math.max(1, n - back); j <= Math.min(N, n + on); j++) { const v = says(k, j - 1) - Math.abs(j - n) * .03; if (v > top + 1e-6) { top = v; best = j; } } const hits = k.filter(w => K[best - 1].some(q => near(q, w)) && !DULL.has(w)).length; return best !== n && (own === 0 && top >= .9 && (hits > 1 || k.length === 1 && worth(k[0]) >= .99) || hits > 1 && top >= own * 1.8 + .6) ? best : n; };

  // read: boards of items
  const top = [], B = []; let cur = null, last = 1, open = false;
  for (const raw of String(src).replace(/\r/g, '').split('\n')) {
    const l = raw.trim(); let m;
    if ((m = /^(?:#+\s*(\d{1,3})\s*[.:]?\s+|(\d{1,3})\s+#+\s*)(.+)$/.exec(l)) || (m = /^#+\s*()()(.+)$/.exec(l))) { B.push(cur = { n: 0, head: m[3], L: [] }); open = false; continue; }   // the number on a title only counts the boards
    if (!cur) { top.push(raw); continue; } if (!l) continue;
    m = /^\[?(\d{1,3})\]?(?:[.):]\s*|\s+)(\S.*)$/.exec(l); const n = m && +m[1] >= 1 && +m[1] <= N ? +m[1] : 0, t = n ? m[2] : l, sub = /^[+~]|^(?:shot|link)\b/.test(t), it = { n: n || last, t, tail: [] };
    if (n) last = Math.max(last, n);
    if (!n && !/^[-=!:?>]\s/.test(t) && !sub && open) { cur.L[cur.L.length - 1].tail.push(raw); continue; }   // a drawing goes on over many lines
    it.sub = sub; it.scene = !sub && !/^[-=!:?>]\s*/.test(t) && !/^(?:look|screen|style)\b/.test(t); it.maths = /^=|^!\s*[^a-z]*[=<>^\\]/i.test(t) && !/[a-z]{4,} [a-z]{3,}/i.test(t); open = it.scene; cur.L.push(it);
  }
  if (!B.length || B.some(b => b.L.some(q => /^>/.test(q.t)))) return src;   // lines Claude speaks itself have their own order

  // a plain sentence hung on a picture that cannot show it is a note
  for (const b of B) { let on = ''; for (const q of b.L) { if (q.scene) { on = (/^[a-z]+/i.exec(q.t) || [''])[0].toLowerCase(); continue; } if (!/^\+/.test(q.t)) continue; q.t = q.t.replace(/^\+\s*details?\s*[:,-]?\s+(?=\S+\s)/i, '+ '); const s = q.t.replace(/^\+\s*/, ''), n = s.split(/\s+/).length; if (n > 2 && !/["“;:|=\d]|->|→/.test(s) && (/^(?:flow|compare|table|names|quote|timeline|cycle)$/.test(on) || on === 'draw' && /\b(?:we|our|us|you|which|that|who|is|are|may|can|will|when|because)\b/i.test(s))) { q.t = '- ' + s; q.sub = false; } } }
  B.forEach((b, x) => { b.n = !x ? 1 : b.L.length ? Math.min(...b.L.map(q => q.n)) : B[x - 1].n; });
  for (const b of B) {
    for (let i = 0; i < b.L.length; i++) {
      const q = b.L[i]; if (!q.scene) continue; const kids = []; for (let j = i + 1; j < b.L.length && !b.L[j].scene; j++) if (b.L[j].sub) kids.push(b.L[j]); q.kids = kids;
      // "A -> B" with "Or C -> D" under it: two ways, not one chain
      { const a = /^flow\s*:?\s+(.+)$/i.exec(q.t), P = a ? a[1].split(CAUSE) : [], k = kids.find(c => /^\+\s*or\s+/i.test(c.t) && c.t.split(CAUSE).length === 2); if (P.length === 2 && k) { const Q = k.t.replace(/^\+\s*or\s+/i, '').split(CAUSE); q.t = `compare ${cap(P[0])}: ${P[1]} | ${cap(Q[0])}: ${Q[1]}`; k.gone = true; continue; } }
      // names in a row are a list, not steps
      const f = /^(?:flow|cycle|steps|chain|process|sequence)\s*:?\s+(.+)$/i.exec(q.t); if (!f) continue;
      const P = f[1].split(CAUSE).map(z => z.replace(/\s*\([^)]*\)\s*$/, '').trim()).filter(Boolean); if (P.length < 3) continue;
      for (const j of [q.n, q.n + 1, q.n - 1, q.n + 2]) { const s = sents[j - 1]; if (!s) continue; const R = row(s); if (R.length < 3 || R.length > 14 || ORDERED.test(s)) continue; const hit = P.filter(p => R.some(r => keys(r).some(a => keys(p).some(c => near(a, c))))).length; if (hit < 3 || hit < P.length * .7) continue;
        q.t = 'names ' + R.map(cap).join('; '); q.n = j; for (const c of kids) if (CAUSE.test(c.t) || /^~/.test(c.t) || keys(c.t).every(w => R.some(r => keys(r).some(a => near(a, w))))) c.gone = true; break; }
    }
    b.L = b.L.filter(q => !q.gone);
  }
  // every item to its sentence; the maths keeps its order, a detail never comes before its picture
  B.forEach((b, x) => { const lo = b.n, hi = x + 1 < B.length ? B[x + 1].n - 1 : N;
    for (const q of b.L) { if (q.maths || q.sub) continue; const to = home(q.t.replace(/^(?:[-!:?]\s*|[a-z]+\s+)/i, ''), q.n, 2, q.scene ? 6 : 3); q.n = q.scene || to <= hi ? Math.max(to, Math.min(lo, q.n)) : q.n; }
    for (const q of b.L) if (q.scene) for (const c of q.kids || []) c.n = Math.max(c.n, q.n);
    let eq = 0; for (const q of b.L) if (q.maths) eq = q.n = Math.max(q.n, eq); });
  // a board opens where its own first picture is spoken; the notes before that still belong to the board before
  B.forEach((b, x) => { const S = b.L.filter(q => q.scene); if (x && S.length) { const at = Math.min(...S.map(q => q.n)), early = b.L.filter(q => q.n < at); if (at > b.n && early.length < 4 && early.every(q => /^[-!]/.test(q.t) && !q.maths)) { const say = home(b.head.replace('|', ' '), b.n, 0, at - b.n); if (say > b.n || !early.length || at - b.n < 4) { B[x - 1].L.push(...early); b.L = b.L.filter(q => !early.includes(q)); b.n = at; } } } });
  for (let x = B.length - 2; x >= 0; x--) B[x].L.forEach(q => { q.n = Math.min(q.n, Math.max(B[x].n, B[x + 1].n - 1)); });
  // details stay next to their picture; everything else in the order it is said
  const out = [...top]; for (const b of B) { out.push(`# ${b.n} ${b.head}`); const kid = new Set(b.L.flatMap(q => q.kids || [])), L = b.L.map((q, i) => ({ q, i })), own = q => L.filter(z => z.q.scene && (z.q.kids || []).includes(q))[0];
    const S = L.filter(z => z.q.scene); L.sort((a, c) => a.q.n - c.q.n || a.i - c.i);
    // a detail whose picture has been followed by another would land on the wrong one: it goes in with its own
    for (const z of L.filter(z => kid.has(z.q))) { const p = own(z.q), after = S.filter(s => s !== p && (s.q.n < z.q.n || s.q.n === z.q.n && s.i < z.i) && (s.q.n > p.q.n || s.q.n === p.q.n && s.i > p.i)); if (after.length) { z.q.n = Math.max(p.q.n, Math.min(...after.map(s => s.q.n))); L.splice(L.indexOf(z), 1); L.splice(L.indexOf(after.sort((a, c) => L.indexOf(a) - L.indexOf(c))[0]), 0, z); } }
    // one picture and up to six lines to a board: the next picture gets a clean one, under the same heading (working in lines stays whole)
    const cut = new Set(); if (!b.L.some(q => q.maths)) { let pics = 0, words = 0, at = 0; L.forEach(({ q }, i) => { const say = !q.sub && !q.scene, left = L.slice(i).filter(z => !z.q.sub), next = q.n > (at ? L[at].q.n : b.n); if (i && next && (q.scene && pics && words > 1 || say && words > 5 && (left.length > 2 || left.some(z => z.q.scene)))) { cut.add(i); at = i; pics = words = 0; } if (q.scene) pics++; else if (say) words++; }); }
    if (!b.L.some(q => q.maths)) for (const { q } of L) if (q.scene && /^draw\s/.test(q.t)) q.t = unlettered(q.t);
    for (const [i, { q }] of L.entries()) { if (cut.has(i)) out.push(`# ${q.n} ${b.head}`); out.push(`${q.n} ${/^-\s/.test(q.t) || /^!\s/.test(q.t) && !q.maths ? q.t.slice(0, 2) + cap(q.t.slice(2)) : q.t}`, ...q.tail); } }
  return out.join('\n');
}
const SHAPE = /^(?:point|circle|line|box|square|triangle|angle|vector|arrow|force|ball|mass|block|node|set|dot|side|plane|sphere|graph|curve|rectangle|polygon|segment|ray|charge|label|text)$/;
function unlettered(t) {
  const C = t.replace(/^draw\s+/, '').split(/\s*;\s*/), seen = {}; for (const c of C) { const w = /^(?:an?\s+|the\s+)?([a-z]{3,})\b/.exec(c); if (w) seen[w[1]] = (seen[w[1]] || 0) + 1; }
  for (const c of [...C]) { const m = /^(?:an?\s+|the\s+)?([a-z]{3,})\s+([A-Z])(?=\s|$)/.exec(c); if (!m || SHAPE.test(m[1]) || seen[m[1]] > 1 || /"/.test(c)) continue; const one = new RegExp('(^|\\s)' + m[2] + '(?=\\s|$)', 'g'), i = C.indexOf(c); C.forEach((z, j) => { C[j] = z.split(/("[^"]*")/).map((p, k) => (k % 2 ? p : j === i ? p.replace(m[1] + ' ' + m[2], m[1]) : p.replace(one, '$1' + m[1]))).join(''); }); }
  return 'draw ' + C.join('; ');
}
